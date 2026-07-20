import { redirect } from "next/navigation";
import { getCurrentReader } from "@/lib/current-reader";
import { AppShell } from "@/components/shared/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const reader = await getCurrentReader();
  if (!reader) redirect("/unlock");

  return <AppShell isAdmin={reader.is_admin}>{children}</AppShell>;
}
