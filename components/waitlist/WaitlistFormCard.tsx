"use client";

import { ArrowRight, PartyPopper } from "lucide-react";
import { useCallback, useId, useMemo, useState, type FormEvent } from "react";

import { PebbleButton } from "@/components/PebbleButton";
import { PebbleInput } from "@/components/PebbleInput";
import { submitWaitlist } from "@/lib/submit-waitlist";
import type { WaitlistInput } from "@/lib/waitlist-db";

type WaitlistFormCardProps = {
  onSubmitted?: (values: WaitlistInput) => void;
  title?: string;
  description?: string;
  className?: string;
};

function emptyValues(): WaitlistInput {
  return { name: "", email: "", instagram: "" };
}

export function WaitlistFormCard({
  onSubmitted,
  title = "Join the waitlist and get 30% OFF your first order",
  description = "Drop your details and we'll reach out when the next Luupa invite opens.",
  className = "",
}: WaitlistFormCardProps) {
  const [values, setValues] = useState<WaitlistInput>(emptyValues);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  const canSubmit = useMemo(() => {
    if (submitting) return false;
    return (
      values.name.trim().length > 0 &&
      values.email.trim().length > 0 &&
      values.instagram.trim().length > 0
    );
  }, [submitting, values.email, values.instagram, values.name]);

  const onFieldChange = useCallback((field: keyof WaitlistInput, value: string) => {
    setError(null);
    setValues((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (!canSubmit) return;

      setSubmitting(true);
      setError(null);
      try {
        await submitWaitlist(values);
        setSubmitted(true);
        onSubmitted?.(values);
      } catch (submitError) {
        const message =
          submitError instanceof Error
            ? submitError.message
            : "Something went wrong - try again.";
        setError(message);
      } finally {
        setSubmitting(false);
      }
    },
    [canSubmit, onSubmitted, values],
  );

  return (
    <section className={`glass-panel w-full rounded-pebble-xl p-6 shadow-pebble sm:p-8 ${className}`}>
      {!submitted ? (
        <>
          <p className="inline-flex items-center rounded-full border border-luupa-accent/40 bg-luupa-accent/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-luupa-accent">
            Limited offer: 30% OFF first order
          </p>
          <h1 className="text-balance text-3xl font-extrabold tracking-tight text-luupa-text sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-pretty text-sm font-semibold leading-relaxed text-luupa-text/80">
            {description}
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
            <div>
              <label
                htmlFor={`${id}-name`}
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-luupa-text/70"
              >
                Name
              </label>
              <PebbleInput
                id={`${id}-name`}
                type="text"
                inputMode="text"
                autoComplete="name"
                placeholder="Your name"
                value={values.name}
                onChange={(e) => onFieldChange("name", e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div>
              <label
                htmlFor={`${id}-email`}
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-luupa-text/70"
              >
                Email
              </label>
              <PebbleInput
                id={`${id}-email`}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(e) => onFieldChange("email", e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div>
              <label
                htmlFor={`${id}-instagram`}
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-luupa-text/70"
              >
                Instagram username
              </label>
              <div className="relative">
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-lg font-bold text-luupa-accent"
                >
                  @
                </span>
                <PebbleInput
                  id={`${id}-instagram`}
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
                  disabled={submitting}
                  required
                  className="pl-10"
                />
              </div>
            </div>

            {error ? (
              <p className="text-center text-sm font-bold text-red-600" role="alert">
                {error}
              </p>
            ) : null}

            <PebbleButton
              type="submit"
              disabled={!canSubmit}
              className="mt-2 w-full"
              aria-label="Join the waitlist"
            >
              {submitting ? "Sending..." : "Join waitlist"}
              {!submitting ? <ArrowRight className="h-5 w-5" aria-hidden /> : null}
            </PebbleButton>
          </form>
        </>
      ) : (
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-luupa-accent text-white shadow-pebble">
            <PartyPopper className="h-8 w-8" aria-hidden />
          </div>
          <h1 className="text-balance text-3xl font-extrabold tracking-tight text-luupa-text sm:text-4xl">
            You&apos;re on the list.
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-pretty text-sm font-semibold leading-relaxed text-luupa-text/80">
            Thanks{values.name ? `, ${values.name.split(" ")[0]}` : ""} - we&apos;ll message you
            when invites open.
          </p>
        </div>
      )}
    </section>
  );
}
