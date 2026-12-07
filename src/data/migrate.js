/**
 * 구버전(52주 로드맵, localStorage "roadmap-v2") 데이터를 새 IndexedDB 로 흡수한다.
 *
 * 원칙: localStorage 원본은 절대 지우지 않는다. 롤백 시 이전 버전이 그대로 동작해야 한다.
 * 한 번 흡수하면 meta 에 플래그를 남겨 재실행하지 않는다.
 */
import { STORES, dbPutMany, metaGet, metaSet, metaSetLocal } from "./db.js";
import legacyMap from "./legacy-map.json";

const LEGACY_KEY = "roadmap-v2";
const LEGACY_BACKUP_KEY = "roadmap-v2-backup";
export const MIGRATED_FLAG = "legacy-migrated";

const now = () => new Date().toISOString();

/** 구버전 체크 키 → 새 레슨 id. 매핑이 없으면 null. */
const mapCheck = (key) => legacyMap.checks?.[key] || null;

/** 구버전 메모 키 → { id, lessonId, kind }. 매핑이 없으면 legacy: 접두사로 보존. */
function mapMemo(key) {
  const m = legacyMap.memos?.[key];
  if (!m) return { id: `legacy:${key}`, lessonId: null, kind: "legacy" };
  return typeof m === "string" ? { id: m, lessonId: null, kind: "lesson" } : m;
}

/** localStorage 에서 구버전 스냅샷을 읽는다 (primary → backup) */
export function readLegacyLocal() {
  for (const key of [LEGACY_KEY, LEGACY_BACKUP_KEY]) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
      /* 다음 키 시도 */
    }
  }
  return null;
}

/**
 * 구버전 스냅샷 객체를 새 스토어에 적재한다.
 * @param {object} snap { checks, memos, days, checkDates, planStart, apps, outcomes, coteLog }
 */
export async function importLegacySnapshot(snap, opts = {}) {
  const counts = { progress: 0, notes: 0, days: 0, career: 0, unmapped: 0 };
  const stamp = now();

  // 체크 → 진행상태 (매핑된 레슨만; 매핑 없는 키는 meta 에 원본 보존)
  const progress = [];
  const unmapped = {};
  for (const [key, on] of Object.entries(snap.checks || {})) {
    if (!on) continue;
    const lessonId = mapCheck(key);
    if (!lessonId) {
      unmapped[key] = true;
      continue;
    }
    progress.push({
      id: lessonId,
      status: "done",
      subjectId: "embedded-career",
      chapterId: null,
      updatedAt: snap.checkDates?.[key] ? `${snap.checkDates[key]}T00:00:00.000Z` : stamp,
    });
  }
  await dbPutMany(STORES.progress, progress);
  counts.progress = progress.length;
  counts.unmapped = Object.keys(unmapped).length;
  if (counts.unmapped > 0) await metaSet("legacy-unmapped-checks", unmapped);

  // 메모 → 노트
  const notes = Object.entries(snap.memos || {})
    .filter(([, text]) => typeof text === "string" && text.trim())
    .map(([key, text]) => {
      const m = mapMemo(key);
      return {
        id: m.id,
        text,
        kind: m.kind,
        lessonId: m.lessonId,
        subjectId: "embedded-career",
        updatedAt: stamp,
        legacyKey: key,
      };
    });
  await dbPutMany(STORES.notes, notes);
  counts.notes = notes.length;

  // 학습일 + 체크 날짜 → 캘린더
  const dayMap = new Map();
  for (const key of Object.keys(snap.days || {})) {
    if (snap.days[key]) dayMap.set(key, { id: key, tags: [], manual: true, updatedAt: stamp });
  }
  for (const dateKey of Object.values(snap.checkDates || {})) {
    if (!dateKey) continue;
    const cur = dayMap.get(dateKey) || { id: dateKey, tags: [], updatedAt: stamp };
    if (!cur.tags.includes("lesson")) cur.tags.push("lesson");
    dayMap.set(dateKey, cur);
  }
  await dbPutMany(STORES.days, [...dayMap.values()]);
  counts.days = dayMap.size;

  // 커리어 데이터는 구조 그대로 이관
  const career = [];
  if (Array.isArray(snap.apps)) career.push({ id: "apps", value: snap.apps });
  if (snap.outcomes) career.push({ id: "outcomes", value: snap.outcomes });
  if (Array.isArray(snap.coteLog)) career.push({ id: "coteLog", value: snap.coteLog });
  await dbPutMany(STORES.career, career);
  counts.career = career.length;

  if (snap.planStart) await metaSet("legacy-plan-start", snap.planStart);
  if (!opts.skipFlag) await metaSetLocal(MIGRATED_FLAG, { at: stamp, counts });

  return counts;
}

/**
 * 앱 시작 시 1회 호출 — 구버전 localStorage 가 있고 아직 흡수하지 않았다면 가져온다.
 * @returns {Promise<null|object>} 흡수한 경우 건수, 아니면 null
 */
export async function runLegacyMigrationIfNeeded() {
  if (await metaGet(MIGRATED_FLAG)) return null;
  const snap = readLegacyLocal();
  if (!snap) {
    await metaSetLocal(MIGRATED_FLAG, { at: now(), counts: null, reason: "구버전 데이터 없음" });
    return null;
  }
  return importLegacySnapshot(snap);
}
