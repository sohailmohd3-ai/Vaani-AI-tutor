import React, { useMemo, useState } from "react";
import { ArrowUpRight, Flame, Target, TrendingUp } from "lucide-react";
import { getCefrBand } from "../data/scenarios";
import {
  DailyActivity,
  HabitCategory,
  LearnerProfile,
  PracticeTurn,
  SavedPhrase,
  ScenarioId,
} from "../types";

interface ProgressViewProps {
  profile: LearnerProfile;
  weeklyActivity: DailyActivity[];
  allTurns: PracticeTurn[];
  savedPhrases: SavedPhrase[];
  onChangeDailyGoal: (minutes: number) => void;
  onLaunchScenario: (scenario: ScenarioId) => void;
}

const GOAL_OPTIONS = [5, 10, 15, 20];

const HABIT_RECOMMENDED_SCENARIO: Record<HabitCategory, ScenarioId> = {
  "State Verbs": "job_interview",
  Redundancies: "corporate_standup",
  "Polite Framing": "cafe_order",
  Hinglish: "free_chat",
  "Natural Fluency": "client_pitch",
};

export function ProgressView({
  profile,
  weeklyActivity,
  allTurns,
  savedPhrases,
  onChangeDailyGoal,
  onLaunchScenario,
}: ProgressViewProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(
    weeklyActivity.length - 1
  );
  const cefr = getCefrBand(profile.cefrScore);

  const avgFluency = useMemo(() => {
    if (allTurns.length === 0) return 76;
    const total = allTurns.reduce((sum, t) => sum + t.fluencyScore, 0);
    return Math.round(total / allTurns.length);
  }, [allTurns]);

  const weeklyMinutesTotal = useMemo(() => {
    return weeklyActivity.reduce((sum, d) => sum + d.minutes, 0);
  }, [weeklyActivity]);

  const maxDayMinutes = Math.max(
    profile.dailyGoalMinutes,
    ...weeklyActivity.map((d) => d.minutes),
    1
  );

  const habitBreakdown = useMemo(() => {
    const counts: Record<HabitCategory, number> = {
      "State Verbs": 0,
      Redundancies: 0,
      "Polite Framing": 0,
      Hinglish: 0,
      "Natural Fluency": 0,
    };

    allTurns.forEach((turn) => {
      if (counts[turn.habitCategory] !== undefined) {
        counts[turn.habitCategory] += 1;
      }
    });
    savedPhrases.forEach((phrase) => {
      if (counts[phrase.habitCategory] !== undefined) {
        counts[phrase.habitCategory] += 1;
      }
    });

    const total = Math.max(
      1,
      Object.values(counts).reduce((a, b) => a + b, 0)
    );

    return (Object.entries(counts) as Array<[HabitCategory, number]>)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([category, count]) => ({
        category,
        count,
        share: Math.round((count / total) * 100),
        scenario: HABIT_RECOMMENDED_SCENARIO[category],
      }));
  }, [allTurns, savedPhrases]);

  const selectedDay =
    weeklyActivity[selectedDayIdx] || weeklyActivity[weeklyActivity.length - 1];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-headline text-2xl text-light-on-surface dark:text-dark-on-surface text-balance">
          Fluency & Speaking Progress
        </h2>
        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
          Track CEFR readiness, daily speaking volume, and recurring ESL habits.
        </p>
      </div>

      {/* Top 3 metric strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>CEFR Standing</span>
            <TrendingUp
              className="w-4 h-4 text-light-secondary dark:text-dark-secondary"
              aria-hidden="true"
            />
          </div>
          <div className="font-mono text-2xl font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {cefr.band} · {profile.cefrScore}
          </div>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {Math.max(0, cefr.nextThreshold - profile.cefrScore)} pts to{" "}
            {cefr.nextBand} ({cefr.label})
          </p>
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Speaking Streak</span>
            <Flame
              className="w-4 h-4 text-streak-amber dark:text-dark-tertiary"
              aria-hidden="true"
            />
          </div>
          <div className="font-mono text-2xl font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {profile.streakDays} days
          </div>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {weeklyMinutesTotal.toFixed(1)} min spoken over last 7 days
          </p>
        </div>

        <div className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>Average Fluency</span>
            <Target
              className="w-4 h-4 text-light-primary dark:text-dark-primary"
              aria-hidden="true"
            />
          </div>
          <div className="font-mono text-2xl font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {avgFluency}%
          </div>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            Across {allTurns.length} coached responses
          </p>
        </div>
      </div>

      {/* Main 2-column analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 7-Day Speaking Chart */}
        <section className="lg:col-span-7 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
                7-Day Speaking Activity
              </h3>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 tabular-nums">
                {selectedDay.day}: {selectedDay.minutes.toFixed(1)} min ·{" "}
                {selectedDay.turns} turns coached
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container">
              {GOAL_OPTIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onChangeDailyGoal(mins)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-full font-mono text-xs font-semibold transition-colors tabular-nums ${
                    profile.dailyGoalMinutes === mins
                      ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary"
                      : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          <div className="relative pt-4">
            {/* Daily goal dashed line */}
            <div
              className="absolute left-0 right-0 border-t border-dashed border-light-secondary/60 dark:border-dark-secondary/60 pointer-events-none flex justify-end"
              style={{
                bottom: `${
                  28 +
                  Math.min(
                    100,
                    (profile.dailyGoalMinutes / maxDayMinutes) * 100
                  ) *
                    1.44
                }px`,
              }}
            >
              <span className="text-[11px] font-mono font-semibold text-light-secondary dark:text-dark-secondary bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-1.5 -mt-2.5 tabular-nums">
                Goal {profile.dailyGoalMinutes}m
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
              {weeklyActivity.map((day, idx) => {
                const pct = Math.max(
                  10,
                  Math.round((day.minutes / maxDayMinutes) * 100)
                );
                const metGoal = day.minutes >= profile.dailyGoalMinutes;
                const isSelected = idx === selectedDayIdx;

                return (
                  <button
                    key={day.day}
                    type="button"
                    onClick={() => setSelectedDayIdx(idx)}
                    className="flex flex-col items-center gap-2 h-full justify-end group focus:outline-none"
                    aria-label={`${day.day}: ${day.minutes.toFixed(1)} minutes`}
                  >
                    <span
                      className={`font-mono text-[11px] tabular-nums transition-opacity ${
                        isSelected
                          ? "opacity-100 font-semibold text-light-on-surface dark:text-dark-on-surface"
                          : "opacity-0 group-hover:opacity-100 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }`}
                    >
                      {day.minutes.toFixed(1)}
                    </span>
                    <div className="w-full max-w-[36px] h-36 flex items-end justify-center">
                      <div
                        className={`w-full rounded-t-lg transition-all duration-200 ${
                          metGoal
                            ? "bg-light-secondary dark:bg-dark-secondary"
                            : isSelected
                            ? "bg-light-primary dark:bg-dark-primary"
                            : "bg-light-surface-container-highest dark:bg-dark-surface-container-highest group-hover:bg-light-primary/60 dark:group-hover:bg-dark-primary/60"
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span
                      className={`text-xs font-medium ${
                        isSelected
                          ? "text-light-on-surface dark:text-dark-on-surface font-semibold"
                          : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      }`}
                    >
                      {day.day}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CEFR Band Scale */}
          <div className="border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>CEFR Fluency Trajectory</span>
              <span className="font-mono text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {profile.cefrScore} / 100
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary dark:bg-dark-primary transition-all duration-300"
                style={{ width: `${Math.min(100, profile.cefrScore)}%` }}
              />
            </div>
            <div className="grid grid-cols-4 text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              <span>A2 (40)</span>
              <span>B1 (55)</span>
              <span>B2 (72)</span>
              <span className="text-right">C1 (85+)</span>
            </div>
          </div>
        </section>

        {/* Top ESL Habits Detected */}
        <section className="lg:col-span-5 rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <div>
            <h3 className="font-title text-base font-semibold text-light-on-surface dark:text-dark-on-surface">
              Habit Focus Areas
            </h3>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Patterns Vaani notices most often in your spoken turns.
            </p>
          </div>

          <div className="flex flex-col gap-3.5">
            {habitBreakdown.map((item) => (
              <div key={item.category} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {item.count} {item.count === 1 ? "item" : "items"} ·{" "}
                      {item.share}%
                    </span>
                    <button
                      type="button"
                      onClick={() => onLaunchScenario(item.scenario)}
                      className="inline-flex items-center gap-0.5 text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                    >
                      <span>Drill</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-highest overflow-hidden">
                  <div
                    className="h-full rounded-full bg-light-tertiary dark:bg-dark-tertiary transition-all duration-300"
                    style={{ width: `${Math.max(12, item.share)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
