import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSubject, loadExam } from "../content/loader.js";
import { gradeItem } from "../engine/grading.js";
import * as repo from "../data/repo.js";
import QuestionCard from "../components/QuestionCard.jsx";
import { PageHead, Empty, Stat } from "../components/ui.jsx";
import { fmtDuration } from "../lib/date.js";

export default function ExamResult() {
  const { examId, attemptId } = useParams();
  const [exam, setExam] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("wrong"); // wrong | all

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadExam(examId), repo.getAttempt(attemptId)])
      .then(([e, a]) => {
        if (cancelled) return;
        if (!a) setError("응시 기록을 찾을 수 없습니다.");
        setExam(e);
        setAttempt(a);
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [examId, attemptId]);

  if (error) return <Empty emoji="⚠️">{error}</Empty>;
  if (!exam || !attempt) return <p style={{ fontSize: 13, color: "var(--sub)" }}>결과 불러오는 중…</p>;

  const subject = getSubject(exam.subjectId);
  const pct = Math.round((attempt.score ?? 0) * 100);
  const results = Object.fromEntries(exam.items.map((it) => [it.id, gradeItem(it, attempt.answers[it.id])]));
  const shown = exam.items.filter((it) => (filter === "all" ? true : results[it.id]?.correct !== true));

  return (
    <>
      <PageHead
        crumbs={[
          { label: subject?.short || "과목", to: `/s/${exam.subjectId}` },
          { label: "모의고사 결과" },
        ]}
        title={exam.title}
        sub={`응시일 ${attempt.startedAt.slice(0, 10)} · 소요 ${fmtDuration(attempt.elapsedSec || 0)}`}
      />

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="score-hero">
          <div className={`big ${attempt.passed ? "pass" : "fail"}`}>{attempt.scaled != null ? attempt.scaled : pct}</div>
          <div className="verdict" style={{ color: attempt.passed ? "var(--grn)" : "var(--red)" }}>
            {attempt.passed ? "합격 기준 충족" : attempt.failedBySection ? "과목 과락으로 불합격" : "불합격"}
          </div>
          <div className="sub">
            {attempt.correct} / {attempt.total} 정답 · 정답률 {pct}%
            {attempt.scaled != null && ` · 환산 ${attempt.scaled}점`}
          </div>
        </div>
      </div>

      {attempt.sections?.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="sec">
            <b>과목별 점수</b>
            <span className="right">과락 기준 미달은 붉게 표시됩니다</span>
          </div>
          <table className="sec-table">
            <thead>
              <tr>
                <th>과목</th>
                <th className="num">정답</th>
                <th className="num">정답률</th>
                <th className="num">판정</th>
              </tr>
            </thead>
            <tbody>
              {attempt.sections.map((s) => (
                <tr key={s.id} className={s.failed ? "cutoff" : ""}>
                  <td>{s.name}</td>
                  <td className="num">
                    {s.correct}/{s.itemCount}
                  </td>
                  <td className="num">{Math.round(s.ratio * 100)}%</td>
                  <td className="num">{s.failed ? "과락" : "통과"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="stats" style={{ marginBottom: 16 }}>
        <Stat value={attempt.correct} label="정답" />
        <Stat value={attempt.total - attempt.correct} label="오답" tone="r" />
        <Stat value={`${pct}%`} label="정답률" />
        <Stat value={fmtDuration(attempt.elapsedSec || 0)} label="소요 시간" tone="o" />
      </div>

      <div className="toolbar">
        <button className={`chip ${filter === "wrong" ? "on" : ""}`} onClick={() => setFilter("wrong")}>
          틀린 문항만 ({exam.items.length - attempt.correct})
        </button>
        <button className={`chip ${filter === "all" ? "on" : ""}`} onClick={() => setFilter("all")}>
          전체 문항
        </button>
        <Link className="btn sm" to="/wrongs" style={{ marginLeft: "auto" }}>
          오답노트로 →
        </Link>
        <Link className="btn sm pri" to={`/exam/${exam.id}`}>
          다시 응시
        </Link>
      </div>

      {shown.length === 0 ? (
        <div className="card">
          <Empty emoji="🎯">틀린 문항이 없습니다.</Empty>
        </div>
      ) : (
        shown.map((it) => (
          <QuestionCard
            key={it.id}
            item={it}
            index={exam.items.indexOf(it) + 1}
            given={attempt.answers[it.id]}
            onAnswer={() => {}}
            result={results[it.id]}
            showAnswer
            headerRight={<span>{exam.sections.find((s) => s.id === it.sectionId)?.name}</span>}
          />
        ))
      )}
    </>
  );
}
