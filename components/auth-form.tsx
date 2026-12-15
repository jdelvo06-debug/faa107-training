"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail, PlaneTakeoff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SUPPORT_EMAIL, SUPPORT_URL } from "@/lib/site-policy";
import { FAA107_SIGNUP_ORIGINS, requestSignupIntent } from "@/lib/signup-attribution";
import { AuthPolicyLinks } from "@/components/auth-policy-links";
import styles from "./modern-flight-school.module.css";

type AuthMode = "login" | "signup";
const AUTH_RETRY_MESSAGE = "We could not reach the sign-in service. Check your connection and try again.";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [supabase] = useState(createClient);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const requestInFlight = useRef(false);
  const isSignup = mode === "signup";

  useEffect(() => setReady(true), []);

  async function handleEmailAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !ready || requestInFlight.current || confirmationSent) return;
    const fields = new FormData(event.currentTarget);
    const email = fields.get("email");
    const password = fields.get("password");
    if (typeof email !== "string" || typeof password !== "string") return;
    setError(null);
    setMessage(null);

    if (isSignup && password !== fields.get("confirm-password")) {
      setError("Passwords do not match.");
      return;
    }

    requestInFlight.current = true;
    setSubmitting(true);
    try {
      if (isSignup) {
        const origin = window.location.origin;
        const intent = FAA107_SIGNUP_ORIGINS.has(origin) ? await requestSignupIntent("email", email) : null;
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${origin}/auth/callback`,
            data: intent ? { faa107_signup_intent: intent } : undefined,
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }
        if (data.session) {
          router.push("/dashboard");
          router.refresh();
          return;
        }
        setMessage("Open the confirmation link in the same browser and device where you signed up. After confirming, you can log in with the password you just created.");
        setConfirmationSent(true);
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        setError(signInError.message);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(AUTH_RETRY_MESSAGE);
    } finally {
      requestInFlight.current = false;
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    if (!supabase || !ready || requestInFlight.current || confirmationSent) return;
    requestInFlight.current = true;
    setError(null);
    setSubmitting(true);
    try {
      const origin = window.location.origin;
      const authorizationUrl = FAA107_SIGNUP_ORIGINS.has(origin) ? await requestSignupIntent("google") : null;
      if (authorizationUrl) {
        window.location.assign(authorizationUrl);
        return;
      }
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${origin}/auth/callback` },
      });

      if (oauthError) setError(oauthError.message);
    } catch {
      setError(AUTH_RETRY_MESSAGE);
    } finally {
      requestInFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.authPage}>
      <section className={styles.authCard} aria-labelledby="auth-title">
        <div className={styles.authMark}><PlaneTakeoff aria-hidden="true" /></div>
        <p className={styles.eyebrow}>{isSignup ? "Create your account" : "Pilot sign in"}</p>
        <h1 id="auth-title">{isSignup ? "Keep your training within reach." : "Welcome back to the flight line."}</h1>
        <p className={styles.authIntro}>
          {isSignup
            ? "An account is optional. Sign up to sync study progress across devices. Unfinished exams stay on this device."
            : "Sign in to sync your study progress. Eligible progress from this browser can be added to your account; unfinished exams stay on this device."}
        </p>

        {!supabase ? (
          <p role="status">Account access is unavailable on this instance.</p>
        ) : confirmationSent ? (
          <div className={styles.authStatus} role="status">
            <h2>Check your email</h2>
            <p className={styles.authSuccess}>{message}</p>
            <p>If it has not arrived, check your spam folder or contact <a href={SUPPORT_URL}>{SUPPORT_EMAIL}</a>.</p>
          </div>
        ) : <>
        <form method="post" className={styles.authForm} onSubmit={handleEmailAuth}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            minLength={6}
            required
          />
          {isSignup ? (
            <>
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </>
          ) : null}

          <div className={styles.authStatus} aria-live="polite">
            {error ? <p role="alert" className={styles.authError}>{error}</p> : null}
            {message ? <p className={styles.authSuccess}>{message}</p> : null}
          </div>

          <button className={styles.authPrimaryAction} type="submit" disabled={!ready || submitting}>
            {submitting ? "Working…" : isSignup ? "Create account" : "Log in"}
            {!submitting ? <ArrowRight aria-hidden="true" /> : null}
          </button>
          <AuthPolicyLinks />
        </form>

        {!isSignup ? <Link href="/auth/forgot-password" className={styles.authContinueLink}>Forgot password?</Link> : null}

        <div className={styles.authDivider}><span>or</span></div>
        <button className={styles.authGoogleAction} type="button" onClick={handleGoogleSignIn} disabled={submitting}>
          <Mail aria-hidden="true" /> Continue with Google
        </button>
        <AuthPolicyLinks />
        </>}

        <p className={styles.authSwitch}>
          {isSignup ? "Already have an account?" : "New to Part 107 Proficiency?"}{" "}
          <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Sign up"}</Link>
        </p>
        <Link href="/dashboard" className={styles.authContinueLink}>Continue training without an account</Link>
      </section>
    </div>
  );
}
