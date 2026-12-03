"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { RECOVERY_CONFIRMATION, requestPasswordRecovery } from "@/lib/auth-recovery";
import { updatePassword } from "@/app/auth/reset-password/actions";
import styles from "./modern-flight-school.module.css";

type RecoveryProps = { mode: "request" } | { mode: "reset"; userId: string; email?: string };

export function PasswordRecoveryForm(props: RecoveryProps) {
  const [supabase] = useState(createClient);
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [complete, setComplete] = useState(false);
  const isReset = props.mode === "reset";

  useEffect(() => setReady(true), []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !ready || pending || complete) return;
    const fields = new FormData(event.currentTarget);
    setError(null);
    setPending(true);
    try {
      if (props.mode === "reset") {
        const password = fields.get("password");
        const confirmation = fields.get("confirmation");
        if (typeof password !== "string" || typeof confirmation !== "string") throw new Error("Enter and confirm your new password.");
        const result = await updatePassword(props.userId, password, confirmation);
        if (result.error) throw new Error(result.error);
      } else {
        const email = fields.get("email");
        if (typeof email !== "string") throw new Error("Enter your account email address.");
        await requestPasswordRecovery(supabase.auth, email, window.location.origin);
      }
      setComplete(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.authPage}>
      <section className={styles.authCard} aria-labelledby="recovery-title">
        <p className={styles.eyebrow}>Account recovery</p>
        <h1 id="recovery-title">{isReset ? "Set a new password" : "Forgot your password?"}</h1>
        <p className={styles.authIntro}>
          {props.mode === "reset"
            ? `Update the password for ${props.email ?? "your verified account"}.`
            : "Enter your account email to request a reset link. Keep this browser available to open the email link."}
        </p>
        {!supabase ? (
          <p role="status">Account access is unavailable on this instance.</p>
        ) : !complete ? (
          <form method="post" className={styles.authForm} onSubmit={submit}>
            {isReset ? (
              <>
                <label htmlFor="new-password">New password</label>
                <input id="new-password" name="password" type="password" autoComplete="new-password" minLength={6} required disabled={pending} />
                <label htmlFor="confirm-new-password">Confirm new password</label>
                <input id="confirm-new-password" name="confirmation" type="password" autoComplete="new-password" minLength={6} required disabled={pending} />
              </>
            ) : (
              <>
                <label htmlFor="recovery-email">Email address</label>
                <input id="recovery-email" name="email" type="email" autoComplete="email" required disabled={pending} />
              </>
            )}
            {error ? <p role="alert" className={styles.authError}>{error}</p> : null}
            <button type="submit" className={styles.authPrimaryAction} disabled={!ready || pending}>
              {pending ? "Working…" : isReset ? "Update password" : "Send reset link"}
            </button>
          </form>
        ) : null}
        <div role="status" aria-live="polite">
          {complete ? <p className={styles.authSuccess}>{isReset ? "Your password has been updated." : RECOVERY_CONFIRMATION}</p> : null}
        </div>
        {isReset ? (
          <Link href={complete ? "/dashboard" : "/auth/forgot-password"} className={styles.authContinueLink}>
            {complete ? "Continue training" : "Request a new reset link"}
          </Link>
        ) : null}
        <Link href="/login" className={styles.authContinueLink}>Return to login</Link>
      </section>
    </div>
  );
}
