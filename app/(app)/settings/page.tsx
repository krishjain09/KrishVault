"use client";

import { useState } from "react";

const ACCENTS = [
  { name: "Indigo", value: "#6366f1" },
  { name: "Blue", value: "#3b82f6" },
  { name: "Cyan", value: "#22d3ee" },
];

export default function SettingsPage() {
  const [width, setWidth] = useState("comfortable");
  const [fontSize, setFontSize] = useState(16);
  const [accent, setAccent] = useState(ACCENTS[0].value);
  const [animations, setAnimations] = useState(true);

  return (
    <div className="max-w-lg mx-auto px-8 py-10">
      <h1 className="font-display text-2xl text-primary tracking-tight mb-8">Settings</h1>

      <div className="space-y-8">
        <div>
          <label className="text-sm text-primary font-medium">Reader width</label>
          <div className="flex gap-2 mt-2">
            {["narrow", "comfortable", "wide"].map((w) => (
              <button
                key={w}
                onClick={() => setWidth(w)}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm capitalize transition-colors ${
                  width === w
                    ? "border-accent text-primary bg-elevated"
                    : "border-border text-secondary hover:text-primary"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm text-primary font-medium">
            Font size — {fontSize}px
          </label>
          <input
            type="range"
            min={14}
            max={22}
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="w-full mt-3 accent-accent"
          />
        </div>

        <div>
          <label className="text-sm text-primary font-medium">Accent color</label>
          <div className="flex gap-3 mt-2">
            {ACCENTS.map((a) => (
              <button
                key={a.value}
                onClick={() => setAccent(a.value)}
                className="h-8 w-8 rounded-full ring-2 ring-offset-2 ring-offset-base transition-shadow"
                style={{
                  background: a.value,
                  boxShadow: accent === a.value ? `0 0 0 2px ${a.value}` : "none",
                }}
                aria-label={a.name}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="text-sm text-primary font-medium">Animations</label>
          <button
            onClick={() => setAnimations((a) => !a)}
            className={`h-6 w-11 rounded-full transition-colors relative ${
              animations ? "bg-accent" : "bg-border"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                animations ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
