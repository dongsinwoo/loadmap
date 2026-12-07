#!/usr/bin/env node
/**
 * 코드 문항의 정답이 실제로 돌아가는지 로컬에서 확인한다.
 *
 *   python  — code 문항은 model, assemble·fillin 은 정답으로 채운 코드를 tests 로 돌린다 (python3 필요)
 *   c · cpp — 정답으로 채운 코드가 main 을 가진 완전한 프로그램이면 -Wall -Werror 로 컴파일해 실행하고,
 *             expectOutput 이 있으면 표준출력과 비교한다 (clang/gcc 필요)
 *
 * 사용: npm run content:answers [-- 과목id ...]
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { answerCode } from "../src/lib/codefill.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(root, "content");
const only = new Set(process.argv.slice(2));

/** pyRunner.js 의 canon 과 같은 규칙 — 브라우저 채점과 결과가 같아야 한다 */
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

const PY_RUNNER = String.raw`
import json, sys, traceback
def plain(o):
    if hasattr(o, "tolist"): return o.tolist()
    if isinstance(o, (set, frozenset)): return sorted(o)
    raise TypeError(type(o).__name__)
jobs = json.load(open(sys.argv[1]))
out = []
for job in jobs:
    ns = {}
    res = []
    try:
        exec(compile(job["code"], job["id"], "exec"), ns)
        fn = ns[job["entry"]]
        for t in job["tests"]:
            try:
                res.append({"got": json.loads(json.dumps(fn(*json.loads(json.dumps(t["args"]))), default=plain))})
            except Exception as e:
                res.append({"error": repr(e)})
    except Exception as e:
        res = [{"error": "load: " + repr(e)}] * len(job["tests"])
    out.append(res)
json.dump(out, sys.stdout)
`;

const pyJobs = [];
const nativeJobs = [];

for (const sid of fs.readdirSync(contentDir)) {
  if (only.size && !only.has(sid)) continue;
  const qdir = path.join(contentDir, sid, "quiz");
  if (!fs.existsSync(qdir)) continue;
  for (const f of fs.readdirSync(qdir).filter((x) => x.endsWith(".json"))) {
    const items = JSON.parse(fs.readFileSync(path.join(qdir, f), "utf8")).items || [];
    for (const it of items) {
      const lang = it.lang || (it.type === "code" ? "c" : "python");
      const isFill = it.type === "assemble" || it.type === "fillin";
      if (!isFill && it.type !== "code") continue;
      const code = isFill ? answerCode(it) : it.model;
      if (lang === "python" && Array.isArray(it.tests) && it.tests.length > 0) {
        pyJobs.push({ id: `${sid}/${it.id}`, code, entry: it.entry || "solve", tests: it.tests });
      } else if ((lang === "c" || lang === "cpp") && isFill && /\bint\s+main\s*\(/.test(code)) {
        nativeJobs.push({ id: `${sid}/${it.id}`, lang, code, expect: it.expectOutput });
      }
    }
  }
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "code-answers-"));
let fail = 0;
let pass = 0;

if (pyJobs.length) {
  const jobsFile = path.join(tmp, "jobs.json");
  fs.writeFileSync(jobsFile, JSON.stringify(pyJobs));
  const runner = path.join(tmp, "runner.py");
  fs.writeFileSync(runner, PY_RUNNER);
  const raw = execFileSync("python3", ["-I", runner, jobsFile], { encoding: "utf8", maxBuffer: 64 << 20, timeout: 300_000 });
  const outs = JSON.parse(raw);
  pyJobs.forEach((job, j) => {
    const bad = [];
    job.tests.forEach((t, k) => {
      const r = outs[j][k];
      if (r.error) bad.push(`TC${k + 1}${t.name ? ` (${t.name})` : ""}: ${r.error}`);
      else if (canon(r.got) !== canon(t.expect))
        bad.push(`TC${k + 1}${t.name ? ` (${t.name})` : ""}: 기대 ${JSON.stringify(t.expect)} · 실제 ${JSON.stringify(r.got)}`);
    });
    if (bad.length) {
      fail += 1;
      console.error(`✖ ${job.id}\n    ${bad.join("\n    ")}`);
    } else pass += 1;
  });
}

for (const job of nativeJobs) {
  const src = path.join(tmp, `${job.id.replace(/\W/g, "_")}.${job.lang === "c" ? "c" : "cpp"}`);
  const bin = src.replace(/\.\w+$/, "");
  fs.writeFileSync(src, job.code);
  const cc = job.lang === "c" ? ["clang", ["-std=c11"]] : ["clang++", ["-std=c++17"]];
  const comp = spawnSync(cc[0], [...cc[1], "-Wall", "-Wextra", "-Werror", "-o", bin, src], { encoding: "utf8" });
  if (comp.status !== 0) {
    fail += 1;
    console.error(`✖ ${job.id} 컴파일 실패\n${comp.stderr}`);
    continue;
  }
  const run = spawnSync(bin, [], { encoding: "utf8", timeout: 10_000 });
  if (run.status !== 0) {
    fail += 1;
    console.error(`✖ ${job.id} 실행 실패 (종료 코드 ${run.status})\n${run.stderr}`);
  } else if (job.expect != null && run.stdout.trimEnd() !== String(job.expect).trimEnd()) {
    fail += 1;
    console.error(`✖ ${job.id} 출력 불일치\n  기대:\n${job.expect}\n  실제:\n${run.stdout}`);
  } else pass += 1;
}

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n코드 문항 정답 확인 — 통과 ${pass} · 실패 ${fail} (python ${pyJobs.length} · c/c++ ${nativeJobs.length})`);
process.exit(fail ? 1 : 0);
