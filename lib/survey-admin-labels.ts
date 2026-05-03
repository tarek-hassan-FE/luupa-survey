import type { SurveyResponseRow } from "./survey-db";
import { SURVEY_STEPS } from "./survey-steps";
import type { SurveyField } from "./survey-types";

/** camelCase SurveyField → snake_case DB column (same as admin aggregates). */
export function surveyFieldToColumn(field: SurveyField): keyof SurveyResponseRow {
  const map: Record<SurveyField, keyof SurveyResponseRow> = {
    reapplyVibe: "reapply_vibe",
    lipLanguage: "lip_language",
    lipSpendMonthly: "lip_spend_monthly",
    bagDigScale: "bag_dig_scale",
    fingerHygienePublic: "finger_hygiene_public",
    clipOutsideScale: "clip_outside_scale",
    luupaInitialThoughts: "luupa_initial_thoughts",
    luupaLogicAppeal: "luupa_logic_appeal",
    readyVsDiy: "ready_vs_diy",
    emptyCharmBuy: "empty_charm_buy",
    firstDropVibe: "first_drop_vibe",
    biggestConcern: "biggest_concern",
    priceStealEgp: "price_steal_egp",
    priceTooCheapEgp: "price_too_cheap_egp",
    priceThinkTwiceEgp: "price_think_twice_egp",
    waitlistLikely: "waitlist_likely",
    city: "city",
    cityOther: "city_other",
    ageRange: "age_range",
  };
  return map[field];
}

function buildOptionLabelsByColumn(): Partial<Record<keyof SurveyResponseRow, Record<string, string>>> {
  const out: Partial<Record<keyof SurveyResponseRow, Record<string, string>>> = {};
  for (const step of SURVEY_STEPS) {
    if (step.kind !== "question" || !("options" in step) || !step.options) continue;
    const col = surveyFieldToColumn(step.field);
    const m: Record<string, string> = {};
    for (const o of step.options) {
      m[o.value] = o.label;
    }
    out[col] = m;
  }
  return out;
}

const OPTION_LABELS = buildOptionLabelsByColumn();

/** Human-readable value for charts and individual response rows. */
export function surveyAnswerLabelForColumn(col: keyof SurveyResponseRow, value: string): string {
  const v = value.trim();
  if (!v) return "(empty)";
  if (col === "empty_charm_buy") {
    if (v === "yes") return "Yes";
    if (v === "no") return "No";
  }
  const map = OPTION_LABELS[col];
  if (map && map[v]) return map[v];
  return v;
}
