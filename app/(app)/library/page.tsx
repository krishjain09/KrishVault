import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { createServiceClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/shared/EmptyState";

export default async function LibraryPage() {
  const supabase = createServiceClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("*, modules(id, title, thumbnail_url)")
    .eq("published", true)
    .order("sort_order");

  return (
    <div className="mx-auto max-w-6xl px-8 py-10">
      <h1 className="font-display text-2xl tracking-tight text-primary mb-1">Library</h1>
      <p className="mb-10 text-sm text-secondary">Every category in your vault.</p>

      {(!categories || categories.length === 0) && (
        <EmptyState icon={Layers} title="No categories yet" hint="Ask your admin to add one." />
      )}

      <div className="space-y-10">
        {categories?.map((c: any) => (
          <section key={c.id}>
            <Link
              href={`/library/${c.slug}`}
              className="group mb-4 flex items-center justify-between"
            >
              <h2 className="text-base font-medium text-primary">{c.title}</h2>
              <span className="flex items-center gap-1 text-xs text-secondary transition-colors group-hover:text-accent">
                View all <ArrowRight className="h-3 w-3" />
              </span>
            </Link>

            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
              {(c.modules ?? []).slice(0, 8).map((m: any) => (
                <Link
                  key={m.id}
                  href={`/library/${c.slug}`}
                  className="hover-glow group flex w-40 shrink-0 flex-col overflow-hidden rounded-xl2 border border-border bg-surface"
                >
                  <div className="ambient-mesh flex h-24 items-center justify-center overflow-hidden">
                    {m.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={m.thumbnail_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Layers className="h-6 w-6 text-secondary/40" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-medium text-primary">{m.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
