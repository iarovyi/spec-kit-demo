import type { Metadata } from "next";
import { GoalList } from "@/components/GoalList";

export const metadata: Metadata = {
  title: "Goals",
  description: "Maintain desired outcomes that guide daily signal choices."
};

export default function GoalsPage() {
  return <><div className="page-heading"><h1>Goals</h1><p>Maintain outcomes that guide daily signal choices.</p></div><GoalList /></>;
}