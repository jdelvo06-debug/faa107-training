import { flashcards } from "@/lib/flashcards";
import { courseModuleMetadata as modules, type CourseModuleMetadata } from "@/lib/course-metadata";
import type { Flashcard, ProgressState, TopicArea } from "@/lib/types";

export function getModuleCompletion(moduleId: string, progress: ProgressState) {
  const courseModule = modules.find((item) => item.id === moduleId);
  const moduleProgress = progress.modules[moduleId];
  if (!courseModule || !moduleProgress) {
    return 0;
  }

  return Math.round((moduleProgress.visitedSlideIds.length / courseModule.slideIds.length) * 100);
}

export function getOverallProgress(progress: ProgressState) {
  const totalSlides = modules.reduce((total, courseModule) => total + courseModule.slideIds.length, 0);
  const visitedSlides = modules.reduce((total, courseModule) => {
    return total + (progress.modules[courseModule.id]?.visitedSlideIds.length ?? 0);
  }, 0);

  return totalSlides === 0 ? 0 : Math.round((visitedSlides / totalSlides) * 100);
}

export function getWeakAreas(progress: ProgressState) {
  const totals: Partial<Record<TopicArea, { correct: number; total: number }>> = {};

  for (const attempt of [...progress.quizAttempts, ...progress.examAttempts]) {
    for (const [topic, score] of Object.entries(attempt.topicScores) as [
      TopicArea,
      { correct: number; total: number }
    ][]) {
      totals[topic] = {
        correct: (totals[topic]?.correct ?? 0) + score.correct,
        total: (totals[topic]?.total ?? 0) + score.total
      };
    }
  }

  return Object.entries(totals)
    .map(([topic, score]) => ({
      topic: topic as TopicArea,
      percent: score.total ? Math.round((score.correct / score.total) * 100) : 0
    }))
    .sort((a, b) => a.percent - b.percent)
    .slice(0, 3);
}

export function getFlashcardTotals(progress: ProgressState, cards: readonly Flashcard[] = flashcards) {
  let known = 0;
  let unknown = 0;
  for (const card of cards) {
    const deck = progress.flashcards[card.moduleId];
    if (deck?.known.includes(card.id)) known += 1;
    else if (deck?.unknown.includes(card.id)) unknown += 1;
  }
  return {
    total: cards.length,
    reviewed: known + unknown,
    known,
    unknown
  };
}

export function getResumeTarget(progress: ProgressState) {
  let courseModule: CourseModuleMetadata | undefined;
  for (const { href } of progress.recentActivity) {
    courseModule = modules.find(({ id }) => href === `/modules/${id}`);
    if (courseModule) break;
  }
  const hasLessonActivity = Boolean(courseModule);

  if (!courseModule) {
    // A lesson can age out of the activity feed while its bookmark remains.
    const incompleteModules = modules.filter(({ id }) => !progress.modules[id]?.completed);
    const bookmarkedModules = incompleteModules
      .filter(({ id }) => progress.modules[id]?.lastSlideId)
      .sort((left, right) => {
        const leftTime = Date.parse(progress.modules[left.id].updatedAt ?? "") || 0;
        const rightTime = Date.parse(progress.modules[right.id].updatedAt ?? "") || 0;
        return rightTime - leftTime;
      });
    courseModule = bookmarkedModules[0] ?? incompleteModules[0];
  }

  if (courseModule) {
    const lastSlideId = progress.modules[courseModule.id]?.lastSlideId;
    const action = hasLessonActivity || lastSlideId ? "Resume" : "Start";
    const slideLabel = lastSlideId ? `, slide ${Math.max(1, courseModule.slideIds.indexOf(lastSlideId) + 1)}` : "";
    return {
      label: `${action} Module ${courseModule.number}${slideLabel}`,
      href: `/modules/${courseModule.id}`
    };
  }

  // If everything is complete, review Module 1
  return {
    label: "Review Module 1",
    href: "/modules/1"
  };
}

export function getTopicModuleHref(topic: TopicArea): string {
  switch (topic) {
    case "Regulations":
      return "/modules/2";
    case "Airspace":
      return "/modules/3";
    case "Weather":
      return "/modules/6";
    case "Loading & Performance":
      return "/modules/7";
    case "Operations":
      return "/modules/7";
    default:
      return "/modules";
  }
}

export function findRecommendedDay(
  plan: { day: number; modules: number[] }[],
  modulesProgress: Record<string, { completed: boolean }>
): number | null {
  for (const day of plan) {
    const hasIncomplete = day.modules.some(m => !modulesProgress[String(m)]?.completed);
    if (hasIncomplete) {
      return day.day;
    }
  }
  return null;
}
