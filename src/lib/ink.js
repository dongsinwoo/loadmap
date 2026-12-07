/**
 * 필기장 획(stroke) 모델 — 인코딩 · 렌더링 · 지우개 판정.
 * DOM 에 의존하지 않는 순수 함수라 노드 테스트에서도 그대로 돈다.
 *
 * 좌표계: 페이지는 폭 PAGE_W × 높이 PAGE_H 의 논리 단위(A4 비율). 화면 크기와 무관하게
 * 저장되므로 아이패드에서 쓴 필기를 PC 에서 열어도 같은 자리에 그려진다.
 *
 * 메모리 표현  { t: "pen"|"hl", c: "#RRGGBB", s: 굵기, pts: [x, y, p, x, y, p, ...] }  (p = 필압 0..1)
 * 저장 표현    { t, c, s, d: [dx, dy, dp, ...] }  — 0.5 단위 정수 + 델타 인코딩으로 용량을 줄인다.
 */

export const PAGE_W = 1000;
export const PAGE_H = 1414;

/** Firestore 문서 한도가 1MiB 라 페이지 하나를 이 아래로 묶는다 (넘으면 동기화 배치 전체가 실패한다) */
export const MAX_PAGE_CHARS = 900_000;

const Q = 2; // 좌표 저장 정밀도 — 논리 단위 0.5
const P = 100; // 필압 저장 정밀도
const MIN_STEP_SQ = 0.6 * 0.6; // 이보다 가까운 점은 버린다

export const DEFAULT_COLOR = "#22303C";

/* ── 인코딩 ── */
export function encodeStroke(st) {
  if (st._enc) return st._enc;
  const d = new Array(st.pts.length);
  let px = 0;
  let py = 0;
  let pp = 0;
  for (let i = 0; i + 2 < st.pts.length; i += 3) {
    const x = Math.round(st.pts[i] * Q);
    const y = Math.round(st.pts[i + 1] * Q);
    const p = Math.round(st.pts[i + 2] * P);
    d[i] = x - px;
    d[i + 1] = y - py;
    d[i + 2] = p - pp;
    px = x;
    py = y;
    pp = p;
  }
  const enc = { t: st.t, c: st.c, s: st.s, d };
  Object.defineProperty(st, "_enc", { value: enc, enumerable: false });
  return enc;
}

export function decodeStroke(enc) {
  const d = Array.isArray(enc?.d) ? enc.d : [];
  const n = d.length - (d.length % 3);
  const pts = new Array(n);
  let x = 0;
  let y = 0;
  let p = 0;
  for (let i = 0; i < n; i += 3) {
    x += Number(d[i]) || 0;
    y += Number(d[i + 1]) || 0;
    p += Number(d[i + 2]) || 0;
    pts[i] = x / Q;
    pts[i + 1] = y / Q;
    pts[i + 2] = p / P;
  }
  const st = {
    t: enc?.t === "hl" ? "hl" : "pen",
    c: typeof enc?.c === "string" ? enc.c : DEFAULT_COLOR,
    s: Number(enc?.s) || 2.6,
    pts,
  };
  Object.defineProperty(st, "_enc", { value: enc, enumerable: false });
  return st;
}

/** 저장 시 차지할 글자 수 (페이지 용량 한도 계산용, 획마다 한 번만 센다) */
export function strokeChars(st) {
  if (st._len === undefined) {
    Object.defineProperty(st, "_len", { value: JSON.stringify(encodeStroke(st)).length + 1, enumerable: false });
  }
  return st._len;
}

export const pageChars = (strokes) => strokes.reduce((a, st) => a + strokeChars(st), 2);

/* ── 획 만들기 ── */
export function newStroke(t, c, s, x, y, p) {
  return { t, c, s, pts: [x, y, p] };
}

/** 점을 덧붙인다. 너무 가까운 점은 버리되 필압은 큰 쪽을 남긴다. */
export function addPoint(st, x, y, p) {
  const pts = st.pts;
  const n = pts.length;
  const dx = x - pts[n - 3];
  const dy = y - pts[n - 2];
  if (dx * dx + dy * dy < MIN_STEP_SQ) {
    if (p > pts[n - 1]) pts[n - 1] = p;
    return false;
  }
  pts.push(x, y, p);
  return true;
}

/* ── 렌더링 ── */
/** 필압 → 선 굵기. 형광펜은 일정한 굵기. */
export const widthAt = (st, p) => (st.t === "hl" ? st.s : st.s * (0.45 + 0.8 * p));

/**
 * 한 획을 그린다. ctx 는 이미 논리 좌표로 변환(scale)돼 있어야 한다.
 * 점 사이를 중점 기준 2차 곡선으로 이어 꺾임 없이 매끄럽게 만든다.
 */
export function drawStroke(ctx, st) {
  const pts = st.pts;
  const n = Math.floor(pts.length / 3);
  if (n === 0) return;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = st.c;
  ctx.fillStyle = st.c;

  if (st.t === "hl") {
    // 한 경로로 한 번에 그려야 겹친 부분이 진해지지 않는다
    ctx.globalAlpha = 0.32;
    ctx.lineWidth = st.s;
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    if (n === 1) ctx.lineTo(pts[0] + 0.01, pts[1]);
    for (let i = 1; i < n - 1; i++) {
      const mx = (pts[i * 3] + pts[i * 3 + 3]) / 2;
      const my = (pts[i * 3 + 1] + pts[i * 3 + 4]) / 2;
      ctx.quadraticCurveTo(pts[i * 3], pts[i * 3 + 1], mx, my);
    }
    if (n > 1) ctx.lineTo(pts[(n - 1) * 3], pts[(n - 1) * 3 + 1]);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (n === 1) {
    ctx.beginPath();
    ctx.arc(pts[0], pts[1], widthAt(st, pts[2]) / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // 구간마다 굵기가 달라서 조각조각 그린다 (둥근 끝이 이음새를 메운다)
  let sx = pts[0];
  let sy = pts[1];
  for (let i = 1; i < n; i++) {
    const x = pts[i * 3];
    const y = pts[i * 3 + 1];
    const p = pts[i * 3 + 2];
    ctx.beginPath();
    ctx.lineWidth = widthAt(st, (p + pts[(i - 1) * 3 + 2]) / 2);
    ctx.moveTo(sx, sy);
    if (i === n - 1) {
      ctx.lineTo(x, y);
    } else {
      const mx = (x + pts[i * 3 + 3]) / 2;
      const my = (y + pts[i * 3 + 4]) / 2;
      ctx.quadraticCurveTo(x, y, mx, my);
      sx = mx;
      sy = my;
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** 종이 무늬 — 저장되지 않는 배경 */
export function drawPaper(ctx, kind) {
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);
  ctx.strokeStyle = "#E2E8EE";
  ctx.lineWidth = 1;
  if (kind === "lined") {
    ctx.beginPath();
    for (let y = 96; y < PAGE_H - 20; y += 44) {
      ctx.moveTo(36, y);
      ctx.lineTo(PAGE_W - 36, y);
    }
    ctx.stroke();
  } else if (kind === "grid") {
    ctx.beginPath();
    for (let x = 40; x < PAGE_W; x += 40) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, PAGE_H);
    }
    for (let y = 40; y < PAGE_H; y += 40) {
      ctx.moveTo(0, y);
      ctx.lineTo(PAGE_W, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/* ── 지우개 판정 ── */
function bbox(st) {
  if (st._bb) return st._bb;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  let pmax = 0;
  for (let i = 0; i + 2 < st.pts.length; i += 3) {
    const x = st.pts[i];
    const y = st.pts[i + 1];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    if (st.pts[i + 2] > pmax) pmax = st.pts[i + 2];
  }
  const pad = widthAt(st, pmax) / 2;
  const bb = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
  Object.defineProperty(st, "_bb", { value: bb, enumerable: false });
  return bb;
}

function segDistSq(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  let t = len === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const cx = ax + t * dx - px;
  const cy = ay + t * dy - py;
  return cx * cx + cy * cy;
}

/** (x, y) 반경 r 의 지우개가 이 획에 닿는가 */
export function strokeHit(st, x, y, r) {
  const [x0, y0, x1, y1] = bbox(st);
  if (x < x0 - r || x > x1 + r || y < y0 - r || y > y1 + r) return false;
  const pts = st.pts;
  const n = Math.floor(pts.length / 3);
  const half = st.t === "hl" ? st.s / 2 : 0;
  if (n === 1) {
    const rr = r + widthAt(st, pts[2]) / 2;
    return (pts[0] - x) ** 2 + (pts[1] - y) ** 2 <= rr * rr;
  }
  for (let i = 1; i < n; i++) {
    const rr = r + (half || widthAt(st, pts[i * 3 + 2]) / 2);
    if (segDistSq(x, y, pts[i * 3 - 3], pts[i * 3 - 2], pts[i * 3], pts[i * 3 + 1]) <= rr * rr) return true;
  }
  return false;
}
