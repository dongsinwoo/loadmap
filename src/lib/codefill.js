/**
 * 코드 빈칸 문항(assemble · fillin) 공용 로직 — 화면·채점·검증 스크립트가 함께 쓴다.
 *
 * template 안의 {{1}}, {{2}} … 가 빈칸이다 (1부터). 같은 번호를 두 번 쓰지 않는다.
 *
 *   assemble : 아래 보기 조각(tiles)을 골라 빈칸에 끼운다. answer[i] = 정답 조각 인덱스 (또는 인덱스 배열)
 *   fillin   : 빈칸에 직접 입력한다.                   answer[i] = "정답" 또는 ["정답", "다른 정답"]
 *              (코드에는 | 가 흔하므로 cloze 와 달리 "a|b" 로 나누지 않는다)
 *
 * 답안(given) 형식: { slots: [...], run?: { passed, total, sig } }
 *   slots[i] — assemble 은 조각 인덱스(없으면 null), fillin 은 입력 문자열
 *   run      — 파이썬 테스트를 돌린 결과. sig 는 돌릴 당시의 slots 서명이라, 돌린 뒤 바꾸면 무효가 된다.
 */

const SLOT_RE = /\{\{(\d+)\}\}/g;

/** 템플릿을 [{text} | {slot: 0부터}] 조각으로 나눈다 */
export function parseTemplate(template) {
  const parts = [];
  let last = 0;
  for (const m of String(template).matchAll(SLOT_RE)) {
    if (m.index > last) parts.push({ text: template.slice(last, m.index) });
    parts.push({ slot: Number(m[1]) - 1 });
    last = m.index + m[0].length;
  }
  if (last < template.length) parts.push({ text: template.slice(last) });
  return parts;
}

export function slotCount(template) {
  return [...String(template).matchAll(SLOT_RE)].length;
}

/** 빈칸 i 에 들어간 글자 (조각 텍스트 또는 입력값) */
export function slotText(item, slots, i) {
  const v = slots?.[i];
  if (item.type === "assemble") return Number.isInteger(v) ? String(item.tiles[v] ?? "") : "";
  return v == null ? "" : String(v);
}

/**
 * 빈칸을 채운 전체 코드. 여러 줄짜리 조각은 빈칸이 놓인 줄의 들여쓰기를 이어받는다.
 * @param {(i:number)=>string} fill
 */
export function buildCode(template, fill) {
  let out = "";
  for (const p of parseTemplate(template)) {
    if (p.text != null) {
      out += p.text;
      continue;
    }
    const indent = (out.slice(out.lastIndexOf("\n") + 1).match(/^[ \t]*/) || [""])[0];
    out += String(fill(p.slot)).replace(/\n/g, `\n${indent}`);
  }
  return out;
}

export const filledCode = (item, slots) => buildCode(item.template, (i) => slotText(item, slots, i));

/** 모범 답안으로 채운 코드 */
export function answerCode(item) {
  return buildCode(item.template, (i) => firstAnswer(item, i));
}

export function firstAnswer(item, i) {
  const a = item.answer[i];
  if (item.type === "assemble") return String(item.tiles[Array.isArray(a) ? a[0] : a] ?? "");
  return String(Array.isArray(a) ? a[0] : a);
}

/** fillin 빈칸 i 의 허용 정답들 */
const accepted = (a) => (Array.isArray(a) ? a : [a]).map(String);

/** 코드 비교용 정규화 — 공백은 의미가 없다고 보고 지우고, 따옴표 종류는 같게 본다 */
export const normCode = (s) => String(s ?? "").replace(/\s+/g, "").replace(/'/g, '"');

/** 빈칸 i 가 정답인가 */
export function slotOk(item, slots, i) {
  const a = item.answer[i];
  const v = slots?.[i];
  if (item.type === "assemble") {
    if (!Number.isInteger(v)) return false;
    // 글자가 같은 조각은 서로 바꿔 끼워도 정답이다
    const want = (Array.isArray(a) ? a : [a]).map((k) => normCode(item.tiles[k]));
    return want.includes(normCode(item.tiles[v]));
  }
  const got = normCode(v);
  return got !== "" && accepted(a).some((x) => normCode(x) === got);
}

export const slotsSig = (slots) => JSON.stringify(slots ?? []);

/** 다 채웠는가 */
export function allFilled(item, slots) {
  const n = item.answer.length;
  for (let i = 0; i < n; i++) {
    const v = slots?.[i];
    if (item.type === "assemble" ? !Number.isInteger(v) : !String(v ?? "").trim()) return false;
  }
  return true;
}

/** 문항 id 로 정해지는 섞인 순서 — 매번 같은 순서지만 정답 순서가 드러나지 않는다 */
export function tileOrder(item) {
  const idx = (item.tiles || []).map((_, i) => i);
  let h = 2166136261;
  for (const ch of String(item.id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  for (let i = idx.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}
