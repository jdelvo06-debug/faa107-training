"use client";

import { StudyErrorRecovery } from "@/components/study-error-recovery";

export default function StudyRouteError({ reset }: { reset: () => void }) {
  return <StudyErrorRecovery reset={reset} />;
}
