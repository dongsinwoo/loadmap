import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SUBJECTS, TOTALS } from "../content/loader.js";
import { useStudy } from "../store/StudyContext.jsx";
import { exportSnapshotFile, importSnapshot } from "../data/backup.js";
import { readLegacyLocal, importLegacySnapshot } from "../data/migrate.js";
import { markFullResync, syncNow } from "../data/sync.js";
import SyncPanel from "../components/SyncPanel.jsx";
import { PageHead, Section, Stat } from "../components/ui.jsx";
import { THEMES, getTheme, setTheme } from "../lib/theme.js";

export default function Settings() {
  const { settings, setExamDate, reload, progress, notes, cards, attempts } = useStudy();
  const [msg, setMsg] = useState(null);
  const [theme, setThemeState] = useState(getTheme);
  const fileRef = useRef(null);

  const examDates = settings.examDates || {};

  async function onImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const replace = window.confirm(
        "기존 데이터를 지우고 덮어쓸까요?\n\n[확인] 덮어쓰기 · [취소] 기존 데이터 위에 병합"
      );
      const { restored, legacy } = await importSnapshot(text, { replace });
      await reload();
      // 가져온 기록은 커서보다 과거일 수 있다 — 다음 동기화에서 전량 다시 맞춘다
      await markFullResync();
      syncNow();
      setMsg(
        legacy
          ? `구버전 스냅샷을 가져왔습니다 — 완료 ${restored.progress}건 · 노트 ${restored.notes}건`
          : `가져오기 완료 — ${Object.entries(restored)
              .filter(([, n]) => n > 0)
              .map(([k, n]) => `${k} ${n}`)
              .join(" · ")}`
      );
    } catch (err) {
      setMsg(`가져오기 실패: ${err.message}`);
    } finally {
      e.target.value = "";
    }
  }

  async function reimportLegacy() {
    const snap = readLegacyLocal();
    if (!snap) {
      setMsg("이 브라우저에 구버전(roadmap-v2) 데이터가 없습니다.");
      return;
    }
    const counts = await importLegacySnapshot(snap, { skipFlag: true });
    await reload();
    setMsg(`구버전 데이터를 다시 가져왔습니다 — 완료 ${counts.progress}건 · 노트 ${counts.notes}건 · 학습일 ${counts.days}일`);
  }

  return (
    <>
      <PageHead crumbs={[{ label: "설정" }]} title="설정 · 백업" sub="데이터는 기기 안(IndexedDB)에 저장되고, 로그인하면 기기 간에 동기화됩니다." />

      {msg && (
        <div className="card" style={{ marginBottom: 16, borderColor: "var(--grn)", background: "var(--grnl)" }}>
          <p style={{ margin: 0, fontSize: 13, color: "var(--grnd)" }}>{msg}</p>
        </div>
      )}

      <SyncPanel onSynced={reload} />

      <div style={{ height: 16 }} />

      <div className="stats" style={{ marginBottom: 16 }}>
        <Stat value={Object.keys(progress).length} label="진행 기록" />
        <Stat value={Object.keys(notes).length} label="노트" />
        <Stat value={cards.length} label="복습 카드" />
        <Stat value={attempts.length} label="응시 기록" />
      </div>

      <Section label="SCREEN" title="화면 테마">
        <p style={{ fontSize: 12.5, color: "var(--sub)", margin: "0 0 12px" }}>
          '시스템'은 기기의 밝게·어둡게 설정을 따릅니다. 이 기기에만 저장되고 동기화되지 않습니다. 필기 종이는 어느 모드에서도 흰색입니다.
        </p>
        <div className="toolbar" role="radiogroup" aria-label="화면 테마" style={{ marginBottom: 0 }}>
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              className={`chip${theme === t.id ? " on" : ""}`}
              onClick={() => {
                setTheme(t.id);
                setThemeState(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Section>

      <div style={{ height: 16 }} />

      <Section label="D-DAY" title="시험 날짜">
        <p style={{ fontSize: 12.5, color: "var(--sub)", margin: "0 0 12px" }}>
          날짜를 넣으면 대시보드와 과목 화면에 D-day가 표시됩니다. 날짜가 지난 시험은 대시보드에서 자동으로 사라집니다.
        </p>
        <div className="date-list">
          {SUBJECTS.filter((s) => s.group === "cert" || s.group === "lang").map((s) => (
            <div className="field" key={s.id}>
              <label>{s.title}</label>
              <input type="date" value={examDates[s.id] || ""} onChange={(e) => setExamDate(s.id, e.target.value)} />
            </div>
          ))}
        </div>
      </Section>

      <div style={{ height: 16 }} />

      <Section label="BACKUP" title="백업 · 복원">
        <p style={{ fontSize: 12.5, color: "var(--sub)", lineHeight: 1.75, margin: "0 0 12px" }}>
          브라우저 데이터를 지우면 학습 기록도 사라집니다. 주기적으로 JSON을 내려받아 두세요.
          <br />
          내부적으로 5분마다 localStorage에도 백업 사본을 남깁니다.
        </p>
        <div className="btn-row">
          <button className="btn pri" onClick={() => exportSnapshotFile().then(() => setMsg("JSON 파일을 내려받았습니다."))}>
            JSON 내보내기
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            JSON 가져오기
          </button>
          <button className="btn" onClick={reimportLegacy}>
            구버전 로드맵 데이터 다시 가져오기
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={onImport} style={{ display: "none" }} />
        </div>
      </Section>

      <div style={{ height: 16 }} />

      <Section label="INFO" title="콘텐츠 현황">
        <p style={{ fontSize: 13, lineHeight: 1.8, margin: 0 }}>
          과목 <b>{TOTALS.subjects}</b>개 · 레슨 <b>{TOTALS.lessons}</b>개 · 문항 <b>{TOTALS.quizItems}</b>개 · 모의고사{" "}
          <b>{TOTALS.exams}</b>회차 · 총 학습량 약 <b>{Math.round(TOTALS.minutes / 60)}</b>시간
        </p>
        <p style={{ fontSize: 12.5, color: "var(--sub)", lineHeight: 1.75, marginTop: 10, marginBottom: 0 }}>
          콘텐츠는 <code className="ic">content/</code> 폴더의 마크다운·JSON 파일입니다. 파일을 추가하고{" "}
          <code className="ic">npm run content:index</code> 를 돌리면 앱에 자동으로 반영됩니다.
        </p>
        <div className="btn-row" style={{ marginTop: 12 }}>
          <Link className="btn sm" to="/career">
            취업 실행 도구 (지원 CRM · 코테 로그)
          </Link>
        </div>
      </Section>
    </>
  );
}
