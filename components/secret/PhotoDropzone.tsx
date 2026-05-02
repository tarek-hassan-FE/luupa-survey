"use client";

import Image from "next/image";
import { Camera, ImagePlus, RotateCcw, ShieldCheck } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";

const MAX_BYTES = 8 * 1024 * 1024;
const ACCEPTED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/gif",
];

type PhotoDropzoneProps = {
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
};

function isAcceptedImage(file: File): boolean {
  if (file.type) return ACCEPTED_MIME.includes(file.type);
  return /\.(jpe?g|png|webp|heic|heif|gif)$/i.test(file.name);
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function PhotoDropzone({
  file,
  onFileChange,
  disabled = false,
}: PhotoDropzoneProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleFile = useCallback(
    (next: File | null) => {
      setError(null);
      if (!next) {
        onFileChange(null);
        return;
      }
      if (!isAcceptedImage(next)) {
        setError("Photo must be a JPEG, PNG, WebP, GIF or HEIC image.");
        return;
      }
      if (next.size > MAX_BYTES) {
        setError("That photo is over 8 MB — try a smaller one.");
        return;
      }
      onFileChange(next);
    },
    [onFileChange],
  );

  const onInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const next = e.target.files?.[0] ?? null;
      handleFile(next);
    },
    [handleFile],
  );

  const onDrop = useCallback(
    (e: DragEvent<HTMLLabelElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const next = e.dataTransfer.files?.[0] ?? null;
      handleFile(next);
    },
    [disabled, handleFile],
  );

  const onDragOver = useCallback(
    (e: DragEvent<HTMLLabelElement>) => {
      e.preventDefault();
      if (disabled) return;
      setIsDragging(true);
    },
    [disabled],
  );

  const onDragLeave = useCallback((e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const replace = useCallback(() => {
    setError(null);
    onFileChange(null);
    requestAnimationFrame(() => inputRef.current?.click());
  }, [onFileChange]);

  if (file && previewUrl) {
    return (
      <div className="flex flex-col gap-3">
        <div className="relative overflow-hidden rounded-pebble-lg border-2 border-luupa-accent/60 bg-white/70 shadow-pebble">
          <div className="relative aspect-[4/5] w-full sm:aspect-square">
            <Image
              src={previewUrl}
              alt="Your sticker proof preview"
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 640px) 90vw, 420px"
            />
          </div>
          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-luupa-accent/95 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-pebble">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            Verified
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-pebble bg-white/70 px-4 py-3 text-sm font-semibold text-luupa-text shadow-inner">
          <span
            className="truncate"
            aria-live="polite"
            title={file.name}
          >
            {file.name}{" "}
            <span className="font-medium text-luupa-text/60">
              · {formatBytes(file.size)}
            </span>
          </span>
          <button
            type="button"
            onClick={replace}
            className="flex shrink-0 items-center gap-1 rounded-full bg-luupa-accent/10 px-3 py-1.5 text-xs font-bold text-luupa-accent transition hover:bg-luupa-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg"
            aria-label="Replace photo"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Replace
          </button>
        </div>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={onInputChange}
          disabled={disabled}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor={inputId}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={`group relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-pebble-lg border-2 border-dashed px-6 py-10 text-center transition focus-within:ring-2 focus-within:ring-luupa-accent focus-within:ring-offset-2 focus-within:ring-offset-luupa-bg ${
          isDragging
            ? "border-luupa-accent bg-luupa-accent/10"
            : "border-luupa-accent/50 bg-white/55 hover:border-luupa-accent hover:bg-white/70"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-luupa-accent text-white shadow-pebble transition group-hover:scale-105">
          <Camera className="h-6 w-6" aria-hidden />
        </span>
        <span className="text-base font-extrabold text-luupa-text sm:text-lg">
          Tap to add your photo
        </span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-luupa-text/70">
          <ImagePlus className="h-3.5 w-3.5" aria-hidden />
          JPEG · PNG · HEIC · up to 8 MB
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={onInputChange}
          disabled={disabled}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />
      </label>
      {error ? (
        <p
          id={`${inputId}-error`}
          className="text-center text-sm font-bold text-red-600"
          role="alert"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
