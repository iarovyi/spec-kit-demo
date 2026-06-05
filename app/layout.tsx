import type { Metadata } from "next";
import "./globals.css";
import { PlannerShell } from "@/components/PlannerShell";

export const metadata: Metadata = {
  title: {
    default: "Signal Noise Planner",
    template: "%s | Signal Noise Planner"
  },
  description: "Plan daily signal work, keep noise visible, and track goals plus impediments on one device."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PlannerShell>{children}</PlannerShell>
      </body>
    </html>
  );
}