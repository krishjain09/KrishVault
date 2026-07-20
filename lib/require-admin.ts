import { NextResponse } from "next/server";
import { getCurrentReader } from "@/lib/current-reader";

// Call at the top of any admin-only route handler:
//   const guard = await requireAdmin();
//   if (guard) return guard;
export async function requireAdmin() {
  const reader = await getCurrentReader();
  if (!reader || !reader.is_admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  return null;
}
