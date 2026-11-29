import React, { useState } from "react";
import {
  Check,
  Loader2,
  LogOut,
  Moon,
  RotateCcw,
  Square,
  Sun,
  Volume2,
} from "lucide-react";
import { getCefrBand, NATIVE_LANGUAGES } from "../data/scenarios";
import { LearnerProfile, PlaybackSpeed, VoiceName } from "../types";

interface ProfileViewProps {
  profile: LearnerProfile;
  playingId: string | null;
  loadingId: string | null;
  onUpdateProfile: (patch: Partial<LearnerProfile>) => void;
  onPlayVoicePreview: (voice: VoiceName) => void;
  onSignOut: () => void;
  onResetAppData: () => void;
}

const VOICE_OPTIONS: Array<{ id: VoiceName; label: string; tone: string }> = [
  { id: "Kore", label: "Kore", tone: "Warm, balanced tutor" },
  { id: "Charon", label: "Charon", tone: "Calm executive mentor" },
  { id: "Puck", label: "Puck", tone: "Crisp, upbeat lead" },
  { id: "Zephyr", label: "Zephyr", tone: "Friendly conversational" },
  { id: "Fenrir", label: "Fenrir", tone: "Deep, clear articulation" },
];

const SPEED_OPTIONS: PlaybackSpeed[] = [0.75, 0.9, 1.0, 1.15];

export function ProfileView({
  profile,
  playingId,
  loadingId,
  onUpdateProfile,
  onPlayVoicePreview,
  onSignOut,
  onResetAppData,
}: ProfileViewProps) {
  const [nameInput, setNameInput] = useState(profile.name);
  const [savedNotice, setSavedNotice] = useState(false);

  const cefr = getCefrBand(profile.cefrScore);

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onUpdateProfile({ name: nameInput.trim() });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const previewId = `preview-${profile.coachVoice}`;
  const isPreviewLoading = loadingId === previewId;
  const isPreviewPlaying = playingId === previewId;

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h2 className="font-headline text-2xl text-light-on-surface dark:text-dark-on-surface text-balance">
          Profile & Coach Preferences
        </h2>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
          Tailor your language background, shadowing speed, voice, and display
          theme.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Learner Profile Card */}
        <section className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-5">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary flex items-center justify-center font-headline text-lg shrink-0">
              {profile.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                {profile.name}
              </p>
              <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                +91 {profile.phone} · CEFR {cefr.band} ({profile.cefrScore})
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveIdentity} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-name"
                className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                Display name
              </label>
              <input
                id="profile-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full min-h-[44px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2 text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-native-lang"
                className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
              >
                Native / home language
              </label>
              <select
                id="profile-native-lang"
                value={profile.nativeLanguage}
                onChange={(e) =>
                  onUpdateProfile({ nativeLanguage: e.target.value })
                }
                className="w-full min-h-[44px] rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2 text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              >
                {NATIVE_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="submit"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
              >
                {savedNotice ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save profile</span>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Audio & Display Settings */}
        <section className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-5">
          {/* Coach Voice */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
                Shadowing tutor voice
              </span>
              <button
                type="button"
                disabled={isPreviewLoading}
                onClick={() => onPlayVoicePreview(profile.coachVoice)}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container text-xs font-semibold whitespace-nowrap disabled:opacity-60"
              >
                {isPreviewLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isPreviewPlaying ? (
                  <Square className="w-3 h-3 fill-current" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                <span>{isPreviewPlaying ? "Stop" : "Preview voice"}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {VOICE_OPTIONS.map((v) => {
                const selected = profile.coachVoice === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onUpdateProfile({ coachVoice: v.id })}
                    className={`min-h-[48px] text-left px-3 py-2 rounded-xl border transition-colors ${
                      selected
                        ? "bg-light-primary text-light-on-primary border-light-primary dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-primary"
                        : "bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary"
                    }`}
                  >
                    <div className="text-xs font-semibold">{v.label}</div>
                    <div
                      className={`text-[11px] truncate ${
                        selected
                          ? "opacity-85"
                          : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }`}
                    >
                      {v.tone}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Default Shadowing Speed */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface">
              Default shadowing speed
            </span>
            <div className="grid grid-cols-4 gap-1.5 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container">
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => onUpdateProfile({ defaultSpeed: spd })}
                  className={`min-h-[38px] rounded-full font-mono text-xs font-semibold transition-colors tabular-nums ${
                    profile.defaultSpeed === spd
                      ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Auto-speak corrected English */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Auto-speak English answer
              </span>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Automatically speak the natural English answer aloud when you
                respond in Hindi, Hinglish, or a regional language.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.autoSpeakAnswer}
              onClick={() =>
                onUpdateProfile({ autoSpeakAnswer: !profile.autoSpeakAnswer })
              }
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                profile.autoSpeakAnswer
                  ? "bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary"
                  : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
              }`}
            >
              {profile.autoSpeakAnswer ? "On" : "Off"}
            </button>
          </div>

          {/* Theme Switch */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                Appearance
              </span>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Switch between warm daylight and low-glare dark mode.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateProfile({ darkMode: !profile.darkMode })}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface text-xs font-semibold hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap shrink-0"
            >
              {profile.darkMode ? (
                <>
                  <Sun className="w-4 h-4" />
                  <span>Light mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  <span>Dark mode</span>
                </>
              )}
            </button>
          </div>
        </section>
      </div>

      {/* Account Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
        <button
          type="button"
          onClick={onResetAppData}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset sample history</span>
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2 rounded-full bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
