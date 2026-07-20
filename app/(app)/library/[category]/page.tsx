import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";
import { ModuleCard } from "@/components/library/ModuleCard";
import { Layers, FileText } from "lucide-react";

export default async function CategoryPage({
  params,
}: {
  params: { category: string };
}) {
  const supabase = createServiceClient();
  const reader = await getCurrentReader();

  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", params.category)
    .eq("published", true)
    .maybeSingle();

  if (!category) notFound();

  const { data: modules } = await supabase
    .from("modules")
    .select("*, pdfs(estimated_read_minutes)")
    .eq("category_id", category.id)
    .eq("published", true)
    .order("sort_order");

  const moduleIds = modules?.map((m) => m.id) ?? [];

  const [{ data: progressRows }, { data: pinnedRows }] = await Promise.all([
    supabase
      .from("reading_progress")
      .select("pdf_id, completion_pct, last_read_at, pdfs!inner(module_id)")
      .eq("reader_id", reader!.id)
      .in("pdfs.module_id", moduleIds),
    supabase.from("pinned_modules").select("module_id").eq("reader_id", reader!.id),
  ]);

  const progressByModule: Record<string, number> = {};
  const lastOpenedByModule: Record<string, string> = {};
  progressRows?.forEach((row: any) => {
    const modId = row.pdfs.module_id;
    progressByModule[modId] = Math.max(progressByModule[modId] ?? 0, row.completion_pct);
    if (!lastOpenedByModule[modId] || row.last_read_at > lastOpenedByModule[modId]) {
      lastOpenedByModule[modId] = row.last_read_at;
    }
  });

  const pinnedSet = new Set((pinnedRows ?? []).map((r) => r.module_id));

  const totalPdfs = modules?.reduce((sum: number, m: any) => sum + (m.pdfs?.length ?? 0), 0) ?? 0;

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <div className="mb-8 flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl2 bg-accent/10">
          <Layers className="h-6 w-6 text-accent" strokeWidth={1.75} />
        </div>
        <div>
          <p className="text-xs text-secondary">Library</p>
          <h1 className="font-display text-2xl tracking-tight text-primary">{category.title}</h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-tertiary">
            <FileText className="h-3 w-3" /> {modules?.length ?? 0} modules · {totalPdfs} PDFs
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {modules?.map((m: any) => {
          const totalMinutes = (m.pdfs ?? []).reduce(
            (sum: number, p: any) => sum + (p.estimated_read_minutes ?? 0),
            0
          );
          return (
            <ModuleCard
              key={m.id}
              categorySlug={category.slug}
              showPin
              pinned={pinnedSet.has(m.id)}
              module={{
                ...m,
                pdf_count: m.pdfs?.length ?? 0,
                progress_pct: progressByModule[m.id] ?? 0,
                estimated_hours: totalMinutes ? Math.round((totalMinutes / 60) * 10) / 10 : undefined,
                last_opened_at: lastOpenedByModule[m.id] ?? null,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
