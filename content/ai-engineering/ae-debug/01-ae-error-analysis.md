---
id: ae-error-analysis
title: "오류 분석 — 다음에 무엇을 할지 데이터가 알려준다"
level: core
minutes: 38
tags: ["오류분석", "슬라이스", "혼동행렬"]
prereq: [ae-metrics]
summary: "틀린 것 100개를 직접 보는 두 시간이 튜닝 이틀보다 낫다"
---

> "정확도가 78%인데 어떻게 올리죠?" 이 질문에는 답할 수 없다. 답할 수 있는 질문은 **"틀린 22%는 어떤 것들인가?"** 다. 오류 분석은 추측을 데이터로 바꾸는 작업이고, AI 개발자의 핵심 기술 중 하나다.

## 1. 절차

```
1. 틀린 예측을 전부 모은다
2. 무작위로 100개를 뽑는다 (많이 틀린 것만 보면 편향된다)
3. 하나씩 보며 원인을 태깅한다
4. 태그별로 세어 정렬한다
5. 가장 큰 덩어리부터 처리한다
```

**4번의 표가 이 작업의 산출물이다.**

| 원인 태그 | 건수 | 비중 | 예상 조치 | 난이도 |
|---|---|---|---|---|
| 라벨 오류 | 31 | 31% | 재라벨링 | 낮음 |
| 이미지 흐림 | 24 | 24% | 품질 필터 or 증강 | 중간 |
| 클래스 B/C 혼동 | 22 | 22% | 라벨 정의 명확화 | 중간 |
| 소수 클래스 데이터 부족 | 15 | 15% | 데이터 수집 | 높음 |
| 진짜 어려움 | 8 | 8% | — | — |

> 이 표가 나오면 **"모델을 바꾼다"가 답이 아니라는 것이 즉시 보인다.** 오류의 31%가 라벨 오류인데 아키텍처를 바꾸는 것은 시간 낭비다. 실무에서 이 표를 만들지 않고 튜닝만 하는 것이 가장 흔한 비효율이다.

**무작위 표본을 쓰는 이유**: 확신 높은 오류만 보면 라벨 오류가 과대 대표되고, 확신 낮은 오류만 보면 "어려운 케이스"가 과대 대표된다. 전체 오류 분포를 알려면 무작위여야 한다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ea1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<g font-size="12" text-anchor="middle">
<rect x="20" y="24" width="200" height="32" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="120" y="45" fill="#22303C">틀린 예측 전체 2,140건</text>
<rect x="35" y="76" width="170" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="120" y="97" fill="#3D4A8C">무작위 100건 추출</text>
<rect x="50" y="128" width="140" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="120" y="149" fill="#3D4A8C">원인 태깅</text>
<rect x="65" y="180" width="110" height="32" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="120" y="201" fill="#166B3A">집계 · 정렬</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" marker-end="url(#ea1)"><line x1="120" y1="56" x2="120" y2="74"/><line x1="120" y1="108" x2="120" y2="126"/><line x1="120" y1="160" x2="120" y2="178"/><line x1="180" y1="196" x2="276" y2="196"/></g>
<line x1="290" y1="190" x2="670" y2="190" stroke="#9AAAB8"/>
<g><rect x="300" y="66" width="56" height="124" fill="#1F8A4C"/><rect x="374" y="94" width="56" height="96" fill="#B7791F"/><rect x="448" y="102" width="56" height="88" fill="#1F8A4C"/><rect x="522" y="130" width="56" height="60" fill="#1F8A4C"/><rect x="596" y="158" width="56" height="32" fill="#9AAAB8"/></g>
<g font-size="12" font-weight="700" text-anchor="middle" fill="#22303C"><text x="328" y="60">31</text><text x="402" y="88">24</text><text x="476" y="96">22</text><text x="550" y="124">15</text><text x="624" y="152">8</text></g>
<polyline points="328,143 402,107 476,74 550,52 624,40" fill="none" stroke="#D6455D" stroke-width="2"/>
<g fill="#D6455D"><circle cx="328" cy="143" r="3.5"/><circle cx="402" cy="107" r="3.5"/><circle cx="476" cy="74" r="3.5"/><circle cx="550" cy="52" r="3.5"/><circle cx="624" cy="40" r="3.5"/></g>
<g font-size="10.5" fill="#D6455D" text-anchor="middle"><text x="476" y="66">누적 77%</text><text x="624" y="32">100%</text></g>
<g font-size="11" text-anchor="middle" fill="#22303C"><text x="328" y="206">라벨 오류</text><text x="402" y="206">이미지 흐림</text><text x="476" y="206">B/C 혼동</text><text x="550" y="206">데이터 부족</text><text x="624" y="206">진짜 어려움</text></g>
<rect x="300" y="218" width="10" height="10" fill="#1F8A4C"/><text x="314" y="227" font-size="10.5" fill="#5E6B78">데이터·라벨 문제</text>
<rect x="420" y="218" width="10" height="10" fill="#B7791F"/><text x="434" y="227" font-size="10.5" fill="#5E6B78">입력 품질</text>
<rect x="510" y="218" width="10" height="10" fill="#9AAAB8"/><text x="524" y="227" font-size="10.5" fill="#5E6B78">모델이 풀어야 할 몫</text>
</svg>
<figcaption>왼쪽 절차의 산출물이 오른쪽 파레토 차트다. 막대는 원인별 건수, 빨간 선은 누적 비율이다. 상위 세 원인이 오류의 77% 를 차지하고, 셋 다 모델 구조와 무관하다.</figcaption>
</figure>

### 태깅을 잘하는 법

태깅은 생각보다 판단이 많이 드는 작업이다. 몇 가지 규칙을 정해 두면 결과가 훨씬 쓸모 있어진다.

| 규칙 | 이유 |
|---|---|
| **처음 20개를 보며 태그 목록을 만든다** | 미리 정한 태그는 실제 원인과 어긋난다 |
| 한 샘플에 **여러 태그**를 허용한다 | "흐림 + 소수 클래스"처럼 원인이 겹친다. 비중 합이 100% 를 넘어도 된다 |
| "기타"가 10% 를 넘으면 쪼갠다 | 기타가 크면 아직 원인을 모르는 것이다 |
| 태그는 **조치로 이어지게** 짓는다 | "이상함"이 아니라 "배경이 주 피사체" — 조치(크롭)가 보인다 |
| 애매하면 두 사람이 20개를 따로 태깅해 비교한다 | 태그 정의 자체가 모호한지 확인 |

```
idx   true  pred  conf   tags                     memo
1043  C     B     0.81   bc_boundary              잎 끝만 갈색 — 가이드상 C 인데 B 처럼 보임
2210  A     C     0.97   label_error              명백히 A. 라벨러 실수
0387  B     C     0.55   blur, small_object       대상이 화면의 5% 이하
```

> **memo 열을 꼭 남긴다.** 숫자 표는 "무엇을 할지"를 정해 주지만, 실제로 고칠 때 필요한 것은 memo 에 적힌 구체적인 모습이다. 라벨 가이드를 고칠 때 이 memo 들이 그대로 예시가 된다.

## 2. 혼동행렬 읽는 법

```
        예측→   A     B     C
실제 A        412    18     5
     B         22   380    61      ← B 를 C 로 61건
     C          8   103   295      ← C 를 B 로 103건
```

**대각선이 아니라 비대칭을 본다.** C→B 가 103건, B→C 가 61건이면 단순 혼동이 아니라 **C 가 B 로 끌려가는 편향**이 있다는 뜻이다. 원인은 보통 셋 중 하나다.

| 원인 | 확인법 |
|---|---|
| 클래스 불균형 (B 가 많음) | 학습 데이터 클래스 분포 |
| 라벨 정의 모호 | 두 클래스 경계 사례를 눈으로 |
| 특징이 구분을 못 함 | 두 클래스만으로 이진 분류해 본다 |

```python
def confusion(y_true, y_pred, labels):
    idx = {l: i for i, l in enumerate(labels)}
    m = [[0] * len(labels) for _ in labels]
    for t, p in zip(y_true, y_pred):
        m[idx[t]][idx[p]] += 1
    return m

def top_confusions(m, labels, k=5):
    """대각선을 제외하고 가장 큰 혼동 쌍 k개를 반환한다."""
    pairs = [
        (m[i][j], labels[i], labels[j])
        for i in range(len(labels)) for j in range(len(labels)) if i != j
    ]
    pairs.sort(reverse=True)
    return pairs[:k]
```

> **다중 분류에서 클래스가 20개를 넘으면 혼동행렬을 눈으로 보기 어렵다.** `top_confusions` 처럼 상위 혼동 쌍만 뽑는 함수를 하나 만들어 두면 매번 쓴다.

## 3. 슬라이스 평가 — 평균은 문제를 숨긴다

전체 정확도 88%가 이렇게 구성되어 있을 수 있다.

| 슬라이스 | n | 정확도 |
|---|---|---|
| 기존 사용자 | 8,400 | 0.91 |
| **신규 사용자** | 900 | **0.62** |
| 모바일 | 6,200 | 0.89 |
| 데스크톱 | 3,100 | 0.86 |
| **야간 시간대** | 700 | **0.71** |

**신규 사용자 0.62 는 심각한 문제인데 전체 평균에 묻혀 보이지 않는다.** 그리고 신규 사용자야말로 서비스 성장의 핵심이다.

<figure>
<svg width="680" viewBox="0 0 680 252" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g font-size="12" text-anchor="end" fill="#22303C">
<text x="190" y="44">기존 사용자 <tspan fill="#5E6B78" font-size="10.5">n=8,400</tspan></text>
<text x="190" y="76">모바일 <tspan fill="#5E6B78" font-size="10.5">n=6,200</tspan></text>
<text x="190" y="108">데스크톱 <tspan fill="#5E6B78" font-size="10.5">n=3,100</tspan></text>
<text x="190" y="140">야간 시간대 <tspan fill="#5E6B78" font-size="10.5">n=700</tspan></text>
<text x="190" y="172">신규 사용자 <tspan fill="#5E6B78" font-size="10.5">n=900</tspan></text>
<text x="190" y="204" fill="#9AAAB8">새 지역 <tspan font-size="10.5">n=12</tspan></text>
</g>
<g><rect x="200" y="30" width="344" height="20" fill="#C9D3F0"/><rect x="200" y="62" width="328" height="20" fill="#C9D3F0"/><rect x="200" y="94" width="302" height="20" fill="#C9D3F0"/><rect x="200" y="126" width="176" height="20" fill="#D6455D"/><rect x="200" y="158" width="101" height="20" fill="#D6455D"/><rect x="200" y="190" width="420" height="20" fill="none" stroke="#9AAAB8" stroke-dasharray="4 3"/></g>
<line x1="519" y1="20" x2="519" y2="186" stroke="#22303C" stroke-width="1.5" stroke-dasharray="5 3"/>
<g font-size="11.5" font-weight="700" stroke="#FBFCFD" stroke-width="4" paint-order="stroke"><text x="550" y="45" fill="#3D4A8C">0.91</text><text x="534" y="77" fill="#3D4A8C">0.89</text><text x="508" y="109" fill="#3D4A8C">0.86</text><text x="382" y="141" fill="#D6455D">0.71</text><text x="307" y="173" fill="#D6455D">0.62</text></g>
<text x="410" y="205" text-anchor="middle" font-size="11.5" fill="#5E6B78">0.42 — 표본 12개, 판단 유보 (min_n 미만)</text>
<text x="519" y="14" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">전체 0.88</text>
<line x1="200" y1="222" x2="620" y2="222" stroke="#9AAAB8"/>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="200" y="238">0.5</text><text x="368" y="238">0.7</text><text x="536" y="238">0.9</text><text x="620" y="238">1.0</text></g>
</svg>
<figcaption>평균선(점선) 하나만 보면 모든 것이 괜찮아 보인다. 슬라이스로 쪼개면 신규 사용자와 야간 시간대가 평균보다 크게 낮다. 표본이 너무 작은 슬라이스는 막대를 그리지 않고 "판단 유보"로 둔다.</figcaption>
</figure>

```python
def slice_metrics(records, slice_key, min_n=30):
    """records: [{"group":..., "correct": 0/1}, ...]
    표본이 min_n 미만인 슬라이스는 신뢰할 수 없으므로 제외한다."""
    from collections import defaultdict
    agg = defaultdict(lambda: [0, 0])          # [맞은 수, 전체]
    for r in records:
        a = agg[r[slice_key]]
        a[0] += r["correct"]
        a[1] += 1
    out = {g: round(c / n, 4) for g, (c, n) in agg.items() if n >= min_n}
    return dict(sorted(out.items(), key=lambda kv: kv[1]))   # 나쁜 순
```

**정해 둬야 할 슬라이스 축**

| 축 | 예 |
|---|---|
| 사용자 속성 | 신규/기존, 지역, 연령대 |
| 입력 속성 | 길이, 품질, 언어 |
| 시간 | 요일, 시간대, 최근 vs 과거 |
| **공정성** | 성별, 연령 등 보호 속성 |
| 클래스 | 클래스별 성능 |

> **`min_n` 을 두지 않으면 표본 5개짜리 슬라이스가 0% 로 나와 경보를 울린다.** 슬라이스가 작을수록 분산이 크다. 최소 표본 수를 정하고, 그 미만은 "판단 유보"로 따로 표시한다.

**공정성 슬라이스는 법적 요구가 없어도 본다.** 특정 집단에서만 성능이 크게 낮으면 배포 후 사회적 문제가 된다. 배포 전에 아는 편이 훨씬 싸다.

### 전체 지표가 떨어졌는데 모델은 나아졌다 — 구성 효과

슬라이스를 봐야 하는 이유가 하나 더 있다. **슬라이스 구성비가 바뀌면, 모든 슬라이스가 좋아져도 전체 지표가 떨어질 수 있다.**

| | 지난달 정확도 | 지난달 비중 | 이번 달 정확도 | 이번 달 비중 |
|---|---|---|---|---|
| 기존 사용자 | 0.90 | 90% | **0.92** ↑ | 60% |
| 신규 사용자 | 0.60 | 10% | **0.65** ↑ | 40% |
| **전체** | **0.87** | | **0.81** ↓ | |

두 슬라이스 모두 정확도가 올랐는데 전체는 0.87 → 0.81 로 떨어졌다. 마케팅 캠페인으로 **어려운 슬라이스(신규 사용자)의 비중이 10% → 40% 로 늘었기** 때문이다. 이것을 모르고 "모델 성능이 6%p 떨어졌다, 재학습하자"로 가면 엉뚱한 일을 하게 된다. 통계에서는 심슨의 역설이라고 부르는 현상이다.

> 월간 보고에서 전체 지표가 움직이면, **"슬라이스별 성능 변화"와 "슬라이스 구성 변화"를 분리**해서 보고한다. 전자는 모델의 문제, 후자는 트래픽의 문제다. 대응이 완전히 다르다.

## 4. 모델이 무엇을 보고 있는가

성능 숫자만으로는 **왜 맞혔는지** 알 수 없다. 엉뚱한 근거로 맞히는 모델은 배포 후 무너진다.

**유명한 실패 사례들**

- 늑대 vs 허스키 분류기가 **배경의 눈(snow)** 을 보고 있었다
- 폐렴 진단 모델이 **병원 촬영 장비의 워터마크**를 학습했다
- 이력서 필터가 **특정 대학 이름**에 반응했다

```python
# 가장 싼 진단: 특징 하나를 무작위로 섞어 성능 하락을 본다 (permutation importance)
def permutation_drop(model_predict, X, y, col, metric, seed=0):
    import random
    rng = random.Random(seed)
    base = metric(y, model_predict(X))
    shuffled = [dict(r) for r in X]
    vals = [r[col] for r in shuffled]
    rng.shuffle(vals)
    for r, v in zip(shuffled, vals):
        r[col] = v
    return round(base - metric(y, model_predict(shuffled)), 4)
```

**하락폭이 큰 특징이 모델이 실제로 의존하는 것**이다. 여기에 "예측 시점에 알 수 없는 값"이나 "있으면 안 되는 값"이 올라오면 누수다.

이미지·텍스트라면 Grad-CAM, 어텐션 시각화, SHAP 같은 도구를 쓰지만, **먼저 할 일은 오분류 샘플을 직접 보는 것**이다. 도구는 그다음이다.

## 5. 최소 재현 — 결함을 코드로 고정한다

버그를 발견했을 때 가장 먼저 할 일은 고치는 것이 아니라 **재현을 코드로 만드는 것**이다.

```python
# tests/test_regression.py
def test_empty_text_does_not_crash():
    """2026-01-14 장애: 빈 문자열 입력에서 IndexError."""
    assert predict("") == {"label": "unknown", "score": 0.0}

def test_emoji_only_input():
    """토크나이저가 빈 시퀀스를 만들어 모델이 터졌다."""
    assert predict("🙂🙂") is not None
```

**재현 테스트가 있으면 세 가지가 따라온다.** ① 고쳤는지 확인할 수 있고 ② 다시 깨지면 CI 가 잡고 ③ 다음 사람이 그 케이스의 존재를 안다.

### 최소화 절차

```
1. 실패하는 전체 입력을 확보한다
2. 절반을 지우고 여전히 실패하는지 본다
3. 실패하면 그 절반으로 계속, 성공하면 반대쪽으로
4. 더 못 줄일 때까지 반복 (이분 탐색)
```

큰 배치에서만 재현되는 문제라면 **어느 샘플이 원인인지** 이분 탐색으로 찾는다. 10만 건에서 17번 만에 한 건을 특정할 수 있다.

<figure>
<svg width="680" viewBox="0 0 680 206" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g font-size="11.5" fill="#22303C"><text x="10" y="44">1회</text><text x="10" y="78">2회</text><text x="10" y="112">3회</text><text x="10" y="146">4회</text></g>
<g stroke="#FFF" stroke-width="2">
<rect x="60" y="28" width="576" height="24" fill="#F6C9D1"/>
<rect x="60" y="62" width="288" height="24" fill="#DCE5DE"/><rect x="348" y="62" width="288" height="24" fill="#F6C9D1"/>
<rect x="60" y="96" width="288" height="24" fill="#F4F7F9"/><rect x="348" y="96" width="144" height="24" fill="#DCE5DE"/><rect x="492" y="96" width="144" height="24" fill="#F6C9D1"/>
<rect x="60" y="130" width="432" height="24" fill="#F4F7F9"/><rect x="492" y="130" width="72" height="24" fill="#F6C9D1"/><rect x="564" y="130" width="72" height="24" fill="#DCE5DE"/>
<rect x="60" y="164" width="432" height="24" fill="#F4F7F9"/><rect x="492" y="164" width="36" height="24" fill="#DCE5DE"/><rect x="528" y="164" width="36" height="24" fill="#D6455D"/><rect x="564" y="164" width="72" height="24" fill="#F4F7F9"/>
</g>
<g font-size="11.5" text-anchor="middle">
<text x="348" y="45" fill="#D6455D">16개 전체 — 실패 ✗</text>
<text x="204" y="79" fill="#166B3A">앞 절반 통과</text><text x="492" y="79" fill="#D6455D">뒤 절반 실패 → 여기로</text>
<text x="420" y="113" fill="#166B3A">통과</text><text x="564" y="113" fill="#D6455D">실패</text>
<text x="528" y="147" fill="#D6455D">실패</text><text x="600" y="147" fill="#166B3A">통과</text>
<text x="510" y="181" fill="#166B3A">○</text><text x="546" y="181" fill="#FFF" font-weight="700">#13</text>
</g>
<text x="10" y="180" font-size="11.5" fill="#22303C">5회</text>
<text x="276" y="181" text-anchor="middle" font-size="11.5" fill="#5E6B78">회색 = 이미 배제된 구간</text>
<text x="346" y="202" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">원인 샘플 1개 확정 — 시도 횟수는 log₂N (16개 → 4~5회, 10만 개 → 17회)</text>
</svg>
<figcaption>매 단계 "실패하는 절반"만 남긴다. 범위가 매번 절반이 되므로 데이터가 1,000배 커져도 시도는 10번 정도만 늘어난다.</figcaption>
</figure>

```python
def find_culprit(items, fails):
    """fails(list) -> bool. 실패를 일으키는 원소 하나를 찾는다.
    전제: 원인은 원소 하나이고, 그 원소가 포함되면 항상 실패한다."""
    assert fails(items), "전체가 실패하지 않으면 시작할 수 없다"
    lo, hi = 0, len(items)
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if fails(items[lo:mid]):
            hi = mid          # 앞 절반에 있다
        else:
            lo = mid          # 뒤 절반에 있다
    return items[lo]
```

> **전제가 깨지는 경우를 알아 둔다.** "A 와 B 가 같은 배치에 있을 때만 실패"(패딩 길이가 둘 다에 걸릴 때 등)라면 어느 절반도 단독으로는 실패하지 않아 탐색이 엉뚱한 곳으로 간다. 이럴 땐 양쪽 절반이 모두 통과하는 순간을 감지하고, 원소를 하나씩 빼 보며 줄이는 방식(delta debugging)으로 바꾼다.

## 6. 오류 분석에서 조치로

발견한 원인마다 **비용과 기대 효과**를 붙여 순서를 정한다.

| 원인 (비중) | 조치 | 비용 | 기대 개선 | 우선순위 |
|---|---|---|---|---|
| 라벨 오류 31% | 상위 500개 재라벨링 | 2일 | **+3~5%p** | **1** |
| B/C 혼동 22% | 라벨 가이드 개정 + 재라벨 | 1주 | +2~3%p | 2 |
| 흐린 이미지 24% | 입력 품질 검사 + 재촬영 안내 | 3일 | +1~2%p | 3 |
| 데이터 부족 15% | 수집 (외부 의존) | 4주 | +2%p | 4 |
| 어려움 8% | — | — | — | — |

<figure>
<svg width="680" viewBox="0 0 680 258" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="80" y="20" width="280" height="100" fill="#E7F5EC"/><rect x="360" y="20" width="280" height="100" fill="#E4E8F8"/><rect x="80" y="120" width="280" height="100" fill="#FBF7EE"/><rect x="360" y="120" width="280" height="100" fill="#F4F7F9"/>
<g font-size="11.5" font-weight="700"><text x="90" y="38" fill="#166B3A">먼저 한다</text><text x="630" y="38" text-anchor="end" fill="#3D4A8C">계획해서 한다</text><text x="90" y="212" fill="#8A4B12">틈날 때</text><text x="630" y="212" text-anchor="end" fill="#5E6B78">하지 않는다</text></g>
<line x1="80" y1="220" x2="640" y2="220" stroke="#5E6B78"/><line x1="80" y1="20" x2="80" y2="220" stroke="#5E6B78"/>
<text x="360" y="240" text-anchor="middle" font-size="11.5" fill="#5E6B78">비용 (시간·외부 의존) →</text>
<text x="40" y="120" text-anchor="middle" font-size="11.5" fill="#5E6B78" transform="rotate(-90 40 120)">기대 개선 →</text>
<g font-size="11.5">
<circle cx="140" cy="50" r="7" fill="#1F8A4C"/><text x="152" y="54" fill="#166B3A">재라벨링 (2일, +3~5%p)</text>
<circle cx="300" cy="96" r="7" fill="#1F8A4C"/><text x="200" y="84" fill="#166B3A">라벨 가이드 개정 (1주)</text>
<circle cx="200" cy="140" r="7" fill="#B7791F"/><text x="212" y="144" fill="#8A4B12">입력 품질 검사 (3일)</text>
<circle cx="560" cy="106" r="7" fill="#3D4A8C"/><text x="548" y="96" text-anchor="end" fill="#3D4A8C">데이터 수집 (4주, 외부)</text>
<circle cx="520" cy="190" r="7" fill="none" stroke="#9AAAB8" stroke-width="2" stroke-dasharray="3 2"/><text x="508" y="180" text-anchor="end" fill="#5E6B78">아키텍처 교체 (3주, +0~1%p)</text>
</g>
</svg>
<figcaption>오류 분석 표의 각 조치를 비용과 기대 효과로 배치한 것. 점선 원은 오류 분석 없이 직관으로 고르기 쉬운 선택지인데, "진짜 어려움" 비중이 8% 뿐이라 기대 효과가 작다.</figcaption>
</figure>

> **"모델 아키텍처 변경"이 이 표에 없다는 점을 보라.** 실제 오류 분석을 하면 대부분의 개선 여지가 데이터와 문제 정의 쪽에 있다. 모델을 바꿔야 하는 경우는 "진짜 어려움" 비중이 클 때인데, 실무에서 그 비중이 절반을 넘는 경우는 드물다.

## 7. 오류 분석을 습관으로

```python
# 매 실험마다 자동으로 남긴다
def dump_errors(y_true, y_pred, meta, out_path, n=100, seed=0):
    import random, json
    errs = [
        {"idx": i, "true": t, "pred": p, **m}
        for i, (t, p, m) in enumerate(zip(y_true, y_pred, meta)) if t != p
    ]
    random.Random(seed).shuffle(errs)
    with open(out_path, "w", encoding="utf-8") as f:
        for e in errs[:n]:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
    return {"total_errors": len(errs), "sampled": min(n, len(errs))}
```

평가 스크립트가 **오류 샘플 파일을 항상 뱉게** 만들어 두면, 성능이 떨어졌을 때 바로 열어볼 수 있다. 이 파일 하나가 "왜 나빠졌지?"의 답을 대부분 갖고 있다.

## 8. 체크리스트

```
[ ] 오류를 무작위 100개 뽑아 직접 봤다
[ ] 원인 태그별 건수 표를 만들었다
[ ] 혼동행렬에서 비대칭 쌍을 확인했다
[ ] 슬라이스별 성능을 봤다 (신규/기존, 시간, 공정성 축)
[ ] min_n 미만 슬라이스는 판단 유보로 표시했다
[ ] 모델이 의존하는 상위 특징을 확인했다
[ ] 발견한 결함마다 재현 테스트를 추가했다
[ ] 조치를 비용 대비 효과로 정렬했다
```

## 정리

- "정확도를 올리자"가 아니라 **"틀린 것이 무엇인가"** 를 묻는다
- 오류는 **무작위 100개**를 직접 보고 **태그별로 센다**
- 혼동행렬은 대각선이 아니라 **비대칭**을 본다
- 태그는 **처음 20개를 보고 만들고**, 조치로 이어지는 이름을 붙이고, memo 를 남긴다
- **평균은 문제를 숨긴다** — 슬라이스별로 쪼개고 `min_n` 을 둔다
- 전체 지표 변화는 **슬라이스 성능 변화와 구성 변화로 분리**해서 읽는다
- 큰 배치의 원인 샘플은 **이분 탐색**으로 log₂N 번 만에 찾는다
- 모델이 **무엇을 보고 맞히는지** 확인한다 (엉뚱한 근거는 배포 후 무너진다)
- 결함은 **재현 테스트로 고정**한 뒤에 고친다
- 조치는 **비용 대비 효과**로 정렬 — 대개 데이터 쪽이 1순위다
