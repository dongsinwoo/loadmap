import { useMemo, useState } from "react";
import { dkey, todayKey, DOW } from "../lib/date.js";

const TAG_LABEL = { lesson: "학", quiz: "퀴", exam: "시", review: "복" };

/**
 * 학습 캘린더. 구버전 App.jsx 의 손수 만든 달력 로직을 컴포넌트로 추출한 것.
 * 월요일 시작, 날짜 클릭으로 '공부함' 토글, 활동 태그 표시.
 */
export default function Calendar({ days, onToggleDay }) {
  const today = new Date();
  const [view, setView] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const tKey = todayKey();

  const cells = useMemo(() => {
    const first = new Date(view.y, view.m, 1);
    const lead = (first.getDay() + 6) % 7; // 월요일 시작
    const total = new Date(view.y, view.m + 1, 0).getDate();
    const out = [];
    for (let i = 0; i < lead; i++) out.push(null);
    for (let d = 1; d <= total; d++) out.push(dkey(new Date(view.y, view.m, d)));
    return out;
  }, [view]);

  const shift = (n) =>
    setView((v) => {
      const d = new Date(v.y, v.m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const isFuture = view.y > today.getFullYear() || (view.y === today.getFullYear() && view.m >= today.getMonth());
  const monthCount = cells.filter((k) => k && days[k]).length;

  return (
    <>
      <div className="cal-head">
        <button onClick={() => shift(-1)} aria-label="이전 달">
          ‹
        </button>
        <b>
          {view.y}년 {view.m + 1}월
          <span style={{ fontSize: 11, color: "var(--sub)", fontWeight: 400, marginLeft: 8 }}>{monthCount}일 학습</span>
        </b>
        <button onClick={() => shift(1)} disabled={isFuture} aria-label="다음 달">
          ›
        </button>
      </div>

      <div className="cal-grid">
        {DOW.map((d, i) => (
          <div key={d} className={`dow ${i === 6 ? "sun" : ""}`}>
            {d}
          </div>
        ))}
        {cells.map((key, i) => {
          if (!key) return <div key={`e${i}`} className="cd empty" />;
          const rec = days[key];
          const n = Number(key.slice(8));
          return (
            <div
              key={key}
              className={`cd ${rec ? "done" : ""} ${key === tKey ? "today" : ""}`}
              onClick={() => onToggleDay(key)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggleDay(key);
                }
              }}
              title={rec?.tags?.length ? rec.tags.join(", ") : "클릭해서 학습일 표시"}
            >
              <span className="cd-n">{n}</span>
              <span className="cd-tags">
                {(rec?.tags || []).slice(0, 3).map((t) => (
                  <i key={t} className={`cd-tag tag-${t}`} style={{ fontStyle: "normal" }}>
                    {TAG_LABEL[t] || t[0]}
                  </i>
                ))}
              </span>
            </div>
          );
        })}
      </div>

      <p className="cal-legend">
        <span className="lg">
          <i className="tag-lesson">학</i> 레슨
        </span>
        <span className="lg">
          <i className="tag-quiz">퀴</i> 문제풀이
        </span>
        <span className="lg">
          <i className="tag-exam">시</i> 모의고사
        </span>
        날짜를 눌러 직접 학습일로 표시할 수도 있습니다.
      </p>
    </>
  );
}
