"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useMemo, useState } from "react";
import { SURVEY_STEPS, initialSurveyValues } from "@/lib/survey-steps";
import { onSubmit } from "@/lib/submit-survey";
import type { SurveyField, SurveyValues } from "@/lib/survey-types";
import { isQuestionStepComplete } from "@/lib/survey-validation";
import { ProgressBar } from "./ProgressBar";
import { QuestionSlide } from "./QuestionSlide";
import { SectionSlide } from "./SectionSlide";
import { SplashScreen } from "./SplashScreen";
import { SuccessScreen } from "./SuccessScreen";

const slideFade = {
  initial: { opacity: 0, x: 48 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -40 },
  transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] as const },
};

type Phase = "splash" | "survey" | "submitting" | "success";

export function SurveyExperience() {
  const [phase, setPhase] = useState<Phase>("splash");
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState<SurveyValues>(() => initialSurveyValues());
  const [submitError, setSubmitError] = useState<string | null>(null);

  const totalSteps = SURVEY_STEPS.length;
  const progress = useMemo(() => {
    if (phase !== "survey") return phase === "success" ? 100 : 0;
    return ((stepIndex + 1) / totalSteps) * 100;
  }, [phase, stepIndex, totalSteps]);

  const currentStep = SURVEY_STEPS[stepIndex];

  const updateField = useCallback((field: SurveyField, value: string) => {
    setValues((v) => {
      const next = { ...v, [field]: value };
      if (field === "city" && value !== "other_specify") {
        next.cityOther = "";
      }
      return next;
    });
  }, []);

  const goNext = useCallback(() => {
    setSubmitError(null);
    if (stepIndex >= totalSteps - 1) return;
    setStepIndex((i) => i + 1);
  }, [stepIndex, totalSteps]);

  const goBack = useCallback(() => {
    setSubmitError(null);
    setStepIndex((i) => Math.max(0, i - 1));
  }, []);

  const startSurvey = useCallback(() => {
    setPhase("survey");
    setStepIndex(0);
    setValues(initialSurveyValues());
    setSubmitError(null);
  }, []);

  const restart = useCallback(() => {
    setPhase("splash");
    setStepIndex(0);
    setValues(initialSurveyValues());
    setSubmitError(null);
  }, []);

  const finishSurvey = useCallback(async () => {
    setPhase("submitting");
    try {
      await onSubmit(values);
      setPhase("success");
    } catch (e) {
      setPhase("survey");
      const message = e instanceof Error ? e.message : "Something went wrong.";
      setSubmitError(message);
    }
  }, [values]);

  const handlePrimaryAdvance = useCallback(async () => {
    if (!currentStep) return;
    if (currentStep.kind === "section") {
      goNext();
      return;
    }
    if (currentStep.kind !== "question") return;

    const last = stepIndex >= totalSteps - 1;
    if (last) {
      await finishSurvey();
      return;
    }
    goNext();
  }, [currentStep, finishSurvey, goNext, stepIndex, totalSteps]);

  const questionNextDisabled =
    currentStep?.kind === "question"
      ? !isQuestionStepComplete(currentStep, values)
      : false;

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-luupa-bg">
      {(phase === "survey" || phase === "submitting") && <ProgressBar progress={progress} />}

      <AnimatePresence mode="wait">
        {phase === "splash" ? (
          <motion.div
            key="splash"
            className="min-h-dvh"
            {...slideFade}
          >
            <SplashScreen onStart={startSurvey} />
          </motion.div>
        ) : null}

        {phase === "survey" || phase === "submitting" ? (
          <motion.div
            key={`step-${stepIndex}`}
            className="min-h-dvh"
            {...slideFade}
          >
            {currentStep?.kind === "section" ? (
              <SectionSlide
                title={currentStep.title}
                subtitle={currentStep.subtitle}
                eyebrow={currentStep.eyebrow}
                onContinue={handlePrimaryAdvance}
              />
            ) : null}

            {currentStep?.kind === "question" ? (
              <QuestionSlide
                step={currentStep}
                values={values}
                onFieldChange={updateField}
                canGoBack={stepIndex > 0}
                onBack={goBack}
                onNext={handlePrimaryAdvance}
                nextDisabled={
                  questionNextDisabled || phase === "submitting"
                }
                error={submitError}
              />
            ) : null}

            {phase === "submitting" ? (
              <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-luupa-bg/70 backdrop-blur-sm">
                <div className="glass-panel rounded-pebble-xl px-10 py-6 text-center text-sm font-bold text-luupa-text shadow-pebble">
                  Sending your answers…
                </div>
              </div>
            ) : null}
          </motion.div>
        ) : null}

        {phase === "success" ? (
          <motion.div key="success" className="min-h-dvh" {...slideFade}>
            <SuccessScreen onRestart={restart} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
