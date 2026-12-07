---
id: ae-incident
title: "장애 대응 — 새벽 2시에 무엇을 하는가"
level: advanced
minutes: 38
tags: ["장애대응", "디버깅", "포스트모템"]
prereq: [ae-error-analysis]
summary: "복구가 먼저, 원인은 그다음. 그리고 재발 방지"
---

> 모델 품질 결함과 **시스템 장애**는 다른 기술을 요구한다. 오류 분석은 며칠에 걸쳐 차분히 하지만, 장애는 지금 서비스가 죽어 있는 상태에서 판단해야 한다. **순서를 몸에 익혀 두는 것**이 실력이다.

## 1. 순서 — 복구가 원인 규명보다 먼저다

```
① 파악 (2분)   무엇이 얼마나 망가졌나
② 완화 (10분)  일단 서비스를 살린다     ← 원인을 몰라도 한다
③ 진단         원인을 찾는다
④ 수정
⑤ 재발 방지    테스트·알림·문서
```

> **가장 흔한 실수는 ②를 건너뛰고 ③으로 가는 것이다.** "원인부터 알아야 제대로 고치죠"는 맞는 말이지만, 그동안 사용자는 계속 실패한다. **롤백은 원인을 몰라도 할 수 있고, 대부분 30초면 된다.** 원인 규명은 서비스가 살아난 뒤에 해도 된다.

<figure>
<svg width="680" viewBox="0 0 680 252" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<path d="M166,60 H592 L600,168 L292,168 Z" fill="#D6455D" opacity=".10"/>
<path d="M84,169 L86,60 L166,60 L292,168 Z" fill="#D6455D" opacity=".28"/>
<path d="M166,60 H592 L600,168" fill="none" stroke="#D6455D" stroke-width="2" stroke-dasharray="6 4"/>
<path d="M60,169 L84,169 L86,60 L166,60 L292,168 L640,168" fill="none" stroke="#D6455D" stroke-width="2.2"/>
<line x1="60" y1="170" x2="640" y2="170" stroke="#9AAAB8"/>
<text x="56" y="64" text-anchor="end" font-size="10.5" fill="#5E6B78">12%</text><text x="56" y="172" text-anchor="end" font-size="10.5" fill="#5E6B78">0%</text>
<g stroke="#9AAAB8" stroke-dasharray="2 3"><line x1="70" y1="40" x2="70" y2="170"/><line x1="166" y1="30" x2="166" y2="170"/><line x1="292" y1="40" x2="292" y2="170"/><line x1="592" y1="30" x2="592" y2="170"/></g>
<g font-size="11" text-anchor="middle">
<text x="70" y="34" fill="#22303C">14:32 v4 배포</text>
<text x="166" y="24" fill="#166B3A" font-weight="700">14:52 롤백 시작</text>
<text x="292" y="34" fill="#166B3A">15:18 정상화</text>
<text x="592" y="24" fill="#D6455D">16:20 원인 수정 배포</text>
</g>
<text x="96" y="96" font-size="11.5" fill="#D6455D" font-weight="700">실제 피해</text>
<text x="440" y="110" text-anchor="middle" font-size="11.5" fill="#D6455D">"원인부터 찾자"였다면 추가로 생겼을 피해</text>
<text x="440" y="127" text-anchor="middle" font-size="11" fill="#D6455D">(약 1시간 × 12% 실패)</text>
<g font-size="11" text-anchor="middle">
<rect x="84" y="184" width="29" height="22" fill="#E4E8F8"/><rect x="113" y="184" width="179" height="22" fill="#E7F5EC"/><rect x="292" y="184" width="200" height="22" fill="#FBF7EE"/><rect x="492" y="184" width="148" height="22" fill="#F3E9FB"/>
<text x="98" y="222" fill="#3D4A8C">파악</text><text x="202" y="199" fill="#166B3A">② 완화 — 원인 모름</text><text x="392" y="199" fill="#8A4B12">③④ 진단 · 수정 (여유 있게)</text><text x="566" y="199" fill="#8B3DBE">⑤ 재발 방지</text>
</g>
<text x="340" y="244" text-anchor="middle" font-size="11" fill="#5E6B78">빨간 실선 = 에러율 · 아래 띠 = 그 시각에 하고 있던 일</text>
</svg>
<figcaption>롤백은 원인을 몰라도 할 수 있다. 원인 진단에 걸린 시간(15:18~16:20)은 서비스가 이미 살아난 뒤라서 사용자 피해가 0 이다. 같은 진단을 롤백 전에 했다면 그 시간이 전부 피해 면적이 된다.</figcaption>
</figure>

## 2. ① 파악 — 2분 안에 답할 것

| 질문 | 확인처 |
|---|---|
| 언제부터? | 에러율·지연시간 그래프의 변곡점 |
| 얼마나? | 영향받은 요청 비율 |
| 누구에게? | 전체인가 특정 테넌트/지역/버전인가 |
| **무엇이 바뀌었나?** | **배포 이력, 설정 변경, 데이터 갱신** |

**마지막 질문이 가장 중요하다.** 장애의 절대다수는 무언가를 바꾼 직후에 일어난다.

```
14:32  모델 v4 배포
14:35  에러율 0.1% → 12%      ← 3분 차이. 사실상 답이 나왔다
```

> 변경 이력을 한 화면에서 볼 수 없으면 이 판단이 몇 배 느려진다. **배포·설정 변경·데이터 갱신을 전부 같은 타임라인에 남기는 것**이 사고 대응 속도를 결정한다.

## 3. ② 완화 — 원인을 몰라도 하는 것들

| 상황 | 완화 |
|---|---|
| 최근 배포 직후 | **롤백** (1순위) |
| 특정 기능만 실패 | 기능 플래그로 끈다 |
| 부하로 인한 지연 | 레이트 리밋 강화, 스케일아웃 |
| 외부 API 장애 | 폴백 모델·캐시된 응답 |
| 모델이 이상한 출력 | 이전 모델 버전으로 전환 |

**롤백 가능한 상태를 미리 만들어 두는 것이 설계다.**

```python
ACTIVE_MODEL = os.getenv("MODEL_VERSION", "v3")     # 재배포 없이 환경변수로 전환
```

> **모델 버전을 코드에 하드코딩하면 롤백에 재배포가 필요하다.** 새벽 2시에 CI 파이프라인 10분을 기다리는 것과 환경변수 하나 바꾸고 30초 만에 복구하는 것의 차이다. 설정으로 빼 두는 것은 편의가 아니라 **장애 대응 능력**이다.

**완화 후 반드시 공유한다.** "롤백으로 복구, 원인 조사 중" 한 줄이면 된다. 침묵이 가장 나쁘다.

### 심각도와 공지 — 미리 정해 두는 것

장애 중에 "이게 얼마나 심각한가, 누구를 깨워야 하나"를 토론하면 그 자체로 10분이 간다. 기준은 평시에 정한다.

| 등급 | 기준 (예) | 대응 | 공지 주기 |
|---|---|---|---|
| **SEV1** | 핵심 기능 전면 중단, 잘못된 결과가 대량으로 사용자에게 노출, 개인정보 유출 | 온콜 + 리드 + 관련 팀 즉시 호출 | 15분 |
| **SEV2** | 일부 사용자·기능 장애, 품질 지표 급락 | 온콜 + 리드 | 30분 |
| **SEV3** | 우회 가능, 내부 영향, 성능 저하 | 온콜, 업무 시간 처리 | 해결 시 |

```
[SEV2 진행 중 · 14:58]
현상    추천 API 요청의 약 12% 실패 (14:35~)
영향    모바일 앱 홈 화면 추천 영역 빈칸
조치    14:52 모델 v3 로 롤백 시작, 에러율 감소 중
다음    15:15 다음 공지. 원인 조사는 복구 확인 후
담당    @온콜 (지휘), @모델팀 (조사)
```

> **공지는 "모르는 것"을 숨기지 않는다.** "원인 미상, 롤백으로 완화 중"은 훌륭한 공지다. 추측을 사실처럼 쓰면("DB 문제로 보입니다") 다른 팀이 엉뚱한 곳을 파기 시작한다. 그리고 **지휘하는 사람과 조사하는 사람을 나눈다** — 혼자 둘 다 하면 공지가 끊긴다.

## 4. ③ 진단 — 좁혀 나가는 순서

**이분 탐색으로 범위를 줄인다.**

```
전체 요청 실패?  →  아니오, 12%만
  ↓
특정 입력 유형?  →  긴 텍스트에서만
  ↓
어느 단계?      →  토크나이저? 모델? 후처리?
  ↓
최소 재현       →  이 문자열 하나로 재현됨
```

**계층별 확인 지점**

| 계층 | 확인 |
|---|---|
| 인프라 | CPU/메모리/디스크, OOM kill, 재시작 횟수 |
| 의존성 | DB·벡터스토어·외부 API 상태 |
| 애플리케이션 | 에러 로그, 스택트레이스 |
| 데이터 | 입력 스키마 변경, 결측 급증, 새 카테고리 값 |
| 모델 | 출력 분포 변화, 신뢰도 하락 |

### AI 시스템 특유의 조용한 장애

**에러가 나지 않으면서 망가지는** 경우가 일반 서비스보다 훨씬 많다.

| 증상 | 원인 후보 |
|---|---|
| 에러율 정상, 품질만 하락 | 데이터 드리프트, 전처리 불일치, 인덱스 갱신 중단 |
| 특정 카테고리만 실패 | **학습에 없던 새 카테고리 값** |
| 응답은 오는데 전부 같은 답 | 모델 로드 실패 후 폴백, 특징이 전부 결측 |
| 서서히 느려짐 | 캐시 미스 증가, 인덱스 비대화, 메모리 누수 |

> **"에러율 0%"가 정상을 의미하지 않는다는 것이 AI 서비스의 특징이다.** 그래서 예측 분포, 신뢰도 평균, 입력 특징 통계 같은 **품질 지표를 별도로 모니터링**해야 한다. 이것이 없으면 몇 주 동안 조용히 잘못된 답을 내보내게 된다.

## 5. 로그에 무엇을 남겨야 하는가

장애 때 필요한 정보는 장애가 나기 전에 남겨야 한다.

```python
logger.info("inference", extra={
    "request_id": rid,
    "model_version": MODEL_VERSION,      # ← 어느 모델이 답했나
    "latency_ms": round(dt * 1000, 1),
    "input_len": len(text),
    "pred": label,
    "confidence": round(conf, 4),        # ← 품질 추적의 핵심
    "features_missing": missing_count,
    "tenant": tenant_id,
})
```

| 필드 | 장애 때 쓰임 |
|---|---|
| `request_id` | 여러 서비스의 로그를 잇는다 |
| **`model_version`** | "어느 버전부터 이상한가" |
| `confidence` | 품질 하락을 라벨 없이 감지 |
| `input_len`, `features_missing` | 입력 이상 감지 |
| `tenant` | 특정 고객만의 문제인지 |

> **개인정보를 그대로 로그에 넣지 마라.** 입력 원문 대신 길이·해시를 남기고, 원문이 꼭 필요하면 별도 저장소에 짧은 보존 기간으로 둔다. 장애 대응 편의와 개인정보 보호가 충돌하는 지점인데, 로그는 오래 남고 널리 복제되므로 보수적으로 간다.

## 6. 자주 나오는 AI 서비스 장애 유형

### ① 모델 파일 로드 실패 → 조용한 폴백

```python
# ✗ 로드 실패를 삼키고 더미로 계속 서비스
try:
    model = load(path)
except Exception:
    model = DummyModel()     # 전부 같은 답을 내보낸다. 에러율은 0%
```

**실패해야 할 때는 실패시킨다.** 로드 실패는 시작 시점에 크래시시켜 배포가 롤백되게 하는 편이 낫다. 폴백을 둘 거면 반드시 경보를 함께 울린다.

### ② 메모리 누수

요청마다 모델을 새로 로드하거나, 캐시에 상한이 없거나, 큰 응답을 리스트에 계속 쌓는 경우다.

```python
from functools import lru_cache

@lru_cache(maxsize=1)        # maxsize 없는 캐시는 누수다
def get_model():
    return load(MODEL_PATH)
```

### ③ 스키마 변경

업스트림이 컬럼 이름을 바꾸거나 새 카테고리 값을 보내기 시작한다. 원-핫 인코더가 모르는 값을 만나 에러를 내거나, 조용히 전부 0으로 처리한다.

```python
KNOWN = {"web", "ios", "android"}
if platform not in KNOWN:
    metrics.increment("unknown_category", tags={"field": "platform"})
    platform = "other"        # 학습 때도 "other" 를 넣어 뒀어야 한다
```

> **모르는 카테고리는 반드시 카운트한다.** 조용히 `other` 로 넘기면 새 플랫폼이 전체의 40%가 될 때까지 아무도 모른다.

### ④ 타임아웃 연쇄

외부 의존(벡터DB, LLM API)이 느려지면 요청이 쌓이고, 스레드·커넥션이 고갈되어 **관계없는 기능까지 죽는다.**

<figure>
<svg width="680" viewBox="0 0 680 232" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">타임아웃 없음 ✗</text>
<text x="510" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">타임아웃 300ms + 서킷 브레이커 ✓</text>
<line x1="340" y1="8" x2="340" y2="224" stroke="#E1E7EC"/>
<text x="16" y="44" font-size="11" fill="#5E6B78">워커 8개</text>
<g font-size="10" text-anchor="middle" fill="#FFF">
<rect x="16" y="50" width="36" height="40" rx="4" fill="#D6455D"/><rect x="56" y="50" width="36" height="40" rx="4" fill="#D6455D"/><rect x="96" y="50" width="36" height="40" rx="4" fill="#D6455D"/><rect x="136" y="50" width="36" height="40" rx="4" fill="#D6455D"/><rect x="176" y="50" width="36" height="40" rx="4" fill="#D6455D"/><rect x="216" y="50" width="36" height="40" rx="4" fill="#D6455D"/><rect x="256" y="50" width="36" height="40" rx="4" fill="#D6455D"/><rect x="296" y="50" width="36" height="40" rx="4" fill="#D6455D"/>
<text x="34" y="67">DB</text><text x="74" y="67">DB</text><text x="114" y="67">DB</text><text x="154" y="67">DB</text><text x="194" y="67">DB</text><text x="234" y="67">DB</text><text x="274" y="67">DB</text><text x="314" y="67">DB</text>
<text x="34" y="81">대기</text><text x="74" y="81">대기</text><text x="114" y="81">대기</text><text x="154" y="81">대기</text><text x="194" y="81">대기</text><text x="234" y="81">대기</text><text x="274" y="81">대기</text><text x="314" y="81">대기</text>
</g>
<text x="174" y="108" text-anchor="middle" font-size="11" fill="#D6455D">벡터DB 가 30초씩 응답 안 함 → 모든 워커가 붙잡힘</text>
<text x="16" y="136" font-size="11" fill="#5E6B78">대기열</text>
<g font-size="11" text-anchor="middle">
<rect x="16" y="142" width="70" height="26" rx="4" fill="#F4F7F9" stroke="#9AAAB8"/><text x="51" y="159" fill="#22303C">/login</text>
<rect x="92" y="142" width="70" height="26" rx="4" fill="#F4F7F9" stroke="#9AAAB8"/><text x="127" y="159" fill="#22303C">/health</text>
<rect x="168" y="142" width="70" height="26" rx="4" fill="#F4F7F9" stroke="#9AAAB8"/><text x="203" y="159" fill="#22303C">/search</text>
<rect x="244" y="142" width="70" height="26" rx="4" fill="#F4F7F9" stroke="#9AAAB8"/><text x="279" y="159" fill="#22303C">/cart</text>
</g>
<text x="174" y="192" text-anchor="middle" font-size="11.5" fill="#D6455D">벡터DB 와 무관한 로그인·장바구니까지 타임아웃</text>
<text x="174" y="210" text-anchor="middle" font-size="11.5" fill="#D6455D">/health 실패 → 인스턴스 재시작 → 상황 악화</text>
<text x="356" y="44" font-size="11" fill="#5E6B78">워커 8개</text>
<g font-size="10" text-anchor="middle">
<rect x="356" y="50" width="36" height="40" rx="4" fill="#FBF7EE" stroke="#B7791F"/><rect x="396" y="50" width="36" height="40" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="436" y="50" width="36" height="40" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="476" y="50" width="36" height="40" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="516" y="50" width="36" height="40" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="556" y="50" width="36" height="40" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="596" y="50" width="36" height="40" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="636" y="50" width="36" height="40" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="374" y="74" fill="#8A4B12">폴백</text><text x="414" y="74" fill="#166B3A">login</text><text x="454" y="74" fill="#166B3A">cart</text><text x="494" y="74" fill="#166B3A">health</text><text x="534" y="74" fill="#166B3A">빈칸</text><text x="574" y="74" fill="#166B3A">빈칸</text><text x="614" y="74" fill="#166B3A">빈칸</text><text x="654" y="74" fill="#166B3A">빈칸</text>
</g>
<text x="514" y="108" text-anchor="middle" font-size="11" fill="#166B3A">검색 요청은 300ms 안에 포기하거나, 브레이커가 열려 즉시 폴백</text>
<g font-size="11.5" text-anchor="middle">
<rect x="376" y="132" width="276" height="56" rx="8" fill="#FFF" stroke="#E1E7EC"/>
<text x="514" y="154" fill="#22303C">검색 → 인기 상품 캐시로 폴백 (품질 저하)</text>
<text x="514" y="174" fill="#22303C">나머지 기능은 정상</text>
</g>
<text x="514" y="210" text-anchor="middle" font-size="11.5" fill="#166B3A">장애가 "검색 품질 저하" 하나로 격리된다</text>
</svg>
<figcaption>워커(스레드·커넥션)는 모든 기능이 공유하는 자원이다. 느린 의존성 하나가 그 자원을 다 쥐고 있으면, 그 의존성과 상관없는 기능부터 먼저 죽는다.</figcaption>
</figure>

- 모든 외부 호출에 **타임아웃**을 건다 (기본값을 믿지 않는다 — `requests` 는 기본 타임아웃이 **없다**)
- 실패가 임계치를 넘으면 **서킷 브레이커**로 차단
- 큐 대기가 길면 **즉시 503** (백프레셔)

### 서킷 브레이커 — 세 가지 상태

타임아웃만으로는 부족하다. 의존성이 완전히 죽었는데도 모든 요청이 300ms 씩 기다렸다 실패하면, 처리량이 그만큼 깎이고 죽은 의존성에 계속 부하를 준다. 서킷 브레이커는 **"지금 저쪽은 죽어 있다"를 기억해서 아예 호출하지 않는** 장치다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ic3" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<g text-anchor="middle">
<rect x="30" y="70" width="150" height="64" rx="32" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="105" y="98" font-size="14" font-weight="700" fill="#166B3A">CLOSED</text><text x="105" y="118" font-size="11" fill="#166B3A">정상 — 전부 호출</text>
<rect x="500" y="70" width="150" height="64" rx="32" fill="#FDF1F3" stroke="#D6455D" stroke-width="2"/><text x="575" y="98" font-size="14" font-weight="700" fill="#D6455D">OPEN</text><text x="575" y="118" font-size="11" fill="#D6455D">호출 안 함 — 즉시 폴백</text>
<rect x="265" y="140" width="150" height="56" rx="28" fill="#FBF7EE" stroke="#B7791F" stroke-width="2"/><text x="340" y="164" font-size="14" font-weight="700" fill="#8A4B12">HALF-OPEN</text><text x="340" y="182" font-size="11" fill="#8A4B12">시험 요청 하나만 통과</text>
</g>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#ic3)">
<path d="M150,72 Q340,10 530,72"/>
<path d="M575,134 Q560,175 418,170"/>
<path d="M265,160 Q120,170 105,136"/>
<path d="M415,150 Q480,140 520,130"/>
</g>
<g font-size="11.5" text-anchor="middle">
<text x="340" y="32" fill="#D6455D">연속 실패 5회 (또는 실패율 &gt; 50%)</text>
<text x="560" y="196" fill="#5E6B78">30초 경과</text>
<text x="160" y="186" fill="#166B3A">시험 성공 → 닫힘</text>
<text x="468" y="122" fill="#D6455D">시험 실패</text>
</g>
</svg>
<figcaption>OPEN 상태에서는 호출 자체를 하지 않으므로 응답이 즉시 나가고, 죽은 의존성도 회복할 시간을 번다. 일정 시간 뒤 HALF-OPEN 에서 요청 하나로 살아났는지 확인한다.</figcaption>
</figure>

```python
import time

class CircuitOpen(Exception):
    pass

class CircuitBreaker:
    def __init__(self, fail_threshold=5, reset_after=30.0):
        self.fail_threshold, self.reset_after = fail_threshold, reset_after
        self.fails, self.opened_at = 0, None

    def call(self, fn, *args, **kwargs):
        if self.opened_at is not None:
            if time.monotonic() - self.opened_at < self.reset_after:
                raise CircuitOpen()                    # OPEN: 호출하지 않는다
            # 시간이 지났으면 HALF-OPEN: 이번 호출을 시험으로 통과시킨다
        try:
            out = fn(*args, **kwargs)
        except Exception:
            self.fails += 1
            if self.opened_at is not None or self.fails >= self.fail_threshold:
                self.opened_at = time.monotonic()      # 열거나, 시험 실패로 다시 연다
            raise
        self.fails, self.opened_at = 0, None           # 성공 → CLOSED
        return out

breaker = CircuitBreaker()

def search(query):
    try:
        return breaker.call(vector_db.search, query, timeout=0.3)
    except (CircuitOpen, TimeoutError):
        metrics.increment("search.fallback")           # 폴백도 반드시 센다
        return popular_items_cache()
```

> 이 코드는 원리를 보여 주는 최소 구현이다(동시 요청에서 HALF-OPEN 시험이 여러 개 통과할 수 있다). 실무에서는 `pybreaker` 같은 라이브러리나 서비스 메시(Envoy, Istio)의 설정을 쓴다. 핵심은 **폴백 횟수를 지표로 남기는 것** — 폴백이 조용히 돌면 "검색 품질이 일주일째 인기 상품 목록"인 상태를 아무도 모른다.

### ⑤ 배치 잡의 조용한 중단

인덱싱·재학습 잡이 멈췄는데 서비스는 계속 돈다. **"마지막 성공 시각"에 경보**를 걸어야 잡힌다.

## 7. 포스트모템 — 사람이 아니라 시스템을 고친다

```markdown
## 2026-01-14 추천 API 오류율 12% (43분)

**영향**: 14:35~15:18, 전체 요청의 12% 실패, 약 8,400건

**타임라인**
- 14:32  모델 v4 배포
- 14:35  에러율 알림 발동
- 14:41  담당자 확인 시작
- 14:52  v3 롤백 시작
- 15:18  정상화

**원인**
v4 는 새 특징 `user_tenure_days` 를 사용하는데, 이 특징을 만드는
배치 잡이 아직 배포되지 않아 서빙 시점에 항상 결측이었다.
결측 처리 코드가 없어 KeyError 가 발생했다.

**왜 사전에 못 잡았나**
- 스테이징은 학습용 피처스토어를 바라보고 있어 특징이 존재했다
- 통합 테스트에 "특징 결측" 케이스가 없었다

**조치**
1. [완료] 서빙 코드에 특징 스키마 검증 추가 — 없으면 기동 실패
2. [완료] 결측 특징 테스트 케이스 추가
3. [진행] 스테이징이 프로덕션 피처스토어를 보도록 변경
4. [진행] 모델 배포 시 필요 특징 목록을 체크하는 배포 게이트

**잘된 점**
- 알림이 3분 만에 울렸다
- 롤백이 환경변수 변경으로 끝나 26분 만에 복구
```

**원칙**

| 해야 할 것 | 하지 말아야 할 것 |
|---|---|
| 시스템의 결함을 찾는다 | 누가 배포했는지 따진다 |
| **왜 사전에 못 잡았나**를 묻는다 | "다음엔 조심하자"로 끝낸다 |
| 조치에 담당자와 기한을 붙인다 | 조치 없이 문서만 남긴다 |
| 잘된 점도 기록한다 | 실패만 본다 |

### "왜"를 다섯 번 — 근본 원인까지 내려가기

첫 번째 "왜"의 답은 대개 **직접 원인**이고, 거기서 멈추면 같은 종류의 사고가 모양만 바꿔 다시 온다. 위 사례를 내려가 보자.

```
왜 에러가 났나?            → 서빙 시점에 user_tenure_days 특징이 없어 KeyError
왜 특징이 없었나?          → 그 특징을 만드는 배치 잡이 아직 배포되지 않았다
왜 모델이 먼저 배포됐나?    → 모델 배포와 특징 배포가 별개 파이프라인이고,
                             "모델 v4 는 특징 X 가 필요하다"는 의존성이 어디에도 표현돼 있지 않다
왜 스테이징에서 못 잡았나?  → 스테이징이 학습용 피처스토어를 보고 있어 특징이 존재했다
왜 스테이징이 달랐나?      → 스테이징 구성이 프로덕션과 같은지 검증하는 절차가 없다
```

**각 층의 답이 서로 다른 조치를 낳는다.** 1층만 보면 "결측 처리 추가"로 끝나지만, 3층에서 "모델 메타데이터에 필요 특징 목록 + 배포 게이트"가, 5층에서 "스테이징-프로덕션 구성 일치 검사"가 나온다. 아래층의 조치일수록 **같은 종류의 다른 사고**까지 막는다.

> **"다음부터 주의하겠습니다"는 조치가 아니다.** 사람의 주의력에 의존하는 방어는 반드시 다시 뚫린다. 같은 실수를 **구조적으로 불가능하게** 만드는 것이 조치다 — 위 사례에서는 "특징 스키마 검증 후 없으면 기동 실패"가 그것이다.

## 8. 장애를 줄이는 사전 장치

| 장치 | 효과 |
|---|---|
| **점진적 배포** (카나리 5% → 50% → 100%) | 영향 범위 축소 |
| **섀도 배포** (새 모델을 병렬 실행, 결과는 버림) | 위험 없이 실검증 |
| 기능 플래그 | 재배포 없이 끄기 |
| 스모크 테스트 (배포 직후 자동) | 즉시 이상 감지 |
| 헬스체크에 **모델 로드 여부 포함** | 죽은 인스턴스로 트래픽 안 감 |
| 배포 게이트 (필요 특징·설정 검증) | 사고 자체를 차단 |

```python
@app.get("/health")
def health():
    if not model_loaded():
        raise HTTPException(503, "model not loaded")   # 로드 실패 시 트래픽 제외
    return {"status": "ok", "model_version": MODEL_VERSION}
```

> **헬스체크가 항상 200을 반환하면 헬스체크가 아니다.** 프로세스가 살아 있는 것과 서비스가 가능한 것은 다르다. 모델이 로드됐는지, 의존 서비스에 닿는지까지 확인해야 로드밸런서가 죽은 인스턴스를 빼 준다.

## 정리

- **복구 → 진단** 순서. 롤백은 원인을 몰라도 한다
- "무엇이 바뀌었나"가 가장 빠른 단서 — **변경 이력을 한 타임라인에**
- 모델 버전은 **설정으로**. 하드코딩하면 롤백에 재배포가 필요하다
- AI 서비스는 **에러 없이 조용히 망가진다** — 품질 지표를 따로 본다
- 로그에 `model_version`·`confidence`·`request_id` 를 남긴다
- 모르는 카테고리는 **조용히 넘기지 말고 카운트**한다
- 심각도·공지 주기는 **평시에** 정한다. 지휘와 조사는 다른 사람이
- 외부 호출엔 **타임아웃 + 서킷 브레이커 + 폴백 카운트** — 느린 의존성 하나가 전체를 죽인다
- 포스트모템은 **"왜"를 다섯 번** — 아래층 조치일수록 더 많은 사고를 막는다
- 포스트모템은 사람이 아니라 **시스템**을 고친다. "주의하겠습니다"는 조치가 아니다
