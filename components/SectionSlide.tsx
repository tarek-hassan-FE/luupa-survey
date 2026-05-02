"use client";

import { PebbleButton } from "./PebbleButton";

type SectionSlideProps = {
  title: string;
  subtitle: string;
  onContinue: () => void;
};

export function SectionSlide({ title, subtitle, onContinue }: SectionSlideProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-luupa-accent px-6 pb-10 pt-16 text-white">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6">
        <p className="text-xs font-bold uppercase tracking-[0.35em] text-white/70">
          Up next
        </p>
        <h2 className="text-balance text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
          {title}
        </h2>
        <p className="text-lg font-medium leading-relaxed text-white/90">{subtitle}</p>
      </div>
      <div className="mx-auto w-full max-w-md">
        <PebbleButton
          variant="secondary"
          onClick={onContinue}
          className="w-full border-white/40 bg-white/95 text-luupa-accent hover:bg-white"
        >
          Continue
        </PebbleButton>
      </div>
    </div>
  );
}
