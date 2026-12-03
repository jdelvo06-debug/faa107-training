import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import styles from "@/components/modern-flight-school.module.css";
import { EDUCATIONAL_DISCLAIMER, SITE_OPERATOR, SUPPORT_EMAIL } from "@/lib/site-policy";

export const metadata: Metadata = {
  title: "About the FAA Part 107 Training Platform",
  description: "Learn about this free, self-guided FAA Part 107 remote pilot certification study platform.",
};

export default function AboutPage() {
  return (
    <div className={`${styles.coursePage} grid gap-6`}>
      <div>
        <h1 className="text-4xl font-bold tracking-normal">About this course</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          A neutral FAA Part 107 study platform designed for self-guided learners and classroom instructors.
        </p>
      </div>
      <Card className="border-white/10 bg-aviation-panel">
        <CardContent className="grid gap-5 p-6 text-slate-200">
          <p>
            A web-first training platform for remote pilot certification: slide lessons, knowledge checks,
            flashcards, progress tracking, and timed exam practice — all 13 modules, all mobile-responsive.
          </p>
          <p>
            Content is written from FAA source material and structured around the knowledge areas remote
            pilots need for safe, compliant Part 107 operations.
          </p>
          <p>
            Free to use, with no account required. Anonymous study progress stays in your browser.
            Optional accounts use Supabase for authentication and cloud progress sync, with email/password
            or Google sign-in. Signed-in progress also has a local browser cache; unfinished exams stay on this device.
          </p>
          <p>{EDUCATIONAL_DISCLAIMER}</p>
          <p>Operated personally by {SITE_OPERATOR}, primarily for U.S. learners. Contact: <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
        </CardContent>
      </Card>
    </div>
  );
}
