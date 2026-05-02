"use client";

import type { ChoiceOption } from "@/lib/survey-types";

type LetterChoiceListProps = {
  options: ChoiceOption[];
  value: string;
  onChange: (value: string) => void;
  name: string;
};

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function LetterChoiceList({
  options,
  value,
  onChange,
  name,
}: LetterChoiceListProps) {
  return (
    <div className="flex flex-col gap-3" role="radiogroup" aria-label={name}>
      {options.map((opt, i) => {
        const letter = opt.letter ?? letters[i] ?? "?";
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={`glass-panel flex min-h-[3.5rem] w-full items-center gap-4 rounded-pebble-lg px-4 py-3 text-left transition hover:bg-white/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg ${
              selected
                ? "border-luupa-accent/80 bg-white/55 ring-2 ring-luupa-accent/70"
                : ""
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-extrabold ${
                selected
                  ? "border-luupa-accent bg-luupa-accent text-white"
                  : "border-luupa-accent/50 bg-white/60 text-luupa-accent"
              }`}
              aria-hidden
            >
              {letter}
            </span>
            <span className="text-base font-bold text-luupa-text">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
