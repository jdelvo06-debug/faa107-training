import Link from "next/link";
import { EDUCATIONAL_DISCLAIMER, SITE_OPERATOR, SUPPORT_EMAIL } from "@/lib/site-policy";
import styles from "./modern-flight-school.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.siteFooter}>
      <nav aria-label="Legal and support">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <a href={`mailto:${SUPPORT_EMAIL}`}>Contact support</a>
      </nav>
      <p>{EDUCATIONAL_DISCLAIMER}</p>
      <p>Operated by {SITE_OPERATOR}. Free study resources primarily for U.S. learners.</p>
    </footer>
  );
}
