/**
 * 스냅샷 백업 — 전체 IndexedDB 내용을 JSON 한 덩어리로 내보내고 되돌린다.
 * 구버전(roadmap-v2, version ≤ 3) 스냅샷도 같은 경로로 가져올 수 있다.
 */
import { STORES, dbGetAllRaw, dbPutMany, dbClear } from "./db.js";
import { importLegacySnapshot } from "./migrate.js";

export const SNAPSHOT_VERSION = 4;
export const LOCAL_BACKUP_KEY = "study-hub-backup";

const STORE_LIST = Object.values(STORES);
const EPOCH = new Date(0).toISOString();

/** @param {{skip?: string[]}} opts skip — 빼고 담을 스토어 (localStorage 미러는 필기장을 뺀다) */
export async function buildSnapshot(opts = {}) {
  const skip = new Set(opts.skip || []);
  const data = {};
  for (const store of STORE_LIST) if (!skip.has(store)) data[store] = await dbGetAllRaw(store);
  return {
    app: "study-hub",
    version: SNAPSHOT_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export async function exportSnapshotFile() {
  const snap = await buildSnapshot();
  const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `study-hub-${snap.exportedAt.slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  return snap;
}

/**
 * 스냅샷을 가져온다.
 * @param {object|string} raw
 * @param {{replace?: boolean}} opts replace=true 면 기존 데이터를 지우고 덮어쓴다
 * @returns {Promise<{restored: object, legacy: boolean}>}
 */
export async function importSnapshot(raw, opts = {}) {
  const snap = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!snap || typeof snap !== "object") throw new Error("스냅샷 형식이 아닙니다.");

  // 구버전 스냅샷 (checks/memos/days 평면 구조)
  if (!snap.data && (snap.checks || snap.memos || snap.days)) {
    const counts = await importLegacySnapshot(snap, opts);
    return { restored: counts, legacy: true };
  }

  if (!snap.data) throw new Error("알 수 없는 스냅샷 구조입니다.");

  const restored = {};
  for (const store of STORE_LIST) {
    // 스냅샷에 아예 없는 스토어(예: 필기장 도입 전 백업)는 덮어쓰기 모드에서도 건드리지 않는다
    if (!(store in snap.data)) continue;
    const rows = (Array.isArray(snap.data[store]) ? snap.data[store] : []).map((r) =>
      // 동기화 도입 이전 스냅샷에는 updatedAt 이 없다 — 과거 시각으로 채워 최신 기록을 덮지 않게 한다
      r?.updatedAt ? r : { ...r, updatedAt: r?.startedAt || EPOCH }
    );
    if (opts.replace) await dbClear(store);
    await dbPutMany(store, rows, { raw: true });
    restored[store] = rows.filter((r) => !r?.deleted).length;
  }
  return { restored, legacy: false };
}

/**
 * localStorage 미러 백업 — 용량을 넘으면 조용히 건너뛴다.
 * 필기장은 금방 수 MB 가 돼 나머지 학습 기록까지 미러에서 밀어내므로 뺀다 (파일 백업·동기화에는 들어간다).
 */
export async function writeLocalBackup() {
  try {
    const snap = await buildSnapshot({ skip: [STORES.ink] });
    const json = JSON.stringify(snap);
    if (json.length > 4_000_000) return false; // localStorage 한계 방어
    localStorage.setItem(LOCAL_BACKUP_KEY, json);
    return true;
  } catch {
    return false;
  }
}

export function readLocalBackup() {
  try {
    const raw = localStorage.getItem(LOCAL_BACKUP_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
