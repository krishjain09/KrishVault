"use client";

import { createContext, useContext, useState, useCallback } from "react";

const PaletteContext = createContext<{ open: boolean; openPalette: () => void; setOpen: (v: boolean) => void }>({
  open: false,
  openPalette: () => {},
  setOpen: () => {},
});

export function PaletteProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const openPalette = useCallback(() => setOpen(true), []);
  return (
    <PaletteContext.Provider value={{ open, openPalette, setOpen }}>{children}</PaletteContext.Provider>
  );
}

export function usePalette() {
  return useContext(PaletteContext);
}
