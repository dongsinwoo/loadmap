/**
 * Firebase 앱·Auth·Firestore 싱글턴.
 *
 * 설정값은 .env 의 VITE_FIREBASE_* 로 주입한다 (웹 API 키는 비밀이 아니다 —
 * 실제 보호는 firestore.rules 가 한다). 값이 없으면 앱은 그대로 동작하고
 * 클라우드 동기화 기능만 꺼진다.
 */
let cached = null;

const CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(CONFIG.apiKey && CONFIG.projectId && CONFIG.appId);

/** Firebase SDK 는 무겁다 — 실제로 동기화를 쓸 때만 동적으로 불러온다. */
export async function getFirebase() {
  if (!isFirebaseConfigured) throw new Error("Firebase 설정이 없습니다 (.env 의 VITE_FIREBASE_* 확인).");
  if (cached) return cached;

  const [{ initializeApp }, authMod, storeMod] = await Promise.all([
    import("firebase/app"),
    import("firebase/auth"),
    import("firebase/firestore"),
  ]);

  const app = initializeApp(CONFIG);
  const auth = authMod.getAuth(app);

  // 로그인 유지 — 명시적으로 로그아웃할 때까지 세션을 붙잡는다.
  // IndexedDB 를 1순위로 두는 이유: 모바일 브라우저가 localStorage 를 더 쉽게 비운다.
  // 앞의 방식이 막히면 자동으로 다음 것으로 넘어간다.
  await authMod
    .setPersistence(auth, authMod.indexedDBLocalPersistence)
    .catch(() => authMod.setPersistence(auth, authMod.browserLocalPersistence))
    .catch(() => {});

  // 로그인 창을 브라우저 언어(한국어)로 띄운다
  auth.useDeviceLanguage();

  cached = { app, auth, db: storeMod.getFirestore(app), authMod, storeMod };
  return cached;
}
