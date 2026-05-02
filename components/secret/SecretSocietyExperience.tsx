"use client";

import { AnimatePresence, motion } from "framer-motion";
import { PartyPopper } from "lucide-react";
import { useCallback, useState } from "react";
import { LuupaWordmark } from "../LuupaWordmark";
import { HelpUsGrowSection } from "./HelpUsGrowSection";
import { SecretGate } from "./SecretGate";
import { SecretReviewerForm } from "./SecretReviewerForm";
import { StickerCharms } from "./StickerCharms";
import { submitSecretReviewer } from "@/lib/submit-secret-reviewer";
import type { SecretReviewerInput } from "@/lib/secret-reviewer-db";

type Phase = "gate" | "submitting" | "success";

function emptyValues(): SecretReviewerInput {
  return { name: "", email: "", instagram: "" };
}

const TRANSITION = { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const };

export function SecretSocietyExperience() {
  const [phase, setPhase] = useState<Phase>("gate");
  const [file, setFile] = useState<File | null>(null);
  const [values, setValues] = useState<SecretReviewerInput>(emptyValues);
  const [error, setError] = useState<string | null>(null);

  const onFieldChange = useCallback(
    (field: keyof SecretReviewerInput, value: string) => {
      setError(null);
      setValues((v) => ({ ...v, [field]: value }));
    },
    [],
  );

  const handleFileChange = useCallback((next: File | null) => {
    setError(null);
    setFile(next);
  }, []);

  const onSubmit = useCallback(async () => {
    if (!file) {
      setError("Add your sticker photo first.");
      return;
    }
    setError(null);
    setPhase("submitting");
    try {
      await submitSecretReviewer(values, file);
      setPhase("success");
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Something went wrong — try again.";
      setError(message);
      setPhase("gate");
    }
  }, [file, values]);

  const unlocked = file !== null && phase !== "submitting";

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-luupa-bg">
      <StickerCharms />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col items-center px-5 pb-16 pt-10 sm:px-6">
        <LuupaWordmark variant="compact" decorative className="mb-6" />

        <AnimatePresence mode="wait">
          {phase === "gate" || phase === "submitting" ? (
            <motion.div
              key="gate-and-form"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={TRANSITION}
              className="flex w-full flex-col gap-6"
            >
              <SecretGate
                file={file}
                onFileChange={handleFileChange}
                disabled={phase === "submitting"}
              />

              <SecretReviewerForm
                values={values}
                onFieldChange={onFieldChange}
                onSubmit={onSubmit}
                submitting={phase === "submitting"}
                error={error}
                unlocked={unlocked}
              />
            </motion.div>
          ) : null}

          {phase === "success" ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24 }}
              transition={TRANSITION}
              className="flex w-full flex-col gap-6"
            >
              <section
                aria-labelledby="secret-success-title"
                className="glass-panel rounded-pebble-xl p-8 text-center shadow-pebble"
              >
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-luupa-accent text-white shadow-pebble">
                  <PartyPopper className="h-8 w-8" aria-hidden />
                </div>
                <h1
                  id="secret-success-title"
                  className="text-balance text-3xl font-extrabold tracking-tight text-luupa-text sm:text-4xl"
                >
                  Welcome to the inner circle.
                </h1>
                <p className="mx-auto mt-3 max-w-sm text-pretty text-sm font-semibold leading-relaxed text-luupa-text/80">
                  Thanks{values.name ? `, ${values.name.split(" ")[0]}` : ""} —
                  we&apos;ve got your details and your sticker proof. Keep an
                  eye on your DMs and email; we&apos;ll be in touch about
                  product to test.
                </p>
              </section>

              <HelpUsGrowSection />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {phase === "submitting" ? (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-luupa-bg/70 backdrop-blur-sm">
          <div className="glass-panel rounded-pebble-xl px-10 py-6 text-center text-sm font-bold text-luupa-text shadow-pebble">
            Sending your invitation request…
          </div>
        </div>
      ) : null}
    </div>
  );
}
