"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useState,
  type KeyboardEvent,
} from "react";

type SurveyImageGalleryProps = {
  images: string[];
  alt: string;
};

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = () => setReduced(mq.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
}

export function SurveyImageGallery({ images, alt }: SurveyImageGalleryProps) {
  const [index, setIndex] = useState(0);
  const reduceMotion = usePrefersReducedMotion();
  const id = useId();
  const kbdId = `${id}-kbd`;

  const count = images.length;
  const canNavigate = count > 1;

  const go = useCallback(
    (next: number) => {
      if (!count) return;
      const i = ((next % count) + count) % count;
      setIndex(i);
    },
    [count],
  );

  const goPrev = useCallback(() => go(index - 1), [go, index]);
  const goNext = useCallback(() => go(index + 1), [go, index]);

  useEffect(() => {
    setIndex((i) => (count ? Math.min(i, count - 1) : 0));
  }, [count]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!canNavigate) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    },
    [canNavigate, goPrev, goNext],
  );

  if (count === 0) return null;

  const transitionClass = reduceMotion
    ? "transition-none"
    : "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";

  return (
    <div className="w-full max-w-[280px] sm:max-w-xs">
      <p id={kbdId} className="sr-only">
        When this carousel is focused, use the Left and Right arrow keys to move
        between images.
      </p>
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={alt}
        aria-describedby={kbdId}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="relative mb-3 aspect-square w-full overflow-hidden rounded-pebble-lg border border-white/60 bg-white/30 shadow-pebble outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg"
      >
        <div
          className={`flex h-full ${transitionClass}`}
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {images.map((src, i) => (
            <div
              key={src}
              className="relative h-full min-w-full shrink-0"
              aria-hidden={i !== index}
            >
              <Image
                src={src}
                alt={
                  i === index ? `${alt} — image ${i + 1} of ${count}` : ""
                }
                fill
                className="object-cover"
                sizes="(max-width: 640px) 280px, 320px"
                priority={i === 0}
              />
            </div>
          ))}
        </div>

        {canNavigate ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              className="absolute left-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/85 text-luupa-text shadow-md backdrop-blur-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={goNext}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/85 text-luupa-text shadow-md backdrop-blur-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      {canNavigate ? (
        <p
          className="mb-2 text-center text-xs font-semibold text-luupa-text/75"
          aria-live="polite"
          aria-atomic="true"
        >
          {index + 1} / {count}
        </p>
      ) : null}

      {canNavigate ? (
        <div
          className="flex justify-center gap-2"
          role="group"
          aria-label="Choose a slide"
        >
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show image ${i + 1} of ${count}`}
              aria-current={i === index ? "true" : undefined}
              onClick={() => go(i)}
              className={`h-2.5 w-2.5 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg ${
                i === index
                  ? "scale-110 bg-luupa-accent"
                  : "bg-luupa-text/25 hover:bg-luupa-text/45"
              }`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
