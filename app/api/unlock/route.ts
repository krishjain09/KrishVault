import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { randomUUID } from "crypto";

export async function POST(req: NextRequest) {
  const { code } = await req.json();
  if (!code) {
    return NextResponse.json({ error: "Missing code" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: accessCode } = await supabase
    .from("access_codes")
    .select("*")
    .eq("code", code)
    .eq("is_active", true)
    .maybeSingle();

  if (!accessCode) {
    return NextResponse.json({ error: "Invalid code" }, { status: 401 });
  }

  if (accessCode.expires_at && new Date(accessCode.expires_at) < new Date()) {
    return NextResponse.json({ error: "Code expired" }, { status: 401 });
  }

  const deviceId = randomUUID();

  const { data: reader, error } = await supabase
    .from("readers")
    .insert({
      name: accessCode.label || "Reader",
      access_code_id: accessCode.id,
      device_id: deviceId,
      is_admin: accessCode.is_admin_code,
    })
    .select()
    .single();

  if (error || !reader) {
    return NextResponse.json({ error: "Could not create session" }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set("kv_device_id", deviceId, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // 1 year — "remember unlock state on this device"
    path: "/",
  });
  return res;
}
