import type { CSSProperties } from "react";

type CharmStyle = CSSProperties & {
  ["--charm-rot"]?: string;
  ["--charm-delay"]?: string;
  ["--charm-duration"]?: string;
};

type CharmKind = "star" | "heart" | "sparkle" | "bubble";

type Placement = {
  kind: CharmKind;
  /** Tailwind classes for absolute positioning + sizing. */
  className: string;
  rotateDeg?: number;
  delaySec?: number;
  durationSec?: number;
  /** Soft variant adds a subtle scale wobble. */
  soft?: boolean;
  /** Tailwind text color class — controls the SVG fill via currentColor. */
  colorClass?: string;
  opacity?: number;
};

const PLACEMENTS: Placement[] = [
  {
    kind: "star",
    className: "left-[8%] top-[6%] h-12 w-12 sm:h-14 sm:w-14",
    rotateDeg: -12,
    delaySec: 0,
    durationSec: 7,
    colorClass: "text-luupa-accent",
    opacity: 0.85,
  },
  {
    kind: "heart",
    className: "right-[6%] top-[10%] h-10 w-10 sm:h-12 sm:w-12",
    rotateDeg: 14,
    delaySec: 1.4,
    durationSec: 8,
    colorClass: "text-white",
    opacity: 0.9,
    soft: true,
  },
  {
    kind: "sparkle",
    className: "left-[4%] top-[42%] h-8 w-8 sm:h-10 sm:w-10",
    rotateDeg: 6,
    delaySec: 0.6,
    durationSec: 6.5,
    colorClass: "text-white",
    opacity: 0.85,
  },
  {
    kind: "bubble",
    className: "right-[5%] top-[48%] h-6 w-6 sm:h-7 sm:w-7",
    rotateDeg: 0,
    delaySec: 1.1,
    durationSec: 9,
    colorClass: "text-luupa-accent",
    opacity: 0.6,
    soft: true,
  },
  {
    kind: "star",
    className: "right-[10%] bottom-[14%] h-9 w-9 sm:h-11 sm:w-11",
    rotateDeg: 18,
    delaySec: 0.3,
    durationSec: 7.5,
    colorClass: "text-white",
    opacity: 0.85,
    soft: true,
  },
  {
    kind: "heart",
    className: "left-[10%] bottom-[8%] h-10 w-10 sm:h-12 sm:w-12",
    rotateDeg: -10,
    delaySec: 1.8,
    durationSec: 8.5,
    colorClass: "text-luupa-accent",
    opacity: 0.8,
  },
];

function StarSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="h-full w-full drop-shadow-[0_4px_10px_rgba(51,51,51,0.18)]"
    >
      <path d="M32 4c1.7 0 3.2 1 3.9 2.6l5.6 12 13.2 1.6c1.7.2 3.1 1.4 3.6 3 .5 1.7 0 3.5-1.3 4.6L47.5 37l2.6 13.1c.3 1.7-.4 3.4-1.8 4.4-1.4 1-3.3 1.1-4.8.2L32 47.9l-11.5 6.8c-1.5.9-3.4.8-4.8-.2-1.4-1-2.1-2.7-1.8-4.4L16.5 37 7 27.8c-1.3-1.1-1.8-2.9-1.3-4.6.5-1.6 1.9-2.8 3.6-3l13.2-1.6 5.6-12C28.8 5 30.3 4 32 4Z" />
    </svg>
  );
}

function HeartSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="h-full w-full drop-shadow-[0_4px_10px_rgba(51,51,51,0.18)]"
    >
      <path d="M32 56s-22-12.6-22-28.7C10 18.3 17.4 12 25.4 12c4 0 7.7 1.7 10.1 4.5l-3.5 3.4 3.5-3.4C37.9 13.7 41.6 12 45.6 12 53.6 12 61 18.3 61 27.3 61 43.4 39 56 39 56h-7Z" />
    </svg>
  );
}

function SparkleSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="h-full w-full drop-shadow-[0_4px_10px_rgba(51,51,51,0.18)]"
    >
      <path d="M32 4c1.5 0 2.8 1 3.2 2.5L38 18l11.5 2.8c1.5.4 2.5 1.7 2.5 3.2s-1 2.8-2.5 3.2L38 30l-2.8 11.5c-.4 1.5-1.7 2.5-3.2 2.5s-2.8-1-3.2-2.5L26 30l-11.5-2.8c-1.5-.4-2.5-1.7-2.5-3.2s1-2.8 2.5-3.2L26 18l2.8-11.5C29.2 5 30.5 4 32 4Z" />
      <circle cx="50" cy="50" r="4" />
      <circle cx="14" cy="48" r="3" />
    </svg>
  );
}

function BubbleSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className="h-full w-full drop-shadow-[0_4px_10px_rgba(51,51,51,0.18)]"
    >
      <circle cx="32" cy="32" r="24" />
      <circle cx="24" cy="24" r="6" fill="white" opacity="0.55" />
    </svg>
  );
}

function CharmSvg({ kind }: { kind: CharmKind }) {
  switch (kind) {
    case "star":
      return <StarSvg />;
    case "heart":
      return <HeartSvg />;
    case "sparkle":
      return <SparkleSvg />;
    case "bubble":
      return <BubbleSvg />;
  }
}

/**
 * Decorative 2D sticker charms scattered behind the page content. Pure CSS
 * animation; honors `prefers-reduced-motion` via [globals.css](../../app/globals.css).
 */
export function StickerCharms() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-0 overflow-hidden"
    >
      {PLACEMENTS.map((p, i) => {
        const style: CharmStyle = {
          "--charm-rot": `${p.rotateDeg ?? 0}deg`,
          "--charm-delay": `${p.delaySec ?? 0}s`,
          "--charm-duration": `${p.durationSec ?? 7}s`,
          opacity: p.opacity ?? 0.85,
          transform: `rotate(${p.rotateDeg ?? 0}deg)`,
        };
        return (
          <div
            key={`${p.kind}-${i}`}
            className={`absolute ${p.className} ${
              p.colorClass ?? "text-luupa-accent"
            } ${p.soft ? "charm-float-soft" : "charm-float"}`}
            style={style}
          >
            <CharmSvg kind={p.kind} />
          </div>
        );
      })}
    </div>
  );
}
