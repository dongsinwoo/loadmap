import { useEffect, useState } from "react";
import NoteBox from "./NoteBox.jsx";

const OPEN_KEY = "notedock:open";

const readOpen = () => {
  try {
    return localStorage.getItem(OPEN_KEY) === "1";
  } catch {
    return false;
  }
};

/**
 * 화면 우측 하단에 고정되는 노트 도크.
 * 닫혀 있을 때는 버튼만, 열면 자동 저장 노트 패널이 뜬다. 열림 상태는 페이지를 옮겨도 유지된다.
 *
 * @param {string} value    저장된 본문
 * @param {func}   onSave   (text) => Promise|void
 * @param {string} title    패널 부제 (보통 레슨 제목)
 */
export default function NoteDock({ value, onSave, title }) {
  const [open, setOpen] = useState(readOpen);
  const hasNote = (value || "").trim().length > 0;

  useEffect(() => {
    try {
      localStorage.setItem(OPEN_KEY, open ? "1" : "0");
    } catch {
      /* 저장 실패는 무시 — 열림 상태는 부가 기능이다 */
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) {
    return (
      <button type="button" className="notedock-fab" onClick={() => setOpen(true)} title="내 노트 열기 (Esc 로 닫기)">
        <span aria-hidden="true">📝</span>
        노트
        {hasNote && <span className="dot" aria-label="작성된 노트 있음" />}
      </button>
    );
  }

  return (
    <aside className="notedock" aria-label="내 노트">
      <div className="nd-head">
        <b>📝 내 노트</b>
        <span className="nd-sub">{title}</span>
        <button type="button" onClick={() => setOpen(false)} aria-label="노트 닫기">
          ✕
        </button>
      </div>
      <div className="nd-body">
        <NoteBox value={value} onSave={onSave} grow />
      </div>
    </aside>
  );
}
