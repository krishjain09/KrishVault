"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Maximize,
  Minimize,
  Minus,
  Plus,
  Clock,
} from "lucide-react";

export function ReaderToolbar({
  title,
  currentPage,
  totalPages,
  readMinutesLeft,
  zoom,
  onZoomChange,
  isBookmarked,
  onToggleBookmark,
  isFullscreen,
  onToggleFullscreen,
}: {
  title: string;
  currentPage: number;
  totalPages: number;
  readMinutesLeft: number;
  zoom: number;
  onZoomChange: (z: number) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  const router = useRouter();

  return (
    <>
      {/* Back + title, floating top-left */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="glass fixed left-4 top-4 z-30 flex max-w-[min(60vw,26rem)] items-center gap-2 rounded-full py-2 pl-2 pr-4 shadow-float"
      >
        <button
          onClick={() => router.back()}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-secondary transition-colors hover:bg-elevated hover:text-primary"
          aria-label="Back"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <p className="truncate text-sm text-primary">{title}</p>
      </motion.div>

      {/* Main controls, floating bottom-center */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
        className="glass fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full px-2 py-1.5 shadow-float"
      >
        <div className="flex items-center gap-0.5 px-1">
          <button
            onClick={() => onZoomChange(Math.max(0.5, zoom - 0.1))}
            className="flex h-8 w-8 items-center justify-center rounded-full text-secondary transition-colors hover:bg-elevated hover:text-primary"
            aria-label="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-center text-xs tabular-nums text-secondary">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => onZoomChange(Math.min(2, zoom + 0.1))}
            className="flex h-8 w-8 items-center justify-center rounded-full text-secondary transition-colors hover:bg-elevated hover:text-primary"
            aria-label="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="h-5 w-px bg-border" />

        <span className="px-3 text-xs tabular-nums text-secondary">
          {currentPage} / {totalPages}
        </span>

        <span className="hidden items-center gap-1 px-1 text-xs text-tertiary sm:flex">
          <Clock className="h-3 w-3" /> {readMinutesLeft}m left
        </span>

        <div className="h-5 w-px bg-border" />

        <button
          onClick={onToggleBookmark}
          className="flex h-8 w-8 items-center justify-center rounded-full text-secondary transition-colors hover:bg-elevated hover:text-primary"
          aria-label="Bookmark this page"
        >
          {isBookmarked ? (
            <BookmarkCheck className="h-4 w-4 text-accent" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </button>

        <button
          onClick={onToggleFullscreen}
          className="flex h-8 w-8 items-center justify-center rounded-full text-secondary transition-colors hover:bg-elevated hover:text-primary"
          aria-label="Toggle fullscreen"
        >
          {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </button>
      </motion.div>
    </>
  );
}
