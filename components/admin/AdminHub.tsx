import Link from "next/link";

import { AdminSignOutButton } from "./AdminSignOutButton";

export function AdminHub() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-luupa-accent">Luupa</p>
          <h1 className="text-2xl font-extrabold text-luupa-text sm:text-3xl">Admin</h1>
          <p className="mt-1 text-sm font-semibold text-luupa-text/75">Choose a dashboard</p>
        </div>
        <AdminSignOutButton className="focus-ring-accent self-start rounded-pebble-lg border-2 border-luupa-text/25 bg-white/50 px-5 py-2.5 text-sm font-extrabold text-luupa-text transition hover:bg-white/80 disabled:opacity-60" />
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/survey"
          className="glass-panel group rounded-pebble-xl p-8 shadow-pebble transition hover:ring-2 hover:ring-luupa-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-luupa-accent">Survey</p>
          <h2 className="mt-2 text-xl font-extrabold text-luupa-text group-hover:text-luupa-accent">
            Waitlist survey
          </h2>
          <p className="mt-2 text-sm font-medium text-luupa-text/70">
            Responses, charts, and downloadable aggregate reports.
          </p>
        </Link>

        <Link
          href="/admin/secret-society"
          className="glass-panel group rounded-pebble-xl p-8 shadow-pebble transition hover:ring-2 hover:ring-luupa-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-luupa-accent"
        >
          <p className="text-xs font-bold uppercase tracking-wide text-luupa-accent">Secret society</p>
          <h2 className="mt-2 text-xl font-extrabold text-luupa-text group-hover:text-luupa-accent">
            Sticker reviewer signups
          </h2>
          <p className="mt-2 text-sm font-medium text-luupa-text/70">
            Total submissions from the /secret flow.
          </p>
        </Link>
      </div>
    </div>
  );
}
