"use client";

import { useProgressStorageIssue } from "@/lib/progress-storage";

export function ProgressStorageNotice() {
  const issue = useProgressStorageIssue();
  return (
    <div role="status" aria-live="polite">
      {issue && (
        <p className="mb-4 rounded-md border border-amber-300/30 bg-amber-950 px-4 py-3 text-sm text-amber-50">
          {issue === "unreadable"
            ? "This browser could not read your saved progress. You can keep studying, but new progress may not be saved."
            : "This browser could not save your progress. You can keep studying. Check your site storage settings or use another browser before you continue an assessment."}
        </p>
      )}
    </div>
  );
}
