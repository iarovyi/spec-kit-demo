import type { Metadata } from "next";
import { ImpedimentList } from "@/components/ImpedimentList";

export const metadata: Metadata = {
  title: "Impediments",
  description: "Maintain blockers and friction points that may affect progress."
};

export default function ImpedimentsPage() {
  return <><div className="page-heading"><h1>Impediments</h1><p>Track blockers and friction points that may affect progress.</p></div><ImpedimentList /></>;
}