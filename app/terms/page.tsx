import type { Metadata } from "next";
import Link from "next/link";
import { EDUCATIONAL_DISCLAIMER, SITE_OPERATOR, SUPPORT_EMAIL } from "@/lib/site-policy";
import styles from "@/components/modern-flight-school.module.css";

export const metadata: Metadata = { title: "Terms | FAA Part 107 Training" };

export default function TermsPage() {
  return (
    <article className={styles.legalPage}>
      <h1>Terms of Use</h1>
      <p>Last updated October 18, 2026</p>
      <p>This free study resource is operated by {SITE_OPERATOR}, primarily for U.S. learners. By using it, you agree to these terms. Contact <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with questions.</p>
      <h2>Educational use</h2>
      <p>{EDUCATIONAL_DISCLAIMER}</p>
      <p>Lessons and practice questions support preparation for the FAA remote pilot knowledge test. Practice scores are not an FAA test result, certification, or authorization to fly. Rules and guidance can change. Check current FAA publications, applicable regulations, authorizations, airspace restrictions, notices, and actual conditions before any flight.</p>
      <h2>Accounts and study progress</h2>
      <p>Accounts are optional. Keep your sign-in details secure and use an email address you control. Do not access another person’s account or attempt to bypass the site’s protections. See the <Link href="/privacy">Privacy Policy</Link> for browser storage, cloud sync, and account deletion requests.</p>
      <p>Sync and offline availability depend on your connection, browser, and service availability. Unsynced work can be lost when browser data is cleared. Do not rely on this site as your only record of training.</p>
      <h2>Responsible use</h2>
      <p>Do not disrupt the service, automate abusive requests, misuse account recovery, or introduce malicious content. Access may be restricted to protect the service and its users.</p>
      <h2>Content and availability</h2>
      <p>We aim to provide useful and accurate study material, but errors and interruptions are possible. The resource is provided as available, without a promise of uninterrupted access, complete accuracy, or a particular exam outcome. Please report errors to support. These terms do not exclude rights or responsibilities that applicable law does not permit to be excluded.</p>
      <p>Links to FAA and other websites are provided for reference; those services have their own terms and privacy practices. Attribution and any applicable licenses remain with the relevant material.</p>
      <h2>Changes and contact</h2>
      <p>Features and these terms may be updated. Revisions will appear here with an updated date. For support or account deletion, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.</p>
    </article>
  );
}
