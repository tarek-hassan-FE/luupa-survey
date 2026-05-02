"use client";

import { LuupaWordmark } from "@/components/LuupaWordmark";
import { WaitlistFormCard } from "./WaitlistFormCard";

export function WaitlistExperience() {
  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-luupa-bg">
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col items-center px-5 pb-16 pt-10 sm:px-6">
        <LuupaWordmark variant="compact" decorative className="mb-6" />
        <WaitlistFormCard />
      </div>
    </div>
  );
}
