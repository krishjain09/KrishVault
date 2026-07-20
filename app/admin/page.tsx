import { createServiceClient } from "@/lib/supabase/server";

export default async function AdminOverview() {
  const supabase = createServiceClient();

  const [{ count: categoryCount }, { count: moduleCount }, { count: pdfCount }, { count: readerCount }] =
    await Promise.all([
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase.from("modules").select("*", { count: "exact", head: true }),
      supabase.from("pdfs").select("*", { count: "exact", head: true }),
      supabase.from("readers").select("*", { count: "exact", head: true }),
    ]);

  const stats = [
    { label: "Categories", value: categoryCount ?? 0 },
    { label: "Modules", value: moduleCount ?? 0 },
    { label: "PDFs", value: pdfCount ?? 0 },
    { label: "Readers", value: readerCount ?? 0 },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-xl2 border border-border bg-surface p-5">
          <p className="text-2xl font-display text-primary">{s.value}</p>
          <p className="text-xs text-secondary mt-1">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
