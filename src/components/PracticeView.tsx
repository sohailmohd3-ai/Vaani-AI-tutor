import React, { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Lightbulb,
  Loader2,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Timer,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { SCENARIO_ORDER, SCENARIOS } from "../data/scenarios";
import { RecordedAudio } from "../hooks/useVoiceRecorder";
import {
  DictionaryEntry,
  LearnerProfile,
  PlaybackSpeed,
  PracticeTurn,
  ScenarioId,
  VoiceName,
} from "../types";

interface PracticeViewProps {
  scenario: ScenarioId;
  turns: PracticeTurn[];
  activeTurn: PracticeTurn;
  profile: LearnerProfile;
  speed: PlaybackSpeed;
  isAnalyzing: boolean;
  analyzeStage: string;
  analyzeError: string | null;
  audioError: string | null;
  playingId: string | null;
  loadingId: string | null;
  isRecording: boolean;
  elapsedSeconds: number;
  levels: number[];
  micError: string | null;
  quickWordEntry: DictionaryEntry | null;
  isQuickWordLoading: boolean;
  quickWordTarget: string | null;
  onSelectScenario: (id: ScenarioId) => void;
  onSelectTurn: (turnId: string) => void;
  onResetScenario: () => void;
  onChangeSpeed: (speed: PlaybackSpeed) => void;
  onToggleAutoSpeak: () => void;
  onUnlockAudio: () => void;
  onSubmitText: (text: string) => void;
  onStartRecording: () => void;
  onStopRecording: () => Promise<RecordedAudio | null>;
  onCancelRecording: () => void;
  onSubmitAudio: (audio: RecordedAudio) => void;
  onPlayAudio: (opts: {
    id: string;
    text: string;
    speed: PlaybackSpeed;
    voiceName: VoiceName;
    style?: string;
  }) => void;
  onToggleSaveTurn: (turn: PracticeTurn) => void;
  onQuickLookupWord: (word: string, contextSentence: string) => void;
  onClearQuickWord: () => void;
  onOpenWordInDictionary: (entryId: string) => void;
  onDismissError: () => void;
}

const SPEED_OPTIONS: PlaybackSpeed[] = [0.75, 0.9, 1.0, 1.15];

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function cleanClickedWord(token: string): string {
  return token.replace(/^[^a-zA-Z\u0900-\u0D7F]+|[^a-zA-Z\u0900-\u0D7F']+$/g, "");
}

export function PracticeView({
  scenario,
  turns,
  activeTurn,
  profile,
  speed,
  isAnalyzing,
  analyzeStage,
  analyzeError,
  audioError,
  playingId,
  loadingId,
  isRecording,
  elapsedSeconds,
  levels,
  micError,
  quickWordEntry,
  isQuickWordLoading,
  quickWordTarget,
  onSelectScenario,
  onSelectTurn,
  onResetScenario,
  onChangeSpeed,
  onToggleAutoSpeak,
  onUnlockAudio,
  onSubmitText,
  onStartRecording,
  onStopRecording,
  onCancelRecording,
  onSubmitAudio,
  onPlayAudio,
  onToggleSaveTurn,
  onQuickLookupWord,
  onClearQuickWord,
  onOpenWordInDictionary,
  onDismissError,
}: PracticeViewProps) {
  const [draft, setDraft] = useState("");
  const [showHint, setShowHint] = useState(false);

  const scenarioDef = SCENARIOS[scenario];
  const goalPct = Math.min(
    100,
    Math.round((profile.todayMinutes / Math.max(1, profile.dailyGoalMinutes)) * 100)
  );

  const shadowAudioId = `shadow-${activeTurn.id}`;
  const coachAudioId = `coach-${activeTurn.id}`;
  const isShadowPlaying = playingId === shadowAudioId;
  const isShadowLoading = loadingId === shadowAudioId;
  const isCoachPlaying = playingId === coachAudioId;
  const isCoachLoading = loadingId === coachAudioId;

  const combinedError = analyzeError || micError || audioError;

  const handleMicToggle = async () => {
    onUnlockAudio();
    if (isRecording) {
      const recorded = await onStopRecording();
      if (recorded) {
        onSubmitAudio(recorded);
      }
    } else {
      onStartRecording();
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isAnalyzing) return;
    onUnlockAudio();
    setDraft("");
    setShowHint(false);
    onClearQuickWord();
    onSubmitText(cleaned);
  };

  const naturalTokens = activeTurn.naturalEnglish.split(/(\s+)/);

  return (
    <div className="flex flex-col gap-5">
      {/* Scenario Selector Rail + Daily Goal Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <nav
          aria-label="Practice scenarios"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          {SCENARIO_ORDER.map((id) => {
            const item = SCENARIOS[id];
            const active = id === scenario;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setShowHint(false);
                  onClearQuickWord();
                  onSelectScenario(id);
                }}
                className={`min-h-[40px] shrink-0 inline-flex items-center px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                    : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <section
          aria-label="Daily speaking goal"
          className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low px-3.5 py-2.5 flex items-center gap-3 lg:min-w-[260px]"
        >
          <div className="flex items-center gap-1.5 shrink-0">
            <Timer
              className="w-4 h-4 text-light-tertiary dark:text-dark-tertiary"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
              Daily goal
            </span>
          </div>
          <div className="flex-1 h-1.5 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
            <div
              className="h-full rounded-full bg-light-secondary dark:bg-dark-secondary transition-all duration-300"
              style={{ width: `${goalPct}%` }}
            />
          </div>
          <span className="font-mono text-xs font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
            {profile.todayMinutes.toFixed(1)} / {profile.dailyGoalMinutes}m
          </span>
        </section>
      </div>

      {/* Error Alert */}
      {combinedError && (
        <div
          role="alert"
          className="rounded-xl bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container px-4 py-3 flex items-start justify-between gap-3 text-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{combinedError}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            aria-label="Dismiss error"
            className="min-h-[32px] min-w-[32px] -my-1 -mr-1 flex items-center justify-center rounded-full hover:bg-black/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Coaching Feedback Column */}
        <div className="lg:col-span-7 flex flex-col gap-4 order-1 lg:order-2">
          {/* Analyzing State Card */}
          {isAnalyzing && (
            <div
              aria-live="polite"
              className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-primary/40 dark:border-dark-primary/40 p-5 flex items-center gap-3.5"
            >
              <Loader2 className="w-5 h-5 animate-spin text-light-primary dark:text-dark-primary shrink-0" />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {analyzeStage || "Coaching your spoken English..."}
                </span>
                <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Preparing the natural English answer
                  {profile.autoSpeakAnswer ? " and speaking it aloud" : ""}
                </span>
              </div>
            </div>
          )}

          {/* You Said Transcript */}
          <section aria-label="Your spoken transcript" className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-1 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span className="font-semibold">
                You said · {activeTurn.detectedLanguageMix}
              </span>
              <span>{activeTurn.timestamp}</span>
            </div>
            <div className="rounded-2xl bg-light-surface-container dark:bg-dark-surface-container px-4 py-3.5">
              <p className="text-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface text-pretty">
                “{activeTurn.transcript}”
              </p>
            </div>
          </section>

          {/* Natural English Rewrite Card */}
          <article className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles
                  className="w-4 h-4 text-light-secondary dark:text-dark-secondary shrink-0"
                  aria-hidden="true"
                />
                <h2 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  {activeTurn.isNonEnglishOrMixed
                    ? "Correct Spoken English"
                    : "Natural English"}
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-semibold text-light-tertiary dark:text-dark-tertiary whitespace-nowrap">
                  {activeTurn.habitTag}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleSaveTurn(activeTurn)}
                  aria-label={
                    activeTurn.saved
                      ? "Remove from phrasebook"
                      : "Save to phrasebook"
                  }
                  className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeTurn.saved
                      ? "bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container"
                      : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  }`}
                >
                  {activeTurn.saved ? (
                    <BookmarkCheck className="w-3.5 h-3.5" />
                  ) : (
                    <Bookmark className="w-3.5 h-3.5" />
                  )}
                  <span>{activeTurn.saved ? "Saved" : "Save"}</span>
                </button>
              </div>
            </header>

            {/* Clickable Words for Instant Dictionary Meaning */}
            <div className="flex flex-col gap-1.5">
              <p className="text-lg font-medium leading-relaxed text-light-on-surface dark:text-dark-on-surface text-pretty">
                “
                {naturalTokens.map((token, idx) => {
                  const clean = cleanClickedWord(token);
                  if (!clean || clean.length < 2) {
                    return <React.Fragment key={idx}>{token}</React.Fragment>;
                  }
                  const isActiveWord =
                    quickWordTarget?.toLowerCase() === clean.toLowerCase();
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        onQuickLookupWord(clean, activeTurn.naturalEnglish)
                      }
                      title={`Look up "${clean}" in dictionary`}
                      className={`inline rounded px-0.5 transition-colors underline-offset-4 hover:underline hover:text-light-primary dark:hover:text-dark-primary ${
                        isActiveWord
                          ? "bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container"
                          : ""
                      }`}
                    >
                      {token}
                    </button>
                  );
                })}
                ”
              </p>
              <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Tap any word above for instant meaning & pronunciation
              </span>
            </div>

            {/* Inline Quick Dictionary Popover */}
            {(isQuickWordLoading || quickWordEntry) && (
              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/70 p-3.5 flex flex-col gap-2">
                {isQuickWordLoading ? (
                  <div className="flex items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-light-primary dark:text-dark-primary" />
                    <span>Looking up “{quickWordTarget}”...</span>
                  </div>
                ) : (
                  quickWordEntry && (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="font-headline text-base text-light-on-surface dark:text-dark-on-surface">
                            {quickWordEntry.word}
                          </span>
                          <span className="text-xs italic text-light-secondary dark:text-dark-secondary">
                            {quickWordEntry.partOfSpeech}
                          </span>
                          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {quickWordEntry.phonetic}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={onClearQuickWord}
                          aria-label="Close word meaning"
                          className="min-h-[30px] min-w-[30px] -mt-1 -mr-1 flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-xs leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                        {quickWordEntry.meaning}
                      </p>
                      <p className="text-xs font-medium text-light-primary dark:text-dark-primary">
                        {quickWordEntry.nativeLanguage}:{" "}
                        {quickWordEntry.nativeMeaning}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            onPlayAudio({
                              id: `quick-word-${quickWordEntry.id}`,
                              text: quickWordEntry.word,
                              speed,
                              voiceName: profile.coachVoice,
                              style:
                                "Clear, crisp English pronunciation demonstration",
                            })
                          }
                          className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary text-xs font-semibold whitespace-nowrap"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Pronounce</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onOpenWordInDictionary(quickWordEntry.id)
                          }
                          className="min-h-[34px] inline-flex items-center gap-1.5 text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Open in Dictionary</span>
                        </button>
                      </div>
                    </>
                  )
                )}
              </div>
            )}

            {/* Listen & Shadow Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={isShadowLoading}
                onClick={() =>
                  onPlayAudio({
                    id: shadowAudioId,
                    text: activeTurn.naturalEnglish,
                    speed,
                    voiceName: profile.coachVoice,
                    style:
                      "Clear, encouraging spoken English tutor demonstrating natural rhythm",
                  })
                }
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary text-sm font-semibold transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
              >
                {isShadowLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isShadowPlaying ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
                <span>
                  {isShadowLoading
                    ? "Synthesizing..."
                    : isShadowPlaying
                    ? "Stop audio"
                    : "Listen & shadow"}
                </span>
              </button>

              <div
                role="group"
                aria-label="Shadowing playback speed"
                className="flex items-center gap-1 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container"
              >
                {SPEED_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onChangeSpeed(option)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-full font-mono text-xs font-semibold transition-colors tabular-nums ${
                      speed === option
                        ? "bg-light-surface-container-lowest dark:bg-dark-surface-container-highest text-light-on-surface dark:text-dark-on-surface shadow-xs"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    }`}
                  >
                    {option}x
                  </button>
                ))}
              </div>
            </div>

            {/* Why this sounds natural */}
            <div className="border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 pt-3.5 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <h3 className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Why this sounds natural
                </h3>
                <p className="text-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface text-pretty">
                  {activeTurn.whyNatural}
                </p>
              </div>

              {activeTurn.pronunciationTips.length > 0 && (
                <div className="flex flex-col gap-1">
                  <h3 className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Stress & rhythm focus
                  </h3>
                  <ul className="flex flex-col gap-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {activeTurn.pronunciationTips.map((tip, idx) => (
                      <li key={idx} className="leading-snug">
                        · {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center gap-3 pt-1 text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                <span>Fluency {activeTurn.fluencyScore}%</span>
                <span aria-hidden="true">·</span>
                <span>Clarity {activeTurn.clarityScore}%</span>
                {activeTurn.cefrDelta > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-light-secondary dark:text-dark-secondary font-semibold">
                      +{activeTurn.cefrDelta} CEFR pts
                    </span>
                  </>
                )}
              </div>
            </div>
          </article>

          {/* Coach Reply Card */}
          <article className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3.5">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                Coach reply
              </h2>
              <span className="text-xs font-semibold text-light-primary dark:text-dark-primary">
                {activeTurn.coachRole}
              </span>
            </header>

            <p className="text-sm sm:text-base leading-relaxed text-light-on-surface dark:text-dark-on-surface text-pretty">
              “{activeTurn.coachReply}”
            </p>

            <footer className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={isCoachLoading}
                onClick={() =>
                  onPlayAudio({
                    id: coachAudioId,
                    text: activeTurn.coachReply,
                    speed: 1.0,
                    voiceName: scenarioDef.voiceName,
                    style: scenarioDef.voiceStyle,
                  })
                }
                className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {isCoachLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isCoachPlaying ? (
                  <Square className="w-3 h-3 fill-current" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {isCoachLoading
                    ? "Loading voice..."
                    : isCoachPlaying
                    ? "Stop coach"
                    : "Play coach reply"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
              >
                <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showHint ? "Hide starter" : "Need a starter?"}</span>
              </button>
            </footer>

            {showHint && activeTurn.coachHint && (
              <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                  <span className="font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Suggested next reply:{" "}
                  </span>
                  “{activeTurn.coachHint}”
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDraft(activeTurn.coachHint);
                    setShowHint(false);
                  }}
                  className="shrink-0 self-start sm:self-center min-h-[36px] px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary text-xs font-semibold whitespace-nowrap"
                >
                  Use starter
                </button>
              </div>
            )}
          </article>
        </div>

        {/* Left Column on Desktop: Voice Capture Studio + History */}
        <div className="lg:col-span-5 flex flex-col gap-4 order-2 lg:order-1">
          {/* Focal Anchor: Speaking & Input Studio */}
          <section
            aria-label="Speak or type your response"
            className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-xl text-light-on-surface dark:text-dark-on-surface">
                  {scenarioDef.label}
                </h2>
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.autoSpeakAnswer}
                  onClick={onToggleAutoSpeak}
                  className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    profile.autoSpeakAnswer
                      ? "bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container"
                      : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }`}
                >
                  {profile.autoSpeakAnswer ? (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {profile.autoSpeakAnswer
                      ? "Auto-speak: On"
                      : "Auto-speak: Off"}
                  </span>
                </button>
              </div>
              <p className="text-xs leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {scenarioDef.description}
              </p>
            </div>

            {/* Live Recording Waveform or Idle Prompt */}
            <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-4 flex flex-col items-center gap-3.5">
              {isRecording ? (
                <>
                  <div
                    className="flex items-center justify-center gap-1 h-12 w-full"
                    aria-label="Live microphone waveform"
                  >
                    {levels.map((level, i) => (
                      <span
                        key={i}
                        className="w-1.5 rounded-full bg-light-primary dark:bg-dark-primary transition-transform duration-75"
                        style={{
                          height: "40px",
                          transform: `scaleY(${level})`,
                        }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2 font-mono text-xs font-semibold text-light-error dark:text-dark-error tabular-nums">
                    <span>Listening · {formatDuration(elapsedSeconds)}</span>
                  </div>
                </>
              ) : (
                <p className="text-xs text-center text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xs">
                  Speak in Hindi, Hinglish, Tamil, Telugu, Marathi, Bengali, or
                  English—Vaani speaks back the natural English answer aloud.
                </p>
              )}

              <div className="flex items-center justify-center gap-2.5 w-full">
                {isRecording && (
                  <button
                    type="button"
                    onClick={onCancelRecording}
                    className="min-h-[48px] px-4 py-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                )}

                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={handleMicToggle}
                  className={`flex-1 min-h-[52px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-60 whitespace-nowrap ${
                    isRecording
                      ? "bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-on-error"
                      : "bg-light-primary hover:bg-light-primary-container text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary dark:hover:opacity-90"
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      <span>Stop & speak answer</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-5 h-5" />
                      <span>Tap to speak</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Type in Hindi / Hinglish / Regional / English */}
            <form onSubmit={handleFormSubmit} className="flex flex-col gap-2">
              <label
                htmlFor="practice-text-input"
                className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Or type in Hindi, Hinglish, regional language, or English
              </label>
              <div className="flex items-end gap-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-2 focus-within:border-light-primary dark:focus-within:border-dark-primary">
                <textarea
                  id="practice-text-input"
                  rows={2}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleFormSubmit(e);
                    }
                  }}
                  placeholder="e.g. मुझे कल सुबह की मीटिंग रीशेड्यूल करनी है / Kal meeting reschedule karni hai..."
                  className="flex-1 bg-transparent resize-none px-2 py-1 text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || isAnalyzing}
                  aria-label="Translate, coach, and speak answer"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary flex items-center justify-center transition-opacity disabled:opacity-40 hover:opacity-90"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Quick-Try Scenario Prompts */}
            <div className="flex flex-col gap-2 pt-1 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
              <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Quick-try Hinglish & Indian ESL phrases
              </span>
              <div className="flex flex-col gap-1.5">
                {scenarioDef.samplePrompts.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => {
                      onUnlockAudio();
                      setShowHint(false);
                      onClearQuickWord();
                      onSubmitText(sample);
                    }}
                    className="text-left min-h-[40px] px-3 py-2 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high text-xs text-light-on-surface dark:text-dark-on-surface transition-colors disabled:opacity-50"
                  >
                    “{sample}”
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Session Turn History */}
          <section
            aria-label="Conversation turns in this scenario"
            className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Session turns ({turns.length})
              </h3>
              {turns.length > 1 && (
                <button
                  type="button"
                  onClick={onResetScenario}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <div className="flex flex-col divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50 max-h-60 overflow-y-auto">
              {[...turns].reverse().map((turn) => {
                const selected = turn.id === activeTurn.id;
                return (
                  <button
                    key={turn.id}
                    type="button"
                    onClick={() => {
                      setShowHint(false);
                      onClearQuickWord();
                      onSelectTurn(turn.id);
                    }}
                    className={`w-full text-left py-2.5 px-2.5 rounded-lg transition-colors flex flex-col gap-0.5 ${
                      selected
                        ? "bg-light-surface-container dark:bg-dark-surface-container"
                        : "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span className="font-semibold text-light-tertiary dark:text-dark-tertiary truncate">
                        {turn.habitTag}
                      </span>
                      <span className="shrink-0">{turn.timestamp}</span>
                    </div>
                    <p className="text-xs text-light-on-surface dark:text-dark-on-surface line-clamp-1 font-medium">
                      {turn.naturalEnglish}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
