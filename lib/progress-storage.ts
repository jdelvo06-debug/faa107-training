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
const STORAGE_STATUS_EVENT = "faa107-progress-storage";

let activeProgressOwnerUserId: string | null = null;
let storageIssue: "unavailable" | "unreadable" | null = null;
const confirmedResets = new Map<string, { generation: string; epoch: string }>();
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isReadableProgress(value: unknown): boolean {
  if (!isRecord(value) || (value.version !== undefined && value.version !== 1)) return false;
  const { modules, flashcards, quizAttempts, examAttempts, recentActivity } = value;
  if (modules !== undefined && (!isRecord(modules) || !Object.values(modules).every((module) =>
    isRecord(module) && Array.isArray(module.visitedSlideIds) &&
    module.visitedSlideIds.every((id) => typeof id === "string") &&
    (module.completed === undefined || typeof module.completed === "boolean") &&
    (module.lastSlideId === undefined || typeof module.lastSlideId === "string"),
  ))) return false;
  if (flashcards !== undefined && !isRecord(flashcards)) return false;
  for (const attempts of [quizAttempts, examAttempts]) {
    if (attempts !== undefined && (!Array.isArray(attempts) || !attempts.every((attempt) =>
      isRecord(attempt) && isRecord(attempt.topicScores) &&
      typeof attempt.score === "number" && typeof attempt.total === "number" &&
      Object.values(attempt.topicScores).every((score) => isRecord(score) &&
        typeof score.correct === "number" && typeof score.total === "number") &&
      (attempt.review === undefined || (Array.isArray(attempt.review) && attempt.review.every((item) =>
        isRecord(item) && typeof item.prompt === "string" && typeof item.topic === "string" &&
        typeof item.explanation === "string" && typeof item.correctAnswer === "string" &&
        (item.selectedAnswer === null || typeof item.selectedAnswer === "string"),
      ))),
    ))) return false;
  }
  return recentActivity === undefined || (Array.isArray(recentActivity) && recentActivity.every(
    (entry) => isRecord(entry) && typeof entry.href === "string" && typeof entry.label === "string",
  ));
}

function reportProgressStorageIssue(issue: typeof storageIssue) {
  if (storageIssue === issue) return;
  storageIssue = issue;
  if (isBrowser()) window.dispatchEvent(new Event(STORAGE_STATUS_EVENT));
}

export function getProgressStorageIssue() {
  return storageIssue ?? readProgressSnapshot().issue;
}

export function useProgressStorageIssue() {
  const [issue, setIssue] = useState<typeof storageIssue>(null);
  useEffect(() => {
    const refresh = () => setIssue(getProgressStorageIssue());
    refresh();
    window.addEventListener(STORAGE_STATUS_EVENT, refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("faa107-progress", refresh);
    return () => {
      window.removeEventListener(STORAGE_STATUS_EVENT, refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("faa107-progress", refresh);
    };
  }, []);
  return issue;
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
  if (activeProgressOwnerUserId !== userId) {
    activeProgressOwnerUserId = userId;
    reportProgressStorageIssue(null);
  }
}

export function getProgressOwner() {
  return activeProgressOwnerUserId;
}

export function rememberConfirmedProgressReset(userId: string, generation: string, epoch: string) {
  confirmedResets.set(userId, { generation, epoch });
}

function cacheIsCurrentAfterReset(userId: string, cached: AuthenticatedProgressCacheEnvelope | null) {
  const reset = confirmedResets.get(userId);
  if (!reset) return true;
  if (!cached?.resetEpoch) return false;
  return cached.resetEpoch === reset.epoch
    ? cached.resetGeneration === reset.generation
    : BigInt(cached.resetEpoch) > BigInt(reset.epoch);
}

export function subscribeProgressWrites(
  listener: (progress: ProgressState, ownerUserId: string | null) => void,
) {
  progressWriteListeners.add(listener);
  return () => progressWriteListeners.delete(listener);
}

function readProgressSnapshot(): { progress: ProgressState; issue: typeof storageIssue } {
  if (!isBrowser()) return { progress: emptyProgress, issue: null };
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(progressKey());
  } catch {
    return { progress: emptyProgress, issue: "unavailable" };
  }
  if (raw === null) return { progress: emptyProgress, issue: null };
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (activeProgressOwnerUserId) {
      if (!isAuthenticatedEnvelope(parsed) || !isReadableProgress(parsed.progress)) {
        return { progress: emptyProgress, issue: "unreadable" };
      }
      if (!cacheIsCurrentAfterReset(activeProgressOwnerUserId, parsed)) {
        return { progress: emptyProgress, issue: "unavailable" };
      }
      return { progress: normalizeProgress(parsed.progress), issue: null };
    }
    if (isReadableProgress(parsed)) return { progress: normalizeProgress(parsed), issue: null };
  } catch {
    // Keep undecodable browser data intact.
  }
  return { progress: emptyProgress, issue: "unreadable" };
}

export function getProgress(): ProgressState {
  return readProgressSnapshot().progress;
}

interface ProgressWriteOptions {
  examDraft?: ExamDraftIdentity;
  guestResetId?: string;
}

function persistProgress(progress: ProgressState, {
  examDraft,
  guestResetId,
}: ProgressWriteOptions = {}): "saved" | "stale" | "unavailable" {
  if (!isBrowser()) return "unavailable";
  if (examDraft && examDraft.ownerId !== getProgressOwner()) return "stale";

  const key = progressKey();
  try {
    const storage = window.localStorage;
    const raw = storage.getItem(key);
    let existing: unknown = null;
    if (raw !== null) {
      try {
        existing = JSON.parse(raw) as unknown;
      } catch {
        reportProgressStorageIssue("unreadable");
        return "unavailable";
      }
    }
    if (activeProgressOwnerUserId) {
      if (raw !== null && (!isAuthenticatedEnvelope(existing) || !isReadableProgress(existing.progress))) {
        reportProgressStorageIssue("unreadable");
        return "unavailable";
      }
      const envelope = existing as AuthenticatedProgressCacheEnvelope | null;
      if (!cacheIsCurrentAfterReset(activeProgressOwnerUserId, envelope)) {
        reportProgressStorageIssue("unavailable");
        return "unavailable";
      }
      if (examDraft && envelope?.resetEpoch != null && envelope.resetEpoch !== examDraft.resetEpoch) return "stale";
      const nextEnvelope: AuthenticatedProgressCacheEnvelope = envelope ? { ...envelope, progress } : {
        envelopeVersion: 1,
        progress,
        resetGeneration: null,
        resetEpoch: null,
        revision: null,
        baseProgress: null,
      };
      storage.setItem(key, JSON.stringify(nextEnvelope));
    } else {
      if (raw !== null && !isReadableProgress(existing)) {
        reportProgressStorageIssue("unreadable");
        return "unavailable";
      }
      const resetId = guestResetId ?? readGuestExamResetId(existing);
      if (examDraft && examDraft.resetEpoch !== (resetId ?? "0")) return "stale";
      storage.setItem(key, JSON.stringify(resetId ? { ...progress, guestExamResetId: resetId } : progress));
    }
  } catch {
    reportProgressStorageIssue("unavailable");
    return "unavailable";
  }
  reportProgressStorageIssue(null);
  window.dispatchEvent(new Event("faa107-progress"));
  progressWriteListeners.forEach((listener) => {
    listener(progress, activeProgressOwnerUserId);
  });
  return "saved";
}

export function saveProgress(progress: ProgressState, options?: ProgressWriteOptions): boolean {
  return persistProgress(progress, options) === "saved";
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
    const envelope = isAuthenticatedEnvelope(cached) ? cached : null;
    return cacheIsCurrentAfterReset(ownerId, envelope) ? envelope?.resetEpoch ?? null
      : confirmedResets.get(ownerId)?.epoch ?? null;
  } catch {
    return ownerId ? confirmedResets.get(ownerId)?.epoch ?? null : null;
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
    if (saved && getProgress().examAttempts.some((attempt) => attempt.id === saved.draft.id)) {
      clearActiveExamSession(ownerId, saved.draft.id);
      return null;
    }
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
    if (current.examAttempts.some((previous) => previous.id === draft.id)) {
      return { persisted: true, activeSessionCleared: !memoryOnly && clearActiveExamSession(draft.ownerId, draft.id) };
    }
    const result = persistProgress({
      ...current,
      examAttempts: [
        {
          ...attempt,
          id: draft.id,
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
    if (result === "stale") return null;
    persisted = result === "saved";
  } catch {
    persisted = false;
  }

  return {
    persisted,
    activeSessionCleared: persisted && !memoryOnly && clearActiveExamSession(draft.ownerId, draft.id)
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
  if (!saveProgress(emptyProgress, { guestResetId })) return false;
  clearActiveExamSession();
  return true;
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
