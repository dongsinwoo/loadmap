import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getLesson, getSubject, getChapter, getLessonNeighbors, loadLessonBody } from "../content/loader.js";
import { useStudy } from "../store/StudyContext.jsx";
import { PROGRESS } from "../data/repo.js";
import Markdown from "../components/Markdown.jsx";
import NoteBox from "../components/NoteBox.jsx";
import NoteDock from "../components/NoteDock.jsx";
import InkDock from "../components/InkDock.jsx";
import { PageHead, LevelTag, Empty } from "../components/ui.jsx";

export default function Lesson() {
  const { subjectId, lessonId } = useParams();
  const lesson = getLesson(lessonId);
  const subject = getSubject(subjectId);
  const { progress, notes, toggleLessonDone, saveNote } = useStudy();

  const [body, setBody] = useState(null);
  const [loadErr, setLoadErr] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setBody(null);
    setLoadErr(null);
    if (!lesson) return;
    loadLessonBody(lesson)
      .then((b) => !cancelled && setBody(b))
      .catch((e) => !cancelled && setLoadErr(e.message));
    return () => {
      cancelled = true;
    };
  }, [lesson]);

  const toc = useMemo(() => (body ? extractToc(body) : []), [body]);

  if (!lesson || !subject) return <Empty emoji="🔍">레슨을 찾을 수 없습니다.</Empty>;

  const chapter = getChapter(subject.id, lesson.chapterId);
  const { prev, next } = getLessonNeighbors(lesson.id);
  const done = progress[lesson.id]?.status === PROGRESS.DONE;
  const noteId = `lesson:${lesson.id}`;

  return (
    <>
      <PageHead
        crumbs={[
          { label: subject.short, to: `/s/${subject.id}` },
          { label: chapter?.title || lesson.chapterId },
        ]}
        title={lesson.title}
        sub={
          <>
            <LevelTag level={lesson.level} /> <b>{lesson.minutes}분</b> 예상
            {lesson.tags.length > 0 && ` · ${lesson.tags.join(" · ")}`}
          </>
        }
      />

      <div className="lesson-wrap">
        <div style={{ minWidth: 0 }}>
          <div className="card">
            {loadErr ? (
              <Empty emoji="⚠️">본문을 불러오지 못했습니다: {loadErr}</Empty>
            ) : body === null ? (
              <p style={{ fontSize: 13, color: "var(--sub)" }}>본문 불러오는 중…</p>
            ) : (
              <Markdown>{body}</Markdown>
            )}
          </div>

          <div className="card" style={{ marginTop: 16, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <button className={`btn ${done ? "" : "pri"}`} onClick={() => toggleLessonDone(lesson)}>
              {done ? "✓ 완료됨 — 되돌리기" : "이 레슨 완료로 표시"}
            </button>
            {chapter?.quizCount > 0 && (
              <Link className="btn" to={`/quiz/${subject.id}/${chapter.id}`}>
                이 챕터 문제 {chapter.quizCount}개 풀기 →
              </Link>
            )}
          </div>

          <div className="lesson-nav">
            {prev ? (
              <Link to={`/s/${prev.subjectId}/l/${prev.id}`}>
                <span className="dir">← 이전</span>
                <span className="tl">{prev.title}</span>
              </Link>
            ) : (
              <span>
                <span className="dir">← 이전</span>
                <span className="tl">첫 레슨입니다</span>
              </span>
            )}
            {next ? (
              <Link to={`/s/${next.subjectId}/l/${next.id}`} className="next">
                <span className="dir">다음 →</span>
                <span className="tl">{next.title}</span>
              </Link>
            ) : (
              <span className="next">
                <span className="dir">다음 →</span>
                <span className="tl">마지막 레슨입니다</span>
              </span>
            )}
          </div>
        </div>

        {toc.length > 1 && (
          <nav className="lesson-toc">
            <div className="tt">목차</div>
            {toc.map((h) => (
              <a key={h.id} href={`#${h.id}`} className={h.depth >= 3 ? "d2" : ""}>
                {h.text}
              </a>
            ))}
          </nav>
        )}
      </div>

      <NoteDock
        value={notes[noteId]?.text || ""}
        onSave={(text) => saveNote(noteId, text, { kind: "lesson", subjectId: subject.id, lessonId: lesson.id })}
        title={lesson.title}
      />
      <InkDock lessonId={lesson.id} subjectId={subject.id} title={lesson.title} />
    </>
  );
}

export { NoteBox };

/** 마크다운 본문에서 ## / ### 헤딩을 뽑아 TOC 를 만든다 (rehype-slug 와 동일 규칙) */
function extractToc(md) {
  const out = [];
  let inCode = false;
  for (const line of md.split("\n")) {
    if (line.trimStart().startsWith("```")) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const m = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/[*_`$]/g, "").trim();
    out.push({ depth: m[1].length, text, id: slugify(text) });
  }
  return out;
}

/** github-slugger 와 같은 결과를 내는 최소 구현 */
function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\p{M}\s-]/gu, "")
    .replace(/\s+/g, "-");
}
