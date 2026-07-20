"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

// Renders only pages near the viewport (±2 buffer) so a 400-page PDF doesn't
// choke the browser — this is what keeps "premium" and "fast" both true.
export function PdfCanvas({
  fileUrl,
  zoom,
  startPage,
  onPageChange,
  onScrollProgress,
}: {
  fileUrl: string;
  zoom: number;
  startPage: number;
  onPageChange: (page: number, totalPages: number) => void;
  onScrollProgress: (pct: number) => void;
}) {
  const [numPages, setNumPages] = useState(0);
  const [visibleRange, setVisibleRange] = useState({ start: 1, end: 3 });
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const onLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setNumPages(numPages);
      setVisibleRange({
        start: Math.max(1, startPage - 2),
        end: Math.min(numPages, startPage + 2),
      });
      // Scroll to the saved page once pages have had a tick to mount.
      setTimeout(() => {
        pageRefs.current.get(startPage)?.scrollIntoView({ block: "start" });
      }, 50);
    },
    [startPage]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || numPages === 0) return;

    function handleScroll() {
      const { scrollTop, scrollHeight, clientHeight } = container!;
      const pct = (scrollTop / (scrollHeight - clientHeight)) * 100;
      onScrollProgress(pct || 0);

      // Find the page whose top is closest to the viewport top.
      let closestPage = 1;
      let closestDist = Infinity;
      pageRefs.current.forEach((el, page) => {
        const dist = Math.abs(el.getBoundingClientRect().top);
        if (dist < closestDist) {
          closestDist = dist;
          closestPage = page;
        }
      });
      onPageChange(closestPage, numPages);
      setVisibleRange({
        start: Math.max(1, closestPage - 2),
        end: Math.min(numPages, closestPage + 2),
      });
    }

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [numPages, onPageChange, onScrollProgress]);

  // Keyboard-first navigation: j/k or arrow keys page by ~90% of the
  // viewport, Home/End jump to the first/last page.
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      const container = containerRef.current;
      if (!container) return;

      if (e.key === "j" || e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        container.scrollBy({ top: container.clientHeight * 0.9, behavior: "smooth" });
      } else if (e.key === "k" || e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        container.scrollBy({ top: -container.clientHeight * 0.9, behavior: "smooth" });
      } else if (e.key === "Home") {
        e.preventDefault();
        pageRefs.current.get(1)?.scrollIntoView({ block: "start" });
      } else if (e.key === "End") {
        e.preventDefault();
        pageRefs.current.get(numPages)?.scrollIntoView({ block: "start" });
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [numPages]);

  return (
    <div ref={containerRef} className="thin-scroll h-screen overflow-y-auto">
      <div className="max-w-3xl mx-auto pt-24 pb-28 flex flex-col items-center gap-4">
        <Document file={fileUrl} onLoadSuccess={onLoadSuccess} loading={<PdfLoadingSkeleton />}>
          {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
            <div
              key={pageNum}
              ref={(el) => {
                if (el) pageRefs.current.set(pageNum, el);
              }}
              className="shadow-subtle rounded-sm overflow-hidden bg-white"
            >
              {pageNum >= visibleRange.start && pageNum <= visibleRange.end ? (
                <Page pageNumber={pageNum} scale={zoom} />
              ) : (
                <div style={{ height: 792 * zoom, width: 612 * zoom }} />
              )}
            </div>
          ))}
        </Document>
      </div>
    </div>
  );
}

function PdfLoadingSkeleton() {
  return <div className="w-[612px] h-[792px] bg-elevated rounded-sm animate-pulse" />;
}
