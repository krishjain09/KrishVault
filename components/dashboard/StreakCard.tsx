"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function StreakCard({
  currentStreak,
  weeklyMinutes,
}: {
  currentStreak: number;
  weeklyMinutes: number[]; // 7 entries, oldest → today
}) {
  const max = Math.max(1, ...weeklyMinutes);
  const today = new Date().getDay();

  return (
    <div className="rounded-xl2 border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-2xl text-primary tabular-nums">{currentStreak}</span>
            <span className="text-sm text-secondary">day streak</span>
          </div>
          <p className="mt-0.5 text-xs text-tertiary">
            {currentStreak > 0 ? "Keep it going — open anything today." : "Read something today to start one."}
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
          <Flame
            className={currentStreak > 0 ? "h-5 w-5 text-accent" : "h-5 w-5 text-tertiary"}
            strokeWidth={1.75}
            fill={currentStreak > 0 ? "currentColor" : "none"}
            fillOpacity={currentStreak > 0 ? 0.15 : 0}
          />
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-2">
        {weeklyMinutes.map((mins, i) => {
          const dayIndex = (today - 6 + i + 7) % 7;
          const isToday = i === 6;
          const heightPct = Math.max(6, (mins / max) * 100);
          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-14 w-full items-end justify-center rounded-md bg-elevated/60">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ delay: i * 0.03, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className={`w-full rounded-md ${
                    isToday ? "bg-progress-gradient" : "bg-border-hover"
                  }`}
                />
              </div>
              <span className={`text-[10px] ${isToday ? "text-accent" : "text-tertiary"}`}>
                {DAY_LABELS[dayIndex]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
