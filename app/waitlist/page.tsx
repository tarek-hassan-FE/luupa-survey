import type { Metadata } from "next";

import { WaitlistExperience } from "@/components/waitlist/WaitlistExperience";

export const metadata: Metadata = {
  title: "Luupa waitlist",
  description: "Join the Luupa waitlist and get first access to upcoming drops.",
};

export default function WaitlistPage() {
  return <WaitlistExperience />;
}
