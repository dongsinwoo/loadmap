/**
 * 파이썬 채점 워커 — Pyodide 를 워커 안에서 돌린다.
 *
 * 워커로 분리한 이유: 코딩테스트 연습에서는 무한 루프가 흔한데,
 * 메인 스레드에서 돌리면 탭 전체가 멈춘다. 워커면 terminate() 로 끊을 수 있다.
 *
 * 프로토콜
 *   ← { type: "run", code, entry, tests }
 *   → { type: "loading" }            최초 1회 런타임 내려받는 중
 *   → { type: "ready" }              런타임·패키지 준비 끝, 사용자 코드 실행 시작 (시간 제한은 여기서부터)
 *   → { type: "result", results }    results: [{ name, pass, got?, error? }]
 *   → { type: "error", message }
 */

const PYODIDE_VERSION = "0.26.4";
const CDN = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

let pyodidePromise = null;

async function getPyodide() {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      // 변수에 담아 두면 Vite 가 번들에 끌어들이려 하지 않는다.
      const url = `${CDN}pyodide.mjs`;
      const { loadPyodide } = await import(/* @vite-ignore */ url);
      return loadPyodide({ indexURL: CDN });
    })();
  }
  return pyodidePromise;
}

/** 사용자 코드와 같은 전역에 심어 두는 호출 보조 함수 */
const HARNESS = `
import json as __ct_json

def __ct_plain(__o):
    # numpy 배열·스칼라, 튜플 집합 등 JSON 이 모르는 값을 평범한 값으로 바꾼다
    if hasattr(__o, "tolist"):
        return __o.tolist()
    if isinstance(__o, (set, frozenset)):
        return sorted(__o)
    raise TypeError("반환값을 JSON 으로 바꿀 수 없습니다: " + type(__o).__name__)

def __ct_call(__entry, __args_json):
    __fn = globals().get(__entry)
    if __fn is None:
        raise NameError("함수 " + __entry + " 가 정의되지 않았습니다")
    __out = __fn(*__ct_json.loads(__args_json))
    return __ct_json.dumps(__out, ensure_ascii=False, default=__ct_plain)
`;

/** 키 순서·부동소수 오차에 흔들리지 않는 정규 표현으로 바꾼다 */
function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canon(v[k])}`)
      .join(",")}}`;
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : v.toFixed(9);
  return JSON.stringify(v ?? null);
}

/** 파이썬 트레이스백에서 마지막 의미 있는 줄만 남긴다 */
function briefError(e) {
  const lines = String(e?.message || e).trim().split("\n");
  return lines.slice(-2).join("\n");
}

self.onmessage = async (e) => {
  const { code, entry, tests } = e.data || {};
  try {
    if (!pyodidePromise) self.postMessage({ type: "loading" });
    const py = await getPyodide();
    // import numpy 처럼 코드가 쓰는 패키지를 처음 한 번 내려받는다 (없으면 아무 일도 안 한다)
    try {
      await py.loadPackagesFromImports(code);
    } catch {
      /* 받을 수 없는 패키지면 실행 단계에서 ImportError 로 보인다 */
    }
    self.postMessage({ type: "ready" });

    // 실행마다 새 전역 네임스페이스를 만든다. 이전 실행에서 정의한 함수가
    // 남아 있으면 이름을 바꾼 코드가 엉뚱하게 통과할 수 있기 때문이다.
    const ns = py.runPython("dict()");
    try {
      py.runPython(HARNESS, { globals: ns });
      py.runPython(code, { globals: ns });

      const results = [];
      for (const t of tests || []) {
        const argsJson = JSON.stringify(JSON.stringify(t.args ?? []));
        try {
          const got = py.runPython(`__ct_call(${JSON.stringify(entry)}, ${argsJson})`, { globals: ns });
          results.push({
            name: t.name || "",
            pass: canon(JSON.parse(got)) === canon(t.expect),
            got,
          });
        } catch (err) {
          results.push({ name: t.name || "", pass: false, error: briefError(err) });
        }
      }
      self.postMessage({ type: "result", results });
    } finally {
      ns.destroy();
    }
  } catch (err) {
    self.postMessage({ type: "error", message: briefError(err) });
  }
};
