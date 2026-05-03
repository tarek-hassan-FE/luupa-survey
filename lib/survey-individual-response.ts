import type { SurveyResponseRow } from "./survey-db";
import { SURVEY_STEPS } from "./survey-steps";
import { surveyAnswerLabelForColumn, surveyFieldToColumn } from "./survey-admin-labels";

export type SurveyQAPair = {
  questionTitle: string;
  answerDisplay: string;
};

/** Ordered Q&A for one DB row, matching survey step order (questions only). */
export function surveyRowToQaPairs(row: SurveyResponseRow): SurveyQAPair[] {
  const out: SurveyQAPair[] = [];

  for (const step of SURVEY_STEPS) {
    if (step.kind !== "question") continue;

    if (step.field === "city") {
      const rawCity = row.city.trim();
      if (rawCity === "other_specify") {
        const other = row.city_other.trim();
        const answer = other
          ? `Other — ${other}`
          : surveyAnswerLabelForColumn("city", "other_specify");
        out.push({ questionTitle: step.title, answerDisplay: answer });
        continue;
      }
      out.push({
        questionTitle: step.title,
        answerDisplay: surveyAnswerLabelForColumn("city", rawCity || row.city),
      });
      continue;
    }

    const col = surveyFieldToColumn(step.field);
    const raw = String(row[col] ?? "").trim();
    out.push({
      questionTitle: step.title,
      answerDisplay: surveyAnswerLabelForColumn(col, raw),
    });
  }

  return out;
}
