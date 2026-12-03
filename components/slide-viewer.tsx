"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Check, CircleCheckBig, ExternalLink, Layers, ListChecks, RotateCcw } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/components/auth-provider";
import { addActivity, getProgress, markSlideVisited, useProgress } from "@/lib/progress-storage";
import type { Module, SlideContentBlock } from "@/lib/types";
import { isFocusContained } from "@/lib/utils";
import styles from "./modern-flight-school.module.css";

function BlockRenderer({ block }: { block: SlideContentBlock }) {
  if (block.type === "paragraph") {
    return <p className="max-w-3xl text-lg leading-8 text-slate-200">{block.text}</p>;
  }

  if (block.type === "bullets") {
    return (
      <ul className="grid gap-3 text-base leading-7 text-slate-200">
        {block.items.map((item) => (
          <li key={item} className="flex gap-3">
            <Check className="mt-1 h-5 w-5 shrink-0 text-primary" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === "callout") {
    return (
      <div className="rounded-lg border border-amber-300/30 bg-amber-300/10 p-4">
        <p className="mb-1 text-sm font-bold uppercase tracking-[0.18em] text-amber-200">{block.title}</p>
        <p className="text-sm leading-6 text-amber-50">{block.text}</p>
      </div>
    );
  }

  if (block.type === "table") {
    return (
      <div className="overflow-hidden rounded-lg border border-white/10">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-white/10 text-slate-100">
              <tr>
                {block.headers.map((header) => (
                  <th key={header} className="px-4 py-3 font-semibold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {block.rows.map((row) => (
                <tr key={row.join("-")}>
                  {row.map((cell) => (
                    <td key={cell} className="px-4 py-3 text-slate-200">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (block.type === "diagram") {
    return (
      <div className="rounded-lg border border-sky-300/25 bg-sky-300/10 p-4">
        <p className="mb-4 flex items-center gap-2 font-semibold text-sky-100">
          <Layers className="h-4 w-4" />
          {block.title}
        </p>
        <ol className="grid gap-3">
          {block.items.map((item, index) => (
            <li key={item} className="grid grid-cols-[2rem_1fr] items-start gap-3 text-sm text-slate-100">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
                {index + 1}
              </span>
              <span className="pt-1.5">{item}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }
  if (block.type === "video") {
    return (
      <div className="aspect-video overflow-hidden rounded-lg border border-white/10">
        <iframe title={block.title} src={block.embedUrl} className="h-full w-full" allowFullScreen />
      </div>
    );
  }

  if (block.type === "image") {
    return (
      <figure className="overflow-hidden rounded-lg border border-white/10">
        <Image src={block.src} alt={block.alt} width={1200} height={675} className="w-full" />
        {block.caption ? (
          <figcaption className="border-t border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-400">
            {block.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  return null;
}

export function SlideViewer({ courseModule, hasFlashcards, hasQuiz }: {
  courseModule: Module;
  hasFlashcards: boolean;
  hasQuiz: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [restoredSession, setRestoredSession] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const { user, loading, progressSync } = useAuth();
  const session = `${user?.id ?? "anonymous"}:${courseModule.id}`;
  const canRestore = !loading && (!user || (
    progressSync.userId === user.id
    && (!isOnline || (progressSync.status !== "idle" && progressSync.status !== "saving"))
  ));
  const isRestored = !loading && restoredSession === session;
  const shouldReduceMotion = useReducedMotion();
  const progress = useProgress();
  // Until the active bookmark is ready, render the public first slide without recording a visit.
  const activeIndex = isRestored ? Math.min(index, courseModule.slides.length - 1) : 0;
  const slide = courseModule.slides[activeIndex];
  const isFinalSlide = activeIndex === courseModule.slides.length - 1;
  const moduleProgress = progress.modules[courseModule.id];
  const isModuleComplete = moduleProgress?.completed === true;
  const firstUnvisitedIndex = courseModule.slides.findIndex(
    (item) => !moduleProgress?.visitedSlideIds.includes(item.id)
  );
  const reviewRemainingIndex = firstUnvisitedIndex === -1 ? 0 : firstUnvisitedIndex;
  const percent = Math.round(((activeIndex + 1) / courseModule.slides.length) * 100);
  const lastVisitedId = useRef<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const initialX = shouldReduceMotion ? 0 : (direction > 0 ? 36 : -36);
  const exitX = shouldReduceMotion ? 0 : (direction > 0 ? -36 : 36);
  const transitionConfig = shouldReduceMotion ? { duration: 0 } : { duration: 0.28, ease: "easeOut" as const };

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);
    updateConnection();
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  useEffect(() => {
    setRestoredSession(null);
    lastVisitedId.current = null;
  }, [session]);

  useEffect(() => {
    if (!canRestore || restoredSession === session) return;
    const saved = getProgress();
    const lastSlideId = saved.modules[courseModule.id]?.lastSlideId;
    const savedIndex = courseModule.slides.findIndex((s) => s.id === lastSlideId);
    setIndex(savedIndex >= 0 ? savedIndex : 0);
    // Restoring a bookmark is not a new visit and must not supersede remote progress.
    // With no offline account bookmark, do not invent a newer visit before cloud
    // reconciliation. Deliberate navigation still records the learner's action.
    lastVisitedId.current = savedIndex >= 0
      ? lastSlideId!
      : user && !isOnline ? courseModule.slides[0].id : null;
    setRestoredSession(session);
  }, [canRestore, restoredSession, session, courseModule.id, courseModule.slides, user, isOnline]);

  const goToSlide = (nextIndex: number) => {
    if (!isRestored) return;
    setDirection(nextIndex > index ? 1 : -1);
    setIndex(Math.min(courseModule.slides.length - 1, Math.max(0, nextIndex)));
  };

  useEffect(() => {
    if (!isRestored) return;
    if (lastVisitedId.current === slide.id) return;
    lastVisitedId.current = slide.id;

    markSlideVisited(courseModule.id, slide.id, courseModule.slides.length);
    addActivity({
      label: `Viewed Module ${courseModule.number}: ${slide.title}`,
      href: `/modules/${courseModule.id}`
    });
  }, [isRestored, session, courseModule.id, courseModule.number, courseModule.slides.length, slide.id, slide.title]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isRestored) return;
      if (!isFocusContained(containerRef.current, event.target)) {
        return;
      }
      if (event.key === "ArrowRight") {
        setDirection(1);
        setIndex((current) => Math.min(courseModule.slides.length - 1, current + 1));
      }
      if (event.key === "ArrowLeft") {
        setDirection(-1);
        setIndex((current) => Math.max(0, current - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isRestored, courseModule.slides.length]);

  return (
    <div ref={containerRef} tabIndex={0} className={`${styles.coursePage} grid gap-5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary/50 rounded-lg`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge variant={courseModule.stub ? "outline" : "amber"}>{courseModule.stub ? "Content shell" : "Full lesson"}</Badge>
          <h1 className="mt-3 text-3xl font-bold tracking-normal sm:text-4xl">{courseModule.title}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{courseModule.description}</p>
        </div>
        {hasFlashcards || hasQuiz ? (
          <div className="flex gap-2">
            {hasFlashcards ? (
              <Button asChild variant="outline">
                <Link href={`/modules/${courseModule.id}/flashcards`}>
                  <RotateCcw className="h-4 w-4" />
                  Flashcards
                </Link>
              </Button>
            ) : null}
            {hasQuiz ? (
              <Button asChild>
                <Link href={`/modules/${courseModule.id}/quiz`}>
                  <ListChecks className="h-4 w-4" />
                  Quiz
                </Link>
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      <Card className="overflow-hidden border-white/10 bg-aviation-panel shadow-cockpit">
        <CardContent className="p-0">
          <div className="border-b border-white/10 bg-white/[0.03] p-4">
            <div className="mb-2 flex items-center justify-between gap-3 text-sm text-slate-300">
              <span>
                Slide {activeIndex + 1} of {courseModule.slides.length}
              </span>
              <span>{percent}% through module</span>
            </div>
            <Progress value={percent} className="bg-white/10" aria-label="Module lesson progress" />
            {!isRestored ? (
              <p role="status" className="mt-2 text-sm text-muted-foreground">Loading your saved lesson position…</p>
            ) : null}
          </div>
          <div className="relative min-h-[540px] overflow-hidden">
            <AnimatePresence key={isRestored ? session : "preview"} mode="wait" initial={false} custom={direction}>
              <motion.article
                key={slide.id}
                custom={direction}
                initial={{ opacity: 0, x: initialX }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: exitX }}
                transition={transitionConfig}
                className="min-h-[540px] p-5 sm:p-8"
              >
                {slide.kicker ? (
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-primary">{slide.kicker}</p>
                ) : null}
                <h2 className="mb-6 max-w-4xl text-3xl font-bold leading-tight tracking-normal text-white sm:text-5xl">
                  {slide.title}
                </h2>
                <div className="grid gap-5">{slide.blocks.map((block, blockIndex) => <BlockRenderer key={blockIndex} block={block} />)}</div>
                {slide.takeaway ? (
                  <div className="mt-8 rounded-lg border-l-[3px] border-primary bg-primary/[0.07] p-4 sm:p-5">
                    <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-primary">Key Takeaway</p>
                    <p className="text-sm leading-6 text-slate-100">{slide.takeaway}</p>
                  </div>
                ) : null}
                {slide.sources?.length ? (
                  <div className="mt-8 flex flex-wrap gap-2">
                    {slide.sources.map((source) => (
                      <a
                        key={source.href}
                        href={source.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs text-sky-100 hover:bg-white/10"
                      >
                        {source.label}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                ) : null}
                {isRestored && isFinalSlide && isModuleComplete ? (
                  <section className={styles.moduleCompletion} aria-labelledby="module-completion-heading">
                    <CircleCheckBig aria-hidden="true" />
                    <div>
                      <p className={styles.eyebrow}>Lesson status</p>
                      <h3 id="module-completion-heading">Module Complete</h3>
                      <p>Module completion recorded on this device.</p>
                      <div className={styles.moduleCompletionActions}>
                        <Button asChild size="lg" className={styles.moduleCompletionPrimary}>
                          <Link href="/dashboard">
                            Return to Dashboard
                            <ArrowRight className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="outline"
                          size="lg"
                          className={styles.moduleCompletionSecondary}
                          onClick={() => goToSlide(0)}
                        >
                          <RotateCcw className="h-4 w-4" />
                          Review Module
                        </Button>
                      </div>
                    </div>
                  </section>
                ) : null}
                {isRestored && isFinalSlide && !isModuleComplete ? (
                  <section
                    className={`${styles.moduleCompletion} ${styles.moduleCompletionPending}`}
                    aria-labelledby="module-review-heading"
                  >
                    <RotateCcw aria-hidden="true" />
                    <div>
                      <p className={styles.eyebrow}>Lesson status</p>
                      <h3 id="module-review-heading">Complete the remaining slides</h3>
                      <p>Review the remaining slides to complete this module.</p>
                      <div className={styles.moduleCompletionActions}>
                        <Button
                          variant="outline"
                          size="lg"
                          className={styles.moduleCompletionSecondary}
                          onClick={() => goToSlide(reviewRemainingIndex)}
                        >
                          <ArrowLeft className="h-4 w-4" />
                          Review Remaining Slides
                        </Button>
                      </div>
                    </div>
                  </section>
                ) : null}
              </motion.article>
            </AnimatePresence>
          </div>
          <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="outline" disabled={!isRestored || activeIndex === 0} onClick={() => goToSlide(index - 1)}>
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>
            <div className="flex flex-wrap justify-center gap-2">
              {courseModule.slides.map((item, slideIndex) => (
                <button
                  key={item.id}
                  aria-label={`Go to slide ${slideIndex + 1}`}
                  disabled={!isRestored}
                  onClick={() => goToSlide(slideIndex)}
                  className={`relative h-2.5 w-8 rounded-full transition-colors after:absolute after:left-1/2 after:top-1/2 after:h-11 after:w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] ${slideIndex === activeIndex ? "bg-primary" : "bg-white/20 hover:bg-white/35"}`}
                />
              ))}
            </div>
            {isFinalSlide ? (
              <span className="hidden w-[88px] sm:block" aria-hidden="true" />
            ) : (
              <Button disabled={!isRestored} onClick={() => goToSlide(index + 1)}>
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
