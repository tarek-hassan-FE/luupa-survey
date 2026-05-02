"use client";

import Image from "next/image";
import { getInstagramWaitlistUrl } from "@/lib/instagram-waitlist-url";

type InstagramQrCardProps = {
  /** Smaller caption shown beneath the QR code. */
  caption?: string;
  /** Override the linked URL; defaults to `getInstagramWaitlistUrl()`. */
  href?: string;
  className?: string;
};

export function InstagramQrCard({
  caption = "Opens Instagram — follow for waitlist news and drops.",
  href,
  className = "",
}: InstagramQrCardProps) {
  const instagramUrl = href ?? getInstagramWaitlistUrl();

  return (
    <div
      className={`glass-panel flex flex-col items-center rounded-pebble-xl p-8 shadow-pebble ${className}`}
    >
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
        {caption}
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
  );
}
