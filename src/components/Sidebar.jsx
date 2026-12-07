import { useState } from "react";
import { NavLink } from "react-router-dom";
import { getGroupedSubjects } from "../content/loader.js";
import { useStudy } from "../store/StudyContext.jsx";
import { subjectStats, dueCards, unresolvedWrongs } from "../store/selectors.js";

const APP_TITLE = "STUDY HUB";

export default function Sidebar({ open, onNavigate }) {
  const { progress, cards, wrongs } = useStudy();
  const groups = getGroupedSubjects();
  const [collapsed, setCollapsed] = useState({});
  const due = dueCards(cards).length;
  const wrongCount = unresolvedWrongs(wrongs).length;

  const toggle = (id) => setCollapsed((c) => ({ ...c, [id]: !c[id] }));
  const cls = ({ isActive }) => `s-item ${isActive ? "on" : ""}`;
  const subCls = ({ isActive }) => `s-sub-item ${isActive ? "on" : ""}`;

  return (
    <aside className={`side ${open ? "open" : ""}`}>
      <div className="s-title">{APP_TITLE}</div>
      <div className="s-sub mono">모든 공부를 한 곳에서</div>

      <NavLink to="/" end className={cls} onClick={onNavigate}>
        대시보드
      </NavLink>
      <NavLink to="/review" className={cls} onClick={onNavigate}>
        오늘의 복습
        {due > 0 && <span className="badge-n">{due}</span>}
      </NavLink>
      <NavLink to="/wrongs" className={cls} onClick={onNavigate}>
        오답노트
        {wrongCount > 0 && <span className="cnt">{wrongCount}</span>}
      </NavLink>
      <NavLink to="/notes" className={cls} onClick={onNavigate}>
        내 노트
      </NavLink>
      <NavLink to="/search" className={cls} onClick={onNavigate}>
        검색
      </NavLink>

      {groups.map((g) => (
        <div key={g.id}>
          <button className="s-group" onClick={() => toggle(g.id)}>
            {collapsed[g.id] ? "＋" : "－"} {g.name}
          </button>
          {!collapsed[g.id] &&
            g.subjects.map((s) => {
              const st = subjectStats(progress, s.id);
              return (
                <NavLink key={s.id} to={`/s/${s.id}`} className={subCls} onClick={onNavigate}>
                  <span className="s-dot" style={{ background: s.color }} />
                  <span className="txt">{s.short}</span>
                  <span className="cnt">{st.total > 0 ? `${st.pct}%` : "―"}</span>
                </NavLink>
              );
            })}
        </div>
      ))}

      <div className="s-sep" />
      <NavLink to="/settings" className={cls} onClick={onNavigate}>
        설정 · 백업
      </NavLink>
    </aside>
  );
}
