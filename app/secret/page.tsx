import type { Metadata } from "next";

import { SecretSocietyExperience } from "@/components/secret/SecretSocietyExperience";

export const metadata: Metadata = {
  title: "Secret Luupa society",
  description:
    "You found the secret. Show us where, and join the inner circle of Luupa reviewers.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Secret Luupa society",
    description:
      "You found the secret. Show us where, and join the inner circle of Luupa reviewers.",
    images: [
      {
        url: "/luupa-logo.png",
        width: 550,
        height: 153,
        alt: "Luupa",
      },
    ],
  },
};

export default function SecretPage() {
  return <SecretSocietyExperience />;
}
