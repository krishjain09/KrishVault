"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Clock } from "lucide-react";
import type { Pdf } from "@/types";

export function PdfCard({ pdf, progressPct }: { pdf: Pdf; progressPct?: number }) {
  return (
    <Link href={`/read/${pdf.id}`}>
      <motion.div
        whileHover={{ x: 2 }}
        transition={{ duration: 0.12 }}
        className="hover-glow group flex items-center gap-4 rounded-xl border border-border bg-surface px-4 py-3.5"
      >
        <div className="h-11 w-9 rounded-md bg-elevated flex items-center justify-center shrink-0 overflow-hidden">
          {pdf.thumbnail_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pdf.thumbnail_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <FileText className="h-4 w-4 text-secondary/50" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm text-primary truncate">{pdf.title}</p>
          <div className="flex items-center gap-3 mt-0.5 text-xs text-secondary">
            {pdf.page_count && <span>{pdf.page_count} pages</span>}
            {pdf.estimated_read_minutes && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {pdf.estimated_read_minutes} min
              </span>
            )}
          </div>
        </div>

        {progressPct !== undefined && progressPct > 0 && (
          <div className="h-1.5 w-16 rounded-full bg-border/50 overflow-hidden shrink-0">
            <div className="h-full progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        )}
      </motion.div>
    </Link>
  );
}
