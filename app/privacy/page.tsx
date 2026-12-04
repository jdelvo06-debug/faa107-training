import type { Metadata } from "next";
import Link from "next/link";
import { ACCOUNT_DELETION_URL, SITE_OPERATOR, SUPPORT_EMAIL } from "@/lib/site-policy";
import styles from "@/components/modern-flight-school.module.css";

export const metadata: Metadata = { title: "Privacy | FAA Part 107 Training" };

export default function PrivacyPage() {
  return (
    <article className={styles.legalPage}>
      <h1>Privacy Policy</h1>
      <p>Last updated December 4, 2026</p>
      <p>This free FAA Part 107 study website is operated personally by {SITE_OPERATOR}, primarily for U.S. learners. For privacy questions or requests, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. This support address forwards to the operator’s personal inbox.</p>

      <h2>Learning without an account</h2>
      <p>You can study without signing up. Anonymous lesson progress, quiz and exam results, flashcard activity, and recent study activity are saved in your browser’s local storage, rather than in a cloud progress account. Unfinished exams stay in the browser where you started them, in separate drafts for each account and for guest study. Opening the website still sends ordinary web requests to our hosting provider.</p>

      <h2>Optional accounts and cloud progress</h2>
      <p>Supabase provides email/password authentication and stores signed-in study progress so you can restore it across devices. Passwords are handled by Supabase Auth, not stored in study-progress records. Authentication uses session cookies to keep you signed in.</p>
      <p>If you choose Google sign-in, Google and Supabase process the sign-in and supply account information such as your email address, account identifier, name, and profile image when available. We use that information to identify your account, not to access your Gmail or Google Drive.</p>
      <p>Signed-in progress includes lesson completion and position, quiz and completed exam results, flashcard activity, and recent study activity. A browser cache supports local study and sync when connected. Eligible anonymous progress from the browser can be imported when you sign in; it is not uploaded merely because you visit the website.</p>
      <p>We keep daily totals of new accounts created through this site, by sign-up method. The totals contain no names, email addresses, or account identifiers. Deleting an account leaves these aggregate totals in place.</p>

      <h2>Cookies, device storage, and offline use</h2>
      <p>We use authentication cookies for sign-in and local storage for study progress, unfinished exams, and sync state. A service worker can cache public course pages and assets for offline study. Authentication pages and account responses are excluded from the course cache.</p>
      <p>The application does not include advertising pixels, session replay, or third-party analytics tools. These functional storage uses support sign-in, remembering your study work, and offline access. Blocking cookies or storage may prevent those features from working.</p>
      <p>Signing out does not necessarily erase study caches. To remove this site’s local data, sign out, close other tabs for the site, and use your browser’s site-data settings to clear cookies, local storage, and cached website data for faa107training.org on each device. This also removes unsynced work and offline access. Clearing browser data does not delete your cloud account.</p>

      <h2>Service providers and support</h2>
      <p>Vercel hosts the website; Supabase provides authentication and cloud storage; Google processes sign-in if you select it. Hosting and authentication services process technical information such as IP addresses, request details, and security logs to deliver and protect the service. Information may be processed where those providers operate.</p>
      <p>Supabase sends account-confirmation and password-recovery emails through Resend. Resend processes the recipient email address, message content, and delivery records to send and troubleshoot these messages. We do not enable email open or click tracking for these account emails.</p>
      <p>If you email support, your email address, message, and our correspondence are processed through email services and the operator’s inbox to address your request. Do not send passwords or sign-in links. We do not sell your study or account information or use it for targeted advertising.</p>
      <p>Provider information: <a href="https://vercel.com/legal/privacy-policy">Vercel Privacy Policy</a>, <a href="https://supabase.com/privacy">Supabase Privacy Policy</a>, <a href="https://resend.com/legal/privacy-policy">Resend Privacy Policy</a>, and <a href="https://policies.google.com/privacy">Google Privacy Policy</a>.</p>

      <h2>Retention, reset, and account deletion</h2>
      <p>Browser data can remain until you clear it or your browser removes it. Cloud account and progress records remain until removed; the application does not automatically delete inactive accounts. Support correspondence and provider logs or backups may be retained separately. We do not promise that deleting an account immediately removes every backup or security-log entry.</p>
      <p>The dashboard’s Reset progress control clears study progress and the unfinished exam draft for the current account. If you are signed out, it clears guest progress and the guest draft in this browser. It does not delete your account.</p>
      <p><a href={ACCOUNT_DELETION_URL}>Request account deletion</a> by emailing {SUPPORT_EMAIL} from the address associated with your account. We will verify that you control the account before deleting it and its associated cloud progress, then confirm the result. The link opens your email app; you must send the request. If you cannot access that address, contact us to discuss verification without sending passwords or identity documents unsolicited.</p>
      <p>Account deletion does not erase data already stored in your browsers or delete your Google account. Clear site data on each device as described above. Contact us about access, correction, or other privacy requests; applicable rights depend on your circumstances.</p>

      <h2>Changes</h2>
      <p>We will update this page when these practices change and revise the date above. See the <Link href="/terms">Terms</Link> for the educational-use boundaries of this resource.</p>
    </article>
  );
}
