import {
  DailyActivity,
  LearnerProfile,
  SavedPhrase,
  ScenarioDefinition,
  ScenarioId,
} from "../types";

export const SCENARIOS: Record<ScenarioId, ScenarioDefinition> = {
  job_interview: {
    id: "job_interview",
    label: "Job Interview",
    coachRole: "Senior HR Director",
    voiceName: "Charon",
    voiceStyle: "Calm, composed senior hiring director with clear pacing",
    description:
      "Answer behavioral questions confidently without filler words or direct translations.",
    samplePrompts: [
      "Myself Rahul and I am having 4 years of experience in backend.",
      "Actually we did the needful and prepone the release before Friday.",
      "Sir, my weakness is I am working too hard sometimes.",
    ],
    initialTurn: {
      id: "seed-job-1",
      scenario: "job_interview",
      timestamp: "Just now",
      transcript:
        "Sir, actually I am knowing this project very well and I will revert back to you by evening.",
      detectedLanguageMix: "Indian English",
      naturalEnglish:
        "I know this project very well, and I'll get back to you by evening.",
      habitTag: "Indian ESL Habit",
      habitCategory: "State Verbs",
      whyNatural:
        'Use "I know" instead of "I am knowing"—state verbs rarely take -ing. Also, "get back to you" replaces the redundant "revert back" and drops unnecessary "Sir, actually".',
      pronunciationTips: [
        'Stress the first syllable in PRO-ject (noun), not pro-JECT.',
        'Link "get back to you" smoothly as one breath group.',
      ],
      coachRole: "Senior HR Director",
      coachReply:
        "That's clear and confident. Could you walk me through a specific deadline you managed on that project?",
      coachHint:
        "Last quarter, we had to ship a payment migration in ten days, so I broke the milestones into daily check-ins.",
      fluencyScore: 76,
      clarityScore: 82,
      cefrDelta: 2,
      saved: true,
    },
  },
  corporate_standup: {
    id: "corporate_standup",
    label: "Standup",
    coachRole: "Engineering Lead",
    voiceName: "Puck",
    voiceStyle: "Crisp, upbeat engineering lead in a morning team sync",
    description:
      "Give sharp 30-second daily updates on progress, blockers, and handoffs.",
    samplePrompts: [
      "Yesterday I was doing the API testing only, today I will discuss about login bug.",
      "I am stucked in deployment because staging server is not working since morning.",
      "Kal raat ko PR raise kiya tha, waiting for review from DevOps team.",
    ],
    initialTurn: {
      id: "seed-standup-1",
      scenario: "corporate_standup",
      timestamp: "Earlier today",
      transcript:
        "Yesterday I had a doubt regarding the API timeout, so today I will discuss about it with QA.",
      detectedLanguageMix: "Indian English",
      naturalEnglish:
        "Yesterday I had a question about the API timeout, so I'll sync with QA on it today.",
      habitTag: "Redundant Preposition",
      habitCategory: "Redundancies",
      whyNatural:
        'In global standups, "have a question" is clearer than "have a doubt", and "discuss" never takes "about" after it—"sync with QA on it" sounds natural and concise.',
      pronunciationTips: [
        'Keep "question" crisp with a soft "ch" sound: KWES-chun.',
        'Pause briefly after "timeout" before starting the next clause.',
      ],
      coachRole: "Engineering Lead",
      coachReply:
        "Sounds good—flag me if QA reproduces the timeout on staging. Do you need anyone else on that quick sync?",
      coachHint:
        "No blockers right now; I'll loop in Priya if it turns out to be a database index issue.",
      fluencyScore: 79,
      clarityScore: 84,
      cefrDelta: 2,
      saved: false,
    },
  },
  cafe_order: {
    id: "cafe_order",
    label: "Cafe Order",
    coachRole: "Specialty Barista",
    voiceName: "Zephyr",
    voiceStyle: "Warm, friendly specialty coffee shop barista",
    description:
      "Order food, customize drinks, and make natural small talk effortlessly.",
    samplePrompts: [
      "Give me one cold coffee with less sugar and parcel it please.",
      "Bhaiya, oat milk available hai kya? Make it medium hot latte.",
      "Can you please tell me what is the best pastry you are having today?",
    ],
    initialTurn: {
      id: "seed-cafe-1",
      scenario: "cafe_order",
      timestamp: "Yesterday",
      transcript:
        "Can you give me one iced americano with less ice, and make it parcel please?",
      detectedLanguageMix: "Indian English",
      naturalEnglish:
        "Could I get an iced Americano with light ice to go, please?",
      habitTag: "Polite Framing",
      habitCategory: "Polite Framing",
      whyNatural:
        '"Could I get..." is the most natural way to order at a cafe, and "light ice, to go" replaces "less ice" and "parcel" smoothly.',
      pronunciationTips: [
        'Use rising friendly intonation on "please?" at the end.',
        'Blend "Could I" smoothly so it flows like "Cuh-dai".',
      ],
      coachRole: "Specialty Barista",
      coachReply:
        "Sure thing, one iced Americano with light ice to go! Would you like to add a warm almond croissant with that?",
      coachHint:
        "That sounds great—I'll take one croissant as well, thanks.",
      fluencyScore: 81,
      clarityScore: 85,
      cefrDelta: 2,
      saved: true,
    },
  },
  client_pitch: {
    id: "client_pitch",
    label: "Client Pitch",
    coachRole: "Product Stakeholder",
    voiceName: "Fenrir",
    voiceStyle: "Articulate, respectful international product executive",
    description:
      "Present roadmaps, push back politely on scope creep, and align timelines.",
    samplePrompts: [
      "We are trying our level best to finish before Monday anyhow.",
      "Kindly do the needful and share the updated sheet by EOD.",
      "Actually this feature will take more time because backend is not ready yet.",
    ],
    initialTurn: {
      id: "seed-client-1",
      scenario: "client_pitch",
      timestamp: "2 days ago",
      transcript:
        "Actually we are trying our level best to deliver the dashboard by Friday only.",
      detectedLanguageMix: "Indian English",
      naturalEnglish:
        "We're on track to deliver the dashboard by Friday.",
      habitTag: "Filler & Emphasis",
      habitCategory: "Redundancies",
      whyNatural:
        'Dropping "actually", "level best", and trailing "only" projects calm ownership and executive presence during client reviews.',
      pronunciationTips: [
        'Place steady downward inflection on "Friday" to sound assured.',
        'Pronounce "We\'re" smoothly without over-stressing the contraction.',
      ],
      coachRole: "Product Stakeholder",
      coachReply:
        "Appreciate the clarity. If the analytics charts are ready Friday, when can our team start user acceptance testing?",
      coachHint:
        "Your team can start testing Monday morning, and I'll share a walkthrough link right after we deploy.",
      fluencyScore: 74,
      clarityScore: 80,
      cefrDelta: 2,
      saved: false,
    },
  },
  free_chat: {
    id: "free_chat",
    label: "Free Chat",
    coachRole: "Conversation Partner",
    voiceName: "Kore",
    voiceStyle: "Warm, encouraging everyday English tutor",
    description:
      "Speak in Hinglish, Hindi, or English about your day and hear the natural English version.",
    samplePrompts: [
      "Aaj office mein bahut kaam tha, so I am feeling very much tired.",
      "Over the weekend I went to my native place to meet my cousin brother.",
      "I want to improve my English fluency because I hesitate while speaking in meetings.",
    ],
    initialTurn: {
      id: "seed-free-1",
      scenario: "free_chat",
      timestamp: "2 days ago",
      transcript:
        "Aaj ka din kaafi hectic tha, so I am thinking to watch a movie and relax.",
      detectedLanguageMix: "Hinglish",
      naturalEnglish:
        "Today was pretty hectic, so I'm thinking of watching a movie to unwind.",
      habitTag: "Hinglish + Gerund",
      habitCategory: "Hinglish",
      whyNatural:
        'After "thinking of", English uses the -ing form ("watching") rather than "to watch", and "unwind" captures relaxing after a long day naturally.',
      pronunciationTips: [
        'Reduce "of" in "thinking of" to a quick, soft "uhv".',
        'Stress the second syllable in un-WIND.',
      ],
      coachRole: "Conversation Partner",
      coachReply:
        "You definitely earned a quiet evening! Are you in the mood for a lighthearted comedy or a thriller tonight?",
      coachHint:
        "Probably a lighthearted comedy—something easy to watch without thinking too hard.",
      fluencyScore: 72,
      clarityScore: 79,
      cefrDelta: 1,
      saved: false,
    },
  },
};

export const SCENARIO_ORDER: ScenarioId[] = [
  "free_chat",
  "job_interview",
  "corporate_standup",
  "cafe_order",
  "client_pitch",
];

export const INITIAL_SAVED_PHRASES: SavedPhrase[] = [
  {
    id: "phrase-1",
    original:
      "Sir, actually I am knowing this project very well and I will revert back to you by evening.",
    natural:
      "I know this project very well, and I'll get back to you by evening.",
    whyNatural:
      'State verbs like "know" stay in simple present, and "get back to you" replaces the redundant "revert back".',
    habitTag: "Indian ESL Habit",
    habitCategory: "State Verbs",
    scenario: "job_interview",
    mastered: false,
    savedAt: "Today",
  },
  {
    id: "phrase-2",
    original:
      "Can you give me one iced americano with less ice, and make it parcel please?",
    natural: "Could I get an iced Americano with light ice to go, please?",
    whyNatural:
      '"Could I get..." sounds warm and effortless, while "to go" replaces "parcel" in international settings.',
    habitTag: "Polite Framing",
    habitCategory: "Polite Framing",
    scenario: "cafe_order",
    mastered: true,
    savedAt: "Yesterday",
  },
  {
    id: "phrase-3",
    original:
      "Let's discuss about the timeline and prepone the demo if possible.",
    natural:
      "Let's discuss the timeline and move the demo up if possible.",
    whyNatural:
      '"Discuss" takes a direct object without "about", and "move up" is universally understood instead of "prepone".',
    habitTag: "Redundant Preposition",
    habitCategory: "Redundancies",
    scenario: "corporate_standup",
    mastered: false,
    savedAt: "2 days ago",
  },
  {
    id: "phrase-4",
    original:
      "Aaj ka din kaafi hectic tha, so I am thinking to watch a movie.",
    natural:
      "Today was pretty hectic, so I'm thinking of watching a movie to unwind.",
    whyNatural:
      'Pair "thinking of" with an -ing verb ("watching") for smooth everyday conversational rhythm.',
    habitTag: "Hinglish + Gerund",
    habitCategory: "Hinglish",
    scenario: "free_chat",
    mastered: false,
    savedAt: "3 days ago",
  },
];

export const INITIAL_WEEKLY_ACTIVITY: DailyActivity[] = [
  { day: "Tue", minutes: 6.5, turns: 8 },
  { day: "Wed", minutes: 10.2, turns: 12 },
  { day: "Thu", minutes: 8.4, turns: 10 },
  { day: "Fri", minutes: 11.0, turns: 14 },
  { day: "Sat", minutes: 5.5, turns: 7 },
  { day: "Sun", minutes: 9.8, turns: 11 },
  { day: "Today", minutes: 4.2, turns: 5 },
];

export const DEFAULT_PROFILE: LearnerProfile = {
  name: "Aarav Sharma",
  phone: "98765 43210",
  nativeLanguage: "Hindi / Hinglish",
  dailyGoalMinutes: 10,
  todayMinutes: 4.2,
  streakDays: 5,
  cefrScore: 68,
  defaultSpeed: 0.9,
  coachVoice: "Kore",
  autoSpeakAnswer: true,
  darkMode: false,
};

export const SUGGESTED_DICTIONARY_WORDS = [
  "revert",
  "unwind",
  "prepone",
  "bandwidth",
  "hesitate",
  "tentative",
  "escalate",
  "jugaad",
];

export const INITIAL_DICTIONARY_ENTRIES: import("../types").DictionaryEntry[] = [
  {
    id: "dict-seed-1",
    word: "unwind",
    query: "unwind",
    phonetic: "/ʌnˈwaɪnd/ · un-WIND",
    partOfSpeech: "verb",
    meaning:
      "To relax and let go of stress or tension after a busy day of work or study.",
    nativeMeaning: "तनाव दूर करना / आराम करना (aaram karna, relax hona)",
    nativeLanguage: "Hindi / Hinglish",
    examples: [
      "After a ten-hour sprint review, I like to take a walk to unwind.",
      "We put on some light music in the evening to help everyone unwind.",
    ],
    synonyms: ["relax", "decompress", "take it easy", "wind down"],
    commonMistake:
      'Prefer "unwind" or "relax" over "get fresh" when talking about relaxing after work.',
    saved: true,
    lookedUpAt: "Today",
  },
  {
    id: "dict-seed-2",
    word: "revert",
    query: "revert",
    phonetic: "/rɪˈvɜːrt/ · ri-VURT",
    partOfSpeech: "verb",
    meaning:
      "To return to a previous state, version, or habit—often used in software or policy changes.",
    nativeMeaning: "वापस पुरानी स्थिति में लौटना (purani sthiti mein wapas aana)",
    nativeLanguage: "Hindi / Hinglish",
    examples: [
      "We had to revert the deployment after spotting a login bug.",
      "Without reminders, teams often revert to old manual spreadsheets.",
    ],
    synonyms: ["roll back", "return to", "fall back"],
    commonMistake:
      'Avoid saying "I will revert back to you" in emails or calls. Say "I\'ll get back to you" or "I\'ll reply by evening" instead.',
    saved: true,
    lookedUpAt: "Yesterday",
  },
  {
    id: "dict-seed-3",
    word: "tentative",
    query: "tentative",
    phonetic: "/ˈtɛn.tə.tɪv/ · TEN-tuh-tiv",
    partOfSpeech: "adjective",
    meaning:
      "Planned or agreed upon for now, but not yet final and still open to change.",
    nativeMeaning: "अस्थायी / संभावित (abhi final nahi, badal sakta hai)",
    nativeLanguage: "Hindi / Hinglish",
    examples: [
      "Let's put a tentative hold on Thursday at 3 PM until the client confirms.",
      "We have a tentative launch date set for the first week of next month.",
    ],
    synonyms: ["provisional", "unconfirmed", "preliminary"],
    commonMistake:
      'Use "tentative date" instead of "temporary date" when discussing schedules that still need sign-off.',
    saved: false,
    lookedUpAt: "2 days ago",
  },
];

export const NATIVE_LANGUAGES = [
  "Hindi / Hinglish",
  "Tamil",
  "Telugu",
  "Bengali",
  "Marathi",
  "Kannada",
  "Malayalam",
  "Gujarati",
  "Punjabi",
];

export function getCefrBand(score: number): {
  band: string;
  label: string;
  nextBand: string;
  nextThreshold: number;
} {
  if (score >= 85) {
    return {
      band: "C1",
      label: "Effective Operational Proficiency",
      nextBand: "C2",
      nextThreshold: 100,
    };
  }
  if (score >= 72) {
    return {
      band: "B2",
      label: "Upper Intermediate Fluency",
      nextBand: "C1",
      nextThreshold: 85,
    };
  }
  if (score >= 55) {
    return {
      band: "B1",
      label: "Intermediate Workplace Fluency",
      nextBand: "B2",
      nextThreshold: 72,
    };
  }
  return {
    band: "A2",
    label: "Conversational Foundations",
    nextBand: "B1",
    nextThreshold: 55,
  };
}
