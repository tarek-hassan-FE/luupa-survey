export type ChoiceOption = {
  value: string;
  label: string;
  letter?: string;
};

export type SurveyField =
  | "reapplyVibe"
  | "lipLanguage"
  | "lipSpendMonthly"
  | "bagDigScale"
  | "fingerHygienePublic"
  | "clipOutsideScale"
  | "luupaInitialThoughts"
  | "luupaLogicAppeal"
  | "readyVsDiy"
  | "emptyCharmBuy"
  | "firstDropVibe"
  | "biggestConcern"
  | "priceStealEgp"
  | "priceTooCheapEgp"
  | "priceThinkTwiceEgp"
  | "waitlistLikely"
  | "city"
  | "cityOther"
  | "ageRange";

export type SurveyValues = Record<SurveyField, string>;

export type QuestionInputType =
  | "text"
  | "single_choice"
  | "yes_no"
  | "scale_5"
  | "scale_10";

export type SurveyStep =
  | {
      kind: "section";
      id: string;
      title: string;
      subtitle: string;
      /** Small label above the title; defaults to “Up next” in the UI. */
      eyebrow?: string;
    }
  | {
      kind: "question";
      id: string;
      field: SurveyField;
      title: string;
      description?: string;
      input: QuestionInputType;
      options?: ChoiceOption[];
      scaleLabels?: { min: string; max: string };
      placeholder?: string;
      /** Public paths under `/survey/...`; if empty, no gallery is shown. */
      gallery?: string[];
      conditionalText?: {
        showWhen: string;
        secondaryField: SurveyField;
        placeholder?: string;
        label?: string;
      };
    };
