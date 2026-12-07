/** 이직 실행 도구 — CRM / Outcome / Q허브 / 코테로그 상수·헬퍼 */

export const APP_STAGES = [
  { id: "watch", label: "관심" },
  { id: "applied", label: "서류" },
  { id: "coding", label: "코테" },
  { id: "interview", label: "면접" },
  { id: "offer", label: "오퍼" },
  { id: "reject", label: "불합격" },
  { id: "withdraw", label: "철회" },
];

export const COTE_RESULTS = ["AC", "WA", "TLE", "MLE", "RE", "풀이중"];
export const COTE_TIERS = ["미설정", "브론즈", "실버", "골드5", "골드4", "골드3", "골드2", "골드1", "플래티넘"];
export const ENG_LEVELS = ["미응시", "IM1", "IM2", "IM3", "IH", "AL"];

export const PJ_CHECKS = [
  { id: "readme", label: "README 5섹션" },
  { id: "metric", label: "핵심 수치 1개" },
  { id: "demo", label: "데모·GIF" },
  { id: "arch", label: "아키텍처 그림" },
  { id: "github", label: "GitHub 공개" },
];

/** 면접 Q 분야 — 주차 범위로 분류 */
export const Q_CATS = [
  { id: "all", label: "전체" },
  { id: "cpp", label: "C/C++", weeks: (w) => (w >= 1 && w <= 8) || w === 42 },
  { id: "os", label: "OS/RTOS", weeks: (w) => (w >= 9 && w <= 22) || w === 43 },
  { id: "emb", label: "임베디드", weeks: (w) => (w >= 19 && w <= 26) || w === 45 },
  { id: "dom", label: "도메인", weeks: (w) => (w >= 27 && w <= 40) || w === 46 },
  { id: "career", label: "서류·면접", weeks: (w) => w === 41 || w === 44 || (w >= 47 && w <= 52) },
];

export const emptyApp = () => ({
  id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  company: "",
  role: "",
  date: "",
  stage: "watch",
  url: "",
  note: "",
});

export const emptyCote = (week = 1) => ({
  id: `ct-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  week,
  pid: "",
  title: "",
  result: "풀이중",
  date: "",
  review: "",
  note: "",
});

export const defaultOutcomes = () => ({
  coteTier: "미설정",
  engLevel: "미응시",
  engTarget: "IH",
  certs: { ms1: false, ms2: false, ms3: false },
  pjDone: {
    pj1: { readme: false, metric: false, demo: false, arch: false, github: false },
    pj2: { readme: false, metric: false, demo: false, arch: false, github: false },
    pj3: { readme: false, metric: false, demo: false, arch: false, github: false },
    pj4: { readme: false, metric: false, demo: false, arch: false, github: false },
  },
});

/** DETAIL iq 전부 수집 */
export function collectInterviewQs(DETAIL, memos = {}) {
  const list = [];
  for (let w = 1; w <= 52; w++) {
    const iq = DETAIL[w]?.iq || [];
    iq.forEach((q, qi) => {
      const key = `w${w}q${qi}`;
      const ans = (memos[key] || "").trim();
      list.push({ w, qi, key, q, ans, filled: ans.length > 0 });
    });
  }
  return list;
}

export function catForWeek(w) {
  for (const c of Q_CATS) {
    if (c.id === "all") continue;
    if (c.weeks?.(w)) return c.id;
  }
  return "career";
}

export function pjProgress(pjDone, pjId) {
  const row = pjDone?.[pjId] || {};
  const done = PJ_CHECKS.filter((c) => row[c.id]).length;
  return { done, total: PJ_CHECKS.length, pct: Math.round((done / PJ_CHECKS.length) * 100) };
}

export function stageLabel(id) {
  return APP_STAGES.find((s) => s.id === id)?.label || id;
}

/** 전체 유저 데이터 스냅샷 (JSON 백업용) */
export function buildSnapshot(state) {
  return {
    version: 3,
    exportedAt: new Date().toISOString(),
    checks: state.checks || {},
    memos: state.memos || {},
    days: state.days || {},
    checkDates: state.checkDates || {},
    planStart: state.planStart || null,
    apps: state.apps || [],
    outcomes: state.outcomes || defaultOutcomes(),
    coteLog: state.coteLog || [],
  };
}

export function parseSnapshot(raw) {
  const d = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (!d || typeof d !== "object") throw new Error("잘못된 형식");
  const base = defaultOutcomes();
  const o = d.outcomes || {};
  return {
    checks: d.checks || {},
    memos: d.memos || {},
    days: d.days || {},
    checkDates: d.checkDates || {},
    planStart: d.planStart || null,
    apps: Array.isArray(d.apps) ? d.apps : [],
    outcomes: {
      ...base,
      ...o,
      certs: { ...base.certs, ...(o.certs || {}) },
      pjDone: {
        pj1: { ...base.pjDone.pj1, ...(o.pjDone?.pj1 || {}) },
        pj2: { ...base.pjDone.pj2, ...(o.pjDone?.pj2 || {}) },
        pj3: { ...base.pjDone.pj3, ...(o.pjDone?.pj3 || {}) },
        pj4: { ...base.pjDone.pj4, ...(o.pjDone?.pj4 || {}) },
      },
    },
    coteLog: Array.isArray(d.coteLog) ? d.coteLog : [],
  };
}
