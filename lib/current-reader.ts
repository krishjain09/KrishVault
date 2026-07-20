import { cookies } from "next/headers";
import { createServiceClient } from "@/lib/supabase/server";
import type { Reader } from "@/types";

// Resolves the logged-in reader from the httpOnly device cookie set at
// /unlock. Call this in server components / route handlers only.
export async function getCurrentReader(): Promise<Reader | null> {
  const deviceId = cookies().get("kv_device_id")?.value;
  if (!deviceId) return null;

  const supabase = createServiceClient();
  const { data } = await supabase
    .from("readers")
    .select("id, name, email, is_admin, device_id")
    .eq("device_id", deviceId)
    .maybeSingle();

  return data ?? null;
}
