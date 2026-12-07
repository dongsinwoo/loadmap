# Firebase 연결 가이드 (Hosting + 기기 간 동기화)

**지금 남은 할 일은 「기기 간 동기화」 절의 Google 로그인 켜기 하나뿐입니다.**
Hosting·Firestore·보안 규칙·`.env` 는 이미 설정이 끝나 있습니다.

---

## 이미 준비된 것 (코드)

- [x] Vite React 빌드 (`npm run build` → `dist/`)
- [x] `firebase.json` (Hosting, SPA 라우팅)
- [x] `npm run deploy:firebase` 배포 스크립트
- [x] 기기 안 IndexedDB 저장 (`src/data/db.js`)
- [x] 기기 간 동기화 계층 (`src/data/sync.js`, Firestore + Google 로그인)

---

## 초기 Hosting 설정 (이미 완료 — 기록용)

> 프로젝트 `learningloadmap` 로 이미 배포 중입니다. 아래 1~5단계는 끝난 내용이라
> 새 환경에서 처음부터 세팅할 때만 참고하세요. **지금 할 일은 「기기 간 동기화」 절에 있습니다.**

### 1. Firebase 프로젝트 만들기

1. [Firebase Console](https://console.firebase.google.com/) 접속
2. **프로젝트 추가** 클릭
3. 프로젝트 이름 예: `loadmap-tracker` (원하는 이름)
4. Google Analytics는 **꺼도 됨** (개인용)
5. 생성 완료 후 **프로젝트 ID** 메모  
   - 예: `loadmap-tracker-a1b2c`  
   - 설정(⚙) → 일반 → **프로젝트 ID**

### 2. Hosting 켜기 (콘솔)

1. 왼쪽 메뉴 **Build → Hosting**
2. **시작하기** 클릭
3. CLI 안내가 나오면 **다음**만 눌러 두고, 실제 배포는 터미널에서 진행

> Firestore·Auth 설정은 아래 「기기 간 동기화」 절 참고.

### 3. 터미널 — Firebase 로그인

프로젝트 폴더에서:

```bash
cd /Users/sindong-u/coding/react/loadmap_ex
npx firebase login --reauth
```

브라우저가 열리면 Google 계정으로 로그인·허용.

> 예전에 로그인했는데 실패하면 `--reauth` 필수.

### 4. 터미널 — 프로젝트 연결

```bash
npm run firebase:link
```

또는:

```bash
npx firebase use --add
```

- 방향키로 **1번에서 만든 프로젝트** 선택
- alias는 `default` 그대로 Enter

성공하면 `.firebaserc` 파일이 생깁니다.

### 5. 터미널 — 배포

```bash
npm run deploy:firebase
```

처음이면 Hosting 설정 질문이 나올 수 있습니다:

| 질문 | 답 |
|------|-----|
| public directory | `dist` (이미 firebase.json에 있음) |
| single-page app | **Yes** |
| GitHub Actions | **No** (원하면 나중에) |

완료 후 터미널에 URL 출력:

- `https://<프로젝트ID>.web.app`
- `https://<프로젝트ID>.firebaseapp.com`

---

## 이후 코드 수정 → 재배포

```bash
npm run deploy:firebase
```

---

## 문제 해결

### `401 Unauthenticated` / 프로젝트 목록 안 보임

```bash
npx firebase login --reauth
```

### `Firebase project not found`

```bash
npx firebase use --add
```

### 배포는 됐는데 빈 화면

로컬에서 먼저 확인:

```bash
npm run build
npm run preview
```

---

## 기기 간 동기화 (Firestore + Google 로그인)

노트북·태블릿·휴대폰의 학습 기록을 하나로 합치는 기능입니다.

### 이미 끝난 것 (설정 완료)

- [x] 프로젝트 `learningloadmap` · Hosting 배포
- [x] 웹 앱 등록 (`study-hub`) — App ID `1:555379128094:web:8769f7f34e73d2005dfb0f`
- [x] `.env` 생성 (SDK 설정값 주입 완료, git 제외)
- [x] Cloud Firestore API 활성화 + `(default)` DB 생성 (`asia-northeast3` 서울)
- [x] 보안 규칙 배포 (`firestore.rules` — 로그인한 본인 문서만 접근)

### 남은 것 — Google 로그인 켜기 (Console, 약 1분)

이 단계만 CLI로 안 됩니다. Google 로그인을 켜면 OAuth 클라이언트가 자동 생성되기 때문입니다.

1. https://console.firebase.google.com/project/learningloadmap/authentication 접속
2. **시작하기** 클릭
3. **Sign-in method** 탭 → **Google** 선택 → **사용 설정** 토글 켜기
4. 프로젝트 지원 이메일을 고르고 **저장**

### 승인된 도메인 확인

Authentication ▸ **Settings** ▸ **승인된 도메인**:

- `learningloadmap.web.app`, `learningloadmap.firebaseapp.com`, `localhost` — 기본 포함
- **GitHub Pages(`npm run deploy:gh`)도 쓴다면 `<계정>.github.io` 를 직접 추가**해야 로그인이 됩니다

### 배포

```bash
npm run deploy:firebase   # hosting + firestore 규칙 함께 배포
```

`.env` 는 **빌드 시점에** 값이 박히므로, 값을 바꾸면 반드시 다시 빌드해야 합니다.

### 각 기기에서 로그인

기기마다 앱을 열고 **설정 → 기기 간 동기화 → Google 계정으로 로그인**.
세 기기 모두 **같은 계정**으로 로그인하면 됩니다.

- 첫 로그인 시 그 기기에 이미 있던 기록은 **지워지지 않고 병합**됩니다.
  같은 항목이 양쪽에 있으면 **더 나중에 고친 쪽**이 남습니다.
- 이후에는 자동입니다 — 저장 후 몇 초, 탭 전환·복귀, 1분 주기로 맞춥니다.
- 오프라인에서도 평소처럼 쓸 수 있고, 연결되면 밀린 변경이 올라갑니다.

### 설정값을 다시 뽑아야 할 때

```bash
npx firebase apps:sdkconfig WEB 1:555379128094:web:8769f7f34e73d2005dfb0f
```

---

## 동기화가 어떻게 도는지 (요약)

```
화면 → repo.js → IndexedDB (원본, 즉시 반영)
                     ↕
                  sync.js  ── users/{uid}/{store}/{docId} ── Firestore
```

- **충돌 해소**: 레코드 단위 Last-Write-Wins. 각 레코드의 `updatedAt`(ISO) 이 큰 쪽이 이깁니다.
- **삭제**: 하드 삭제 대신 `{deleted:true}` tombstone 을 씁니다. 안 그러면 지운 항목이 다른
  기기에서 되살아납니다. 화면 조회에서는 자동으로 걸러집니다.
- **동기화 제외**: 진행 중인 시험 세션, 구버전 마이그레이션 플래그, 동기화 커서는 기기별
  상태라 올라가지 않습니다 (`metaSetLocal`).
- **시계 오차**: 기기 시계가 어긋나도 기록을 놓치지 않도록 조회 시점을 5분 되감습니다.

관련 파일: `src/data/db.js` · `src/data/sync.js` · `src/data/firebase.js` · `src/components/SyncPanel.jsx` · `firestore.rules`

---

## 동기화 문제 해결

### 로그인 버튼을 눌러도 아무 일이 없다

팝업 차단입니다. 코드가 자동으로 리다이렉트 방식으로 넘어가지만, 그래도 안 되면
브라우저의 팝업 차단을 해제하세요. 카카오톡·인스타그램 인앱 브라우저에서는 Google 로그인이
막히는 경우가 있으니 Safari·Chrome으로 열어주세요.

### "권한이 없습니다 — Firestore 보안 규칙을 확인하세요"

`npm run deploy:rules` 로 `firestore.rules` 를 아직 안 올렸을 때 납니다.

### "설정 안 됨" 이라고만 나온다

`.env` 가 비어 있거나, 채운 뒤 **다시 빌드하지 않았습니다**. Vite는 빌드 시점에 값을 넣습니다.

### 한 기기의 기록만 안 올라온다

그 기기에서 설정 → **지금 동기화** 를 눌러보세요. 그래도 안 되면 JSON 내보내기로 백업한 뒤
다른 기기에서 가져오기 하면 병합됩니다.
