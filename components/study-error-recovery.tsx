export function StudyErrorRecovery({ reset }: { reset: () => void }) {
  return (
    <section className="mx-auto grid max-w-xl gap-4 rounded-lg border border-slate-400/40 p-6">
      <h1 className="text-2xl font-semibold">This page didn’t load</h1>
      <p>Try loading it again or return to the course modules.</p>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={reset} className="rounded border px-3 py-2 focus-visible:outline focus-visible:outline-2">
          Try again
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Recovery needs a fresh document navigation. */}
        <a className="underline" href="/modules">Course modules</a>
      </div>
    </section>
  );
}
