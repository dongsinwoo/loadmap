---
id: ml-validation
title: "교차검증과 데이터 누수"
level: core
minutes: 36
tags: ["교차검증", "데이터누수", "중첩CV"]
prereq: [ml-generalization]
summary: "성능을 재는 절차 자체가 틀리면 나머지는 전부 무의미하다"
---

> 모델링 실수는 성능을 떨어뜨린다. **검증 실수는 성능을 부풀린다.** 후자가 훨씬 위험하다 — 배포 전까지 아무도 모르기 때문이다. 캐글 상위권과 실서비스 실패의 차이 대부분이 여기서 갈린다.

## 1. 왜 홀드아웃 한 번으로는 부족한가

여기서 **홀드아웃(holdout)** 이란 데이터를 학습용과 시험용으로 딱 한 번 갈라 두는 가장 단순한 방식이다. 겉보기엔 충분해 보이지만 문제가 있다.

단순 분할(train/test 8:2)의 문제:
- 시험셋 크기가 작으면 **추정 분산이 크다.** 즉 우연히 어떤 데이터가 시험셋에 들어가느냐에 따라 결과가 크게 달라진다. 200개 시험셋의 정확도 표준오차는 $\sqrt{0.9\cdot0.1/200}\approx 2.1\%p$ — 88% 와 92% 모델을 구분할 수 없다.
- 데이터의 20%를 학습에 못 쓴다.
- 분할 운에 따라 결론이 바뀐다.

## 2. K-겹 교차검증

데이터를 $K$ 등분해 한 조각씩 검증에 쓰고 나머지로 학습, $K$ 번 반복해 평균을 낸다. 이때 나눈 각 조각을 **폴드(fold)** 라 부른다. 모든 데이터가 한 번씩 시험 역할을 하므로 운에 덜 좌우된다.

$$\text{CV}_K = \frac{1}{K}\sum_{k=1}^K \hat R^{(k)}$$

<figure>
<svg width="680" viewBox="0 0 680 196" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g font-size="11.5" fill="#22303C"><text x="14" y="38">1회차</text><text x="14" y="68">2회차</text><text x="14" y="98">3회차</text><text x="14" y="128">4회차</text><text x="14" y="158">5회차</text></g>
<g stroke="#FFF" stroke-width="2">
<rect x="70" y="22" width="80" height="24" fill="#F0C58A"/><rect x="150" y="22" width="320" height="24" fill="#C9D3F0"/>
<rect x="70" y="52" width="80" height="24" fill="#C9D3F0"/><rect x="150" y="52" width="80" height="24" fill="#F0C58A"/><rect x="230" y="52" width="240" height="24" fill="#C9D3F0"/>
<rect x="70" y="82" width="160" height="24" fill="#C9D3F0"/><rect x="230" y="82" width="80" height="24" fill="#F0C58A"/><rect x="310" y="82" width="160" height="24" fill="#C9D3F0"/>
<rect x="70" y="112" width="240" height="24" fill="#C9D3F0"/><rect x="310" y="112" width="80" height="24" fill="#F0C58A"/><rect x="390" y="112" width="80" height="24" fill="#C9D3F0"/>
<rect x="70" y="142" width="320" height="24" fill="#C9D3F0"/><rect x="390" y="142" width="80" height="24" fill="#F0C58A"/>
</g>
<g font-size="12" fill="#22303C" font-family="IBM Plex Mono,monospace"><text x="486" y="39">R̂⁽¹⁾ = 0.84</text><text x="486" y="69">R̂⁽²⁾ = 0.81</text><text x="486" y="99">R̂⁽³⁾ = 0.86</text><text x="486" y="129">R̂⁽⁴⁾ = 0.83</text><text x="486" y="159">R̂⁽⁵⁾ = 0.82</text></g>
<line x1="480" y1="170" x2="640" y2="170" stroke="#22303C"/>
<text x="486" y="188" font-size="12" font-weight="700" fill="#166B3A" font-family="IBM Plex Mono,monospace">평균 0.832 ± 0.009(SE)</text>
<rect x="70" y="176" width="12" height="12" fill="#C9D3F0"/><text x="88" y="186" font-size="11" fill="#5E6B78">학습</text>
<rect x="130" y="176" width="12" height="12" fill="#F0C58A"/><text x="148" y="186" font-size="11" fill="#5E6B78">검증 폴드</text>
</svg>
<figcaption>5겹 교차검증. 각 샘플은 정확히 한 번 검증에 쓰이고 네 번 학습에 쓰인다. 다섯 점수의 평균이 성능 추정치이고, 흩어진 정도가 그 추정의 불확실성이다.</figcaption>
</figure>

**표준오차를 같이 보고한다.** 위 예에서 다섯 점수의 표준편차는 약 0.019, 평균의 표준오차는 $0.019/\sqrt{5}\approx 0.009$ 다. 다른 모델이 0.838 이면 차이(0.006)가 표준오차보다 작아 구분이 안 된다. 단, 폴드끼리 훈련 데이터를 공유하므로 이 표준오차는 **실제 불확실성을 과소평가**하는 경향이 있다는 점도 알아 둔다. 비교가 중요하면 반복 K-겹(다른 시드로 여러 번)을 돌려 분할 잡음까지 본다.

| $K$ | 편향 | 분산 | 비용 |
|---|---|---|---|
| 작음 (2~3) | 큼(학습 데이터가 적어 비관적) | 작음 | 저렴 |
| 5~10 | 실용적 균형 | 보통 | $K$ 배 |
| $n$ (LOOCV) | 거의 없음 | **큼** | $n$ 배 |

여기서 **LOOCV(Leave-One-Out CV)** 란 데이터 하나만 시험용으로 빼고 나머지 전부로 학습하는 것을 데이터 개수만큼 반복하는 극단적인 교차검증이다.

LOOCV 의 분산이 큰 이유: $n$ 개의 훈련셋이 서로 거의 동일해 폴드 간 결과가 강하게 상관되고, 상관된 값들의 평균은 분산이 잘 줄지 않는다. 실무 표준은 $K=5$ 또는 $10$ 이다.

> 선형모델에는 공짜 LOOCV 공식이 있다: $\text{LOOCV}=\frac1n\sum_i\left(\frac{y_i-\hat y_i}{1-P_{ii}}\right)^2$. 한 번의 적합으로 계산되며, $P_{ii}$ 는 레버리지다.

## 3. 데이터 구조에 맞는 분할

**무작위 분할이 항상 옳은 것이 아니다.** 데이터가 i.i.d. 가 아니면 무작위 분할은 낙관 편향을 만든다.

| 상황 | 올바른 분할 | 무작위로 하면 |
|---|---|---|
| 클래스 불균형 | **층화(stratified)** K-겹 — 각 폴드에 클래스 비율을 똑같이 유지 | 어떤 폴드에 소수 클래스가 0개 |
| 시계열 | **시간 순 전진 검증** | 미래로 과거를 예측 — 완전한 사기 |
| 환자·사용자별 다중 샘플 | **그룹 분할(GroupKFold)** | 같은 사람이 양쪽에 → 개인 특징 암기 |
| 공간 데이터 | 공간 블록 분할 | 인접 픽셀 상관으로 부풀림 |
| 중복/near-duplicate | 중복 제거 후 분할 | 사실상 시험셋을 본 것 |

시계열 전진 검증(walk-forward):

```
[학습    ][검증]
[학습        ][검증]
[학습            ][검증]
```

확장창(expanding) 또는 고정길이 이동창(rolling)으로 하며, 검증 시작 전에 **간격(gap)** 을 두어 자기상관 누수를 막기도 한다.

## 4. 데이터 누수 — 가장 값비싼 버그

**누수(leakage)**: 예측 시점에 알 수 없는 정보가 학습에 들어가는 것.

### 유형 1 — 전처리 누수

```python
# 틀림: 전체 데이터로 스케일러를 적합 → 시험셋 통계가 새어 들어감
X = StandardScaler().fit_transform(X_all)
X_tr, X_te = train_test_split(X)

# 맞음: 파이프라인으로 폴드 안에서만 fit
pipe = make_pipeline(StandardScaler(), LogisticRegression())
cross_val_score(pipe, X, y, cv=5)
```

같은 함정이 결측 대치, PCA, 특징 선택, 오버샘플링(SMOTE), 타깃 인코딩 전부에 적용된다. **특히 "전체 데이터에서 타깃과 상관 높은 상위 $k$개 특징 선택 후 CV"는 정확도를 무작위 데이터에서도 90%로 만든다** — 고전적 사고 사례다.

**직접 재현해 보면 잊지 않는다.** 라벨과 아무 관계 없는 무작위 특징 5,000개, 표본 50개로 실험한다.

```python
import numpy as np
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

rng = np.random.default_rng(0)
X = rng.normal(size=(50, 5000))          # 순수한 잡음
y = rng.integers(0, 2, size=50)          # 무작위 라벨 → 진짜 정확도는 0.5

# ✗ 전체 데이터로 특징 선택 후 CV
X_sel = SelectKBest(f_classif, k=20).fit_transform(X, y)
print(cross_val_score(LogisticRegression(), X_sel, y, cv=5).mean())   # 대개 0.8~0.95

# ○ 선택을 파이프라인 안으로
pipe = make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression())
print(cross_val_score(pipe, X, y, cv=5).mean())                        # 0.5 근처
```

5,000개 중에는 순전히 우연으로 이 50개 라벨과 상관이 높은 특징이 반드시 있다. 전체 데이터로 고르면 검증 폴드의 라벨까지 보고 "우연히 맞는" 특징을 뽑은 것이므로, 그 특징들은 검증 폴드에서도 우연히 잘 맞는다. 유전체·텍스트처럼 $d\gg n$ 인 데이터에서 논문 결과가 재현되지 않는 단골 원인이다.

### 유형 2 — 시간 누수

미래 정보가 특징에 섞이는 경우. "지난 30일 평균"을 전체 기간으로 계산하기, 사후에 갱신되는 필드(고객의 최종 등급, 확정된 청구액) 사용 등.

### 유형 3 — 타깃 누수 (가장 치명적)

타깃의 대리변수가 특징에 있는 경우.
- 질병 예측에 "처방된 약물" 포함
- 이탈 예측에 "해지 신청일" 포함
- 사기 탐지에 "조사 담당자 배정 여부" 포함

여기서 **타깃 누수**란 정답을 알아야만 존재할 수 있는 정보가 입력에 섞여 들어간 경우를 말한다. "처방된 약물"은 이미 질병 진단이 끝났다는 뜻이므로, 예측 시점에는 알 수 없는 정보다.

증상은 항상 같다: **너무 좋은 성능(AUC 0.99), 특정 특징 하나의 압도적 중요도.** 여기서 **AUC** 는 분류 성능을 0~1 로 나타내는 지표로 1 에 가까울수록 완벽하다는 뜻인데, 0.99 는 현실에서 나오기 어려운 값이다. 성능이 비현실적으로 좋으면 축하하기 전에 누수를 의심하는 것이 올바른 반사신경이다.

## 5. 중첩 교차검증 — 선택과 평가를 분리

하이퍼파라미터를 CV 로 고르고 **같은 CV 점수를 성능으로 보고하면 낙관 편향**이다. 검증셋을 여러 번 들여다본 만큼 그 데이터에 과적합했기 때문이다.

```
바깥 루프(평가): 5-fold
  └ 안쪽 루프(선택): 각 바깥 훈련셋 안에서 다시 5-fold 로 λ 탐색
     → 고른 λ 로 바깥 훈련셋 전체 학습 → 바깥 검증셋에서 평가
```

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mlv2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="14" y="20" font-size="12" font-weight="700" fill="#22303C">바깥 루프 (평가) — k번째 회차</text>
<g stroke="#FFF" stroke-width="2"><rect x="14" y="30" width="400" height="26" fill="#C9D3F0"/><rect x="414" y="30" width="100" height="26" fill="#F0C58A"/></g>
<text x="214" y="48" text-anchor="middle" font-size="11.5" fill="#1D2A55">바깥 훈련셋</text><text x="464" y="48" text-anchor="middle" font-size="11.5" fill="#5B3A0C">바깥 검증셋</text>
<path d="M14,58 L40,86 M414,58 L388,86" stroke="#9AAAB8" fill="none"/>
<rect x="34" y="86" width="362" height="98" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/>
<text x="44" y="104" font-size="11.5" font-weight="700" fill="#22303C">안쪽 루프 (선택) — 바깥 훈련셋만 다시 4겹</text>
<g stroke="#FFF" stroke-width="2">
<rect x="44" y="112" width="84" height="14" fill="#F0C58A"/><rect x="128" y="112" width="252" height="14" fill="#C9D3F0"/>
<rect x="44" y="128" width="84" height="14" fill="#C9D3F0"/><rect x="128" y="128" width="84" height="14" fill="#F0C58A"/><rect x="212" y="128" width="168" height="14" fill="#C9D3F0"/>
<rect x="44" y="144" width="168" height="14" fill="#C9D3F0"/><rect x="212" y="144" width="84" height="14" fill="#F0C58A"/><rect x="296" y="144" width="84" height="14" fill="#C9D3F0"/>
<rect x="44" y="160" width="252" height="14" fill="#C9D3F0"/><rect x="296" y="160" width="84" height="14" fill="#F0C58A"/>
</g>
<g font-size="11.5" text-anchor="middle">
<rect x="430" y="96" width="236" height="30" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="548" y="116" fill="#3D4A8C">① 안쪽 CV 로 λ 후보마다 점수 → λ* 선택</text>
<rect x="430" y="138" width="236" height="30" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="548" y="158" fill="#3D4A8C">② λ* 로 바깥 훈련셋 전체 재학습</text>
<rect x="430" y="180" width="236" height="30" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="548" y="200" fill="#166B3A">③ 바깥 검증셋에서 딱 한 번 채점</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" marker-end="url(#mlv2)"><line x1="398" y1="111" x2="428" y2="111"/><line x1="548" y1="126" x2="548" y2="136"/><line x1="548" y1="168" x2="548" y2="178"/><path d="M514,43 H674 V195 H670" fill="none"/></g>
<text x="214" y="204" text-anchor="middle" font-size="10.5" fill="#D6455D">안쪽 루프는 바깥 검증셋을 한 번도 보지 않는다</text>
</svg>
<figcaption>바깥 5회 × 안쪽 4회 = 20번 학습(+ 후보 수만큼). 바깥 검증셋은 λ 를 고르는 데 쓰이지 않았으므로, ③ 의 점수 다섯 개의 평균이 "튜닝 절차까지 포함한" 성능의 편향 없는 추정이다. 바깥 회차마다 고른 λ* 가 달라도 괜찮다 — 평가 대상은 특정 λ 가 아니라 "λ 를 고르는 절차"다.</figcaption>
</figure>

비용은 $K_{\text{out}}\times K_{\text{in}}$ 배지만, 이것이 하이퍼파라미터 탐색을 포함한 **파이프라인 전체의 일반화 성능**을 편향 없이 추정하는 유일한 방법이다.

> 실무 절충: 데이터가 충분하면 **최종 테스트셋을 처음에 봉인**하고 나머지로 무엇이든 하는 방식이 단순하고 안전하다. 단, 테스트셋을 여러 번 쓰면 그 순간부터 검증셋이 된다.

## 6. 다중비교와 승자의 저주

100개 모델을 5% 유의수준으로 비교하면, 전부 무의미해도 평균 5개가 "유의하게 좋다"고 나온다. 여기서 **승자의 저주(winner's curse)** 란 여러 후보 중 점수가 가장 높은 것을 골랐을 때, 그 점수에는 실력뿐 아니라 운 좋게 잘 나온 부분이 섞여 있어 실제보다 부풀려져 있다는 현상이다. 그래서 CV 점수 1위 모델의 점수는 **진짜 성능보다 낙관적**이다.

<figure>
<svg width="680" viewBox="0 0 680 214" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">진짜 실력이 전부 0.800 인 모델 100개의 CV 점수</text>
<line x1="60" y1="174" x2="620" y2="174" stroke="#9AAAB8"/>
<circle cx="284" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="209" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="265" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="433" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="303" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="265" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="396" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="321" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="209" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="433" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="209" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="471" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="471" cy="154" r="3.4" fill="#D6455D"/><circle cx="359" cy="122" r="3.4" fill="#9AAAB8"/><circle cx="396" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="209" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="114" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="247" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="247" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="303" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="122" r="3.4" fill="#9AAAB8"/><circle cx="415" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="303" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="228" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="247" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="228" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="114" r="3.4" fill="#9AAAB8"/><circle cx="415" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="433" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="122" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="106" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="114" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="106" r="3.4" fill="#9AAAB8"/><circle cx="471" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="321" cy="154" r="3.4" fill="#9AAAB8"/><circle cx="396" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="415" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="303" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="396" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="228" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="452" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="247" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="98" r="3.4" fill="#9AAAB8"/><circle cx="265" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="471" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="106" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="122" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="98" r="3.4" fill="#9AAAB8"/><circle cx="321" cy="146" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="98" r="3.4" fill="#9AAAB8"/><circle cx="303" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="90" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="90" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="82" r="3.4" fill="#9AAAB8"/><circle cx="433" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="114" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="90" r="3.4" fill="#9AAAB8"/><circle cx="247" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="284" cy="74" r="3.4" fill="#9AAAB8"/><circle cx="321" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="82" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="106" r="3.4" fill="#9AAAB8"/><circle cx="415" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="247" cy="122" r="3.4" fill="#9AAAB8"/><circle cx="265" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="82" r="3.4" fill="#9AAAB8"/><circle cx="303" cy="122" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="74" r="3.4" fill="#9AAAB8"/><circle cx="359" cy="66" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="98" r="3.4" fill="#9AAAB8"/><circle cx="396" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="74" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="90" r="3.4" fill="#9AAAB8"/><circle cx="377" cy="82" r="3.4" fill="#9AAAB8"/><circle cx="191" cy="162" r="3.4" fill="#9AAAB8"/><circle cx="228" cy="138" r="3.4" fill="#9AAAB8"/><circle cx="303" cy="114" r="3.4" fill="#9AAAB8"/><circle cx="265" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="471" cy="130" r="3.4" fill="#9AAAB8"/><circle cx="340" cy="66" r="3.4" fill="#9AAAB8"/><circle cx="209" cy="130" r="3.4" fill="#9AAAB8"/>
<line x1="340" y1="40" x2="340" y2="180" stroke="#1F8A4C" stroke-width="2" stroke-dasharray="5 3"/>
<text x="340" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">진짜 성능 0.800</text>
<text x="480" y="100" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">1등 0.830</text>
<line x1="480" y1="106" x2="480" y2="124" stroke="#D6455D" stroke-width="1.5"/>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="153" y="192">0.76</text><text x="247" y="192">0.78</text><text x="340" y="192">0.80</text><text x="433" y="192">0.82</text><text x="527" y="192">0.84</text><text x="340" y="208">관측된 CV 점수 (측정 잡음 표준편차 0.015)</text></g>
</svg>
<figcaption>모든 모델이 똑같이 0.800 인데도, 측정 잡음 때문에 점수가 흩어지고 그중 최댓값을 고르면 0.83 근처가 나온다. "1등 모델의 CV 점수"를 성능으로 보고하면 이 +0.03 이 그대로 거품이 된다. 후보가 많을수록 거품이 커진다.</figcaption>
</figure>

대응:
- 선택은 검증, **최종 보고는 반드시 별도 테스트셋**
- 반복 CV(repeated K-fold)로 분할 잡음 완화
- 모델 비교 시 신뢰구간/부트스트랩을 함께 보고
- 차이가 표준오차 안이면 **더 단순한 모델을 선택**

## 정리

- 홀드아웃 한 번은 분산이 커서 신뢰하기 어렵다. **$K=5\sim10$ 교차검증**이 실무 표준.
- LOOCV 는 편향은 작지만 폴드 간 상관 때문에 분산이 크다.
- 데이터 구조가 i.i.d. 가 아니면 **층화·그룹·시간순 분할**을 써야 한다.
- 모든 전처리는 **폴드 안에서 fit** — 파이프라인으로 강제하라.
- 타깃 누수의 증상은 '비현실적으로 좋은 성능'이다.
- 하이퍼파라미터 선택 점수는 성능이 아니다. **중첩 CV** 또는 봉인된 테스트셋으로 보고한다.
- 후보가 많을수록 1등 점수의 거품이 커진다(**승자의 저주**). 무작위 특징 5,000개로도 "90% 정확도"가 나올 수 있다.
