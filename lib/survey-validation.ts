import type { SurveyStep, SurveyValues } from "./survey-types";

export function isQuestionStepComplete(
  step: Extract<SurveyStep, { kind: "question" }>,
  values: SurveyValues,
): boolean {
  const f = step.field;
  switch (step.input) {
    case "text":
      return values[f].trim().length > 0;
    case "single_choice": {
      if (!values[f]) return false;
      const c = step.conditionalText;
      if (c && values[f] === c.showWhen) {
        return values[c.secondaryField].trim().length > 0;
      }
      return true;
    }
    case "yes_no":
    case "scale_5":
    case "scale_10":
      return values[f].length > 0;
    default:
      return false;
  }
}
