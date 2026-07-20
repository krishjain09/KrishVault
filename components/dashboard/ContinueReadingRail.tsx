"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Clock } from "lucide-react";
import { CircularProgress } from "@/components/shared/CircularProgress";

interface ContinueItem {
  pdf_id: string;
  title: string;
  thumbnail_url: string | null;
  completion_pct: number;
  minutes_left: number | null;
}

export function ContinueReadingRail({ items }: { items: ContinueItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
      {items.map((item, i) => (
        <motion.div
          key={item.pdf_id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            href={`/read/${item.pdf_id}`}
            className="hover-glow group flex w-72 shrink-0 items-center gap-3.5 rounded-xl2 border border-border bg-surface p-3.5"
          >
            <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-elevated">
              {item.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.thumbnail_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <FileText className="h-5 w-5 text-tertiary" strokeWidth={1.5} />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-primary">{item.title}</p>
              {item.minutes_left !== null && (
                <p className="mt-1 flex items-center gap-1 text-xs text-secondary">
                  <Clock className="h-3 w-3" /> {item.minutes_left} min left
                </p>
              )}
            </div>

            <CircularProgress pct={item.completion_pct} size={34} strokeWidth={3} />
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
