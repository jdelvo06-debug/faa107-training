import Link from "next/link";
import styles from "./modern-flight-school.module.css";

export function AuthPolicyLinks() {
  return (
    <p className={styles.policyLinks}>
      By continuing, you agree to the <Link href="/terms">Terms</Link>.
      Read the <Link href="/privacy">Privacy Policy</Link> for how account information and study progress are handled.
    </p>
  );
}
