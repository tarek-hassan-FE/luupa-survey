"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useId, type FormEvent } from "react";
import { PebbleButton } from "../PebbleButton";
import { PebbleInput } from "../PebbleInput";
import type { SecretReviewerInput } from "@/lib/secret-reviewer-db";

type SecretReviewerFormProps = {
  values: SecretReviewerInput;
  onFieldChange: (field: keyof SecretReviewerInput, value: string) => void;
  onSubmit: () => void;
  submitting: boolean;
  error: string | null;
  /** When false, the form is mounted but visually locked. */
  unlocked: boolean;
};

const REVEAL = {
  initial: { opacity: 0, y: 32, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
};

const HIDDEN = {
  initial: { opacity: 0, y: 32, scale: 0.98 },
  animate: { opacity: 0.35, y: 16, scale: 0.99 },
  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
};

export function SecretReviewerForm({
  values,
  onFieldChange,
  onSubmit,
  submitting,
  error,
  unlocked,
}: SecretReviewerFormProps) {
  const id = useId();
  const nameId = `${id}-name`;
  const emailId = `${id}-email`;
  const igId = `${id}-instagram`;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!unlocked || submitting) return;
    onSubmit();
  };

  const canSubmit =
    unlocked &&
    !submitting &&
    values.name.trim().length > 0 &&
    values.email.trim().length > 0 &&
    values.instagram.trim().length > 0;

  return (
    <motion.section
      aria-labelledby={`${id}-title`}
      aria-hidden={!unlocked}
      {...(unlocked ? REVEAL : HIDDEN)}
      className={`glass-panel rounded-pebble-xl p-6 shadow-pebble sm:p-8 ${
        unlocked ? "" : "pointer-events-none select-none blur-[2px]"
      }`}
    >
      <h2
        id={`${id}-title`}
        className="text-balance text-2xl font-extrabold tracking-tight text-luupa-text sm:text-3xl"
      >
        You&apos;re in the inner circle.
      </h2>
      <p className="mt-3 text-pretty text-sm font-semibold leading-relaxed text-luupa-text/80">
        We&apos;ll send you some product to review and give us feedback if you
        want. Help us make Luupa actually useful. Leave your info and we&apos;ll
        reach out.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
        <div>
          <label
            htmlFor={nameId}
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-luupa-text/70"
          >
            Name
          </label>
          <PebbleInput
            id={nameId}
            type="text"
            inputMode="text"
            autoComplete="name"
            placeholder="Your name"
            value={values.name}
            onChange={(e) => onFieldChange("name", e.target.value)}
            disabled={!unlocked || submitting}
            required
          />
        </div>

        <div>
          <label
            htmlFor={emailId}
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-luupa-text/70"
          >
            Email
          </label>
          <PebbleInput
            id={emailId}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={(e) => onFieldChange("email", e.target.value)}
            disabled={!unlocked || submitting}
            required
          />
        </div>

        <div>
          <label
            htmlFor={igId}
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-luupa-text/70"
          >
            Instagram handle
          </label>
          <div className="relative">
            <span
              aria-hidden
              className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg font-bold text-luupa-accent"
            >
              @
            </span>
            <PebbleInput
              id={igId}
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="luupa.eg"
              value={values.instagram}
              onChange={(e) =>
                onFieldChange("instagram", e.target.value.replace(/^@+/, ""))
              }
              disabled={!unlocked || submitting}
              required
              className="pl-10"
            />
          </div>
        </div>

        {error ? (
          <p
            className="text-center text-sm font-bold text-red-600"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <PebbleButton
          type="submit"
          disabled={!canSubmit}
          className="mt-2 w-full"
          aria-label="Submit my reviewer details"
        >
          {submitting ? "Sending…" : "Count me in"}
          {!submitting ? <ArrowRight className="h-5 w-5" aria-hidden /> : null}
        </PebbleButton>
      </form>
    </motion.section>
  );
}
