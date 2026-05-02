import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Luupa — Batch 01 Waitlist",
  description: "Join the Luupa Batch 01 waitlist survey.",
  openGraph: {
    title: "Luupa — Batch 01 Waitlist",
    description: "Join the Luupa Batch 01 waitlist survey.",
    images: [
      {
        url: "/luupa-logo.png",
        width: 550,
        height: 153,
        alt: "LUUPA",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Luupa — Batch 01 Waitlist",
    description: "Join the Luupa Batch 01 waitlist survey.",
    images: ["/luupa-logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f5c0e5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className={`${montserrat.className} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
