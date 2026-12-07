/**
 * 도메인 저장소 — 화면은 여기만 호출하고 db.js 를 직접 쓰지 않는다.
 */
import { STORES, dbGet, dbGetAll, dbPut, dbPutMany, dbDelete, dbGetByIndex, metaGet, metaSet, metaSetLocal } from "./db.js";
import { todayKey } from "../lib/date.js";

export const PROGRESS = { NONE: "none", LEARNING: "learning", DONE: "done" };

const now = () => new Date().toISOString();
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

/* ── 학습 진행 ── */
export async function getAllProgress() {
  const rows = await dbGetAll(STORES.progress);
  return Object.fromEntries(rows.map((r) => [r.id, r]));
}

export async function setLessonProgress(lesson, status) {
  const rec = {
    id: lesson.id,
    status,
    subjectId: lesson.subjectId,
    chapterId: lesson.chapterId,
    updatedAt: now(),
  };
  await dbPut(STORES.progress, rec);
  if (status === PROGRESS.DONE) await markDay(todayKey(), "lesson");
  return rec;
}

/* ── 노트 ── */
export async function getAllNotes() {
  const rows = await dbGetAll(STORES.notes);
  return Object.fromEntries(rows.map((r) => [r.id, r]));
}

export async function getNote(targetId) {
  return (await dbGet(STORES.notes, targetId)) || null;
}

export async function saveNote(targetId, text, extra = {}) {
  if (!text.trim()) {
    await dbDelete(STORES.notes, targetId);
    return null;
  }
  const rec = { id: targetId, text, updatedAt: now(), kind: "lesson", ...extra };
  await dbPut(STORES.notes, rec);
  return rec;
}

/* ── 필기장 (레슨별 손글씨 페이지) ── */
/**
 * 페이지마다 레코드를 따로 둔다 — Firestore 문서 한도(1MiB)를 페이지 단위로 지키고,
 * 두 기기에서 서로 다른 페이지를 고쳐도 레코드 단위 LWW 에서 한쪽이 밀리지 않는다.
 */
export const inkPageId = (lessonId, page) => `${lessonId}#${page}`;

/** 레슨의 필기 페이지들을 페이지 번호 순으로 */
export async function getLessonInk(lessonId) {
  const rows = await dbGetByIndex(STORES.ink, "lessonId", IDBKeyRange.only(lessonId));
  return rows.sort((a, b) => a.page - b.page);
}

/** strokes 는 인코딩된 획 배열. 비어 있으면 tombstone 으로 지운다 (저장된 적 없으면 아무것도 안 씀). */
export async function saveInkPage(lessonId, page, strokes, extra = {}) {
  const id = inkPageId(lessonId, page);
  if (strokes.length === 0) {
    if (await dbGet(STORES.ink, id)) await dbDelete(STORES.ink, id);
    return null;
  }
  const rec = { id, lessonId, page, v: 1, strokes, ...extra, updatedAt: now() };
  await dbPut(STORES.ink, rec);
  return rec;
}

/* ── 학습 캘린더 ── */
export async function getAllDays() {
  const rows = await dbGetAll(STORES.days);
  return Object.fromEntries(rows.map((r) => [r.id, r]));
}

/** 그날에 활동 태그를 추가한다 (lesson | quiz | exam | review) */
export async function markDay(dateKey, tag) {
  const cur = (await dbGet(STORES.days, dateKey)) || { id: dateKey, tags: [] };
  if (tag && !cur.tags.includes(tag)) cur.tags = [...cur.tags, tag];
  cur.updatedAt = now();
  await dbPut(STORES.days, cur);
  return cur;
}

/** 캘린더에서 수동 토글 — 태그 없이 '공부함' 표시만 켜고 끈다 */
export async function toggleDay(dateKey) {
  const cur = await dbGet(STORES.days, dateKey);
  if (cur && cur.manual) {
    if (cur.tags.length === 0) {
      await dbDelete(STORES.days, dateKey);
      return null;
    }
    const next = { ...cur, manual: false, updatedAt: now() };
    await dbPut(STORES.days, next);
    return next;
  }
  const next = { id: dateKey, tags: cur?.tags || [], manual: true, updatedAt: now() };
  await dbPut(STORES.days, next);
  return next;
}

/* ── SRS 카드 ── */
export async function getAllCards() {
  return dbGetAll(STORES.srs);
}

export async function getDueCards(onKey = todayKey()) {
  return dbGetByIndex(STORES.srs, "due", IDBKeyRange.upperBound(onKey));
}

export async function getCard(itemId) {
  return (await dbGet(STORES.srs, itemId)) || null;
}

export async function saveCard(card) {
  const rec = { ...card, updatedAt: now() };
  await dbPut(STORES.srs, rec);
  return rec;
}

export async function saveCards(cards) {
  const stamp = now();
  await dbPutMany(
    STORES.srs,
    cards.map((c) => ({ ...c, updatedAt: stamp }))
  );
}

export async function deleteCard(itemId) {
  await dbDelete(STORES.srs, itemId);
}

/* ── 오답노트 ── */
export async function getAllWrongs() {
  return dbGetAll(STORES.wrongs);
}

export async function recordWrong(item, given) {
  const cur = (await dbGet(STORES.wrongs, item.id)) || { id: item.id, count: 0 };
  const rec = {
    ...cur,
    count: cur.count + 1,
    given,
    subjectId: item.subjectId ?? cur.subjectId ?? null,
    chapterId: item.chapterId ?? cur.chapterId ?? null,
    lessonId: item.lessonId ?? cur.lessonId ?? null,
    lastWrongAt: now(),
    updatedAt: now(),
    resolved: false,
  };
  await dbPut(STORES.wrongs, rec);
  return rec;
}

export async function resolveWrong(itemId, resolved = true) {
  const cur = await dbGet(STORES.wrongs, itemId);
  if (!cur) return null;
  const rec = { ...cur, resolved, resolvedAt: resolved ? now() : null, updatedAt: now() };
  await dbPut(STORES.wrongs, rec);
  return rec;
}

export async function deleteWrong(itemId) {
  await dbDelete(STORES.wrongs, itemId);
}

/* ── 응시 기록 ── */
export async function getAllAttempts() {
  const rows = await dbGetAll(STORES.attempts);
  return rows.sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));
}

export async function getAttempt(id) {
  return (await dbGet(STORES.attempts, id)) || null;
}

export async function createAttempt(data) {
  const rec = { id: uid("at"), startedAt: now(), finishedAt: null, ...data, updatedAt: now() };
  await dbPut(STORES.attempts, rec);
  return rec;
}

export async function updateAttempt(id, patch) {
  const cur = await dbGet(STORES.attempts, id);
  if (!cur) return null;
  const rec = { ...cur, ...patch, updatedAt: now() };
  await dbPut(STORES.attempts, rec);
  return rec;
}

export async function deleteAttempt(id) {
  await dbDelete(STORES.attempts, id);
}

/* ── 진행 중인 시험 세션 (새로고침 복구용) ── */
const SESSION_KEY = (examId) => `exam-session:${examId}`;

// 진행 중 세션은 기기별 임시 상태라 동기화하지 않는다.
export const loadExamSession = (examId) => metaGet(SESSION_KEY(examId), null);
export const saveExamSession = (examId, session) => metaSetLocal(SESSION_KEY(examId), session);
export const clearExamSession = (examId) => dbDelete(STORES.meta, SESSION_KEY(examId), { hard: true });

/* ── 커리어 데이터 (지원 CRM / KPI / 코테 로그) ── */
export async function getCareer(key, fallback) {
  const row = await dbGet(STORES.career, key);
  return row === undefined ? fallback : row.value;
}

export async function setCareer(key, value) {
  await dbPut(STORES.career, { id: key, value, updatedAt: now() });
  return value;
}

/* ── 시험 날짜 ── */
/**
 * 과목별로 레코드를 나눠 둔다.
 * settings 한 덩어리에 담으면 레코드 단위 LWW 에서 한쪽 기기의 수정이 통째로 밀린다
 * (기기 A 가 토익 날짜, 기기 B 가 정보처리 날짜를 넣으면 나중에 저장한 쪽만 남음).
 */
const EXAM_DATE_PREFIX = "exam-date:";
const EXAM_DATES_SPLIT_FLAG = "exam-dates-split";
const examDateKey = (subjectId) => `${EXAM_DATE_PREFIX}${subjectId}`;

export async function getExamDates() {
  const rows = await dbGetAll(STORES.meta);
  const out = {};
  for (const r of rows) {
    if (!r.id?.startsWith(EXAM_DATE_PREFIX) || !r.value) continue;
    out[r.id.slice(EXAM_DATE_PREFIX.length)] = r.value;
  }
  return out;
}

export async function setExamDate(subjectId, date) {
  if (!date) {
    // tombstone 으로 지워야 "날짜 비움" 도 다른 기기에 전파된다
    await dbDelete(STORES.meta, examDateKey(subjectId));
    return null;
  }
  await metaSet(examDateKey(subjectId), date);
  return date;
}

/** settings.examDates 한 덩어리를 과목별 레코드로 쪼갠다 — 기기당 1회. */
export async function splitExamDatesIfNeeded() {
  if (await metaGet(EXAM_DATES_SPLIT_FLAG)) return false;
  const settings = (await metaGet("settings", {})) || {};
  const existing = await getExamDates();
  let moved = 0;
  for (const [subjectId, date] of Object.entries(settings.examDates || {})) {
    if (!date || existing[subjectId]) continue;
    await metaSet(examDateKey(subjectId), date);
    moved += 1;
  }
  await metaSetLocal(EXAM_DATES_SPLIT_FLAG, { at: now(), moved });
  return moved > 0;
}

/* ── 설정 ── */
export { metaGet, metaSet, metaSetLocal };
export const uidFor = uid;
