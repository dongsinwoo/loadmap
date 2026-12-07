import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { searchIndex, searchFullText } from "../content/loader.js";
import { PageHead, Empty } from "../components/ui.jsx";

export default function Search() {
  const [q, setQ] = useState("");
  const [quick, setQuick] = useState([]);
  const [deep, setDeep] = useState(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    setQuick(searchIndex(q));
    setDeep(null);
  }, [q]);

  async function runFullText() {
    setSearching(true);
    setDeep(await searchFullText(q));
    setSearching(false);
  }

  return (
    <>
      <PageHead crumbs={[{ label: "검색" }]} title="검색" sub="제목·태그를 즉시 찾고, 필요하면 본문 전체까지 훑습니다." />

      <div className="card" style={{ marginBottom: 16 }}>
        <input
          className="search-input"
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="예: 고유값, 인터럽트, 정규분포, iptables"
        />
        {q.trim().length >= 2 && (
          <div className="btn-row" style={{ marginTop: 10 }}>
            <button className="btn sm" onClick={runFullText} disabled={searching}>
              {searching ? "본문 검색 중…" : "본문까지 검색"}
            </button>
          </div>
        )}
      </div>

      {q.trim() === "" ? (
        <Empty emoji="🔎">검색어를 입력하세요.</Empty>
      ) : (
        <>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="sec">
              <b>제목 · 태그</b>
              <span className="right">{quick.length}건</span>
            </div>
            {quick.length === 0 ? (
              <p style={{ fontSize: 12.5, color: "var(--sub)", margin: 0 }}>일치하는 항목이 없습니다.</p>
            ) : (
              quick.map((r, i) => <ResultRow key={i} r={r} />)
            )}
          </div>

          {deep && (
            <div className="card">
              <div className="sec">
                <b>본문</b>
                <span className="right">{deep.length}건</span>
              </div>
              {deep.length === 0 ? (
                <p style={{ fontSize: 12.5, color: "var(--sub)", margin: 0 }}>본문에서도 찾지 못했습니다.</p>
              ) : (
                deep.map((r) => (
                  <Link key={r.lesson.id} to={`/s/${r.lesson.subjectId}/l/${r.lesson.id}`} className="row-link" style={{ display: "block" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span className="t" style={{ fontWeight: 600 }}>{r.lesson.title}</span>
                      <span className="meta">{r.subject?.short}</span>
                    </div>
                    <div style={{ fontSize: 12, color: "var(--sub)", marginTop: 4, lineHeight: 1.6 }}>{r.excerpt}</div>
                  </Link>
                ))
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}

function ResultRow({ r }) {
  if (r.kind === "subject")
    return (
      <Link to={`/s/${r.subject.id}`} className="row-link">
        <span className="n">📚</span>
        <span className="t">{r.subject.title}</span>
        <span className="meta">과목</span>
      </Link>
    );
  if (r.kind === "chapter")
    return (
      <Link to={`/s/${r.subject.id}`} className="row-link">
        <span className="n">📂</span>
        <span className="t">{r.chapter.title}</span>
        <span className="meta">{r.subject.short}</span>
      </Link>
    );
  return (
    <Link to={`/s/${r.lesson.subjectId}/l/${r.lesson.id}`} className="row-link">
      <span className="n">📄</span>
      <span className="t">{r.lesson.title}</span>
      <span className="meta">{r.subject.short}</span>
    </Link>
  );
}
