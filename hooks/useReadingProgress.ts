import { useCallback, useRef } from "react";

// Persists { current_page, completion_pct } to the server, debounced so we
// don't fire a request on every single scroll tick. Also tracks active
// reading time between saves and reports it as deltaMinutes, which is what
// powers the streak and "Weekly Reading" chart on the dashboard.
export function useReadingProgress(pdfId: string) {
  const timeout = useRef<ReturnType<typeof setTimeout>>();
  const lastSavedAt = useRef<number>(Date.now());

  const save = useCallback(
    (currentPage: number, completionPct: number) => {
      if (timeout.current) clearTimeout(timeout.current);
      timeout.current = setTimeout(() => {
        const now = Date.now();
        // Cap at 5 minutes so a tab left open overnight doesn't inflate the streak.
        const deltaMinutes = Math.min(5, (now - lastSavedAt.current) / 60000);
        lastSavedAt.current = now;

        fetch(`/api/progress`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pdfId, currentPage, completionPct, deltaMinutes }),
        }).catch(() => {
          // Best-effort — a missed progress save isn't worth surfacing to the reader.
        });
      }, 800);
    },
    [pdfId]
  );

  return { save };
}
