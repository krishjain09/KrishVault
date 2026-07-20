import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, FileText, Clock } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";
import { PdfCard } from "@/components/library/PdfCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { FileX } from "lucide-react";

export default async function ModulePage({
  params,
}: {
  params: { category: string; module: string };
}) {
  const supabase = createServiceClient();
  const reader = await getCurrentReader();

  const { data: category } = await supabase
    .from("categories")
    .select("id, title, slug")
    .eq("slug", params.category)
    .maybeSingle();
  if (!category) notFound();

  const { data: module } = await supabase
    .from("modules")
    .select("*")
    .eq("category_id", category.id)
    .eq("slug", params.module)
    .maybeSingle();
  if (!module) notFound();

  const { data: pdfs } = await supabase
    .from("pdfs")
    .select("*")
    .eq("module_id", module.id)
    .eq("published", true)
    .order("sort_order");

  const { data: progressRows } = await supabase
    .from("reading_progress")
    .select("pdf_id, completion_pct")
    .eq("reader_id", reader!.id)
    .in("pdf_id", pdfs?.map((p) => p.id) ?? []);

  const progressByPdf = Object.fromEntries(
    (progressRows ?? []).map((r) => [r.pdf_id, r.completion_pct])
  );

  const totalMinutes = (pdfs ?? []).reduce((sum, p) => sum + (p.estimated_read_minutes ?? 0), 0);

  return (
    <div className="mx-auto max-w-3xl px-8 py-10">
      <div className="mb-1 flex items-center gap-1.5 text-xs text-secondary">
        <Link href="/library" className="hover:text-primary">Library</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/library/${category.slug}`} className="hover:text-primary">{category.title}</Link>
      </div>
      <h1 className="font-display text-2xl tracking-tight text-primary mb-1">{module.title}</h1>
      {module.description && <p className="mb-3 text-sm text-secondary">{module.description}</p>}
      <div className="mb-8 flex items-center gap-3 text-xs text-tertiary">
        <span className="flex items-center gap-1"><FileText className="h-3 w-3" /> {pdfs?.length ?? 0} PDFs</span>
        {totalMinutes > 0 && (
          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {Math.round(totalMinutes / 60 * 10) / 10}h total</span>
        )}
      </div>

      {pdfs && pdfs.length > 0 ? (
        <div className="grid gap-2.5">
          {pdfs.map((pdf) => (
            <PdfCard key={pdf.id} pdf={pdf} progressPct={progressByPdf[pdf.id]} />
          ))}
        </div>
      ) : (
        <EmptyState icon={FileX} title="No PDFs published in this module yet" />
      )}
    </div>
  );
}
