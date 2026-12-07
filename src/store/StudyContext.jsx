import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as repo from "../data/repo.js";
import { runLegacyMigrationIfNeeded } from "../data/migrate.js";
import { writeLocalBackup } from "../data/backup.js";
import { initSync } from "../data/sync.js";
import { todayKey } from "../lib/date.js";

const StudyContext = createContext(null);

const EMPTY = {
  ready: false,
  error: null,
  migration: null,
  progress: {},
  notes: {},
  days: {},
  cards: [],
  wrongs: [],
  attempts: [],
  settings: {},
};

export function StudyProvider({ children }) {
  const [state, setState] = useState(EMPTY);

  const loadAll = useCallback(async () => {
    // 시험 날짜는 과목별 레코드로 보관한다 — 구버전 settings 덩어리는 여기서 한 번 쪼갠다
    await repo.splitExamDatesIfNeeded();
    const [progress, notes, days, cards, wrongs, attempts, settings, examDates] = await Promise.all([
      repo.getAllProgress(),
      repo.getAllNotes(),
      repo.getAllDays(),
      repo.getAllCards(),
      repo.getAllWrongs(),
      repo.getAllAttempts(),
      repo.metaGet("settings", {}),
      repo.getExamDates(),
    ]);
    setState((s) => ({
      ...s,
      ready: true,
      progress,
      notes,
      days,
      cards,
      wrongs,
      attempts,
      // 화면들은 계속 settings.examDates 를 읽는다 — 저장 위치만 바뀐 것
      settings: { ...(settings || {}), examDates },
    }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const migration = await runLegacyMigrationIfNeeded();
        if (cancelled) return;
        if (migration) setState((s) => ({ ...s, migration }));
        await loadAll();
      } catch (e) {
        console.error(e);
        if (!cancelled) setState((s) => ({ ...s, ready: true, error: e.message || "데이터를 불러오지 못했습니다." }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadAll]);

  /* ── 진행 상태 ── */
  const setLessonStatus = useCallback(async (lesson, status) => {
    const rec = await repo.setLessonProgress(lesson, status);
    setState((s) => ({
      ...s,
      progress: { ...s.progress, [lesson.id]: rec },
      days:
        status === repo.PROGRESS.DONE
          ? { ...s.days, [todayKey()]: mergeDay(s.days[todayKey()], todayKey(), "lesson") }
          : s.days,
    }));
    return rec;
  }, []);

  const toggleLessonDone = useCallback(
    (lesson) => {
      const cur = state.progress[lesson.id]?.status;
      return setLessonStatus(lesson, cur === repo.PROGRESS.DONE ? repo.PROGRESS.NONE : repo.PROGRESS.DONE);
    },
    [state.progress, setLessonStatus]
  );

  /* ── 노트 ── */
  const saveNote = useCallback(async (targetId, text, extra) => {
    const rec = await repo.saveNote(targetId, text, extra);
    setState((s) => {
      const notes = { ...s.notes };
      if (rec) notes[targetId] = rec;
      else delete notes[targetId];
      return { ...s, notes };
    });
    return rec;
  }, []);

  /* ── 캘린더 ── */
  const toggleDay = useCallback(async (dateKey) => {
    const rec = await repo.toggleDay(dateKey);
    setState((s) => {
      const days = { ...s.days };
      if (rec) days[dateKey] = rec;
      else delete days[dateKey];
      return { ...s, days };
    });
    return rec;
  }, []);

  const markDay = useCallback(async (tag, dateKey = todayKey()) => {
    const rec = await repo.markDay(dateKey, tag);
    setState((s) => ({ ...s, days: { ...s.days, [dateKey]: rec } }));
    return rec;
  }, []);

  /* ── SRS · 오답 · 응시기록 ── */
  const refreshCards = useCallback(async () => {
    const cards = await repo.getAllCards();
    setState((s) => ({ ...s, cards }));
    return cards;
  }, []);

  const refreshWrongs = useCallback(async () => {
    const wrongs = await repo.getAllWrongs();
    setState((s) => ({ ...s, wrongs }));
    return wrongs;
  }, []);

  const refreshAttempts = useCallback(async () => {
    const attempts = await repo.getAllAttempts();
    setState((s) => ({ ...s, attempts }));
    return attempts;
  }, []);

  const setExamDate = useCallback(async (subjectId, date) => {
    await repo.setExamDate(subjectId, date);
    const examDates = await repo.getExamDates();
    setState((s) => ({ ...s, settings: { ...s.settings, examDates } }));
    return examDates;
  }, []);

  const updateSettings = useCallback(async (patch) => {
    setState((s) => {
      const next = { ...s.settings, ...patch };
      repo.metaSet("settings", next);
      return { ...s, settings: next };
    });
  }, []);

  /* ── 클라우드 동기화 시동 — 원격 변경이 들어오면 화면 상태를 다시 읽는다 ── */
  useEffect(() => {
    if (!state.ready) return;
    initSync({ onMerged: loadAll });
  }, [state.ready, loadAll]);

  /* ── 주기적 로컬 백업 (5분) ── */
  useEffect(() => {
    if (!state.ready) return;
    writeLocalBackup();
    const t = setInterval(writeLocalBackup, 5 * 60 * 1000);
    return () => clearInterval(t);
  }, [state.ready]);

  const value = useMemo(
    () => ({
      ...state,
      setLessonStatus,
      toggleLessonDone,
      saveNote,
      toggleDay,
      markDay,
      refreshCards,
      refreshWrongs,
      refreshAttempts,
      setExamDate,
      updateSettings,
      reload: loadAll,
    }),
    [
      state,
      setLessonStatus,
      toggleLessonDone,
      saveNote,
      toggleDay,
      markDay,
      refreshCards,
      refreshWrongs,
      refreshAttempts,
      setExamDate,
      updateSettings,
      loadAll,
    ]
  );

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

function mergeDay(cur, dateKey, tag) {
  const tags = cur?.tags || [];
  return { ...cur, id: cur?.id ?? dateKey, tags: tags.includes(tag) ? tags : [...tags, tag] };
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudy 는 StudyProvider 안에서만 사용할 수 있습니다.");
  return ctx;
}
