import { isAdminSessionValid } from "@/lib/admin-session";
import { SURVEY_RESPONSES_TABLE, type SurveyResponseRow } from "@/lib/survey-db";
import { SURVEY_STEPS } from "@/lib/survey-steps";
import type { SurveyField } from "@/lib/survey-types";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type CountRow = { key: string; label: string; count: number };

export type DayCount = { date: string; count: number; ma7?: number };

export type ScaleBucket = { value: string; count: number };

export type PriceBucket = { label: string; count: number };

export type AdminStatsPayload = {
  totalResponses: number;
  /** Sum of counts in the 7 calendar days ending on the latest response date (UTC). */
  responsesLast7Days: number;
  responsesPerDay: DayCount[];
  cityCounts: CountRow[];
  ageRangeCounts: CountRow[];
  waitlistLikelyCounts: CountRow[];
  reapplyVibeCounts: CountRow[];
  lipLanguageCounts: CountRow[];
  lipSpendMonthlyCounts: CountRow[];
  fingerHygieneCounts: CountRow[];
  luupaLogicAppealCounts: CountRow[];
  readyVsDiyCounts: CountRow[];
  emptyCharmBuyCounts: CountRow[];
  firstDropVibeCounts: CountRow[];
  biggestConcernCounts: CountRow[];
  /** Attribution string from submit payload; often empty. */
  sourceCounts: CountRow[];
  bagDigScaleDistribution: ScaleBucket[];
  clipOutsideScaleDistribution: ScaleBucket[];
  priceStealBuckets: PriceBucket[];
  priceTooCheapBuckets: PriceBucket[];
  priceThinkTwiceBuckets: PriceBucket[];
  highIntentCount: number;
  highIntentPercent: number | null;
  priceStealMedian: number | null;
  priceTooCheapMedian: number | null;
  priceThinkTwiceMedian: number | null;
  priceStealParsedCount: number;
  priceTooCheapParsedCount: number;
  priceThinkTwiceParsedCount: number;
  avgBagDig: number | null;
  avgClipOutside: number | null;
  initialThoughtsNonEmptyCount: number;
  initialThoughtsNonEmptyPercent: number | null;
  initialThoughtsAvgLength: number | null;
  topLuupaLogicKey: string | null;
  topLuupaLogicLabel: string | null;
  topLuupaLogicPercent: number | null;
  readyPreFilledPercent: number | null;
};

export const ADMIN_STATS_MAX_ROWS = 50_000;

/** camelCase SurveyField → snake_case DB column */
function fieldToColumn(field: SurveyField): keyof SurveyResponseRow {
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
    const col = fieldToColumn(step.field);
    const m: Record<string, string> = {};
    for (const o of step.options) {
      m[o.value] = o.label;
    }
    out[col] = m;
  }
  return out;
}

const OPTION_LABELS = buildOptionLabelsByColumn();

function labelForColumn(col: keyof SurveyResponseRow, value: string): string {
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

function bump(map: Map<string, number>, key: string, delta = 1) {
  map.set(key, (map.get(key) ?? 0) + delta);
}

function mapToSortedCounts(
  map: Map<string, number>,
  col: keyof SurveyResponseRow,
  labelOverride?: (key: string) => string | undefined,
): CountRow[] {
  return Array.from(map.entries())
    .map(([key, count]) => ({
      key,
      label: labelOverride?.(key) ?? labelForColumn(col, key),
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

/** Lip spend bands in survey order (low → high). */
const LIP_SPEND_KEY_ORDER = ["under_200", "200_500", "500_900", "over_900"] as const;

function sortLipSpendCounts(rows: CountRow[]): CountRow[] {
  const order = new Map<string, number>(
    LIP_SPEND_KEY_ORDER.map((k, i) => [k, i]),
  );
  return [...rows].sort((a, b) => {
    const ia = order.has(a.key) ? order.get(a.key)! : 999;
    const ib = order.has(b.key) ? order.get(b.key)! : 999;
    if (ia !== ib) return ia - ib;
    return b.count - a.count;
  });
}

function medianSorted(nums: number[]): number | null {
  if (nums.length === 0) return null;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1
    ? s[mid]!
    : (s[mid - 1]! + s[mid]!) / 2;
}

function average(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function parseScale1to5(raw: string): number | null {
  const v = raw.trim();
  if (v >= "1" && v <= "5") return Number.parseInt(v, 10);
  return null;
}

function enrichDayCountsWithMa7(sorted: DayCount[]): DayCount[] {
  const byDate = new Map(sorted.map((d) => [d.date, d.count]));
  return sorted.map((d) => {
    const end = new Date(`${d.date}T00:00:00.000Z`);
    let sum = 0;
    for (let i = 0; i < 7; i += 1) {
      const x = new Date(end);
      x.setUTCDate(x.getUTCDate() - i);
      const k = x.toISOString().slice(0, 10);
      sum += byDate.get(k) ?? 0;
    }
    return { ...d, ma7: sum / 7 };
  });
}

function sumLast7DaysFromLatest(perDay: Map<string, number>, rows: SurveyResponseRow[]): number {
  if (rows.length === 0) return 0;
  let latest = 0;
  for (const r of rows) {
    const t = new Date(r.submitted_at).getTime();
    if (!Number.isNaN(t) && t > latest) latest = t;
  }
  if (latest === 0) return 0;
  const end = new Date(latest);
  let sum = 0;
  for (let i = 0; i < 7; i += 1) {
    const x = new Date(end);
    x.setUTCDate(x.getUTCDate() - i);
    const k = x.toISOString().slice(0, 10);
    sum += perDay.get(k) ?? 0;
  }
  return sum;
}

function scaleDistribution(rows: SurveyResponseRow[], col: "bag_dig_scale" | "clip_outside_scale"): ScaleBucket[] {
  const counts = new Map<string, number>();
  for (let i = 1; i <= 5; i += 1) counts.set(String(i), 0);
  for (const r of rows) {
    const v = r[col].trim();
    if (v >= "1" && v <= "5") bump(counts, v);
  }
  return Array.from(counts.entries()).map(([value, count]) => ({ value, count }));
}

function parsePrice(raw: string): number | null {
  const n = Number.parseFloat(String(raw).replace(/,/g, "").trim());
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) return null;
  return n;
}

function priceBuckets(values: number[]): PriceBucket[] {
  const bins: { max: number; label: string }[] = [
    { max: 100, label: "0–99" },
    { max: 200, label: "100–199" },
    { max: 300, label: "200–299" },
    { max: 400, label: "300–399" },
    { max: 500, label: "400–499" },
    { max: 750, label: "500–749" },
    { max: 1000, label: "750–999" },
    { max: 1500, label: "1k–1.5k" },
    { max: 2000, label: "1.5k–2k" },
    { max: 3000, label: "2k–3k" },
    { max: Infinity, label: "3000+" },
  ];
  const counts = bins.map(() => 0);
  for (const v of values) {
    const idx = bins.findIndex((b) => v < b.max);
    counts[idx === -1 ? bins.length - 1 : idx] += 1;
  }
  return bins.map((b, i) => ({ label: b.label, count: counts[i] }));
}

export function computeSurveyStats(rows: SurveyResponseRow[]): AdminStatsPayload {
  const perDay = new Map<string, number>();
  const city = new Map<string, number>();
  const ageRange = new Map<string, number>();
  const waitlist = new Map<string, number>();
  const reapply = new Map<string, number>();
  const lipLang = new Map<string, number>();
  const lipSpend = new Map<string, number>();
  const fingerHygiene = new Map<string, number>();
  const luupaLogic = new Map<string, number>();
  const readyVsDiy = new Map<string, number>();
  const emptyCharm = new Map<string, number>();
  const firstDropVibe = new Map<string, number>();
  const biggestConcern = new Map<string, number>();
  const source = new Map<string, number>();
  const steal: number[] = [];
  const tooCheap: number[] = [];
  const thinkTwice: number[] = [];
  const bagVals: number[] = [];
  const clipVals: number[] = [];
  let highIntentCount = 0;
  const thoughtLengths: number[] = [];

  for (const r of rows) {
    const d = new Date(r.submitted_at);
    if (!Number.isNaN(d.getTime())) {
      const key = d.toISOString().slice(0, 10);
      bump(perDay, key);
    }

    const rawCity = r.city.trim();
    if (rawCity === "other_specify") {
      const other = r.city_other.trim();
      const key = other ? `other:${other}` : "other_specify";
      bump(city, key);
    } else {
      bump(city, rawCity || "(empty)");
    }

    bump(ageRange, r.age_range.trim() || "(empty)");
    const wl = r.waitlist_likely.trim();
    bump(waitlist, wl || "(empty)");
    if (wl === "4" || wl === "5") highIntentCount += 1;

    bump(reapply, r.reapply_vibe.trim() || "(empty)");
    bump(lipLang, r.lip_language.trim() || "(empty)");
    bump(lipSpend, r.lip_spend_monthly.trim() || "(empty)");
    bump(fingerHygiene, r.finger_hygiene_public.trim() || "(empty)");
    bump(luupaLogic, r.luupa_logic_appeal.trim() || "(empty)");
    bump(readyVsDiy, r.ready_vs_diy.trim() || "(empty)");
    bump(emptyCharm, r.empty_charm_buy.trim() || "(empty)");
    bump(firstDropVibe, r.first_drop_vibe.trim() || "(empty)");
    bump(biggestConcern, r.biggest_concern.trim() || "(empty)");
    const src = r.source.trim();
    bump(source, src || "(empty)");

    const bd = parseScale1to5(r.bag_dig_scale);
    if (bd !== null) bagVals.push(bd);
    const cl = parseScale1to5(r.clip_outside_scale);
    if (cl !== null) clipVals.push(cl);

    const thoughts = r.luupa_initial_thoughts.trim();
    if (thoughts.length > 0) {
      thoughtLengths.push(thoughts.length);
    }

    const ps = parsePrice(r.price_steal_egp);
    if (ps !== null) steal.push(ps);
    const pt = parsePrice(r.price_too_cheap_egp);
    if (pt !== null) tooCheap.push(pt);
    const px = parsePrice(r.price_think_twice_egp);
    if (px !== null) thinkTwice.push(px);
  }

  const n = rows.length;
  const responsesPerDayRaw = Array.from(perDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));
  const responsesPerDay = enrichDayCountsWithMa7(responsesPerDayRaw);
  const responsesLast7Days = sumLast7DaysFromLatest(perDay, rows);

  const cityCounts = mapToSortedCounts(city, "city", (key) => {
    if (key.startsWith("other:")) return `Other — ${key.slice(6)}`;
    return undefined;
  });

  const lipSpendMonthlyCounts = sortLipSpendCounts(
    mapToSortedCounts(lipSpend, "lip_spend_monthly"),
  );

  const luupaLogicAppealCounts = mapToSortedCounts(luupaLogic, "luupa_logic_appeal");
  const topLogic = luupaLogicAppealCounts[0] ?? null;
  const topLuupaLogicKey = topLogic && topLogic.key !== "(empty)" ? topLogic.key : null;
  const topLuupaLogicLabel = topLogic && topLogic.key !== "(empty)" ? topLogic.label : null;
  const topLuupaLogicPercent =
    n > 0 && topLogic && topLogic.key !== "(empty)"
      ? (topLogic.count / n) * 100
      : null;

  const preFilledCount = readyVsDiy.get("pre_filled") ?? 0;
  const readyPreFilledPercent = n > 0 ? (preFilledCount / n) * 100 : null;

  const initialThoughtsNonEmptyCount = thoughtLengths.length;
  const initialThoughtsNonEmptyPercent =
    n > 0 ? (initialThoughtsNonEmptyCount / n) * 100 : null;
  const initialThoughtsAvgLength =
    thoughtLengths.length > 0 ? average(thoughtLengths) : null;

  return {
    totalResponses: n,
    responsesLast7Days,
    responsesPerDay,
    cityCounts,
    ageRangeCounts: mapToSortedCounts(ageRange, "age_range"),
    waitlistLikelyCounts: mapToSortedCounts(waitlist, "waitlist_likely"),
    reapplyVibeCounts: mapToSortedCounts(reapply, "reapply_vibe"),
    lipLanguageCounts: mapToSortedCounts(lipLang, "lip_language"),
    lipSpendMonthlyCounts,
    fingerHygieneCounts: mapToSortedCounts(fingerHygiene, "finger_hygiene_public"),
    luupaLogicAppealCounts,
    readyVsDiyCounts: mapToSortedCounts(readyVsDiy, "ready_vs_diy"),
    emptyCharmBuyCounts: mapToSortedCounts(emptyCharm, "empty_charm_buy"),
    firstDropVibeCounts: mapToSortedCounts(firstDropVibe, "first_drop_vibe"),
    biggestConcernCounts: mapToSortedCounts(biggestConcern, "biggest_concern"),
    sourceCounts: mapToSortedCounts(source, "source"),
    bagDigScaleDistribution: scaleDistribution(rows, "bag_dig_scale"),
    clipOutsideScaleDistribution: scaleDistribution(rows, "clip_outside_scale"),
    priceStealBuckets: priceBuckets(steal),
    priceTooCheapBuckets: priceBuckets(tooCheap),
    priceThinkTwiceBuckets: priceBuckets(thinkTwice),
    highIntentCount,
    highIntentPercent: n > 0 ? (highIntentCount / n) * 100 : null,
    priceStealMedian: medianSorted(steal),
    priceTooCheapMedian: medianSorted(tooCheap),
    priceThinkTwiceMedian: medianSorted(thinkTwice),
    priceStealParsedCount: steal.length,
    priceTooCheapParsedCount: tooCheap.length,
    priceThinkTwiceParsedCount: thinkTwice.length,
    avgBagDig: average(bagVals),
    avgClipOutside: average(clipVals),
    initialThoughtsNonEmptyCount,
    initialThoughtsNonEmptyPercent,
    initialThoughtsAvgLength,
    topLuupaLogicKey,
    topLuupaLogicLabel,
    topLuupaLogicPercent,
    readyPreFilledPercent,
  };
}

export type LoadAdminStatsResult =
  | { ok: true; stats: AdminStatsPayload }
  | { ok: false; error: string; status: 401 | 503 | 500 };

/** Server-only: valid admin session + Supabase read + aggregates. */
export async function loadAdminStatsForSession(): Promise<LoadAdminStatsResult> {
  if (!isAdminSessionValid()) {
    return { ok: false, error: "Unauthorized.", status: 401 };
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return {
      ok: false,
      error: "Supabase is not configured on the server.",
      status: 503,
    };
  }

  const { data, error } = await admin
    .from(SURVEY_RESPONSES_TABLE)
    .select("*")
    .order("submitted_at", { ascending: true })
    .limit(ADMIN_STATS_MAX_ROWS);

  if (error) {
    console.error("[admin stats]", error.message);
    return { ok: false, error: "Failed to load survey responses.", status: 500 };
  }

  const rows = (data ?? []) as SurveyResponseRow[];
  return { ok: true, stats: computeSurveyStats(rows) };
}
