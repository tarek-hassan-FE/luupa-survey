"use client";

import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";

type PebbleButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

export const PebbleButton = forwardRef<HTMLButtonElement, PebbleButtonProps>(
  function PebbleButton(
    { className = "", variant = "primary", disabled, ...props },
    ref,
  ) {
    const base =
      "inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-pebble-lg px-8 text-base font-bold tracking-tight transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

    const variants: Record<NonNullable<PebbleButtonProps["variant"]>, string> = {
      primary:
        "bg-luupa-accent text-white shadow-pebble hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg",
      secondary:
        "glass-panel text-luupa-text hover:bg-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg",
      ghost:
        "bg-transparent text-luupa-text hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg",
    };

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        className={`${base} ${variants[variant]} ${className}`}
        {...props}
      />
    );
  },
);
