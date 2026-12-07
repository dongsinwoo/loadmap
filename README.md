# Study Hub

시험 준비 · 수학 · 공학 · AI를 **한 사이트에서** 학습하기 위한 개인 학습 플랫폼.
시간 제약(주차) 없이 과목 단위로 기초부터 심화까지 쌓아 올린다.

- **콘텐츠**: `content/` 아래 마크다운(본문) + JSON(문제·모의고사) — 코드와 완전히 분리
- **내 기록**: 브라우저 IndexedDB (`study-hub`) — 진행률·노트·복습카드·오답·응시기록
- **기기 간 동기화**: Google 로그인 + Firestore — 노트북·태블릿·휴대폰이 같은 기록을 본다 (오프라인 우선, 레코드 단위 Last-Write-Wins)
- **백업**: 5분마다 localStorage 미러 + 수동 JSON 내보내기/가져오기
- **배포**: Firebase Hosting

## 기능

| 화면 | 경로 | 설명 |
|---|---|---|
| 대시보드 | `/` | 스트릭·진행률·D-day·학습 달력·이어서 학습하기 |
| 과목 홈 | `/s/:subjectId` | 챕터 트리, 레벨(기초/핵심/심화) 필터, 모의고사 목록 |
| 레슨 | `/s/:subjectId/l/:lessonId` | 마크다운 + KaTeX 수식 + 코드 하이라이팅, TOC, 노트 |
| 연습문제 | `/quiz/:subjectId/:chapterId` | 즉시 채점 + 해설. 틀리면 자동으로 복습 큐 |
| 오늘의 복습 | `/review` | 전 과목 SRS(SM-2) due 큐 |
| 오답노트 | `/wrongs` | 틀린 문항 모아보기 · 해결 표시 |
| 모의고사 | `/exam/:examId` | 타이머·답안지·새로고침 복구, 과목별 과락 판정 |
| 검색 | `/search` | 제목·태그 즉시 검색 + 본문 전문 검색 |
| 설정 | `/settings` | 시험 D-day, JSON 백업/복원 |
| 커리어 | `/career` | 지원 CRM · 코딩테스트 로그 (구버전 기능 이관) |

## 로컬 실행

```bash
npm install
npm run dev          # content 인덱스를 만든 뒤 vite 실행
```

## 콘텐츠 추가하기

**코드를 고칠 필요가 없다.** `content/` 에 파일만 추가하면 된다.

```
content/
├── subjects.json                     # 그룹 + 과목 레지스트리
└── <subjectId>/
    ├── subject.json                  # 챕터 순서·메타·시험 정보
    ├── <chapterId>/NN-<id>.md        # 레슨 (frontmatter + 마크다운)
    ├── quiz/<chapterId>.json         # 챕터 문제은행
    └── exams/<examId>.json           # 모의고사 회차
```

### 레슨 frontmatter

```markdown
---
id: la-vector           # 전역 고유, 소문자/숫자/하이픈
title: "벡터와 벡터공간"
level: basic            # basic | core | advanced
minutes: 25
tags: ["벡터공간"]
prereq: [la-intro]      # 선택
---

본문. $A\mathbf{x}=\mathbf{b}$ 같은 수식과 ```c 코드블록```, 인라인 SVG 모두 사용 가능.
```

### 문제 타입

`mcq`(객관식) · `multi`(복수정답) · `order`(순서배열) · `short`(단답) · `numeric`(계산, 허용오차) · `cloze`(빈칸) · `code`(자가채점) · `assemble`(코드 조합) · `fillin`(코드 빈칸)

**코드 빈칸 문항** — `template` 의 `{{1}}`, `{{2}}` … 가 빈칸이다.

```json
{ "id": "x-q01", "type": "assemble", "lang": "python", "stem": "…요구사항…",
  "template": "def f(a):\n    return {{1}}\n",
  "tiles": ["a * 2", "a + 2"], "answer": [0],
  "entry": "f", "tests": [{ "args": [3], "expect": 6 }] }
```

- `assemble`: `tiles` 중 정답 조각 인덱스를 `answer` 에 빈칸 순서대로. 함정 조각을 반드시 섞는다. 글자가 같은 조각은 서로 바꿔 끼워도 정답이다.
- `fillin`: `answer[i]` 는 정답 문자열 또는 허용 정답 배열. 코드에는 `|` 가 흔해서 `cloze` 처럼 `"a|b"` 로 나누지 않는다. 비교 시 공백·따옴표 종류는 무시한다.
- `lang` 은 `python | cpp | c`. 파이썬이고 `tests` 가 있으면 화면에서 실행해 볼 수 있다. 채운 그대로 테스트를 전부 통과하면 모범답안과 달라도 정답이다.
- C/C++ 은 `main` 이 있는 완전한 프로그램으로 쓰고 `expectOutput` 을 달아 둔다.

```json
{
  "id": "la-f-q01", "type": "mcq",
  "stem": "…(마크다운·수식 가능)",
  "choices": ["…", "…"], "answer": [2],
  "explanation": "…", "difficulty": 1,
  "lessonId": "la-vector", "hint": "…"
}
```

`short`/`cloze` 의 정답은 배열이며, `"값1|값2"` 로 복수 허용 정답을 쓴다.

### 반영 및 검증

```bash
npm run content:index    # content/ → src/generated/content-index.json (dev/build 시 자동)
npm run content:check    # 스키마·참조 무결성 검증
npm test                 # 검증 + 헤드리스 스모크 테스트 (렌더링·채점·SRS·백업)
npm run content:answers  # 코드 문항 정답 실제 실행 확인 (python3 · clang 필요)
```

## 구버전(52주 로드맵) 데이터

이전 버전의 커리큘럼은 `content/embedded-career/` 로 이관되어 하나의 과목이 되었다.
기존 localStorage(`roadmap-v2`)는 **삭제하지 않으며**, 앱 첫 실행 시 자동으로 읽어
완료 체크·메모·학습일을 새 구조로 옮긴다(설정 화면에서 재실행 가능).

원본 데이터와 변환 스크립트:

- `src/legacy/roadmap-legacy.jsx` — 구버전 데이터 상수 (보존용)
- `scripts/migrate-legacy.mjs` — 마크다운 변환 + `src/data/legacy-map.json` 생성

## 배포

**상세 단계 → [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)**

```bash
npm run firebase:login
npm run firebase:link
npm run deploy:firebase
```

## 주의

모의고사 문항은 **실제 기출 원문이 아니라**, 공개 출제기준·문항수·시간·과락 규칙에 맞춰
자체 제작한 것이다. 최신 출제기준은 시행처(큐넷, KAIT 등)에서 확인할 것.
