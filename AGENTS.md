# AGENTS.md — FAA 107

Guidance for agents working in the FAA Part 107 training resource.

## Project Mapping

- Authoritative working folder is `/Users/jeremydelvaux/projects/FAA 107`.
- GitHub repository is `jdelvo06-debug/faa107-training`. The production branch is `codex/faa107-training-platform`.
- Vercel project `faa107-training` serves `https://faa107training.org`.

## Before editing

- Verify the root, `origin`, current branch, `git status --short --branch --untracked-files=all` and `git worktree list`. Record pre-existing changes. If the checkout differs from the authoritative folder, stop and ask Jeremy before switching or editing.
- Compare the full commit IDs from `git rev-parse refs/heads/codex/faa107-training-platform`, `git ls-remote --exit-code origin refs/heads/codex/faa107-training-platform` and the Vercel deployment serving `faa107training.org`. A feature branch may legitimately differ. Cached references and preview URLs cannot establish what is live.
- If the production versions disagree, compare affected files, including untracked files, with release history. Preserve unpublished or uncertain work. Explain mismatches or unavailable checks in plain English. Pause affected edits and releases until the baseline is clear.

## Development and release

- Start new application work on a short-lived branch from the verified production version in the same folder. Resume existing work on its own branch. Do not create another clone, worktree or temporary release directory without Jeremy's explicit approval.
- For local review, show relevant changes, preview and test results. Report the branch and pending files. Leave unpublished work intact.
- For an approved release, target the production branch with a reviewed GitHub pull request and require passing checks. Treat merging as a production action. Let Vercel build the merged commit. Never bypass GitHub by uploading uncommitted files, selected files or a local build directly to production.
- After release, verify the changed behavior on the public site. With approval and a clean working folder, return to the production branch and fast-forward only to the verified release. Repeat the checks above. Report synchronization complete only when all three commit IDs match and Git reports no pending changes. Otherwise explain what remains.

## Operating Rules

- Keep aviation and regulatory content accurate. Verify current FAA/eCFR sources and rule references before instructional changes; never present an assumption as regulatory fact.
- Preserve all existing tracked and untracked work. Do not reset, clean, stash, overwrite, stage or include unrelated changes without Jeremy's approval. Never discard work to obtain a clean status.
- Stay within the requested scope. If ambiguity affects safety, regulatory accuracy, credentials, deployment, or an irreversible action, stop and ask Jeremy. Otherwise use the smallest reversible assumption, document it, and do not broaden the task.
- Match validation to the change. Use `npm run dev` for local review, `npm run lint`, `npx --no-install tsc --noEmit`, `npm test` and `npm run build` for application checks. Smoke-test changed user flows in a browser. Report skipped or blocked checks separately.
- Use synthetic accounts and an isolated test database for authentication and progress checks. Before `npm test`, verify `FAA107_TEST_CONTAINER` and `FAA107_TEST_DATABASE` target a disposable `faa107_test_*` database as described in `docs/database-health.md`. Never test against live student data or apply production migrations during synchronization.

## Approval Boundaries

- Without Jeremy's explicit approval, do not commit, push, open or update a pull request, merge, deploy, release, publish, or mutate external systems.
- This prohibition includes auth, credentials, environment variables, provider settings, hosting, DNS, Supabase, Vercel, GitHub, and task boards.

## Agent OS Tasking Boundary

- Cortana Command Center (CCC) Kanban is the source of truth for active tasking; GitHub is for code workflow only. Bypass Hermes Kanban and other external boards unless Jeremy explicitly requests them.
- Jeremy's direct instruction is sufficient tasking. Use an existing CCC card when one exists, but do not invent task records.
- Codex reports exact evidence—files changed, diff summary, commands and results, skipped checks, blockers, and remaining risks—to Cortana/Hermes. Cortana/Hermes verifies the work and updates CCC; Codex must not create, move, or edit CCC cards unless Jeremy expressly authorizes it.
