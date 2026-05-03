"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { AdminStatsPayload } from "@/lib/admin-stats";
import {
  ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE,
  ADMIN_SURVEY_RESPONSES_MAX_PAGE_SIZE,
  type AdminSurveySubmissionDto,
} from "@/lib/admin-survey-responses-shared";
import {
  ADMIN_WAITLIST_DEFAULT_PAGE_SIZE,
  ADMIN_WAITLIST_MAX_PAGE_SIZE,
  type AdminWaitlistRowDto,
} from "@/lib/admin-waitlist-responses-shared";

import { AdminChartsBody } from "./AdminCharts";
import { AdminSignOutButton } from "./AdminSignOutButton";

type TabId = "charts" | "responses" | "waitlist";

type AdminSurveyTabsProps = {
  stats: AdminStatsPayload;
};

function tabButtonClass(active: boolean): string {
  return `rounded-pebble-lg px-4 py-2 text-sm font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent focus-visible:ring-offset-2 focus-visible:ring-offset-luupa-bg ${
    active
      ? "bg-luupa-accent text-white shadow-pebble"
      : "bg-white/50 text-luupa-text hover:bg-white/80"
  }`;
}

function parseTab(searchParams: URLSearchParams): TabId {
  const t = searchParams.get("tab");
  if (t === "responses") return "responses";
  if (t === "waitlist") return "waitlist";
  return "charts";
}

export function AdminSurveyTabs({ stats }: AdminSurveyTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const n = stats.totalResponses;

  const activeTab = parseTab(searchParams);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const setTab = useCallback(
    (tab: TabId) => {
      if (tab === "charts") {
        router.replace("/admin/survey", { scroll: false });
        return;
      }
      router.replace(`/admin/survey?tab=${tab}&page=1`, { scroll: false });
    },
    [router],
  );

  const setPageForTab = useCallback(
    (tab: "responses" | "waitlist", nextPage: number) => {
      router.replace(`/admin/survey?tab=${tab}&page=${nextPage}`, {
        scroll: false,
      });
    },
    [router],
  );

  const [submissions, setSubmissions] = useState<AdminSurveySubmissionDto[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [waitlistRows, setWaitlistRows] = useState<AdminWaitlistRowDto[]>([]);
  const [waitlistTotal, setWaitlistTotal] = useState(0);
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);

  const pageSizeSurvey = ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE;
  const pageSizeWaitlist = ADMIN_WAITLIST_DEFAULT_PAGE_SIZE;

  const totalPagesSurvey = useMemo(
    () => Math.max(1, Math.ceil(total / pageSizeSurvey)),
    [total, pageSizeSurvey],
  );

  const totalPagesWaitlist = useMemo(
    () => Math.max(1, Math.ceil(waitlistTotal / pageSizeWaitlist)),
    [waitlistTotal, pageSizeWaitlist],
  );

  useEffect(() => {
    if (activeTab !== "responses" || loading || total === 0) return;
    const tp = Math.max(1, Math.ceil(total / pageSizeSurvey));
    if (page > tp) {
      setPageForTab("responses", tp);
    }
  }, [activeTab, loading, total, page, pageSizeSurvey, setPageForTab]);

  useEffect(() => {
    if (activeTab !== "waitlist" || waitlistLoading || waitlistTotal === 0) return;
    const tp = Math.max(1, Math.ceil(waitlistTotal / pageSizeWaitlist));
    if (page > tp) {
      setPageForTab("waitlist", tp);
    }
  }, [activeTab, waitlistLoading, waitlistTotal, page, pageSizeWaitlist, setPageForTab]);

  useEffect(() => {
    if (activeTab !== "responses") return;

    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/admin/survey-responses?page=${page}&pageSize=${pageSizeSurvey}`,
        );
        const text = await res.text();
        let body: unknown = null;
        try {
          body = text ? JSON.parse(text) : null;
        } catch {
          body = null;
        }
        if (!res.ok) {
          const msg =
            body &&
            typeof body === "object" &&
            body !== null &&
            "error" in body &&
            typeof (body as { error?: unknown }).error === "string"
              ? (body as { error: string }).error
              : `Request failed (${res.status})`;
          throw new Error(msg);
        }
        const parsed = body as {
          submissions?: AdminSurveySubmissionDto[];
          total?: number;
        };
        if (cancelled) return;
        setSubmissions(parsed.submissions ?? []);
        setTotal(typeof parsed.total === "number" ? parsed.total : 0);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load responses.");
        setSubmissions([]);
        setTotal(0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeTab, page, pageSizeSurvey]);

  useEffect(() => {
    if (activeTab !== "waitlist") return;

    let cancelled = false;
    (async () => {
      setWaitlistLoading(true);
      setWaitlistError(null);
      try {
        const res = await fetch(
          `/api/admin/waitlist-responses?page=${page}&pageSize=${pageSizeWaitlist}`,
        );
        const text = await res.text();
        let body: unknown = null;
        try {
          body = text ? JSON.parse(text) : null;
        } catch {
          body = null;
        }
        if (!res.ok) {
          const msg =
            body &&
            typeof body === "object" &&
            body !== null &&
            "error" in body &&
            typeof (body as { error?: unknown }).error === "string"
              ? (body as { error: string }).error
              : `Request failed (${res.status})`;
          throw new Error(msg);
        }
        const parsed = body as {
          rows?: AdminWaitlistRowDto[];
          total?: number;
        };
        if (cancelled) return;
        setWaitlistRows(parsed.rows ?? []);
        setWaitlistTotal(typeof parsed.total === "number" ? parsed.total : 0);
      } catch (e) {
        if (cancelled) return;
        setWaitlistError(
          e instanceof Error ? e.message : "Failed to load waitlist responses.",
        );
        setWaitlistRows([]);
        setWaitlistTotal(0);
      } finally {
        if (!cancelled) setWaitlistLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeTab, page, pageSizeWaitlist]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-luupa-accent">Luupa</p>
          <Link
            href="/admin"
            className="mt-1 inline-block text-xs font-extrabold text-luupa-accent underline-offset-2 hover:underline"
          >
            ← Admin home
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-luupa-text sm:text-3xl">
            Survey responses
          </h1>
          <p className="mt-1 text-sm font-semibold text-luupa-text/75">
            {n} response{n === 1 ? "" : "s"} in aggregate dataset
            {n > 0
              ? ` · ${stats.responsesLast7Days} in the last 7 days (UTC, ending on latest response)`
              : ""}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className={tabButtonClass(activeTab === "charts")}
              onClick={() => setTab("charts")}
            >
              Aggregated charts
            </button>
            <button
              type="button"
              className={tabButtonClass(activeTab === "responses")}
              onClick={() => setTab("responses")}
            >
              Individual responses
            </button>
            <button
              type="button"
              className={tabButtonClass(activeTab === "waitlist")}
              onClick={() => setTab("waitlist")}
            >
              Waitlist responses
            </button>
          </div>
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

      {activeTab === "charts" ? (
        <AdminChartsBody stats={stats} />
      ) : activeTab === "responses" ? (
        <div className="space-y-6">
          <p className="text-sm font-medium text-luupa-text/70">
            Newest submissions first. Up to {ADMIN_SURVEY_RESPONSES_MAX_PAGE_SIZE} per page.
          </p>

          {loading ? (
            <div className="glass-panel rounded-pebble-lg p-10 text-center text-sm font-semibold text-luupa-text/80">
              Loading responses…
            </div>
          ) : null}

          {error && !loading ? (
            <div
              className="rounded-pebble-lg border border-red-200 bg-red-50/90 p-4 text-center text-sm font-bold text-red-700"
              role="alert"
            >
              {error}
            </div>
          ) : null}

          {!loading && !error && total === 0 ? (
            <div className="glass-panel rounded-pebble-lg p-10 text-center">
              <p className="text-sm font-semibold text-luupa-text/80">
                No survey responses in the database yet.
              </p>
            </div>
          ) : null}

          {!loading && !error && total > 0 ? (
            <>
              <ul className="space-y-6">
                {submissions.map((sub, idx) => (
                  <li
                    key={sub.id ?? `submission-${idx}-${sub.submittedAt}`}
                    className="glass-panel rounded-pebble-xl p-5 shadow-pebble sm:p-6"
                  >
                    <div className="flex flex-col gap-1 border-b border-luupa-text/10 pb-3 sm:flex-row sm:items-baseline sm:justify-between">
                      <p className="text-sm font-extrabold text-luupa-text">
                        {sub.submittedAt
                          ? new Date(sub.submittedAt).toLocaleString(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "—"}
                      </p>
                      <p className="text-xs font-semibold text-luupa-text/65">
                        {sub.source ? (
                          <>
                            Source: <span className="font-mono">{sub.source}</span>
                          </>
                        ) : (
                          "Source: (empty)"
                        )}
                        {sub.id ? (
                          <>
                            {" "}
                            · ID: <span className="font-mono">{sub.id}</span>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <dl className="mt-4 space-y-4">
                      {sub.qa.map((pair, i) => (
                        <div key={`${sub.id}-${i}`}>
                          <dt className="text-xs font-bold uppercase tracking-wide text-luupa-text/55">
                            {pair.questionTitle}
                          </dt>
                          <dd className="mt-1 text-sm font-semibold leading-relaxed text-luupa-text">
                            {pair.answerDisplay}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                ))}
              </ul>

              <nav
                className="flex flex-col items-center justify-between gap-3 border-t border-luupa-text/10 pt-6 sm:flex-row"
                aria-label="Survey responses pagination"
              >
                <p className="text-sm font-semibold text-luupa-text/75">
                  Page {page} of {totalPagesSurvey} · {total} total
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPageForTab("responses", page - 1)}
                    className="focus-ring-accent rounded-pebble-lg border-2 border-luupa-text/25 bg-white/50 px-4 py-2 text-sm font-extrabold text-luupa-text transition hover:bg-white/80 disabled:pointer-events-none disabled:opacity-45"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPagesSurvey}
                    onClick={() => setPageForTab("responses", page + 1)}
                    className="focus-ring-accent rounded-pebble-lg border-2 border-luupa-text/25 bg-white/50 px-4 py-2 text-sm font-extrabold text-luupa-text transition hover:bg-white/80 disabled:pointer-events-none disabled:opacity-45"
                  >
                    Next
                  </button>
                </div>
              </nav>
            </>
          ) : null}
        </div>
      ) : (
        <div className="space-y-6">
          <p className="text-sm font-medium text-luupa-text/70">
            Waitlist signups from <code className="rounded bg-luupa-text/10 px-1.5 py-0.5 text-xs">waitlist_submissions</code>
            . Newest first. Up to {ADMIN_WAITLIST_MAX_PAGE_SIZE} rows per page.
          </p>

          {waitlistLoading ? (
            <div className="glass-panel rounded-pebble-lg p-10 text-center text-sm font-semibold text-luupa-text/80">
              Loading waitlist…
            </div>
          ) : null}

          {waitlistError && !waitlistLoading ? (
            <div
              className="rounded-pebble-lg border border-red-200 bg-red-50/90 p-4 text-center text-sm font-bold text-red-700"
              role="alert"
            >
              {waitlistError}
            </div>
          ) : null}

          {!waitlistLoading && !waitlistError && waitlistTotal === 0 ? (
            <div className="glass-panel rounded-pebble-lg p-10 text-center">
              <p className="text-sm font-semibold text-luupa-text/80">
                No waitlist submissions yet.
              </p>
            </div>
          ) : null}

          {!waitlistLoading && !waitlistError && waitlistTotal > 0 ? (
            <>
              <div className="glass-panel overflow-x-auto rounded-pebble-xl shadow-pebble">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-luupa-text/15 bg-white/40">
                      <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-luupa-text/60">
                        Submitted
                      </th>
                      <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-luupa-text/60">
                        Name
                      </th>
                      <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-luupa-text/60">
                        Email
                      </th>
                      <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-luupa-text/60">
                        Instagram
                      </th>
                      <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-luupa-text/60">
                        Source
                      </th>
                      <th className="px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-luupa-text/60">
                        ID
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {waitlistRows.map((row, idx) => (
                      <tr
                        key={row.id ?? `waitlist-${idx}-${row.submittedAt}-${row.email}`}
                        className="border-b border-luupa-text/10 last:border-b-0"
                      >
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-luupa-text">
                          {row.submittedAt
                            ? new Date(row.submittedAt).toLocaleString(undefined, {
                                dateStyle: "short",
                                timeStyle: "short",
                              })
                            : "—"}
                        </td>
                        <td className="max-w-[140px] truncate px-4 py-3 font-semibold text-luupa-text" title={row.name}>
                          {row.name || "—"}
                        </td>
                        <td className="max-w-[200px] truncate px-4 py-3 font-semibold text-luupa-text/90" title={row.email}>
                          {row.email ? (
                            <a
                              href={`mailto:${encodeURIComponent(row.email)}`}
                              className="text-luupa-accent underline-offset-2 hover:underline"
                            >
                              {row.email}
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-luupa-text">
                          {row.instagram ? `@${row.instagram}` : "—"}
                        </td>
                        <td className="max-w-[120px] truncate px-4 py-3 font-mono text-xs text-luupa-text/80" title={row.source}>
                          {row.source || "—"}
                        </td>
                        <td className="max-w-[100px] truncate px-4 py-3 font-mono text-xs text-luupa-text/65" title={row.id ?? ""}>
                          {row.id ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <nav
                className="flex flex-col items-center justify-between gap-3 border-t border-luupa-text/10 pt-6 sm:flex-row"
                aria-label="Waitlist pagination"
              >
                <p className="text-sm font-semibold text-luupa-text/75">
                  Page {page} of {totalPagesWaitlist} · {waitlistTotal} total
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPageForTab("waitlist", page - 1)}
                    className="focus-ring-accent rounded-pebble-lg border-2 border-luupa-text/25 bg-white/50 px-4 py-2 text-sm font-extrabold text-luupa-text transition hover:bg-white/80 disabled:pointer-events-none disabled:opacity-45"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPagesWaitlist}
                    onClick={() => setPageForTab("waitlist", page + 1)}
                    className="focus-ring-accent rounded-pebble-lg border-2 border-luupa-text/25 bg-white/50 px-4 py-2 text-sm font-extrabold text-luupa-text transition hover:bg-white/80 disabled:pointer-events-none disabled:opacity-45"
                  >
                    Next
                  </button>
                </div>
              </nav>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
