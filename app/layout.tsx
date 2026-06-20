import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AutoScan — Vehicle Intelligence Platform",
    template: "%s · AutoScan",
  },
  description:
    "Autonomous rover-driven vehicle intelligence: identification, specs, damage, modifications, and fleet analytics at scale.",
  applicationName: "AutoScan",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
