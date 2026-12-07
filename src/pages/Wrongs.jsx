import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getItemsByIds, getSubject, SUBJECTS } from "../content/loader.js";
import * as repo from "../data/repo.js";
import { useStudy } from "../store/StudyContext.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import { PageHead, Empty, Stat } from "../components/ui.jsx";

/** 오답노트 — 틀린 문항을 모아 해설과 함께 다시 본다. */
export default function Wrongs() {
  const { wrongs, refreshWrongs, refreshCards } = useStudy();
  const [items, setItems] = useState(null);
  const [filter, setFilter] = useState("open"); // open | all | subjectId
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getItemsByIds(wrongs.map((w) => w.id)).then((its) => {
      if (!cancelled) setItems(new Map(its.map((i) => [i.id, i])));
    });
    return () => {
      cancelled = true;
    };
  }, [wrongs]);

  const rows = useMemo(() => {
    const sorted = [...wrongs].sort((a, b) => (a.lastWrongAt < b.lastWrongAt ? 1 : -1));
    if (filter === "open") return sorted.filter((w) => !w.resolved);
    if (filter === "all") return sorted;
    return sorted.filter((w) => w.subjectId === filter);
  }, [wrongs, filter]);

  const subjectsWithWrongs = SUBJECTS.filter((s) => wrongs.some((w) => w.subjectId === s.id));

  if (items === null) return <p style={{ fontSize: 13, color: "var(--sub)" }}>오답 불러오는 중…</p>;

  return (
    <>
      <PageHead
        crumbs={[{ label: "오답노트" }]}
        title="오답노트"
        sub="틀린 문항은 자동으로 여기에 쌓이고, 복습 큐에도 함께 들어갑니다."
      />

      <div className="stats" style={{ marginBottom: 16 }}>
        <Stat value={wrongs.filter((w) => !w.resolved).length} label="미해결" tone="r" />
        <Stat value={wrongs.filter((w) => w.resolved).length} label="해결됨" />
        <Stat value={wrongs.filter((w) => w.count >= 2).length} label="2번 이상 틀림" tone="o" />
        <Stat value={wrongs.length} label="전체" />
      </div>

      <div className="toolbar">
        <button className={`chip ${filter === "open" ? "on" : ""}`} onClick={() => setFilter("open")}>
          미해결
        </button>
        <button className={`chip ${filter === "all" ? "on" : ""}`} onClick={() => setFilter("all")}>
          전체
        </button>
        {subjectsWithWrongs.map((s) => (
          <button key={s.id} className={`chip ${filter === s.id ? "on" : ""}`} onClick={() => setFilter(s.id)}>
            {s.short}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="card">
          <Empty emoji="🎉">해당하는 오답이 없습니다.</Empty>
        </div>
      ) : (
        rows.map((w, i) => {
          const item = items.get(w.id);
          const subject = getSubject(w.subjectId);
          const open = openId === w.id;
          return (
            <div key={w.id} style={{ marginBottom: 12 }}>
              <div
                className="row-link"
                onClick={() => setOpenId(open ? null : w.id)}
                style={{ marginBottom: open ? 8 : 7, borderLeft: `3px solid ${w.resolved ? "var(--grn)" : "var(--red)"}` }}
              >
                <span className="n">{i + 1}</span>
                <span className="t">{item ? stripMd(item.stem) : `(문항 ${w.id})`}</span>
                <span className="meta">
                  {subject?.short || "―"} · {w.count}회
                </span>
              </div>

              {open && item && (
                <>
                  <QuestionCard item={item} index={i + 1} given={undefined} onAnswer={() => {}} result={{ correct: false }} showAnswer />
                  <div className="btn-row" style={{ marginTop: 8, marginBottom: 4 }}>
                    <button
                      className="btn sm"
                      onClick={async () => {
                        await repo.resolveWrong(w.id, !w.resolved);
                        refreshWrongs();
                      }}
                    >
                      {w.resolved ? "미해결로 되돌리기" : "✓ 이해했음 — 해결 표시"}
                    </button>
                    {item.lessonId && (
                      <Link className="btn sm" to={`/s/${item.subjectId}/l/${item.lessonId}`}>
                        관련 레슨 보기
                      </Link>
                    )}
                    <button
                      className="btn sm dang"
                      onClick={async () => {
                        await repo.deleteWrong(w.id);
                        await repo.deleteCard(w.id);
                        refreshWrongs();
                        refreshCards();
                      }}
                    >
                      목록에서 삭제
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })
      )}
    </>
  );
}

const stripMd = (s) =>
  String(s || "")
    .replace(/[#*`_$]/g, "")
    .replace(/\s+/g, " ")
    .slice(0, 80);
