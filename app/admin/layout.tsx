import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentReader } from "@/lib/current-reader";

const TABS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/upload", label: "Upload" },
  { href: "/admin/users", label: "Access Codes" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const reader = await getCurrentReader();
  if (!reader) redirect("/unlock");
  if (!reader.is_admin) redirect("/");

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="font-display text-2xl text-primary tracking-tight mb-1">Admin</h1>
      <p className="text-secondary text-sm mb-6">Manage your library — no code required.</p>

      <div className="flex gap-1 border-b border-border mb-8">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className="px-3 py-2.5 text-sm text-secondary hover:text-primary transition-colors"
          >
            {t.label}
          </Link>
        ))}
      </div>

      {children}
    </div>
  );
}
