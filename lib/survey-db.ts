import type { SurveyValues } from "./survey-types";

/** Same JSON shape the client POSTs to `/api/submit-survey`. */
export type SurveySubmitPayload = SurveyValues & {
  submittedAt: string;
  source: string;
};

/** DB column shape for `public.survey_responses` (snake_case). */
export type SurveyResponseRow = {
  source: string;
  submitted_at: string;
  reapply_vibe: string;
  lip_language: string;
  lip_spend_monthly: string;
  bag_dig_scale: string;
  finger_hygiene_public: string;
  clip_outside_scale: string;
  luupa_initial_thoughts: string;
  luupa_logic_appeal: string;
  ready_vs_diy: string;
  empty_charm_buy: string;
  first_drop_vibe: string;
  biggest_concern: string;
  price_steal_egp: string;
  price_too_cheap_egp: string;
  price_think_twice_egp: string;
  waitlist_likely: string;
  city: string;
  city_other: string;
  age_range: string;
};

function safe(v: unknown): string {
  return v === undefined || v === null ? "" : String(v);
}

export function payloadToSurveyRow(payload: SurveySubmitPayload): SurveyResponseRow {
  return {
    source: safe(payload.source),
    submitted_at: safe(payload.submittedAt),
    reapply_vibe: safe(payload.reapplyVibe),
    lip_language: safe(payload.lipLanguage),
    lip_spend_monthly: safe(payload.lipSpendMonthly),
    bag_dig_scale: safe(payload.bagDigScale),
    finger_hygiene_public: safe(payload.fingerHygienePublic),
    clip_outside_scale: safe(payload.clipOutsideScale),
    luupa_initial_thoughts: safe(payload.luupaInitialThoughts),
    luupa_logic_appeal: safe(payload.luupaLogicAppeal),
    ready_vs_diy: safe(payload.readyVsDiy),
    empty_charm_buy: safe(payload.emptyCharmBuy),
    first_drop_vibe: safe(payload.firstDropVibe),
    biggest_concern: safe(payload.biggestConcern),
    price_steal_egp: safe(payload.priceStealEgp),
    price_too_cheap_egp: safe(payload.priceTooCheapEgp),
    price_think_twice_egp: safe(payload.priceThinkTwiceEgp),
    waitlist_likely: safe(payload.waitlistLikely),
    city: safe(payload.city),
    city_other: safe(payload.cityOther),
    age_range: safe(payload.ageRange),
  };
}

export const SURVEY_RESPONSES_TABLE = "survey_responses" as const;
