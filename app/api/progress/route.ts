import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentReader } from "@/lib/current-reader";

function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

function isYesterday(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00Z");
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  return d.toISOString().slice(0, 10) === yesterday.toISOString().slice(0, 10);
}

export async function POST(req: NextRequest) {
  const reader = await getCurrentReader();
  if (!reader) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { pdfId, currentPage, completionPct, deltaMinutes = 0 } = await req.json();
  const supabase = createServiceClient();

  await supabase.from("reading_progress").upsert(
    {
      reader_id: reader.id,
      pdf_id: pdfId,
      current_page: currentPage,
      completion_pct: completionPct,
      last_read_at: new Date().toISOString(),
    },
    { onConflict: "reader_id,pdf_id" }
  );

  // Log a few minutes of activity against today's session row, and roll the
  // reading streak forward — but only do the extra writes when there's
  // actually new reading time to record, so idle progress pings stay cheap.
  if (deltaMinutes > 0) {
    const today = todayISODate();

    const { data: existingSession } = await supabase
      .from("reading_sessions")
      .select("minutes")
      .eq("reader_id", reader.id)
      .eq("pdf_id", pdfId)
      .eq("session_date", today)
      .maybeSingle();

    await supabase.from("reading_sessions").upsert(
      {
        reader_id: reader.id,
        pdf_id: pdfId,
        session_date: today,
        minutes: (existingSession?.minutes ?? 0) + deltaMinutes,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "reader_id,pdf_id,session_date" }
    );

    const { data: readerRow } = await supabase
      .from("readers")
      .select("current_streak, longest_streak, last_active_date")
      .eq("id", reader.id)
      .single();

    if (readerRow && readerRow.last_active_date !== today) {
      const continuedStreak = readerRow.last_active_date
        ? isYesterday(readerRow.last_active_date)
        : false;
      const nextStreak = continuedStreak ? (readerRow.current_streak ?? 0) + 1 : 1;

      await supabase
        .from("readers")
        .update({
          current_streak: nextStreak,
          longest_streak: Math.max(nextStreak, readerRow.longest_streak ?? 0),
          last_active_date: today,
        })
        .eq("id", reader.id);
    }
  }

  return NextResponse.json({ ok: true });
}
