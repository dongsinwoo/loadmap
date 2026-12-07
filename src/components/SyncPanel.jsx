import { useState } from "react";
import { useSync } from "../store/useSync.js";
import { signIn, signOutSync, syncNow } from "../data/sync.js";
import { Section } from "./ui.jsx";

const LABEL = {
  unconfigured: "설정 안 됨",
  loading: "연결 중…",
  "signed-out": "로그아웃 상태",
  idle: "동기화됨",
  syncing: "동기화 중…",
  error: "오류",
};

function formatTime(iso) {
  if (!iso) return "―";
  const d = new Date(iso);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return "방금 전";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  return d.toLocaleString("ko-KR", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function SyncPanel({ onSynced }) {
  const sync = useSync();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function run(fn) {
    setBusy(true);
    setMsg(null);
    try {
      return await fn();
    } catch (e) {
      setMsg(e?.message || "실패했습니다.");
    } finally {
      setBusy(false);
    }
  }

  const dotColor =
    sync.status === "error" ? "var(--red, #d33)" : sync.status === "idle" ? "var(--grn, #2a2)" : "var(--sub)";

  return (
    <Section label="SYNC" title="기기 간 동기화">
      {!sync.configured ? (
        <p style={{ fontSize: 12.5, color: "var(--sub)", lineHeight: 1.75, margin: 0 }}>
          Firebase 설정이 없어 이 기기에만 저장됩니다. <code className="ic">.env</code> 에{" "}
          <code className="ic">VITE_FIREBASE_*</code> 값을 넣고 다시 빌드하면 켜집니다 (
          <code className="ic">FIREBASE_SETUP.md</code> 참고).
        </p>
      ) : (
        <>
          <p style={{ fontSize: 12.5, color: "var(--sub)", lineHeight: 1.75, margin: "0 0 12px" }}>
            같은 Google 계정으로 로그인하면 노트북·태블릿·휴대폰의 학습 기록이 하나로 합쳐집니다. 오프라인에서도 그대로
            쓸 수 있고, 연결되면 자동으로 맞춰집니다.
          </p>

          <p style={{ fontSize: 13, margin: "0 0 12px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: dotColor, display: "inline-block" }} />
            <b>{LABEL[sync.status] || sync.status}</b>
            {sync.user && <span style={{ color: "var(--sub)" }}>· {sync.user.email}</span>}
            {sync.user && <span style={{ color: "var(--sub)" }}>· 마지막 {formatTime(sync.lastSyncAt)}</span>}
          </p>

          {sync.error && (
            <p style={{ fontSize: 12.5, color: "var(--red, #d33)", margin: "0 0 12px" }}>{sync.error}</p>
          )}
          {msg && <p style={{ fontSize: 12.5, color: "var(--red, #d33)", margin: "0 0 12px" }}>{msg}</p>}

          <div className="btn-row">
            {sync.user ? (
              <>
                <button
                  className="btn pri"
                  disabled={busy || sync.status === "syncing"}
                  onClick={() =>
                    run(async () => {
                      const r = await syncNow();
                      if (r) setMsg(null);
                      await onSynced?.();
                    })
                  }
                >
                  지금 동기화
                </button>
                <button className="btn" disabled={busy} onClick={() => run(signOutSync)}>
                  로그아웃
                </button>
              </>
            ) : (
              <button className="btn pri" disabled={busy || sync.status === "loading"} onClick={() => run(signIn)}>
                Google 계정으로 로그인
              </button>
            )}
          </div>
        </>
      )}
    </Section>
  );
}
