import { useCallback, useEffect, useRef, useState } from "react";
import { PlaybackSpeed, VoiceName } from "../types";
import { postJson } from "../utils/api";

interface PlayOptions {
  id: string;
  text: string;
  speed: PlaybackSpeed;
  voiceName?: VoiceName;
  style?: string;
}

// Tiny silent WAV data URI used to unlock the shared <audio> element during a user gesture
// so automatic spoken replies after async API calls play smoothly across browsers.
const SILENT_WAV =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

export function useAudioCoach() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const requestSeqRef = useRef(0);

  const ensureAudioElement = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    return audioRef.current;
  }, []);

  const unlockAudio = useCallback(() => {
    try {
      const audio = ensureAudioElement();
      if (audio.paused && !audio.src) {
        audio.src = SILENT_WAV;
        audio.muted = true;
        const p = audio.play();
        if (p) {
          p.then(() => {
            audio.pause();
            audio.muted = false;
            audio.currentTime = 0;
          }).catch(() => {
            audio.muted = false;
          });
        }
      }
    } catch {
      // Ignore unlock failures on restricted environments
    }
  }, [ensureAudioElement]);

  const stop = useCallback(() => {
    requestSeqRef.current += 1;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingId(null);
    setLoadingId(null);
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      cacheRef.current.forEach((url) => URL.revokeObjectURL(url));
      cacheRef.current.clear();
    };
  }, []);

  const play = useCallback(
    async ({ id, text, speed, voiceName = "Kore", style }: PlayOptions) => {
      setAudioError(null);

      // Toggle off if already playing this exact item
      if (playingId === id) {
        stop();
        return;
      }

      const seq = ++requestSeqRef.current;
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingId(null);

      const cacheKey = `${voiceName}::${style || "default"}::${text.trim()}`;
      let objectUrl = cacheRef.current.get(cacheKey);

      if (!objectUrl) {
        setLoadingId(id);
        try {
          const data = await postJson<{
            audioBase64: string;
            mimeType?: string;
          }>("/api/coach/tts", { text, voiceName, style });

          if (seq !== requestSeqRef.current) return;

          const binary = atob(data.audioBase64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: data.mimeType || "audio/wav" });
          objectUrl = URL.createObjectURL(blob);
          cacheRef.current.set(cacheKey, objectUrl);
        } catch (err) {
          if (seq !== requestSeqRef.current) return;
          setLoadingId(null);
          const msg =
            err instanceof Error
              ? err.message
              : "Could not synthesize audio right now.";
          setAudioError(msg);
          return;
        } finally {
          if (seq === requestSeqRef.current) {
            setLoadingId(null);
          }
        }
      }

      if (seq !== requestSeqRef.current) return;

      const audio = ensureAudioElement();
      audio.muted = false;
      audio.src = objectUrl;
      audio.playbackRate = speed;
      audio.preservesPitch = true;

      audio.onended = () => {
        setPlayingId((prev) => (prev === id ? null : prev));
      };
      audio.onerror = () => {
        setPlayingId(null);
        setAudioError("Audio playback failed in this browser.");
      };

      try {
        setPlayingId(id);
        await audio.play();
      } catch {
        setPlayingId(null);
        setAudioError("Tap Listen & shadow to hear the spoken answer.");
      }
    },
    [ensureAudioElement, playingId, stop]
  );

  const updatePlaybackRate = useCallback((speed: PlaybackSpeed) => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, []);

  return {
    playingId,
    loadingId,
    audioError,
    clearAudioError: () => setAudioError(null),
    unlockAudio,
    play,
    stop,
    updatePlaybackRate,
  };
}
