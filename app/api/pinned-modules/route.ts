import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";

export async function GET() {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const supabase = createServiceClient();
  const { data } = await supabase
    .from("pinned_modules")
    .select("module_id, modules(*)")
    .eq("reader_id", reader.id);

  return NextResponse.json(data ?? []);
}

export async function POST(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { moduleId, pinned } = await req.json();
  const supabase = createServiceClient();

  if (pinned) {
    await supabase
      .from("pinned_modules")
      .upsert({ reader_id: reader.id, module_id: moduleId }, { onConflict: "reader_id,module_id" });
  } else {
    await supabase
      .from("pinned_modules")
      .delete()
      .eq("reader_id", reader.id)
      .eq("module_id", moduleId);
  }

  return NextResponse.json({ ok: true });
}
