import { useMemo, useState } from "react";
import usePyRunner from "../lib/usePyRunner.js";
import { RunOutput } from "./CodeRunner.jsx";
import { allFilled, filledCode, parseTemplate, slotsSig, tileOrder } from "../lib/codefill.js";

const LANG_LABEL = { python: "Python", cpp: "C++", c: "C" };
const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮";

/**
 * 코드 빈칸 문항 입력기 — assemble(조각 끼우기) · fillin(직접 입력).
 *
 * assemble: 빈칸을 누르면 그 칸이 선택되고, 아래 조각을 누르면 선택된 칸에 들어간다.
 *           채워진 칸을 다시 누르면 비워진다. 터치 기기에서도 끌어다 놓기 없이 쓸 수 있게 탭만 쓴다.
 * 파이썬이고 tests 가 있으면 지금 채운 그대로 실행해 볼 수 있다. 그 결과가 전부 통과면
 * 모범답안과 다른 조합이어도 정답으로 채점된다 (engine/grading.js).
 */
export default function CodeFill({ item, given, onAnswer, result, locked }) {
  const n = item.answer.length;
  const slots = Array.isArray(given?.slots) ? given.slots : Array(n).fill(item.type === "assemble" ? null : "");
  const parts = useMemo(() => parseTemplate(item.template), [item.template]);
  const order = useMemo(() => tileOrder(item), [item]);
  const [active, setActive] = useState(0);
  const py = usePyRunner();

  const tests = Array.isArray(item.tests) ? item.tests : [];
  const canRun = (item.lang || "python") === "python" && tests.length > 0;
  const detail = result?.detail;
  const used = new Set(item.type === "assemble" ? slots.filter(Number.isInteger) : []);

  const commit = (next) => {
    py.reset();
    onAnswer({ slots: next });
  };

  const firstEmpty = (arr, from = 0) => {
    for (let k = 0; k < n; k++) {
      const i = (from + k) % n;
      if (!Number.isInteger(arr[i])) return i;
    }
    return -1;
  };

  const clickSlot = (i) => {
    if (locked) return;
    if (Number.isInteger(slots[i])) {
      const next = [...slots];
      next[i] = null;
      commit(next);
    }
    setActive(i);
  };

  const clickTile = (t) => {
    if (locked || used.has(t)) return;
    const target = Number.isInteger(slots[active]) ? firstEmpty(slots, active) : active;
    if (target < 0) return;
    const next = [...slots];
    next[target] = t;
    commit(next);
    const after = firstEmpty(next, target + 1);
    setActive(after < 0 ? target : after);
  };

  const typeSlot = (i, v) => {
    const next = [...slots];
    next[i] = v;
    commit(next);
  };

  const run = () => {
    const snapshot = slots;
    py.run(filledCode(item, snapshot), item.entry, tests, (passed) =>
      onAnswer({ slots: snapshot, run: { passed, total: tests.length, sig: slotsSig(snapshot) } })
    );
  };

  const slotCls = (i) => {
    if (detail) return detail[i] ? "ok" : "bad";
    if (locked) return "";
    return item.type === "assemble" && i === active ? "active" : "";
  };

  return (
    <div className="cf" style={{ marginTop: 13 }}>
      <div className="cf-head">
        <span className="cf-lang">{LANG_LABEL[item.lang || "python"] || item.lang}</span>
        <span>{item.type === "assemble" ? "빈칸을 누르고 아래 조각을 골라 끼우세요" : "빈칸에 들어갈 코드를 직접 입력하세요"}</span>
        <span className="cf-count">빈칸 {n}개</span>
      </div>

      <pre className="cf-code">
        {parts.map((p, k) => {
          if (p.text != null) return <span key={k}>{p.text}</span>;
          const i = p.slot;
          if (item.type === "fillin") {
            const v = String(slots[i] ?? "");
            return (
              <input
                key={k}
                className={`cf-input ${slotCls(i)}`}
                value={v}
                disabled={locked}
                size={Math.max(6, v.length + 1)}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                placeholder={CIRCLED[i] || `(${i + 1})`}
                aria-label={`빈칸 ${i + 1}`}
                onChange={(e) => typeSlot(i, e.target.value)}
              />
            );
          }
          const t = slots[i];
          const filled = Number.isInteger(t);
          return (
            <button
              key={k}
              type="button"
              className={`cf-slot ${filled ? "filled" : ""} ${slotCls(i)}`}
              disabled={locked}
              onClick={() => clickSlot(i)}
              aria-label={filled ? `빈칸 ${i + 1}: ${item.tiles[t]} (누르면 비움)` : `빈칸 ${i + 1}`}
            >
              {filled ? item.tiles[t] : CIRCLED[i] || `(${i + 1})`}
            </button>
          );
        })}
      </pre>

      {item.type === "assemble" && (
        <div className="cf-tiles" role="group" aria-label="보기 조각">
          {order.map((t) => (
            <button
              key={t}
              type="button"
              className={`cf-tile ${used.has(t) ? "used" : ""}`}
              disabled={locked || used.has(t)}
              onClick={() => clickTile(t)}
            >
              {item.tiles[t]}
            </button>
          ))}
        </div>
      )}

      {!locked && (
        <div className="btn-row" style={{ marginTop: 10 }}>
          {canRun && (
            <button className="btn" onClick={run} disabled={py.busy || !allFilled(item, slots)}>
              {py.phase === "loading" ? "런타임 준비 중…" : py.phase === "running" ? "실행 중…" : "▶ 채운 코드 실행해 보기"}
            </button>
          )}
          <button
            className="btn"
            onClick={() => {
              commit(Array(n).fill(item.type === "assemble" ? null : ""));
              setActive(0);
            }}
            disabled={py.busy}
          >
            비우기
          </button>
          {canRun && <span className="cf-note">테스트 {tests.length}개 · 실행은 선택 — 채점은 아래 버튼</span>}
        </div>
      )}

      {py.phase === "loading" && (
        <p style={{ fontSize: 12, color: "var(--sub)", marginTop: 10 }}>최초 1회만 파이썬 실행기를 내려받습니다. 잠시 걸릴 수 있습니다.</p>
      )}
      <RunOutput error={py.error} results={py.results} tests={tests} />
    </div>
  );
}
