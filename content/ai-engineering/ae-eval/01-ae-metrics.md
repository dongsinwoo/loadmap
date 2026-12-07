---
id: ae-metrics
title: "평가 설계 — 지표를 고르는 것이 문제를 정의하는 것이다"
level: core
minutes: 42
tags: ["지표", "분할설계", "임계값", "유의성"]
prereq: [ae-data-defects]
summary: "무엇을 재는지 정하면 무엇을 만들지가 정해진다"
---

> 평가 설계는 프로젝트에서 **가장 적게 논의되고 가장 크게 결과를 좌우하는** 부분이다. 잘못된 지표를 올리면 잘못된 모델이 만들어지고, 그 사실은 배포 후에야 드러난다.

## 1. 정확도가 답인 경우는 드물다

$$\text{Accuracy} = \frac{TP + TN}{TP + TN + FP + FN}$$

클래스가 99:1이면 **전부 다수 클래스로 찍어도 99%** 다. 그런데도 정확도가 기본값으로 보고되는 이유는 그냥 익숙하기 때문이다.

| 지표 | 정의 | 쓰는 상황 |
|---|---|---|
| 정밀도 | $\frac{TP}{TP+FP}$ | **오탐 비용이 큼** — 스팸 필터, 자동 차단 |
| 재현율 | $\frac{TP}{TP+FN}$ | **누락 비용이 큼** — 질병 검진, 사기 탐지 |
| F1 | 조화평균 | 둘 다 중요, 균형 |
| **PR-AUC** | PR 곡선 아래 면적 | **불균형 데이터** |
| ROC-AUC | ROC 곡선 아래 면적 | 균형 데이터, 순위 품질 |
| macro-F1 | 클래스별 F1 평균 | 클래스마다 동등하게 중요 |

> **불균형 데이터에서 ROC-AUC 는 낙관적으로 보인다.** 음성이 압도적으로 많으면 위양성률(FPR) 분모가 커서 오탐이 늘어도 곡선이 잘 안 움직인다. 양성이 1% 미만이라면 **PR-AUC 를 본다.**

### 같은 혼동행렬, 네 개의 다른 이야기

양성 1%(100건), 음성 9,900건인 평가셋에서 나온 결과 하나를 네 지표로 읽어 보자.

<figure>
<svg width="680" viewBox="0 0 680 214" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g font-size="12" fill="#5E6B78" text-anchor="middle"><text x="185" y="40">예측 양성</text><text x="295" y="40">예측 음성</text></g>
<g font-size="12" fill="#5E6B78" text-anchor="end"><text x="116" y="85">실제 양성</text><text x="116" y="149">실제 음성</text></g>
<rect x="130" y="50" width="110" height="60" fill="#E7F5EC" stroke="#FFF" stroke-width="2"/><rect x="240" y="50" width="110" height="60" fill="#FBF7EE" stroke="#FFF" stroke-width="2"/>
<rect x="130" y="110" width="110" height="60" fill="#FDF1F3" stroke="#FFF" stroke-width="2"/><rect x="240" y="110" width="110" height="60" fill="#F4F7F9" stroke="#FFF" stroke-width="2"/>
<g text-anchor="middle"><text x="185" y="78" font-size="11" fill="#166B3A">TP</text><text x="185" y="98" font-size="17" font-weight="700" fill="#166B3A">80</text>
<text x="295" y="78" font-size="11" fill="#8A4B12">FN</text><text x="295" y="98" font-size="17" font-weight="700" fill="#8A4B12">20</text>
<text x="185" y="138" font-size="11" fill="#D6455D">FP</text><text x="185" y="158" font-size="17" font-weight="700" fill="#D6455D">40</text>
<text x="295" y="138" font-size="11" fill="#5E6B78">TN</text><text x="295" y="158" font-size="17" font-weight="700" fill="#5E6B78">9,860</text></g>
<rect x="126" y="47" width="228" height="66" rx="4" fill="none" stroke="#3D4A8C" stroke-width="2" stroke-dasharray="6 3"/>
<rect x="127" y="45" width="116" height="129" rx="4" fill="none" stroke="#1F8A4C" stroke-width="2"/>
<text x="240" y="194" text-anchor="middle" font-size="11" fill="#5E6B78">점선 = 실제 양성 행 · 실선 = 예측 양성 열</text>
<g font-size="12.5">
<text x="384" y="44" fill="#3D4A8C" font-weight="700">재현율 = 80 / 100 = 0.80</text><text x="384" y="61" font-size="11" fill="#5E6B78">실제 양성 행 — 놓치지 않았나</text>
<text x="384" y="90" fill="#166B3A" font-weight="700">정밀도 = 80 / 120 = 0.67</text><text x="384" y="107" font-size="11" fill="#5E6B78">예측 양성 열 — 경보 3건 중 1건은 헛것</text>
<text x="384" y="136" fill="#5E6B78" font-weight="700">정확도 = 9,940 / 10,000 = 0.994</text><text x="384" y="153" font-size="11" fill="#5E6B78">TN 9,860 이 모든 것을 덮는다</text>
<text x="384" y="182" fill="#D6455D" font-weight="700">FPR = 40 / 9,900 = 0.004</text><text x="384" y="199" font-size="11" fill="#5E6B78">ROC 가로축 — 오탐 40건이 0.4%로 보인다</text>
</g>
</svg>
<figcaption>ROC 곡선의 가로축 FPR 은 분모가 음성 전체(9,900)라서 오탐 40건이 거의 0 으로 보인다. 정밀도는 분모가 "양성이라고 한 것"(120)이라 같은 40건이 33% 로 드러난다.</figcaption>
</figure>

**사기 탐지 담당자가 실제로 겪는 것은 정밀도다.** 경보 120건이 울리면 조사관이 120건을 열어 보고, 그중 40건은 헛걸음이다. ROC 곡선은 이 40건을 "0.4%"로 보여 주기 때문에 담당자가 느끼는 고통과 동떨어진다. 그래서 불균형 문제에서는 **PR 곡선**(가로축 재현율, 세로축 정밀도)이 실무 감각과 맞는다.

### 비용을 지표에 넣는다

가장 정직한 접근은 **실제 비용을 계산하는 것**이다.

```python
def expected_cost(tp, fp, fn, tn, c_fp=1.0, c_fn=20.0):
    """오탐 1건 = 1만원, 미탐 1건 = 20만원 같은 실제 비용."""
    return fp * c_fp + fn * c_fn
```

$c_{FN}/c_{FP}$ 비율을 요청자에게 물어보면 "정밀도냐 재현율이냐" 논쟁이 대개 끝난다. **답을 못 하면 그 사람도 아직 문제를 정의하지 못한 것**이고, 그것을 확인한 것만으로도 소득이다.

## 2. 임계값은 모델의 일부가 아니다

분류 모델의 출력은 확률이고, **0.5 는 아무 근거 없는 기본값**이다.

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mt2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#22303C"/></marker></defs>
<path d="M370,156 382,160 394,164 406,166 418,167 430,168 442,169 454,169 466,170 478,170 L484,170 L370,170 Z" fill="#D6455D" opacity=".35"/>
<path d="M196,170 208,170 220,170 232,169 244,169 256,168 268,167 280,166 292,164 304,161 316,158 328,153 340,148 352,141 364,133 370,129 L370,170 L196,170 Z" fill="#B7791F" opacity=".35"/>
<path d="M40,165 52,162 64,159 76,154 88,148 100,140 112,131 124,121 136,109 148,97 160,85 172,74 184,64 196,56 208,52 220,50 232,52 244,56 256,64 268,74 280,85 292,97 304,109 316,121 328,131 340,140 352,148 364,154 376,159 388,162 400,165 412,167 424,168 436,169 448,169 460,170 472,170 484,170" fill="none" stroke="#5E6B78" stroke-width="2"/>
<path d="M196,170 208,170 220,170 232,169 244,169 256,168 268,167 280,166 292,164 304,161 316,158 328,153 340,148 352,141 364,133 376,124 388,115 400,106 412,98 424,91 436,85 448,81 460,80 472,81 484,85 496,91 508,98 520,106 532,115 544,124 556,133 568,141 580,148 592,153 604,158 616,161 628,164 640,166" fill="none" stroke="#1F8A4C" stroke-width="2"/>
<line x1="40" y1="170" x2="640" y2="170" stroke="#9AAAB8"/>
<line x1="370" y1="28" x2="370" y2="180" stroke="#22303C" stroke-width="2" stroke-dasharray="5 3"/>
<text x="370" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">임계값 t</text>
<text x="220" y="40" text-anchor="middle" font-size="12" fill="#5E6B78">실제 음성의 점수 분포</text>
<text x="460" y="70" text-anchor="middle" font-size="12" fill="#166B3A">실제 양성의 점수 분포</text>
<g font-size="12" font-weight="700" text-anchor="middle"><text x="220" y="110" fill="#5E6B78">TN</text><text x="480" y="130" fill="#166B3A">TP</text><text x="345" y="164" fill="#8A4B12">FN</text><text x="398" y="152" fill="#D6455D">FP</text></g>
<g font-size="11" fill="#5E6B78" text-anchor="middle"><text x="40" y="190">0</text><text x="640" y="190">1</text><text x="340" y="190">모델 점수</text></g>
<line x1="356" y1="204" x2="290" y2="204" stroke="#22303C" stroke-width="1.5" marker-end="url(#mt2)"/>
<text x="286" y="208" text-anchor="end" font-size="11.5" fill="#22303C">t 를 내리면: FN↓ 재현율↑ · FP↑ 정밀도↓</text>
<line x1="384" y1="204" x2="450" y2="204" stroke="#22303C" stroke-width="1.5" marker-end="url(#mt2)"/>
<text x="456" y="208" font-size="11.5" fill="#22303C">t 를 올리면: 반대</text>
</svg>
<figcaption>모델이 바꾸는 것은 두 분포의 모양과 겹침이고, 임계값이 바꾸는 것은 세로선의 위치뿐이다. 두 분포가 겹치는 한 FN 과 FP 를 동시에 0 으로 만드는 선은 없다 — 어느 쪽을 얼마나 감수할지는 비용의 문제다.</figcaption>
</figure>

이 그림이 정밀도·재현율 트레이드오프의 전부다. 세로선을 왼쪽으로 옮기면 노란 영역(놓친 양성)이 줄고 빨간 영역(헛경보)이 늘어난다. **모델을 개선한다는 것은 두 분포를 서로 멀리 떼어 놓는 것**이고, ROC-AUC 와 PR-AUC 는 "모든 위치의 세로선"을 한꺼번에 요약한 숫자다. 그래서 AUC 는 임계값과 무관하고, 실제 운영 성능은 **고른 임계값 한 점**에서 결정된다.

```python
def best_threshold(y_true, y_prob, min_precision=0.6):
    """정밀도 제약을 만족하는 것 중 재현율이 최대인 임계값."""
    best = (0.5, -1.0)
    for i in range(1, 100):
        t = i / 100
        pred = [1 if p >= t else 0 for p in y_prob]
        tp = sum(1 for a, b in zip(y_true, pred) if a == 1 and b == 1)
        fp = sum(1 for a, b in zip(y_true, pred) if a == 0 and b == 1)
        fn = sum(1 for a, b in zip(y_true, pred) if a == 1 and b == 0)
        prec = tp / (tp + fp) if tp + fp else 0.0
        rec = tp / (tp + fn) if tp + fn else 0.0
        if prec >= min_precision and rec > best[1]:
            best = (t, rec)
    return best[0]
```

> **임계값은 검증셋에서 고르고 테스트셋에서 확인한다.** 테스트셋에서 고르면 그 점수는 낙관 편향된다. 그리고 임계값은 모델 파일과 **함께 저장**해야 한다 — 배포 코드에 `0.5` 가 하드코딩되어 있어서 튜닝한 임계값이 적용되지 않는 사고가 흔하다.

### 비용으로 임계값 고르기

요청자에게 받은 비용비가 있다면 제약 조건 대신 **기대 비용을 최소화하는 임계값**을 직접 찾을 수 있다.

```python
import numpy as np

def cost_optimal_threshold(y_true, y_prob, c_fp=1.0, c_fn=20.0):
    y_true, y_prob = np.asarray(y_true), np.asarray(y_prob)
    best_t, best_cost = 0.5, float("inf")
    for t in np.linspace(0.01, 0.99, 99):
        pred = y_prob >= t
        fp = np.sum(pred & (y_true == 0))
        fn = np.sum(~pred & (y_true == 1))
        cost = fp * c_fp + fn * c_fn
        if cost < best_cost:
            best_t, best_cost = t, cost
    return best_t, best_cost
```

| 임계값 | FP | FN | 비용 (FP×1 + FN×20) |
|---|---|---|---|
| 0.50 | 40 | 20 | 440 |
| 0.30 | 110 | 9 | **290** ← 최소 |
| 0.15 | 260 | 4 | 340 |

미탐이 오탐보다 20배 비싸면, 오탐을 70건 더 감수하고 미탐 11건을 줄이는 쪽이 이득이다. 이 표를 요청자에게 보여 주면 "왜 0.5 가 아니라 0.3 인가"를 설명할 필요가 없어진다.

> **확률이 보정(calibration)돼 있지 않으면 임계값의 의미가 흔들린다.** 클래스 가중치나 오버샘플링으로 학습하면 모델이 양성 확률을 체계적으로 높게 낸다. 이 경우 학습 방식을 바꿀 때마다 임계값을 **다시 골라야** 한다. 점수를 실제 확률처럼 해석해야 한다면(예: "사기 확률 30%"를 사람에게 보여 줄 때) `CalibratedClassifierCV` 로 보정한 뒤 쓴다.

## 3. 분할 설계 — 실제 사용 조건을 흉내낸다

**분할은 "어떻게 쓸 것인가"를 반영해야 한다.**

| 실사용 상황 | 올바른 분할 |
|---|---|
| 미래를 예측한다 | **시간 기반** — 과거로 학습, 미래로 평가 |
| 새 사용자에게 적용한다 | **그룹 기반** — 사용자 단위 분리 |
| 새 지역/기기로 확장한다 | **도메인 기반** — 학습에 없던 지역으로 평가 |
| 같은 분포에서 계속 쓴다 | 무작위 (계층 유지) |

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g font-size="12" fill="#22303C"><text x="12" y="44">무작위</text><text x="12" y="92">시간 기반</text><text x="12" y="140">확장 윈도우 1</text><text x="12" y="172">확장 윈도우 2</text><text x="12" y="204">확장 윈도우 3</text></g>
<g stroke="#FFF" stroke-width="2">
<rect x="150" y="28" width="40" height="24" fill="#C9D3F0"/><rect x="190" y="28" width="40" height="24" fill="#C9D3F0"/><rect x="230" y="28" width="40" height="24" fill="#F0C58A"/><rect x="270" y="28" width="40" height="24" fill="#C9D3F0"/><rect x="310" y="28" width="40" height="24" fill="#C9D3F0"/><rect x="350" y="28" width="40" height="24" fill="#F0C58A"/><rect x="390" y="28" width="40" height="24" fill="#C9D3F0"/><rect x="430" y="28" width="40" height="24" fill="#C9D3F0"/><rect x="470" y="28" width="40" height="24" fill="#C9D3F0"/><rect x="510" y="28" width="40" height="24" fill="#F0C58A"/><rect x="550" y="28" width="40" height="24" fill="#C9D3F0"/><rect x="590" y="28" width="40" height="24" fill="#C9D3F0"/>
<rect x="150" y="76" width="360" height="24" fill="#C9D3F0"/><rect x="510" y="76" width="120" height="24" fill="#F0C58A"/>
<rect x="150" y="124" width="240" height="24" fill="#C9D3F0"/><rect x="390" y="124" width="80" height="24" fill="#F0C58A"/><rect x="470" y="124" width="160" height="24" fill="#F4F7F9"/>
<rect x="150" y="156" width="320" height="24" fill="#C9D3F0"/><rect x="470" y="156" width="80" height="24" fill="#F0C58A"/><rect x="550" y="156" width="80" height="24" fill="#F4F7F9"/>
<rect x="150" y="188" width="400" height="24" fill="#C9D3F0"/><rect x="550" y="188" width="80" height="24" fill="#F0C58A"/>
</g>
<g stroke="#D6455D" stroke-width="2" fill="none"><rect x="550" y="28" width="80" height="24"/></g>
<text x="640" y="44" font-size="10.5" fill="#D6455D">미래가</text><text x="640" y="57" font-size="10.5" fill="#D6455D">train 에</text>
<line x1="150" y1="226" x2="630" y2="226" stroke="#9AAAB8"/><text x="630" y="222" text-anchor="end" font-size="11" fill="#5E6B78">시간 →</text>
<rect x="150" y="4" width="12" height="12" fill="#C9D3F0"/><text x="168" y="14" font-size="11" fill="#22303C">train</text>
<rect x="220" y="4" width="12" height="12" fill="#F0C58A"/><text x="238" y="14" font-size="11" fill="#22303C">test / valid</text>
<rect x="320" y="4" width="12" height="12" fill="#F4F7F9" stroke="#E1E7EC"/><text x="338" y="14" font-size="11" fill="#22303C">아직 안 씀</text>
</svg>
<figcaption>한 칸이 한 기간(예: 한 달)이다. 무작위 분할은 test 기간보다 뒤의 데이터(빨간 테두리)로 학습한다. 확장 윈도우는 매 폴드가 "그 시점까지의 과거로 학습해 바로 다음 기간을 맞힌다"는 실제 운영을 그대로 재현한다.</figcaption>
</figure>

```python
from sklearn.model_selection import TimeSeriesSplit

# gap: train 과 test 사이를 비워 둔다 — 7일 이동평균 같은 지연 특징이 있으면 필수
tscv = TimeSeriesSplit(n_splits=3, gap=7)
for tr_idx, te_idx in tscv.split(df.sort_values("ts")):
    ...
```

**`gap` 이 필요한 이유.** "최근 7일 평균 매출" 같은 특징은 test 첫날의 값을 계산할 때 train 마지막 6일의 라벨 정보가 섞인다. 경계 바로 앞뒤가 정보를 공유하는 것이다. 특징이 보는 기간만큼 train 과 test 사이를 비우면 이 경계 누수가 사라진다. 금융 시계열에서는 이를 embargo 라고 부른다.

> **"무작위 분할로 0.94, 시간 기반 분할로 0.71"** 은 흔한 광경이다. 둘 다 맞는 숫자지만, 실서비스에서 만날 숫자는 0.71이다. **낮은 쪽이 진실**이라고 가정하고 시작하라.

### 세 개로 나눈다

| 셋 | 용도 | 몇 번 보는가 |
|---|---|---|
| train | 학습 | 계속 |
| **valid** | 하이퍼파라미터·임계값·조기종료 | 수백 번 |
| **test** | 최종 보고 | **딱 한 번** |

valid 를 수백 번 보면 **개발자가 valid 에 과적합한다.** test 를 마지막에 한 번만 쓰는 것은 그 편향을 걷어내기 위한 장치다. test 를 보고 다시 튜닝했다면, 그 test 는 더 이상 test 가 아니다.

## 4. 개선인가 노이즈인가

```
실험 A: 0.871
실험 B: 0.879      ← "0.8%p 개선!"
```

**시드를 바꿔 3번씩 돌려보면** 각각 0.871 ± 0.009, 0.879 ± 0.011 일 수 있다. 이건 개선이 아니다.

```python
import statistics

def summarize(scores):
    m = statistics.mean(scores)
    s = statistics.stdev(scores) if len(scores) > 1 else 0.0
    return {"mean": round(m, 4), "std": round(s, 4), "n": len(scores)}
```

**판단 기준**

| 상황 | 판단 |
|---|---|
| 개선폭 < 1×표준편차 | **노이즈** — 채택하지 않는다 |
| 1~2×표준편차 | 애매 — 시드를 늘려 재측정 |
| > 2×표준편차 | 실제 개선일 가능성 높음 |

### 부트스트랩 신뢰구간

시드를 여러 번 돌릴 수 없다면(학습이 비쌀 때) **평가셋을 재표본**해서 신뢰구간을 낸다.

<figure>
<svg width="680" viewBox="0 0 680 198" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mt4" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="90" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">① 평가셋 (n개)</text>
<text x="330" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">② 복원추출 n개 × 1000번</text>
<text x="565" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">③ 지표 1000개의 분포</text>
<g font-size="11" text-anchor="middle" font-family="IBM Plex Mono,monospace">
<g fill="#E4E8F8" stroke="#3D4A8C"><rect x="14" y="40" width="34" height="24" rx="4"/><rect x="52" y="40" width="34" height="24" rx="4"/><rect x="90" y="40" width="34" height="24" rx="4"/><rect x="128" y="40" width="34" height="24" rx="4"/><rect x="14" y="70" width="34" height="24" rx="4"/><rect x="52" y="70" width="34" height="24" rx="4"/><rect x="90" y="70" width="34" height="24" rx="4"/><rect x="128" y="70" width="34" height="24" rx="4"/></g>
<g fill="#3D4A8C"><text x="31" y="56">1</text><text x="69" y="56">2</text><text x="107" y="56">3</text><text x="145" y="56">4</text><text x="31" y="86">5</text><text x="69" y="86">6</text><text x="107" y="86">7</text><text x="145" y="86">8</text></g>
<g fill="#22303C" text-anchor="start"><text x="214" y="56">3 3 7 1 8 2 2 5</text><text x="214" y="86">6 1 1 4 8 8 3 7</text><text x="214" y="116">2 5 5 5 7 4 1 6</text><text x="214" y="146">⋮</text></g>
<g fill="#5E6B78" text-anchor="start"><text x="370" y="56">→ 0.86</text><text x="370" y="86">→ 0.81</text><text x="370" y="116">→ 0.88</text></g>
</g>
<g stroke="#5E6B78" stroke-width="1.3" marker-end="url(#mt4)"><line x1="168" y1="68" x2="204" y2="68"/><line x1="420" y1="90" x2="462" y2="90"/></g>
<text x="290" y="170" text-anchor="middle" font-size="11" fill="#5E6B78">같은 샘플이 여러 번 뽑히고, 일부는 빠진다</text>
<g fill="#C9D3F0"><rect x="480" y="128" width="12" height="12"/><rect x="494" y="112" width="12" height="28"/><rect x="508" y="88" width="12" height="52"/><rect x="522" y="64" width="12" height="76"/><rect x="536" y="48" width="12" height="92"/><rect x="550" y="44" width="12" height="96"/><rect x="564" y="54" width="12" height="86"/><rect x="578" y="72" width="12" height="68"/><rect x="592" y="96" width="12" height="44"/><rect x="606" y="116" width="12" height="24"/><rect x="620" y="130" width="12" height="10"/></g>
<line x1="476" y1="140" x2="640" y2="140" stroke="#9AAAB8"/>
<g stroke="#D6455D" stroke-width="2"><line x1="494" y1="34" x2="494" y2="150"/><line x1="618" y1="34" x2="618" y2="150"/></g>
<g font-size="11" fill="#D6455D" text-anchor="middle"><text x="494" y="166">2.5%</text><text x="618" y="166">97.5%</text></g>
<text x="556" y="188" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">95% 신뢰구간</text>
</svg>
<figcaption>평가셋이 "모집단에서 뽑힌 한 번의 표본"이라는 점을 흉내 낸다. 재표본마다 지표가 흔들리는 폭이 곧 평가셋 크기에서 오는 불확실성이다.</figcaption>
</figure>

```python
import random

def bootstrap_ci(y_true, y_pred, metric_fn, n=1000, seed=0):
    rng = random.Random(seed)
    idx = range(len(y_true))
    scores = []
    for _ in range(n):
        s = [rng.choice(idx) for _ in idx]
        scores.append(metric_fn([y_true[i] for i in s], [y_pred[i] for i in s]))
    scores.sort()
    return scores[int(0.025 * n)], scores[int(0.975 * n)]
```

**두 모델의 신뢰구간이 크게 겹치면 차이를 주장할 수 없다.** 평가셋이 작을수록(수백 개) 구간이 넓어지는데, 이것 자체가 "평가셋을 늘려야 한다"는 신호다.

### 두 모델 비교는 "짝지은" 부트스트랩으로

구간이 겹치는지 눈으로 보는 것은 보수적이다(차이가 있는데도 없다고 판단하기 쉽다). 두 모델은 **같은 평가 샘플**에 대해 예측했으므로, 재표본할 때마다 같은 인덱스로 **두 모델의 차이**를 계산하는 편이 훨씬 예민하고 정확하다. 쉬운 샘플은 둘 다 맞히고 어려운 샘플은 둘 다 틀리는 "공통 흔들림"이 차이에서 상쇄되기 때문이다.

```python
def paired_bootstrap(y_true, pred_a, pred_b, metric_fn, n=1000, seed=0):
    """B - A 의 95% 구간과, B 가 A 보다 나쁘거나 같은 재표본 비율을 반환한다."""
    rng = random.Random(seed)
    idx = range(len(y_true))
    diffs = []
    for _ in range(n):
        s = [rng.choice(idx) for _ in idx]                 # 두 모델에 같은 인덱스
        yt = [y_true[i] for i in s]
        diffs.append(metric_fn(yt, [pred_b[i] for i in s]) - metric_fn(yt, [pred_a[i] for i in s]))
    diffs.sort()
    p_not_better = sum(d <= 0 for d in diffs) / n
    return (diffs[int(0.025 * n)], diffs[int(0.975 * n)]), p_not_better
```

**읽는 법**: 차이의 95% 구간이 0 을 포함하지 않으면(예: `[+0.004, +0.019]`) B 가 낫다고 말할 수 있다. `p_not_better` 가 0.3 이면 재표본의 30% 에서 B 가 이기지 못했다는 뜻이고, 개선을 주장하기엔 약하다.

### 평가셋은 몇 개가 필요한가

정확도처럼 "맞음/틀림" 비율인 지표는 표준오차가 $\sqrt{p(1-p)/n}$ 이다. 원하는 오차폭 $e$ (95% 신뢰 기준)를 얻는 데 필요한 표본 수는

$$n \approx \frac{1.96^2 \cdot p(1-p)}{e^2}$$

| 예상 지표 $p$ | 원하는 오차 $\pm e$ | 필요한 $n$ |
|---|---|---|
| 0.9 | ±0.02 | **약 860** |
| 0.9 | ±0.01 | 약 3,460 |
| 0.5 | ±0.02 | 약 2,400 |
| 0.9 | ±0.05 | 약 140 |

> 200개짜리 평가셋의 오차는 ±0.04 수준이다. 그 위에서 "1%p 개선"을 논하는 것은 의미가 없다. 그리고 **슬라이스는 각각이 작은 평가셋**이라는 점을 잊지 마라 — 전체 2,000개라도 "신규 사용자 150개" 슬라이스의 오차는 ±0.05 다.

## 5. 오프라인 지표와 실제 성과는 다르다

| 오프라인 | 온라인 |
|---|---|
| 과거 데이터 | 실시간 트래픽 |
| 고정 분포 | 사용자 반응으로 분포가 변함 |
| 지표: F1, AUC | 지표: 클릭률, 전환율, 체류시간 |

**둘이 어긋나는 대표 사례**

- 추천 정확도는 올랐는데 **다양성이 죽어** 사용자 이탈
- 분류 F1 은 올랐는데 **지연시간이 2배**가 되어 이탈
- 사기 탐지 재현율은 올랐는데 **오탐으로 정상 고객이 차단**되어 CS 폭주

> **오프라인 지표는 온라인 지표의 대리물(proxy)일 뿐이다.** 대리물을 최적화하다 보면 원래 목표와 멀어지는 순간이 온다. 그래서 최종 판단은 A/B 테스트로 하고, 오프라인 지표는 "A/B 에 올릴 후보를 거르는 필터"로 쓴다. **가드레일 지표**(지연시간, 오탐률, 다양성)를 함께 정해 두면 사고를 막는다.

## 6. 회귀와 랭킹 지표

**회귀**

| 지표 | 특징 |
|---|---|
| MAE | 이상치에 강건, 해석 쉬움 |
| RMSE | **큰 오차에 민감** — 큰 실수가 치명적일 때 |
| MAPE | 상대 오차. **실제값이 0 근처면 폭발** |
| $R^2$ | 분산 설명력. 베이스라인 대비 |

> MAPE 는 편리해 보이지만 실제값이 작을 때 무한대로 튄다. 수요 예측에서 판매량 0인 날이 섞이면 지표가 무의미해진다. 이럴 땐 sMAPE 나 MAE 를 쓴다.

**랭킹·검색**

| 지표 | 의미 |
|---|---|
| Recall@k | 상위 k 안에 정답이 있는 비율 |
| MRR | 정답의 평균 역순위 — 첫 정답 위치 중시 |
| nDCG@k | 순위에 따른 가중 이득 |

```python
def mrr(ranked_lists, answers):
    """각 질의의 결과 목록에서 정답의 첫 등장 순위의 역수를 평균한다."""
    total = 0.0
    for ranked, ans in zip(ranked_lists, answers):
        for rank, item in enumerate(ranked, start=1):
            if item == ans:
                total += 1.0 / rank
                break
    return total / len(ranked_lists)
```

## 7. 평가 코드도 테스트한다

**평가 코드의 버그는 최악이다.** 성능이 좋아 보이게 만들고, 그 상태로 몇 주가 지나간다.

```python
def test_f1_perfect():
    assert f1([1, 0, 1], [1, 0, 1]) == 1.0

def test_f1_all_wrong():
    assert f1([1, 1, 1], [0, 0, 0]) == 0.0

def test_f1_no_positive_pred():
    # 예측이 전부 0 — 0으로 나누기가 나면 안 된다
    assert f1([1, 0], [0, 0]) == 0.0
```

경계 사례를 반드시 넣는다: **빈 입력, 전부 같은 라벨, 예측이 전부 음성, 클래스가 하나도 없는 경우.** 0 나누기가 예외를 던지는지 0을 반환하는지도 정해 둔다.

## 8. 평가 리포트 — 숫자 하나로 보고하지 않는다

```
[모델 v3 평가 — 테스트셋 n=2,140, 2026-01-15]

전체        macro-F1  0.781 (v2 0.744, 베이스라인 0.612)
클래스별    A 0.91 / B 0.83 / C 0.61      ← C 가 병목
슬라이스    신규유저 0.68 / 기존유저 0.80  ← 신규유저 취약
가드레일    p95 지연 142ms (기준 200ms) ✓
운영        임계값 0.34 (정밀도 0.6 제약)
비고        C 클래스 오류 60%가 B 와 혼동 — 라벨 정의 재검토 필요
```

**단일 숫자는 정보를 숨긴다.** 전체 F1 0.781 뒤에 "C 클래스 0.61"과 "신규 유저 0.68"이 숨어 있고, 실제 개선 여지는 거기에 있다.

> 보고에는 **비교 대상(이전 버전, 베이스라인), 샘플 수, 측정 날짜**를 반드시 붙인다. 이것들이 없으면 3개월 뒤 그 숫자를 해석할 수 없다.

## 정리

- 지표 선택이 문제 정의다. **오탐/미탐 비용비**를 요청자에게 물어라
- 불균형 데이터에서 ROC 는 오탐을 숨긴다 — **정밀도와 PR 곡선**이 현장 감각과 맞다
- 임계값은 두 점수 분포 사이의 **세로선**이다. **비용으로 고르고, 모델과 함께 저장**한다
- 시계열은 확장 윈도우 + **gap** 으로 경계 누수를 막는다
- 두 모델 비교는 **짝지은 부트스트랩**으로, 평가셋 크기는 $n \approx 1.96^2 p(1-p)/e^2$ 로 가늠한다
- 분할은 **실사용 조건을 흉내낸다** — 시간/그룹/도메인
- **test 는 마지막 한 번.** valid 를 수백 번 보면 개발자가 과적합한다
- 개선폭이 **표준편차보다 작으면 노이즈**다
- 오프라인 지표는 대리물 — **가드레일 지표**를 함께 둔다
- 평가 코드에도 **경계 사례 테스트**를 쓴다
- 보고는 전체·클래스별·**슬라이스별** + 비교 대상 + 샘플 수
