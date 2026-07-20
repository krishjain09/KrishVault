import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/require-admin";
import { PDFDocument } from "pdf-lib";

// Rough reading-speed estimate for the "estimated read time" figure.
const WORDS_PER_MINUTE = 200;
const ESTIMATED_WORDS_PER_PAGE = 400;

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (guard) return guard;

  const form = await req.formData();
  const file = form.get("file") as File;
  const moduleId = form.get("moduleId") as string;
  const title = form.get("title") as string;

  if (!file || !moduleId) {
    return NextResponse.json({ error: "Missing file or moduleId" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const buffer = Buffer.from(await file.arrayBuffer());

  let pageCount = 0;
  try {
    const doc = await PDFDocument.load(buffer);
    pageCount = doc.getPageCount();
  } catch {
    // Malformed PDF metadata shouldn't block the upload — just leave page_count null.
  }

  const storagePath = `${moduleId}/${Date.now()}-${file.name}`;
  const { error: uploadError } = await supabase.storage
    .from("pdfs")
    .upload(storagePath, buffer, { contentType: "application/pdf" });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const estimatedReadMinutes = pageCount
    ? Math.max(1, Math.round((pageCount * ESTIMATED_WORDS_PER_PAGE) / WORDS_PER_MINUTE))
    : null;

  const { count } = await supabase
    .from("pdfs")
    .select("*", { count: "exact", head: true })
    .eq("module_id", moduleId);

  const { data, error } = await supabase
    .from("pdfs")
    .insert({
      module_id: moduleId,
      title,
      storage_path: storagePath,
      page_count: pageCount || null,
      file_size_bytes: buffer.length,
      estimated_read_minutes: estimatedReadMinutes,
      sort_order: count ?? 0,
      published: false,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
