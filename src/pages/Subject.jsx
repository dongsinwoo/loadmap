import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSubject } from "../content/loader.js";
import { useStudy } from "../store/StudyContext.jsx";
import { subjectStats, chapterStats } from "../store/selectors.js";
import { PROGRESS } from "../data/repo.js";
import { PageHead, Section, ProgressBar, LevelTag, Empty, LabeledBar } from "../components/ui.jsx";
import { fmtDday, ddayFrom } from "../lib/date.js";

const LEVELS = [
  { id: "all", label: "전체" },
  { id: "basic", label: "기초" },
  { id: "core", label: "핵심" },
  { id: "advanced", label: "심화" },
];

export default function Subject() {
  const { subjectId } = useParams();
  const subject = getSubject(subjectId);
  const { progress, settings, attempts } = useStudy();
  const [level, setLevel] = useState("all");
  const [hideDone, setHideDone] = useState(false);

  const stats = useMemo(() => (subject ? subjectStats(progress, subject.id) : null), [progress, subject]);

  if (!subject) {
    return <Empty emoji="🔍">과목을 찾을 수 없습니다.</Empty>;
  }

  const examDate = settings.examDates?.[subject.id];
  const examDday = examDate ? ddayFrom(examDate) : null;
  const examOver = examDday !== null && examDday < 0;
  const recentAttempts = attempts.filter((a) => a.subjectId === subject.id && a.finishedAt).slice(0, 3);
  const empty = stats.total === 0;

  return (
    <>
      <PageHead
        crumbs={[{ label: subject.icon ? `${subject.icon} 과목` : "과목" }, { label: subject.title }]}
        title={subject.title}
        sub={subject.tagline}
        right={
          examDate ? (
            <span className={`badge ${examOver ? "ok" : "now"}`}>
              {examOver ? "시험 종료" : fmtDday(examDday)} · {examDate}
            </span>
          ) : null
        }
      />

      {subject.about && (
        <div className="card" style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 13.5, lineHeight: 1.75, margin: 0, color: "var(--sub)" }}>{subject.about}</p>
        </div>
      )}

      {!empty && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
            <b style={{ fontSize: 15 }}>진행률</b>
            <span className="mono" style={{ fontSize: 13, color: "var(--grnd)" }}>
              {stats.done} / {stats.total} 레슨 · {stats.pct}%
            </span>
            <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--sub)" }}>
              총 학습량 약 {Math.round(stats.minutes / 60)}시간
            </span>
          </div>
          <ProgressBar pct={stats.pct} color={subject.color} />
        </div>
      )}

      {subject.exams.length > 0 && (
        <Section label="모의고사" title="시험 응시" right={`${subject.exams.length}회차`}>
          {subject.exams.map((e) => (
            <Link key={e.id} to={`/exam/${e.id}`} className="row-link">
              <span className="n">📝</span>
              <span className="t">{e.title}</span>
              <span className="meta">
                {e.itemCount}문항 · {e.durationMin}분
              </span>
            </Link>
          ))}
          {recentAttempts.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".12em", color: "var(--sub)", marginBottom: 8 }}>
                최근 응시
              </div>
              {recentAttempts.map((a) => (
                <LabeledBar
                  key={a.id}
                  label={a.title || a.examId}
                  pct={Math.round((a.score ?? 0) * 100)}
                  value={`${Math.round((a.score ?? 0) * 100)}점`}
                  color={a.passed ? "var(--grn)" : "var(--red)"}
                  to={`/exam/${a.examId}/r/${a.id}`}
                />
              ))}
            </div>
          )}
        </Section>
      )}

      {empty ? (
        <div className="card" style={{ marginTop: 16 }}>
          <Empty emoji="🧱">
            아직 이 과목의 본문이 준비되지 않았습니다.
            <br />
            아래 목차가 채워질 예정입니다.
          </Empty>
          <div style={{ marginTop: 8 }}>
            {subject.chapters.map((c) => (
              <div key={c.id} className="row-link" style={{ cursor: "default", opacity: 0.65 }}>
                <span className="t">{c.title}</span>
                <span className="meta">준비 중</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="toolbar" style={{ marginTop: 16 }}>
            {LEVELS.map((l) => (
              <button key={l.id} className={`chip ${level === l.id ? "on" : ""}`} onClick={() => setLevel(l.id)}>
                {l.label}
              </button>
            ))}
            <button className={`chip ${hideDone ? "on" : ""}`} onClick={() => setHideDone((v) => !v)}>
              완료 숨기기
            </button>
          </div>

          {subject.chapters.map((chapter) => (
            <ChapterCard
              key={chapter.id}
              subject={subject}
              chapter={chapter}
              progress={progress}
              level={level}
              hideDone={hideDone}
            />
          ))}
        </>
      )}
    </>
  );
}

function ChapterCard({ subject, chapter, progress, level, hideDone }) {
  const st = chapterStats(progress, chapter);
  const lessons = chapter.lessons.filter(
    (l) => (level === "all" || l.level === level) && !(hideDone && progress[l.id]?.status === PROGRESS.DONE)
  );

  if (chapter.lessons.length === 0) {
    return (
      <div className="card pad-sm" style={{ marginBottom: 12, opacity: 0.6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <b style={{ fontSize: 14 }}>{chapter.title}</b>
          <span className="meta" style={{ marginLeft: "auto", fontSize: 11, color: "var(--sub)" }}>
            준비 중
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4, flexWrap: "wrap" }}>
        <b style={{ fontSize: 15 }}>{chapter.title}</b>
        <span className="mono" style={{ fontSize: 11, color: "var(--sub)" }}>
          {st.done}/{st.total}
        </span>
        {chapter.quizCount > 0 && (
          <Link to={`/quiz/${subject.id}/${chapter.id}`} className="btn sm" style={{ marginLeft: "auto" }}>
            문제 {chapter.quizCount}개 풀기
          </Link>
        )}
      </div>
      {chapter.desc && <p style={{ fontSize: 12, color: "var(--sub)", margin: "0 0 10px" }}>{chapter.desc}</p>}
      <ProgressBar pct={st.pct} color={subject.color} />

      <div style={{ marginTop: 10 }}>
        {lessons.length === 0 ? (
          <p style={{ fontSize: 12, color: "var(--sub)", margin: 0 }}>필터에 해당하는 레슨이 없습니다.</p>
        ) : (
          lessons.map((l, i) => {
            const done = progress[l.id]?.status === PROGRESS.DONE;
            return (
              <Link key={l.id} to={`/s/${subject.id}/l/${l.id}`} className={`row-link ${done ? "done" : ""}`}>
                <span className="n">{done ? "✓" : String(i + 1).padStart(2, "0")}</span>
                <span className="t">{l.title}</span>
                <LevelTag level={l.level} />
                <span className="meta">{l.minutes}분</span>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
