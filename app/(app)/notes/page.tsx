import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";
import { EmptyState } from "@/components/shared/EmptyState";
import { StickyNote } from "lucide-react";
import Link from "next/link";

export default async function NotesPage() {
  const reader = await getCurrentReader();
  const supabase = createServiceClient();

  const { data: notes } = await supabase
    .from("notes")
    .select("*, pdfs(title)")
    .eq("reader_id", reader!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl px-8 py-10">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl2 bg-accent/10">
          <StickyNote className="h-5 w-5 text-accent" strokeWidth={1.75} />
        </div>
        <div>
          <h1 className="font-display text-2xl tracking-tight text-primary">Notes</h1>
          <p className="text-xs text-tertiary">{notes?.length ?? 0} notes</p>
        </div>
      </div>

      {notes && notes.length > 0 ? (
        <div className="space-y-3">
          {notes.map((n: any) => (
            <Link
              key={n.id}
              href={`/read/${n.pdf_id}`}
              className="hover-glow block rounded-xl border border-border bg-surface px-4 py-3.5"
            >
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-xs text-secondary">
                  {n.pdfs.title} · Page {n.page_number}
                </p>
                <span className="text-xs text-tertiary">
                  {new Date(n.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="line-clamp-2 text-sm text-primary">{n.content}</p>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={StickyNote}
          title="No notes yet"
          hint="Press 'n' while reading to jot something down on any page."
        />
      )}
    </div>
  );
}
