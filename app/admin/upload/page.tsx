"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  Loader2,
  ChevronDown,
  FolderOpen,
  AlertCircle,
} from "lucide-react";
import { readDroppedItems } from "@/lib/read-dropped-folder";

interface Category {
  id: string;
  title: string;
}
interface ModuleRow {
  id: string;
  title: string;
  category_id: string;
}

type FileStatus = "pending" | "uploading" | "done" | "error";
interface QueuedFile {
  file: File;
  moduleId: string;
  status: FileStatus;
}

export default function AdminUploadPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [dragOverModule, setDragOverModule] = useState<string | null>(null);
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [folderNotice, setFolderNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/categories").then((r) => r.json()).then(setCategories);
  }, []);

  useEffect(() => {
    if (!categoryId) return setModules([]);
    fetch(`/api/admin/modules?categoryId=${categoryId}`).then((r) => r.json()).then(setModules);
  }, [categoryId]);

  const enqueue = useCallback((files: File[], moduleId: string) => {
    const pdfs = files.filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    setQueue((prev) => [...prev, ...pdfs.map((file) => ({ file, moduleId, status: "pending" as FileStatus }))]);
  }, []);

  const handleModuleDrop = useCallback(
    async (e: React.DragEvent, moduleId: string) => {
      e.preventDefault();
      setDragOverModule(null);
      setFolderNotice(null);

      if (e.dataTransfer.items && typeof e.dataTransfer.items[0]?.webkitGetAsEntry === "function") {
        const { folderName, files } = await readDroppedItems(e.dataTransfer.items);
        if (files.length > 0) {
          enqueue(files, moduleId);
          if (folderName) setFolderNotice(`Uploaded everything from "${folderName}" into this module.`);
          return;
        }
      }
      enqueue(Array.from(e.dataTransfer.files), moduleId);
    },
    [enqueue]
  );

  // Dropping a folder onto the page background (not a specific module row)
  // tries to auto-match the folder name to a module title.
  const handleBackgroundDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      if (typeof e.dataTransfer.items?.[0]?.webkitGetAsEntry !== "function") return;
      const { folderName, files } = await readDroppedItems(e.dataTransfer.items);
      if (files.length === 0) return;

      const match = modules.find((m) => m.title.toLowerCase() === (folderName ?? "").toLowerCase());
      if (match) {
        enqueue(files, match.id);
        setFolderNotice(`Matched "${folderName}" → ${match.title}, uploading ${files.length} files.`);
      } else {
        setFolderNotice(
          `Couldn't match "${folderName}" to a module — drop it directly onto the right module below instead.`
        );
      }
    },
    [modules, enqueue]
  );

  async function startUpload() {
    for (let i = 0; i < queue.length; i++) {
      if (queue[i].status === "done") continue;
      setQueue((prev) => prev.map((f, idx) => (idx === i ? { ...f, status: "uploading" } : f)));

      const form = new FormData();
      form.append("file", queue[i].file);
      form.append("moduleId", queue[i].moduleId);
      form.append("title", queue[i].file.name.replace(/\.pdf$/i, ""));

      try {
        const res = await fetch("/api/admin/pdfs", { method: "POST", body: form });
        if (!res.ok) throw new Error();
        setQueue((prev) => prev.map((f, idx) => (idx === i ? { ...f, status: "done" } : f)));
      } catch {
        setQueue((prev) => prev.map((f, idx) => (idx === i ? { ...f, status: "error" } : f)));
      }
    }
  }

  const queueByModule = useMemo(() => {
    const map = new Map<string, QueuedFile[]>();
    queue.forEach((q) => map.set(q.moduleId, [...(map.get(q.moduleId) ?? []), q]));
    return map;
  }, [queue]);

  const pendingCount = queue.filter((f) => f.status !== "done").length;

  return (
    <div
      className="max-w-2xl"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleBackgroundDrop}
    >
      <div className="mb-5">
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-primary outline-none transition-colors focus:border-accent"
        >
          <option value="">Select a category…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      {folderNotice && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-accent/30 bg-accent/5 px-3 py-2.5 text-xs text-secondary">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
          {folderNotice}
        </div>
      )}

      {!categoryId ? (
        <div className="rounded-xl2 border border-dashed border-border py-14 text-center">
          <FolderOpen className="mx-auto mb-3 h-6 w-6 text-tertiary" strokeWidth={1.5} />
          <p className="text-sm text-secondary">Pick a category to see its modules.</p>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="mb-1 text-xs text-tertiary">
            Drop PDFs directly onto a module — or drop a whole folder anywhere on this page and
            we'll try to match it by name.
          </p>
          {modules.map((m) => {
            const files = queueByModule.get(m.id) ?? [];
            const isOpen = expandedModule === m.id || files.length > 0;
            const isDragOver = dragOverModule === m.id;
            return (
              <div
                key={m.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverModule(m.id);
                }}
                onDragLeave={() => setDragOverModule((cur) => (cur === m.id ? null : cur))}
                onDrop={(e) => handleModuleDrop(e, m.id)}
                className={`overflow-hidden rounded-xl2 border transition-colors ${
                  isDragOver ? "border-accent bg-accent/5" : "border-border bg-surface"
                }`}
              >
                <button
                  onClick={() => setExpandedModule(isOpen ? null : m.id)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                >
                  <UploadCloud
                    className={`h-4 w-4 shrink-0 ${isDragOver ? "text-accent" : "text-tertiary"}`}
                  />
                  <span className="flex-1 text-sm text-primary">{m.title}</span>
                  {files.length > 0 && (
                    <span className="text-xs text-secondary">
                      {files.filter((f) => f.status === "done").length}/{files.length}
                    </span>
                  )}
                  <label
                    onClick={(e) => e.stopPropagation()}
                    className="cursor-pointer text-xs text-accent hover:underline"
                  >
                    browse
                    <input
                      type="file"
                      multiple
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) => e.target.files && enqueue(Array.from(e.target.files), m.id)}
                    />
                  </label>
                  <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.15 }}>
                    <ChevronDown className="h-3.5 w-3.5 text-tertiary" />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && files.length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="border-t border-border px-4 py-2.5"
                    >
                      <div className="space-y-1.5">
                        {files.map((f, i) => (
                          <div key={i} className="flex items-center gap-2.5 text-xs">
                            <FileText className="h-3.5 w-3.5 shrink-0 text-tertiary" />
                            <span className="flex-1 truncate text-secondary">{f.file.name}</span>
                            {f.status === "uploading" && <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />}
                            {f.status === "done" && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                            {f.status === "error" && <span className="text-red-400">Failed</span>}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}

      {pendingCount > 0 && (
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={startUpload}
          className="mt-5 w-full rounded-lg bg-accent px-4 py-2.5 text-sm text-white transition-colors hover:bg-accent/90"
        >
          Upload {pendingCount} {pendingCount === 1 ? "file" : "files"}
        </motion.button>
      )}
    </div>
  );
}
