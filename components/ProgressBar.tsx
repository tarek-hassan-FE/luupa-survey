"use client";

type ProgressBarProps = {
  progress: number;
};

export function ProgressBar({ progress }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, progress));

  return (
    <div
      className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-1 bg-white/35"
      aria-hidden
    >
      <div
        className="h-full bg-luupa-accent transition-[width] duration-500 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
