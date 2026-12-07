/**
 * 기기 간 동기화 — IndexedDB(로컬 원본) ↔ Firestore(미러).
 *
 * 설계 원칙
 *  - 오프라인 우선: 화면은 언제나 로컬 IndexedDB 를 읽고 쓴다. 동기화는 뒤에서 돈다.
 *  - 레코드 단위 Last-Write-Wins: updatedAt(ISO 문자열) 이 큰 쪽이 이긴다.
 *  - 삭제는 tombstone({deleted:true}) 으로 전파된다 (db.js 참고).
 *  - 문서 본문은 JSON 문자열로 저장한다 — 중첩 배열 등 Firestore 제약을 우회하고
 *    스키마가 바뀌어도 동기화 계층을 고칠 일이 없다.
 *
 * Firestore 경로: users/{uid}/{store}/{encodeURIComponent(id)}
 */
import { STORES, dbGetAllRaw, dbPutMany, metaGet, metaSetLocal, onLocalChange } from "./db.js";
import { getFirebase, isFirebaseConfigured } from "./firebase.js";

const STORE_LIST = Object.values(STORES);
const BATCH_LIMIT = 400; // Firestore 배치 상한 500 — 여유를 둔다
const BATCH_BYTES = 6_000_000; // 요청 크기 상한 10MiB — 여유를 둔다
const SKEW_MS = 5 * 60 * 1000; // 기기 간 시계 오차 보정용 되감기 폭
const PUSH_DEBOUNCE_MS = 4000;
const POLL_MS = 60_000;
const EPOCH = new Date(0).toISOString();

const cursorKey = (uid) => `sync-cursor:${uid}`;

/* ── 외부에 노출하는 상태 ── */
let state = {
  configured: isFirebaseConfigured,
  status: isFirebaseConfigured ? "loading" : "unconfigured", // unconfigured|loading|signed-out|idle|syncing|error
  user: null, // { uid, email, displayName }
  lastSyncAt: null,
  error: null,
};

const subscribers = new Set();

export function getSyncState() {
  return state;
}

export function subscribeSync(fn) {
  subscribers.add(fn);
  fn(state);
  return () => subscribers.delete(fn);
}

function setState(patch) {
  state = { ...state, ...patch };
  for (const fn of subscribers) {
    try {
      fn(state);
    } catch {
      /* 구독자 오류는 동기화를 막지 않는다 */
    }
  }
}

/* ── 커서 (기기별 로컬 값 — 동기화 대상 아님) ── */
async function readCursor(uid) {
  return (await metaGet(cursorKey(uid), null)) || { lastPull: null, lastPush: null };
}

async function writeCursor(uid, cursor) {
  await metaSetLocal(cursorKey(uid), cursor);
}

/** 다음 동기화에서 전량 밀어올리고 전량 받아오게 한다 (스냅샷 가져오기 직후 등) */
export async function markFullResync() {
  if (!state.user) return;
  await writeCursor(state.user.uid, { lastPull: null, lastPush: null });
}

/* ── 문서 ↔ 레코드 변환 ── */
const toDoc = (record) => ({
  id: record.id,
  updatedAt: record.updatedAt,
  deleted: Boolean(record.deleted),
  payload: JSON.stringify(record),
});

function fromDoc(data) {
  try {
    const rec = JSON.parse(data.payload);
    return rec && typeof rec === "object" ? rec : null;
  } catch {
    return null;
  }
}

/** 동기화 대상 레코드인지 — updatedAt 이 있고, 기기 전용 표식이 없어야 한다 */
const syncable = (r) => Boolean(r?.id && r?.updatedAt && !r.local);

/* ── 밀어올리기 ── */
async function push(fb, uid, cursor) {
  const { storeMod, db } = fb;
  const since = cursor.lastPush;
  let maxSeen = since || EPOCH;
  let count = 0;

  for (const store of STORE_LIST) {
    const rows = (await dbGetAllRaw(store)).filter(syncable).filter((r) => !since || r.updatedAt >= since);
    // 개수 상한과 함께 용량 상한으로도 끊는다 — 필기장 페이지는 문서 하나가 수백 KB 라
    // 개수만 보면 요청 한도(10MiB)를 넘긴다.
    let batch = null;
    let inBatch = 0;
    let bytes = 0;
    for (const row of rows) {
      const docData = toDoc(row);
      const size = docData.payload.length + 200;
      if (batch && (inBatch >= BATCH_LIMIT || bytes + size > BATCH_BYTES)) {
        await batch.commit();
        count += inBatch;
        batch = null;
      }
      if (!batch) {
        batch = storeMod.writeBatch(db);
        inBatch = 0;
        bytes = 0;
      }
      batch.set(storeMod.doc(db, "users", uid, store, encodeURIComponent(row.id)), docData);
      inBatch += 1;
      bytes += size;
      if (row.updatedAt > maxSeen) maxSeen = row.updatedAt;
    }
    if (batch) {
      await batch.commit();
      count += inBatch;
    }
  }
  return { count, maxSeen };
}

/* ── 받아오기 ── */
async function pull(fb, uid, cursor) {
  const { storeMod, db } = fb;
  // 시계가 뒤처진 기기가 남긴 기록을 놓치지 않도록 되감아서 조회한다
  const since = cursor.lastPull ? new Date(new Date(cursor.lastPull).getTime() - SKEW_MS).toISOString() : null;
  let maxSeen = cursor.lastPull || EPOCH;
  let merged = 0;

  for (const store of STORE_LIST) {
    const col = storeMod.collection(db, "users", uid, store);
    const q = since ? storeMod.query(col, storeMod.where("updatedAt", ">=", since)) : storeMod.query(col);
    const snap = await storeMod.getDocs(q);
    if (snap.empty) continue;

    const local = new Map((await dbGetAllRaw(store)).map((r) => [r.id, r]));
    const winners = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data?.updatedAt > maxSeen) maxSeen = data.updatedAt;
      const remote = fromDoc(data);
      if (!remote) return;
      const cur = local.get(remote.id);
      if (!cur || remote.updatedAt > cur.updatedAt) winners.push(remote);
    });

    if (winners.length > 0) {
      // raw — 원격 updatedAt 을 그대로 보존하고 변경 이벤트도 울리지 않는다
      await dbPutMany(store, winners, { raw: true });
      merged += winners.length;
    }
  }
  return { merged, maxSeen };
}

/* ── 동기화 실행 ── */
let running = null;
let onMergedCallback = null;

export async function syncNow({ silent = false } = {}) {
  if (!state.user) return null;
  if (running) return running; // 중복 실행 방지 — 진행 중인 것을 그대로 돌려준다

  running = (async () => {
    if (!silent) setState({ status: "syncing", error: null });
    try {
      const fb = await getFirebase();
      const uid = state.user.uid;
      const cursor = await readCursor(uid);

      const pushed = await push(fb, uid, cursor);
      const pulled = await pull(fb, uid, cursor);

      await writeCursor(uid, { lastPush: pushed.maxSeen, lastPull: pulled.maxSeen });
      const lastSyncAt = new Date().toISOString();
      setState({ status: "idle", lastSyncAt, error: null });

      if (pulled.merged > 0 && onMergedCallback) await onMergedCallback();
      return { pushed: pushed.count, merged: pulled.merged };
    } catch (e) {
      console.error("[sync]", e);
      setState({ status: "error", error: describeError(e) });
      return null;
    } finally {
      running = null;
    }
  })();

  return running;
}

function describeError(e) {
  const code = e?.code || "";
  if (code.includes("permission-denied")) return "권한이 없습니다 — Firestore 보안 규칙을 확인하세요.";
  if (code.includes("unavailable") || code.includes("network")) return "네트워크에 연결할 수 없습니다.";
  if (code.includes("popup-closed") || code.includes("cancelled")) return "로그인이 취소되었습니다.";
  return e?.message || "동기화에 실패했습니다.";
}

/* ── 로그인 · 로그아웃 ── */
export async function signIn() {
  const { auth, authMod } = await getFirebase();
  const provider = new authMod.GoogleAuthProvider();
  try {
    await authMod.signInWithPopup(auth, provider);
  } catch (e) {
    // 모바일 브라우저·인앱 브라우저는 팝업을 막는다 — 리다이렉트로 우회
    const code = e?.code || "";
    if (code.includes("popup-blocked") || code.includes("operation-not-supported") || code.includes("cancelled-popup")) {
      await authMod.signInWithRedirect(auth, provider);
      return;
    }
    setState({ status: "signed-out", error: describeError(e) });
    throw e;
  }
}

export async function signOutSync() {
  const { auth, authMod } = await getFirebase();
  await authMod.signOut(auth);
}

/* ── 시동 ── */
let started = false;

/**
 * 앱 시작 시 1회 호출.
 * @param {{onMerged?: () => Promise<void>}} opts onMerged — 원격 변경을 로컬에 반영한 뒤 호출 (화면 갱신용)
 */
export async function initSync(opts = {}) {
  if (started || !isFirebaseConfigured) {
    if (!isFirebaseConfigured) setState({ status: "unconfigured" });
    return;
  }
  started = true;
  onMergedCallback = opts.onMerged || null;

  const { auth, authMod } = await getFirebase();
  await authMod.getRedirectResult(auth).catch(() => {});

  authMod.onAuthStateChanged(auth, (user) => {
    if (!user) {
      setState({ status: "signed-out", user: null, lastSyncAt: null });
      return;
    }
    setState({
      status: "idle",
      user: { uid: user.uid, email: user.email, displayName: user.displayName },
      error: null,
    });
    syncNow();
  });

  // 로컬 쓰기 → 디바운스 후 밀어올리기
  let timer = null;
  onLocalChange(() => {
    if (!state.user) return;
    clearTimeout(timer);
    timer = setTimeout(() => syncNow({ silent: true }), PUSH_DEBOUNCE_MS);
  });

  // 탭 복귀 · 온라인 복귀 · 주기적 폴링
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") syncNow({ silent: true });
  });
  window.addEventListener("online", () => syncNow({ silent: true }));
  setInterval(() => {
    if (document.visibilityState === "visible") syncNow({ silent: true });
  }, POLL_MS);

  // 탭을 닫기 전 마지막 밀어올리기 시도
  window.addEventListener("pagehide", () => {
    if (state.user) syncNow({ silent: true });
  });
}
