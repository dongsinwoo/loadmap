/**
 * 화면 테마 — "system"(기기 설정 따름) · "light" · "dark".
 * 기기마다 다를 수 있는 취향이라 동기화하지 않고 이 브라우저(localStorage)에만 둔다.
 * index.html 의 인라인 스크립트가 첫 렌더 전에 같은 키를 읽어 깜빡임을 막는다.
 */
export const THEME_KEY = "studyhub-theme";
export const THEMES = [
  { id: "system", label: "시스템" },
  { id: "light", label: "밝게" },
  { id: "dark", label: "어둡게" },
];

export function getTheme() {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "light" || theme === "dark") root.dataset.theme = theme;
  else delete root.dataset.theme;
}

export function setTheme(theme) {
  try {
    if (theme === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* 저장이 막혀도 이번 세션에는 적용한다 */
  }
  applyTheme(theme);
}
