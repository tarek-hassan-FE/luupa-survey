import type { Metadata } from "next";

import { AdminCharts } from "@/components/admin/AdminCharts";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { loadAdminStatsForSession } from "@/lib/admin-stats";
import { getAdminPassword, getAdminSessionSecret, isAdminSessionValid } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Survey",
  robots: { index: false, follow: false },
};

export default async function AdminSurveyPage() {
  const configured = Boolean(getAdminPassword() && getAdminSessionSecret());
  const authed = isAdminSessionValid();

  if (!authed) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
        <AdminLoginForm configured={configured} />
      </div>
    );
  }

  const result = await loadAdminStatsForSession();
  if (!result.ok) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
        <div className="glass-panel max-w-lg rounded-pebble-lg p-8 text-center">
          <p className="font-semibold text-luupa-text">{result.error}</p>
          <p className="mt-2 text-sm font-medium text-luupa-text/75">
            If this persists, check Supabase env vars and try signing out and back in.
          </p>
        </div>
      </div>
    );
  }

  return <AdminCharts stats={result.stats} />;
}
