"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { FileText, Pin, Clock } from "lucide-react";
import { CircularProgress } from "@/components/shared/CircularProgress";
import type { Module } from "@/types";

function timeAgo(iso: string | null | undefined) {
  if (!iso) return null;
  const diffMs = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diffMs / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

export function ModuleCard({
  categorySlug,
  module,
  pinned = false,
  showPin = false,
}: {
  categorySlug: string;
  module: Module;
  pinned?: boolean;
  showPin?: boolean;
}) {
  const [isPinned, setIsPinned] = useState(pinned);
  const [pinBusy, setPinBusy] = useState(false);
  const progress = module.progress_pct ?? 0;
  const lastOpened = timeAgo(module.last_opened_at);

  async function togglePin(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (pinBusy) return;
    setPinBusy(true);
    const next = !isPinned;
    setIsPinned(next); // optimistic
    try {
      await fetch("/api/pinned-modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moduleId: module.id, pinned: next }),
      });
    } catch {
      setIsPinned(!next); // revert on failure
    } finally {
      setPinBusy(false);
    }
  }

  return (
    <Link href={`/library/${categorySlug}/${module.slug}`}>
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="hover-glow group relative overflow-hidden rounded-xl2 border border-border bg-surface"
      >
        <div className="relative h-32 overflow-hidden bg-elevated">
          {module.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={module.thumbnail_url}
              alt=""
              className="h-full w-full object-cover opacity-80 transition-opacity duration-300 group-hover:opacity-100 group-hover:scale-[1.03]"
              style={{ transitionProperty: "opacity, transform" }}
            />
          ) : (
            <div className="ambient-mesh flex h-full w-full items-center justify-center">
              <FileText className="h-7 w-7 text-secondary/40" strokeWidth={1.5} />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-90" />

          {showPin && (
            <button
              onClick={togglePin}
              className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg backdrop-blur-md transition-all ${
                isPinned
                  ? "bg-accent/90 text-white opacity-100"
                  : "bg-black/40 text-white/80 opacity-0 group-hover:opacity-100 hover:bg-black/60"
              }`}
              aria-label={isPinned ? "Unpin module" : "Pin module"}
            >
              <Pin className="h-3.5 w-3.5" fill={isPinned ? "currentColor" : "none"} />
            </button>
          )}

          {progress > 0 && (
            <div className="absolute bottom-2.5 left-2.5">
              <CircularProgress pct={progress} size={30} strokeWidth={3} />
            </div>
          )}
        </div>

        <div className="p-4">
          <h3 className="truncate text-sm font-medium text-primary">{module.title}</h3>
          <div className="mt-1.5 flex items-center gap-2.5 text-xs text-secondary">
            <span>{module.pdf_count ?? 0} {module.pdf_count === 1 ? "PDF" : "PDFs"}</span>
            {module.estimated_hours ? (
              <>
                <span className="text-tertiary">·</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {module.estimated_hours}h
                </span>
              </>
            ) : null}
            {lastOpened && (
              <>
                <span className="text-tertiary">·</span>
                <span className="text-tertiary">{lastOpened}</span>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
