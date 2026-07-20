import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/require-admin";
import { findDefaultModuleSet, LLD_DEFAULT_MODULES } from "@/lib/default-modules";

function slugify(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

// POST /api/admin/modules/generate-defaults
// body: { categoryId, categoryTitle }
// Inserts the known default module set for that category (currently just
// LLD's sixteen modules; falls back to the LLD set for any category since
// it's the only one KrishVault ships with today — add more sets in
// lib/default-modules.ts as new categories are introduced).
export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const { categoryId, categoryTitle } = await req.json();
  if (!categoryId) {
    return NextResponse.json({ error: "categoryId is required" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from("modules")
    .select("title")
    .eq("category_id", categoryId);

  const existingTitles = new Set((existing ?? []).map((m) => m.title.toLowerCase()));
  const template = findDefaultModuleSet(categoryTitle ?? "") ?? LLD_DEFAULT_MODULES;
  const toInsert = template
    .filter((m) => !existingTitles.has(m.title.toLowerCase()))
    .map((m, i) => ({
      category_id: categoryId,
      title: m.title,
      description: m.description,
      slug: slugify(m.title),
      sort_order: existingTitles.size + i,
      published: false,
    }));

  if (toInsert.length === 0) {
    return NextResponse.json({ inserted: 0, modules: [] });
  }

  const { data, error } = await supabase.from("modules").insert(toInsert).select();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ inserted: data?.length ?? 0, modules: data });
}
