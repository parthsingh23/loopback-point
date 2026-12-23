import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LoopBack Point — Reusable Packaging Return Network",
  description:
    "Discover nearby neighborhood return stations for reusable food and grocery packaging. No app download or account required.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
