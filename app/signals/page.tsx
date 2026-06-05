import type { Metadata } from "next";
import { SignalsView } from "@/components/SignalsView";

export const metadata: Metadata = {
  title: "Signals",
  description: "Review the selected day's active signal tasks and the remaining signal capacity."
};

export default function SignalsPage() {
  return <><div className="page-heading"><h1>Signals</h1><p>Review active signal tasks and restore capacity by completing or changing work to noise.</p></div><SignalsView /></>;
}