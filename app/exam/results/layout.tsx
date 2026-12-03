import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Practice Exam Results | FAA Part 107 Training",
  robots: { index: false },
};

export default function ExamResultsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
