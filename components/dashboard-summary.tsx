"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CircleAlert, Clock3, Cloud, Layers3, RotateCcw, Target } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { courseModuleMetadata as modules } from "@/lib/course-metadata";
import { getFlashcardTotals, getOverallProgress, getResumeTarget, getTopicModuleHref, getWeakAreas } from "@/lib/progress-selectors";
import { useProgress } from "@/lib/progress-storage";
import { PROGRESS_RESET_STORAGE_ERROR } from "@/lib/progress-sync";
import { ACCOUNT_DELETION_URL } from "@/lib/site-policy";
import styles from "./modern-flight-school.module.css";

export function DashboardSummary() {
  const { user, loading, progressSync, resetProgress } = useAuth();
  const [resetting, setResetting] = useState(false);
  const [resetFailure, setResetFailure] = useState<{ message: string; confirmed: boolean } | null>(null);
  const resetError = resetFailure?.confirmed && progressSync.status === "synced" ? null : resetFailure?.message;
  const progress = useProgress();
  const overall = getOverallProgress(progress);
  const target = getResumeTarget(progress);
  const weakAreas = getWeakAreas(progress);
  const flashcardTotals = getFlashcardTotals(progress);
  const completedModules = modules.filter((courseModule) => progress.modules[courseModule.id]?.completed).length;
  const latestExam = progress.examAttempts[0];

  async function handleResetProgress() {
    if (loading || resetting) return;
    const confirmation = user
      ? "Reset progress? This removes saved progress from this account across devices and clears your unfinished exam. This cannot be undone."
      : "Reset progress? This removes saved progress and your unfinished exam from this browser only. This cannot be undone.";
    if (!window.confirm(confirmation)) return;

    setResetFailure(null);
    setResetting(true);
    try {
      await resetProgress();
    } catch (error) {
      const confirmed = error instanceof Error && error.name === PROGRESS_RESET_STORAGE_ERROR;
      const unconfirmedMessage = user
        ? "The account reset could not be confirmed. Please try again."
        : "Reset failed. Your progress was not changed. Please try again.";
      setResetFailure({ confirmed, message: confirmed ? error.message : unconfirmedMessage });
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className={styles.dashboardMain}>
      <section className={styles.dashboardIntro}>
        <div>
          <p className={styles.eyebrow}>Your learning dashboard</p>
          <h1>Welcome back, pilot.</h1>
          <p>Pick up where you left off, then use weak-area guidance to decide what deserves attention next.</p>
        </div>
        <div className={styles.progressSeal} aria-label={`Overall course progress: ${overall}%`}>
          <strong>{overall}%</strong><span>course progress</span>
        </div>
      </section>

      {!loading && !user ? (
        <aside className={styles.dashboardSyncPrompt} aria-label="Account sync information">
          <Cloud aria-hidden="true" />
          <p><strong>Train on more than one device?</strong> <Link href="/login">Log in to sync your progress across devices</Link>. Learning progress still works locally without an account.</p>
        </aside>
      ) : null}

      <section className={styles.resumeBand}>
        <div>
          <p className={styles.resumeLabel}>Next best action</p>
          <h2>{target.label}</h2>
          <p>Continue your current learning path before switching to another study mode.</p>
        </div>
        <Link href={target.href} className={styles.resumeAction}>Continue learning <ArrowRight aria-hidden="true" /></Link>
      </section>

      <section className={styles.dashboardFacts} aria-label="Progress summary">
        <div><Layers3 aria-hidden="true" /><span>Modules complete</span><strong>{completedModules}/{modules.length}</strong></div>
        <div><BookOpen aria-hidden="true" /><span>Flashcards reviewed</span><strong>{flashcardTotals.reviewed}/{flashcardTotals.total}</strong></div>
        <div><Target aria-hidden="true" /><span>Latest assessment</span><strong>{latestExam ? `${latestExam.score}/${latestExam.total}` : "Not taken"}</strong></div>
      </section>

      <div className={styles.dashboardGrid}>
        <section className={styles.guidancePanel} aria-labelledby="weak-area-title">
          <div className={styles.sectionHeading}>
            <div><CircleAlert aria-hidden="true" /><h2 id="weak-area-title">What to review next</h2></div>
            <Link href="/exam">Take an assessment</Link>
          </div>
          {weakAreas.length ? (
            <div className={styles.guidanceList}>
              {weakAreas.map((area) => (
                <Link key={area.topic} href={getTopicModuleHref(area.topic)}>
                  <span>{area.topic}</span><strong>{area.percent}%</strong><ArrowRight aria-hidden="true" />
                </Link>
              ))}
            </div>
          ) : (
            <div className={styles.emptyGuidance}>
              <Target aria-hidden="true" />
              <div><h3>Build your first recommendation</h3><p>Complete a quiz or exam to reveal the topics that deserve another pass.</p></div>
            </div>
          )}
        </section>

        <section className={styles.activityPanel} aria-labelledby="activity-title">
          <div className={styles.sectionHeading}>
            <div><Clock3 aria-hidden="true" /><h2 id="activity-title">Recent activity</h2></div>
          </div>
          {progress.recentActivity.length ? (
            <div className={styles.activityList}>
              {progress.recentActivity.slice(0, 4).map((activity) => (
                <Link key={activity.id} href={activity.href}>{activity.label}<ArrowRight aria-hidden="true" /></Link>
              ))}
            </div>
          ) : (
            <p className={styles.emptyActivity}>Open a lesson, quiz, or flashcard deck to begin your activity trail.</p>
          )}
          <button type="button" className={styles.resetButton} onClick={handleResetProgress} disabled={loading || resetting}>
            <RotateCcw aria-hidden="true" /> {loading ? "Checking account…" : resetting ? "Resetting progress…" : "Reset progress"}
          </button>
          <p className={styles.resetStatus} role="status" aria-live="polite">{resetError}</p>
          {!loading && user ? (
            <div className={styles.accountDeletion}>
              <p>Resetting progress does not delete your account.</p>
              <a href={ACCOUNT_DELETION_URL}>Request account deletion</a>
              <p>Email us from your account email address. We will verify the request before deleting your account and cloud progress. Opening an email does not submit a request.</p>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
