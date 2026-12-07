#!/usr/bin/env node
/**
 * 헤드리스 스모크 테스트.
 * jsdom + fake-indexeddb 위에서 앱을 실제로 렌더링하고 주요 라우트를 돌며
 * 콘솔 에러 없이 기대한 내용이 그려지는지 확인한다.
 *
 * Vite 의 ssrLoadModule 을 쓰기 때문에 import.meta.glob / JSX / CSS import 가 그대로 동작한다.
 *
 * 실행: node scripts/smoke-test.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { JSDOM } from "jsdom";
import { build } from "vite";
import react from "@vitejs/plugin-react";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* ── 1. 브라우저 환경 구성 ── */
const dom = new JSDOM(`<!doctype html><html><body><div id="root"></div></body></html>`, {
  url: "http://localhost/",
  pretendToBeVisual: true,
});

const { window } = dom;
global.window = window;
global.document = window.document;
// node 25 의 global.navigator 는 getter-only 라 defineProperty 로 덮어쓴다
Object.defineProperty(global, "navigator", { value: window.navigator, configurable: true, writable: true });
global.location = window.location;
global.history = window.history;
global.HTMLElement = window.HTMLElement;
global.Element = window.Element;
global.Node = window.Node;
global.Event = window.Event;
global.CustomEvent = window.CustomEvent;
global.getComputedStyle = window.getComputedStyle;
global.requestAnimationFrame = window.requestAnimationFrame;
global.cancelAnimationFrame = window.cancelAnimationFrame;
global.localStorage = window.localStorage;
global.Blob = window.Blob;
global.DOMParser = window.DOMParser;
global.XMLSerializer = window.XMLSerializer;
global.Text = window.Text;
global.Comment = window.Comment;
global.DocumentFragment = window.DocumentFragment;
global.MutationObserver = window.MutationObserver;
global.HashChangeEvent = window.HashChangeEvent;
window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
window.scrollTo = () => {};
// jsdom 은 캔버스를 그리지 못한다 — 브라우저 밖이라는 뜻으로 null 을 돌려준다 (필기장은 null 을 견딘다)
window.HTMLCanvasElement.prototype.getContext = () => null;
window.confirm = () => true;
global.IS_REACT_ACT_ENVIRONMENT = true;

const fakeIdb = await import("fake-indexeddb");
for (const [k, v] of Object.entries(fakeIdb)) {
  if (k === "default") continue;
  global[k] = v;
  window[k] = v;
}
global.indexedDB = fakeIdb.indexedDB;
window.indexedDB = fakeIdb.indexedDB;

/* 콘솔 에러 수집 */
const errors = [];
const origError = console.error;
console.error = (...args) => {
  const msg = args.map((a) => (a instanceof Error ? a.stack : String(a))).join(" ");
  errors.push(msg);
  origError("   [console.error]", msg.split("\n")[0]);
};

/* ── 2. 실제 프로덕션과 같은 파이프라인으로 번들을 만들어 jsdom 안에서 평가 ── */
console.log("번들 빌드 중…");
const result = await build({
  root,
  logLevel: "error",
  plugins: [react()],
  define: { "process.env.NODE_ENV": '"development"' },
  build: {
    write: false,
    minify: false,
    lib: {
      entry: path.join(root, "scripts", "smoke-entry.js"),
      formats: ["iife"],
      name: "SmokeApp",
      fileName: () => "smoke.js",
    },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const bundleCode = result[0].output.find((o) => o.type === "chunk").code;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = () => document.getElementById("root").textContent.replace(/\s+/g, " ");

let failures = 0;
const check = (name, cond, detail = "") => {
  if (cond) {
    console.log(`  ✓ ${name}`);
  } else {
    failures += 1;
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
};

try {
  vm.runInThisContext(bundleCode, { filename: "smoke-bundle.js" });
  const { React, createRoot, HashRouter, App, StudyProvider, loader, grading, srs, repo, backup, db } = globalThis.__smoke;

  /* ── 3. 순수 로직 검증 ── */
  console.log("\n[엔진]");
  const mcq = { id: "t1", type: "mcq", choices: ["a", "b", "c"], answer: [1] };
  check("mcq 정답 채점", grading.gradeItem(mcq, 1).correct === true);
  check("mcq 오답 채점", grading.gradeItem(mcq, 0).correct === false);
  check("빈 답안은 오답", grading.gradeItem(mcq, undefined).correct === false);

  const short = { id: "t2", type: "short", answer: ["65535"] };
  check("단답 공백/대소문자 정규화", grading.gradeItem(short, " 65535 ").correct === true);

  const num = { id: "t3", type: "numeric", answer: { value: 0.625, tol: 0.005 } };
  check("계산 문항 허용오차", grading.gradeItem(num, "0.627").correct === true);
  check("계산 문항 허용오차 초과", grading.gradeItem(num, "0.7").correct === false);

  const multi = { id: "t4", type: "multi", choices: ["a", "b", "c"], answer: [0, 2] };
  check("복수정답 순서 무관", grading.gradeItem(multi, [2, 0]).correct === true);

  const cloze = { id: "t5", type: "cloze", answer: ["RM|rate monotonic", "EDF"] };
  check("빈칸 복수 허용정답", grading.gradeItem(cloze, ["rate monotonic", "edf"]).correct === true);

  // 코드 조합: 조각 1,0 이 정답, 2 는 함정, 3 은 정답 조각과 글자가 같은 복제본
  const asm = {
    id: "t6", type: "assemble", template: "x = {{1}}\ny = {{2}}\n",
    tiles: ["a | b", "c", "a & b", "c"], answer: [0, 1], tests: [{ args: [], expect: 1 }],
  };
  check("코드 조합 정답", grading.gradeItem(asm, { slots: [0, 1] }).correct === true);
  check("코드 조합 — 글자가 같은 조각은 바꿔 끼워도 정답", grading.gradeItem(asm, { slots: [0, 3] }).correct === true);
  check("코드 조합 함정", grading.gradeItem(asm, { slots: [2, 1] }).correct === false);
  check("코드 조합 빈칸 남김", grading.gradeItem(asm, { slots: [0, null] }).correct === false);
  const sig = JSON.stringify([2, 1]);
  check(
    "코드 조합 — 지금 채운 그대로 테스트 전부 통과면 정답",
    grading.gradeItem(asm, { slots: [2, 1], run: { passed: 1, total: 1, sig } }).correct === true
  );
  check(
    "코드 조합 — 실행 뒤 조각을 바꾸면 실행 결과 무효",
    grading.gradeItem(asm, { slots: [2, 3], run: { passed: 1, total: 1, sig } }).correct === false
  );
  // 코드 빈칸: 공백·따옴표 무시, | 는 나누지 않음, 배열은 허용 정답 목록
  const fill = { id: "t7", type: "fillin", template: "{{1}}; {{2}}", answer: [["(p[0] << 8) | p[1]", "p[0] << 8 | p[1]"], "x == '-'"] };
  check("코드 빈칸 정답 (공백·따옴표 무시)", grading.gradeItem(fill, { slots: ["(p[0]<<8)|p[1]", 'x=="-"'] }).correct === true);
  check("코드 빈칸 허용 정답", grading.gradeItem(fill, { slots: ["p[0] << 8 | p[1]", "x == '-'"] }).correct === true);
  check("코드 빈칸 | 앞부분만 쓰면 오답", grading.gradeItem(fill, { slots: ["(p[0] << 8)", "x == '-'"] }).correct === false);

  let card = srs.newCard({ id: "t1" });
  card = srs.review(card, 4);
  check("SRS 첫 성공 → 1일 후", card.interval === 1, `interval=${card.interval}`);
  card = srs.review(card, 4);
  check("SRS 두 번째 성공 → 6일 후", card.interval === 6, `interval=${card.interval}`);
  const lapsed = srs.review(card, 0);
  check("SRS 실패 → 오늘 재출제", lapsed.interval === 0 && lapsed.lapses === 1);
  check("SRS 실패 시 ease 하락", lapsed.ease < card.ease);

  /* 모의고사 채점 — 과락 판정 */
  const exam = await loader.loadExam("ew-mock-01");
  check("모의고사 80문항 로드", exam.items.length === 80, `${exam.items.length}문항`);

  const allCorrect = Object.fromEntries(
    exam.items.map((it) => [it.id, it.type === "mcq" ? it.answer[0] : it.answer])
  );
  const perfect = grading.gradeExam(exam, allCorrect);
  check("만점 시 합격", perfect.passed === true && perfect.correct === 80);

  // s1 만 전부 틀리게 → 총점 75% 지만 과목 과락으로 불합격이어야 한다
  const sectionFail = { ...allCorrect };
  for (const it of exam.items) if (it.sectionId === "s1") sectionFail[it.id] = (it.answer[0] + 1) % 4;
  const failed = grading.gradeExam(exam, sectionFail);
  check(
    "총점 60% 이상이어도 과목 과락이면 불합격",
    failed.score >= 0.6 && failed.passed === false && failed.failedBySection === true,
    `score=${failed.score.toFixed(2)} passed=${failed.passed}`
  );

  /* ── 4. 콘텐츠 인덱스 ── */
  console.log("\n[콘텐츠]");
  // 과목 수는 콘텐츠가 늘 때마다 바뀌므로, 레지스트리에 등록된 수가 전부 로드됐는지로 확인한다
  const registryPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content/subjects.json");
  const registered = JSON.parse(fs.readFileSync(registryPath, "utf8")).subjects.length;
  check(
    "등록된 과목이 모두 로드됨",
    loader.SUBJECTS.length === registered,
    `로드 ${loader.SUBJECTS.length}개 / 등록 ${registered}개`
  );
  check("레슨 로드 가능", loader.ALL_LESSONS.length > 60, `${loader.ALL_LESSONS.length}개`);
  const lesson = loader.getLesson("la-vector");
  const body = await loader.loadLessonBody(lesson);
  check("레슨 본문 로드 + frontmatter 제거", body.length > 500 && !body.startsWith("---"));
  check("수식 포함 확인", body.includes("$"));
  const quiz = await loader.loadQuizItems("linear-algebra", "la-foundation");
  check("챕터 문제은행 로드", quiz.length >= 5, `${quiz.length}문항`);
  check("문항에 과목 컨텍스트 주입", quiz[0].subjectId === "linear-algebra");
  const itemIndex = await loader.loadItemIndex();
  check("전체 문항 인덱스 구축", itemIndex.size === loader.TOTALS.quizItems + loader.ALL_EXAMS.reduce((a, e) => a + e.itemCount, 0), `${itemIndex.size}개`);
  check("검색 동작", loader.searchIndex("고유값").length > 0);

  /* ── 5. 실제 렌더링 ── */
  console.log("\n[렌더링]");
  const { act } = React;
  const root = createRoot(document.getElementById("root"));

  await act(async () => {
    root.render(
      React.createElement(HashRouter, null, React.createElement(StudyProvider, null, React.createElement(App)))
    );
  });
  await act(async () => sleep(300));

  check("대시보드 렌더", text().includes("학습 관제"), text().slice(0, 120));
  check("과목 수 표시", text().includes(String(loader.TOTALS.subjects)));
  check("사이드바 그룹 렌더", text().includes("자격 · 시험") && text().includes("수학"));

  const routes = [
    ["#/s/linear-algebra", "선형대수학", "과목 홈"],
    ["#/s/linear-algebra/l/la-vector", "벡터공간", "레슨 뷰어"],
    ["#/quiz/linear-algebra/la-foundation", "연습문제", "퀴즈"],
    ["#/exam/ew-mock-01", "임베디드기사 필기 모의고사 1회", "모의고사 안내"],
    ["#/review", "복습", "복습 큐"],
    ["#/wrongs", "오답노트", "오답노트"],
    ["#/notes", "내 노트", "노트"],
    ["#/search", "검색", "검색"],
    ["#/settings", "백업", "설정"],
    ["#/career", "취업 실행 도구", "커리어"],
    ["#/s/embedded-career/l/ec-w01", "포인터", "이관된 레거시 레슨"],
    ["#/s/probability/l/pr-bayes", "베이즈", "확률론 레슨"],
    ["#/s/optimization/l/op-duality", "쌍대", "최적화 레슨"],
    ["#/s/graph-theory/l/gt-spectral", "라플라시안", "그래프 이론 레슨"],
    ["#/s/multivariable-calculus/l/mc-lagrange", "라그랑주", "다변수 미적분 레슨"],
    ["#/s/digital-logic/l/dg-number", "2의 보수", "디지털논리 기초 레슨"],
    ["#/s/digital-logic/l/dg-timing", "메타스테이빌리티", "디지털논리 심화 레슨"],
    ["#/s/digital-logic/l/dg-hdl", "always", "디지털논리 Verilog 레슨(코드블록)"],
    ["#/s/toeic/l/to-part7-strategy", "Part 7", "토익 레슨"],
    ["#/s/coding-test/l/ct-complexity", "시간복잡도", "코테 레슨"],
    ["#/quiz/coding-test/ct-practice-silver", "실행 & 채점", "코드 에디터 문항"],
    ["#/s/space-defense-code", "코드 실무", "우주·방산 과목 홈"],
    ["#/s/space-defense-code/l/sdc-telemetry-brief", "Space Packet", "우주·방산 브리핑 레슨"],
    ["#/quiz/space-defense-code/sdc-telemetry", "조각을 골라 끼우세요", "코드 조합 문항"],
    ["#/quiz/space-defense-code/sdc-cpp", "C++", "C++ 코드 조합 문항"],
    ["#/exam/to-rc-mock-01", "TOEIC RC 하프 모의고사", "토익 모의고사"],
    ["#/quiz/toeic/to-grammar", "연습문제", "토익 퀴즈"],
  ];

  for (const [hash, expect, label] of routes) {
    await act(async () => {
      window.location.hash = hash;
      window.dispatchEvent(new window.HashChangeEvent("hashchange"));
    });
    await act(async () => sleep(250));
    check(`${label} (${hash})`, text().includes(expect), `본문: ${text().slice(0, 100)}`);
  }

  /* 필기장 — 레슨 화면에서 열고 닫기 (jsdom 에는 캔버스 그리기가 없어 UI 골격만 확인) */
  await act(async () => {
    window.location.hash = "#/s/linear-algebra/l/la-vector";
    window.dispatchEvent(new window.HashChangeEvent("hashchange"));
  });
  await act(async () => sleep(250));
  const inkFab = document.querySelector(".notedock-fab.ink");
  check("레슨 화면에 필기 버튼", !!inkFab);
  if (inkFab) {
    await act(async () => inkFab.dispatchEvent(new window.MouseEvent("click", { bubbles: true })));
    await act(async () => sleep(200));
    check(
      "필기장 패널 열림 (도구·캔버스)",
      !!document.querySelector(".inkpanel canvas.live") && text().includes("필기장") && document.body.classList.contains("ink-open")
    );
    const dockBtn = () => document.querySelector(".ink-dock");
    await act(async () => dockBtn().dispatchEvent(new window.MouseEvent("click", { bubbles: true })));
    check(
      "필기장 아래 창 전환",
      !!document.querySelector(".inkpanel.ink-at-bottom") && document.body.classList.contains("ink-bottom") && !document.body.classList.contains("ink-side")
    );
    await act(async () => dockBtn().dispatchEvent(new window.MouseEvent("click", { bubbles: true })));
    check("필기장 옆 창 복귀", !!document.querySelector(".inkpanel.ink-at-side") && document.body.classList.contains("ink-side"));
    const closeBtn = document.querySelector(".ink-close");
    await act(async () => closeBtn?.dispatchEvent(new window.MouseEvent("click", { bubbles: true })));
    check("필기장 닫힘", !document.querySelector(".inkpanel") && !document.body.classList.contains("ink-open"));
  }

  /* ── 6. 학습 루프 (진행 저장 → 재조회) ── */
  console.log("\n[데이터 영속성]");
  await repo.setLessonProgress(lesson, "done");
  const progress = await repo.getAllProgress();
  check("레슨 완료 저장/조회", progress["la-vector"]?.status === "done");
  const days = await repo.getAllDays();
  check("완료 시 학습일 자동 기록", Object.values(days).some((d) => d.tags.includes("lesson")));

  const wrongItem = { ...quiz[0], subjectId: "linear-algebra" };
  await repo.recordWrong(wrongItem, 0);
  await repo.saveCard(srs.review(srs.newCard(wrongItem), 0));
  check("오답 기록", (await repo.getAllWrongs()).length === 1);
  check("오답 → 복습 큐 진입", (await repo.getDueCards()).length === 1);

  /* 필기장 — 인코딩 왕복 · 페이지 저장 · 지우개 판정 */
  const { ink } = globalThis.__smoke;
  const stroke = ink.newStroke("pen", "#22303C", 2.6, 100.25, 200.5, 0.42);
  for (let i = 1; i <= 40; i++) ink.addPoint(stroke, 100 + i * 3.1, 200 + Math.sin(i / 4) * 20, 0.3 + (i % 5) / 10);
  const roundTrip = ink.decodeStroke(JSON.parse(JSON.stringify(ink.encodeStroke(stroke))));
  const maxErr = roundTrip.pts.reduce((m, v, i) => Math.max(m, Math.abs(v - stroke.pts[i])), 0);
  check("필기 획 인코딩 왕복 (오차 ≤ 0.25 단위)", roundTrip.pts.length === stroke.pts.length && maxErr <= 0.25, `오차 ${maxErr}`);
  check("지우개가 획에 닿음/안 닿음 판정", ink.strokeHit(roundTrip, 103.1, 202, 5) && !ink.strokeHit(roundTrip, 500, 900, 5));
  await repo.saveInkPage("la-vector", 1, [ink.encodeStroke(stroke)], { subjectId: "linear-algebra" });
  await repo.saveInkPage("la-vector", 0, [ink.encodeStroke(stroke), ink.encodeStroke(stroke)], { subjectId: "linear-algebra" });
  const inkPages = await repo.getLessonInk("la-vector");
  check("필기 페이지 저장 → 레슨별 조회 (페이지 순)", inkPages.length === 2 && inkPages[0].page === 0 && inkPages[0].strokes.length === 2);
  await repo.saveInkPage("la-vector", 1, [], {});
  check("빈 페이지는 tombstone 으로 지워진다", (await repo.getLessonInk("la-vector")).length === 1);
  check("localStorage 미러에는 필기장을 넣지 않는다", !("ink" in (await backup.buildSnapshot({ skip: ["ink"] })).data));

  const snap = await backup.buildSnapshot();
  check("스냅샷 생성", snap.version === 4 && snap.data.progress.length === 1);

  const restored = await backup.importSnapshot(JSON.stringify(snap), { replace: true });
  check("스냅샷 재적재", restored.restored.progress === 1 && restored.legacy === false);
  check("스냅샷 재적재 후 필기 보존", restored.restored.ink === 1 && (await repo.getLessonInk("la-vector")).length === 1);
  const { ink: _dropInk, ...noInkData } = snap.data;
  await backup.importSnapshot({ ...snap, data: noInkData }, { replace: true });
  check("필기장 없는 옛 백업을 덮어써도 필기는 남는다", (await repo.getLessonInk("la-vector")).length === 1);

  /* 구버전 스냅샷 가져오기 */
  const legacySnap = {
    version: 3,
    checks: { w1t: true, w1x: true, w3t: true },
    memos: { w1: "포인터 정리 메모", w1q0: "면접 답변 초안" },
    days: { "2026-07-01": true },
    checkDates: { w1t: "2026-07-02" },
  };
  const legacyResult = await backup.importSnapshot(legacySnap, {});
  check("구버전 스냅샷 인식", legacyResult.legacy === true);
  const notesAfter = await repo.getAllNotes();
  check(
    "구버전 메모가 새 레슨 노트 id 로 이관",
    !!notesAfter["lesson:ec-w01"] && !!notesAfter["interview:ec-w01:0"],
    Object.keys(notesAfter).join(", ")
  );
  const progAfter = await repo.getAllProgress();
  check("구버전 체크가 새 레슨 완료로 이관", progAfter["ec-w01"]?.status === "done" && progAfter["ec-w03"]?.status === "done");

  /* ── 6-b. 기기 간 동기화 계층 ── */
  console.log("\n[동기화]");

  // 삭제는 tombstone 으로 남아야 다른 기기에서 되살아나지 않는다
  await repo.saveNote("sync-note", "지울 노트");
  await repo.saveNote("sync-note", "");
  const rawNotes = await db.dbGetAllRaw("notes");
  const tomb = rawNotes.find((r) => r.id === "sync-note");
  check("삭제가 tombstone 으로 남는다", tomb?.deleted === true && !!tomb.updatedAt);
  check("tombstone 은 화면 조회에서 제외된다", (await repo.getAllNotes())["sync-note"] === undefined);

  // 원격 병합 = updatedAt 이 큰 쪽이 이긴다 (Last-Write-Wins)
  await repo.saveNote("lww-note", "로컬 최신");
  const localNote = (await repo.getAllNotes())["lww-note"];
  await db.dbPutMany("notes", [{ ...localNote, text: "오래된 원격", updatedAt: "2000-01-01T00:00:00.000Z" }], {
    raw: true,
  });
  check("원격 병합 시 updatedAt 이 보존된다", (await repo.getAllNotes())["lww-note"]?.updatedAt === "2000-01-01T00:00:00.000Z");

  // 모든 쓰기에 updatedAt 이 찍혀야 변경 감지가 된다
  const attempt = await repo.createAttempt({ mode: "quiz", subjectId: "linear-algebra" });
  const updated = await repo.updateAttempt(attempt.id, { score: 80 });
  check("응시 기록 갱신 시 updatedAt 이 갱신된다", !!updated.updatedAt && updated.updatedAt >= attempt.updatedAt);
  await repo.setCareer("apps", [{ company: "테스트" }]);
  const careerRaw = (await db.dbGetAllRaw("career")).find((r) => r.id === "apps");
  check("커리어 데이터에 updatedAt 이 있다", !!careerRaw?.updatedAt);

  // 기기 전용 meta 는 동기화 대상에서 빠진다
  await repo.metaSetLocal("device-only", { a: 1 });
  const metaRaw = (await db.dbGetAllRaw("meta")).find((r) => r.id === "device-only");
  check("기기 전용 meta 는 local 표식이 붙고 updatedAt 이 없다", metaRaw?.local === true && !metaRaw.updatedAt);

  // 로컬 쓰기는 동기화 계층에 알림을 보내고, 원격 병합(raw)은 보내지 않는다
  let changeCount = 0;
  const off = db.onLocalChange(() => (changeCount += 1));
  await repo.saveNote("notify-note", "알림 확인");
  const afterLocal = changeCount;
  await db.dbPutMany("notes", [{ id: "remote-note", text: "원격", updatedAt: "2030-01-01T00:00:00.000Z" }], { raw: true });
  off();
  check("로컬 쓰기는 변경 알림을 보낸다", afterLocal === 1);
  check("원격 병합은 변경 알림을 보내지 않는다", changeCount === afterLocal);

  // 시험 날짜 — 과목별 독립 레코드여야 두 기기가 서로 다른 과목을 고쳐도 안 밀린다
  await repo.setExamDate("toeic", "2026-09-01");
  await repo.setExamDate("embedded-written", "2026-10-05");
  const dates = await repo.getExamDates();
  check("시험 날짜가 과목별로 저장된다", dates.toeic === "2026-09-01" && dates["embedded-written"] === "2026-10-05", JSON.stringify(dates));

  const dateRows = (await db.dbGetAllRaw("meta")).filter((r) => r.id.startsWith("exam-date:"));
  check("과목마다 별도 레코드 + 각자 updatedAt", dateRows.length === 2 && dateRows.every((r) => !!r.updatedAt));

  // 한 과목만 고쳐도 다른 과목 레코드는 건드리지 않는다 (통짜 settings 였을 때의 문제)
  const before = dateRows.find((r) => r.id === "exam-date:toeic").updatedAt;
  await repo.setExamDate("embedded-written", "2026-10-06");
  const afterRows = (await db.dbGetAllRaw("meta")).filter((r) => r.id.startsWith("exam-date:"));
  check(
    "한 과목 수정이 다른 과목 레코드를 건드리지 않는다",
    afterRows.find((r) => r.id === "exam-date:toeic").updatedAt === before
  );

  await repo.setExamDate("toeic", "");
  const cleared = (await db.dbGetAllRaw("meta")).find((r) => r.id === "exam-date:toeic");
  check("날짜를 비우면 tombstone 이 남아 삭제가 전파된다", cleared?.deleted === true);
  check("비운 날짜는 조회에서 빠진다", (await repo.getExamDates()).toeic === undefined);

  /* ── 7. 결과 ── */
  console.log("\n[콘솔 에러]");
  const realErrors = errors.filter(
    (e) => !e.includes("not wrapped in act") && !e.includes("Warning: ReactDOM.render")
  );
  check(`콘솔 에러 없음`, realErrors.length === 0, realErrors.slice(0, 3).join(" | "));
} catch (e) {
  failures += 1;
  console.log(`\n✗ 예외 발생:\n${e.stack}`);
}

console.log(failures === 0 ? "\n✓ 스모크 테스트 전부 통과" : `\n✖ 실패 ${failures}건`);
process.exit(failures === 0 ? 0 : 1);
