"use client";

import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipProps } from "recharts";

import type { AdminStatsPayload } from "@/lib/admin-stats";

import { AdminSignOutButton } from "./AdminSignOutButton";

const ACCENT = "#fa47a2";
const ACCENT_SOFT = "rgba(250, 71, 162, 0.35)";
const MA7_STROKE = "#64748b";
const TEXT = "#333333";
const PIE_COLORS = [
  "#fa47a2",
  "#e91e8c",
  "#c2185b",
  "#9c27b0",
  "#7b1fa2",
  "#5e35b1",
  "#3949ab",
  "#1e88e5",
];

type AdminChartsProps = {
  stats: AdminStatsPayload;
};

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-panel rounded-pebble-lg p-5 shadow-glass sm:p-6">
      <h2 className="text-lg font-extrabold text-luupa-text">{title}</h2>
      {subtitle ? <p className="mt-1 text-sm font-medium text-luupa-text/70">{subtitle}</p> : null}
      <div className="mt-4 h-[280px] w-full min-h-[220px]">{children}</div>
    </section>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="col-span-full text-sm font-extrabold uppercase tracking-wide text-luupa-text/60">
      {children}
    </h2>
  );
}

function formatPct(count: number, denominator: number): string {
  if (denominator <= 0) return "0%";
  return `${((count / denominator) * 100).toFixed(1)}%`;
}

function formatEgp(n: number | null): string {
  if (n === null || Number.isNaN(n)) return "—";
  return `${Math.round(n)} EGP`;
}

/** Bar / row charts: % of all respondents. */
function CountTooltip({
  active,
  payload,
  denominator,
  labelKey = "label",
}: TooltipProps<number, string> & {
  denominator: number;
  labelKey?: "label" | "value";
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;
  const row = item.payload as Record<string, unknown>;
  const count = Number(item.value);
  const label =
    (typeof row[labelKey] === "string" ? row[labelKey] : null) ??
    (typeof row.label === "string" ? row.label : String(item.name ?? ""));
  return (
    <div
      className="rounded-xl border px-3 py-2 text-sm shadow-md"
      style={{ borderColor: ACCENT_SOFT, background: "rgba(255,255,255,0.96)" }}
    >
      <p className="font-bold text-luupa-text">{label}</p>
      <p className="text-luupa-text/90">
        {count} ({formatPct(count, denominator)} of {denominator})
      </p>
    </div>
  );
}

/** Pie slices: same denominator. */
function PieCountTooltip({
  active,
  payload,
  denominator,
}: TooltipProps<number, string> & { denominator: number }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;
  const count = Number(item.value);
  const label = String(item.name ?? "");
  return (
    <div
      className="rounded-xl border px-3 py-2 text-sm shadow-md"
      style={{ borderColor: ACCENT_SOFT, background: "rgba(255,255,255,0.96)" }}
    >
      <p className="font-bold text-luupa-text">{label}</p>
      <p className="text-luupa-text/90">
        {count} ({formatPct(count, denominator)})
      </p>
    </div>
  );
}

/** Price histogram: % of respondents who entered a valid price (per question). */
function PriceBucketTooltip({
  active,
  payload,
  parsedCount,
}: TooltipProps<number, string> & { parsedCount: number }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;
  const row = item.payload as { label?: string };
  const count = Number(item.value);
  const label = row.label ?? "";
  const denom = parsedCount;
  return (
    <div
      className="rounded-xl border px-3 py-2 text-sm shadow-md"
      style={{ borderColor: ACCENT_SOFT, background: "rgba(255,255,255,0.96)" }}
    >
      <p className="font-bold text-luupa-text">{label}</p>
      <p className="text-luupa-text/90">
        {count}{" "}
        {denom > 0 ? `(${formatPct(count, denom)} of ${denom} parsed)` : "(no parsed prices)"}
      </p>
    </div>
  );
}

function DailyResponsesTooltip({
  active,
  payload,
  label,
  totalResponses,
}: TooltipProps<number, string> & { totalResponses: number }) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-xl border px-3 py-2 text-sm shadow-md"
      style={{ borderColor: ACCENT_SOFT, background: "rgba(255,255,255,0.96)" }}
    >
      <p className="font-bold text-luupa-text">{label}</p>
      {payload.map((p) => {
        if (p.dataKey === "count") {
          const v = Number(p.value);
          return (
            <p key="c" className="text-luupa-text/90">
              Responses: {v} ({formatPct(v, totalResponses)} of all time)
            </p>
          );
        }
        if (p.dataKey === "ma7") {
          return (
            <p key="m" className="text-luupa-text/80">
              7-day rolling avg: {Number(p.value).toFixed(2)} / day (UTC calendar window)
            </p>
          );
        }
        return null;
      })}
    </div>
  );
}

function sortWaitlistRows(rows: { key: string; label: string; count: number }[]) {
  return [...rows].sort((a, b) => Number(a.key) - Number(b.key));
}

function KpiCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="glass-panel rounded-pebble-lg border border-luupa-text/10 p-4 shadow-glass">
      <p className="text-xs font-bold uppercase tracking-wide text-luupa-text/55">{label}</p>
      <p className="mt-1 text-xl font-extrabold text-luupa-text">{value}</p>
      {hint ? <p className="mt-1 text-xs font-medium text-luupa-text/65">{hint}</p> : null}
    </div>
  );
}

export function AdminCharts({ stats }: AdminChartsProps) {
  const waitlistSorted = sortWaitlistRows(stats.waitlistLikelyCounts);
  const n = stats.totalResponses;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-luupa-accent">Luupa</p>
          <Link
            href="/admin"
            className="mt-1 inline-block text-xs font-extrabold text-luupa-accent underline-offset-2 hover:underline"
          >
            ← Admin home
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-luupa-text sm:text-3xl">Survey responses</h1>
          <p className="mt-1 text-sm font-semibold text-luupa-text/75">
            {n} response{n === 1 ? "" : "s"} loaded
            {n > 0 ? ` · ${stats.responsesLast7Days} in the last 7 days (UTC, ending on latest response)` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-start sm:justify-end">
          <a
            href="/api/admin/report?format=json"
            className="focus-ring-accent rounded-pebble-lg border-2 border-luupa-accent/40 bg-luupa-accent/10 px-4 py-2.5 text-sm font-extrabold text-luupa-accent transition hover:bg-luupa-accent/20"
            title="Aggregates and percentages (machine-readable) for AI analysis"
          >
            Download JSON report
          </a>
          <a
            href="/api/admin/report?format=md"
            className="focus-ring-accent rounded-pebble-lg border-2 border-luupa-text/25 bg-white/50 px-4 py-2.5 text-sm font-extrabold text-luupa-text transition hover:bg-white/80"
            title="Aggregates and percentages (Markdown) for AI analysis"
          >
            Download Markdown
          </a>
          <AdminSignOutButton />
        </div>
      </header>

      {n === 0 ? (
        <div className="glass-panel rounded-pebble-lg p-10 text-center">
          <p className="text-sm font-semibold text-luupa-text/80">
            No responses yet. Complete the survey once to see charts here.
          </p>
          <p className="mt-4 text-sm font-medium text-luupa-text/65">
            You can still download an empty aggregate report for structure checks.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <a
              href="/api/admin/report?format=json"
              className="focus-ring-accent rounded-pebble-lg border-2 border-luupa-accent/40 bg-luupa-accent/10 px-4 py-2.5 text-sm font-extrabold text-luupa-accent transition hover:bg-luupa-accent/20"
            >
              Download JSON report
            </a>
            <a
              href="/api/admin/report?format=md"
              className="focus-ring-accent rounded-pebble-lg border-2 border-luupa-text/25 bg-white/50 px-4 py-2.5 text-sm font-extrabold text-luupa-text transition hover:bg-white/80"
            >
              Download Markdown
            </a>
          </div>
        </div>
      ) : (
        <>
          <section className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label="High waitlist intent (4–5)"
              value={
                stats.highIntentPercent !== null
                  ? `${stats.highIntentPercent.toFixed(1)}%`
                  : "—"
              }
              hint={`${stats.highIntentCount} of ${n} responses`}
            />
            <KpiCard
              label="Median price (EGP)"
              value="Steal / cheap / pause"
              hint={`Steal ${formatEgp(stats.priceStealMedian)} · Too cheap ${formatEgp(stats.priceTooCheapMedian)} · Think twice ${formatEgp(stats.priceThinkTwiceMedian)} (${stats.priceStealParsedCount} / ${stats.priceTooCheapParsedCount} / ${stats.priceThinkTwiceParsedCount} parsed)`}
            />
            <KpiCard
              label="Avg scales (1–5)"
              value={
                stats.avgBagDig !== null && stats.avgClipOutside !== null
                  ? `${stats.avgBagDig.toFixed(2)} / ${stats.avgClipOutside.toFixed(2)}`
                  : "—"
              }
              hint="Bag dig · Clip outside"
            />
            <KpiCard
              label="Top Luupa logic"
              value={stats.topLuupaLogicLabel ?? "—"}
              hint={
                stats.topLuupaLogicPercent !== null
                  ? `${stats.topLuupaLogicPercent.toFixed(1)}% of all · Pre-filled SKU ${stats.readyPreFilledPercent !== null ? `${stats.readyPreFilledPercent.toFixed(1)}%` : "—"}`
                  : undefined
              }
            />
            <KpiCard
              label="Initial thoughts (non-empty)"
              value={
                stats.initialThoughtsNonEmptyPercent !== null
                  ? `${stats.initialThoughtsNonEmptyPercent.toFixed(1)}%`
                  : "—"
              }
              hint={
                stats.initialThoughtsAvgLength !== null
                  ? `Avg length ${Math.round(stats.initialThoughtsAvgLength)} chars · ${stats.initialThoughtsNonEmptyCount} responses`
                  : `${stats.initialThoughtsNonEmptyCount} responses`
              }
            />
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <SectionHeading>Volume &amp; audience</SectionHeading>

            <ChartCard
              title="Responses per day"
              subtitle="Daily count (UTC) and 7-day rolling average per day"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.responsesPerDay} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} />
                  <XAxis dataKey="date" tick={{ fill: TEXT, fontSize: 11 }} angle={-35} textAnchor="end" height={56} />
                  <YAxis allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} width={36} />
                  <Tooltip
                    content={
                      <DailyResponsesTooltip totalResponses={n} />
                    }
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="count"
                    name="Responses"
                    stroke={ACCENT}
                    strokeWidth={3}
                    dot={{ fill: ACCENT, r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="ma7"
                    name="7-day avg / day"
                    stroke={MA7_STROKE}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Age range" subtitle={`Distribution (${n} total)`}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.ageRangeCounts}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={96}
                    paddingAngle={2}
                  >
                    {stats.ageRangeCounts.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieCountTooltip denominator={n} />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="City" subtitle="Cairo, Alexandria, or other">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.cityCounts}
                  layout="vertical"
                  margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={140}
                    tick={{ fill: TEXT, fontSize: 10 }}
                    interval={0}
                  />
                  <Tooltip content={<CountTooltip denominator={n} />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Source" subtitle="Submit payload source field (UTM / campaign)">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.sourceCounts}
                  layout="vertical"
                  margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={120} tick={{ fill: TEXT, fontSize: 10 }} interval={0} />
                  <Tooltip content={<CountTooltip denominator={n} />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <SectionHeading>Habits &amp; behavior</SectionHeading>

            <ChartCard title="Monthly lip spend" subtitle="Self-reported bands (EGP)">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={stats.lipSpendMonthlyCounts}
                  layout="vertical"
                  margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={140} tick={{ fill: TEXT, fontSize: 10 }} interval={0} />
                  <Tooltip content={<CountTooltip denominator={n} />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Waitlist likelihood" subtitle="1 = browsing, 5 = take my money">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waitlistSorted} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} />
                  <XAxis dataKey="label" tick={{ fill: TEXT, fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} width={36} />
                  <Tooltip content={<CountTooltip denominator={n} />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Reapply vibe" subtitle="How often reaching for lip product">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.reapplyVibeCounts} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={160} tick={{ fill: TEXT, fontSize: 9 }} interval={0} />
                  <Tooltip
                    content={<CountTooltip denominator={n} />}
                    wrapperStyle={{ maxWidth: 320 }}
                  />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Lip language" subtitle="What is in the bag">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.lipLanguageCounts} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={160} tick={{ fill: TEXT, fontSize: 9 }} interval={0} />
                  <Tooltip
                    content={<CountTooltip denominator={n} />}
                    wrapperStyle={{ maxWidth: 320 }}
                  />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Finger hygiene in public" subtitle="Applying balm with a finger">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.fingerHygieneCounts} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={160} tick={{ fill: TEXT, fontSize: 9 }} interval={0} />
                  <Tooltip
                    content={<CountTooltip denominator={n} />}
                    wrapperStyle={{ maxWidth: 320 }}
                  />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Bag dig scale" subtitle="1 = organized, 5 = black hole">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.bagDigScaleDistribution} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} />
                  <XAxis dataKey="value" tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} width={36} />
                  <Tooltip content={<CountTooltip denominator={n} labelKey="value" />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Clip outside scale" subtitle="1–5 game changer">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.clipOutsideScaleDistribution} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} />
                  <XAxis dataKey="value" tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} width={36} />
                  <Tooltip content={<CountTooltip denominator={n} labelKey="value" />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <SectionHeading>Product validation</SectionHeading>

            <ChartCard title="Luupa logic appeal" subtitle="Which angle resonates most">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.luupaLogicAppealCounts} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={168} tick={{ fill: TEXT, fontSize: 9 }} interval={0} />
                  <Tooltip
                    content={<CountTooltip denominator={n} />}
                    wrapperStyle={{ maxWidth: 320 }}
                  />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Ready vs DIY" subtitle="Pre-filled, empty, or bundle">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.readyVsDiyCounts} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={168} tick={{ fill: TEXT, fontSize: 9 }} interval={0} />
                  <Tooltip
                    content={<CountTooltip denominator={n} />}
                    wrapperStyle={{ maxWidth: 320 }}
                  />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Empty charm only" subtitle="Would you buy accessory without balm">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.emptyCharmBuyCounts} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} />
                  <XAxis dataKey="label" tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} width={36} />
                  <Tooltip content={<CountTooltip denominator={n} />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="First drop vibe" subtitle="Aesthetic direction">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.firstDropVibeCounts} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={168} tick={{ fill: TEXT, fontSize: 9 }} interval={0} />
                  <Tooltip
                    content={<CountTooltip denominator={n} />}
                    wrapperStyle={{ maxWidth: 320 }}
                  />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Biggest concern" subtitle="Objections to address">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.biggestConcernCounts} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} />
                  <YAxis type="category" dataKey="label" width={168} tick={{ fill: TEXT, fontSize: 9 }} interval={0} />
                  <Tooltip
                    content={<CountTooltip denominator={n} />}
                    wrapperStyle={{ maxWidth: 320 }}
                  />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <SectionHeading>Pricing &amp; willingness</SectionHeading>

            <ChartCard
              title="Price: steal"
              subtitle={`EGP · ${stats.priceStealParsedCount} parsed · median ${formatEgp(stats.priceStealMedian)}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.priceStealBuckets} margin={{ top: 8, right: 8, left: 0, bottom: 36 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} />
                  <XAxis dataKey="label" tick={{ fill: TEXT, fontSize: 10 }} angle={-30} textAnchor="end" height={52} />
                  <YAxis allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} width={36} />
                  <Tooltip content={<PriceBucketTooltip parsedCount={stats.priceStealParsedCount} />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Price: too cheap"
              subtitle={`EGP · ${stats.priceTooCheapParsedCount} parsed · median ${formatEgp(stats.priceTooCheapMedian)}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.priceTooCheapBuckets} margin={{ top: 8, right: 8, left: 0, bottom: 36 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} />
                  <XAxis dataKey="label" tick={{ fill: TEXT, fontSize: 10 }} angle={-30} textAnchor="end" height={52} />
                  <YAxis allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} width={36} />
                  <Tooltip content={<PriceBucketTooltip parsedCount={stats.priceTooCheapParsedCount} />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Price: think twice"
              subtitle={`EGP · ${stats.priceThinkTwiceParsedCount} parsed · median ${formatEgp(stats.priceThinkTwiceMedian)}`}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.priceThinkTwiceBuckets} margin={{ top: 8, right: 8, left: 0, bottom: 36 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={ACCENT_SOFT} />
                  <XAxis dataKey="label" tick={{ fill: TEXT, fontSize: 10 }} angle={-30} textAnchor="end" height={52} />
                  <YAxis allowDecimals={false} tick={{ fill: TEXT, fontSize: 12 }} width={36} />
                  <Tooltip content={<PriceBucketTooltip parsedCount={stats.priceThinkTwiceParsedCount} />} />
                  <Bar dataKey="count" name="Responses" fill={ACCENT} radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}
