"use client";

import { PartyPopper } from "lucide-react";
import { useState } from "react";
import { InstagramQrCard } from "./InstagramQrCard";
import { LuupaWordmark } from "./LuupaWordmark";
import { PebbleButton } from "./PebbleButton";
import { WaitlistFormCard } from "./waitlist/WaitlistFormCard";

type SuccessScreenProps = {
  onRestart: () => void;
};

export function SuccessScreen({ onRestart }: SuccessScreenProps) {
  const [waitlistDone, setWaitlistDone] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col items-center bg-luupa-bg px-6 pb-12 pt-16">
      <LuupaWordmark variant="compact" decorative className="mb-6" />
      <div className="glass-panel mb-8 flex max-w-md flex-col items-center rounded-pebble-xl px-8 py-10 text-center shadow-pebble">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-luupa-accent text-white shadow-pebble">
          <PartyPopper className="h-8 w-8" aria-hidden />
        </div>
        <h2 className="text-balance text-3xl font-extrabold tracking-tight text-luupa-text">
          You&apos;re in!
        </h2>
        <p className="mt-3 text-pretty text-sm font-semibold leading-relaxed text-luupa-text/80">
          Thanks for filling out the survey. Drop your details to join the waitlist, then follow
          <span className="whitespace-nowrap"> @luupa.eg</span> on Instagram to stay close.
        </p>
      </div>

      <div className="w-full max-w-md">
        <WaitlistFormCard
          onSubmitted={() => setWaitlistDone(true)}
          title="One more step: join the waitlist"
          description="Add your details below, then we will unlock the Instagram follow step."
        />
      </div>

      {waitlistDone ? (
        <InstagramQrCard
          className="mt-8"
          caption="You are in. Follow us on Instagram to stay close for waitlist updates and drops."
        />
      ) : null}

      <PebbleButton variant="secondary" onClick={onRestart} className="mt-10 w-full max-w-sm">
        Start over
      </PebbleButton>
    </div>
  );
}
