import { lazy, Suspense, useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import { useStudy } from "./store/StudyContext.jsx";
import Dashboard from "./pages/Dashboard.jsx";

// 마크다운·KaTeX·하이라이팅을 쓰는 화면은 지연 로딩해 초기 번들에서 뺀다.
const Subject = lazy(() => import("./pages/Subject.jsx"));
const Lesson = lazy(() => import("./pages/Lesson.jsx"));
const Quiz = lazy(() => import("./pages/Quiz.jsx"));
const Review = lazy(() => import("./pages/Review.jsx"));
const Wrongs = lazy(() => import("./pages/Wrongs.jsx"));
const Exam = lazy(() => import("./pages/Exam.jsx"));
const ExamResult = lazy(() => import("./pages/ExamResult.jsx"));
const Notes = lazy(() => import("./pages/Notes.jsx"));
const Search = lazy(() => import("./pages/Search.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const Career = lazy(() => import("./pages/Career.jsx"));

export default function App() {
  const { ready, error } = useStudy();
  const [sideOpen, setSideOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSideOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <>
      <div className="topbar">
        <button onClick={() => setSideOpen((s) => !s)} aria-label="메뉴">
          ☰
        </button>
        <b>
          <Link to="/" style={{ color: "#FFF", textDecoration: "none" }}>
            STUDY HUB
          </Link>
        </b>
      </div>
      {sideOpen && <div className="scrim" onClick={() => setSideOpen(false)} />}

      <Sidebar open={sideOpen} onNavigate={() => setSideOpen(false)} />

      <main className="main">
        {error && (
          <div
            className="card"
            style={{ borderColor: "var(--red)", marginBottom: 16 }}
          >
            <b style={{ color: "var(--red)" }}>데이터 오류</b>
            <p style={{ fontSize: 13, margin: "6px 0 0" }}>{error}</p>
          </div>
        )}
        {!ready ? (
          <LoadingState />
        ) : (
          <Suspense
            fallback={
              <p style={{ fontSize: 13, color: "var(--sub)" }}>불러오는 중…</p>
            }
          >
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/s/:subjectId" element={<Subject />} />
              <Route path="/s/:subjectId/l/:lessonId" element={<Lesson />} />
              <Route path="/quiz/:subjectId/:chapterId" element={<Quiz />} />
              <Route path="/review" element={<Review />} />
              <Route path="/wrongs" element={<Wrongs />} />
              <Route path="/exam/:examId" element={<Exam />} />
              <Route
                path="/exam/:examId/r/:attemptId"
                element={<ExamResult />}
              />
              <Route path="/notes" element={<Notes />} />
              <Route path="/search" element={<Search />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/career" element={<Career />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        )}
      </main>
    </>
  );
}

function NotFound() {
  return (
    <div className="empty-state">
      <span className="em">🧭</span>
      <p>존재하지 않는 페이지입니다.</p>
      <Link className="btn pri" to="/">
        대시보드로
      </Link>
    </div>
  );
}

/**
 * 저장소가 열릴 때까지의 대기 화면.
 * 몇 초 넘게 걸리면 사용자가 빠져나갈 방법을 준다 — 예전에 다른 탭이 구버전
 * DB 를 붙잡고 있으면 이 화면에서 영영 못 나가는 문제가 있었다.
 */
function LoadingState() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="empty-state">
      <span className="em">⏳</span>
      <p>학습 데이터를 불러오는 중…</p>
      {slow && (
        <>
          <p style={{ fontSize: 13, color: "var(--sub)", lineHeight: 1.7, marginTop: 8 }}>
            평소보다 오래 걸립니다. 이 사이트를 열어둔 <b>다른 탭을 모두 닫고</b> 새로고침해 주세요.
          </p>
          <button className="btn pri" style={{ marginTop: 12 }} onClick={() => window.location.reload()}>
            새로고침
          </button>
        </>
      )}
    </div>
  );
}
