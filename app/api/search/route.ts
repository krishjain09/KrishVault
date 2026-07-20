import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json([]);

  const supabase = createServiceClient();

  const [categories, modules, pdfs] = await Promise.all([
    supabase.from("categories").select("id, title, slug").eq("published", true).ilike("title", `%${q}%`).limit(4),
    supabase
      .from("modules")
      .select("id, title, slug, categories(slug)")
      .eq("published", true)
      .ilike("title", `%${q}%`)
      .limit(4),
    supabase
      .from("pdfs")
      .select("id, title")
      .eq("published", true)
      .ilike("title", `%${q}%`)
      .limit(6),
  ]);

  const results = [
    ...(categories.data ?? []).map((c) => ({
      id: c.id,
      type: "category" as const,
      title: c.title,
      href: `/library/${c.slug}`,
    })),
    ...(modules.data ?? []).map((m: any) => ({
      id: m.id,
      type: "module" as const,
      title: m.title,
      subtitle: "Module",
      href: `/library/${m.categories?.slug}/${m.slug}`,
    })),
    ...(pdfs.data ?? []).map((p) => ({
      id: p.id,
      type: "pdf" as const,
      title: p.title,
      subtitle: "PDF",
      href: `/read/${p.id}`,
    })),
  ];

  return NextResponse.json(results);
}
