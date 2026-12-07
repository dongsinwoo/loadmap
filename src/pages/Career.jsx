import { useEffect, useState } from "react";
import { APP_STAGES, COTE_RESULTS, COTE_TIERS, emptyApp, emptyCote, defaultOutcomes, stageLabel } from "../career.js";
import * as repo from "../data/repo.js";
import { PageHead, Section, Stat, Empty } from "../components/ui.jsx";

/**
 * 취업 실행 도구 — 구버전의 지원 CRM · 코테 로그 · Outcome KPI 를 이관한 화면.
 * 학습 콘텐츠와 성격이 달라 별도 페이지로 분리했다.
 */
export default function Career() {
  const [apps, setApps] = useState(null);
  const [cote, setCote] = useState([]);
  const [outcomes, setOutcomes] = useState(defaultOutcomes());
  const [tab, setTab] = useState("apps");
  const [stageFilter, setStageFilter] = useState("all");

  useEffect(() => {
    Promise.all([
      repo.getCareer("apps", []),
      repo.getCareer("coteLog", []),
      repo.getCareer("outcomes", defaultOutcomes()),
    ]).then(([a, c, o]) => {
      setApps(a || []);
      setCote(c || []);
      setOutcomes({ ...defaultOutcomes(), ...(o || {}) });
    });
  }, []);

  if (apps === null) return <p style={{ fontSize: 13, color: "var(--sub)" }}>불러오는 중…</p>;

  const saveApps = (next) => {
    setApps(next);
    repo.setCareer("apps", next);
  };
  const saveCote = (next) => {
    setCote(next);
    repo.setCareer("coteLog", next);
  };
  const saveOutcomes = (next) => {
    setOutcomes(next);
    repo.setCareer("outcomes", next);
  };

  const active = apps.filter((a) => !["reject", "withdraw"].includes(a.stage));
  const interviewing = apps.filter((a) => a.stage === "interview");
  const acCount = cote.filter((c) => c.result === "AC").length;

  const shownApps = stageFilter === "all" ? apps : apps.filter((a) => a.stage === stageFilter);

  return (
    <>
      <PageHead
        crumbs={[{ label: "커리어" }]}
        title="취업 실행 도구"
        sub="지원 현황 · 코딩테스트 로그 · 목표 지표를 한곳에서 관리합니다."
      />

      <div className="stats" style={{ marginBottom: 16 }}>
        <Stat value={apps.length} label="총 지원" />
        <Stat value={active.length} label="진행 중" tone="o" />
        <Stat value={interviewing.length} label="면접 단계" />
        <Stat value={cote.length ? `${Math.round((acCount / cote.length) * 100)}%` : "―"} label="코테 AC 비율" />
      </div>

      <div className="toolbar">
        <button className={`chip ${tab === "apps" ? "on" : ""}`} onClick={() => setTab("apps")}>
          지원 CRM
        </button>
        <button className={`chip ${tab === "cote" ? "on" : ""}`} onClick={() => setTab("cote")}>
          코테 로그
        </button>
        <button className={`chip ${tab === "kpi" ? "on" : ""}`} onClick={() => setTab("kpi")}>
          목표 지표
        </button>
      </div>

      {tab === "apps" && (
        <Section
          label="CRM"
          title="지원 현황"
          right={
            <button className="btn sm pri" onClick={() => saveApps([emptyApp(), ...apps])}>
              + 지원 추가
            </button>
          }
        >
          <div className="toolbar">
            <button className={`chip ${stageFilter === "all" ? "on" : ""}`} onClick={() => setStageFilter("all")}>
              전체
            </button>
            {APP_STAGES.map((s) => (
              <button key={s.id} className={`chip ${stageFilter === s.id ? "on" : ""}`} onClick={() => setStageFilter(s.id)}>
                {s.label} {apps.filter((a) => a.stage === s.id).length || ""}
              </button>
            ))}
          </div>

          {shownApps.length === 0 ? (
            <Empty emoji="🗂">해당하는 지원 기록이 없습니다.</Empty>
          ) : (
            shownApps.map((a) => (
              <div key={a.id} className="card pad-sm" style={{ marginBottom: 10 }}>
                <div className="field-row">
                  <div className="field">
                    <label>회사</label>
                    <input
                      value={a.company}
                      onChange={(e) => saveApps(apps.map((x) => (x.id === a.id ? { ...x, company: e.target.value } : x)))}
                      placeholder="회사명"
                    />
                  </div>
                  <div className="field">
                    <label>직무</label>
                    <input
                      value={a.role}
                      onChange={(e) => saveApps(apps.map((x) => (x.id === a.id ? { ...x, role: e.target.value } : x)))}
                      placeholder="포지션"
                    />
                  </div>
                  <div className="field" style={{ maxWidth: 130 }}>
                    <label>단계</label>
                    <select
                      value={a.stage}
                      onChange={(e) => saveApps(apps.map((x) => (x.id === a.id ? { ...x, stage: e.target.value } : x)))}
                    >
                      {APP_STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field" style={{ maxWidth: 150 }}>
                    <label>일자</label>
                    <input
                      type="date"
                      value={a.date}
                      onChange={(e) => saveApps(apps.map((x) => (x.id === a.id ? { ...x, date: e.target.value } : x)))}
                    />
                  </div>
                </div>
                <textarea
                  className="memo"
                  style={{ minHeight: 52, marginTop: 0 }}
                  value={a.note}
                  onChange={(e) => saveApps(apps.map((x) => (x.id === a.id ? { ...x, note: e.target.value } : x)))}
                  placeholder="메모 · JD 링크 · 다음 액션"
                />
                <div className="btn-row" style={{ marginTop: 8 }}>
                  <span className="crm-stage" style={{ alignSelf: "center" }}>
                    {stageLabel(a.stage)}
                  </span>
                  <button className="btn sm dang" style={{ marginLeft: "auto" }} onClick={() => saveApps(apps.filter((x) => x.id !== a.id))}>
                    삭제
                  </button>
                </div>
              </div>
            ))
          )}
        </Section>
      )}

      {tab === "cote" && (
        <Section
          label="CODING"
          title="코딩테스트 로그"
          right={
            <button className="btn sm pri" onClick={() => saveCote([emptyCote(), ...cote])}>
              + 문제 추가
            </button>
          }
        >
          {cote.length === 0 ? (
            <Empty emoji="💻">푼 문제를 기록하면 AC 비율이 집계됩니다.</Empty>
          ) : (
            cote.map((c) => (
              <div key={c.id} className="card pad-sm" style={{ marginBottom: 10 }}>
                <div className="field-row">
                  <div className="field" style={{ maxWidth: 110 }}>
                    <label>번호</label>
                    <input value={c.pid} onChange={(e) => saveCote(cote.map((x) => (x.id === c.id ? { ...x, pid: e.target.value } : x)))} />
                  </div>
                  <div className="field">
                    <label>제목</label>
                    <input value={c.title} onChange={(e) => saveCote(cote.map((x) => (x.id === c.id ? { ...x, title: e.target.value } : x)))} />
                  </div>
                  <div className="field" style={{ maxWidth: 110 }}>
                    <label>결과</label>
                    <select value={c.result} onChange={(e) => saveCote(cote.map((x) => (x.id === c.id ? { ...x, result: e.target.value } : x)))}>
                      {COTE_RESULTS.map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field" style={{ maxWidth: 150 }}>
                    <label>푼 날짜</label>
                    <input type="date" value={c.date} onChange={(e) => saveCote(cote.map((x) => (x.id === c.id ? { ...x, date: e.target.value } : x)))} />
                  </div>
                  <div className="field" style={{ maxWidth: 150 }}>
                    <label>복습 예정</label>
                    <input type="date" value={c.review} onChange={(e) => saveCote(cote.map((x) => (x.id === c.id ? { ...x, review: e.target.value } : x)))} />
                  </div>
                </div>
                <textarea
                  className="memo"
                  style={{ minHeight: 52, marginTop: 0 }}
                  value={c.note}
                  onChange={(e) => saveCote(cote.map((x) => (x.id === c.id ? { ...x, note: e.target.value } : x)))}
                  placeholder="접근법 · 틀린 이유 · 배운 것"
                />
                <div className="btn-row" style={{ marginTop: 8 }}>
                  <button className="btn sm dang" style={{ marginLeft: "auto" }} onClick={() => saveCote(cote.filter((x) => x.id !== c.id))}>
                    삭제
                  </button>
                </div>
              </div>
            ))
          )}
        </Section>
      )}

      {tab === "kpi" && (
        <Section label="KPI" title="목표 지표">
          <div className="field-row">
            <div className="field">
              <label>코딩테스트 목표 티어</label>
              <select value={outcomes.coteTier} onChange={(e) => saveOutcomes({ ...outcomes, coteTier: e.target.value })}>
                {COTE_TIERS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>영어 현재</label>
              <input value={outcomes.engLevel} onChange={(e) => saveOutcomes({ ...outcomes, engLevel: e.target.value })} />
            </div>
            <div className="field">
              <label>영어 목표</label>
              <input value={outcomes.engTarget} onChange={(e) => saveOutcomes({ ...outcomes, engTarget: e.target.value })} />
            </div>
          </div>
          <p style={{ fontSize: 12.5, color: "var(--sub)", margin: 0, lineHeight: 1.75 }}>
            자격증 취득 여부는 각 과목의 D-day와 모의고사 점수로 대체 관리합니다 — 설정 화면에서 시험 날짜를 넣어보세요.
          </p>
        </Section>
      )}
    </>
  );
}
