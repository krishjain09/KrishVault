import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/require-admin";

function slugify(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function GET(req: NextRequest) {
  const categoryId = req.nextUrl.searchParams.get("categoryId");
  const supabase = createServiceClient();

  let query = supabase.from("modules").select("*").order("sort_order");
  if (categoryId) query = query.eq("category_id", categoryId);

  const { data } = await query;
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const { categoryId, title, description } = await req.json();
  const supabase = createServiceClient();

  const { count } = await supabase
    .from("modules")
    .select("*", { count: "exact", head: true })
    .eq("category_id", categoryId);

  const { data, error } = await supabase
    .from("modules")
    .insert({
      category_id: categoryId,
      title,
      description,
      slug: slugify(title),
      sort_order: count ?? 0,
      published: false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
