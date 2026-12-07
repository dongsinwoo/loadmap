/**
 * 모의고사 세션 — 타이머와 답안을 IndexedDB(meta)에 계속 저장해
 * 새로고침·탭 종료 후에도 남은 시간과 답안이 복구되게 한다.
 */
import * as repo from "../data/repo.js";

export function createSession(exam) {
  return {
    examId: exam.id,
    subjectId: exam.subjectId,
    startedAt: Date.now(),
    durationSec: exam.durationMin * 60,
    answers: {},
    flags: {},
    cursor: 0,
    submitted: false,
  };
}

/** 남은 시간(초). 시작 시각 + 총 시간에서 실제 경과를 뺀다. */
export function remainingSec(session, now = Date.now()) {
  return Math.max(0, session.durationSec - Math.floor((now - session.startedAt) / 1000));
}

export const isExpired = (session, now = Date.now()) => remainingSec(session, now) <= 0;

export const answeredCount = (session) =>
  Object.values(session.answers).filter((v) => v !== undefined && v !== null && v !== "").length;

/** 저장된 세션을 불러온다. 이미 제출됐거나 시간이 다 됐으면 만료 플래그를 함께 준다. */
export async function restoreSession(examId) {
  const s = await repo.loadExamSession(examId);
  if (!s) return null;
  return { session: s, expired: isExpired(s) };
}

export const persist = (session) => repo.saveExamSession(session.examId, session);
export const clear = (examId) => repo.clearExamSession(examId);

/** 제출 → attempts 에 기록하고 세션을 정리한다. */
export async function submitSession(exam, session, graded) {
  const attempt = await repo.createAttempt({
    mode: "exam",
    examId: exam.id,
    subjectId: exam.subjectId,
    title: exam.title,
    startedAt: new Date(session.startedAt).toISOString(),
    finishedAt: new Date().toISOString(),
    elapsedSec: session.durationSec - remainingSec(session),
    answers: session.answers,
    score: graded.score,
    correct: graded.correct,
    total: graded.total,
    passed: graded.passed,
    scaled: graded.scaled,
    sections: graded.sections.map((s) => ({
      id: s.id,
      name: s.name,
      correct: s.correct,
      itemCount: s.itemCount,
      ratio: s.ratio,
      failed: s.failed,
    })),
  });
  await clear(exam.id);
  return attempt;
}
