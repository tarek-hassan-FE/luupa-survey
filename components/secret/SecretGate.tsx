"use client";

import { Sparkles } from "lucide-react";
import { PhotoDropzone } from "./PhotoDropzone";

type SecretGateProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
};

export function SecretGate({ file, onFileChange, disabled }: SecretGateProps) {
  return (
    <section
      aria-labelledby="secret-gate-title"
      className="glass-panel relative rounded-pebble-xl p-6 shadow-pebble sm:p-8"
    >
      <div className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-full bg-luupa-accent text-white shadow-pebble">
        <Sparkles className="h-6 w-6" aria-hidden />
      </div>

      <div className="mb-5 flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-luupa-accent px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.25em] text-white shadow-pebble">
          Secret Luupa society
        </span>
      </div>

      <h1
        id="secret-gate-title"
        className="text-balance text-center text-3xl font-extrabold leading-[1.1] tracking-tight text-luupa-text sm:text-4xl"
      >
        Wow, you really are a details observer!
      </h1>
      <p className="mx-auto mt-4 max-w-sm text-balance text-center text-sm font-semibold leading-relaxed text-luupa-text/80 sm:text-base">
        Since you have such a sharp eye, we want your help. Show us where you
        found the secret to unlock your invitation.
      </p>

      <div className="mt-6">
        <PhotoDropzone
          file={file}
          onFileChange={onFileChange}
          disabled={disabled}
        />
      </div>

      {!file ? (
        <p className="mt-4 text-center text-xs font-semibold text-luupa-text/60">
          The invitation form unlocks once your photo is added.
        </p>
      ) : null}
    </section>
  );
}
