import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Bookmark, BookmarkCheck } from "lucide-react";
import Link from "next/link";

export default async function BookmarksPage() {
  const reader = await getCurrentReader();
  const supabase = createServiceClient();

  const { data: bookmarks } = await supabase
    .from("bookmarks")
    .select("*, pdfs(title, id, thumbnail_url)")
    .eq("reader_id", reader!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl px-8 py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl2 bg-accent/10">
          <BookmarkCheck className="h-5 w-5 text-accent" strokeWidth={1.75} />
        </div>
        <div>
          <h1 className="font-display text-2xl tracking-tight text-primary">Bookmarks</h1>
          <p className="text-xs text-tertiary">{bookmarks?.length ?? 0} saved pages</p>
        </div>
      </div>

      {bookmarks && bookmarks.length > 0 ? (
        <div className="space-y-2">
          {bookmarks.map((b: any) => (
            <Link
              key={b.id}
              href={`/read/${b.pdf_id}`}
              className="hover-glow flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3.5"
            >
              <div>
                <p className="text-sm text-primary">{b.pdfs.title}</p>
                <p className="mt-0.5 text-xs text-secondary">Page {b.page_number}</p>
              </div>
              <span className="text-xs text-tertiary">
                {new Date(b.created_at).toLocaleDateString()}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          hint="Press 'b' or the bookmark icon while reading to save a page here."
        />
      )}
    </div>
  );
}
