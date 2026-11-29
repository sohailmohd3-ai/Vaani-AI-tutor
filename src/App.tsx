import React, { useEffect, useMemo, useState } from "react";
import {
  AudioWaveform,
  BarChart3,
  BookMarked,
  BookOpen,
  Flame,
  Mic,
  User,
} from "lucide-react";
import { AuthView } from "./components/AuthView";
import { DictionaryView } from "./components/DictionaryView";
import { PhrasebookView } from "./components/PhrasebookView";
import { PracticeView } from "./components/PracticeView";
import { ProfileView } from "./components/ProfileView";
import { ProgressView } from "./components/ProgressView";
import {
  DEFAULT_PROFILE,
  getCefrBand,
  INITIAL_DICTIONARY_ENTRIES,
  INITIAL_SAVED_PHRASES,
  INITIAL_WEEKLY_ACTIVITY,
  SCENARIOS,
} from "./data/scenarios";
import { useAudioCoach } from "./hooks/useAudioCoach";
import { RecordedAudio, useVoiceRecorder } from "./hooks/useVoiceRecorder";
import { postJson } from "./utils/api";
import {
  DailyActivity,
  DictionaryEntry,
  HabitCategory,
  LearnerProfile,
  NavTab,
  PlaybackSpeed,
  PracticeTurn,
  SavedPhrase,
  ScenarioId,
  VoiceName,
} from "./types";

const STORAGE_KEY = "vaani_speech_tutor_v2";

type TurnsByScenario = Record<ScenarioId, PracticeTurn[]>;

function createInitialTurns(): TurnsByScenario {
  return {
    free_chat: [SCENARIOS.free_chat.initialTurn],
    job_interview: [SCENARIOS.job_interview.initialTurn],
    corporate_standup: [SCENARIOS.corporate_standup.initialTurn],
    cafe_order: [SCENARIOS.cafe_order.initialTurn],
    client_pitch: [SCENARIOS.client_pitch.initialTurn],
  };
}

interface PersistedState {
  isAuthenticated: boolean;
  profile: LearnerProfile;
  turnsByScenario: TurnsByScenario;
  savedPhrases: SavedPhrase[];
  dictionaryEntries: DictionaryEntry[];
  weeklyActivity: DailyActivity[];
}

function loadState(): PersistedState {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem("vaani_speech_tutor_v1");
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        isAuthenticated: parsed.isAuthenticated ?? true,
        profile: { ...DEFAULT_PROFILE, ...(parsed.profile || {}) },
        turnsByScenario: {
          ...createInitialTurns(),
          ...(parsed.turnsByScenario || {}),
        },
        savedPhrases: parsed.savedPhrases || INITIAL_SAVED_PHRASES,
        dictionaryEntries:
          parsed.dictionaryEntries && parsed.dictionaryEntries.length > 0
            ? parsed.dictionaryEntries
            : INITIAL_DICTIONARY_ENTRIES,
        weeklyActivity: parsed.weeklyActivity || INITIAL_WEEKLY_ACTIVITY,
      };
    }
  } catch {
    // Ignore corrupted storage and initialize cleanly
  }
  return {
    isAuthenticated: true,
    profile: DEFAULT_PROFILE,
    turnsByScenario: createInitialTurns(),
    savedPhrases: INITIAL_SAVED_PHRASES,
    dictionaryEntries: INITIAL_DICTIONARY_ENTRIES,
    weeklyActivity: INITIAL_WEEKLY_ACTIVITY,
  };
}

const VALID_HABIT_CATEGORIES: HabitCategory[] = [
  "State Verbs",
  "Redundancies",
  "Polite Framing",
  "Hinglish",
  "Natural Fluency",
];

function normalizeHabitCategory(input: unknown): HabitCategory {
  if (
    typeof input === "string" &&
    VALID_HABIT_CATEGORIES.includes(input as HabitCategory)
  ) {
    return input as HabitCategory;
  }
  return "State Verbs";
}

export default function App() {
  const initial = useMemo(() => loadState(), []);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    initial.isAuthenticated
  );
  const [activeTab, setActiveTab] = useState<NavTab>("practice");
  const [scenario, setScenario] = useState<ScenarioId>("job_interview");
  const [profile, setProfile] = useState<LearnerProfile>(initial.profile);
  const [turnsByScenario, setTurnsByScenario] = useState<TurnsByScenario>(
    initial.turnsByScenario
  );
  const [selectedTurnIds, setSelectedTurnIds] = useState<
    Partial<Record<ScenarioId, string>>
  >({});
  const [savedPhrases, setSavedPhrases] = useState<SavedPhrase[]>(
    initial.savedPhrases
  );
  const [dictionaryEntries, setDictionaryEntries] = useState<DictionaryEntry[]>(
    initial.dictionaryEntries
  );
  const [activeDictionaryId, setActiveDictionaryId] = useState<string | null>(
    initial.dictionaryEntries[0]?.id || null
  );
  const [isLookingUpDict, setIsLookingUpDict] = useState(false);
  const [dictError, setDictError] = useState<string | null>(null);

  // Inline word lookup inside PracticeView
  const [quickWordTarget, setQuickWordTarget] = useState<string | null>(null);
  const [quickWordEntry, setQuickWordEntry] = useState<DictionaryEntry | null>(
    null
  );
  const [isQuickWordLoading, setIsQuickWordLoading] = useState(false);

  const [weeklyActivity, setWeeklyActivity] = useState<DailyActivity[]>(
    initial.weeklyActivity
  );
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(
    initial.profile.defaultSpeed
  );

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeStage, setAnalyzeStage] = useState("");
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const audioCoach = useAudioCoach();
  const voiceRecorder = useVoiceRecorder();

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (profile.darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [profile.darkMode]);

  // Persist application state locally
  useEffect(() => {
    try {
      const payload: PersistedState = {
        isAuthenticated,
        profile,
        turnsByScenario,
        savedPhrases,
        dictionaryEntries,
        weeklyActivity,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage quota fallback
    }
  }, [
    isAuthenticated,
    profile,
    turnsByScenario,
    savedPhrases,
    dictionaryEntries,
    weeklyActivity,
  ]);

  const currentTurns = turnsByScenario[scenario] || [
    SCENARIOS[scenario].initialTurn,
  ];
  const selectedId = selectedTurnIds[scenario];
  const activeTurn =
    currentTurns.find((t) => t.id === selectedId) ||
    currentTurns[currentTurns.length - 1];

  const activeDictionaryEntry =
    dictionaryEntries.find((e) => e.id === activeDictionaryId) ||
    dictionaryEntries[0] ||
    null;

  const allTurns = useMemo(() => {
    return Object.values(turnsByScenario).flat();
  }, [turnsByScenario]);

  const cefr = getCefrBand(profile.cefrScore);

  const handleChangeSpeed = (speed: PlaybackSpeed) => {
    setPlaybackSpeed(speed);
    audioCoach.updatePlaybackRate(speed);
  };

  const handleUpdateProfile = (patch: Partial<LearnerProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      if (patch.defaultSpeed) {
        setPlaybackSpeed(patch.defaultSpeed);
        audioCoach.updatePlaybackRate(patch.defaultSpeed);
      }
      return next;
    });
  };

  const fetchDictionaryEntry = async (
    rawWord: string,
    contextSentence?: string
  ): Promise<DictionaryEntry> => {
    const cleaned = rawWord.trim();
    const existing = dictionaryEntries.find(
      (item) =>
        (item.word.toLowerCase() === cleaned.toLowerCase() ||
          item.query.toLowerCase() === cleaned.toLowerCase()) &&
        item.nativeLanguage === profile.nativeLanguage
    );
    if (existing) {
      return existing;
    }

    const data = await postJson<{
      word?: string;
      query?: string;
      phonetic?: string;
      partOfSpeech?: string;
      meaning?: string;
      nativeMeaning?: string;
      nativeLanguage?: string;
      examples?: string[];
      synonyms?: string[];
      commonMistake?: string;
    }>("/api/dictionary/lookup", {
      word: cleaned,
      nativeLanguage: profile.nativeLanguage,
      contextSentence,
    });

    const created: DictionaryEntry = {
      id: `dict-${Date.now()}`,
      word: data.word || cleaned,
      query: data.query || cleaned,
      phonetic: data.phonetic || "",
      partOfSpeech: data.partOfSpeech || "word",
      meaning: data.meaning || "",
      nativeMeaning: data.nativeMeaning || "",
      nativeLanguage: data.nativeLanguage || profile.nativeLanguage,
      examples: Array.isArray(data.examples) ? data.examples.slice(0, 2) : [],
      synonyms: Array.isArray(data.synonyms) ? data.synonyms.slice(0, 4) : [],
      commonMistake: data.commonMistake || "",
      saved: false,
      lookedUpAt: "Just now",
    };

    setDictionaryEntries((prev) => [
      created,
      ...prev.filter(
        (item) =>
          item.word.toLowerCase() !== created.word.toLowerCase() ||
          item.nativeLanguage !== created.nativeLanguage
      ),
    ]);
    return created;
  };

  const handleDictionaryLookup = async (
    word: string,
    contextSentence?: string
  ) => {
    setDictError(null);
    setIsLookingUpDict(true);
    try {
      const entry = await fetchDictionaryEntry(word, contextSentence);
      setActiveDictionaryId(entry.id);
    } catch (err) {
      setDictError(
        err instanceof Error ? err.message : "Could not look up that word."
      );
    } finally {
      setIsLookingUpDict(false);
    }
  };

  const handleQuickLookupWord = async (
    word: string,
    contextSentence: string
  ) => {
    setQuickWordTarget(word);
    setQuickWordEntry(null);
    setIsQuickWordLoading(true);
    setAnalyzeError(null);
    try {
      const entry = await fetchDictionaryEntry(word, contextSentence);
      setQuickWordEntry(entry);
      setActiveDictionaryId(entry.id);
    } catch (err) {
      setQuickWordTarget(null);
      setAnalyzeError(
        err instanceof Error ? err.message : "Unable to look up that word."
      );
    } finally {
      setIsQuickWordLoading(false);
    }
  };

  const handleToggleSaveDictionary = (id: string) => {
    setDictionaryEntries((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, saved: !item.saved } : item
      )
    );
  };

  const handleDeleteDictionary = (id: string) => {
    setDictionaryEntries((prev) => prev.filter((item) => item.id !== id));
    if (activeDictionaryId === id) {
      setActiveDictionaryId(null);
    }
  };

  const runCoachingAnalysis = async (input: {
    text?: string;
    audio?: RecordedAudio;
  }) => {
    setAnalyzeError(null);
    audioCoach.clearAudioError();
    voiceRecorder.clearMicError();
    audioCoach.stop();

    setIsAnalyzing(true);
    setAnalyzeStage(
      input.audio
        ? "Transcribing your voice with Gemini..."
        : "Translating & coaching your spoken English..."
    );

    try {
      const recentHistory = currentTurns.slice(-4).map((t) => ({
        userSaid: t.transcript,
        coachReply: t.coachReply,
      }));

      const data = await postJson<{
        transcript: string;
        detectedLanguageMix?: string;
        isNonEnglishOrMixed?: boolean;
        naturalEnglish: string;
        habitTag?: string;
        habitCategory?: string;
        whyNatural: string;
        pronunciationTips?: string[];
        coachRole?: string;
        coachReply: string;
        coachHint?: string;
        fluencyScore?: number;
        clarityScore?: number;
        cefrDelta?: number;
      }>("/api/coach/analyze", {
        text: input.text,
        audioBase64: input.audio?.base64,
        audioMimeType: input.audio?.mimeType,
        scenario,
        history: recentHistory,
        nativeLanguage: profile.nativeLanguage,
      });

      const newTurn: PracticeTurn = {
        id: `turn-${Date.now()}`,
        scenario,
        timestamp: "Just now",
        transcript: data.transcript,
        detectedLanguageMix: data.detectedLanguageMix || "Indian English",
        isNonEnglishOrMixed: Boolean(data.isNonEnglishOrMixed),
        naturalEnglish: data.naturalEnglish,
        habitTag: data.habitTag || "Indian ESL Habit",
        habitCategory: normalizeHabitCategory(data.habitCategory),
        whyNatural: data.whyNatural,
        pronunciationTips: Array.isArray(data.pronunciationTips)
          ? data.pronunciationTips.slice(0, 2)
          : [],
        coachRole: data.coachRole || SCENARIOS[scenario].coachRole,
        coachReply: data.coachReply,
        coachHint: data.coachHint || "",
        fluencyScore: Number(data.fluencyScore) || 78,
        clarityScore: Number(data.clarityScore) || 82,
        cefrDelta: Number(data.cefrDelta) || 1,
        saved: false,
      };

      setTurnsByScenario((prev) => ({
        ...prev,
        [scenario]: [...(prev[scenario] || []), newTurn],
      }));
      setSelectedTurnIds((prev) => ({ ...prev, [scenario]: newTurn.id }));

      // Increment speaking minutes & CEFR score realistically
      const minutesAdded = input.audio
        ? Math.max(
            0.4,
            Number((input.audio.durationSeconds / 60 + 0.3).toFixed(1))
          )
        : 0.6;

      setProfile((prev) => ({
        ...prev,
        todayMinutes: Number((prev.todayMinutes + minutesAdded).toFixed(1)),
        cefrScore: Math.min(
          99,
          Math.max(40, prev.cefrScore + Math.max(0, newTurn.cefrDelta))
        ),
      }));

      setWeeklyActivity((prev) =>
        prev.map((day, idx) =>
          idx === prev.length - 1
            ? {
                ...day,
                minutes: Number((day.minutes + minutesAdded).toFixed(1)),
                turns: day.turns + 1,
              }
            : day
        )
      );

      // Automatically speak back the correct natural English answer aloud
      // (especially when the user spoke/typed in Hindi, Hinglish, or any regional language,
      // or whenever Auto-speak is enabled).
      if (profile.autoSpeakAnswer && newTurn.naturalEnglish) {
        void audioCoach.play({
          id: `shadow-${newTurn.id}`,
          text: newTurn.naturalEnglish,
          speed: playbackSpeed,
          voiceName: profile.coachVoice,
          style:
            "Clear, warm, natural spoken English tutor speaking the corrected answer aloud",
        });
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while analyzing your speech.";
      setAnalyzeError(msg);
    } finally {
      setIsAnalyzing(false);
      setAnalyzeStage("");
    }
  };

  const handleToggleSaveTurn = (turn: PracticeTurn) => {
    const existing = savedPhrases.find(
      (p) =>
        p.natural.trim().toLowerCase() ===
        turn.naturalEnglish.trim().toLowerCase()
    );

    if (existing) {
      setSavedPhrases((prev) => prev.filter((p) => p.id !== existing.id));
      setTurnsByScenario((prev) => ({
        ...prev,
        [turn.scenario]: prev[turn.scenario].map((item) =>
          item.id === turn.id ? { ...item, saved: false } : item
        ),
      }));
    } else {
      const created: SavedPhrase = {
        id: `phrase-${Date.now()}`,
        original: turn.transcript,
        natural: turn.naturalEnglish,
        whyNatural: turn.whyNatural,
        habitTag: turn.habitTag,
        habitCategory: turn.habitCategory,
        scenario: turn.scenario,
        mastered: false,
        savedAt: "Just now",
      };
      setSavedPhrases((prev) => [created, ...prev]);
      setTurnsByScenario((prev) => ({
        ...prev,
        [turn.scenario]: prev[turn.scenario].map((item) =>
          item.id === turn.id ? { ...item, saved: true } : item
        ),
      }));
    }
  };

  const handleToggleMastered = (phraseId: string) => {
    setSavedPhrases((prev) =>
      prev.map((p) => (p.id === phraseId ? { ...p, mastered: !p.mastered } : p))
    );
  };

  const handleDeletePhrase = (phraseId: string) => {
    setSavedPhrases((prev) => prev.filter((p) => p.id !== phraseId));
  };

  const handleResetScenario = () => {
    audioCoach.stop();
    const seed = SCENARIOS[scenario].initialTurn;
    setTurnsByScenario((prev) => ({
      ...prev,
      [scenario]: [seed],
    }));
    setSelectedTurnIds((prev) => ({ ...prev, [scenario]: seed.id }));
  };

  const handleResetAppData = () => {
    audioCoach.stop();
    setProfile(DEFAULT_PROFILE);
    setPlaybackSpeed(DEFAULT_PROFILE.defaultSpeed);
    setTurnsByScenario(createInitialTurns());
    setSelectedTurnIds({});
    setSavedPhrases(INITIAL_SAVED_PHRASES);
    setDictionaryEntries(INITIAL_DICTIONARY_ENTRIES);
    setActiveDictionaryId(INITIAL_DICTIONARY_ENTRIES[0]?.id || null);
    setWeeklyActivity(INITIAL_WEEKLY_ACTIVITY);
    setActiveTab("practice");
  };

  const handlePlayVoicePreview = (voice: VoiceName) => {
    audioCoach.play({
      id: `preview-${voice}`,
      text: "Hi there! I'll help you sound clear, calm, and natural in every English conversation.",
      speed: profile.defaultSpeed,
      voiceName: voice,
      style: "Warm, articulate English speech tutor introducing themselves",
    });
  };

  if (!isAuthenticated) {
    return (
      <AuthView
        initialPhone={profile.phone}
        initialName={profile.name}
        initialLanguage={profile.nativeLanguage}
        onAuthenticate={({ phone, name, nativeLanguage }) => {
          setProfile((prev) => ({
            ...prev,
            phone,
            name: name || prev.name,
            nativeLanguage: nativeLanguage || prev.nativeLanguage,
          }));
          setIsAuthenticated(true);
          setActiveTab("practice");
        }}
      />
    );
  }

  const NAV_ITEMS: Array<{
    id: NavTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "practice", label: "Practice", mobileLabel: "Practice", icon: Mic },
    {
      id: "dictionary",
      label: "Dictionary",
      mobileLabel: "Dictionary",
      icon: BookOpen,
    },
    {
      id: "phrasebook",
      label: "Phrasebook",
      mobileLabel: "Phrases",
      icon: BookMarked,
    },
    {
      id: "progress",
      label: "Progress",
      mobileLabel: "Progress",
      icon: BarChart3,
    },
    { id: "profile", label: "Profile", mobileLabel: "Profile", icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Sticky Top Header (Clean 3-zone contract, 56px height) */}
      <header className="sticky top-0 z-30 h-14 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab("practice")}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none"
          >
            <span className="w-8 h-8 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">
              <AudioWaveform className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-lg leading-none text-light-on-surface dark:text-dark-on-surface">
              Vaani Tutor
            </span>
          </button>

          {/* Zone 2: Desktop Navigation Links (5 concise single-line links) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "text-light-primary dark:text-dark-primary"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-[17px] h-0.5 bg-light-primary dark:bg-dark-primary"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact CEFR & Streak Standing */}
          <button
            type="button"
            onClick={() => setActiveTab("progress")}
            aria-label={`CEFR ${cefr.band} score ${profile.cefrScore}, ${profile.streakDays} day streak`}
            className="flex items-center gap-3 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
          >
            <span className="text-light-secondary dark:text-dark-secondary">
              {cefr.band} · {profile.cefrScore}
            </span>
            <span
              aria-hidden="true"
              className="text-light-outline-variant dark:text-dark-outline-variant"
            >
              /
            </span>
            <span className="inline-flex items-center gap-1 text-light-tertiary dark:text-dark-tertiary">
              <Flame className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>{profile.streakDays}d</span>
            </span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
        {activeTab === "practice" && (
          <PracticeView
            scenario={scenario}
            turns={currentTurns}
            activeTurn={activeTurn}
            profile={profile}
            speed={playbackSpeed}
            isAnalyzing={isAnalyzing}
            analyzeStage={analyzeStage}
            analyzeError={analyzeError}
            audioError={audioCoach.audioError}
            playingId={audioCoach.playingId}
            loadingId={audioCoach.loadingId}
            isRecording={voiceRecorder.isRecording}
            elapsedSeconds={voiceRecorder.elapsedSeconds}
            levels={voiceRecorder.levels}
            micError={voiceRecorder.micError}
            quickWordEntry={quickWordEntry}
            isQuickWordLoading={isQuickWordLoading}
            quickWordTarget={quickWordTarget}
            onSelectScenario={(id) => {
              audioCoach.stop();
              setScenario(id);
            }}
            onSelectTurn={(turnId) =>
              setSelectedTurnIds((prev) => ({ ...prev, [scenario]: turnId }))
            }
            onResetScenario={handleResetScenario}
            onChangeSpeed={handleChangeSpeed}
            onToggleAutoSpeak={() =>
              handleUpdateProfile({
                autoSpeakAnswer: !profile.autoSpeakAnswer,
              })
            }
            onUnlockAudio={audioCoach.unlockAudio}
            onSubmitText={(text) => runCoachingAnalysis({ text })}
            onStartRecording={voiceRecorder.startRecording}
            onStopRecording={voiceRecorder.stopRecording}
            onCancelRecording={voiceRecorder.cancelRecording}
            onSubmitAudio={(audio) => runCoachingAnalysis({ audio })}
            onPlayAudio={audioCoach.play}
            onToggleSaveTurn={handleToggleSaveTurn}
            onQuickLookupWord={handleQuickLookupWord}
            onClearQuickWord={() => {
              setQuickWordTarget(null);
              setQuickWordEntry(null);
            }}
            onOpenWordInDictionary={(entryId) => {
              setActiveDictionaryId(entryId);
              setActiveTab("dictionary");
            }}
            onDismissError={() => {
              setAnalyzeError(null);
              voiceRecorder.clearMicError();
              audioCoach.clearAudioError();
            }}
          />
        )}

        {activeTab === "dictionary" && (
          <DictionaryView
            entries={dictionaryEntries}
            activeEntry={activeDictionaryEntry}
            nativeLanguage={profile.nativeLanguage}
            coachVoice={profile.coachVoice}
            speed={playbackSpeed}
            isLookingUp={isLookingUpDict}
            lookupError={dictError || audioCoach.audioError}
            playingId={audioCoach.playingId}
            loadingId={audioCoach.loadingId}
            onLookupWord={handleDictionaryLookup}
            onSelectEntry={(id) => setActiveDictionaryId(id)}
            onToggleSaveEntry={handleToggleSaveDictionary}
            onDeleteEntry={handleDeleteDictionary}
            onPlayAudio={audioCoach.play}
            onDismissError={() => {
              setDictError(null);
              audioCoach.clearAudioError();
            }}
          />
        )}

        {activeTab === "phrasebook" && (
          <PhrasebookView
            phrases={savedPhrases}
            speed={playbackSpeed}
            coachVoice={profile.coachVoice}
            playingId={audioCoach.playingId}
            loadingId={audioCoach.loadingId}
            onPlayAudio={audioCoach.play}
            onToggleMastered={handleToggleMastered}
            onDeletePhrase={handleDeletePhrase}
            onGoToPractice={() => setActiveTab("practice")}
          />
        )}

        {activeTab === "progress" && (
          <ProgressView
            profile={profile}
            weeklyActivity={weeklyActivity}
            allTurns={allTurns}
            savedPhrases={savedPhrases}
            onChangeDailyGoal={(minutes) =>
              handleUpdateProfile({ dailyGoalMinutes: minutes })
            }
            onLaunchScenario={(id) => {
              setScenario(id);
              setActiveTab("practice");
            }}
          />
        )}

        {activeTab === "profile" && (
          <ProfileView
            profile={profile}
            playingId={audioCoach.playingId}
            loadingId={audioCoach.loadingId}
            onUpdateProfile={handleUpdateProfile}
            onPlayVoicePreview={handlePlayVoicePreview}
            onSignOut={() => {
              audioCoach.stop();
              setIsAuthenticated(false);
            }}
            onResetAppData={handleResetAppData}
          />
        )}
      </main>

      {/* Fixed Mobile Bottom Navigation Bar (Natural Thumb Zone, 60px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-[60px] bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-md border-t border-light-outline-variant dark:border-dark-outline-variant"
      >
        <div className="grid grid-cols-5 h-full max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? "text-light-primary dark:text-dark-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
                <span className="text-[10px] font-semibold tracking-tight">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
