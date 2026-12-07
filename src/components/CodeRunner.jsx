import { useState } from "react";
import usePyRunner from "../lib/usePyRunner.js";

/**
 * 파이썬 코드 에디터 + 테스트케이스 자동채점.
 *
 * 문항이 tests 를 가지고 있을 때만 쓰인다. 답안(given)은
 *   { code, passed, total, ran }
 * 형태로 올려 보내며, 채점은 engine/grading.js 가 passed === total 로 판정한다.
 */
export default function CodeRunner({ item, given, onAnswer, locked }) {
  const tests = item.tests || [];
  const [code, setCode] = useState(() => given?.code ?? item.starter ?? "");
  const { phase, results, error, run: runPy, busy } = usePyRunner();

  function update(nextCode, ran, passed) {
    setCode(nextCode);
    onAnswer({ code: nextCode, passed: passed ?? 0, total: tests.length, ran: !!ran });
  }

  function run() {
    if (locked) return;
    const snapshot = code;
    runPy(snapshot, item.entry, tests, (passed, ran) => update(snapshot, ran, passed));
  }

  return (
    <div style={{ marginTop: 13 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 11.5, color: "var(--sub)" }}>
          python · <code>{item.entry || "solve"}</code> 함수를 완성하세요
        </span>
        <span style={{ marginLeft: "auto", fontSize: 11.5, color: "var(--sub)" }}>
          테스트 {tests.length}개
        </span>
      </div>

      <textarea
        className="memo mono"
        spellCheck={false}
        disabled={locked}
        style={{ minHeight: 220, fontSize: 12.5, lineHeight: 1.6, tabSize: 4 }}
        value={code}
        onChange={(e) => update(e.target.value, false)}
        onKeyDown={(e) => {
          // 에디터 안에서 Tab 이 포커스를 옮기지 않도록 공백 4칸으로 바꾼다.
          if (e.key !== "Tab") return;
          e.preventDefault();
          const el = e.target;
          const { selectionStart: s, selectionEnd: t } = el;
          const next = `${code.slice(0, s)}    ${code.slice(t)}`;
          update(next, false);
          requestAnimationFrame(() => el.setSelectionRange(s + 4, s + 4));
        }}
        placeholder="여기에 파이썬 코드를 작성하세요"
      />

      <div className="btn-row" style={{ marginTop: 10 }}>
        <button className="btn pri" onClick={run} disabled={busy || locked}>
          {phase === "loading" ? "런타임 준비 중…" : phase === "running" ? "실행 중…" : "▶ 실행 & 채점"}
        </button>
        {item.starter && !locked && (
          <button className="btn" onClick={() => update(item.starter, false)} disabled={busy}>
            초기 코드로
          </button>
        )}
      </div>

      {phase === "loading" && (
        <p style={{ fontSize: 12, color: "var(--sub)", marginTop: 10 }}>
          최초 1회만 파이썬 실행기를 내려받습니다. 잠시 걸릴 수 있습니다.
        </p>
      )}

      <RunOutput error={error} results={results} tests={tests} />
    </div>
  );
}

/** 실행 오류 + 테스트별 결과 */
export function RunOutput({ error, results, tests }) {
  const passed = results ? results.filter((r) => r.pass).length : 0;
  return (
    <>
      {error && (
        <pre
          className="mono"
          style={{
            marginTop: 10,
            fontSize: 12,
            whiteSpace: "pre-wrap",
            color: "var(--red)",
            background: "var(--redl, #FDECEC)",
            border: "1px solid var(--red)",
            borderRadius: 8,
            padding: "9px 12px",
          }}
        >
          {error}
        </pre>
      )}

      {results && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
            테스트 결과 — {passed}/{results.length} 통과
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {results.map((r, i) => (
              <TestRow key={i} n={i + 1} r={r} test={tests[i]} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function TestRow({ n, r, test }) {
  const hidden = test?.hidden;
  return (
    <div
      className="mono"
      style={{
        fontSize: 11.5,
        lineHeight: 1.6,
        padding: "6px 10px",
        borderRadius: 7,
        border: `1px solid ${r.pass ? "var(--grn)" : "var(--red)"}`,
        background: r.pass ? "var(--grnl, #ECF7F0)" : "var(--redl, #FDECEC)",
        color: r.pass ? "var(--grn)" : "var(--red)",
        overflowX: "auto",
      }}
    >
      <strong>
        {r.pass ? "✓" : "✗"} TC{n}
        {r.name ? ` · ${r.name}` : ""}
      </strong>
      {!r.pass && r.error && <div style={{ whiteSpace: "pre-wrap", marginTop: 3 }}>{r.error}</div>}
      {!r.pass && !r.error && !hidden && (
        <div style={{ marginTop: 3 }}>
          입력 {JSON.stringify(test?.args)} · 기대 {JSON.stringify(test?.expect)} · 실제 {r.got}
        </div>
      )}
      {!r.pass && !r.error && hidden && <div style={{ marginTop: 3 }}>비공개 테스트 — 입력은 보이지 않습니다</div>}
    </div>
  );
}
