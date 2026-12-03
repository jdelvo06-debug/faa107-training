import type { Metadata } from "next";
import Link from "next/link";
import { PasswordRecoveryForm } from "@/components/password-recovery-form";
import { createClient } from "@/lib/supabase/server";
import { RECOVERY_SESSION_ERROR } from "@/lib/auth-recovery";
import styles from "@/components/modern-flight-school.module.css";

export const metadata: Metadata = { title: "Set a new password | FAA Part 107 Training" };
export const dynamic = "force-dynamic";

export default async function ResetPasswordPage() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (!error && data.user) {
      return <PasswordRecoveryForm mode="reset" userId={data.user.id} email={data.user.email} />;
    }
  } catch {
    // Fail closed without exposing provider errors or accepting cookie claims as identity.
  }
  return (
    <div className={styles.authPage}>
      <section className={styles.authCard} aria-labelledby="reset-error-title">
        <h1 id="reset-error-title">Request a new reset link</h1>
        <p>{RECOVERY_SESSION_ERROR}</p>
        <Link href="/auth/forgot-password" className={styles.authContinueLink}>Request a new reset link</Link>
        <Link href="/login" className={styles.authContinueLink}>Return to login</Link>
      </section>
    </div>
  );
}
