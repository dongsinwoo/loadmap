import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getSubject, loadExam } from "../content/loader.js";
import { gradeExam } from "../engine/grading.js";
import { newCard, review } from "../engine/srs.js";
import * as session from "../engine/examSession.js";
import * as repo from "../data/repo.js";
import { useStudy } from "../store/StudyContext.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import { PageHead, Empty } from "../components/ui.jsx";
import { fmtDuration } from "../lib/date.js";

export default function Exam() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { markDay, refreshAttempts, refreshCards, refreshWrongs } = useStudy();

  const [exam, setExam] = useState(null);
  const [error, setError] = useState(null);
  const [sess, setSess] = useState(null); // null = 시작 전
  const [restored, setRestored] = useState(null);
  const [left, setLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    let cancelled = false;
    loadExam(examId)
      .then(async (e) => {
        if (cancelled) return;
        setExam(e);
        const r = await session.restoreSession(examId);
        if (!cancelled && r && !r.expired) setRestored(r.session);
        if (!cancelled && r && r.expired) await session.clear(examId);
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [examId]);

  /* 1초 타이머 — 남은 시간이 0이 되면 자동 제출 */
  useEffect(() => {
    if (!sess || sess.submitted) return;
    const tick = () => {
      const r = session.remainingSec(sess);
      setLeft(r);
      if (r <= 0) doSubmit(true);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sess]);

  /* 답안 변경 시 디바운스 저장 */
  const patch = useCallback((fn) => {
    setSess((s) => {
      if (!s) return s;
      const next = fn(s);
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => session.persist(next), 300);
      return next;
    });
  }, []);

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  async function doSubmit(auto = false) {
    if (submitting || !exam || !sess) return;
    if (!auto) {
      const missing = exam.items.length - session.answeredCount(sess);
      if (missing > 0 && !window.confirm(`아직 ${missing}문항이 비어 있습니다. 제출할까요?`)) return;
    }
    setSubmitting(true);

    const graded = gradeExam(exam, sess.answers);
    const attempt = await session.submitSession(exam, sess, graded);

    // 오답 → 오답노트 + SRS 카드
    for (const item of exam.items) {
      if (graded.results[item.id]?.correct === false) {
        const withCtx = { ...item, subjectId: exam.subjectId };
        await repo.recordWrong(withCtx, sess.answers[item.id]);
        const existing = await repo.getCard(item.id);
        await repo.saveCard(review(existing || newCard(withCtx), 0));
      }
    }
    await markDay("exam");
    await Promise.all([refreshAttempts(), refreshCards(), refreshWrongs()]);
    navigate(`/exam/${exam.id}/r/${attempt.id}`);
  }

  if (error) return <Empty emoji="⚠️">모의고사를 불러오지 못했습니다: {error}</Empty>;
  if (!exam) return <p style={{ fontSize: 13, color: "var(--sub)" }}>불러오는 중…</p>;

  const subject = getSubject(exam.subjectId);

  /* ── 시작 전 안내 화면 ── */
  if (!sess) {
    return (
      <>
        <PageHead
          crumbs={[{ label: subject?.short || "과목", to: `/s/${exam.subjectId}` }, { label: "모의고사" }]}
          title={exam.title}
          sub={`${exam.items.length}문항 · ${exam.durationMin}분`}
        />
        <div className="card">
          <div className="sec">
            <span className="pill">응시 안내</span>
            <b>시험 구성</b>
          </div>
          <table className="sec-table">
            <thead>
              <tr>
                <th>과목</th>
                <th className="num">문항</th>
                <th className="num">과락 기준</th>
              </tr>
            </thead>
            <tbody>
              {exam.sections.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td className="num">{exam.items.filter((i) => i.sectionId === s.id).length}</td>
                  <td className="num">{s.cutoff != null ? `${Math.round(s.cutoff * 100)}%` : "―"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ fontSize: 12.5, color: "var(--sub)", lineHeight: 1.75, marginTop: 14 }}>
            합격 기준: 총점 {Math.round((exam.scoring?.passTotal ?? 0.6) * 100)}% 이상
            {exam.scoring?.perSectionCutoff && " + 과목별 과락 없음"}
            <br />
            제한시간이 지나면 자동 제출됩니다. 새로고침해도 남은 시간과 답안은 복구됩니다.
            <br />본 문항은 실제 기출 원문이 아니라 공개 출제기준에 맞춰 자체 제작한 것입니다.
          </p>

          <div className="btn-row" style={{ marginTop: 16 }}>
            {restored ? (
              <>
                <button
                  className="btn pri lg"
                  onClick={() => {
                    setSess(restored);
                    setRestored(null);
                  }}
                >
                  이어서 응시 ({fmtDuration(session.remainingSec(restored))} 남음)
                </button>
                <button
                  className="btn"
                  onClick={async () => {
                    await session.clear(exam.id);
                    setRestored(null);
                    const s = session.createSession(exam);
                    await session.persist(s);
                    setSess(s);
                  }}
                >
                  처음부터 새로 응시
                </button>
              </>
            ) : (
              <button
                className="btn pri lg"
                onClick={async () => {
                  const s = session.createSession(exam);
                  await session.persist(s);
                  setSess(s);
                }}
              >
                응시 시작
              </button>
            )}
            <Link className="btn" to={`/s/${exam.subjectId}`}>
              돌아가기
            </Link>
          </div>
        </div>
      </>
    );
  }

  /* ── 응시 화면 ── */
  const item = exam.items[sess.cursor];
  const clockCls = left < 300 ? "danger" : left < 600 ? "warn" : "";

  return (
    <>
      <div className="exam-bar">
        <span className="lbl">남은 시간</span>
        <span className={`clock ${clockCls}`}>{fmtDuration(left)}</span>
        <span className="lbl">
          {session.answeredCount(sess)} / {exam.items.length} 응답
        </span>
        <span className="spacer" />
        <button className="btn sm pri" onClick={() => doSubmit(false)} disabled={submitting}>
          {submitting ? "채점 중…" : "제출하기"}
        </button>
      </div>

      <QuestionCard
        key={item.id}
        item={item}
        index={sess.cursor + 1}
        given={sess.answers[item.id]}
        onAnswer={(v) => patch((s) => ({ ...s, answers: { ...s.answers, [item.id]: v } }))}
        result={null}
        showAnswer={false}
        headerRight={<span>{exam.sections.find((x) => x.id === item.sectionId)?.name}</span>}
      />

      <div className="btn-row" style={{ marginTop: 14, marginBottom: 16 }}>
        <button className="btn" disabled={sess.cursor === 0} onClick={() => patch((s) => ({ ...s, cursor: s.cursor - 1 }))}>
          ← 이전
        </button>
        <button
          className={`btn ${sess.flags[item.id] ? "pri" : ""}`}
          onClick={() => patch((s) => ({ ...s, flags: { ...s.flags, [item.id]: !s.flags[item.id] } }))}
        >
          {sess.flags[item.id] ? "🚩 표시됨" : "🚩 나중에 다시"}
        </button>
        <button
          className="btn"
          disabled={sess.cursor >= exam.items.length - 1}
          onClick={() => patch((s) => ({ ...s, cursor: s.cursor + 1 }))}
        >
          다음 →
        </button>
      </div>

      <div className="card">
        <div className="sec">
          <b>답안지</b>
          <span className="right">번호를 눌러 이동</span>
        </div>
        <div className="omr">
          {exam.items.map((it, i) => (
            <button
              key={it.id}
              className={`${sess.answers[it.id] !== undefined && sess.answers[it.id] !== "" ? "answered" : ""} ${
                sess.flags[it.id] ? "flagged" : ""
              } ${i === sess.cursor ? "cur" : ""}`}
              onClick={() => patch((s) => ({ ...s, cursor: i }))}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
