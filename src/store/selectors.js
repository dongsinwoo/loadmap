/** 전역 상태에서 화면용 수치를 뽑는 순수 함수 모음 */
import { SUBJECTS, ALL_LESSONS, getSubjectLessons } from "../content/loader.js";
import { PROGRESS } from "../data/repo.js";
import { todayKey, shiftKey, ddayFrom } from "../lib/date.js";

const isDone = (progress, id) => progress[id]?.status === PROGRESS.DONE;

export function lessonStats(progress, lessons) {
  const total = lessons.length;
  const done = lessons.filter((l) => isDone(progress, l.id)).length;
  const minutes = lessons.reduce((a, l) => a + l.minutes, 0);
  const doneMinutes = lessons.filter((l) => isDone(progress, l.id)).reduce((a, l) => a + l.minutes, 0);
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0, minutes, doneMinutes };
}

export function subjectStats(progress, subjectId) {
  return lessonStats(progress, getSubjectLessons(subjectId));
}

export function chapterStats(progress, chapter) {
  return lessonStats(progress, chapter.lessons);
}

export function overallStats(progress) {
  return lessonStats(progress, ALL_LESSONS);
}

/** 오늘까지 연속으로 학습한 일수 (오늘 미학습이면 어제부터 센다) */
export function streakDays(days) {
  const today = todayKey();
  let cursor = days[today] ? today : shiftKey(today, -1);
  let n = 0;
  while (days[cursor]) {
    n += 1;
    cursor = shiftKey(cursor, -1);
  }
  return n;
}

export const studyDayCount = (days) => Object.keys(days).length;

/** 오늘 복습 예정 카드 */
export const dueCards = (cards, onKey = todayKey()) => cards.filter((c) => c.due <= onKey);

export const unresolvedWrongs = (wrongs) => wrongs.filter((w) => !w.resolved);

/** 시험 정보가 있는 과목의 D-day 목록 (가까운 순)
 *  기본값은 아직 지나지 않은 시험만 — 날짜가 지난 시험은 목록에서 빠진다.
 *  지난 것까지 필요하면 { includePast: true } (설정 화면 등). */
export function examDdays(settings, { includePast = false } = {}) {
  const dates = settings.examDates || {};
  return SUBJECTS.filter((s) => dates[s.id])
    .map((s) => ({ subject: s, date: dates[s.id], dday: ddayFrom(dates[s.id]) }))
    .filter((e) => includePast || e.dday >= 0)
    .sort((a, b) => a.dday - b.dday);
}

/** 과목별 최근 모의고사 점수 추이 */
export function examTrend(attempts, subjectId = null) {
  return attempts
    .filter((a) => a.mode === "exam" && a.finishedAt && (!subjectId || a.subjectId === subjectId))
    .sort((a, b) => (a.startedAt < b.startedAt ? -1 : 1));
}

/** 마지막으로 학습한 레슨 (이어서 학습하기) */
export function lastStudied(progress) {
  const rows = Object.values(progress).filter((p) => p.updatedAt);
  if (rows.length === 0) return null;
  rows.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  return rows[0];
}

/** 과목 진행률 순위 — 대시보드 그리드용 */
export function subjectProgressList(progress) {
  return SUBJECTS.map((s) => ({ subject: s, ...subjectStats(progress, s.id) }));
}
