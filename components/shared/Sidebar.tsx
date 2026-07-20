"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  Library,
  Bookmark,
  StickyNote,
  History,
  Settings,
  ShieldCheck,
  ChevronsLeft,
  ChevronsRight,
  Command,
} from "lucide-react";
import { usePalette } from "@/components/shared/PaletteContext";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/library", label: "Library", icon: Library },
  { href: "/continue-reading", label: "Continue Reading", icon: History },
  { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
  { href: "/notes", label: "Notes", icon: StickyNote },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ isAdmin }: { isAdmin: boolean }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { openPalette } = usePalette();

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className="h-screen sticky top-0 border-r border-border bg-surface flex flex-col shrink-0"
    >
      <div className="flex items-center gap-2.5 px-4 h-16 border-b border-border">
        <div className="h-7 w-7 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
          <span className="text-accent text-xs font-bold">KV</span>
        </div>
        {!collapsed && (
          <span className="font-display text-sm tracking-tight text-primary truncate">
            KrishVault
          </span>
        )}
      </div>

      <button
        onClick={openPalette}
        className="mx-3 mt-3 flex items-center gap-2 rounded-lg border border-border bg-elevated px-3 py-2 text-xs text-secondary hover:border-accent/50 transition-colors"
      >
        <Command className="h-3.5 w-3.5 shrink-0" />
        {!collapsed && (
          <>
            <span>Search</span>
            <kbd className="ml-auto text-[10px] bg-border/60 rounded px-1.5 py-0.5">
              ⌘K
            </kbd>
          </>
        )}
      </button>

      <nav className="flex-1 mt-4 px-2 space-y-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors relative ${
                active
                  ? "text-primary bg-elevated"
                  : "text-secondary hover:text-primary hover:bg-elevated/60"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 bg-accent rounded-full"
                />
              )}
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/admin"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-secondary hover:text-primary hover:bg-elevated/60 transition-colors mt-4 border-t border-border pt-4"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {!collapsed && <span>Admin</span>}
          </Link>
        )}
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        className="m-3 flex items-center justify-center rounded-lg p-2 text-secondary hover:text-primary hover:bg-elevated transition-colors"
      >
        {collapsed ? (
          <ChevronsRight className="h-4 w-4" />
        ) : (
          <ChevronsLeft className="h-4 w-4" />
        )}
      </button>
    </motion.aside>
  );
}
