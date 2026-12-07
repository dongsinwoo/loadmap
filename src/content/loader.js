/**
 * 콘텐츠 접근 계층.
 * - 인덱스(메타)는 빌드 산출물이라 동기적으로 즉시 사용 가능
 * - 본문/문제/모의고사는 import.meta.glob 으로 파일 단위 지연 로딩
 */
import index from "../generated/content-index.json";

/* ── 지연 로딩 글롭 ── */
const mdFiles = import.meta.glob("/content/**/*.md", { query: "?raw", import: "default" });
const jsonFiles = import.meta.glob("/content/**/*.json");

/* ── 인덱스 파생 룩업 ── */
export const GROUPS = index.groups;
export const SUBJECTS = index.subjects;
export const TOTALS = index.totals;

const subjectById = new Map(SUBJECTS.map((s) => [s.id, s]));
const chapterByKey = new Map();
const lessonById = new Map();
const examById = new Map();
const lessonsBySubject = new Map();

for (const s of SUBJECTS) {
  const flat = [];
  for (const c of s.chapters) {
    chapterByKey.set(`${s.id}/${c.id}`, { ...c, subjectId: s.id });
    for (const l of c.lessons) {
      lessonById.set(l.id, l);
      flat.push(l);
    }
  }
  lessonsBySubject.set(s.id, flat);
  for (const e of s.exams) examById.set(e.id, e);
}

export const ALL_LESSONS = SUBJECTS.flatMap((s) => lessonsBySubject.get(s.id));
export const ALL_EXAMS = SUBJECTS.flatMap((s) => s.exams);

export const getSubject = (id) => subjectById.get(id) || null;
export const getChapter = (subjectId, chapterId) => chapterByKey.get(`${subjectId}/${chapterId}`) || null;
export const getLesson = (id) => lessonById.get(id) || null;
export const getExam = (id) => examById.get(id) || null;
/** 과목 내 레슨을 챕터 순서 → 파일 순서로 평탄화한 배열 */
export const getSubjectLessons = (subjectId) => lessonsBySubject.get(subjectId) || [];

export function getGroupedSubjects() {
  return GROUPS.map((g) => ({ ...g, subjects: SUBJECTS.filter((s) => s.group === g.id) })).filter(
    (g) => g.subjects.length > 0
  );
}

/** 같은 과목 안에서의 이전/다음 레슨 */
export function getLessonNeighbors(lessonId) {
  const lesson = lessonById.get(lessonId);
  if (!lesson) return { prev: null, next: null };
  const flat = lessonsBySubject.get(lesson.subjectId) || [];
  const i = flat.findIndex((l) => l.id === lessonId);
  return { prev: i > 0 ? flat[i - 1] : null, next: i >= 0 && i < flat.length - 1 ? flat[i + 1] : null };
}

/* ── 본문 로딩 ── */
const bodyCache = new Map();

export async function loadLessonBody(lesson) {
  if (!lesson) throw new Error("레슨을 찾을 수 없습니다.");
  if (bodyCache.has(lesson.path)) return bodyCache.get(lesson.path);
  const importer = mdFiles[lesson.path];
  if (!importer) throw new Error(`본문 파일이 없습니다: ${lesson.path}`);
  const raw = await importer();
  const body = stripFrontmatter(raw);
  bodyCache.set(lesson.path, body);
  return body;
}

/** frontmatter 블록을 제거하고 본문만 남긴다 (인덱스가 이미 메타를 갖고 있음) */
function stripFrontmatter(raw) {
  if (!raw.startsWith("---")) return raw;
  const end = raw.indexOf("\n---", 3);
  if (end === -1) return raw;
  return raw.slice(raw.indexOf("\n", end + 1) + 1);
}

/* ── 문제 / 모의고사 로딩 ── */
const jsonCache = new Map();

async function loadJson(path) {
  if (jsonCache.has(path)) return jsonCache.get(path);
  const importer = jsonFiles[path];
  if (!importer) throw new Error(`파일이 없습니다: ${path}`);
  const mod = await importer();
  const data = mod.default ?? mod;
  jsonCache.set(path, data);
  return data;
}

/** 챕터 문제은행의 문항 배열. 없으면 빈 배열. */
export async function loadQuizItems(subjectId, chapterId) {
  const ch = getChapter(subjectId, chapterId);
  if (!ch?.quizPath) return [];
  const bank = await loadJson(ch.quizPath);
  return (bank.items || []).map((it) => ({ ...it, subjectId, chapterId }));
}

/** 과목 전체 문항 (챕터 순서대로) */
export async function loadSubjectQuizItems(subjectId) {
  const s = getSubject(subjectId);
  if (!s) return [];
  const banks = await Promise.all(
    s.chapters.filter((c) => c.quizPath).map((c) => loadQuizItems(subjectId, c.id))
  );
  return banks.flat();
}

/** 모의고사 전문 (문항 포함) */
export async function loadExam(examId) {
  const meta = getExam(examId);
  if (!meta) throw new Error(`모의고사를 찾을 수 없습니다: ${examId}`);
  const exam = await loadJson(meta.path);
  return { ...meta, ...exam, sections: exam.sections || meta.sections, items: exam.items || [] };
}

/** id 로 문항 하나를 찾는다 (오답노트·복습에서 사용). 과목/챕터/시험 전체를 훑는다. */
const itemIndexPromise = { current: null };

export function loadItemIndex() {
  if (!itemIndexPromise.current) {
    itemIndexPromise.current = (async () => {
      const map = new Map();
      const paths = new Set();
      for (const s of SUBJECTS) {
        for (const c of s.chapters) if (c.quizPath) paths.add([c.quizPath, s.id, c.id]);
        for (const e of s.exams) paths.add([e.path, s.id, null]);
      }
      await Promise.all(
        [...paths].map(async ([p, subjectId, chapterId]) => {
          try {
            const data = await loadJson(p);
            for (const it of data.items || []) {
              map.set(it.id, { ...it, subjectId, chapterId: chapterId ?? it.chapterId ?? null, examId: data.id ?? null });
            }
          } catch {
            /* 검증 스크립트가 잡아내므로 런타임에서는 무시 */
          }
        })
      );
      return map;
    })();
  }
  return itemIndexPromise.current;
}

export async function getItemsByIds(ids) {
  const map = await loadItemIndex();
  return ids.map((id) => map.get(id)).filter(Boolean);
}

/* ── 검색 ── */
/** 인덱스(제목·태그) 기반 즉시 검색. 본문 전문 검색은 searchFullText 사용. */
export function searchIndex(query, limit = 40) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const out = [];
  for (const s of SUBJECTS) {
    if (s.title.toLowerCase().includes(q)) out.push({ kind: "subject", subject: s, score: 3 });
    for (const c of s.chapters) {
      if (c.title.toLowerCase().includes(q)) out.push({ kind: "chapter", subject: s, chapter: c, score: 2 });
      for (const l of c.lessons) {
        const hay = `${l.title} ${l.tags.join(" ")} ${l.summary}`.toLowerCase();
        if (hay.includes(q)) out.push({ kind: "lesson", subject: s, chapter: c, lesson: l, score: 1 });
      }
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

/** 본문까지 훑는 전문 검색 (모든 md 를 로드하므로 명시적 호출 시에만) */
export async function searchFullText(query, limit = 30) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const hits = [];
  await Promise.all(
    ALL_LESSONS.map(async (l) => {
      if (hits.length >= limit * 3) return;
      try {
        const body = await loadLessonBody(l);
        const i = body.toLowerCase().indexOf(q);
        if (i === -1) return;
        const start = Math.max(0, i - 60);
        hits.push({
          kind: "body",
          lesson: l,
          subject: getSubject(l.subjectId),
          excerpt: (start > 0 ? "…" : "") + body.slice(start, i + q.length + 90).replace(/\s+/g, " ") + "…",
        });
      } catch {
        /* 무시 */
      }
    })
  );
  return hits.slice(0, limit);
}
