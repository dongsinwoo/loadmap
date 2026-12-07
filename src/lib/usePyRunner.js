import { useCallback, useEffect, useRef, useState } from "react";

const RUN_TIMEOUT_MS = 10_000; // 사용자 코드 실행 시간 제한
const LOAD_TIMEOUT_MS = 120_000; // 최초 런타임·numpy 내려받기는 느린 망에서 오래 걸릴 수 있다

/**
 * 파이썬 테스트 실행기 (src/workers/pyRunner.js) 를 다루는 훅.
 * 실행마다 새 워커를 띄우고, 시간 초과·무한 루프면 워커째 끊는다.
 *
 * run(code, entry, tests, onDone) — onDone(passed, ran) 은 실행이 끝나면 한 번 불린다.
 */
export default function usePyRunner() {
  const [phase, setPhase] = useState("idle"); // idle | loading | running | done
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const workerRef = useRef(null);
  const timerRef = useRef(null);

  const kill = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
    clearTimeout(timerRef.current);
  }, []);

  useEffect(() => kill, [kill]);

  const reset = useCallback(() => {
    kill();
    setPhase("idle");
    setResults(null);
    setError(null);
  }, [kill]);

  const run = useCallback(
    (code, entry, tests, onDone) => {
      kill();
      setError(null);
      setResults(null);
      setPhase("running");

      const worker = new Worker(new URL("../workers/pyRunner.js", import.meta.url), { type: "module" });
      workerRef.current = worker;

      const arm = (ms, message) => {
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          kill();
          setPhase("done");
          setError(message);
          onDone?.(0, true);
        }, ms);
      };
      arm(LOAD_TIMEOUT_MS, "파이썬 실행기를 불러오는 데 너무 오래 걸립니다. 네트워크를 확인한 뒤 다시 실행하세요.");

      worker.onmessage = (e) => {
        const msg = e.data;
        if (msg.type === "loading") {
          setPhase("loading");
          return;
        }
        if (msg.type === "ready") {
          setPhase("running");
          arm(RUN_TIMEOUT_MS, "시간 초과 — 무한 루프이거나 알고리즘이 너무 느립니다. 종료 조건과 복잡도를 확인하세요.");
          return;
        }
        clearTimeout(timerRef.current);
        if (msg.type === "result") {
          setResults(msg.results);
          setPhase("done");
          onDone?.(msg.results.filter((r) => r.pass).length, true);
        } else {
          setError(msg.message || "실행에 실패했습니다.");
          setPhase("done");
          onDone?.(0, true);
        }
        kill();
      };

      worker.onerror = () => {
        clearTimeout(timerRef.current);
        setError("실행기를 불러오지 못했습니다. 네트워크 연결을 확인하세요(최초 1회 파이썬 런타임을 내려받습니다).");
        setPhase("done");
        kill();
      };

      worker.postMessage({ code, entry: entry || "solve", tests });
    },
    [kill]
  );

  return { phase, results, error, run, reset, busy: phase === "loading" || phase === "running" };
}
