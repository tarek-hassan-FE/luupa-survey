"use client";

import Image from "next/image";

type LuupaWordmarkProps = {
  variant?: "hero" | "compact";
  priority?: boolean;
  className?: string;
  /** When true, the image is presentational (pair with a visible or sr-only heading). */
  decorative?: boolean;
};

export function LuupaWordmark({
  variant = "hero",
  priority = false,
  className = "",
  decorative = false,
}: LuupaWordmarkProps) {
  const frame =
    variant === "hero"
      ? "max-w-[min(92vw,320px)] px-5 py-4 sm:px-7 sm:py-5"
      : "max-w-[200px] px-3.5 py-2";

  return (
    <div
      className={`overflow-hidden rounded-pebble-lg shadow-inner ${frame} ${className}`}
    >
      <Image
        src="/luupa-logo.png"
        alt={decorative ? "" : "LUUPA"}
        width={550}
        height={153}
        priority={priority}
        className="h-auto w-full object-contain object-center"
        sizes={variant === "hero" ? "(max-width: 640px) 92vw, 320px" : "200px"}
      />
    </div>
  );
}
