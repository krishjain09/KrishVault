"use client";

import { useEffect, useState, useCallback } from "react";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Folder, Search, Settings, Home } from "lucide-react";

interface SearchResult {
  id: string;
  type: "category" | "module" | "pdf";
  title: string;
  href: string;
  subtitle?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === "Escape") onOpenChange(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }
    const timeout = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      if (res.ok) setResults(await res.json());
    }, 150);
    return () => clearTimeout(timeout);
  }, [query]);

  const select = useCallback(
    (href: string) => {
      onOpenChange(false);
      setQuery("");
      router.push(href);
    },
    [onOpenChange, router]
  );

  const icon = (type: SearchResult["type"]) =>
    type === "category" ? Folder : type === "module" ? Folder : FileText;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[15vh] px-4"
          onClick={() => onOpenChange(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-surface border border-border rounded-2xl shadow-glow overflow-hidden"
          >
            <Command shouldFilter={false}>
              <div className="flex items-center gap-3 px-4 border-b border-border">
                <Search className="h-4 w-4 text-secondary shrink-0" />
                <Command.Input
                  autoFocus
                  value={query}
                  onValueChange={setQuery}
                  placeholder="Search modules, PDFs…"
                  className="w-full bg-transparent py-3.5 text-sm outline-none text-primary placeholder:text-secondary/60"
                />
                <kbd className="text-[10px] text-secondary bg-elevated rounded px-1.5 py-0.5 shrink-0">
                  esc
                </kbd>
              </div>

              <Command.List className="max-h-80 overflow-y-auto p-2 reader-scroll">
                {query && results.length === 0 && (
                  <p className="text-sm text-secondary text-center py-8">
                    No results for "{query}"
                  </p>
                )}

                {!query && (
                  <div className="py-1">
                    <Command.Item
                      onSelect={() => select("/")}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-secondary aria-selected:bg-elevated aria-selected:text-primary cursor-pointer"
                    >
                      <Home className="h-4 w-4" /> Go to Dashboard
                    </Command.Item>
                    <Command.Item
                      onSelect={() => select("/settings")}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-secondary aria-selected:bg-elevated aria-selected:text-primary cursor-pointer"
                    >
                      <Settings className="h-4 w-4" /> Open Settings
                    </Command.Item>
                  </div>
                )}

                {results.map((r) => {
                  const Icon = icon(r.type);
                  return (
                    <Command.Item
                      key={`${r.type}-${r.id}`}
                      onSelect={() => select(r.href)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-secondary aria-selected:bg-elevated aria-selected:text-primary cursor-pointer"
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate text-primary">{r.title}</span>
                      {r.subtitle && (
                        <span className="ml-auto text-xs text-secondary/70 truncate">
                          {r.subtitle}
                        </span>
                      )}
                    </Command.Item>
                  );
                })}
              </Command.List>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
