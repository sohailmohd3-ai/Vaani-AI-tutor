export type ScenarioId =
  | "free_chat"
  | "job_interview"
  | "corporate_standup"
  | "cafe_order"
  | "client_pitch";

export type NavTab =
  | "practice"
  | "dictionary"
  | "phrasebook"
  | "progress"
  | "profile";

export type HabitCategory =
  | "State Verbs"
  | "Redundancies"
  | "Polite Framing"
  | "Hinglish"
  | "Natural Fluency";

export type VoiceName = "Kore" | "Charon" | "Puck" | "Fenrir" | "Zephyr";

export type PlaybackSpeed = 0.75 | 0.9 | 1.0 | 1.15;

export interface PracticeTurn {
  id: string;
  scenario: ScenarioId;
  timestamp: string;
  transcript: string;
  detectedLanguageMix: string;
  isNonEnglishOrMixed?: boolean;
  naturalEnglish: string;
  habitTag: string;
  habitCategory: HabitCategory;
  whyNatural: string;
  pronunciationTips: string[];
  coachRole: string;
  coachReply: string;
  coachHint: string;
  fluencyScore: number;
  clarityScore: number;
  cefrDelta: number;
  saved?: boolean;
}

export interface DictionaryEntry {
  id: string;
  word: string;
  query: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  nativeMeaning: string;
  nativeLanguage: string;
  examples: string[];
  synonyms: string[];
  commonMistake: string;
  saved?: boolean;
  lookedUpAt: string;
}

export interface SavedPhrase {
  id: string;
  original: string;
  natural: string;
  whyNatural: string;
  habitTag: string;
  habitCategory: HabitCategory;
  scenario: ScenarioId;
  mastered: boolean;
  savedAt: string;
}

export interface DailyActivity {
  day: string;
  minutes: number;
  turns: number;
}

export interface LearnerProfile {
  name: string;
  phone: string;
  nativeLanguage: string;
  dailyGoalMinutes: number;
  todayMinutes: number;
  streakDays: number;
  cefrScore: number; // 0-100 mapped to A2/B1/B2/C1
  defaultSpeed: PlaybackSpeed;
  coachVoice: VoiceName;
  autoSpeakAnswer: boolean;
  darkMode: boolean;
}

export interface ScenarioDefinition {
  id: ScenarioId;
  label: string;
  coachRole: string;
  voiceName: VoiceName;
  voiceStyle: string;
  description: string;
  samplePrompts: string[];
  initialTurn: PracticeTurn;
}
