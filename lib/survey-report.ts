import type { AdminStatsPayload, CountRow, DayCount, PriceBucket, ScaleBucket } from "@/lib/admin-stats";
import { SURVEY_STEPS } from "@/lib/survey-steps";
import type { SurveyField, SurveyStep } from "@/lib/survey-types";

export const SURVEY_REPORT_VERSION = 1 as const;

export type SurveyReportDistributionRow = {
  label: string;
  valueKey: string;
  count: number;
  /** Percent of all submitted responses (0–100, one decimal). */
  percentOfResponses: number;
};

export type SurveyReportQuestionBlock = {
  stepId: string;
  field: SurveyField;
  title: string;
  input: string;
  scaleLabels?: { min: string; max: string };
  denominatorDescription: string;
  /** For price text questions: percent is of *parsed* numeric answers only. */
  distribution: SurveyReportDistributionRow[];
  notes: string[];
};

export type SurveyReportJson = {
  metadata: {
    generatedAt: string;
    exportVersion: typeof SURVEY_REPORT_VERSION;
    reportTitle: string;
  };
  totals: {
    totalResponses: number;
    responsesLast7DaysUtc: number;
  };
  executiveSummary: {
    highWaitlistIntentPercent: number | null;
    highWaitlistIntentCount: number;
    medianPriceStealEgp: number | null;
    medianPriceTooCheapEgp: number | null;
    medianPriceThinkTwiceEgp: number | null;
    priceParsedCounts: {
      steal: number;
      tooCheap: number;
      thinkTwice: number;
    };
    avgBagDigScale: number | null;
    avgClipOutsideScale: number | null;
    topLuupaLogicLabel: string | null;
    topLuupaLogicPercent: number | null;
    readyPreFilledPercent: number | null;
    initialThoughtsNonEmptyPercent: number | null;
    initialThoughtsAvgLengthChars: number | null;
  };
  sections: { id: string; title: string; subtitle?: string; eyebrow?: string }[];
  questions: SurveyReportQuestionBlock[];
  appendix: {
    responsesPerDay: DayCount[];
    sourceDistribution: SurveyReportDistributionRow[];
  };
};

function pct(count: number, denom: number): number {
  if (denom <= 0) return 0;
  return Math.round((count / denom) * 1000) / 10;
}

function toDistributionRows(
  rows: CountRow[],
  totalResponses: number,
): SurveyReportDistributionRow[] {
  return rows.map((r) => ({
    label: r.label,
    valueKey: r.key,
    count: r.count,
    percentOfResponses: pct(r.count, totalResponses),
  }));
}

function sortWaitlistRows(rows: CountRow[]): CountRow[] {
  return [...rows].sort((a, b) => Number(a.key) - Number(b.key));
}

function scaleToDistribution(
  buckets: ScaleBucket[],
  totalResponses: number,
): SurveyReportDistributionRow[] {
  return buckets.map((b) => ({
    label: `Scale ${b.value}`,
    valueKey: b.value,
    count: b.count,
    percentOfResponses: pct(b.count, totalResponses),
  }));
}

function priceBucketsToDistribution(
  buckets: PriceBucket[],
  parsedCount: number,
): SurveyReportDistributionRow[] {
  return buckets.map((b) => ({
    label: b.label,
    valueKey: b.label,
    count: b.count,
    percentOfResponses: pct(b.count, parsedCount),
  }));
}

function aggregationForQuestion(
  step: Extract<SurveyStep, { kind: "question" }>,
  stats: AdminStatsPayload,
): Omit<SurveyReportQuestionBlock, "stepId" | "field" | "title" | "input" | "scaleLabels"> {
  const n = stats.totalResponses;
  const notes: string[] = [];
  const field = step.field;

  switch (field) {
    case "reapplyVibe":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.reapplyVibeCounts, n),
        notes,
      };
    case "lipLanguage":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.lipLanguageCounts, n),
        notes,
      };
    case "lipSpendMonthly":
      return {
        denominatorDescription: `Percent of ${n} response(s). Bands ordered low → high spend.`,
        distribution: toDistributionRows(stats.lipSpendMonthlyCounts, n),
        notes,
      };
    case "bagDigScale":
      return {
        denominatorDescription: `Percent of ${n} response(s). Scale 1–5.`,
        distribution: scaleToDistribution(stats.bagDigScaleDistribution, n),
        notes,
      };
    case "fingerHygienePublic":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.fingerHygieneCounts, n),
        notes,
      };
    case "clipOutsideScale":
      return {
        denominatorDescription: `Percent of ${n} response(s). Scale 1–5.`,
        distribution: scaleToDistribution(stats.clipOutsideScaleDistribution, n),
        notes,
      };
    case "luupaInitialThoughts": {
      notes.push(
        "Open-ended text. This export includes engagement metrics only — raw answers are not included.",
      );
      const rows: SurveyReportDistributionRow[] = [
        {
          label: "Non-empty response",
          valueKey: "non_empty",
          count: stats.initialThoughtsNonEmptyCount,
          percentOfResponses: pct(stats.initialThoughtsNonEmptyCount, n),
        },
        {
          label: "Empty / missing",
          valueKey: "empty",
          count: Math.max(0, n - stats.initialThoughtsNonEmptyCount),
          percentOfResponses: pct(Math.max(0, n - stats.initialThoughtsNonEmptyCount), n),
        },
      ];
      if (stats.initialThoughtsAvgLength !== null) {
        notes.push(
          `Among non-empty answers, average length ≈ ${Math.round(stats.initialThoughtsAvgLength)} characters.`,
        );
      }
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: rows,
        notes,
      };
    }
    case "luupaLogicAppeal":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.luupaLogicAppealCounts, n),
        notes,
      };
    case "readyVsDiy":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.readyVsDiyCounts, n),
        notes,
      };
    case "emptyCharmBuy":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.emptyCharmBuyCounts, n),
        notes,
      };
    case "firstDropVibe":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.firstDropVibeCounts, n),
        notes,
      };
    case "biggestConcern":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.biggestConcernCounts, n),
        notes,
      };
    case "priceStealEgp": {
      const p = stats.priceStealParsedCount;
      notes.push(`Median (parsed): ${stats.priceStealMedian !== null ? `${Math.round(stats.priceStealMedian)} EGP` : "—"}`);
      notes.push(`${p} answer(s) parsed as valid EGP numbers. Histogram buckets use only parsed answers.`);
      return {
        denominatorDescription:
          p > 0
            ? `Percent of ${p} parsed price answer(s) (invalid or empty excluded from denominator).`
            : "No valid numeric answers parsed.",
        distribution: priceBucketsToDistribution(stats.priceStealBuckets, Math.max(1, p)),
        notes,
      };
    }
    case "priceTooCheapEgp": {
      const p = stats.priceTooCheapParsedCount;
      notes.push(`Median (parsed): ${stats.priceTooCheapMedian !== null ? `${Math.round(stats.priceTooCheapMedian)} EGP` : "—"}`);
      notes.push(`${p} answer(s) parsed as valid EGP numbers.`);
      return {
        denominatorDescription:
          p > 0
            ? `Percent of ${p} parsed price answer(s) (invalid or empty excluded from denominator).`
            : "No valid numeric answers parsed.",
        distribution: priceBucketsToDistribution(stats.priceTooCheapBuckets, Math.max(1, p)),
        notes,
      };
    }
    case "priceThinkTwiceEgp": {
      const p = stats.priceThinkTwiceParsedCount;
      notes.push(`Median (parsed): ${stats.priceThinkTwiceMedian !== null ? `${Math.round(stats.priceThinkTwiceMedian)} EGP` : "—"}`);
      notes.push(`${p} answer(s) parsed as valid EGP numbers.`);
      return {
        denominatorDescription:
          p > 0
            ? `Percent of ${p} parsed price answer(s) (invalid or empty excluded from denominator).`
            : "No valid numeric answers parsed.",
        distribution: priceBucketsToDistribution(stats.priceThinkTwiceBuckets, Math.max(1, p)),
        notes,
      };
    }
    case "waitlistLikely":
      return {
        denominatorDescription: `Percent of ${n} response(s). Likert 1–5.`,
        distribution: toDistributionRows(sortWaitlistRows(stats.waitlistLikelyCounts), n),
        notes,
      };
    case "city":
      return {
        denominatorDescription: `Percent of ${n} response(s). "Other" may include free-text city names.`,
        distribution: toDistributionRows(stats.cityCounts, n),
        notes,
      };
    case "ageRange":
      return {
        denominatorDescription: `Percent of ${n} response(s).`,
        distribution: toDistributionRows(stats.ageRangeCounts, n),
        notes,
      };
    case "cityOther":
      return {
        denominatorDescription: "Not a standalone question; see City.",
        distribution: [],
        notes: ["Free-text city appears in the City breakdown as Other."],
      };
    default: {
      const _exhaustive: never = field;
      return _exhaustive;
    }
  }
}

export function buildSurveyReportJson(stats: AdminStatsPayload): SurveyReportJson {
  const n = stats.totalResponses;
  const sections: SurveyReportJson["sections"] = [];
  const questions: SurveyReportQuestionBlock[] = [];

  for (const step of SURVEY_STEPS) {
    if (step.kind === "section") {
      sections.push({
        id: step.id,
        title: step.title,
        subtitle: step.subtitle,
        eyebrow: step.eyebrow,
      });
      continue;
    }
    const agg = aggregationForQuestion(step, stats);
    questions.push({
      stepId: step.id,
      field: step.field,
      title: step.title,
      input: step.input,
      scaleLabels: step.input === "scale_5" ? step.scaleLabels : undefined,
      ...agg,
    });
  }

  return {
    metadata: {
      generatedAt: new Date().toISOString(),
      exportVersion: SURVEY_REPORT_VERSION,
      reportTitle: "LUUPA Batch 01 waitlist — survey aggregate report",
    },
    totals: {
      totalResponses: n,
      responsesLast7DaysUtc: stats.responsesLast7Days,
    },
    executiveSummary: {
      highWaitlistIntentPercent: stats.highIntentPercent,
      highWaitlistIntentCount: stats.highIntentCount,
      medianPriceStealEgp: stats.priceStealMedian,
      medianPriceTooCheapEgp: stats.priceTooCheapMedian,
      medianPriceThinkTwiceEgp: stats.priceThinkTwiceMedian,
      priceParsedCounts: {
        steal: stats.priceStealParsedCount,
        tooCheap: stats.priceTooCheapParsedCount,
        thinkTwice: stats.priceThinkTwiceParsedCount,
      },
      avgBagDigScale: stats.avgBagDig,
      avgClipOutsideScale: stats.avgClipOutside,
      topLuupaLogicLabel: stats.topLuupaLogicLabel,
      topLuupaLogicPercent: stats.topLuupaLogicPercent,
      readyPreFilledPercent: stats.readyPreFilledPercent,
      initialThoughtsNonEmptyPercent: stats.initialThoughtsNonEmptyPercent,
      initialThoughtsAvgLengthChars: stats.initialThoughtsAvgLength,
    },
    sections,
    questions,
    appendix: {
      responsesPerDay: stats.responsesPerDay,
      sourceDistribution: toDistributionRows(stats.sourceCounts, n),
    },
  };
}

function mdTable(rows: SurveyReportDistributionRow[]): string {
  const header = "| Answer | Count | % |\n| --- | ---: | ---: |";
  const body = rows
    .map((r) => `| ${r.label.replace(/\|/g, "\\|")} | ${r.count} | ${r.percentOfResponses}% |`)
    .join("\n");
  return `${header}\n${body}`;
}

export function buildSurveyReportMarkdown(stats: AdminStatsPayload): string {
  const j = buildSurveyReportJson(stats);
  const lines: string[] = [];

  lines.push(`# ${j.metadata.reportTitle}`);
  lines.push("");
  lines.push(`- **Generated:** ${j.metadata.generatedAt}`);
  lines.push(`- **Export version:** ${j.metadata.exportVersion}`);
  lines.push(`- **Total responses:** ${j.totals.totalResponses}`);
  lines.push(`- **Responses in last 7 days (UTC, ending on latest submission):** ${j.totals.responsesLast7DaysUtc}`);
  lines.push("");

  lines.push("## Executive summary");
  lines.push("");
  const es = j.executiveSummary;
  lines.push(`- **High waitlist intent (4–5):** ${es.highWaitlistIntentPercent !== null ? `${es.highWaitlistIntentPercent}%` : "—"} (${es.highWaitlistIntentCount} respondents)`);
  lines.push(
    `- **Median prices (EGP, parsed):** steal ${es.medianPriceStealEgp !== null ? Math.round(es.medianPriceStealEgp) : "—"} · too cheap ${es.medianPriceTooCheapEgp !== null ? Math.round(es.medianPriceTooCheapEgp) : "—"} · think twice ${es.medianPriceThinkTwiceEgp !== null ? Math.round(es.medianPriceThinkTwiceEgp) : "—"}`,
  );
  lines.push(
    `- **Parsed price N:** steal ${es.priceParsedCounts.steal} · too cheap ${es.priceParsedCounts.tooCheap} · think twice ${es.priceParsedCounts.thinkTwice}`,
  );
  lines.push(
    `- **Avg scales (1–5):** bag dig ${es.avgBagDigScale !== null ? es.avgBagDigScale.toFixed(2) : "—"} · clip outside ${es.avgClipOutsideScale !== null ? es.avgClipOutsideScale.toFixed(2) : "—"}`,
  );
  lines.push(
    `- **Top Luupa logic:** ${es.topLuupaLogicLabel ?? "—"}${es.topLuupaLogicPercent !== null ? ` (${es.topLuupaLogicPercent}% of all)` : ""}`,
  );
  lines.push(
    `- **Pre-filled SKU preference:** ${es.readyPreFilledPercent !== null ? `${es.readyPreFilledPercent}%` : "—"} of all respondents`,
  );
  lines.push(
    `- **Initial thoughts (non-empty):** ${es.initialThoughtsNonEmptyPercent !== null ? `${es.initialThoughtsNonEmptyPercent}%` : "—"}${es.initialThoughtsAvgLengthChars !== null ? ` · avg length ${Math.round(es.initialThoughtsAvgLengthChars)} chars` : ""}`,
  );
  lines.push("");

  lines.push("## Survey flow (sections)");
  lines.push("");
  for (const s of j.sections) {
    const sub = s.subtitle ? ` — ${s.subtitle}` : "";
    const eye = s.eyebrow ? `*${s.eyebrow}* · ` : "";
    lines.push(`- **${s.title}**${sub} (${eye}${s.id})`);
  }
  lines.push("");

  lines.push("## Questions and aggregate responses");
  lines.push("");

  for (const q of j.questions) {
    lines.push(`### ${q.title}`);
    lines.push("");
    lines.push(`- **Step ID:** \`${q.stepId}\` · **Field:** \`${q.field}\` · **Input:** \`${q.input}\``);
    if (q.scaleLabels) {
      lines.push(`- **Scale:** ${q.scaleLabels.min} … ${q.scaleLabels.max}`);
    }
    lines.push(`- **${q.denominatorDescription}**`);
    lines.push("");
    lines.push(mdTable(q.distribution));
    lines.push("");
    for (const note of q.notes) {
      lines.push(`> ${note}`);
      lines.push("");
    }
  }

  lines.push("## Appendix: submissions by day (UTC)");
  lines.push("");
  lines.push("| Date | Count | 7-day avg / day |");
  lines.push("| --- | ---: | ---: |");
  for (const d of j.appendix.responsesPerDay) {
    const ma = d.ma7 !== undefined ? d.ma7.toFixed(2) : "—";
    lines.push(`| ${d.date} | ${d.count} | ${ma} |`);
  }
  lines.push("");

  lines.push("## Appendix: source field");
  lines.push("");
  lines.push(mdTable(j.appendix.sourceDistribution));
  lines.push("");
  lines.push(
    "*Use this report JSON or Markdown with an AI analyst. Raw free-text answers are not included; only aggregates.*",
  );

  return lines.join("\n");
}
