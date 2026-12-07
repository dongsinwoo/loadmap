import { useEffect, useRef, useState } from "react";

/**
 * 700ms 디바운스 자동 저장 노트.
 *
 * @param {string} value      저장된 본문
 * @param {func}   onSave     (text) => Promise|void
 * @param {number} minHeight  textarea 최소 높이 (grow 일 때는 무시)
 * @param {bool}   grow       true 면 남은 세로 공간을 textarea 가 채운다 (드로어용)
 */
export default function NoteBox({ value, onSave, minHeight = 120, grow = false, placeholder = "이 레슨에서 내 언어로 남길 것…" }) {
  const [text, setText] = useState(value);
  const [saved, setSaved] = useState(false);
  const timer = useRef(null);
  const initial = useRef(value);

  useEffect(() => {
    if (value !== initial.current) {
      initial.current = value;
      setText(value);
    }
  }, [value]);

  const onChange = (e) => {
    const v = e.target.value;
    setText(v);
    setSaved(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      await onSave(v);
      setSaved(true);
    }, 700);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <>
      <textarea
        className="memo"
        style={grow ? { flex: 1, minHeight: 0, marginTop: 0, resize: "none" } : { minHeight }}
        value={text}
        onChange={onChange}
        placeholder={placeholder}
      />
      <div className="savetag" style={{ marginTop: 4 }}>
        {saved ? "저장됨" : text !== value ? "입력 중…" : "자동 저장"}
      </div>
    </>
  );
}
