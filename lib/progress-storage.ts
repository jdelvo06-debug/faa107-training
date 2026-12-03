"use client";

import { useEffect, useState } from "react";
import type {
  AuthenticatedProgressCacheEnvelope,
  ExamAttempt,
  Flashcard,
  ProgressState,
  QuizQuestion,
  QuizAttempt,
  RecentActivity
} from "@/lib/types";
import {
  restoreActiveExamSession,
  type ActiveExamSession,
  type RestoredExamSession
} from "@/lib/exam-session";
import { normalizeFlashcardReviews, recoverLegacyFlashcardReviews } from "@/lib/progress-merge";
import { readGuestExamResetId } from "@/lib/progress-cache";

const STORAGE_KEY = "faa107-progress-v1";
const ACTIVE_EXAM_KEY = "faa107-active-exam-v2";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const DECIMAL_PATTERN = /^(0|[1-9][0-9]*)$/;

let activeProgressOwnerUserId: string | null = null;
const progressWriteListeners = new Set<(progress: ProgressState, ownerUserId: string | null) => void>();

export const emptyProgress: ProgressState = {
  version: 1,
  modules: {},
  quizAttempts: [],
  flashcards: {},
  examAttempts: [],
  recentActivity: []
};

function isBrowser() {
  return typeof window !== "undefined";
}

function unique(items: string[]) {
  return Array.from(new Set(items));
}

function normalizeProgress(value: unknown): ProgressState {
  if (!value || typeof value !== "object") {
    return emptyProgress;
  }

  const maybe = value as Partial<ProgressState>;
  return {
    version: 1,
    modules: maybe.modules ?? {},
    quizAttempts: maybe.quizAttempts ?? [],
    flashcards: recoverLegacyFlashcardReviews(maybe.flashcards) ?? normalizeFlashcardReviews(maybe.flashcards),
    examAttempts: maybe.examAttempts ?? [],
    recentActivity: maybe.recentActivity ?? []
  };
}

function progressKey() {
  return activeProgressOwnerUserId ? `${STORAGE_KEY}:${activeProgressOwnerUserId}` : STORAGE_KEY;
}

function guestExamResetId() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  try {
    return readGuestExamResetId(raw ? JSON.parse(raw) : null);
  } catch {
    return null;
  }
}

function isAuthenticatedEnvelope(value: unknown): value is AuthenticatedProgressCacheEnvelope {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const envelope = value as Partial<AuthenticatedProgressCacheEnvelope>;
  if (envelope.envelopeVersion !== 1 || !envelope.progress || envelope.progress.version !== 1) {
    return false;
  }
  const neverSynced = envelope.resetGeneration === null
    && envelope.resetEpoch === null
    && envelope.revision === null
    && envelope.baseProgress === null;
  const tagged = typeof envelope.resetGeneration === "string"
    && UUID_PATTERN.test(envelope.resetGeneration)
    && typeof envelope.resetEpoch === "string"
    && DECIMAL_PATTERN.test(envelope.resetEpoch)
    && typeof envelope.revision === "string"
    && DECIMAL_PATTERN.test(envelope.revision)
    && Boolean(envelope.baseProgress)
    && envelope.baseProgress?.version === 1;
  return neverSynced || tagged;
}

export function setProgressOwner(userId: string | null) {
  if (userId !== null && !UUID_PATTERN.test(userId)) {
    throw new Error("Progress owner must be a valid lowercase UUID");
  }
  activeProgressOwnerUserId = userId;
}

export function getProgressOwner() {
  return activeProgressOwnerUserId;
}

export function subscribeProgressWrites(
  listener: (progress: ProgressState, ownerUserId: string | null) => void,
) {
  progressWriteListeners.add(listener);
  return () => progressWriteListeners.delete(listener);
}

export function getProgress(): ProgressState {
  if (!isBrowser()) {
    return emptyProgress;
  }

  try {
    const raw = window.localStorage.getItem(progressKey());
    if (!raw) return emptyProgress;
    const parsed = JSON.parse(raw) as unknown;
    if (activeProgressOwnerUserId) {
      return isAuthenticatedEnvelope(parsed) ? normalizeProgress(parsed.progress) : emptyProgress;
    }
    return normalizeProgress(parsed);
  } catch {
    return emptyProgress;
  }
}

export function saveProgress(progress: ProgressState, {
  examDraft,
  guestResetId,
}: { examDraft?: ExamDraftIdentity; guestResetId?: string } = {}): boolean {
  if (!isBrowser()) {
    return false;
  }
  if (examDraft && examDraft.ownerId !== getProgressOwner()) return false;

  const key = progressKey();
  if (activeProgressOwnerUserId) {
    const raw = window.localStorage.getItem(key);
    let envelope: AuthenticatedProgressCacheEnvelope;
    if (raw === null) {
      envelope = {
        envelopeVersion: 1,
        progress,
        resetGeneration: null,
        resetEpoch: null,
        revision: null,
        baseProgress: null,
      };
    } else {
      const parsed = JSON.parse(raw) as unknown;
      if (!isAuthenticatedEnvelope(parsed)) {
        throw new Error("Cannot overwrite an unverified authenticated cache");
      }
      if (examDraft && parsed.resetEpoch !== null && parsed.resetEpoch !== examDraft.resetEpoch) return false;
      envelope = { ...parsed, progress };
    }
    window.localStorage.setItem(key, JSON.stringify(envelope));
  } else {
    const resetId = guestResetId ?? guestExamResetId();
    if (examDraft && examDraft.resetEpoch !== (resetId ?? "0")) return false;
    window.localStorage.setItem(key, JSON.stringify(resetId ? { ...progress, guestExamResetId: resetId } : progress));
  }
  window.dispatchEvent(new Event("faa107-progress"));
  progressWriteListeners.forEach((listener) => {
    listener(progress, activeProgressOwnerUserId);
  });
  return true;
}

export function updateProgress(updater: (current: ProgressState) => ProgressState) {
  const next = updater(getProgress());
  saveProgress(next);
  return next;
}

export function addActivity(activity: Omit<RecentActivity, "id" | "at">) {
  updateProgress((current) => ({
    ...current,
    recentActivity: [
      {
        ...activity,
        id: crypto.randomUUID(),
        at: new Date().toISOString()
      },
      ...current.recentActivity
    ].slice(0, 8)
  }));
}

export function markSlideVisited(moduleId: string, slideId: string, totalSlides: number) {
  updateProgress((current) => {
    const existing = current.modules[moduleId] ?? {
      visitedSlideIds: [],
      completed: false
    };
    const visitedSlideIds = unique([...existing.visitedSlideIds, slideId]);
    const nextModule = {
      visitedSlideIds,
      lastSlideId: slideId,
      completed: visitedSlideIds.length >= totalSlides,
      ...(slideId.startsWith(`m${moduleId}-`) ? { updatedAt: new Date().toISOString() } : {}),
    };
    return {
      ...current,
      modules: {
        ...current.modules,
        [moduleId]: nextModule,
      }
    };
  });
}

export function saveQuizAttempt(attempt: Omit<QuizAttempt, "id" | "completedAt">) {
  updateProgress((current) => ({
    ...current,
    quizAttempts: [
      {
        ...attempt,
        id: crypto.randomUUID(),
        completedAt: new Date().toISOString()
      },
      ...current.quizAttempts
    ].slice(0, 30)
  }));
}

export function saveExamAttempt(attempt: Omit<ExamAttempt, "id" | "completedAt">) {
  updateProgress((current) => ({
    ...current,
    examAttempts: [
      {
        ...attempt,
        id: crypto.randomUUID(),
        completedAt: new Date().toISOString()
      },
      ...current.examAttempts
    ].slice(0, 10)
  }));
}

export type ExamDraftIdentity = { ownerId: string | null; id: string; resetEpoch: string };
type ExamDraftWriteResult = "saved" | "stale" | "unavailable";

function examDraftKey(ownerId: string | null) {
  return `${ACTIVE_EXAM_KEY}:${ownerId ?? "guest"}`;
}

function examResetEpoch(ownerId: string | null): string | null {
  try {
    if (!ownerId) return guestExamResetId() ?? "0";
    const raw = window.localStorage.getItem(`${STORAGE_KEY}:${ownerId}`);
    const cached: unknown = raw ? JSON.parse(raw) : null;
    return isAuthenticatedEnvelope(cached) ? cached.resetEpoch : null;
  } catch {
    return null;
  }
}

function readExamDraft(ownerId: string | null) {
  const raw = window.localStorage.getItem(examDraftKey(ownerId));
  if (!raw) return null;
  const record = JSON.parse(raw) as { id?: unknown; resetEpoch?: unknown; session?: unknown } | null;
  if (typeof record?.id !== "string" || !UUID_PATTERN.test(record.id)
    || typeof record.resetEpoch !== "string") return null;
  const validEpoch = ownerId
    ? DECIMAL_PATTERN.test(record.resetEpoch)
    : record.resetEpoch === "0" || UUID_PATTERN.test(record.resetEpoch);
  if (!validEpoch) return null;
  const draft: ExamDraftIdentity = { ownerId, id: record.id, resetEpoch: record.resetEpoch };
  return { draft, session: record.session };
}

export function isExamDraftScopeCurrent(draft: ExamDraftIdentity) {
  if (draft.ownerId !== getProgressOwner()) return false;
  const epoch = examResetEpoch(draft.ownerId);
  return epoch === null || epoch === draft.resetEpoch;
}

export function createExamDraft(ownerId: string | null): ExamDraftIdentity {
  return { ownerId, id: crypto.randomUUID(), resetEpoch: examResetEpoch(ownerId) ?? "0" };
}

export function getActiveExamDraftId(ownerId: string | null) {
  try {
    const saved = readExamDraft(ownerId);
    return saved && isExamDraftScopeCurrent(saved.draft) ? saved.draft.id : null;
  } catch {
    return undefined;
  }
}

export function subscribeExamDraft(listener: () => void) {
  const events = ["storage", "faa107-progress", "faa107-exam-draft"];
  events.forEach((event) => window.addEventListener(event, listener));
  return () => events.forEach((event) => window.removeEventListener(event, listener));
}

export function saveActiveExamSession(session: ActiveExamSession, draft: ExamDraftIdentity, starting = false): ExamDraftWriteResult {
  if (!isBrowser()) return "unavailable";
  if (!isExamDraftScopeCurrent(draft)) return "stale";
  try {
    if (!starting && readExamDraft(draft.ownerId)?.draft.id !== draft.id) return "stale";
    window.localStorage.setItem(examDraftKey(draft.ownerId), JSON.stringify({ id: draft.id, resetEpoch: draft.resetEpoch, session }));
    if (starting) window.dispatchEvent(new Event("faa107-exam-draft"));
    return "saved";
  } catch {
    return "unavailable";
  }
}

export function getActiveExamSession(
  questions: QuizQuestion[],
  ownerId = getProgressOwner(),
  now = Date.now()
): (RestoredExamSession & { draft: ExamDraftIdentity }) | null {
  if (!isBrowser() || ownerId !== getProgressOwner()) return null;

  try {
    const saved = readExamDraft(ownerId);
    const restored = saved && isExamDraftScopeCurrent(saved.draft) && restoreActiveExamSession(saved.session, questions, now);
    if (saved && restored) return { ...restored, draft: saved.draft };
    if (saved) clearActiveExamSession(ownerId, saved.draft.id);
    return null;
  } catch {
    clearActiveExamSession(ownerId);
    return null;
  }
}

export function clearActiveExamSession(ownerId = getProgressOwner(), expectedDraftId?: string) {
  if (!isBrowser()) {
    return false;
  }

  try {
    if (expectedDraftId && readExamDraft(ownerId)?.draft.id !== expectedDraftId) return false;
    window.localStorage.removeItem(examDraftKey(ownerId));
    window.dispatchEvent(new Event("faa107-exam-draft"));
    return true;
  } catch {
    return false;
  }
}

export function clearResetExamDraft(ownerId: string, resetEpoch: string) {
  try {
    const saved = readExamDraft(ownerId);
    // A retried reset can return after another tab has started a post-reset draft.
    if (saved && BigInt(saved.draft.resetEpoch) < BigInt(resetEpoch)) clearActiveExamSession(ownerId, saved.draft.id);
  } catch {
    // The reset epoch still invalidates any readable stale draft after sync.
  }
}

export interface ExamCompletionResult {
  persisted: boolean;
  activeSessionCleared: boolean;
}

export function completeExamAttempt(
  attempt: Omit<ExamAttempt, "id" | "completedAt">,
  draft: ExamDraftIdentity,
  memoryOnly = false,
): ExamCompletionResult | null {
  if (!isBrowser() || !isExamDraftScopeCurrent(draft)) return null;
  try {
    const savedId = readExamDraft(draft.ownerId)?.draft.id;
    if (memoryOnly ? Boolean(savedId) : savedId !== draft.id) return null;
  } catch {
    if (!memoryOnly) return { persisted: false, activeSessionCleared: false };
  }
  const completedAt = new Date().toISOString();
  let persisted = false;

  try {
    const current = getProgress();
    persisted = saveProgress({
      ...current,
      examAttempts: [
        {
          ...attempt,
          id: crypto.randomUUID(),
          completedAt
        },
        ...current.examAttempts
      ].slice(0, 10),
      recentActivity: [
        {
          id: crypto.randomUUID(),
          at: completedAt,
          label: `Completed practice exam: ${attempt.score}/${attempt.total}`,
          href: "/exam/results"
        },
        ...current.recentActivity
      ].slice(0, 8)
    }, { examDraft: draft });
    if (!persisted) return null;
  } catch {
    persisted = false;
  }

  return {
    persisted,
    activeSessionCleared: !memoryOnly && clearActiveExamSession(draft.ownerId, draft.id)
  };
}

export function reviewFlashcard({ id, moduleId }: Pick<Flashcard, "id" | "moduleId">, known: boolean) {
  updateProgress((current) => {
    const existing = current.flashcards[moduleId] ?? { known: [], unknown: [] };
    const previousState = existing.known.includes(id) ? "known" : existing.unknown.includes(id) ? "unknown" : null;
    const nextState = known ? "known" : "unknown";
    const deck = {
      ...existing,
      known: existing.known.filter((cardId) => cardId !== id),
      unknown: existing.unknown.filter((cardId) => cardId !== id),
    };
    deck[nextState].push(id);
    if (previousState !== nextState) {
      deck.reviewedAt = { ...deck.reviewedAt, [id]: new Date().toISOString() };
    }
    return {
      ...current,
      flashcards: {
        ...current.flashcards,
        [moduleId]: deck,
      },
    };
  });
}

export function resetProgress() {
  const guestResetId = getProgressOwner() === null ? crypto.randomUUID() : undefined;
  saveProgress(emptyProgress, { guestResetId });
  clearActiveExamSession();
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);

  useEffect(() => {
    const refresh = () => setProgress(getProgress());
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("faa107-progress", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("faa107-progress", refresh);
    };
  }, []);

  return progress;
}
