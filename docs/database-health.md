# Database availability and retired DroneWire access

The Vercel configuration for `faa107-training` schedules `/api/cron/database-health` daily at 12:00 UTC. Hobby scheduling can vary within the hour. The endpoint makes uncached Data API reads of `public.faa107_healthcheck` using the public credentials. Supabase Free projects can still pause based on activity.

The route requires `Authorization: Bearer <CRON_SECRET>`. Store the randomly generated secret as a sensitive production Vercel variable; never commit or include it in URLs/logs. The route bypasses session middleware, targets three verified marker reads per invocation, spaced one second apart, with at most four total attempts and a two-second timeout per request (including body consumption). Only network/timeouts, HTTP 429 and HTTP 5xx are retried. Permanent HTTP errors and invalid markers/JSON stop immediately. Retry-After values longer than one second or unparseable values stop this invocation rather than retrying early. Redirects are rejected. Success requires three reads of exactly the expected fixed marker; partial activity returns 503. Logs contain outcome, UTC timestamp, elapsed milliseconds, attempt count, successful read count and per-attempt numeric HTTP status plus an allowlisted type; no user data or credentials. The route returns 401 for unauthorized requests and 503 for configuration/database/response failures. HTTP responses are never cached.

Migration `20260918003255_database_health_and_retired_dronewire_lockdown.sql` locks the explicit set of 22 retired DroneWire tables in the shared project. It preserves all records, FAA progress access, fitness tables and service/admin access. Its missing-table checks protect the shared-project migration. Migration `20261203232249_faa107_healthcheck_bootstrap.sql` creates the same single read-only marker for an FAA-only installation and leaves an existing marker table alone.

Before rollout, capture grants, policies and row counts in a restricted file outside Git. Verify the exact target project and compare counts after migration. Apply the migration before deploying the endpoint. Production rollback should roll back the app only; do not automatically reopen retired tables. An intentional DroneWire reactivation needs a separate access review.

## Verification

Run Node tests with an explicitly isolated database:

```sh
FAA107_TEST_CONTAINER=<container> FAA107_TEST_DATABASE=faa107_test_<suffix> npm test
npm run lint
npx tsc --noEmit
npm run build
```

For an FAA-only database, run `supabase/tests/database_health_marker.sql` using `psql` with `ON_ERROR_STOP=1`. It verifies RLS, both application roles' access to the marker, and the absence of client write privileges. CI provisions an isolated PostgreSQL 17 database with test Auth roles and applies the FAA-only migrations before running this check and the Node suite. To exercise the historical shared migration, first prepare all 22 retired-table fixtures and apply the historical migration on that separate test database. Run `supabase/tests/account_progress_sync.sql` and `supabase/tests/database_health_lockdown.sql` with pgTAP. Use test identities.

Verify the production endpoint manually using its secret, check unauthorized requests are rejected, then inspect Vercel's actual cron invocation/log record after the next scheduled run. A manual 200 response does not prove scheduled execution. Investigate failed or missing runs in Vercel logs and any Supabase pause warnings. Cron alert delivery requires separate verification.

## Database recovery

- **Shared-project restore.** Restore the authorized backup and compare migration history, the 22 retired tables, their grants and policies, and FAA progress access to the backup inventory. Apply only reviewed pending migrations. Keep the historical lockdown in shared-project history. Treat missing retired tables on a shared restore as an incomplete restore.
- **Fresh FAA-only rehearsal.** Use a new local Supabase project with a unique project ID and unused ports. In a temporary work directory copy `supabase/config.toml` and all migrations except `20260918003255_database_health_and_retired_dronewire_lockdown.sql`. Keep this migration set confined to the FAA-only copy. Start the separate local stack with `supabase --workdir <temporary-workdir> start`. The forward migration creates the marker without creating retired-table fixtures or changing migration history in the source project. Verify the marker with the SQL check above, then call `/rest/v1/faa107_healthcheck?select=id,marker&id=eq.1` with the new local publishable key. Use the isolated local URL and key for app/auth rehearsals. Refer to the [Supabase local development guide](https://supabase.com/docs/guides/local-development/overview).
- **Backup and restore.** Supabase Free users need their own exports for recoverability. An approved operator backup should cover schema, migration history, learner progress, its associated Auth users, and the private FAA 107 signup totals. Keep encrypted, access-controlled copies outside Git and rehearse restoring them in an isolated database before relying on them. Inventory provider settings, mail templates, credentials and any Storage objects separately. Verify data and the application before changing production routing. See [Supabase database backups](https://supabase.com/docs/guides/platform/backups) and [Backup and Restore using the CLI](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore).

## Production monitoring and release evidence

- Vercel Hobby runtime logs have a one-hour retention window and the daily job may run anywhere from 12:00 to 12:59 UTC. Capture the actual scheduled result while it is available. If the cron is relied on for availability, an approved external uptime check can detect database outages. Because a direct probe can succeed even when the scheduler misses a run, track the scheduled invocation result separately. Use the existing sanitized log fields and keep the bearer secret out of monitoring URLs and reports. See [Vercel Hobby limits](https://vercel.com/docs/plans/hobby) and [Vercel cron behavior](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs).
- For an approved production release, record the reviewed Git SHA, passing CI run, applied database migration versions, Vercel deployment ID and canonical-domain verification. Record any prior deployment selected for rollback. Verify rollback compatibility with the retained database schema before promoting an older application.
- In the approved Vercel project, verify `www.faa107training.org` redirects permanently to the apex with path and query preserved. The callback, account cookies, local progress and service worker all depend on the browser origin. Verify the actual redirect independently before counting this as complete. See [Vercel domain redirects](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting).

## FAA 107 signup totals

The operator can run this read-only query in the Supabase SQL editor:

```sql
select count(*) as new_accounts,
       count(*) filter (where method = 'email') as email_accounts,
       count(*) filter (where method = 'google') as google_accounts
from private.faa107_signup_events;
```

The table starts empty. Email counts when Auth creates the user, before email confirmation. Google counts when Auth creates the user and links the same transaction to a PKCE callback for either production origin. Signing in again, linking Google to an existing account, and study activity leave the totals alone. The totals measure account creations, so deleting an account leaves its contribution in place. Production test signups count if they create new accounts. Daily reporting uses UTC dates.

Both methods consume a short-lived intent from the FAA 107 server. The email intent is bound to the normalized address and the Google kickoff creates the PKCE challenge on the FAA 107 server and binds its intent to that challenge. The registration endpoint signs these requests. Supabase keeps pending intents temporarily and prunes expired ones when registering new intents. Registration has a request-size limit, a short database deadline, and a cap on outstanding intents. Account creation can continue if tracking fails. Review the sanitized attribution warnings if counts are incomplete.

**Release setup.** Apply the migration before enabling the feature on Vercel. Generate a dedicated 32-byte secret as 64 lowercase hex characters. Store the same secret in Vercel production as a sensitive server-only variable named `FAA107_SIGNUP_ATTRIBUTION_SECRET` and provision the singleton configuration row in `private.faa107_signup_attribution_config` through an approved privileged operation. Keep the value outside Git and operator logs. The app uses its existing publishable Supabase connection.

After an approved release, use one fresh email signup and one fresh Google signup on the production site. Check that each provider increases by one, then repeat login and confirm the counts hold. Back up the signup-event table, excluding pending intents and the signing secret. Provision a fresh signing secret for a new environment.

## Keepalive improvement prepared 2026-10-04

The daily schedule remains `0 12 * * *`; no additional cron entries, credentials, services, or schema changes are needed. A healthy invocation performs three tiny read-only queries (roughly 90/month), with a hard ceiling of four per invocation. The request/wait budget is at most 11 seconds plus processing overhead, leaving headroom inside the existing `maxDuration = 15`. A fresh abort signal covers each fetch and response body. This trades the old five-second tolerance for a bounded recovery opportunity. A slow but available database can still fail this probe.

Supabase's [Free project pausing policy](https://supabase.com/docs/guides/platform/free-project-pausing) says a few daily database requests typically suffice, but publishes no guaranteed threshold. Three clustered reads are a modest best-effort improvement, not proof of sufficient activity or guaranteed prevention. The supplied historical evidence shows marker reads on Sep 27–30 and Oct 2–4, no Oct 1 marker record, and only one total gateway request on Oct 2/3. That supports insufficient activity as a leading explanation; it does not establish the cause. No new production probes were run during preparation.

[Vercel cron limits](https://vercel.com/docs/cron-jobs/usage-and-pricing) restrict Hobby cron expressions to daily execution and allow invocation anywhere within the selected hour. [Cron error handling](https://vercel.com/docs/cron-jobs/manage-cron-jobs#cron-job-error-handling) does not retry failed invocations. The one-second waits here offer only short transient recovery. They cannot recover a missed invocation or a minutes-long outage. Do not add staggered daily entries to simulate a higher-frequency schedule or keep a function sleeping beyond its budget.

For durable delayed recovery, review a separately approved scheduler with bounded retries (and a secret storage/access review), or a Vercel plan that supports more frequent schedules. Neither is enabled here. If guaranteed avoidance of inactivity pausing is the requirement, Supabase's paid plan policy is the direct option; billing requires separate approval. No plan choice is made by this change.

### Review and deployment boundary

1. Review the local diff based on production commit `37338d5323e7efff6d2b92fbc14fe8a211be6a2f`. Reconcile any later production changes before approval.
2. After explicit approval, commit/push through the usual repository workflow and deploy the app. Retain the existing cron secret and public marker credentials; no migration or new environment variables are required. Do not rerun the historical lockdown migration.
3. With separate approval for live checks, verify unauthorized rejection and the next actual scheduled invocation: expect three marker reads and sanitized diagnostics. Inspect missing/failed runs and Supabase pause warnings through authorized access. Existing Vercel billing/403 restrictions must not be bypassed.
4. If failures increase because of the two-second timeout, review timings before changing the budget. Rollback is an app rollback to the previous implementation; no database or provider settings need changing.

All implementation verification uses mocked fetch, signals and waits. Existing database integration checks require an explicitly isolated local test database; never point them at production.
