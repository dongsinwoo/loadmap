#!/usr/bin/env node
/** content/ 스키마 검증. 오류가 있으면 종료 코드 1. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readContent } from "./lib/content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { index, errors, warnings } = readContent(root);

for (const w of warnings) console.warn(`⚠ ${w}`);
for (const e of errors) console.error(`✖ ${e}`);

const t = index.totals;
console.log(
  `\n과목 ${t.subjects} · 레슨 ${t.lessons} · 문항 ${t.quizItems} · 모의고사 ${t.exams}` +
    ` — 경고 ${warnings.length} · 오류 ${errors.length}`
);

process.exit(errors.length > 0 ? 1 : 0);
