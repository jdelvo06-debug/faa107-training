import Link from "next/link";
import styles from "@/components/modern-flight-school.module.css";

export default function AuthCodeErrorPage() {
  return (
    <div className={styles.authPage}>
      <section className={styles.authCard} aria-labelledby="auth-error-title">
        <p className={styles.eyebrow}>Authentication</p>
        <h1 id="auth-error-title">We could not complete sign in.</h1>
        <p>The link may have expired, already been used, or opened in a different browser. Request a new link and open it in the same browser and device where you requested it. If your connection failed, reconnect and try again.</p>
        <Link href="/login" className={styles.authPrimaryAction}>Return to login</Link>
        <Link href="/auth/forgot-password" className={styles.authContinueLink}>Request a new password reset link</Link>
      </section>
    </div>
  );
}
