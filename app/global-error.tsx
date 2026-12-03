"use client";

import "./globals.css";
import { StudyErrorRecovery } from "@/components/study-error-recovery";

export default function StudyAppError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 p-6 text-slate-50">
        <main>
          <StudyErrorRecovery reset={reset} />
        </main>
      </body>
    </html>
  );
}
