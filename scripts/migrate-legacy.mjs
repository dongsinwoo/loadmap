#!/usr/bin/env node
/**
 * 구버전 52주 로드맵(src/legacy/roadmap-legacy.jsx 의 데이터 상수)을
 * content/embedded-career/** 마크다운으로 이관한다.
 *
 *  - PHASES  → 챕터 4개
 *  - WEEKS   → 레슨 52개 (주차 개념 제거, 순서만 유지)
 *  - DETAIL/EXTRA/FIG → 레슨 본문
 *  - PROJECTS/MILESTONES → "실행 계획" 챕터의 레슨 2개
 *  - 동시에 src/data/legacy-map.json 을 갱신해 기존 체크/메모가 새 id 로 이어지게 한다.
 *
 * 실행: node scripts/migrate-legacy.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LEGACY = path.join(root, "src", "legacy", "roadmap-legacy.jsx");
const OUT_DIR = path.join(root, "content", "embedded-career");
const MAP_FILE = path.join(root, "src", "data", "legacy-map.json");

/* ── 1. 레거시 데이터 상수만 뽑아 임시 모듈로 평가 ── */
const DATA_START = "const PHASES = ["; // 이 줄부터
const DATA_END = "const TASK_KEYS ="; // 이 줄 직전까지

const src = fs.readFileSync(LEGACY, "utf8");
const from = src.indexOf(DATA_START);
const to = src.indexOf(DATA_END);
if (from === -1 || to === -1) {
  console.error("✖ 레거시 파일에서 데이터 구간을 찾지 못했습니다. 파일이 바뀌었는지 확인하세요.");
  process.exit(1);
}

const tmpFile = path.join(root, "node_modules", ".legacy-data.mjs");
fs.writeFileSync(
  tmpFile,
  src.slice(from, to) + "\nexport { PHASES, WEEKS, DETAIL, EXTRA, FIG, PROJECTS, MILESTONES };\n"
);
const { PHASES, WEEKS, DETAIL, EXTRA, FIG, PROJECTS, MILESTONES } = await import(pathToFileURL(tmpFile).href);
fs.rmSync(tmpFile, { force: true });

/* ── 2. 헬퍼 ── */
const pad = (n) => String(n).padStart(2, "0");
const lessonId = (w) => `ec-w${pad(w)}`;
const chapterId = (p) => `ec-part${p}`;
const LEVEL_BY_PHASE = { 1: "basic", 2: "core", 3: "core", 4: "advanced" };

/** 여러 줄 문자열을 마크다운 문단으로 안전하게 정리 */
const para = (s) => String(s || "").trim();

const section = (title, body) => (body && body.trim() ? `## ${title}\n\n${body.trim()}\n` : "");

const bullets = (arr) => (arr || []).map((x) => `- ${para(x)}`).join("\n");

const figBlock = (key) => {
  const svg = FIG[key];
  if (!svg) return "";
  return `<figure>\n${svg.trim()}\n</figure>\n`;
};

/* ── 3. 주차 → 레슨 마크다운 ── */
function buildWeekBody(w) {
  const d = DETAIL[w.w] || {};
  const e = EXTRA[w.w] || {};
  const parts = [];

  if (d.ov) parts.push(`> ${para(d.ov)}\n`);

  const figs = [e.fig, e.fig2].filter(Boolean).map(figBlock).join("\n");
  if (figs) parts.push(figs);

  if (d.pts?.length) parts.push(section("핵심 개념", bullets(d.pts)));

  if (d.dp?.length)
    parts.push(
      section(
        "심화 포인트",
        d.dp.map((x) => `> **심화** ${para(x)}`).join("\n>\n")
      )
    );

  if (e.deep?.length)
    parts.push(
      section(
        "깊이 보기",
        e.deep.map((x) => `### ${para(x.h)}\n\n${para(x.b)}`).join("\n\n")
      )
    );

  const practice = [w.x && `**실습 과제** — ${para(w.x)}`, w.c && `**코딩테스트** — ${para(w.c)}`, d.ct && para(d.ct)]
    .filter(Boolean)
    .join("\n\n");
  if (practice) parts.push(section("실습 · 코딩테스트", practice));

  if (e.probs?.length)
    parts.push(
      section(
        "연습문제",
        e.probs
          .map((p, i) => {
            const lines = [`### ${i + 1}. ${para(p.t)}`, "", para(p.d)];
            if (p.io) lines.push("", `\`${para(p.io)}\``);
            if (p.hint) lines.push("", `<details><summary>💡 힌트</summary>\n\n${para(p.hint)}\n\n</details>`);
            return lines.join("\n");
          })
          .join("\n\n")
      )
    );

  if (d.iq?.length)
    parts.push(
      section(
        "면접 질문",
        d.iq.map((q, i) => `${i + 1}. ${para(q)}`).join("\n") +
          "\n\n*아래 노트 칸에 자기 언어로 답변을 적어두면 면접 직전에 그대로 복습할 수 있습니다.*"
      )
    );

  if (d.res) parts.push(section("참고자료", para(d.res)));

  return parts.join("\n");
}

const estimateMinutes = (w) => {
  const e = EXTRA[w.w] || {};
  return 30 + (e.deep?.length || 0) * 10 + (e.probs?.length || 0) * 10;
};

/* ── 4. 파일 쓰기 ── */
fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const legacyMap = { note: "구버전 52주 로드맵 키 → 새 콘텐츠 id 매핑", generatedAt: new Date().toISOString(), checks: {}, memos: {} };
const chapters = [];

for (const ph of PHASES) {
  const cid = chapterId(ph.id);
  const dir = path.join(OUT_DIR, cid);
  fs.mkdirSync(dir, { recursive: true });

  const weeks = WEEKS.filter((w) => w.p === ph.id);
  weeks.forEach((w, i) => {
    const id = lessonId(w.w);
    const fm = [
      "---",
      `id: ${id}`,
      `title: ${JSON.stringify(w.t)}`,
      `level: ${LEVEL_BY_PHASE[ph.id] || "core"}`,
      `minutes: ${estimateMinutes(w)}`,
      `tags: [${ph.name.split("—")[1]?.trim().split(/[·,]/).map((t) => JSON.stringify(t.trim())).filter((t) => t !== '""').join(", ") || ""}]`,
      `summary: ${JSON.stringify(w.x || "")}`,
      "---",
      "",
    ].join("\n");

    fs.writeFileSync(path.join(dir, `${pad(i + 1)}-${id}.md`), fm + buildWeekBody(w));

    for (const k of ["t", "x", "c"]) legacyMap.checks[`w${w.w}${k}`] = id;
    legacyMap.memos[`w${w.w}`] = { id: `lesson:${id}`, lessonId: id, kind: "lesson" };
    (DETAIL[w.w]?.iq || []).forEach((_, qi) => {
      legacyMap.memos[`w${w.w}q${qi}`] = { id: `interview:${id}:${qi}`, lessonId: id, kind: "interview" };
    });
    (EXTRA[w.w]?.probs || []).forEach((_, pi) => {
      legacyMap.memos[`w${w.w}p${pi}`] = { id: `problem:${id}:${pi}`, lessonId: id, kind: "problem" };
    });
  });

  chapters.push({ id: cid, title: `${ph.label}. ${ph.name}`, desc: `구버전 ${ph.range}` });
}

/* 실행 계획 챕터 — 포트폴리오 / 마일스톤 */
const planDir = path.join(OUT_DIR, "ec-plan");
fs.mkdirSync(planDir, { recursive: true });

const projectBody = PROJECTS.map(
  (p) => `### ${para(p.name)}\n\n**목표** — ${para(p.target)}\n\n${para(p.desc)}\n`
).join("\n");
fs.writeFileSync(
  path.join(planDir, "01-ec-portfolio.md"),
  `---\nid: ec-portfolio\ntitle: "포트폴리오 프로젝트 4종"\nlevel: advanced\nminutes: 40\ntags: ["포트폴리오"]\n---\n\n` +
    `> 이력서에 쓸 수 있는 형태로 남기는 것이 목적이다. 각 프로젝트는 README 5섹션 · 핵심 수치 1개 · 데모 · 아키텍처 그림 · GitHub 공개를 채운 상태를 "완료"로 본다.\n\n` +
    figBlock("portfolio") +
    "\n" +
    projectBody
);

const msBody = MILESTONES.map((m) => `- **${para(m.when)}** — ${para(m.txt)}`).join("\n");
fs.writeFileSync(
  path.join(planDir, "02-ec-milestones.md"),
  `---\nid: ec-milestones\ntitle: "마일스톤 타임라인"\nlevel: core\nminutes: 15\ntags: ["계획"]\n---\n\n` +
    `> 구버전 로드맵이 잡아둔 목표 시점이다. 시간 제약을 없앤 지금은 "순서"의 참고자료로 쓴다.\n\n${msBody}\n`
);

chapters.push({ id: "ec-plan", title: "실행 계획", desc: "포트폴리오 프로젝트와 마일스톤" });

/* subject.json 갱신 */
const subjectFile = path.join(OUT_DIR, "subject.json");
fs.writeFileSync(
  subjectFile,
  JSON.stringify(
    {
      title: "임베디드 취업 로드맵",
      tagline: "기존 52주 커리큘럼을 주차 제약 없이 재편성한 실행 트랙",
      about:
        "이전 버전의 52주 로드맵(C/C++·Linux·RTOS·드라이버·포트폴리오·면접)을 시간 제약 없는 챕터 구조로 이관한 것이다. 챕터 순서는 학습 난이도 순이며, 언제 해도 된다. 각 레슨의 면접 질문은 하단 노트에 답을 적어두면 그대로 면접 대비 자료가 된다.",
      chapters,
    },
    null,
    2
  ) + "\n"
);

fs.writeFileSync(MAP_FILE, JSON.stringify(legacyMap, null, 2) + "\n");

console.log(
  `✓ 이관 완료 — 레슨 ${WEEKS.length + 2}개 · 챕터 ${chapters.length}개\n` +
    `  체크 매핑 ${Object.keys(legacyMap.checks).length}건 · 메모 매핑 ${Object.keys(legacyMap.memos).length}건`
);
