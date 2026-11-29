import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  Loader2,
  Search,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import { SCENARIOS } from "../data/scenarios";
import {
  HabitCategory,
  PlaybackSpeed,
  SavedPhrase,
  VoiceName,
} from "../types";

interface PhrasebookViewProps {
  phrases: SavedPhrase[];
  speed: PlaybackSpeed;
  coachVoice: VoiceName;
  playingId: string | null;
  loadingId: string | null;
  onPlayAudio: (opts: {
    id: string;
    text: string;
    speed: PlaybackSpeed;
    voiceName: VoiceName;
  }) => void;
  onToggleMastered: (id: string) => void;
  onDeletePhrase: (id: string) => void;
  onGoToPractice: () => void;
}

const FILTER_CATEGORIES: Array<"All" | HabitCategory> = [
  "All",
  "State Verbs",
  "Redundancies",
  "Polite Framing",
  "Hinglish",
];

export function PhrasebookView({
  phrases,
  speed,
  coachVoice,
  playingId,
  loadingId,
  onPlayAudio,
  onToggleMastered,
  onDeletePhrase,
  onGoToPractice,
}: PhrasebookViewProps) {
  const [category, setCategory] = useState<"All" | HabitCategory>("All");
  const [query, setQuery] = useState("");
  const [onlyNeedsDrill, setOnlyNeedsDrill] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return phrases.filter((item) => {
      if (category !== "All" && item.habitCategory !== category) return false;
      if (onlyNeedsDrill && item.mastered) return false;
      if (!q) return true;
      return (
        item.natural.toLowerCase().includes(q) ||
        item.original.toLowerCase().includes(q) ||
        item.habitTag.toLowerCase().includes(q)
      );
    });
  }, [phrases, category, query, onlyNeedsDrill]);

  const masteredCount = phrases.filter((p) => p.mastered).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-headline text-2xl text-light-on-surface dark:text-dark-on-surface text-balance">
            Shadowing Phrasebook
          </h2>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
            {phrases.length} saved upgrades · {masteredCount} mastered ·{" "}
            {phrases.length - masteredCount} ready for drill
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyNeedsDrill((prev) => !prev)}
          className={`self-start sm:self-auto min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            onlyNeedsDrill
              ? "bg-light-primary text-light-on-primary border-light-primary dark:bg-dark-primary dark:text-dark-on-primary dark:border-dark-primary"
              : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          }`}
        >
          {onlyNeedsDrill ? "Showing: Needs drill" : "Filter: Needs drill"}
        </button>
      </div>

      {/* Filter bar & search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter by habit category"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0"
        >
          {FILTER_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-3.5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                    : "bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved phrases..."
            aria-label="Search saved phrases"
            className="w-full min-h-[40px] pl-10 pr-3.5 py-2 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
        </div>
      </div>

      {/* Phrase grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center flex flex-col items-center gap-3">
          <p className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
            No phrases match this filter
          </p>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
            Bookmark any Natural English rewrite during practice to build your
            personal shadowing deck.
          </p>
          <button
            type="button"
            onClick={onGoToPractice}
            className="min-h-[44px] mt-1 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary text-sm font-semibold transition-opacity hover:opacity-90"
          >
            Go to Practice
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const audioId = `phrasebook-${item.id}`;
            const isPlaying = playingId === audioId;
            const isLoading = loadingId === audioId;
            const scenarioLabel = SCENARIOS[item.scenario]?.label || "Practice";

            return (
              <article
                key={item.id}
                className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="truncate">
                      <span className="font-semibold text-light-tertiary dark:text-dark-tertiary">
                        {item.habitTag}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{scenarioLabel}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.savedAt}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeletePhrase(item.id)}
                      aria-label="Remove saved phrase"
                      className="min-h-[36px] min-w-[36px] -mr-2 flex items-center justify-center rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-base font-semibold leading-snug text-light-on-surface dark:text-dark-on-surface text-pretty">
                    “{item.natural}”
                  </p>

                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant line-through decoration-light-outline-variant dark:decoration-dark-outline-variant">
                    “{item.original}”
                  </p>

                  <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                    {item.whyNatural}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() =>
                      onPlayAudio({
                        id: audioId,
                        text: item.natural,
                        speed,
                        voiceName: coachVoice,
                      })
                    }
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary dark:bg-dark-secondary dark:text-dark-on-secondary text-xs font-semibold transition-opacity hover:opacity-90 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isPlaying ? (
                      <Square className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    <span>
                      {isLoading
                        ? "Preparing..."
                        : isPlaying
                        ? "Stop audio"
                        : `Shadow · ${speed}x`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleMastered(item.id)}
                    className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                      item.mastered
                        ? "bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container"
                        : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                    }`}
                  >
                    {item.mastered ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                    <span>{item.mastered ? "Mastered" : "Mark mastered"}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
