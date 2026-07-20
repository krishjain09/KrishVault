"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send } from "lucide-react";

export function NoteComposer({
  open,
  onClose,
  pdfId,
  page,
}: {
  open: boolean;
  onClose: () => void;
  pdfId: string;
  page: number;
}) {
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!content.trim() || saving) return;
    setSaving(true);
    try {
      await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pdfId, page, content }),
      });
      setContent("");
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="glass fixed bottom-24 left-1/2 z-40 w-[min(90vw,26rem)] -translate-x-1/2 rounded-xl2 p-4 shadow-float"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-xs text-secondary">Note on page {page}</p>
            <button onClick={onClose} className="text-tertiary hover:text-primary">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <textarea
            autoFocus
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
              if (e.key === "Escape") onClose();
            }}
            placeholder="Write a thought about this page…"
            rows={3}
            className="w-full resize-none rounded-lg border border-border bg-elevated px-3 py-2 text-sm text-primary outline-none focus:border-accent"
          />
          <div className="mt-2.5 flex items-center justify-between">
            <span className="text-[10px] text-tertiary">⌘/Ctrl + Enter to save</span>
            <button
              onClick={save}
              disabled={saving || !content.trim()}
              className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs text-white transition-colors hover:bg-accent/90 disabled:opacity-40"
            >
              <Send className="h-3 w-3" /> Save
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
