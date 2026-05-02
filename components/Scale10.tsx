"use client";

type Scale10Props = {
  value: string;
  onChange: (value: string) => void;
  name: string;
  minLabel: string;
  maxLabel: string;
};

const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export function Scale10({
  value,
  onChange,
  name,
  minLabel,
  maxLabel,
}: Scale10Props) {
  return (
    <div role="radiogroup" aria-label={name}>
      <div className="mb-3 flex justify-between gap-2 text-xs font-bold leading-tight text-luupa-text/80">
        <span className="max-w-[45%] text-left">{minLabel}</span>
        <span className="max-w-[45%] text-right">{maxLabel}</span>
      </div>
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {nums.map((n) => {
          const key = String(n);
          const selected = value === key;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${n} out of 10`}
              onClick={() => onChange(key)}
              className={`flex aspect-square max-h-14 items-center justify-center rounded-full border-2 text-base font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg sm:max-h-16 sm:text-lg ${
                selected
                  ? "border-luupa-accent bg-luupa-accent text-white shadow-pebble"
                  : "border-luupa-accent/55 bg-white/50 text-luupa-accent hover:bg-white/70"
              }`}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}
