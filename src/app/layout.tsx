import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { AppShell } from "@/components/app-shell";
import { SwRegister } from "@/components/sw-register";
import { StoreProvider } from "@/lib/store";
import { TimerProvider } from "@/lib/timer";
import "./globals.css";

const figtree = localFont({
  src: "./fonts/figtree-latin.woff2",
  variable: "--font-figtree",
  weight: "300 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "AlgoQuest", template: "%s · AlgoQuest" },
  description: "A 60-day DSA placement sprint you fill in like a night sky: roadmap, XP, streaks, revision and focus timer.",
  applicationName: "AlgoQuest",
  appleWebApp: { capable: true, title: "AlgoQuest", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0a1633",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={figtree.variable}>
      <body>
        <StoreProvider>
          <TimerProvider>
            <AppShell>{children}</AppShell>
          </TimerProvider>
          <SwRegister />
        </StoreProvider>
      </body>
    </html>
  );
}
