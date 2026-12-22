import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  title: "LoopBack Point — Reusable Packaging Returns",
  description:
    "Neighborhood return stations for reusable food and grocery packaging. Drop off on your usual route with no account required.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${dmSans.variable} ${ibmPlexMono.variable}`}>
      <body className="min-h-screen flex flex-col">
        <AppHeader />
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-14">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
