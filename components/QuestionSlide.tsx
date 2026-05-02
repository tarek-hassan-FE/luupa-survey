"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { PebbleButton } from "./PebbleButton";
import { PebbleInput } from "./PebbleInput";
import { LetterChoiceList } from "./LetterChoiceList";
import { YesNoPills } from "./YesNoPills";
import { Scale5 } from "./Scale5";
import { Scale10 } from "./Scale10";
import { SurveyImageGallery } from "./SurveyImageGallery";
import type { SurveyField, SurveyStep, SurveyValues } from "@/lib/survey-types";

export type QuestionStepModel = Extract<SurveyStep, { kind: "question" }>;

type QuestionSlideProps = {
  step: QuestionStepModel;
  values: SurveyValues;
  onFieldChange: (field: SurveyField, value: string) => void;
  canGoBack: boolean;
  onBack: () => void;
  onNext: () => void;
  nextDisabled: boolean;
  error?: string | null;
};

export function QuestionSlide({
  step,
  values,
  onFieldChange,
  canGoBack,
  onBack,
  onNext,
  nextDisabled,
  error,
}: QuestionSlideProps) {
  const value = values[step.field];
  const gallery =
    step.gallery && step.gallery.length > 0 ? step.gallery : null;
  const cond = step.conditionalText;

  return (
    <div className="flex min-h-dvh flex-col bg-luupa-bg px-6 pb-10 pt-20">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6">
        <div className="glass-panel rounded-pebble-xl p-6 sm:p-8">
          {gallery ? (
            <div className="mb-2 flex justify-center">
              <SurveyImageGallery
                images={gallery}
                alt="Luupa lip balm keychain holders and accessories in different colors"
              />
            </div>
          ) : null}

          <h2 className="text-balance text-2xl font-extrabold tracking-tight text-luupa-text sm:text-3xl">
            {step.title}
          </h2>
          {step.description ? (
            <p className="mt-2 text-sm font-semibold text-luupa-text/70">
              {step.description}
            </p>
          ) : null}

          <div className="mt-6">
            {step.input === "text" ? (
              <PebbleInput
                autoFocus
                placeholder={step.placeholder ?? "Type your answer…"}
                value={value}
                onChange={(e) => onFieldChange(step.field, e.target.value)}
                aria-label={step.title}
              />
            ) : null}

            {step.input === "single_choice" && step.options ? (
              <LetterChoiceList
                name={step.title}
                options={step.options}
                value={value}
                onChange={(v) => onFieldChange(step.field, v)}
              />
            ) : null}

            {step.input === "yes_no" ? (
              <YesNoPills
                name={step.title}
                value={value}
                onChange={(v) => onFieldChange(step.field, v)}
              />
            ) : null}

            {step.input === "scale_5" ? (
              <Scale5
                name={step.title}
                value={value}
                onChange={(v) => onFieldChange(step.field, v)}
                minLabel={step.scaleLabels?.min ?? ""}
                maxLabel={step.scaleLabels?.max ?? ""}
              />
            ) : null}

            {step.input === "scale_10" ? (
              <Scale10
                name={step.title}
                value={value}
                onChange={(v) => onFieldChange(step.field, v)}
                minLabel={step.scaleLabels?.min ?? ""}
                maxLabel={step.scaleLabels?.max ?? ""}
              />
            ) : null}

            {cond && value === cond.showWhen ? (
              <div className="mt-5">
                {cond.label ? (
                  <label
                    htmlFor={`secondary-${cond.secondaryField}`}
                    className="mb-2 block text-sm font-bold text-luupa-text"
                  >
                    {cond.label}
                  </label>
                ) : null}
                <PebbleInput
                  id={`secondary-${cond.secondaryField}`}
                  autoFocus
                  placeholder={cond.placeholder ?? "…"}
                  value={values[cond.secondaryField]}
                  onChange={(e) =>
                    onFieldChange(cond.secondaryField, e.target.value)
                  }
                  aria-label={cond.label ?? cond.placeholder ?? "Additional"}
                />
              </div>
            ) : null}
          </div>

          {error ? (
            <p
              className="mt-4 text-center text-sm font-bold text-red-600"
              role="alert"
            >
              {error}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
        <PebbleButton
          onClick={onNext}
          disabled={nextDisabled}
          className="w-full"
          aria-label="Next question"
        >
          Next
          <ArrowRight className="h-5 w-5" aria-hidden />
        </PebbleButton>
        {canGoBack ? (
          <PebbleButton
            variant="ghost"
            onClick={onBack}
            className="w-full"
            aria-label="Previous step"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden />
            Back
          </PebbleButton>
        ) : null}
      </div>
    </div>
  );
}
