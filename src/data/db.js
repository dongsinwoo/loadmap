/**
 * IndexedDB 접근 계층 (idb 래퍼).
 * 모든 스토어는 keyPath "id" 인 인라인 키를 쓴다 — 레코드가 곧 {id, ...} 형태.
 *
 * 기기 간 동기화(Firestore) 전제 두 가지:
 *  1) 모든 레코드에 updatedAt(ISO) 이 있다 — 변경 감지·충돌 해소(Last-Write-Wins) 기준.
 *  2) 삭제는 하드 삭제가 아니라 tombstone({deleted:true}) 이다 — 안 그러면 다른 기기에서 되살아난다.
 * 읽기 헬퍼가 tombstone 을 걸러내므로 화면 코드는 이 사실을 몰라도 된다.
 */
import { openDB } from "idb";

export const DB_NAME = "study-hub";
export const DB_VERSION = 3;

export const STORES = {
  meta: "meta", // { id, value }            — 설정·마지막 위치·스키마 버전
  progress: "progress", // { id: lessonId, status, updatedAt, subjectId, chapterId }
  notes: "notes", // { id: targetId, text, updatedAt, kind, subjectId }
  srs: "srs", // { id: itemId, ease, interval, due, reps, lapses, ... }
  attempts: "attempts", // { id, mode, examId, subjectId, startedAt, score, ... }
  wrongs: "wrongs", // { id: itemId, count, lastWrongAt, resolved, subjectId }
  days: "days", // { id: "YYYY-MM-DD", tags: [], note }
  career: "career", // { id: "apps"|"outcomes"|"coteLog", value }
  ink: "ink", // { id: "lessonId#page", lessonId, subjectId, page, strokes } — v3, 레슨별 필기장
};

const BACKFILL_FLAG = "schema-backfill-v2";
const OPEN_TIMEOUT_MS = 15_000;

let openPromise = null;
let dbPromise = null;

/** 스키마 생성만 담당 — 업그레이드 트랜잭션 안에서는 절대 await 하지 않는다. */
function createStores(db) {
  if (!db.objectStoreNames.contains(STORES.meta)) db.createObjectStore(STORES.meta, { keyPath: "id" });

  if (!db.objectStoreNames.contains(STORES.progress)) {
    const s = db.createObjectStore(STORES.progress, { keyPath: "id" });
    s.createIndex("subjectId", "subjectId");
    s.createIndex("updatedAt", "updatedAt");
  }
  if (!db.objectStoreNames.contains(STORES.notes)) {
    const s = db.createObjectStore(STORES.notes, { keyPath: "id" });
    s.createIndex("subjectId", "subjectId");
    s.createIndex("updatedAt", "updatedAt");
  }
  if (!db.objectStoreNames.contains(STORES.srs)) {
    const s = db.createObjectStore(STORES.srs, { keyPath: "id" });
    s.createIndex("due", "due");
    s.createIndex("subjectId", "subjectId");
  }
  if (!db.objectStoreNames.contains(STORES.attempts)) {
    const s = db.createObjectStore(STORES.attempts, { keyPath: "id" });
    s.createIndex("startedAt", "startedAt");
    s.createIndex("examId", "examId");
    s.createIndex("subjectId", "subjectId");
  }
  if (!db.objectStoreNames.contains(STORES.wrongs)) {
    const s = db.createObjectStore(STORES.wrongs, { keyPath: "id" });
    s.createIndex("lastWrongAt", "lastWrongAt");
    s.createIndex("subjectId", "subjectId");
  }
  if (!db.objectStoreNames.contains(STORES.days)) db.createObjectStore(STORES.days, { keyPath: "id" });
  if (!db.objectStoreNames.contains(STORES.career)) db.createObjectStore(STORES.career, { keyPath: "id" });
  if (!db.objectStoreNames.contains(STORES.ink)) {
    const s = db.createObjectStore(STORES.ink, { keyPath: "id" });
    s.createIndex("lessonId", "lessonId");
    s.createIndex("updatedAt", "updatedAt");
  }
}

function openRaw() {
  if (openPromise) return openPromise;

  const opened = openDB(DB_NAME, DB_VERSION, {
    // await 를 쓰지 않는다 — WebKit 은 await 경계에서 versionchange 트랜잭션을 비활성화해
    // 업그레이드가 그대로 멈춰버린다. 데이터 보정은 연 뒤에 별도 트랜잭션으로 한다.
    upgrade: createStores,

    // 다른 탭이 구버전 DB 를 붙잡고 있으면 업그레이드가 무한 대기한다.
    blocked() {
      console.warn("[db] 다른 탭이 이전 버전을 사용 중이라 업그레이드가 대기 중입니다.");
    },
    // 이 탭이 다른 탭의 업그레이드를 막고 있는 경우 — 붙잡지 말고 놓아준다.
    blocking() {
      console.warn("[db] 새 버전이 열리려 합니다. 이 탭의 연결을 닫습니다.");
      openPromise = null;
      dbPromise = null;
      opened.then((db) => db.close()).catch(() => {});
    },
    terminated() {
      openPromise = null;
      dbPromise = null;
    },
  });

  // 영원히 멈춰 있느니 명확한 오류로 끝내는 편이 낫다 (화면이 안내 문구를 띄운다)
  openPromise = Promise.race([
    opened,
    new Promise((_, reject) =>
      setTimeout(
        () =>
          reject(
            new Error("저장소를 여는 데 실패했습니다. 이 사이트를 열어둔 다른 탭을 모두 닫고 새로고침해 주세요.")
          ),
        OPEN_TIMEOUT_MS
      )
    ),
  ]);

  return openPromise;
}

/**
 * v1 → v2 데이터 보정 — updatedAt 이 없는 레코드에 과거 시각을 채운다.
 * 업그레이드 트랜잭션 밖에서 스토어별 짧은 트랜잭션으로 돌린다.
 * 과거 시각이어야 다른 기기의 최신 기록을 덮어쓰지 않는다.
 */
async function backfillTimestamps(db) {
  const done = await db.get(STORES.meta, BACKFILL_FLAG);
  if (done) return;

  const stamp = new Date(0).toISOString();
  for (const name of Object.values(STORES)) {
    if (name === STORES.meta) continue; // meta 는 기기별 값이라 동기화 대상이 아니다
    const rows = await db.getAll(name);
    const missing = rows.filter((r) => r && !r.updatedAt);
    if (missing.length === 0) continue;
    const tx = db.transaction(name, "readwrite");
    await Promise.all([
      ...missing.map((r) => tx.store.put({ ...r, updatedAt: r.startedAt || stamp })),
      tx.done,
    ]);
  }
  await db.put(STORES.meta, { id: BACKFILL_FLAG, value: { at: new Date().toISOString() }, local: true });
}

export function getDB() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await openRaw();
      try {
        await backfillTimestamps(db);
      } catch (e) {
        // 보정에 실패해도 앱은 열려야 한다 — 다음 실행에서 다시 시도한다
        console.error("[db] updatedAt 보정 실패", e);
      }
      return db;
    })().catch((e) => {
      dbPromise = null; // 새로고침 없이도 다시 시도할 수 있게 한다
      throw e;
    });
  }
  return dbPromise;
}

/* ── 변경 알림 — 동기화 계층이 구독해 푸시 시점을 잡는다 ── */
const listeners = new Set();

export function onLocalChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** 로컬(=이 기기 사용자) 이 일으킨 쓰기만 알린다. 원격 병합 쓰기는 알리지 않는다. */
function emitChange() {
  for (const fn of listeners) {
    try {
      fn();
    } catch {
      /* 구독자 오류가 저장을 막지 않는다 */
    }
  }
}

const now = () => new Date().toISOString();

/** 원격에서 받은 레코드를 그대로 넣을 때 updatedAt 을 건드리지 않기 위한 표식 */
const RAW = { raw: true };

/* ── 범용 헬퍼 ── */
export async function dbGet(store, id) {
  const row = await (await getDB()).get(store, id);
  return row?.deleted ? undefined : row;
}

export async function dbGetAll(store) {
  const rows = await (await getDB()).getAll(store);
  return rows.filter((r) => !r?.deleted);
}

/** tombstone 포함 전량 — 동기화·백업 전용 */
export async function dbGetAllRaw(store) {
  return (await getDB()).getAll(store);
}

export async function dbPut(store, record, opts = {}) {
  const db = await getDB();
  const rec = opts.raw ? record : { ...record, updatedAt: record.updatedAt || now() };
  await db.put(store, rec);
  if (!opts.raw) emitChange();
  return rec;
}

export async function dbPutMany(store, records, opts = {}) {
  if (records.length === 0) return;
  const db = await getDB();
  const stamp = now();
  const rows = opts.raw ? records : records.map((r) => ({ ...r, updatedAt: r.updatedAt || stamp }));
  const tx = db.transaction(store, "readwrite");
  await Promise.all([...rows.map((r) => tx.store.put(r)), tx.done]);
  if (!opts.raw) emitChange();
}

/**
 * 삭제 = tombstone 쓰기. 원본 필드는 버리고 {id, deleted, updatedAt} 만 남긴다.
 * @param {{hard?: boolean}} opts hard=true 면 tombstone 없이 진짜 지운다 (동기화 대상 아님)
 */
export async function dbDelete(store, id, opts = {}) {
  const db = await getDB();
  if (opts.hard) {
    await db.delete(store, id);
    return;
  }
  const prev = await db.get(store, id);
  const keep = prev?.subjectId ? { subjectId: prev.subjectId } : {};
  await db.put(store, { id, ...keep, deleted: true, updatedAt: now() });
  emitChange();
}

export async function dbClear(store) {
  await (await getDB()).clear(store);
}

export async function dbCount(store) {
  return (await getDB()).count(store);
}

/** 인덱스 범위 조회 — 예: dbGetByIndex("srs", "due", IDBKeyRange.upperBound(todayKey)) */
export async function dbGetByIndex(store, index, range) {
  const rows = await (await getDB()).getAllFromIndex(store, index, range);
  return rows.filter((r) => !r?.deleted);
}

/* ── meta 편의 함수 ── */
export async function metaGet(key, fallback = null) {
  const row = await dbGet(STORES.meta, key);
  return row === undefined ? fallback : row.value;
}

export async function metaSet(key, value) {
  await dbPut(STORES.meta, { id: key, value });
  return value;
}

/** 이 기기에서만 쓰는 meta (동기화·변경알림 제외) — 동기화 커서, 마이그레이션 플래그 등 */
export async function metaSetLocal(key, value) {
  await dbPut(STORES.meta, { id: key, value, local: true }, RAW);
  return value;
}
