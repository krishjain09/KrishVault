"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, ArrowRight } from "lucide-react";

export default function UnlockPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/unlock", {
      method: "POST",
      body: JSON.stringify({ code: code.trim() }),
      headers: { "Content-Type": "application/json" },
    });

    setLoading(false);

    if (!res.ok) {
      setError("That code didn't work. Check it and try again.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-elevated border border-border flex items-center justify-center mb-5 shadow-subtle">
            <Lock className="h-5 w-5 text-accent" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-2xl tracking-tight text-primary">
            KrishVault
          </h1>
          <p className="text-secondary text-sm mt-1.5">
            A private engineering library. Enter your access code.
          </p>
        </div>

        <form onSubmit={handleUnlock} className="space-y-3">
          <input
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Access code"
            className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-sm text-primary placeholder:text-secondary/60 outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
          />

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!code || loading}
            className="w-full bg-accent hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition-colors"
          >
            {loading ? "Unlocking…" : "Unlock"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <p className="text-xs text-secondary/60 text-center mt-8">
          Don't have a code? Ask Krish for access.
        </p>
      </motion.div>
    </div>
  );
}
