"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AdminSignOutButtonProps = {
  className?: string;
};

export function AdminSignOutButton({ className }: AdminSignOutButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void logout()}
      disabled={pending}
      className={
        className ??
        "focus-ring-accent rounded-pebble-lg border-2 border-luupa-text/25 bg-white/50 px-5 py-2.5 text-sm font-extrabold text-luupa-text transition hover:bg-white/80 disabled:opacity-60"
      }
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
