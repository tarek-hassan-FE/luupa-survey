"use client";

import { Sparkles } from "lucide-react";
import { LuupaWordmark } from "./LuupaWordmark";
import { PebbleButton } from "./PebbleButton";

type SplashScreenProps = {
  onStart: () => void;
};

export function SplashScreen({ onStart }: SplashScreenProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-luupa-bg px-6 pb-10 pt-14">
      <div className="glass-panel relative mb-10 flex flex-col items-center rounded-pebble-xl px-8 py-12 text-center shadow-pebble sm:px-10">
        <div className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-full bg-luupa-accent text-white shadow-pebble">
          <Sparkles className="h-6 w-6" aria-hidden />
        </div>
        <h1 className="sr-only">LUUPA — Batch 01 waitlist</h1>
        <LuupaWordmark variant="hero" priority decorative className="mx-auto" />
        <p className="mt-6 max-w-xs text-balance text-sm font-semibold text-luupa-text/80">
          Soft care. Electric energy. Built for your everyday glow-up moments.
        </p>
      </div>

      <PebbleButton
        onClick={onStart}
        className="w-full max-w-sm shadow-pebble"
        aria-label="Join the Batch 01 waitlist"
      >
        Join the Batch 01 Waitlist
      </PebbleButton>
    </div>
  );
}
