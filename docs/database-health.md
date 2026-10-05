# Database availability and retired DroneWire access

The production Vercel project `faa107-training` runs `/api/cron/database-health` daily at 12:00 UTC (Hobby scheduling can vary within the hour). It makes an uncached Data API read of `public.faa107_healthcheck`, using existing public credentials. This is best-effort activity on the free Supabase plan, not a no-pause guarantee.

The route requires `Authorization: Bearer <CRON_SECRET>`. Store the randomly generated secret as a sensitive production Vercel variable; never commit or include it in URLs/logs. The route bypasses session middleware, targets three verified marker reads per invocation, spaced one second apart, with at most four total attempts and a two-second timeout per request (including body consumption). Only network/timeouts, HTTP 429 and HTTP 5xx are retried. Permanent HTTP errors and invalid markers/JSON stop immediately. Retry-After values longer than one second or unparseable values stop this invocation rather than retrying early. Redirects are rejected. Success requires three reads of exactly the expected fixed marker; partial activity returns 503. Logs contain outcome, UTC timestamp, elapsed milliseconds, attempt count, successful read count and per-attempt numeric HTTP status plus an allowlisted type; no user data or credentials. The route returns 401 for unauthorized requests and 503 for configuration/database/response failures. HTTP responses are never cached.

Migration `20260918003255_database_health_and_retired_dronewire_lockdown.sql` locks the explicit set of 22 retired DroneWire tables in the shared project. It preserves all records, FAA progress access, fitness tables and service/admin access. The health marker permits public SELECT only. Do not add permissive policies to clear advisor warnings.

Before rollout, capture grants, policies and row counts in a restricted file outside Git. Verify the exact target project and compare counts after migration. Apply the migration before deploying the endpoint. Production rollback should roll back the app only; do not automatically reopen retired tables. An intentional DroneWire reactivation needs a separate access review.

## Verification

Run Node tests with an explicitly isolated database:

```sh
FAA107_TEST_CONTAINER=<container> FAA107_TEST_DATABASE=faa107_test_<suffix> npm test
npm run lint
npx tsc --noEmit
npm run build
```

Initialize the test database with the existing account-progress migration and retired-table fixtures before testing the new migration. Run `supabase/tests/account_progress_sync.sql` and `supabase/tests/database_health_lockdown.sql` using psql with `ON_ERROR_STOP=1`. Use test identities, never real learner progress.

Verify the production endpoint manually using its secret, check unauthorized requests are rejected, then inspect Vercel's actual cron invocation/log record after the next scheduled run. A manual 200 response does not prove scheduled execution. No email service is configured; investigate failed or missing runs in Vercel logs and any Supabase pause warnings.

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
