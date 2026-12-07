#!/usr/bin/env node
/**
 * content/ 를 스캔해 src/generated/content-index.json 을 만든다.
 * 본문은 넣지 않는다 — frontmatter/메타만 담아 초기 번들을 가볍게 유지하고,
 * 레슨 본문·문제은행·모의고사는 런타임에 지연 로딩한다(src/content/loader.js).
 *
 * predev / prebuild 에서 자동 실행된다.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readContent } from "./lib/content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "src", "generated");
const outFile = path.join(outDir, "content-index.json");

const { index, errors, warnings } = readContent(root);

for (const w of warnings) console.warn(`  ⚠ ${w}`);

if (errors.length > 0) {
  console.error(`\n✖ 콘텐츠 오류 ${errors.length}건 — 인덱스를 생성하지 않았습니다.`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(index, null, 2) + "\n");

const t = index.totals;
console.log(
  `✓ content-index.json — 과목 ${t.subjects} · 레슨 ${t.lessons} · 문항 ${t.quizItems} · 모의고사 ${t.exams} · 총 ${Math.round(t.minutes / 60)}시간`
);
