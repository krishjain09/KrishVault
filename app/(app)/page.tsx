import Link from "next/link";
import { Search, BookOpen, Pin, Sparkles } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";
import { ModuleCard } from "@/components/library/ModuleCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { ContinueReadingRail } from "@/components/dashboard/ContinueReadingRail";
import { StreakCard } from "@/components/dashboard/StreakCard";
import { StatTiles } from "@/components/dashboard/StatTiles";
import { DashboardSearchBar } from "@/components/dashboard/DashboardSearchBar";

function last7DaysISO() {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default async function DashboardPage() {
  const reader = await getCurrentReader();
  const supabase = createServiceClient();

  const [
    { data: continueReadingRows },
    { data: pinnedRows },
    { count: bookmarksCount },
    { count: notesCount },
    { count: completedCount },
    { data: sessions },
  ] = await Promise.all([
    supabase
      .from("reading_progress")
      .select("current_page, completion_pct, pdfs(id, title, thumbnail_url, estimated_read_minutes)")
      .eq("reader_id", reader!.id)
      .lt("completion_pct", 100)
      .order("last_read_at", { ascending: false })
      .limit(6),
    supabase
      .from("pinned_modules")
      .select("modules(*, categories(slug))")
      .eq("reader_id", reader!.id),
    supabase.from("bookmarks").select("id", { count: "exact", head: true }).eq("reader_id", reader!.id),
    supabase.from("notes").select("id", { count: "exact", head: true }).eq("reader_id", reader!.id),
    supabase
      .from("reading_progress")
      .select("id", { count: "exact", head: true })
      .eq("reader_id", reader!.id)
      .eq("completion_pct", 100),
    supabase
      .from("reading_sessions")
      .select("session_date, minutes")
      .eq("reader_id", reader!.id)
      .gte("session_date", last7DaysISO()[0]),
  ]);

  const continueReading = (continueReadingRows ?? []).map((r: any) => ({
    pdf_id: r.pdfs?.id,
    title: r.pdfs?.title ?? "Untitled",
    thumbnail_url: r.pdfs?.thumbnail_url ?? null,
    completion_pct: r.completion_pct ?? 0,
    minutes_left: r.pdfs?.estimated_read_minutes
      ? Math.max(0, Math.round(r.pdfs.estimated_read_minutes * (1 - (r.completion_pct ?? 0) / 100)))
      : null,
  }));

  const days = last7DaysISO();
  const sessionsByDay = new Map<string, number>();
  (sessions ?? []).forEach((s: any) => {
    sessionsByDay.set(s.session_date, (sessionsByDay.get(s.session_date) ?? 0) + Number(s.minutes ?? 0));
  });
  const weeklyMinutes = days.map((d) => Math.round(sessionsByDay.get(d) ?? 0));

  const pinnedModules = (pinnedRows ?? [])
    .map((r: any) => r.modules)
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl tracking-tight text-primary">
            Welcome back{reader?.name ? `, ${reader.name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-secondary">Pick up where you left off, or explore the library.</p>
        </div>
        <DashboardSearchBar />
      </header>

      <section className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-primary">
          <BookOpen className="h-4 w-4 text-accent" /> Continue Reading
        </h2>
        {continueReading.length > 0 ? (
          <ContinueReadingRail items={continueReading} />
        ) : (
          <EmptyState
            icon={BookOpen}
            title="Nothing in progress"
            hint="Open a PDF from the library and it'll show up here."
          />
        )}
      </section>

      <section className="mb-10 grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_1fr]">
        <StreakCard currentStreak={reader?.current_streak ?? 0} weeklyMinutes={weeklyMinutes} />
        <StatTiles
          completed={completedCount ?? 0}
          bookmarks={bookmarksCount ?? 0}
          notes={notesCount ?? 0}
        />
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-primary">
          <Pin className="h-3.5 w-3.5 text-accent" /> Pinned
        </h2>
        {pinnedModules.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {pinnedModules.map((m: any) => (
              <ModuleCard key={m.id} categorySlug={m.categories?.slug ?? ""} module={m} pinned showPin />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Sparkles}
            title="Nothing pinned yet"
            hint="Hover any module in the library and pin it to keep it here."
          />
        )}
      </section>
    </div>
  );
}
