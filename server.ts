import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getCliArg(name: string): string | undefined {
  const idx = process.argv.indexOf(name);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const prefix = `${name}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length) : undefined;
}

const PORT = Number(getCliArg("--port") || process.env.PORT) || 3000;
const HOST = getCliArg("--host") || "0.0.0.0";
const ALLOWED_VOICES = new Set(["Puck", "Charon", "Kore", "Fenrir", "Zephyr"]);

function getGeminiClient(apiVersion?: string): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please check the Settings > Secrets panel."
    );
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractCleanErrorMessage(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as {
        error?: { message?: string };
        message?: string;
      };
      if (parsed?.error?.message) return parsed.error.message;
      if (parsed?.message) return parsed.message;
    } catch {
      // Keep original string if not valid JSON
    }
  }
  return raw;
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  const raw = errObj?.message || "Unexpected Gemini API error.";
  const clean = extractCleanErrorMessage(raw);

  if (
    raw.includes("API_KEY_INVALID") ||
    raw.includes("PERMISSION_DENIED") ||
    errObj?.status === 403
  ) {
    return {
      status: 403,
      message:
        "Gemini API key was rejected. Please verify your key in the Settings > Secrets panel.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || errObj?.status === 429) {
    return {
      status: 429,
      message:
        "Rate limit reached on Gemini API. Wait a moment and try again, or check quota in Settings > Secrets.",
    };
  }
  if (
    raw.includes("UNAVAILABLE") ||
    raw.includes("high demand") ||
    errObj?.status === 503
  ) {
    return {
      status: 503,
      message:
        "Gemini is experiencing a brief spike in demand. Please try again in a few seconds.",
    };
  }
  if (raw.includes("GEMINI_API_KEY is not configured")) {
    return {
      status: 500,
      message: clean,
    };
  }
  return {
    status:
      errObj?.status && errObj.status >= 400 && errObj.status < 600
        ? errObj.status
        : 500,
    message: clean,
  };
}

async function callWithRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const errObj = error as { status?: number; message?: string };
      const msg = errObj?.message || "";
      const isTransient =
        errObj?.status === 503 ||
        errObj?.status === 429 ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("high demand") ||
        msg.includes("ECONNRESET");

      if (!isTransient || attempt === maxAttempts) {
        throw error;
      }
      const delayMs = 700 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

interface CoachHistoryItem {
  userSaid: string;
  coachReply: string;
}

const SCENARIO_SYSTEM_CONTEXT: Record<
  string,
  { title: string; role: string; setting: string }
> = {
  job_interview: {
    title: "Job Interview",
    role: "Senior HR Director",
    setting:
      "You are conducting a supportive, realistic job interview for a mid-to-senior role in India's tech/business sector. Keep replies professional, concise (2 sentences), and end with one natural follow-up interview question.",
  },
  corporate_standup: {
    title: "Daily Standup",
    role: "Engineering Lead",
    setting:
      "You are leading a crisp 10-minute agile engineering standup. Keep replies collaborative, concise (2 sentences), and ask one natural clarifying question about blockers, timelines, or handoffs.",
  },
  cafe_order: {
    title: "Cafe Order",
    role: "Specialty Barista",
    setting:
      "You are a friendly barista at a specialty coffee shop in Bengaluru or London. Keep replies warm, natural, concise (2 sentences), and ask a realistic follow-up (milk choice, size, pastry, or seating).",
  },
  client_pitch: {
    title: "Client Pitch",
    role: "Product Stakeholder",
    setting:
      "You are an international client reviewing a project milestone and timeline. Keep replies sharp, respectful, concise (2 sentences), and ask one realistic question about scope, risk, or next steps.",
  },
  free_chat: {
    title: "Free Chat",
    role: "Conversation Partner",
    setting:
      "You are a warm, engaging English conversation partner. Respond naturally to whatever topic the learner brings up in 2 crisp sentences and ask an open-ended follow-up question.",
  },
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/coach/analyze", async (req, res) => {
    try {
      const {
        text,
        audioBase64,
        audioMimeType,
        scenario = "job_interview",
        history = [],
        nativeLanguage = "Hindi / Hinglish",
      } = req.body as {
        text?: string;
        audioBase64?: string;
        audioMimeType?: string;
        scenario?: string;
        history?: CoachHistoryItem[];
        nativeLanguage?: string;
      };

      const ai = getGeminiClient();
      let spokenTranscript = typeof text === "string" ? text.trim() : "";

      if (!spokenTranscript && audioBase64) {
        const mimeType =
          typeof audioMimeType === "string" && audioMimeType.startsWith("audio/")
            ? audioMimeType.split(";")[0]
            : "audio/webm";

        const transcribeAi = getGeminiClient("v1beta");
        const transcriptionRes = await callWithRetry(() =>
          transcribeAi.models.generateContent({
            model: "gemini-3.5-transcribe",
            contents: {
              parts: [
                {
                  inlineData: {
                    mimeType,
                    data: audioBase64,
                  },
                },
                {
                  text: `Transcribe this learner's spoken audio verbatim. The speaker may speak English, Indian English, Hinglish, Hindi, or any Indian regional language (${nativeLanguage}, Tamil, Telugu, Bengali, Marathi, Kannada, Malayalam, Gujarati, Punjabi, Urdu). Preserve their exact spoken phrasing without fixing grammar. If spoken in Hindi or a regional language, write it clearly in readable Roman transliteration (or native script with Roman transliteration) so the speech coach can translate and coach them into natural English.`,
                },
              ],
            },
          })
        );

        spokenTranscript = (transcriptionRes.text || "").trim();
      }

      if (!spokenTranscript) {
        return res.status(400).json({
          error:
            "We couldn't hear any speech or text to analyze. Try speaking clearly closer to the mic or typing a sentence.",
        });
      }

      const scenarioInfo =
        SCENARIO_SYSTEM_CONTEXT[scenario] || SCENARIO_SYSTEM_CONTEXT.free_chat;

      const recentContext = Array.isArray(history)
        ? history
            .slice(-4)
            .map(
              (turn, idx) =>
                `Turn ${idx + 1} Learner: "${turn.userSaid}"\nTurn ${idx + 1} ${scenarioInfo.role}: "${turn.coachReply}"`
            )
            .join("\n")
        : "";

      const systemInstruction = `You are Vaani, an expert, encouraging spoken-English coach specializing in helping speakers of ${nativeLanguage}, Hindi, Hinglish, and any Indian regional language (Tamil, Telugu, Bengali, Marathi, Kannada, Malayalam, Gujarati, Punjabi, Urdu) sound crisp, natural, and confident in spoken English.

Scenario: ${scenarioInfo.title}
Coach Persona: ${scenarioInfo.role}
Persona Guidance: ${scenarioInfo.setting}

Rules for your analysis:
1. "transcript": Keep the learner's exact spoken or typed words (lightly cleaned of stray whitespace only).
2. "detectedLanguageMix": Identify the language accurately, e.g. "Hindi", "Hinglish", "Tamil", "Tanglish", "Telugu", "Marathi", "Bengali", "Indian English", or "English".
3. "isNonEnglishOrMixed": Set to true if the learner used Hindi, Hinglish, or any regional/non-English words or script; false if purely English.
4. "naturalEnglish": Provide the exact, natural, conversational, modern spoken English answer expressing what the learner meant. If they spoke or typed in Hindi, Hinglish, or any regional language, translate smoothly into idiomatic spoken English suitable for speaking aloud right away.
5. "habitTag": A crisp 2–3 word diagnostic label, e.g. "Hindi → English", "Hinglish → English", "Regional → English", "State Verb -ing", "Redundant Phrasal", "Direct Translation", "Polite Framing", "Preposition Habit", or "Natural Fluency" if already strong.
6. "habitCategory": Must be strictly one of: "State Verbs", "Redundancies", "Polite Framing", "Hinglish", "Natural Fluency". Use "Hinglish" for Hindi, Hinglish, or any regional language translation.
7. "whyNatural": 1–2 clear, encouraging sentences explaining the specific upgrade or translation nuance.
8. "pronunciationTips": 1–2 practical syllable-stress, linking, or intonation tips tied directly to words in "naturalEnglish".
9. "coachReply": Stay 100% in character as ${scenarioInfo.role}, reply naturally to the learner's meaning in English in 2 sentences, and end with an engaging follow-up question.
10. "coachHint": One short natural English starter sentence the learner could say next to answer your follow-up question.
11. "fluencyScore" and "clarityScore": Honest integers from 58 to 98 based on naturalness and clarity.
12. "cefrDelta": Integer between 0 and 3 (+3 for strong natural phrasing, +2 for solid effort, +1 for Hindi/Hinglish/regional translation effort, 0 for very short fragment).`;

      const prompt = recentContext
        ? `Recent conversation:\n${recentContext}\n\nLatest learner utterance:\n"${spokenTranscript}"\n\nAnalyze this utterance and continue the roleplay.`
        : `Latest learner utterance:\n"${spokenTranscript}"\n\nAnalyze this utterance and continue the roleplay.`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                transcript: { type: Type.STRING },
                detectedLanguageMix: { type: Type.STRING },
                isNonEnglishOrMixed: { type: Type.BOOLEAN },
                naturalEnglish: { type: Type.STRING },
                habitTag: { type: Type.STRING },
                habitCategory: { type: Type.STRING },
                whyNatural: { type: Type.STRING },
                pronunciationTips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                coachReply: { type: Type.STRING },
                coachHint: { type: Type.STRING },
                fluencyScore: { type: Type.INTEGER },
                clarityScore: { type: Type.INTEGER },
                cefrDelta: { type: Type.INTEGER },
              },
              required: [
                "transcript",
                "detectedLanguageMix",
                "isNonEnglishOrMixed",
                "naturalEnglish",
                "habitTag",
                "habitCategory",
                "whyNatural",
                "pronunciationTips",
                "coachReply",
                "coachHint",
                "fluencyScore",
                "clarityScore",
                "cefrDelta",
              ],
            },
          },
        })
      );

      const rawJson = (response.text || "").trim();
      if (!rawJson) {
        throw new Error("Coach returned an empty analysis. Please try again.");
      }

      const parsed = JSON.parse(rawJson);
      return res.json({
        ...parsed,
        transcript: parsed.transcript || spokenTranscript,
        coachRole: scenarioInfo.role,
      });
    } catch (error) {
      console.error("[/api/coach/analyze] error:", error);
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/coach/tts", async (req, res) => {
    try {
      const { text, style, voiceName } = req.body as {
        text?: string;
        style?: string;
        voiceName?: string;
      };

      const cleanText = typeof text === "string" ? text.trim() : "";
      if (!cleanText) {
        return res.status(400).json({ error: "Text is required for speech synthesis." });
      }
      if (cleanText.length > 1000) {
        return res.status(400).json({ error: "Text exceeds maximum length for shadowing audio." });
      }

      const resolvedVoice =
        voiceName && ALLOWED_VOICES.has(voiceName) ? voiceName : "Kore";

      const ai = getGeminiClient("v1beta");
      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-3.8-flash-lite-tts",
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: cleanText,
                  speechMetadata: {
                    style:
                      style ||
                      "Clear, warm, natural conversational English coach with articulate pacing",
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: resolvedVoice },
              },
            },
          },
        })
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        throw new Error("Audio synthesis returned empty output.");
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType: "audio/wav",
      });
    } catch (error) {
      console.error("[/api/coach/tts] error:", error);
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/dictionary/lookup", async (req, res) => {
    try {
      const {
        word,
        nativeLanguage = "Hindi / Hinglish",
        contextSentence,
      } = req.body as {
        word?: string;
        nativeLanguage?: string;
        contextSentence?: string;
      };

      const cleanWord = typeof word === "string" ? word.trim() : "";
      if (!cleanWord) {
        return res
          .status(400)
          .json({ error: "Enter an English, Hindi, or regional word to look up." });
      }
      if (cleanWord.length > 100) {
        return res
          .status(400)
          .json({ error: "Please look up a single word or short phrase." });
      }

      const ai = getGeminiClient();
      const systemInstruction = `You are Vaani Dictionary, a crisp, practical spoken-English learner's dictionary tailored for Indian learners whose everyday language is ${nativeLanguage}.

If the user enters a Hindi, Hinglish, or Indian regional word (in native script or Roman letters, e.g. "jugaad", "sankoch", "संकोच", "thoda", "prepone"), return the most natural English equivalent word or phrasal verb as "word", explain its meaning clearly, and reference their input in "nativeMeaning".
If the user enters an English word or phrase, define it clearly for spoken everyday and workplace English.

Rules:
1. "word": Clean lowercase headword or phrasal verb (e.g. "unwind", "get back to", "hesitate").
2. "phonetic": IPA plus easy syllable stress guide (e.g. "/ˈhɛz.ɪ.teɪt/ · HEZ-i-tate").
3. "partOfSpeech": e.g. "verb", "noun", "adjective", "phrasal verb", "idiom".
4. "meaning": 1–2 concise, plain-English sentences explaining what it means in everyday conversation.
5. "nativeMeaning": Clear, natural meaning in ${nativeLanguage} (include native script + Roman transliteration if helpful).
6. "examples": Exactly 2 realistic everyday or workplace spoken English sentences using the word naturally.
7. "synonyms": 3–4 natural spoken English synonyms or related phrases.
8. "commonMistake": One helpful, practical Indian ESL usage tip or nuance note (or empty string if none applies).`;

      const prompt = contextSentence
        ? `Look up the word or phrase: "${cleanWord}"\nContext sentence where the learner saw it: "${contextSentence}"`
        : `Look up the word or phrase: "${cleanWord}"`;

      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                phonetic: { type: Type.STRING },
                partOfSpeech: { type: Type.STRING },
                meaning: { type: Type.STRING },
                nativeMeaning: { type: Type.STRING },
                examples: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                synonyms: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                commonMistake: { type: Type.STRING },
              },
              required: [
                "word",
                "phonetic",
                "partOfSpeech",
                "meaning",
                "nativeMeaning",
                "examples",
                "synonyms",
                "commonMistake",
              ],
            },
          },
        })
      );

      const rawJson = (response.text || "").trim();
      if (!rawJson) {
        throw new Error("Dictionary returned an empty result. Please try again.");
      }

      const parsed = JSON.parse(rawJson);
      return res.json({
        ...parsed,
        query: cleanWord,
        nativeLanguage,
      });
    } catch (error) {
      console.error("[/api/dictionary/lookup] error:", error);
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Ensure unmatched /api/* requests always return JSON instead of falling through to SPA HTML
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  // Always return JSON for Express middleware errors on /api/* (e.g., PayloadTooLargeError, malformed JSON)
  app.use(
    (
      err: { status?: number; statusCode?: number; type?: string; message?: string },
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith("/api")) {
        if (err?.type === "entity.too.large") {
          return res.status(413).json({
            error:
              "Audio recording is too large. Try keeping your voice clip under 60 seconds.",
          });
        }
        const status = err?.status || err?.statusCode || 500;
        return res.status(status).json({
          error: err?.message || "Unexpected server error processing request.",
        });
      }
      return next(err);
    }
  );

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const viteReadyPromise = (async () => {
      const { createServer: createViteServer } = await import("vite");
      return createViteServer({
        server: {
          middlewareMode: true,
          hmr: false,
          watch: process.env.DISABLE_HMR === "true" ? null : undefined,
        },
        appType: "spa",
      });
    })();

    viteReadyPromise.catch((err) => {
      console.error("[vite] failed to initialize middleware:", err);
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await viteReadyPromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application build not found.");
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Vaani Speech Tutor server:", err);
  process.exit(1);
});
