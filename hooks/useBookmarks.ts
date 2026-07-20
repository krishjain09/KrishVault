import { useCallback, useEffect, useState } from "react";

export function useBookmarks(pdfId: string) {
  const [bookmarkedPages, setBookmarkedPages] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetch(`/api/bookmarks?pdfId=${pdfId}`)
      .then((r) => r.json())
      .then((rows: { page_number: number }[]) =>
        setBookmarkedPages(new Set(rows.map((r) => r.page_number)))
      )
      .catch(() => {});
  }, [pdfId]);

  const toggle = useCallback(
    async (page: number) => {
      const isBookmarked = bookmarkedPages.has(page);
      setBookmarkedPages((prev) => {
        const next = new Set(prev);
        isBookmarked ? next.delete(page) : next.add(page);
        return next;
      });

      await fetch(`/api/bookmarks`, {
        method: isBookmarked ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfId, page }),
      });
    },
    [pdfId, bookmarkedPages]
  );

  return { bookmarkedPages, toggle };
}
