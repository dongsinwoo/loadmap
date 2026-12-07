import { useMemo } from "react";
import { Link } from "react-router-dom";
import { getGroupedSubjects, getLesson, getSubject, TOTALS, ALL_EXAMS } from "../content/loader.js";
import { useStudy } from "../store/StudyContext.jsx";
import {
  overallStats,
  subjectStats,
  streakDays,
  studyDayCount,
  dueCards,
  unresolvedWrongs,
  examDdays,
  lastStudied,
} from "../store/selectors.js";
import Calendar from "../components/Calendar.jsx";
import { PageHead, Section, Stat, LabeledBar, ProgressBar, Empty } from "../components/ui.jsx";
import { fmtDday } from "../lib/date.js";

export default function Dashboard() {
  const { progress, days, cards, wrongs, attempts, settings, toggleDay, migration } = useStudy();

  const all = useMemo(() => overallStats(progress), [progress]);
  const streak = useMemo(() => streakDays(days), [days]);
  const due = dueCards(cards).length;
  const openWrongs = unresolvedWrongs(wrongs).length;
  const ddays = examDdays(settings);
  const groups = getGroupedSubjects();
  const last = lastStudied(progress);
  const lastLesson = last ? getLesson(last.id) : null;
  const recentExams = attempts.filter((a) => a.mode === "exam" && a.finishedAt).slice(0, 4);

  return (
    <>
      <PageHead
        crumbs={[{ label: "HOME" }]}
        title="학습 관제"
        sub={
          <>
            전체 <b>{TOTALS.subjects}</b>개 과목 · <b>{TOTALS.lessons}</b>개 레슨 · 문항 <b>{TOTALS.quizItems}</b>개
            {TOTALS.exams > 0 && <> · 모의고사 <b>{TOTALS.exams}</b>회차</>}
          </>
        }
      />

      {migration && (
        <div className="card" style={{ marginBottom: 16, borderColor: "var(--grn)", background: "var(--grnl)" }}>
          <b style={{ fontSize: 13.5 }}>이전 로드맵 데이터를 가져왔습니다</b>
          <p style={{ fontSize: 12.5, margin: "6px 0 0", color: "var(--grnd)" }}>
            완료 표시 {migration.progress}건 · 노트 {migration.notes}건 · 학습일 {migration.days}일
            {migration.unmapped > 0 && ` (매칭되지 않은 체크 ${migration.unmapped}건은 보존만 해두었습니다)`}
          </p>
        </div>
      )}

      <div className="stats" style={{ marginBottom: 16 }}>
        <Stat value={streak} label="연속 학습(일)" tone="o" />
        <Stat value={studyDayCount(days)} label="총 학습일" />
        <Stat value={due} label="오늘 복습 예정" tone={due > 0 ? "r" : ""} to="/review" />
        <Stat value={`${all.pct}%`} label="전체 진행률" />
      </div>

      {ddays.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="sec">
            <span className="pill">D-DAY</span>
            <b>시험 일정</b>
            <span className="right">
              <Link to="/settings">날짜 수정</Link>
            </span>
          </div>
          <div className="kpi-grid">
            {ddays.map(({ subject, date, dday }) => (
              <Link key={subject.id} to={`/s/${subject.id}`} className="kpi" style={{ textDecoration: "none" }}>
                <b style={{ color: dday <= 30 ? "var(--red)" : "var(--grnd)" }}>{fmtDday(dday)}</b>
                <span>
                  {subject.short} · {date}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid g2">
        <div className="card">
          <div className="sec">
            <span className="pill">CALENDAR</span>
            <b>학습 달력</b>
          </div>
          <Calendar days={days} onToggleDay={toggleDay} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="card">
            <div className="sec">
              <span className="pill">NEXT</span>
              <b>이어서 학습하기</b>
            </div>
            {lastLesson ? (
              <>
                <Link to={`/s/${lastLesson.subjectId}/l/${lastLesson.id}`} className="row-link">
                  <span className="n">▶</span>
                  <span className="t">{lastLesson.title}</span>
                  <span className="meta">{getSubject(lastLesson.subjectId)?.short}</span>
                </Link>
              </>
            ) : (
              <p style={{ fontSize: 12.5, color: "var(--sub)", margin: 0 }}>
                아직 학습 기록이 없습니다. 왼쪽에서 과목을 골라 시작하세요.
              </p>
            )}

            <div className="btn-row" style={{ marginTop: 12 }}>
              <Link className={`btn ${due > 0 ? "pri" : ""}`} to="/review">
                복습 {due > 0 ? `${due}장` : "없음"}
              </Link>
              <Link className="btn" to="/wrongs">
                오답 {openWrongs}개
              </Link>
              <Link className="btn" to="/search">
                검색
              </Link>
            </div>
          </div>

          {recentExams.length > 0 && (
            <div className="card">
              <div className="sec">
                <span className="pill">SCORE</span>
                <b>최근 모의고사</b>
              </div>
              {recentExams.map((a) => (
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

          {ALL_EXAMS.length > 0 && recentExams.length === 0 && (
            <div className="card">
              <div className="sec">
                <span className="pill">EXAM</span>
                <b>응시 가능한 모의고사</b>
              </div>
              {ALL_EXAMS.slice(0, 4).map((e) => (
                <Link key={e.id} to={`/exam/${e.id}`} className="row-link">
                  <span className="n">📝</span>
                  <span className="t">{e.title}</span>
                  <span className="meta">{e.itemCount}문항</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="sec">
          <span className="pill">PROGRESS</span>
          <b>과목별 진행률</b>
          <span className="right">
            {all.done} / {all.total} 레슨 완료
          </span>
        </div>
        <ProgressBar pct={all.pct} />

        {groups.map((g) => (
          <div key={g.id} style={{ marginTop: 16 }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".12em", color: "var(--sub)", marginBottom: 8 }}>
              {g.name}
            </div>
            {g.subjects.map((s) => {
              const st = subjectStats(progress, s.id);
              return (
                <LabeledBar
                  key={s.id}
                  label={s.title}
                  pct={st.pct}
                  value={st.total ? `${st.done}/${st.total}` : "준비 중"}
                  color={s.color}
                  to={`/s/${s.id}`}
                />
              );
            })}
          </div>
        ))}

        {all.total === 0 && (
          <Empty emoji="🌱">
            아직 콘텐츠가 없습니다. `content/` 아래에 레슨을 추가하면 자동으로 여기에 나타납니다.
          </Empty>
        )}
      </div>
    </>
  );
}
