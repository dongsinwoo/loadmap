import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getLesson, getSubject, SUBJECTS } from "../content/loader.js";
import { useStudy } from "../store/StudyContext.jsx";
import { PageHead, Empty } from "../components/ui.jsx";
import Markdown from "../components/Markdown.jsx";

/** 내가 쓴 노트를 한곳에 모아 본다. */
export default function Notes() {
  const { notes } = useStudy();
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);

  const rows = useMemo(() => {
    const list = Object.values(notes).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
    return filter === "all" ? list : list.filter((n) => n.subjectId === filter);
  }, [notes, filter]);

  const subjectsWithNotes = SUBJECTS.filter((s) => Object.values(notes).some((n) => n.subjectId === s.id));

  return (
    <>
      <PageHead crumbs={[{ label: "노트" }]} title="내 노트" sub={`${Object.keys(notes).length}개의 노트`} />

      {subjectsWithNotes.length > 0 && (
        <div className="toolbar">
          <button className={`chip ${filter === "all" ? "on" : ""}`} onClick={() => setFilter("all")}>
            전체
          </button>
          {subjectsWithNotes.map((s) => (
            <button key={s.id} className={`chip ${filter === s.id ? "on" : ""}`} onClick={() => setFilter(s.id)}>
              {s.short}
            </button>
          ))}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="card">
          <Empty emoji="📝">아직 작성한 노트가 없습니다. 레슨 하단에서 바로 쓸 수 있습니다.</Empty>
        </div>
      ) : (
        rows.map((n) => {
          const lesson = n.lessonId ? getLesson(n.lessonId) : null;
          const subject = getSubject(n.subjectId);
          const open = openId === n.id;
          return (
            <div key={n.id} className="card pad-sm" style={{ marginBottom: 10 }}>
              <div
                style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}
                onClick={() => setOpenId(open ? null : n.id)}
              >
                <b style={{ fontSize: 13.5, flex: 1, minWidth: 0 }}>
                  {lesson ? lesson.title : n.legacyKey ? `이전 로드맵 메모 (${n.legacyKey})` : n.id}
                </b>
                <span style={{ fontSize: 11, color: "var(--sub)", flex: "none" }}>
                  {subject?.short || "―"} · {n.updatedAt?.slice(0, 10)}
                </span>
              </div>
              {open ? (
                <div style={{ marginTop: 10 }}>
                  <Markdown>{n.text}</Markdown>
                  {lesson && (
                    <Link className="btn sm" to={`/s/${lesson.subjectId}/l/${lesson.id}`} style={{ marginTop: 10 }}>
                      레슨에서 편집 →
                    </Link>
                  )}
                </div>
              ) : (
                <p style={{ fontSize: 12.5, color: "var(--sub)", margin: "6px 0 0", lineHeight: 1.6 }}>
                  {n.text.replace(/\s+/g, " ").slice(0, 120)}
                  {n.text.length > 120 ? "…" : ""}
                </p>
              )}
            </div>
          );
        })
      )}
    </>
  );
}
