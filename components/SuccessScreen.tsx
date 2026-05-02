"use client";

import Image from "next/image";
import { PartyPopper } from "lucide-react";
import { getInstagramWaitlistUrl } from "@/lib/instagram-waitlist-url";
import { LuupaWordmark } from "./LuupaWordmark";
import { PebbleButton } from "./PebbleButton";

type SuccessScreenProps = {
  onRestart: () => void;
};

export function SuccessScreen({ onRestart }: SuccessScreenProps) {
  const instagramUrl = getInstagramWaitlistUrl();

  return (
    <div className="flex min-h-dvh flex-col items-center bg-luupa-bg px-6 pb-12 pt-16">
      <LuupaWordmark variant="compact" decorative className="mb-6" />
      <div className="glass-panel mb-8 flex max-w-md flex-col items-center rounded-pebble-xl px-8 py-10 text-center shadow-pebble">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-luupa-accent text-white shadow-pebble">
          <PartyPopper className="h-8 w-8" aria-hidden />
        </div>
        <h2 className="text-balance text-3xl font-extrabold tracking-tight text-luupa-text">
          You&apos;re in!
        </h2>
        <p className="mt-3 text-pretty text-sm font-semibold leading-relaxed text-luupa-text/80">
          Thanks for joining the Batch 01 waitlist. Scan the code to open{" "}
          <span className="whitespace-nowrap">@luupa.eg</span> on Instagram and stay close for
          waitlist updates.
        </p>
      </div>

      <div className="glass-panel flex flex-col items-center rounded-pebble-xl p-8 shadow-pebble">
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-pebble bg-white p-4 shadow-inner outline-none ring-luupa-accent transition hover:ring-2 focus-visible:ring-2"
          aria-label="Open @luupa.eg on Instagram"
        >
          <div className="relative h-[220px] w-[220px]">
            <Image
              src="/instagram-qr-luupa.png"
              alt="QR code: opens @luupa.eg on Instagram"
              fill
              className="object-contain"
              sizes="220px"
              priority
            />
          </div>
        </a>
        <p className="mt-4 max-w-xs text-center text-xs font-semibold text-luupa-text/60">
          Opens Instagram — follow for waitlist news and drops.
        </p>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 text-sm font-bold text-luupa-accent underline-offset-4 hover:underline"
        >
          Open @luupa.eg on Instagram
        </a>
      </div>

      <PebbleButton variant="secondary" onClick={onRestart} className="mt-10 w-full max-w-sm">
        Start over
      </PebbleButton>
    </div>
  );
}
