"use client";

import { useCallback, useEffect, useState } from "react";
import { ReaderToolbar } from "@/components/reader/ReaderToolbar";
import { ProgressBar } from "@/components/reader/ProgressBar";
import { PdfCanvas } from "@/components/reader/PdfCanvas";
import { NoteComposer } from "@/components/reader/NoteComposer";
import { useReadingProgress } from "@/hooks/useReadingProgress";
import { useBookmarks } from "@/hooks/useBookmarks";
import type { Pdf } from "@/types";

export function ReaderView({
  pdf,
  fileUrl,
  initialPage,
}: {
  pdf: Pdf;
  fileUrl: string;
  initialPage: number;
}) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(pdf.page_count ?? 1);
  const [scrollPct, setScrollPct] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);

  const { save } = useReadingProgress(pdf.id);
  const { bookmarkedPages, toggle } = useBookmarks(pdf.id);

  const handlePageChange = useCallback(
    (page: number, total: number) => {
      setCurrentPage(page);
      setTotalPages(total);
      const pct = Math.round((page / total) * 100);
      save(page, pct);
    },
    [save]
  );

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    // Disable right-click and Ctrl/Cmd+P inside the reader — casual
    // protection only, not DRM (see architecture doc).
    const blockPrint = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "p") e.preventDefault();
    };
    const blockContext = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("keydown", blockPrint);
    document.addEventListener("contextmenu", blockContext);
    return () => {
      document.removeEventListener("keydown", blockPrint);
      document.removeEventListener("contextmenu", blockContext);
    };
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (e.key === "b") toggle(currentPage);
      if (e.key === "f") toggleFullscreen();
      if (e.key === "n") setNoteOpen(true);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [currentPage, toggle, toggleFullscreen]);

  const minutesLeft = pdf.estimated_read_minutes
    ? Math.max(0, Math.round(pdf.estimated_read_minutes * (1 - currentPage / totalPages)))
    : 0;

  return (
    <div>
      <ProgressBar pct={scrollPct} />
      <ReaderToolbar
        title={pdf.title}
        currentPage={currentPage}
        totalPages={totalPages}
        readMinutesLeft={minutesLeft}
        zoom={zoom}
        onZoomChange={setZoom}
        isBookmarked={bookmarkedPages.has(currentPage)}
        onToggleBookmark={() => toggle(currentPage)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
      />
      <PdfCanvas
        fileUrl={fileUrl}
        zoom={zoom}
        startPage={initialPage}
        onPageChange={handlePageChange}
        onScrollProgress={setScrollPct}
      />
      <NoteComposer
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        pdfId={pdf.id}
        page={currentPage}
      />
    </div>
  );
}
