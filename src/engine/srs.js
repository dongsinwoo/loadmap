/**
 * 간격 반복(SM-2 경량판).
 *
 * 카드: { id(=itemId), ease, interval, due, reps, lapses, lastGrade, lastReviewedAt, subjectId, chapterId, lessonId }
 * 평가(grade): 0 = 완전히 틀림 · 3 = 어렵게 맞힘 · 4 = 맞힘 · 5 = 쉬움
 */
import { todayKey, shiftKey } from "../lib/date.js";

export const MIN_EASE = 1.3;
export const DEFAULT_EASE = 2.5;

export const GRADES = [
  { g: 0, label: "모르겠음", hint: "다시", cls: "g0" },
  { g: 3, label: "어려움", hint: "짧게", cls: "g3" },
  { g: 4, label: "괜찮음", hint: "보통", cls: "g4" },
  { g: 5, label: "쉬움", hint: "길게", cls: "g5" },
];

export function newCard(item, { due = todayKey() } = {}) {
  return {
    id: item.id,
    ease: DEFAULT_EASE,
    interval: 0,
    due,
    reps: 0,
    lapses: 0,
    lastGrade: null,
    lastReviewedAt: null,
    subjectId: item.subjectId ?? null,
    chapterId: item.chapterId ?? null,
    lessonId: item.lessonId ?? null,
    createdAt: new Date().toISOString(),
  };
}

/**
 * 카드를 채점해 다음 상태를 만든다. (순수 함수 — 저장은 호출자 몫)
 * @param {object} card
 * @param {number} grade 0|3|4|5
 * @param {string} onKey 기준 날짜 (기본 오늘)
 */
export function review(card, grade, onKey = todayKey()) {
  const next = { ...card, reps: card.reps + 1, lastGrade: grade, lastReviewedAt: new Date().toISOString() };

  if (grade < 3) {
    // 실패 — 간격을 초기화하고 같은 날 다시 큐에 넣는다
    next.lapses = card.lapses + 1;
    next.interval = 0;
    next.ease = Math.max(MIN_EASE, card.ease - 0.2);
    next.due = onKey;
    return next;
  }

  next.ease = Math.max(MIN_EASE, card.ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02)));
  if (card.interval === 0) next.interval = 1;
  else if (card.interval === 1) next.interval = 6;
  else next.interval = Math.round(card.interval * next.ease);

  next.due = shiftKey(onKey, next.interval);
  return next;
}

/** 복습 큐 정렬: 밀린 것 → 실패 이력 많은 것 → 새 카드 순 */
export function sortQueue(cards, onKey = todayKey()) {
  return [...cards].sort((a, b) => {
    if (a.due !== b.due) return a.due < b.due ? -1 : 1;
    if (a.lapses !== b.lapses) return b.lapses - a.lapses;
    return a.reps - b.reps;
  });
}

/** 카드 상태 요약 (대시보드용) */
export function cardSummary(cards, onKey = todayKey()) {
  let due = 0;
  let learning = 0;
  let mature = 0;
  for (const c of cards) {
    if (c.due <= onKey) due += 1;
    if (c.interval >= 21) mature += 1;
    else learning += 1;
  }
  return { total: cards.length, due, learning, mature };
}
