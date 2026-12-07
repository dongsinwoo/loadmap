#!/usr/bin/env node
/**
 * v1 → v2 스키마 업그레이드 검증.
 *
 * 배경: 업그레이드 트랜잭션 안에서 await 를 연달아 쓰면 WebKit 이 트랜잭션을
 * 비활성화해 openDB 가 영영 resolve 되지 않았다 (모바일에서 "불러오는 중" 화면에 갇힘).
 * 그래서 보정 로직을 업그레이드 밖으로 뺐다.
 *
 * 주의: fake-indexeddb 는 WebKit 의 그 동작을 재현하지 않는다 — 예전 코드도 여기서는
 * 통과한다. 즉 이 테스트는 그 회귀를 잡아주지 못하며, **보정 결과의 정확성**
 * (어떤 레코드에 어떤 updatedAt 이 들어가는지, 기존 값이 보존되는지)을 지키는 용도다.
 * WebKit 쪽 회귀는 실기기에서 확인할 수밖에 없다.
 *
 * 실행: node scripts/test-db-upgrade.mjs
 */
import "fake-indexeddb/auto";
import { openDB } from "idb";

let failures = 0;
const check = (name, cond, detail = "") => {
  console.log(`  ${cond ? "✓" : "✗"} ${name}${cond ? "" : ` — ${detail}`}`);
  if (!cond) failures += 1;
};

console.log("\n[스키마 업그레이드 v1 → v2]");

/* ── 1. 구버전(v1) DB 를 만들고 updatedAt 없는 레코드를 심는다 ── */
const v1 = await openDB("study-hub", 1, {
  upgrade(db) {
    db.createObjectStore("meta", { keyPath: "id" });
    for (const name of ["progress", "notes", "srs", "wrongs", "days", "career"]) {
      db.createObjectStore(name, { keyPath: "id" });
    }
    const at = db.createObjectStore("attempts", { keyPath: "id" });
    at.createIndex("startedAt", "startedAt");
  },
});
await v1.put("progress", { id: "la-vector", status: "done" }); // updatedAt 없음
await v1.put("notes", { id: "lesson:la-vector", text: "예전 노트" }); // updatedAt 없음
await v1.put("attempts", { id: "at-1", startedAt: "2026-01-02T03:04:05.000Z", score: 70 });
await v1.put("career", { id: "apps", value: [{ company: "예전" }] });
await v1.put("days", { id: "2026-01-02", tags: ["lesson"], updatedAt: "2026-01-02T00:00:00.000Z" });
v1.close();

/* ── 2. 앱과 같은 경로로 v2 를 연다 (멈추면 여기서 타임아웃) ── */
const db = await import("../src/data/db.js");

const opened = await Promise.race([
  db.getDB(),
  new Promise((_, reject) => setTimeout(() => reject(new Error("openDB 가 10초 안에 끝나지 않음")), 10_000)),
]).catch((e) => e);

check("업그레이드가 멈추지 않고 끝난다", !(opened instanceof Error), opened?.message);
if (opened instanceof Error) {
  console.log(`\n✖ 실패 ${failures}건`);
  process.exit(1);
}
check(`DB 버전이 최신(${db.DB_VERSION})으로 올라간다`, opened.version === db.DB_VERSION && db.DB_VERSION >= 3);
check("필기장 스토어(ink)가 생긴다", opened.objectStoreNames.contains("ink"));

/* ── 3. updatedAt 보정 결과 ── */
const progress = await db.dbGet("progress", "la-vector");
check("updatedAt 없던 레코드에 값이 채워진다", !!progress?.updatedAt, JSON.stringify(progress));
check(
  "보정 값은 과거 시각이라 다른 기기 최신 기록을 덮지 않는다",
  progress.updatedAt === new Date(0).toISOString(),
  progress.updatedAt
);

const attempt = await db.dbGet("attempts", "at-1");
check("응시 기록은 startedAt 을 updatedAt 으로 쓴다", attempt?.updatedAt === "2026-01-02T03:04:05.000Z", attempt?.updatedAt);

const day = await db.dbGet("days", "2026-01-02");
check("이미 updatedAt 이 있던 레코드는 그대로 둔다", day?.updatedAt === "2026-01-02T00:00:00.000Z", day?.updatedAt);

check("기존 데이터가 보존된다", progress.status === "done" && (await db.dbGet("career", "apps"))?.value?.[0]?.company === "예전");

/* ── 4. 보정은 한 번만 돈다 ── */
const raw = await db.dbGetAllRaw("meta");
const flag = raw.find((r) => r.id === "schema-backfill-v2");
check("보정 완료 플래그가 남는다", !!flag && flag.local === true);

/* ── 5. 보정 후에는 모든 레코드가 동기화 가능하다 ── */
const noStamp = [];
for (const name of ["progress", "notes", "srs", "attempts", "wrongs", "days", "career"]) {
  for (const r of await db.dbGetAllRaw(name)) if (!r.updatedAt) noStamp.push(`${name}/${r.id}`);
}
check("updatedAt 없는 레코드가 남지 않는다", noStamp.length === 0, noStamp.join(", "));

console.log(failures === 0 ? "\n✓ 업그레이드 테스트 통과" : `\n✖ 실패 ${failures}건`);
process.exit(failures === 0 ? 0 : 1);
