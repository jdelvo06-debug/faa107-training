import type { Metadata } from "next";
import { DashboardSummary } from "@/components/dashboard-summary";

export const metadata: Metadata = {
  title: "Learner Dashboard | FAA Part 107 Training",
  robots: { index: false },
};

export default function DashboardPage() {
  return <DashboardSummary />;
}
