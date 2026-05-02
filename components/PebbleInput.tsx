"use client";

import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";

type PebbleInputProps = InputHTMLAttributes<HTMLInputElement>;

export const PebbleInput = forwardRef<HTMLInputElement, PebbleInputProps>(
  function PebbleInput({ className = "", ...props }, ref) {
    return (
      <input
        ref={ref}
        className={`w-full rounded-pebble border border-white/70 bg-white/80 px-5 py-4 text-lg font-semibold text-luupa-text shadow-inner outline-none transition placeholder:text-luupa-text/40 focus:border-luupa-accent/40 focus:ring-2 focus:ring-luupa-accent focus:ring-offset-2 focus:ring-offset-luupa-bg ${className}`}
        {...props}
      />
    );
  },
);
