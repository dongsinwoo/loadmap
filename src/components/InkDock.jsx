import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { getLessonInk, saveInkPage } from "../data/repo.js";
import {
  PAGE_W,
  PAGE_H,
  MAX_PAGE_CHARS,
  addPoint,
  decodeStroke,
  drawPaper,
  drawStroke,
  encodeStroke,
  newStroke,
  pageChars,
  strokeChars,
  strokeHit,
} from "../lib/ink.js";

/**
 * 레슨별 필기장 — 애플펜슬 · 펜 태블릿 · 마우스로 쓰는 손글씨 노트.
 *
 * 입력 규칙
 *  - 펜 · 마우스는 항상 그린다. 펜은 필압을 굵기에 반영한다.
 *  - 손가락은 기본적으로 밀어서 이동만 한다 (손바닥이 닿아도 그려지지 않게). 툴바의 ☝️ 로 바꿀 수 있다.
 *    손가락으로 그리는 중에도 두 손가락으로 밀면 이동한다. 손을 떼면 관성으로 조금 더 미끄러진다.
 *  - 펜이 그리는 중에 들어온 다른 터치는 무시한다.
 *
 * 화면 구성 (prefs.dock)
 *  - "side":   넓은 화면(≥1000px)에서는 우측 절반에 붙어 본문과 나란히, 좁은 화면에서는 전체 화면.
 *  - "bottom": 화면 아래에 폭을 꽉 채운 창. 높이는 📝 노트 창과 같다 (CSS --ink-h).
 * 열림 상태·배치는 레슨을 옮겨도 유지된다.
 */

const OPEN_KEY = "inkdock:open";
const PREFS_KEY = "inkdock:prefs";
const SAVE_DEBOUNCE_MS = 700;
const ERASER_R = 9;
const HISTORY_MAX = 100;

const PEN_COLORS = ["#22303C", "#2F6FD6", "#D6455D", "#1F8A4C"];
const HL_COLORS = ["#FFD43B", "#69DB7C", "#74C0FC", "#F783AC"];
const SIZES = { pen: [2.2, 3.4, 5.2], hl: [14, 22, 32] };
const PAPERS = [
  { id: "lined", label: "줄" },
  { id: "grid", label: "모눈" },
  { id: "blank", label: "무지" },
];

const DEFAULT_PREFS = {
  tool: "pen", // pen | hl | eraser
  penColor: PEN_COLORS[0],
  hlColor: HL_COLORS[0],
  penSize: 1,
  hlSize: 1,
  finger: false, // 손가락으로도 그릴지
  paper: "lined",
  fit: false, // true 면 페이지 전체가 한 화면에 들어오게 (스크롤 없음) — 옆 창에서만
  dock: "side", // side | bottom
};

function readLS(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeLS(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 화면 설정 저장 실패는 무시한다 */
  }
}
function readPrefs() {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(readLS(PREFS_KEY) || "{}") };
  } catch {
    return DEFAULT_PREFS;
  }
}

export default function InkDock({ lessonId, subjectId, title }) {
  const [open, setOpen] = useState(() => readLS(OPEN_KEY) === "1");
  const [prefs, setPrefs] = useState(readPrefs);
  const [loadedId, setLoadedId] = useState(null);
  const [loadErr, setLoadErr] = useState(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | dirty | saving | saved | error
  const [warn, setWarn] = useState("");
  const [, bump] = useReducer((x) => x + 1, 0);

  const pagesRef = useRef([[]]); // 페이지별 획 배열 (불변 — 바뀔 때마다 새 배열)
  const histRef = useRef({ undo: [], redo: [] });
  const pendingRef = useRef(new Map());
  const timerRef = useRef(null);

  const scrollRef = useRef(null);
  const boxRef = useRef(null);
  const baseRef = useRef(null);
  const liveRef = useRef(null);
  const scaleRef = useRef(1);

  const curRef = useRef(null); // 그리는 중인 획
  const activeRef = useRef(null); // { id, kind: "draw"|"erase", before?, cursor? }
  const panRef = useRef(null); // 손가락 스크롤 { pts: Map(id→[x,y]), cx, cy, top, left, samples }
  const flingRef = useRef(0); // 손을 뗀 뒤 관성 스크롤 rAF
  const rafRef = useRef(0);

  // 포인터 핸들러는 렌더 사이에도 최신 값을 봐야 한다
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const pageIdxRef = useRef(pageIdx);
  pageIdxRef.current = pageIdx;
  const ctxRef = useRef({ lessonId, subjectId });
  ctxRef.current = { lessonId, subjectId };

  const ready = loadedId === lessonId && !loadErr;
  const strokes = pagesRef.current[pageIdx] || [];
  const hasInk = loadedId === lessonId && pagesRef.current.some((p) => p.length > 0);

  /* ── 저장 ── */
  const flush = useCallback(async () => {
    clearTimeout(timerRef.current);
    timerRef.current = null;
    const jobs = [...pendingRef.current.values()];
    pendingRef.current.clear();
    if (jobs.length === 0) return;
    setStatus("saving");
    try {
      for (const j of jobs) {
        await saveInkPage(j.lessonId, j.page, j.strokes.map(encodeStroke), { subjectId: j.subjectId });
      }
      setStatus("saved");
    } catch (e) {
      console.error("[ink] 저장 실패", e);
      setStatus("error");
    }
  }, []);

  const schedule = useCallback(
    (page) => {
      const { lessonId: lid, subjectId: sid } = ctxRef.current;
      pendingRef.current.set(`${lid}#${page}`, { lessonId: lid, subjectId: sid, page, strokes: pagesRef.current[page] || [] });
      setStatus("dirty");
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(flush, SAVE_DEBOUNCE_MS);
    },
    [flush]
  );

  // 탭을 닫거나 화면을 떠날 때 밀린 저장을 끝낸다
  useEffect(() => {
    const onHide = () => flush();
    window.addEventListener("pagehide", onHide);
    const onVis = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onVis);
      flush();
    };
  }, [flush]);

  /* ── 레슨이 바뀌면 그 레슨의 필기를 불러온다 ── */
  useEffect(() => {
    let cancelled = false;
    flush(); // 이전 레슨에 밀린 저장 — pending 에 레슨 id 가 함께 들어 있다
    pagesRef.current = [[]];
    histRef.current = { undo: [], redo: [] };
    setPageIdx(0);
    setLoadedId(null);
    setLoadErr(null);
    setWarn("");
    getLessonInk(lessonId)
      .then((rows) => {
        if (cancelled) return;
        const pages = [];
        for (const r of rows) {
          if (Number.isInteger(r.page) && r.page >= 0 && r.page < 200) {
            pages[r.page] = (Array.isArray(r.strokes) ? r.strokes : []).map(decodeStroke);
          }
        }
        for (let i = 0; i < pages.length; i++) if (!pages[i]) pages[i] = [];
        pagesRef.current = pages.length > 0 ? pages : [[]];
        setLoadedId(lessonId);
      })
      .catch((e) => {
        if (cancelled) return;
        console.error("[ink] 불러오기 실패", e);
        setLoadErr(e.message || "불러오기 실패");
        setLoadedId(lessonId);
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, flush]);

  /* ── 열림 상태 ── */
  useEffect(() => {
    writeLS(OPEN_KEY, open ? "1" : "0");
    const bottom = prefs.dock === "bottom";
    const cl = document.body.classList;
    cl.toggle("ink-open", open);
    cl.toggle("ink-side", open && !bottom);
    cl.toggle("ink-bottom", open && bottom);
    return () => cl.remove("ink-open", "ink-side", "ink-bottom");
  }, [open, prefs.dock]);

  useEffect(() => writeLS(PREFS_KEY, JSON.stringify(prefs)), [prefs]);
  const setPref = (patch) => setPrefs((p) => ({ ...p, ...patch }));

  /* ── 캔버스 그리기 ── */
  const redrawBase = useCallback(() => {
    const c = baseRef.current;
    const ctx = c?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    const k = scaleRef.current;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    drawPaper(ctx, prefsRef.current.paper);
    for (const st of pagesRef.current[pageIdxRef.current] || []) drawStroke(ctx, st);
  }, []);

  const drawLive = useCallback(() => {
    rafRef.current = 0;
    const c = liveRef.current;
    const ctx = c?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    const k = scaleRef.current;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    if (curRef.current) drawStroke(ctx, curRef.current);
    const cursor = activeRef.current?.cursor;
    if (cursor) {
      ctx.beginPath();
      ctx.arc(cursor[0], cursor[1], ERASER_R, 0, Math.PI * 2);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "rgba(34,48,60,.55)";
      ctx.stroke();
    }
  }, []);

  const requestLive = useCallback(() => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(drawLive);
  }, [drawLive]);

  /** 스크롤 영역 크기에 맞춰 캔버스 해상도를 다시 잡는다 */
  const layout = useCallback(() => {
    const sc = scrollRef.current;
    const box = boxRef.current;
    if (!sc || !box || !baseRef.current || !liveRef.current) return;
    const cs = getComputedStyle(sc);
    const availW = sc.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const availH = sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let w = availW;
    // 아래 창은 높이가 낮아 한 화면 맞춤을 하면 종이가 너무 작아진다 — 항상 폭 맞춤
    if (prefsRef.current.fit && prefsRef.current.dock !== "bottom") w = Math.min(availW, (availH * PAGE_W) / PAGE_H);
    w = Math.max(160, Math.floor(w));
    const h = Math.round((w * PAGE_H) / PAGE_W);
    box.style.width = `${w}px`;
    box.style.height = `${h}px`;

    // iOS 는 캔버스 메모리 한도가 빡빡하다 — 두 장 합쳐도 넉넉하게 화소 수를 제한한다
    let dpr = window.devicePixelRatio || 1;
    const MAX_AREA = 5_000_000;
    if (w * h * dpr * dpr > MAX_AREA) dpr = Math.sqrt(MAX_AREA / (w * h));
    const cw = Math.round(w * dpr);
    const ch = Math.round(h * dpr);
    // 창 높이만 바뀐 경우처럼 크기가 그대로면 다시 그리지 않는다 (지운 뒤 다시 그리는 깜빡임 방지)
    if (baseRef.current.width === cw && baseRef.current.height === ch) return;
    for (const c of [baseRef.current, liveRef.current]) {
      c.width = cw;
      c.height = ch;
    }
    scaleRef.current = baseRef.current.width / PAGE_W;
    redrawBase();
    drawLive();
  }, [redrawBase, drawLive]);

  useLayoutEffect(() => {
    if (!open || !ready) return;
    layout();
    const sc = scrollRef.current;
    if (!sc || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => layout());
    ro.observe(sc);
    return () => ro.disconnect();
  }, [open, ready, layout, prefs.fit, prefs.dock]);

  useEffect(() => {
    if (open && ready) redrawBase();
  }, [open, ready, pageIdx, prefs.paper, redrawBase]);

  // 캔버스 위에서는 브라우저 기본 터치 동작(스크롤·확대·돋보기·텍스트 선택)을 전부 막는다.
  // 포인터 이벤트는 터치 이벤트보다 먼저 오므로 그리기·손가락 스크롤에는 영향이 없다.
  useEffect(() => {
    const c = liveRef.current;
    if (!open || !ready || !c) return;
    const stop = (e) => e.preventDefault();
    c.addEventListener("touchstart", stop, { passive: false });
    c.addEventListener("touchmove", stop, { passive: false });
    return () => {
      c.removeEventListener("touchstart", stop);
      c.removeEventListener("touchmove", stop);
    };
  }, [open, ready]);

  /* ── 페이지 편집 ── */
  const setPage = useCallback(
    (idx, next, before) => {
      pagesRef.current[idx] = next;
      if (before) {
        const h = histRef.current;
        h.undo.push(before);
        if (h.undo.length > HISTORY_MAX) h.undo.shift();
        h.redo = [];
      }
      schedule(idx);
      bump();
    },
    [schedule]
  );

  const undo = useCallback(() => {
    const h = histRef.current;
    if (h.undo.length === 0 || activeRef.current) return;
    const idx = pageIdxRef.current;
    h.redo.push(pagesRef.current[idx] || []);
    pagesRef.current[idx] = h.undo.pop();
    schedule(idx);
    setWarn("");
    redrawBase();
    bump();
  }, [schedule, redrawBase]);

  const redo = useCallback(() => {
    const h = histRef.current;
    if (h.redo.length === 0 || activeRef.current) return;
    const idx = pageIdxRef.current;
    h.undo.push(pagesRef.current[idx] || []);
    pagesRef.current[idx] = h.redo.pop();
    schedule(idx);
    redrawBase();
    bump();
  }, [schedule, redrawBase]);

  const clearPage = () => {
    const idx = pageIdxRef.current;
    const cur = pagesRef.current[idx] || [];
    if (cur.length === 0) return;
    setPage(idx, [], cur);
    setWarn("");
    redrawBase();
  };

  const goPage = (i) => {
    if (i < 0 || i >= pagesRef.current.length || i === pageIdx) return;
    flush();
    histRef.current = { undo: [], redo: [] };
    setWarn("");
    setPageIdx(i);
    scrollRef.current?.scrollTo({ top: 0 });
  };

  const addPage = () => {
    const pages = pagesRef.current;
    if (pages[pages.length - 1]?.length === 0) return goPage(pages.length - 1); // 빈 마지막 장이 이미 있다
    pages.push([]);
    goPage(pages.length - 1);
  };

  // 키보드 되돌리기 (⌘Z / ⇧⌘Z / Ctrl+Z / Ctrl+Y)
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT" || t.isContentEditable)) return;
      if (e.key === "Escape") return setOpen(false);
      if (!(e.metaKey || e.ctrlKey)) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, undo, redo]);

  /* ── 포인터 입력 ── */
  const toLocal = (e) => {
    const r = liveRef.current.getBoundingClientRect();
    const k = PAGE_W / r.width;
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
  };
  const pressureOf = (e) => (e.pointerType === "pen" ? Math.min(1, Math.max(0.05, e.pressure || 0.5)) : 0.5);

  /** 지우개가 (x0,y0)→(x1,y1) 로 쓸고 지나간 길 전체에 닿은 획을 지운다 — 빠르게 움직여도 건너뛰지 않게 */
  const eraseAlong = (x0, y0, x1, y1) => {
    const idx = pageIdxRef.current;
    const cur = pagesRef.current[idx] || [];
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (ERASER_R * 0.5)));
    const next = cur.filter((st) => {
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        if (strokeHit(st, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, ERASER_R)) return false;
      }
      return true;
    });
    if (next.length !== cur.length) {
      pagesRef.current[idx] = next;
      redrawBase();
    }
  };

  /* ── 손가락 이동 (한 손가락 · 두 손가락 모두) ── */
  const stopFling = () => {
    cancelAnimationFrame(flingRef.current);
    flingRef.current = 0;
  };

  /** 손가락 수가 바뀔 때마다 중심점과 현재 스크롤 위치를 기준으로 다시 잡는다 — 손가락을 더하거나 떼도 튀지 않게 */
  const anchorPan = (pan) => {
    const sc = scrollRef.current;
    let cx = 0;
    let cy = 0;
    for (const [x, y] of pan.pts.values()) {
      cx += x;
      cy += y;
    }
    pan.cx = cx / pan.pts.size;
    pan.cy = cy / pan.pts.size;
    pan.top = sc.scrollTop;
    pan.left = sc.scrollLeft;
  };

  const addPanPointer = (id, x, y) => {
    stopFling();
    const pan = panRef.current || { pts: new Map(), samples: [] };
    pan.pts.set(id, [x, y]);
    anchorPan(pan);
    panRef.current = pan;
  };

  const movePan = (pan, e) => {
    pan.pts.set(e.pointerId, [e.clientX, e.clientY]);
    let cx = 0;
    let cy = 0;
    for (const [x, y] of pan.pts.values()) {
      cx += x;
      cy += y;
    }
    cx /= pan.pts.size;
    cy /= pan.pts.size;
    const sc = scrollRef.current;
    sc.scrollTop = pan.top - (cy - pan.cy);
    sc.scrollLeft = pan.left - (cx - pan.cx);
    const now = performance.now();
    pan.samples.push([now, sc.scrollTop, sc.scrollLeft]);
    while (pan.samples.length > 2 && now - pan.samples[0][0] > 100) pan.samples.shift();
  };

  /** 마지막 손가락을 뗄 때 밀던 속도로 조금 더 미끄러진다 */
  const fling = (samples) => {
    if (samples.length < 2) return;
    const [t0, top0, left0] = samples[0];
    const [t1, top1, left1] = samples[samples.length - 1];
    const dt = t1 - t0;
    if (dt <= 0 || performance.now() - t1 > 80) return; // 멈췄다가 뗐으면 관성 없음
    let vy = (top1 - top0) / dt; // px/ms
    let vx = (left1 - left0) / dt;
    let last = performance.now();
    const step = (now) => {
      const sc = scrollRef.current;
      if (!sc) return;
      const d = Math.min(32, now - last);
      last = now;
      sc.scrollTop += vy * d;
      sc.scrollLeft += vx * d;
      const decay = Math.pow(0.995, d);
      vy *= decay;
      vx *= decay;
      flingRef.current = Math.abs(vy) + Math.abs(vx) > 0.02 ? requestAnimationFrame(step) : 0;
    };
    flingRef.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(flingRef.current), []);

  /** 그리던 획(또는 지우개질)을 흔적 없이 취소한다 */
  const cancelActive = () => {
    const act = activeRef.current;
    if (!act) return;
    activeRef.current = null;
    if (act.kind === "erase") {
      pagesRef.current[pageIdxRef.current] = act.before;
      redrawBase();
    }
    curRef.current = null;
    requestLive();
  };

  const onPointerDown = (e) => {
    if (!ready) return;
    const kind = e.pointerType;
    const isTouch = kind === "touch";
    const act = activeRef.current;

    if (act) {
      // 손가락으로 막 그리기 시작했는데 두 번째 손가락이 닿았다 → 그리던 것을 취소하고 두 손가락 이동
      if (isTouch && act.touch && performance.now() - act.t0 < 350) {
        cancelActive();
        addPanPointer(act.id, act.cx, act.cy);
        addPanPointer(e.pointerId, e.clientX, e.clientY);
      }
      return; // 그 밖에는 한 번에 한 입력만 — 펜으로 쓰는 중 손바닥 터치는 무시
    }

    if (isTouch && (!prefsRef.current.finger || panRef.current)) {
      // 손바닥처럼 아주 넓은 접촉은 스크롤도 하지 않는다
      if (e.width > 80 || e.height > 80) return;
      addPanPointer(e.pointerId, e.clientX, e.clientY);
      return;
    }
    if (kind === "mouse" && e.button !== 0) return;

    e.preventDefault();
    stopFling();
    panRef.current = null;
    try {
      liveRef.current.setPointerCapture(e.pointerId);
    } catch {
      /* 일부 브라우저는 합성 이벤트에서 캡처를 거부한다 */
    }
    const [x, y] = toLocal(e);
    const pf = prefsRef.current;
    // 펜 뒤쪽 지우개 버튼(서피스 펜 등)은 buttons 비트 32 로 온다
    const erasing = pf.tool === "eraser" || (e.buttons & 32) !== 0;

    if (erasing) {
      const idx = pageIdxRef.current;
      activeRef.current = {
        id: e.pointerId,
        kind: "erase",
        before: pagesRef.current[idx] || [],
        cursor: [x, y],
        touch: isTouch,
        t0: performance.now(),
        cx: e.clientX,
        cy: e.clientY,
      };
      eraseAlong(x, y, x, y);
      requestLive();
      return;
    }

    const t = pf.tool === "hl" ? "hl" : "pen";
    const color = t === "hl" ? pf.hlColor : pf.penColor;
    const size = SIZES[t][t === "hl" ? pf.hlSize : pf.penSize] ?? SIZES[t][1];
    curRef.current = newStroke(t, color, size, x, y, pressureOf(e));
    activeRef.current = { id: e.pointerId, kind: "draw", touch: isTouch, t0: performance.now(), cx: e.clientX, cy: e.clientY };
    requestLive();
  };

  const onPointerMove = (e) => {
    const pan = panRef.current;
    if (pan?.pts.has(e.pointerId)) {
      movePan(pan, e);
      return;
    }
    const act = activeRef.current;
    if (!act || act.id !== e.pointerId) return;
    act.cx = e.clientX;
    act.cy = e.clientY;
    // 이벤트 사이에 빠진 펜 샘플까지 받아 선을 매끄럽게 한다
    const native = e.nativeEvent;
    const list = native.getCoalescedEvents?.();
    const events = list && list.length > 0 ? list : [native];

    if (act.kind === "erase") {
      for (const ev of events) {
        const [x, y] = toLocal(ev);
        eraseAlong(act.cursor[0], act.cursor[1], x, y);
        act.cursor = [x, y];
      }
    } else {
      for (const ev of events) {
        const [x, y] = toLocal(ev);
        addPoint(curRef.current, x, y, pressureOf(ev));
      }
    }
    requestLive();
  };

  const finish = (e) => {
    const pan = panRef.current;
    if (pan?.pts.has(e.pointerId)) {
      pan.pts.delete(e.pointerId);
      if (pan.pts.size > 0) {
        anchorPan(pan); // 남은 손가락으로 계속 이동
      } else {
        panRef.current = null;
        if (e.type === "pointerup") fling(pan.samples);
      }
      return;
    }
    const act = activeRef.current;
    if (!act || act.id !== e.pointerId) return;
    activeRef.current = null;
    const idx = pageIdxRef.current;

    if (act.kind === "erase") {
      const after = pagesRef.current[idx] || [];
      if (after !== act.before) {
        pagesRef.current[idx] = act.before; // setPage 가 이력을 남기도록 원래 값으로 돌려 놓고 다시 쓴다
        setPage(idx, after, act.before);
      }
      requestLive();
      return;
    }

    const st = curRef.current;
    curRef.current = null;
    requestLive();
    if (!st) return;
    const cur = pagesRef.current[idx] || [];
    if (pageChars(cur) + strokeChars(st) > MAX_PAGE_CHARS) {
      setWarn("이 페이지가 가득 찼습니다. ＋ 로 새 페이지를 추가해 주세요.");
      return;
    }
    setPage(idx, [...cur, st], cur);
    // 전체를 다시 그리지 않고 새 획만 얹는다
    const ctx = baseRef.current?.getContext("2d");
    if (ctx) {
      const k = scaleRef.current;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      drawStroke(ctx, st);
    }
  };

  /* ── 렌더 ── */
  if (!open) {
    return (
      <button type="button" className="notedock-fab ink" onClick={() => setOpen(true)} title="필기장 열기 (애플펜슬·펜·마우스)">
        <span aria-hidden="true">✍️</span>
        필기
        {hasInk && <span className="dot" aria-label="필기 있음" />}
      </button>
    );
  }

  const h = histRef.current;
  const pageCount = pagesRef.current.length;
  const usage = ready ? pageChars(strokes) / MAX_PAGE_CHARS : 0;
  const tool = prefs.tool;
  const colors = tool === "hl" ? HL_COLORS : PEN_COLORS; // 지우개일 때는 펜 색을 흐리게 보여 준다
  const activeColor = tool === "hl" ? prefs.hlColor : prefs.penColor;
  const sizeKey = tool === "hl" ? "hlSize" : "penSize";
  const bottom = prefs.dock === "bottom";

  return (
    // 주의: "side" 같은 짧은 이름은 사이드바(.side)와 겹친다 — 반드시 ink- 접두어를 쓴다
    <aside className={`inkpanel ${bottom ? "ink-at-bottom" : "ink-at-side"}`} aria-label="필기장">
      <div className="ink-bar">
        <div className="ink-head">
          <b>✍️ 필기장</b>
          <span className="ink-sub">{title}</span>
          <div className="ink-pages" role="group" aria-label="페이지">
            <button type="button" onClick={() => goPage(pageIdx - 1)} disabled={pageIdx === 0} aria-label="이전 페이지">
              ‹
            </button>
            <span>
              {pageIdx + 1} / {pageCount}
            </span>
            <button type="button" onClick={() => goPage(pageIdx + 1)} disabled={pageIdx >= pageCount - 1} aria-label="다음 페이지">
              ›
            </button>
            <button type="button" onClick={addPage} disabled={!ready} title="새 페이지" aria-label="새 페이지">
              ＋
            </button>
          </div>
          <button
            type="button"
            className="ink-dock"
            onClick={() => setPref({ dock: bottom ? "side" : "bottom" })}
            title={bottom ? "크게 보기 (넓은 화면은 옆, 좁은 화면은 전체)" : "아래 창으로 작게 띄우기"}
          >
            {bottom ? "크게" : "아래 창"}
          </button>
          <button type="button" className="ink-close" onClick={() => setOpen(false)} aria-label="필기장 닫기">
            ✕
          </button>
        </div>

        <div className="ink-tools" role="toolbar" aria-label="필기 도구">
          <div className="ink-group">
            {[
              ["pen", "✒️", "펜"],
              ["hl", "🖍️", "형광펜"],
              ["eraser", "🧽", "지우개 (획 단위)"],
            ].map(([id, icon, label]) => (
              <button
                key={id}
                type="button"
                className={tool === id ? "on" : ""}
                onClick={() => setPref({ tool: id })}
                title={label}
                aria-label={label}
                aria-pressed={tool === id}
              >
                {icon}
              </button>
            ))}
          </div>

          {/* 지우개일 때도 숨기지 않는다 — 툴바 줄 수가 바뀌면 종이가 위아래로 튄다 */}
          <div className="ink-group">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                className={`swatch ${activeColor === c ? "on" : ""}`}
                disabled={tool === "eraser"}
                onClick={() => setPref(tool === "hl" ? { hlColor: c } : { penColor: c })}
                aria-label={`색 ${c}`}
                aria-pressed={activeColor === c}
              >
                <i style={{ background: c }} />
              </button>
            ))}
          </div>
          <div className="ink-group">
            {SIZES[tool === "hl" ? "hl" : "pen"].map((s, i) => (
              <button
                key={s}
                type="button"
                className={`size ${prefs[sizeKey] === i ? "on" : ""}`}
                disabled={tool === "eraser"}
                onClick={() => setPref({ [sizeKey]: i })}
                aria-label={`굵기 ${i + 1}`}
                aria-pressed={prefs[sizeKey] === i}
              >
                <i style={{ width: 4 + i * 4, height: 4 + i * 4 }} />
              </button>
            ))}
          </div>

          <div className="ink-group">
            <button type="button" onClick={undo} disabled={h.undo.length === 0} title="되돌리기 (⌘Z)" aria-label="되돌리기">
              ↶
            </button>
            <button type="button" onClick={redo} disabled={h.redo.length === 0} title="다시 하기 (⇧⌘Z)" aria-label="다시 하기">
              ↷
            </button>
          </div>

          <div className="ink-group">
            <button
              type="button"
              className={prefs.finger ? "on" : ""}
              onClick={() => setPref({ finger: !prefs.finger })}
              title={prefs.finger ? "손가락으로 그리는 중 — 누르면 손가락은 스크롤만" : "손가락은 스크롤만 — 누르면 손가락으로도 그리기"}
              aria-label="손가락으로 그리기"
              aria-pressed={prefs.finger}
            >
              ☝️
            </button>
            <button
              type="button"
              className={`ink-fit ${prefs.fit ? "on" : ""}`}
              onClick={() => setPref({ fit: !prefs.fit })}
              title={prefs.fit ? "한 화면 맞춤 — 누르면 폭 맞춤(스크롤)" : "폭 맞춤 — 누르면 한 화면에 페이지 전체"}
              aria-label="한 화면 맞춤"
              aria-pressed={prefs.fit}
            >
              ⤢
            </button>
            <select value={prefs.paper} onChange={(e) => setPref({ paper: e.target.value })} aria-label="종이">
              {PAPERS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <button type="button" onClick={clearPage} disabled={strokes.length === 0} title="이 페이지 비우기 (되돌리기 가능)">
              비우기
            </button>
          </div>
        </div>

      </div>

      <div className="ink-scroll" ref={scrollRef}>
        {loadErr ? (
          <p className="ink-msg">필기를 불러오지 못했습니다: {loadErr}</p>
        ) : !ready ? (
          <p className="ink-msg">불러오는 중…</p>
        ) : (
          <div className="ink-page" ref={boxRef}>
            <canvas ref={baseRef} aria-hidden="true" />
            <canvas
              ref={liveRef}
              className={`live ${tool === "eraser" ? "erase" : ""}`}
              aria-label={`필기 영역 ${pageIdx + 1}쪽`}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={finish}
              onPointerCancel={finish}
              onLostPointerCapture={finish}
              onContextMenu={(e) => e.preventDefault()}
            />
          </div>
        )}
      </div>

      <div className="ink-foot">
        <span className={warn || status === "error" ? "bad" : ""}>
          {warn ||
            (status === "error"
              ? "저장 실패 — 다시 그리면 재시도합니다"
              : status === "saving" || status === "dirty"
                ? "저장 중…"
                : status === "saved"
                  ? "저장됨"
                  : prefs.finger
                    ? "손가락으로도 그립니다 · 두 손가락으로 밀어 이동"
                    : "펜·마우스로 쓰기 · 손가락으로 밀어 이동")}
        </span>
        {usage > 0.5 && <span className={usage > 0.85 ? "bad" : ""}>페이지 용량 {Math.round(usage * 100)}%</span>}
      </div>
    </aside>
  );
}
