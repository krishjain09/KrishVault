import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";

export async function GET(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const pdfId = req.nextUrl.searchParams.get("pdfId");
  const supabase = createServiceClient();

  let query = supabase.from("bookmarks").select("*").eq("reader_id", reader.id);
  if (pdfId) query = query.eq("pdf_id", pdfId);

  const { data, error } = await query.order("page_number");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { pdfId, page } = await req.json();
  const supabase = createServiceClient();

  const { error } = await supabase
    .from("bookmarks")
    .insert({ reader_id: reader.id, pdf_id: pdfId, page_number: page });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { pdfId, page } = await req.json();
  const supabase = createServiceClient();

  const { error } = await supabase
    .from("bookmarks")
    .delete()
    .eq("reader_id", reader.id)
    .eq("pdf_id", pdfId)
    .eq("page_number", page);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
