"use client";

import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "@/components/shared/Sidebar";
import { CommandPalette } from "@/components/search/CommandPalette";
import { PaletteProvider, usePalette } from "@/components/shared/PaletteContext";

function PaletteMount() {
  const { open, setOpen } = usePalette();
  return <CommandPalette open={open} onOpenChange={setOpen} />;
}

function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function AppShell({ isAdmin, children }: { isAdmin: boolean; children: React.ReactNode }) {
  return (
    <PaletteProvider>
      <div className="ambient-mesh flex min-h-screen">
        <Sidebar isAdmin={isAdmin} />
        <main className="min-w-0 flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <PaletteMount />
      </div>
    </PaletteProvider>
  );
}
