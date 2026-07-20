"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Eye,
  EyeOff,
  Trash2,
  ChevronDown,
  Sparkles,
  Pencil,
  Check,
  X,
  Layers,
  FolderPlus,
} from "lucide-react";

interface Category {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  sort_order: number;
}
interface ModuleRow {
  id: string;
  title: string;
  published: boolean;
  category_id: string;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [modulesByCategory, setModulesByCategory] = useState<Record<string, ModuleRow[]>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [editingModule, setEditingModule] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [newModuleTitle, setNewModuleTitle] = useState<Record<string, string>>({});

  async function load() {
    const res = await fetch("/api/admin/categories");
    setCategories(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function loadModules(categoryId: string) {
    const res = await fetch(`/api/admin/modules?categoryId=${categoryId}`);
    const data = await res.json();
    setModulesByCategory((prev) => ({ ...prev, [categoryId]: data }));
  }

  function toggleExpand(cat: Category) {
    const next = expanded === cat.id ? null : cat.id;
    setExpanded(next);
    if (next && !modulesByCategory[cat.id]) loadModules(cat.id);
  }

  async function createCategory() {
    if (!newTitle.trim()) return;
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTitle }),
    });
    setNewTitle("");
    load();
  }

  async function togglePublish(cat: Category) {
    await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !cat.published }),
    });
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this category and everything inside it?")) return;
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    load();
  }

  async function generateDefaults(cat: Category) {
    setGenerating(cat.id);
    try {
      const res = await fetch("/api/admin/modules/generate-defaults", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId: cat.id, categoryTitle: cat.title }),
      });
      const result = await res.json();
      if (result.inserted > 0) await loadModules(cat.id);
    } finally {
      setGenerating(null);
    }
  }

  async function addModule(cat: Category) {
    const title = (newModuleTitle[cat.id] ?? "").trim();
    if (!title) return;
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: cat.id, title }),
    });
    setNewModuleTitle((p) => ({ ...p, [cat.id]: "" }));
    loadModules(cat.id);
  }

  async function renameModule(mod: ModuleRow) {
    if (!editValue.trim()) return setEditingModule(null);
    await fetch(`/api/admin/modules/${mod.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editValue }),
    });
    setEditingModule(null);
    loadModules(mod.category_id);
  }

  async function toggleModulePublish(mod: ModuleRow) {
    await fetch(`/api/admin/modules/${mod.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !mod.published }),
    });
    loadModules(mod.category_id);
  }

  async function deleteModule(mod: ModuleRow) {
    if (!confirm(`Delete "${mod.title}"?`)) return;
    await fetch(`/api/admin/modules/${mod.id}`, { method: "DELETE" });
    loadModules(mod.category_id);
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex gap-2">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && createCategory()}
          placeholder="New category name, e.g. Operating Systems"
          className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-primary outline-none transition-colors focus:border-accent"
        />
        <button
          onClick={createCategory}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm text-white transition-colors hover:bg-accent/90"
        >
          <FolderPlus className="h-4 w-4" /> Add
        </button>
      </div>

      {!loading && categories.length === 0 && (
        <div className="rounded-xl2 border border-dashed border-border py-12 text-center">
          <Layers className="mx-auto mb-3 h-6 w-6 text-tertiary" strokeWidth={1.5} />
          <p className="text-sm text-secondary">No categories yet — add your first one above.</p>
        </div>
      )}

      <div className="space-y-2.5">
        {categories.map((c) => {
          const isOpen = expanded === c.id;
          const mods = modulesByCategory[c.id] ?? [];
          return (
            <div key={c.id} className="overflow-hidden rounded-xl2 border border-border bg-surface">
              <button
                onClick={() => toggleExpand(c)}
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
              >
                <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.15 }}>
                  <ChevronDown className="h-4 w-4 text-secondary" />
                </motion.div>
                <span className="flex-1 text-sm text-primary">{c.title}</span>
                <span className="text-xs text-tertiary">{mods.length || ""}</span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePublish(c);
                  }}
                  className="rounded-lg p-1.5 text-secondary transition-colors hover:bg-elevated hover:text-primary"
                  title={c.published ? "Unpublish" : "Publish"}
                >
                  {c.published ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(c.id);
                  }}
                  className="rounded-lg p-1.5 text-secondary transition-colors hover:bg-elevated hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="border-t border-border"
                  >
                    <div className="px-4 py-3">
                      {mods.length === 0 && (
                        <button
                          onClick={() => generateDefaults(c)}
                          disabled={generating === c.id}
                          className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-accent/40 bg-accent/5 px-3 py-2.5 text-xs font-medium text-accent transition-colors hover:bg-accent/10 disabled:opacity-50"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {generating === c.id ? "Generating…" : "Generate Default Modules"}
                        </button>
                      )}

                      <div className="space-y-1.5">
                        {mods.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-elevated/60"
                          >
                            {editingModule === m.id ? (
                              <>
                                <input
                                  autoFocus
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  onKeyDown={(e) => e.key === "Enter" && renameModule(m)}
                                  className="flex-1 rounded border border-accent/40 bg-elevated px-2 py-1 text-xs text-primary outline-none"
                                />
                                <button onClick={() => renameModule(m)} className="p-1 text-accent">
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button onClick={() => setEditingModule(null)} className="p-1 text-secondary">
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : (
                              <>
                                <span className="flex-1 truncate text-xs text-primary">{m.title}</span>
                                <button
                                  onClick={() => {
                                    setEditingModule(m.id);
                                    setEditValue(m.title);
                                  }}
                                  className="p-1 text-tertiary hover:text-primary"
                                >
                                  <Pencil className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={() => toggleModulePublish(m)}
                                  className="p-1 text-tertiary hover:text-primary"
                                >
                                  {m.published ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                </button>
                                <button
                                  onClick={() => deleteModule(m)}
                                  className="p-1 text-tertiary hover:text-red-400"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="mt-2 flex gap-1.5">
                        <input
                          value={newModuleTitle[c.id] ?? ""}
                          onChange={(e) => setNewModuleTitle((p) => ({ ...p, [c.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === "Enter" && addModule(c)}
                          placeholder="Add a module manually…"
                          className="flex-1 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-xs text-primary outline-none focus:border-accent"
                        />
                        <button
                          onClick={() => addModule(c)}
                          className="rounded-lg border border-border px-2.5 text-secondary transition-colors hover:border-accent/40 hover:text-primary"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
