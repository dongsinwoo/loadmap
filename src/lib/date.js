/** 날짜 키(YYYY-MM-DD) 유틸 — 전부 로컬 타임존 기준 */

export const dkey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const todayKey = () => dkey(new Date());

export const parseDateKey = (k) => {
  const [y, m, d] = String(k).split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d, n) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() + n);
  return x;
};

export const shiftKey = (key, n) => dkey(addDays(parseDateKey(key), n));

/** 자정 기준 일수 차이 (b - a) */
export const diffDays = (aKey, bKey) =>
  Math.round((parseDateKey(bKey) - parseDateKey(aKey)) / 86400000);

/** 해당 날짜가 속한 주의 월요일 (주 기준: 월~일) */
export const getMonday = (d = new Date()) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
};

/** D-day 문자열: 남은 일수 (양수 = 아직 남음) */
export const ddayFrom = (targetKey, fromKey = todayKey()) => diffDays(fromKey, targetKey);

export const fmtDday = (n) => (n === 0 ? "D-DAY" : n > 0 ? `D-${n}` : `D+${-n}`);

/** 초 → mm:ss / h:mm:ss */
export function fmtDuration(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

export const MONTH_LABEL = (y, m) => `${y}년 ${m + 1}월`;
export const DOW = ["월", "화", "수", "목", "금", "토", "일"];
