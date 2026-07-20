import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";

export async function GET(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const pdfId = req.nextUrl.searchParams.get("pdfId");
  const supabase = createServiceClient();

  let query = supabase
    .from("notes")
    .select("*, pdfs(title, module_id)")
    .eq("reader_id", reader.id);
  if (pdfId) query = query.eq("pdf_id", pdfId);

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { pdfId, page, content } = await req.json();
  const supabase = createServiceClient();

  const { data, error } = await supabase
    .from("notes")
    .insert({ reader_id: reader.id, pdf_id: pdfId, page_number: page, content })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { noteId, content } = await req.json();
  const supabase = createServiceClient();

  const { error } = await supabase
    .from("notes")
    .update({ content, updated_at: new Date().toISOString() })
    .eq("id", noteId)
    .eq("reader_id", reader.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { noteId } = await req.json();
  const supabase = createServiceClient();

  const { error } = await supabase
    .from("notes")
    .delete()
    .eq("id", noteId)
    .eq("reader_id", reader.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
