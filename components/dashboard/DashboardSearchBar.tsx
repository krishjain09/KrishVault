"use client";

import { Search, Command } from "lucide-react";
import { usePalette } from "@/components/shared/PaletteContext";

export function DashboardSearchBar() {
  const { openPalette } = usePalette();
  return (
    <button
      onClick={openPalette}
      className="flex w-full items-center gap-2.5 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-secondary transition-colors hover:border-accent/40 sm:w-72"
    >
      <Search className="h-4 w-4 shrink-0" />
      <span className="flex-1 text-left">Search your library…</span>
      <kbd className="flex shrink-0 items-center gap-0.5 rounded bg-elevated px-1.5 py-0.5 text-[10px] text-tertiary">
        <Command className="h-2.5 w-2.5" />K
      </kbd>
    </button>
  );
}
