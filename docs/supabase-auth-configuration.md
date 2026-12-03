# Supabase Auth and account-progress configuration

## Deployed status

The production application at `https://faa107training.org` uses Supabase project `qbeioesktbpvdlgzrgsm` for:

- email/password authentication;
- Google OAuth;
- signed-in learner progress synchronization and account-wide reset.

Apple Sign In is deferred. Anonymous learners remain local-only and do not require a Supabase progress record. The account-progress migration `20260712000000_account_progress_sync.sql` is applied to the shared project.

## Application environment variables

For local development, set these public variables in `.env.local` using the isolated stack:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<local Supabase publishable/anon key>
```

Do not add a service-role key to browser or application configuration. Do not commit `.env.local`, provider secrets, test-account credentials, or copied dashboard values.

With either public variable absent, the course builds and runs with browser-local progress and no account access. Account-enabled builds require both values at build time. The Content Security Policy permits connections to the configured Supabase origin and its Realtime counterpart. Use the approved HTTPS project URL and public key in the Vercel environment. Keep `CRON_SECRET` scoped to the authorized production Vercel environment and use separate credentials from isolated projects when testing account flows.

## Supabase Auth URL Configuration

In Supabase Dashboard → Authentication → URL Configuration:

- Site URL: `https://faa107training.org`
- Allowed redirect URLs:
  - `https://faa107training.org/auth/callback`
  - `https://faa107-training.vercel.app/auth/callback`
  - `http://localhost:3000/auth/callback`

The application also enforces its own callback origin allowlist. Use the apex for production, and `http://localhost:3000` for local auth testing. In a disposable local Supabase stack set `site_url` to `http://localhost:3000` and include its exact callback in `additional_redirect_urls`. Preview OAuth would require separate approval and alignment of the provider and application allowlists.

## Provider state

### Google

Google OAuth is enabled. Do not change or copy its client secret during routine verification. Google Cloud's authorized redirect URI should remain Supabase's provider callback:

```text
https://qbeioesktbpvdlgzrgsm.supabase.co/auth/v1/callback
```

The app-facing `/auth/callback` route and Google-facing Supabase callback are intentionally different.

### Email/password

Signup supplies the application callback as `emailRedirectTo`. When Confirm Email is enabled, confirmation mail must be allowed to return to `/auth/callback`. Customized email templates must honor the redirect supplied by the signup request rather than a stale localhost URL.

The reset action verifies the account on the server and binds the update to that request's session. It currently accepts an authenticated session for that account. A stricter recovery-only rule needs verified recovery evidence and testing with real reset emails and an already-signed-in browser before rollout. Provider-side password-change policy also applies to updates initiated outside this page. See [Supabase password-based authentication](https://supabase.com/docs/guides/auth/passwords).

### Pending hosted verification

The audit cites a prior exposure of the restricted Resend SMTP key. Current rotation and revocation status, Google OAuth publishing and branding, and live mail delivery are unverified. With approval, confirm SMTP key status in Resend and Supabase, replace the key if needed, test signup and reset email delivery and callback completion with a test account, then revoke the superseded key. Verify the Google chooser with an authorized account and record the displayed application name and current publishing status separately.

### Apple

Apple Sign In is not configured or promised by the current release. Treat it as a separately approved future provider, not an incomplete production requirement.

## Progress synchronization boundary

- Migration: `supabase/migrations/20260712000000_account_progress_sync.sql`
- Signed-in data is owner-scoped with RLS and application RPCs; direct cross-user access is not part of the client contract.
- Anonymous progress remains local-only.
- Reset is account-wide for the signed-in user.
- Realtime assists open-tab refresh but is not the correctness mechanism; revision/reset-generation RPC behavior and refetches are authoritative.
- The final live Realtime propagation retest after `411a2b7` was inconclusive because the listener held no pre-reset record. It remains a soak observation, not a passed production check.

No keys or secrets belong in this document.
