import type { Metadata } from "next";

import { AdminHub } from "@/components/admin/AdminHub";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminPassword, getAdminSessionSecret, isAdminSessionValid } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Luupa",
  description: "Luupa admin dashboard hub",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const configured = Boolean(getAdminPassword() && getAdminSessionSecret());
  const authed = isAdminSessionValid();

  if (!authed) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
        <AdminLoginForm configured={configured} />
      </div>
    );
  }

  return <AdminHub />;
}
