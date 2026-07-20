import { CheckCircle2, Bookmark, StickyNote, type LucideIcon } from "lucide-react";

function Tile({ icon: Icon, value, label }: { icon: LucideIcon; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl2 border border-border bg-surface px-4 py-3.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-elevated">
        <Icon className="h-4 w-4 text-secondary" strokeWidth={1.75} />
      </div>
      <div>
        <p className="font-display text-lg text-primary tabular-nums leading-none">{value}</p>
        <p className="mt-1 text-xs text-secondary">{label}</p>
      </div>
    </div>
  );
}

export function StatTiles({
  completed,
  bookmarks,
  notes,
}: {
  completed: number;
  bookmarks: number;
  notes: number;
}) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <Tile icon={CheckCircle2} value={completed} label="Completed" />
      <Tile icon={Bookmark} value={bookmarks} label="Bookmarks" />
      <Tile icon={StickyNote} value={notes} label="Notes" />
    </div>
  );
}
