import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getSubject, getChapter, loadQuizItems } from "../content/loader.js";
import { gradeItem } from "../engine/grading.js";
import { newCard, review } from "../engine/srs.js";
import * as repo from "../data/repo.js";
import { useStudy } from "../store/StudyContext.jsx";
import QuestionCard, { HintBox } from "../components/QuestionCard.jsx";
import { PageHead, Empty } from "../components/ui.jsx";

/**
 * 챕터 연습문제 — 한 문항씩 풀고 즉시 채점.
 * 틀리면 오답노트에 남고 SRS 카드가 (재)생성되어 /review 큐로 들어간다.
 */
export default function Quiz() {
  const { subjectId, chapterId } = useParams();
  const subject = getSubject(subjectId);
  const chapter = getChapter(subjectId, chapterId);
  const { markDay, refreshCards, refreshWrongs } = useStudy();

  const [items, setItems] = useState(null);
  const [idx, setIdx] = useState(0);
  const [given, setGiven] = useState(undefined);
  const [result, setResult] = useState(null);
  const [log, setLog] = useState([]); // { itemId, correct }

  useEffect(() => {
    let cancelled = false;
    // 다른 챕터로 바로 넘어오면 컴포넌트가 재사용된다 — 이전 챕터의 진행·답안·채점 결과를 비운다
    setItems(null);
    setIdx(0);
    setGiven(undefined);
    setResult(null);
    setLog([]);
    loadQuizItems(subjectId, chapterId).then((its) => {
      if (!cancelled) setItems(its);
    });
    return () => {
      cancelled = true;
    };
  }, [subjectId, chapterId]);

  if (!subject || !chapter) return <Empty emoji="🔍">챕터를 찾을 수 없습니다.</Empty>;
  if (items === null) return <p style={{ fontSize: 13, color: "var(--sub)" }}>문제 불러오는 중…</p>;
  if (items.length === 0)
    return (
      <Empty emoji="🧱" action={<Link className="btn pri" to={`/s/${subjectId}`}>과목으로 돌아가기</Link>}>
        이 챕터에는 아직 문제가 없습니다.
      </Empty>
    );

  const item = items[idx];
  const finished = idx >= items.length;

  async function submit() {
    const r = gradeItem(item, given);
    setResult(r);
    setLog((l) => [...l, { itemId: item.id, correct: r.correct }]);
    await markDay("quiz");

    if (r.correct === false) {
      await repo.recordWrong(item, given);
      const existing = await repo.getCard(item.id);
      await repo.saveCard(review(existing || newCard(item), 0));
    } else if (r.correct === true) {
      const existing = await repo.getCard(item.id);
      if (existing) await repo.saveCard(review(existing, 4));
      await repo.resolveWrong(item.id, true);
    }
    refreshCards();
    refreshWrongs();
  }

  function next() {
    setIdx((i) => i + 1);
    setGiven(undefined);
    setResult(null);
  }

  if (finished) {
    const correct = log.filter((l) => l.correct === true).length;
    const graded = log.filter((l) => l.correct !== null).length;
    return (
      <>
        <PageHead
          crumbs={[{ label: subject.short, to: `/s/${subject.id}` }, { label: "연습문제" }]}
          title="풀이 완료"
        />
        <div className="card">
          <div className="score-hero">
            <div className={`big ${correct / Math.max(1, graded) >= 0.6 ? "pass" : "fail"}`}>
              {correct}/{graded}
            </div>
            <div className="sub">
              {chapter.title} · 정답률 {graded ? Math.round((correct / graded) * 100) : 0}%
            </div>
          </div>
          <div className="btn-row" style={{ justifyContent: "center" }}>
            <button
              className="btn"
              onClick={() => {
                setIdx(0);
                setGiven(undefined);
                setResult(null);
                setLog([]);
              }}
            >
              다시 풀기
            </button>
            <Link className="btn" to="/wrongs">
              오답노트 보기
            </Link>
            <Link className="btn pri" to={`/s/${subject.id}`}>
              과목으로
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHead
        crumbs={[{ label: subject.short, to: `/s/${subject.id}` }, { label: chapter.title }]}
        title="연습문제"
        sub={`${idx + 1} / ${items.length} 문항 · 틀린 문제는 자동으로 복습 큐에 들어갑니다`}
      />

      <div className="prog" style={{ marginBottom: 16 }}>
        <i style={{ width: `${(idx / items.length) * 100}%` }} />
      </div>

      <QuestionCard
        key={item.id}
        item={item}
        index={idx + 1}
        given={given}
        onAnswer={setGiven}
        result={result}
        showAnswer={!!result}
      />

      {!result && <HintBox hint={item.hint} />}

      <div className="btn-row" style={{ marginTop: 14 }}>
        {!result ? (
          <button className="btn pri lg" onClick={submit} disabled={given === undefined || given === ""}>
            채점하기
          </button>
        ) : (
          <>
            <button className="btn pri lg" onClick={next}>
              {idx === items.length - 1 ? "결과 보기 →" : "다음 문항 →"}
            </button>
            {item.lessonId && (
              <Link className="btn" to={`/s/${subjectId}/l/${item.lessonId}`}>
                관련 레슨 다시 보기
              </Link>
            )}
          </>
        )}
      </div>
    </>
  );
}
