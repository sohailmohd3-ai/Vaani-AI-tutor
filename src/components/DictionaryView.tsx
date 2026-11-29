import React, { useState } from "react";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  Loader2,
  Search,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { SUGGESTED_DICTIONARY_WORDS } from "../data/scenarios";
import {
  DictionaryEntry,
  PlaybackSpeed,
  VoiceName,
} from "../types";

interface DictionaryViewProps {
  entries: DictionaryEntry[];
  activeEntry: DictionaryEntry | null;
  nativeLanguage: string;
  coachVoice: VoiceName;
  speed: PlaybackSpeed;
  isLookingUp: boolean;
  lookupError: string | null;
  playingId: string | null;
  loadingId: string | null;
  onLookupWord: (word: string, contextSentence?: string) => void;
  onSelectEntry: (id: string) => void;
  onToggleSaveEntry: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onPlayAudio: (opts: {
    id: string;
    text: string;
    speed: PlaybackSpeed;
    voiceName: VoiceName;
    style?: string;
  }) => void;
  onDismissError: () => void;
}

export function DictionaryView({
  entries,
  activeEntry,
  nativeLanguage,
  coachVoice,
  speed,
  isLookingUp,
  lookupError,
  playingId,
  loadingId,
  onLookupWord,
  onSelectEntry,
  onToggleSaveEntry,
  onDeleteEntry,
  onPlayAudio,
  onDismissError,
}: DictionaryViewProps) {
  const [query, setQuery] = useState("");
  const [listMode, setListMode] = useState<"all" | "saved">("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned || isLookingUp) return;
    onLookupWord(cleaned);
  };

  const displayedList =
    listMode === "saved" ? entries.filter((e) => e.saved) : entries;
  const savedCount = entries.filter((e) => e.saved).length;

  const wordAudioId = activeEntry ? `dict-word-${activeEntry.id}` : "";
  const isWordPlaying = playingId === wordAudioId;
  const isWordLoading = loadingId === wordAudioId;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-headline text-2xl text-light-on-surface dark:text-dark-on-surface text-balance">
          Spoken English Dictionary
        </h2>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
          Look up English, Hindi, Hinglish, or regional words with pronunciation
          audio and {nativeLanguage} meanings.
        </p>
      </div>

      {/* Search Form + Suggested Words */}
      <div className="flex flex-col gap-3">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-2 focus-within:border-light-primary dark:focus-within:border-dark-primary"
        >
          <Search
            className="w-5 h-5 ml-2.5 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any English, Hindi, Hinglish, or regional word (e.g. unwind, संकोच, jugaad)..."
            aria-label="Search word meaning"
            className="flex-1 min-w-0 bg-transparent py-2 px-1 text-sm sm:text-base text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={!query.trim() || isLookingUp}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-light-primary hover:bg-light-primary-container text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary text-sm font-semibold transition-opacity disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isLookingUp ? "Searching..." : "Look up"}
          </button>
        </form>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <span className="text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant pr-1 whitespace-nowrap shrink-0">
            Try:
          </span>
          {SUGGESTED_DICTIONARY_WORDS.map((word) => (
            <button
              key={word}
              type="button"
              disabled={isLookingUp}
              onClick={() => {
                setQuery(word);
                onLookupWord(word);
              }}
              className="min-h-[36px] px-3 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {word}
            </button>
          ))}
        </div>
      </div>

      {lookupError && (
        <div
          role="alert"
          className="rounded-xl bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container px-4 py-3 flex items-start justify-between gap-3 text-sm"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{lookupError}</span>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Word Meaning Card */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          {isLookingUp && (
            <div
              aria-live="polite"
              className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-primary/40 dark:border-dark-primary/40 p-5 flex items-center gap-3.5"
            >
              <Loader2 className="w-5 h-5 animate-spin text-light-primary dark:text-dark-primary shrink-0" />
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Looking up meaning & pronunciation...
                </span>
                <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Preparing plain-English definition, {nativeLanguage} meaning,
                  and spoken examples
                </span>
              </div>
            </div>
          )}

          {activeEntry ? (
            <article className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5">
              {/* Headword & Actions */}
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <h3 className="font-headline text-3xl text-light-on-surface dark:text-dark-on-surface">
                      {activeEntry.word}
                    </h3>
                    <span className="text-sm font-medium italic text-light-secondary dark:text-dark-secondary">
                      {activeEntry.partOfSpeech}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {activeEntry.phonetic}
                    {activeEntry.query.toLowerCase() !==
                      activeEntry.word.toLowerCase() && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>from “{activeEntry.query}”</span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={isWordLoading}
                    onClick={() =>
                      onPlayAudio({
                        id: wordAudioId,
                        text: activeEntry.word,
                        speed,
                        voiceName: coachVoice,
                        style:
                          "Clear, slow, articulate English pronunciation guide",
                      })
                    }
                    className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary text-xs font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
                  >
                    {isWordLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isWordPlaying ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    <span>
                      {isWordLoading
                        ? "Loading..."
                        : isWordPlaying
                        ? "Stop"
                        : "Pronounce"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSaveEntry(activeEntry.id)}
                    className={`min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                      activeEntry.saved
                        ? "bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container"
                        : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    }`}
                  >
                    {activeEntry.saved ? (
                      <BookmarkCheck className="w-4 h-4" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                    <span>{activeEntry.saved ? "Saved" : "Save"}</span>
                  </button>
                </div>
              </header>

              {/* English & Native Meanings */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    English meaning
                  </span>
                  <p className="text-base leading-relaxed text-light-on-surface dark:text-dark-on-surface text-pretty">
                    {activeEntry.meaning}
                  </p>
                </div>

                <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-3.5 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Meaning in {activeEntry.nativeLanguage || nativeLanguage}
                  </span>
                  <p className="text-sm sm:text-base font-medium text-light-on-surface dark:text-dark-on-surface text-pretty">
                    {activeEntry.nativeMeaning}
                  </p>
                </div>
              </div>

              {/* Indian ESL Usage Tip */}
              {activeEntry.commonMistake && (
                <div className="rounded-xl bg-light-tertiary-container/45 dark:bg-dark-tertiary-container/45 p-3.5 flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-tertiary dark:text-dark-tertiary">
                    Spoken English usage tip
                  </span>
                  <p className="text-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface text-pretty">
                    {activeEntry.commonMistake}
                  </p>
                </div>
              )}

              {/* Spoken Examples with TTS */}
              {activeEntry.examples.length > 0 && (
                <div className="flex flex-col gap-2.5 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-4">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Everyday examples
                  </span>
                  <ul className="flex flex-col gap-2.5">
                    {activeEntry.examples.map((ex, idx) => {
                      const exId = `dict-ex-${activeEntry.id}-${idx}`;
                      const exPlaying = playingId === exId;
                      const exLoading = loadingId === exId;
                      return (
                        <li
                          key={idx}
                          className="flex items-start justify-between gap-3 rounded-xl bg-light-surface-container-low/70 dark:bg-dark-surface-container/60 px-3.5 py-2.5"
                        >
                          <p className="text-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface pt-1">
                            “{ex}”
                          </p>
                          <button
                            type="button"
                            disabled={exLoading}
                            onClick={() =>
                              onPlayAudio({
                                id: exId,
                                text: ex,
                                speed,
                                voiceName: coachVoice,
                                style:
                                  "Natural conversational spoken English example",
                              })
                            }
                            aria-label="Listen to example sentence"
                            className="min-h-[38px] min-w-[38px] shrink-0 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface hover:bg-light-secondary hover:text-light-on-secondary dark:hover:bg-dark-secondary dark:hover:text-dark-on-secondary flex items-center justify-center transition-colors disabled:opacity-50"
                          >
                            {exLoading ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : exPlaying ? (
                              <Square className="w-3.5 h-3.5 fill-current" />
                            ) : (
                              <Volume2 className="w-4 h-4" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Clickable Synonyms */}
              {activeEntry.synonyms.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-4">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant pr-1">
                    Natural synonyms:
                  </span>
                  {activeEntry.synonyms.map((syn) => (
                    <button
                      key={syn}
                      type="button"
                      disabled={isLookingUp}
                      onClick={() => {
                        setQuery(syn);
                        onLookupWord(syn);
                      }}
                      className="min-h-[34px] px-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-xs font-semibold text-light-primary dark:text-dark-primary hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
                    >
                      {syn}
                    </button>
                  ))}
                </div>
              )}
            </article>
          ) : (
            <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center">
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Search any English, Hindi, Hinglish, or regional word above to
                see its meaning, pronunciation, and natural examples.
              </p>
            </div>
          )}
        </section>

        {/* Saved & Recent Word Bank */}
        <aside className="lg:col-span-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Word Bank
            </h3>
            <div
              role="tablist"
              aria-label="Word bank filter"
              className="flex items-center gap-1 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container"
            >
              <button
                role="tab"
                aria-selected={listMode === "all"}
                type="button"
                onClick={() => setListMode("all")}
                className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold transition-colors tabular-nums ${
                  listMode === "all"
                    ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                }`}
              >
                Recent ({entries.length})
              </button>
              <button
                role="tab"
                aria-selected={listMode === "saved"}
                type="button"
                onClick={() => setListMode("saved")}
                className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold transition-colors tabular-nums ${
                  listMode === "saved"
                    ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                }`}
              >
                Saved ({savedCount})
              </button>
            </div>
          </div>

          {displayedList.length === 0 ? (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant py-6 text-center">
              {listMode === "saved"
                ? "Bookmark any word to build your personal vocabulary list."
                : "Your looked-up words will appear here."}
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-light-outline-variant/50 dark:divide-dark-outline-variant/50 max-h-[420px] overflow-y-auto">
              {displayedList.map((entry) => {
                const selected = activeEntry?.id === entry.id;
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between gap-2 py-2.5 px-2.5 rounded-xl transition-colors ${
                      selected
                        ? "bg-light-surface-container dark:bg-dark-surface-container"
                        : "hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container/60"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectEntry(entry.id)}
                      className="flex-1 min-w-0 text-left flex flex-col gap-0.5 focus:outline-none"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {entry.word}
                        </span>
                        <span className="text-[11px] italic text-light-secondary dark:text-dark-secondary shrink-0">
                          {entry.partOfSpeech}
                        </span>
                      </div>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-1">
                        {entry.nativeMeaning}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Remove ${entry.word}`}
                      className="min-h-[36px] min-w-[36px] shrink-0 flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
