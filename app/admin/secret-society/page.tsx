import type { Metadata } from "next";
import Link from "next/link";

import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";
import { loadSecretSocietyStatsForSession } from "@/lib/admin-secret-society";
import { getAdminPassword, getAdminSessionSecret, isAdminSessionValid } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Secret society",
  robots: { index: false, follow: false },
};

export default async function AdminSecretSocietyPage() {
  const configured = Boolean(getAdminPassword() && getAdminSessionSecret());
  const authed = isAdminSessionValid();

  if (!authed) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
        <AdminLoginForm configured={configured} />
      </div>
    );
  }

  const result = await loadSecretSocietyStatsForSession();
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

  const total = result.totalSubmissions;

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-luupa-accent">Luupa</p>
          <h1 className="text-2xl font-extrabold text-luupa-text sm:text-3xl">Secret society</h1>
          <p className="mt-1 text-sm font-semibold text-luupa-text/75">
            Reviewer signups from the /secret sticker flow
          </p>
        </div>
        <AdminSignOutButton />
      </header>

      <div className="glass-panel rounded-pebble-xl p-10 text-center shadow-pebble">
        <p className="text-sm font-bold uppercase tracking-wide text-luupa-text/60">Total submissions</p>
        <p className="mt-3 text-5xl font-extrabold tabular-nums text-luupa-text">{total}</p>
        <p className="mt-2 text-sm font-medium text-luupa-text/70">
          Rows in <code className="rounded bg-luupa-text/10 px-1.5 py-0.5 text-xs">secret_reviewers</code>
        </p>
      </div>

      <p className="mt-8 text-center">
        <Link
          href="/admin"
          className="text-sm font-extrabold text-luupa-accent underline-offset-4 hover:underline"
        >
          Back to admin
        </Link>
      </p>
    </div>
  );
}
