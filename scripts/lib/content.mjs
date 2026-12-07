/**
 * content/ 디렉터리를 읽어 콘텐츠 모델과 검증 결과를 만든다.
 * build-content-index.mjs 와 validate-content.mjs 가 공유한다.
 *
 * 디렉터리 규약
 *   content/subjects.json                    ← 그룹 + 과목 레지스트리 (네비게이션)
 *   content/<subjectId>/subject.json         ← 챕터 순서/메타/시험 설정
 *   content/<subjectId>/<chapterId>/NN-*.md  ← 레슨 (frontmatter + 마크다운)
 *   content/<subjectId>/quiz/<chapterId>.json← 챕터 문제은행
 *   content/<subjectId>/exams/<examId>.json  ← 모의고사 회차
 */
import fs from "node:fs";
import path from "node:path";
import fm from "front-matter";

export const LEVELS = ["basic", "core", "advanced"];
export const LEVEL_LABEL = { basic: "기초", core: "핵심", advanced: "심화" };
export const ITEM_TYPES = ["mcq", "multi", "short", "numeric", "cloze", "code", "order", "assemble", "fillin"];
const CODE_LANGS = ["python", "cpp", "c"];
const SLOT_RE = /\{\{(\d+)\}\}/g;
const ID_RE = /^[a-z0-9][a-z0-9-]*$/;

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
const exists = (p) => fs.existsSync(p);
const dirs = (p) =>
  exists(p) ? fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
const files = (p, ext) =>
  exists(p) ? fs.readdirSync(p).filter((f) => f.endsWith(ext)).sort() : [];

/** 문항 하나를 검증한다. err(msg) 로 오류를 보고한다. */
function checkItem(item, ctx, err, lessonIds) {
  const at = `${ctx} 문항 ${item?.id ?? "(id 없음)"}`;
  if (!isObj(item)) return err(`${ctx}: 문항이 객체가 아님`);
  if (!ID_RE.test(item.id || "")) err(`${at}: id 는 소문자/숫자/하이픈이어야 함`);
  if (!ITEM_TYPES.includes(item.type)) err(`${at}: type 은 ${ITEM_TYPES.join("|")} 중 하나여야 함 (현재 ${item.type})`);
  if (!item.stem || typeof item.stem !== "string") err(`${at}: stem(문제 본문)이 없음`);

  const { type, choices, answer } = item;
  if (type === "mcq" || type === "multi" || type === "order") {
    if (!Array.isArray(choices) || choices.length < 2) err(`${at}: choices 가 2개 이상이어야 함`);
  }
  if (type === "mcq") {
    if (!Array.isArray(answer) || answer.length !== 1) err(`${at}: mcq 의 answer 는 인덱스 1개짜리 배열 (예: [2])`);
    else if (!Number.isInteger(answer[0]) || answer[0] < 0 || answer[0] >= (choices?.length ?? 0))
      err(`${at}: answer 인덱스가 choices 범위를 벗어남`);
  } else if (type === "multi" || type === "order") {
    if (!Array.isArray(answer) || answer.length < 1) err(`${at}: ${type} 의 answer 는 인덱스 배열`);
    else if (answer.some((i) => !Number.isInteger(i) || i < 0 || i >= (choices?.length ?? 0)))
      err(`${at}: answer 인덱스가 choices 범위를 벗어남`);
  } else if (type === "numeric") {
    if (!isObj(answer) || typeof answer.value !== "number") err(`${at}: numeric 의 answer 는 {value, tol?} 형태`);
  } else if (type === "short" || type === "cloze") {
    if (!Array.isArray(answer) || answer.length < 1 || answer.some((a) => typeof a !== "string"))
      err(`${at}: ${type} 의 answer 는 허용 정답 문자열 배열`);
  } else if (type === "code") {
    if (typeof item.model !== "string" || !item.model) err(`${at}: code 문항은 model(모범답안) 문자열이 필요함`);
  } else if (type === "assemble" || type === "fillin") {
    checkCodeFill(item, at, err);
  }

  if (item.difficulty != null && (!Number.isInteger(item.difficulty) || item.difficulty < 1 || item.difficulty > 5))
    err(`${at}: difficulty 는 1~5 정수`);
  if (item.lessonId && lessonIds && !lessonIds.has(item.lessonId))
    err(`${at}: lessonId "${item.lessonId}" 에 해당하는 레슨이 없음`);
  if (item.tags && !Array.isArray(item.tags)) err(`${at}: tags 는 배열`);
}

/** 코드 빈칸 문항: 템플릿의 {{1}}..{{n}} 이 빠짐없이 한 번씩, answer 가 그 수만큼 */
function checkCodeFill(item, at, err) {
  const { type, answer } = item;
  if (typeof item.template !== "string" || !item.template) return err(`${at}: ${type} 문항은 template 문자열이 필요함`);
  if (item.lang != null && !CODE_LANGS.includes(item.lang)) err(`${at}: lang 은 ${CODE_LANGS.join("|")} 중 하나`);
  const nums = [...item.template.matchAll(SLOT_RE)].map((m) => Number(m[1]));
  const n = nums.length;
  if (n === 0) err(`${at}: template 에 빈칸 {{1}} 이 없음`);
  const sorted = [...nums].sort((a, b) => a - b);
  if (sorted.some((v, i) => v !== i + 1)) err(`${at}: 빈칸 번호는 {{1}}..{{${n}}} 이 한 번씩이어야 함 (현재 ${nums.join(",")})`);
  if (!Array.isArray(answer) || answer.length !== n) return err(`${at}: answer 는 빈칸 수(${n})만큼의 배열`);
  if (type === "assemble") {
    const tiles = item.tiles;
    if (!Array.isArray(tiles) || tiles.length < n || tiles.some((t) => typeof t !== "string" || !t))
      return err(`${at}: tiles 는 빈칸 수 이상의 비어 있지 않은 문자열 배열`);
    const used = [];
    for (const a of answer) {
      const ks = Array.isArray(a) ? a : [a];
      if (ks.length === 0 || ks.some((k) => !Number.isInteger(k) || k < 0 || k >= tiles.length))
        err(`${at}: answer 의 조각 인덱스가 tiles 범위를 벗어남`);
      used.push(ks[0]);
    }
    if (new Set(used).size !== used.length) err(`${at}: 한 조각은 한 빈칸에만 쓸 수 있음 — 같은 글자가 두 번 필요하면 조각을 두 개 둘 것`);
    if (tiles.length === n) err(`${at}: 함정 조각이 하나도 없음 (tiles 가 빈칸 수와 같음)`);
  } else {
    const okStr = (a) => typeof a === "string" && a.trim() !== "";
    if (answer.some((a) => !(okStr(a) || (Array.isArray(a) && a.length > 0 && a.every(okStr)))))
      err(`${at}: fillin 의 answer[i] 는 정답 문자열 또는 허용 정답 문자열 배열`);
  }
  if (item.tests != null) {
    if (!Array.isArray(item.tests) || item.tests.some((t) => !isObj(t) || !Array.isArray(t.args) || !("expect" in t)))
      err(`${at}: tests 는 {args: [...], expect} 배열`);
    if ((item.lang || "python") !== "python") err(`${at}: tests 는 python 문항에서만 실행된다`);
  }
}

/**
 * @param {string} root 프로젝트 루트
 * @returns {{index: object, errors: string[], warnings: string[]}}
 */
export function readContent(root) {
  const contentDir = path.join(root, "content");
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);

  const registryPath = path.join(contentDir, "subjects.json");
  if (!exists(registryPath)) {
    return { index: { groups: [], subjects: [] }, errors: ["content/subjects.json 이 없습니다."], warnings };
  }

  let registry;
  try {
    registry = readJson(registryPath);
  } catch (e) {
    return { index: { groups: [], subjects: [] }, errors: [`content/subjects.json 파싱 실패: ${e.message}`], warnings };
  }

  const groups = (registry.groups || []).map((g, i) => ({ order: i + 1, ...g }));
  const groupIds = new Set(groups.map((g) => g.id));
  const seenLessonIds = new Set();
  const seenItemIds = new Set();
  const subjects = [];

  const onDisk = new Set(dirs(contentDir));

  for (const [si, entry] of (registry.subjects || []).entries()) {
    const sid = entry.id;
    if (!ID_RE.test(sid || "")) {
      err(`subjects.json[${si}]: 과목 id "${sid}" 형식 오류`);
      continue;
    }
    onDisk.delete(sid);
    const sdir = path.join(contentDir, sid);
    if (!exists(sdir)) {
      err(`과목 "${sid}": content/${sid}/ 디렉터리가 없음`);
      continue;
    }
    if (entry.group && !groupIds.has(entry.group)) err(`과목 "${sid}": 알 수 없는 group "${entry.group}"`);

    const metaPath = path.join(sdir, "subject.json");
    let meta = {};
    if (!exists(metaPath)) {
      err(`과목 "${sid}": subject.json 이 없음`);
    } else {
      try {
        meta = readJson(metaPath);
      } catch (e) {
        err(`과목 "${sid}": subject.json 파싱 실패 — ${e.message}`);
      }
    }

    const declared = Array.isArray(meta.chapters) ? meta.chapters : [];
    const chapterDirs = new Set(dirs(sdir).filter((d) => d !== "quiz" && d !== "exams" && !d.startsWith("_")));

    // ── 챕터 + 레슨 ──
    const chapters = [];
    const emptyChapters = [];
    for (const ch of declared) {
      if (!ID_RE.test(ch.id || "")) {
        err(`과목 "${sid}": 챕터 id "${ch.id}" 형식 오류`);
        continue;
      }
      chapterDirs.delete(ch.id);
      const cdir = path.join(sdir, ch.id);
      const lessons = [];
      if (!exists(cdir)) {
        emptyChapters.push(ch.id);
      } else {
        for (const [li, file] of files(cdir, ".md").entries()) {
          const abs = path.join(cdir, file);
          let parsed;
          try {
            parsed = fm(fs.readFileSync(abs, "utf8"));
          } catch (e) {
            err(`${sid}/${ch.id}/${file}: frontmatter 파싱 실패 — ${e.message}`);
            continue;
          }
          const a = parsed.attributes || {};
          const where = `${sid}/${ch.id}/${file}`;
          if (!ID_RE.test(a.id || "")) err(`${where}: frontmatter id 누락/형식 오류`);
          else if (seenLessonIds.has(a.id)) err(`${where}: 레슨 id "${a.id}" 가 중복됨`);
          else seenLessonIds.add(a.id);
          if (!a.title) err(`${where}: frontmatter title 누락`);
          if (!LEVELS.includes(a.level)) err(`${where}: level 은 ${LEVELS.join("|")} 중 하나 (현재 ${a.level})`);
          if (a.minutes != null && typeof a.minutes !== "number") err(`${where}: minutes 는 숫자`);

          lessons.push({
            id: a.id,
            title: a.title,
            level: a.level,
            minutes: typeof a.minutes === "number" ? a.minutes : 20,
            tags: Array.isArray(a.tags) ? a.tags : [],
            prereq: Array.isArray(a.prereq) ? a.prereq : [],
            summary: a.summary || "",
            subjectId: sid,
            chapterId: ch.id,
            order: li,
            path: `/content/${sid}/${ch.id}/${file}`,
          });
        }
        if (lessons.length === 0) emptyChapters.push(ch.id);
      }
      chapters.push({ id: ch.id, title: ch.title || ch.id, desc: ch.desc || "", lessons });
    }
    if (emptyChapters.length > 0)
      warn(
        `과목 "${sid}": 챕터 ${emptyChapters.length}/${declared.length}개가 아직 비어 있음 (${emptyChapters
          .slice(0, 3)
          .join(", ")}${emptyChapters.length > 3 ? " …" : ""})`
      );
    for (const orphan of chapterDirs) warn(`과목 "${sid}": 디렉터리 "${orphan}" 이 subject.json chapters 에 없음 (무시됨)`);

    const lessonIds = new Set(chapters.flatMap((c) => c.lessons.map((l) => l.id)));

    // ── 문제은행 ──
    const quizByChapter = {};
    const qdir = path.join(sdir, "quiz");
    for (const file of files(qdir, ".json")) {
      const chapterId = file.replace(/\.json$/, "");
      const where = `${sid}/quiz/${file}`;
      if (!chapters.some((c) => c.id === chapterId))
        err(`${where}: 대응하는 챕터 "${chapterId}" 가 subject.json 에 없음`);
      let bank;
      try {
        bank = readJson(path.join(qdir, file));
      } catch (e) {
        err(`${where}: 파싱 실패 — ${e.message}`);
        continue;
      }
      const items = Array.isArray(bank.items) ? bank.items : [];
      if (items.length === 0) warn(`${where}: 문항이 비어 있음`);
      for (const item of items) {
        if (item?.id) {
          if (seenItemIds.has(item.id)) err(`${where}: 문항 id "${item.id}" 가 중복됨`);
          else seenItemIds.add(item.id);
        }
        checkItem(item, where, err, lessonIds);
      }
      quizByChapter[chapterId] = { count: items.length, path: `/content/${sid}/quiz/${file}` };
    }

    // ── 모의고사 ──
    const exams = [];
    const edir = path.join(sdir, "exams");
    for (const file of files(edir, ".json")) {
      const where = `${sid}/exams/${file}`;
      let exam;
      try {
        exam = readJson(path.join(edir, file));
      } catch (e) {
        err(`${where}: 파싱 실패 — ${e.message}`);
        continue;
      }
      if (!ID_RE.test(exam.id || "")) err(`${where}: exam id 형식 오류`);
      if (exam.id && `${exam.id}.json` !== file) err(`${where}: 파일명과 exam id 가 다름 (${exam.id})`);
      if (!exam.title) err(`${where}: title 누락`);
      if (typeof exam.durationMin !== "number" || exam.durationMin <= 0) err(`${where}: durationMin 은 양수`);

      const sections = Array.isArray(exam.sections) ? exam.sections : [];
      const sectionIds = new Set(sections.map((s) => s.id));
      if (sections.length === 0) err(`${where}: sections 가 비어 있음`);
      const items = Array.isArray(exam.items) ? exam.items : [];
      for (const item of items) {
        if (item?.id) {
          if (seenItemIds.has(item.id)) err(`${where}: 문항 id "${item.id}" 가 중복됨`);
          else seenItemIds.add(item.id);
        }
        checkItem(item, where, err, lessonIds);
        if (sections.length > 0 && !sectionIds.has(item?.sectionId))
          err(`${where} 문항 ${item?.id}: sectionId "${item?.sectionId}" 가 sections 에 없음`);
      }
      for (const s of sections) {
        const actual = items.filter((i) => i.sectionId === s.id).length;
        if (typeof s.count === "number" && s.count !== actual)
          err(`${where}: 섹션 "${s.id}" 선언 문항수 ${s.count} ≠ 실제 ${actual}`);
      }

      exams.push({
        id: exam.id,
        title: exam.title,
        kind: exam.kind || "written",
        subjectId: sid,
        durationMin: exam.durationMin,
        itemCount: items.length,
        sections: sections.map((s) => ({ id: s.id, name: s.name, count: s.count ?? 0, cutoff: s.cutoff ?? null })),
        scoring: exam.scoring || { passTotal: 0.6, perSectionCutoff: false },
        path: `/content/${sid}/exams/${file}`,
      });
    }

    const allLessons = chapters.flatMap((c) => c.lessons);
    subjects.push({
      id: sid,
      title: entry.title || meta.title || sid,
      short: entry.short || entry.title || sid,
      group: entry.group || "misc",
      color: entry.color || "#1F8A4C",
      icon: entry.icon || "",
      order: entry.order ?? si + 1,
      tagline: meta.tagline || entry.tagline || "",
      about: meta.about || "",
      exam: meta.exam || entry.exam || null,
      chapters: chapters.map((c) => ({
        ...c,
        quizCount: quizByChapter[c.id]?.count ?? 0,
        quizPath: quizByChapter[c.id]?.path ?? null,
      })),
      exams,
      counts: {
        chapters: chapters.length,
        lessons: allLessons.length,
        minutes: allLessons.reduce((a, l) => a + l.minutes, 0),
        quizItems: Object.values(quizByChapter).reduce((a, q) => a + q.count, 0),
        exams: exams.length,
      },
    });
  }

  for (const orphan of onDisk) warn(`content/${orphan}/ 이 subjects.json 에 등록되지 않음 (무시됨)`);

  // prereq 참조 검사 (전 과목 레슨 id 수집 후)
  for (const s of subjects) {
    for (const c of s.chapters) {
      for (const l of c.lessons) {
        for (const p of l.prereq) {
          if (!seenLessonIds.has(p)) err(`레슨 "${l.id}": prereq "${p}" 에 해당하는 레슨이 없음`);
        }
      }
    }
  }

  subjects.sort((a, b) => a.order - b.order);

  const index = {
    generatedAt: new Date().toISOString(),
    groups,
    subjects,
    totals: {
      subjects: subjects.length,
      lessons: subjects.reduce((a, s) => a + s.counts.lessons, 0),
      quizItems: subjects.reduce((a, s) => a + s.counts.quizItems, 0),
      exams: subjects.reduce((a, s) => a + s.counts.exams, 0),
      minutes: subjects.reduce((a, s) => a + s.counts.minutes, 0),
    },
  };

  return { index, errors, warnings };
}
