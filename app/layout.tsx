import type React from "react";
import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { AppWrapper } from "@/components/app-wrapper";
import { BootReady } from "@/components/boot-ready";
import ErrorMonitor from "@/components/pilegacy/error-monitor";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

export const metadata: Metadata = {
  title: "Made with App Studio",
  description: "Pilegacy",
  generator: "v0.app",
};

export const viewport: Viewport = {
  themeColor: "#2f3a63",
  userScalable: true,
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`bg-background ${beVietnam.variable}`} suppressHydrationWarning>
      <body className="font-sans" suppressHydrationWarning>
        <ErrorMonitor>
          <BootReady />
          <AppWrapper>{children}</AppWrapper>
        </ErrorMonitor>
      </body>
    </html>
  );
}
