import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/require-admin";

function slugify(title: string) {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function GET() {
  const supabase = createServiceClient();
  const { data } = await supabase.from("categories").select("*").order("sort_order");
  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const { title } = await req.json();
  const supabase = createServiceClient();

  const { count } = await supabase.from("categories").select("*", { count: "exact", head: true });

  const { data, error } = await supabase
    .from("categories")
    .insert({ title, slug: slugify(title), sort_order: count ?? 0, published: false })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
