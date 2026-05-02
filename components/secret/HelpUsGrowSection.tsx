"use client";

import { Heart } from "lucide-react";
import { InstagramQrCard } from "../InstagramQrCard";

export function HelpUsGrowSection() {
  return (
    <section
      aria-labelledby="help-us-grow-title"
      className="flex flex-col items-center gap-6"
    >
      <div className="glass-panel w-full rounded-pebble-xl p-6 text-center shadow-pebble sm:p-8">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-luupa-accent text-white shadow-pebble">
          <Heart className="h-6 w-6" aria-hidden />
        </div>
        <h2
          id="help-us-grow-title"
          className="text-balance text-2xl font-extrabold tracking-tight text-luupa-text sm:text-3xl"
        >
          Want to help us even more?
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-pretty text-sm font-semibold leading-relaxed text-luupa-text/80">
          Follow us on Instagram and invite your friends!
        </p>
      </div>

      <InstagramQrCard
        caption={"Scan to open @luupa.eg — share with a friend who'd love this."}
        className="w-full"
      />
    </section>
  );
}
