/**
 * 문항 채점 — 순수 함수만 둔다 (저장/부수효과 없음).
 *
 * 답안(given) 형식
 *   mcq    : number            선택한 인덱스
 *   multi  : number[]          선택한 인덱스 집합 (순서 무관)
 *   order  : number[]          나열한 인덱스 순서 (순서 중요)
 *   short  : string
 *   cloze  : string[]          빈칸 순서대로
 *   numeric: number | string
 *   code   : string            자가채점 대상
 *   assemble·fillin : { slots, run? }  코드 빈칸 (src/lib/codefill.js)
 */

import { slotOk, slotsSig, firstAnswer } from "../lib/codefill.js";

/** 단답 비교용 정규화: 공백 축약, 소문자, 양끝 구두점 제거 */
export function normalize(s) {
  return String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[.,;:'"()[\]]+|[.,;:'"()[\]]+$/g, "");
}

const sameSet = (a, b) => {
  const A = new Set(a);
  const B = new Set(b);
  return A.size === B.size && [...A].every((x) => B.has(x));
};

const sameOrder = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * @returns {{correct: boolean|null, detail?: any}} correct=null 이면 자가채점 필요(code)
 */
export function gradeItem(item, given) {
  if (given === undefined || given === null || given === "") return { correct: false, empty: true };

  switch (item.type) {
    case "mcq":
      return { correct: Number(given) === item.answer[0] };

    case "multi":
      return { correct: Array.isArray(given) && sameSet(given, item.answer) };

    case "order":
      return { correct: Array.isArray(given) && sameOrder(given, item.answer) };

    case "numeric": {
      const v = typeof given === "number" ? given : Number(String(given).replace(/,/g, ""));
      if (!Number.isFinite(v)) return { correct: false };
      const tol = item.answer.tol ?? 0;
      return { correct: Math.abs(v - item.answer.value) <= tol };
    }

    case "short":
      return { correct: item.answer.some((a) => normalize(a) === normalize(given)) };

    case "cloze": {
      const arr = Array.isArray(given) ? given : [given];
      const each = item.answer.map((a, i) => {
        const accepted = String(a).split("|"); // "값1|값2" 로 복수 정답 허용
        return accepted.some((x) => normalize(x) === normalize(arr[i]));
      });
      return { correct: each.every(Boolean), detail: each };
    }

    case "code": {
      // 테스트케이스가 있으면 러너 결과로 자동 채점, 없으면 모범답안 대조 자가채점
      if (!Array.isArray(item.tests) || item.tests.length === 0) return { correct: null };
      const total = item.tests.length;
      const passed = Number(given?.passed) || 0;
      return { correct: !!given?.ran && passed === total, detail: { passed, total } };
    }

    case "assemble":
    case "fillin": {
      const slots = Array.isArray(given?.slots) ? given.slots : [];
      const each = item.answer.map((_, i) => slotOk(item, slots, i));
      let correct = each.every(Boolean);
      // 모범답안과 다르게 채웠어도, 지금 채운 그대로 테스트를 전부 통과했다면 정답으로 인정한다
      const tests = Array.isArray(item.tests) ? item.tests.length : 0;
      const run = given?.run;
      if (!correct && tests > 0 && run && run.total === tests && run.passed === tests && run.sig === slotsSig(slots)) {
        correct = true;
      }
      return { correct, detail: each };
    }

    default:
      return { correct: false };
  }
}

/** 문항 배열 + 답안맵을 한 번에 채점 */
export function gradeAll(items, answers) {
  const results = {};
  let correct = 0;
  let graded = 0;
  for (const item of items) {
    const r = gradeItem(item, answers[item.id]);
    results[item.id] = r;
    if (r.correct === true) correct += 1;
    if (r.correct !== null) graded += 1;
  }
  return { results, correct, graded, total: items.length, score: graded ? correct / graded : 0 };
}

/**
 * 모의고사 채점 — 섹션별 점수와 과락 판정까지.
 * scoring: { passTotal: 0.6, perSectionCutoff: true, scaledTable?: [[정답수, 환산점]] }
 */
export function gradeExam(exam, answers) {
  const { results, correct, total } = gradeAll(exam.items, answers);

  const sections = (exam.sections || []).map((s) => {
    const items = exam.items.filter((i) => i.sectionId === s.id);
    const got = items.filter((i) => results[i.id]?.correct === true).length;
    const ratio = items.length ? got / items.length : 0;
    const cutoff = s.cutoff ?? null;
    return {
      ...s,
      itemCount: items.length,
      correct: got,
      ratio,
      failed: cutoff != null && ratio < cutoff,
    };
  });

  const scoring = exam.scoring || { passTotal: 0.6 };
  const ratio = total ? correct / total : 0;
  const anySectionFailed = scoring.perSectionCutoff && sections.some((s) => s.failed);
  const passed = ratio >= (scoring.passTotal ?? 0.6) && !anySectionFailed;

  const scaled = scoring.scaledTable ? lookupScaled(scoring.scaledTable, correct) : null;

  return {
    results,
    correct,
    total,
    score: ratio,
    sections,
    passed,
    failedBySection: anySectionFailed,
    scaled,
  };
}

/** [[정답수, 환산점], ...] 오름차순 표에서 선형 조회 */
function lookupScaled(table, correct) {
  let out = table[0]?.[1] ?? 0;
  for (const [n, v] of table) {
    if (correct >= n) out = v;
  }
  return out;
}

/** 사용자에게 보여줄 정답 문자열 */
export function formatAnswer(item) {
  switch (item.type) {
    case "mcq":
      return `${item.answer[0] + 1}번`;
    case "multi":
      return item.answer.map((i) => `${i + 1}번`).join(", ");
    case "order":
      return item.answer.map((i) => `${i + 1}`).join(" → ");
    case "numeric":
      return `${item.answer.value}${item.answer.tol ? ` (±${item.answer.tol})` : ""}`;
    case "short":
      return item.answer.join(" 또는 ");
    case "cloze":
      return item.answer.map((a, i) => `(${i + 1}) ${String(a).split("|")[0]}`).join(", ");
    case "assemble":
    case "fillin":
      return item.answer.map((_, i) => `(${i + 1}) ${firstAnswer(item, i).replace(/\s*\n\s*/g, " ⏎ ")}`).join("  ");
    case "code":
      return Array.isArray(item.tests) && item.tests.length ? `테스트 ${item.tests.length}개 전부 통과` : item.model;
    default:
      return "";
  }
}
