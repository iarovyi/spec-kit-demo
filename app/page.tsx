import type { Metadata } from "next";
import { TodayView } from "@/components/TodayView";

export const metadata: Metadata = {
  title: "Today",
  description: "Plan today's work, choose up to three signal tasks, and keep noise visible without competing for focus."
};

export default function TodayPage() {
  return <><div className="page-heading"><h1>Today</h1><p>Plan the selected day, protect up to three signals, and keep noise visible.</p></div><TodayView /></>;
}