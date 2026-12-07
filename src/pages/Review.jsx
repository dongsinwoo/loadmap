import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getItemsByIds, getSubject } from "../content/loader.js";
import { GRADES, review, sortQueue } from "../engine/srs.js";
import { gradeItem } from "../engine/grading.js";
import * as repo from "../data/repo.js";
import { useStudy } from "../store/StudyContext.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import { PageHead, Empty, Stat } from "../components/ui.jsx";
import { todayKey } from "../lib/date.js";

/**
 * 오늘의 복습 — 전 과목 SRS due 큐를 소비한다.
 * 채점 후 사용자가 체감 난이도(0/3/4/5)를 누르면 다음 간격이 정해진다.
 */
export default function Review() {
  const { cards, refreshCards, refreshWrongs, markDay } = useStudy();
  const today = todayKey();

  const queue = useMemo(() => sortQueue(cards.filter((c) => c.due <= today), today), [cards, today]);
  const [items, setItems] = useState(null);
  const [pos, setPos] = useState(0);
  const [given, setGiven] = useState(undefined);
  const [result, setResult] = useState(null);
  const [doneCount, setDoneCount] = useState(0);

  // 세션 시작 시점의 큐를 한 번만 고정한다 — 복습 중 카드가 갱신돼도 순서가 흔들리지 않게.
  const sessionIds = useRef(null);
  const sessionCards = useRef(null);
  if (sessionIds.current === null) {
    sessionIds.current = queue.map((c) => c.id);
    sessionCards.current = new Map(queue.map((c) => [c.id, c]));
  }

  useEffect(() => {
    let cancelled = false;
    getItemsByIds(sessionIds.current || []).then((its) => {
      if (!cancelled) setItems(its);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (items === null) return <p style={{ fontSize: 13, color: "var(--sub)" }}>복습 큐 준비 중…</p>;

  if (items.length === 0 || pos >= items.length) {
    return (
      <>
        <PageHead crumbs={[{ label: "복습" }]} title="오늘의 복습" />
        <div className="card">
          <Empty
            emoji="✅"
            action={
              <Link className="btn pri" to="/">
                대시보드로
              </Link>
            }
          >
            {doneCount > 0 ? `오늘 ${doneCount}장을 복습했습니다. 예정된 카드를 모두 끝냈어요.` : "오늘 복습할 카드가 없습니다."}
            <br />
            문제를 틀리면 자동으로 이곳에 카드가 쌓입니다.
          </Empty>
        </div>
        <div className="stats" style={{ marginTop: 16 }}>
          <Stat value={cards.length} label="전체 카드" />
          <Stat value={cards.filter((c) => c.interval >= 21).length} label="장기기억(21일+)" />
          <Stat value={cards.filter((c) => c.lapses > 0).length} label="한 번 이상 틀림" tone="o" />
          <Stat value={doneCount} label="오늘 복습" />
        </div>
      </>
    );
  }

  const item = items[pos];
  const card = sessionCards.current.get(item.id);
  const subject = getSubject(item.subjectId);

  async function submit() {
    setResult(gradeItem(item, given));
    await markDay("review");
  }

  async function grade(g) {
    await repo.saveCard(review(card, g));
    if (g >= 3) await repo.resolveWrong(item.id, true);
    else await repo.recordWrong(item, given);
    setDoneCount((n) => n + 1);
    setPos((p) => p + 1);
    setGiven(undefined);
    setResult(null);
    refreshCards();
    refreshWrongs();
  }

  return (
    <>
      <PageHead
        crumbs={[{ label: "복습" }]}
        title="오늘의 복습"
        sub={`${pos + 1} / ${items.length} 장 · ${subject ? subject.title : "―"}`}
      />

      <div className="prog" style={{ marginBottom: 16 }}>
        <i style={{ width: `${(pos / items.length) * 100}%` }} />
      </div>

      <QuestionCard
        key={item.id}
        item={item}
        index={pos + 1}
        given={given}
        onAnswer={setGiven}
        result={result}
        showAnswer={!!result}
        headerRight={
          card ? (
            <span title="복습 이력">
              {card.reps}회 · 간격 {card.interval}일
            </span>
          ) : null
        }
      />

      {!result ? (
        <div className="btn-row" style={{ marginTop: 14 }}>
          <button className="btn pri lg" onClick={submit} disabled={given === undefined || given === ""}>
            채점하기
          </button>
          <button className="btn" onClick={() => grade(0)}>
            모르겠음 — 넘기기
          </button>
        </div>
      ) : (
        <>
          <div className="grade-row">
            {GRADES.map((g) => (
              <button key={g.g} className={`grade-btn ${g.cls}`} onClick={() => grade(g.g)}>
                {g.label}
                <small>{nextInterval(card, g.g)}</small>
              </button>
            ))}
          </div>
          {item.lessonId && (
            <div className="btn-row" style={{ marginTop: 10 }}>
              <Link className="btn sm" to={`/s/${item.subjectId}/l/${item.lessonId}`}>
                관련 레슨 보기
              </Link>
            </div>
          )}
        </>
      )}
    </>
  );
}

function nextInterval(card, g) {
  if (!card) return "";
  const n = review(card, g);
  return n.interval === 0 ? "오늘 다시" : `${n.interval}일 후`;
}
