---
id: ml-logistic
title: "로지스틱 회귀와 확률적 분류"
level: core
minutes: 38
tags: ["로지스틱", "로그오즈", "소프트맥스", "교차엔트로피"]
prereq: [ml-linear-regression]
summary: "'회귀'라는 이름을 달고 분류를 하는 이유"
---

> 분류 문제에 최소제곱을 그냥 쓰면 안 된다. 예측값이 1.7이나 −0.3 이 나오고, 멀리 떨어진 정답 샘플 하나가 결정경계를 끌어당긴다. 필요한 건 **확률을 내놓는 모델**이고, 그러려면 출력을 $[0,1]$ 로 눌러야 한다. 그 눌림쇠가 로지스틱 함수다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="16" width="560" height="187" fill="#FFF" stroke="#E1E7EC"/>
<line x1="40" y1="115" x2="600" y2="115" stroke="#9AAAB8" stroke-dasharray="3 3"/><text x="606" y="119" font-size="10.5" fill="#5E6B78">0.5</text>
<line x1="40" y1="170" x2="600" y2="170" stroke="#E1E7EC"/><line x1="40" y1="60" x2="600" y2="60" stroke="#E1E7EC"/>
<text x="34" y="174" text-anchor="end" font-size="10.5" fill="#5E6B78">0</text><text x="34" y="64" text-anchor="end" font-size="10.5" fill="#5E6B78">1</text>
<path d="M40,170 L60,170 C220,170 220,170 250,160 C270,148 280,72 300,64 C330,60 340,60 600,60" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<line x1="75" y1="203" x2="496" y2="16" stroke="#9AAAB8" stroke-width="1.8" stroke-dasharray="6 4"/>
<line x1="40" y1="190" x2="600" y2="29" stroke="#D6455D" stroke-width="2"/>
<g fill="#B7791F"><circle cx="96" cy="170" r="5"/><circle cx="124" cy="170" r="5"/><circle cx="152" cy="170" r="5"/><circle cx="180" cy="170" r="5"/><circle cx="208" cy="170" r="5"/><circle cx="236" cy="170" r="5"/></g>
<g fill="#3D4A8C"><circle cx="320" cy="60" r="5"/><circle cx="348" cy="60" r="5"/><circle cx="376" cy="60" r="5"/><circle cx="404" cy="60" r="5"/><circle cx="432" cy="60" r="5"/></g>
<g fill="#D6455D"><circle cx="544" cy="60" r="6"/><circle cx="572" cy="60" r="6"/><circle cx="600" cy="60" r="6"/></g>
<text x="572" y="84" text-anchor="middle" font-size="10.5" fill="#D6455D">멀리 있는 양성 3개 추가</text>
<g stroke-width="2"><line x1="273" y1="108" x2="273" y2="122" stroke="#9AAAB8"/><line x1="301" y1="108" x2="301" y2="122" stroke="#D6455D"/><line x1="278" y1="104" x2="278" y2="126" stroke="#1F8A4C"/></g>
<text x="240" y="138" text-anchor="end" font-size="10.5" fill="#5E6B78">최소제곱 경계 4.16</text>
<text x="306" y="138" font-size="10.5" fill="#D6455D">→ 4.66 로 밀림</text>
<text x="252" y="100" text-anchor="end" font-size="10.5" font-weight="700" fill="#166B3A">로지스틱 ≈ 4.25 그대로</text>
<g font-size="11.5" font-weight="700"><text x="470" y="140" fill="#D6455D">최소제곱 직선</text><text x="446" y="98" fill="#166B3A">시그모이드</text></g>
<text x="320" y="222" text-anchor="middle" font-size="11" fill="#5E6B78">x → (■ 음성 y=0, ● 양성 y=1)</text>
</svg>
<figcaption>0/1 라벨에 직선을 맞추면 이미 확실히 양성인 먼 점들이 "더 높게 맞추라"며 직선을 눕히고, 그 바람에 0.5 를 넘는 지점(결정경계)이 밀려 경계 근처의 양성을 놓친다. 시그모이드는 이미 1 에 가까운 점들에서 거의 평평하므로 그 점들이 경계를 끌지 못한다.</figcaption>
</figure>

## 1. 로그오즈 — 왜 하필 시그모이드인가

확률을 선형으로 모델링하면 0~1 범위를 벗어난다. 대신 **오즈(odds)의 로그**를 선형으로 놓는다. 여기서 **오즈**란 "일어날 확률 ÷ 안 일어날 확률"이다. 확률 0.75 면 오즈는 3, 즉 "3 대 1"이다. 확률은 0~1 에 갇혀 있지만 오즈는 0~무한대로 넓어지고, 여기에 로그를 씌우면 음수까지 포함해 자유로워진다.

$$\log\frac{p(x)}{1-p(x)} = w^\top x \;\Longleftrightarrow\; p(x) = \sigma(w^\top x) = \frac{1}{1+e^{-w^\top x}}$$

| 확률 $p$ | 오즈 $p/(1-p)$ | 로그오즈 |
|---|---|---|
| 0.5 | 1 | 0 |
| 0.9 | 9 | 2.20 |
| 0.99 | 99 | 4.60 |
| 0.01 | 1/99 | −4.60 |

로그오즈(로짓)는 $(-\infty,\infty)$ 를 자유롭게 오가므로 선형모델을 붙이기에 자연스럽다. **계수 해석**: $w_j$ 는 "$x_j$ 가 1 늘 때 로그오즈의 증가량"이고, $e^{w_j}$ 는 **오즈비(odds ratio)** 다. 의학·사회과학 논문이 오즈비를 보고하는 이유가 이것이다.

**오즈비를 확률로 착각하지 않기.** 흡연 여부의 계수가 $w=0.7$ 이면 오즈비는 $e^{0.7}\approx 2$ 다. 이것은 "확률이 2배"가 아니라 **"오즈가 2배"** 다.

| 기준 확률 | 기준 오즈 | 오즈 ×2 | 새 확률 | 확률로는 |
|---|---|---|---|---|
| 0.01 | 0.0101 | 0.0202 | 0.0198 | 약 2배 |
| 0.20 | 0.25 | 0.50 | 0.333 | 1.67배 |
| 0.50 | 1 | 2 | 0.667 | 1.33배 |
| 0.90 | 9 | 18 | 0.947 | 1.05배 |

드문 사건에서는 오즈비 ≈ 확률비지만, 기준 확률이 높아질수록 같은 오즈비가 확률로는 훨씬 작은 변화가 된다. "이 변수가 위험을 2배로 만든다"는 보고가 기준 확률이 높은 집단에서는 과장이 되는 이유다. 그리고 로지스틱 모델에서는 **한 변수의 효과가 확률 척도에서 다른 변수 값에 따라 달라진다**(시그모이드의 기울기가 위치마다 다르므로). 확률 척도의 효과를 보고하려면 평균 한계효과(average marginal effect)를 따로 계산한다.

### 더 깊은 이유 — 지수족

여기서 **지수족(exponential family)** 이란 가우시안·베르누이·포아송처럼 수식 형태가 공통된 틀을 갖는 분포들의 집합이다. 또 **베이즈 정리**란 "원인 → 결과" 확률을 알 때 그것을 뒤집어 "결과 → 원인" 확률을 구하는 공식이고, 그렇게 구한 것이 **사후확률(posterior)** 이다.

각 클래스의 데이터 분포가 지수족에 속하기만 하면, 베이즈 정리로 뒤집었을 때 사후확률이 **항상** 시그모이드 형태로 나온다.

$$P(y=1\mid x)=\frac{P(x\mid 1)P(1)}{P(x\mid1)P(1)+P(x\mid0)P(0)} = \sigma\!\left(\log\frac{P(x\mid1)P(1)}{P(x\mid0)P(0)}\right)$$

시그모이드는 임의로 고른 함수가 아니라 **베이즈 정리의 필연**이다.

## 2. 손실: 교차엔트로피

$$\mathcal{L}(w) = -\sum_i\left[y_i\log p_i + (1-y_i)\log(1-p_i)\right],\qquad p_i=\sigma(w^\top x_i)$$

여기서 **교차엔트로피(cross entropy)** 란 "모델이 말한 확률이 실제 정답과 얼마나 어긋났는지"를 재는 손실이다. 정답 클래스에 낮은 확률을 준 만큼 벌점이 커진다. 이는 앞 장에서 본 베르누이 분포(성공/실패 두 가지 결과) 우도의 음의 로그와 같다.

기울기를 구하면 놀랍도록 깔끔하다.

$$\nabla_w\mathcal{L} = \sum_i (p_i - y_i)\,x_i = X^\top(p-y)$$

선형회귀의 $X^\top(\hat y-y)$ 와 **형태가 완전히 같다.** 이는 우연이 아니라 지수족 + 정준연결함수(canonical link)의 일반 성질이다(GLM 이론).

### 왜 MSE 를 쓰면 안 되는가

시그모이드에 MSE 를 쓰면 기울기에 $\sigma'(z)=\sigma(z)(1-\sigma(z))$ 가 곱해진다. 예측이 크게 틀렸을 때($z$ 가 아주 크거나 작을 때) $\sigma'\approx 0$ 이라 **가장 틀렸을 때 학습이 가장 느려진다.** 교차엔트로피는 이 항이 정확히 상쇄되어 소거된다. 게다가 시그모이드+MSE 는 비볼록, 시그모이드+CE 는 볼록이다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="60" y="30" width="280" height="160" fill="#FDF1F3" opacity=".6"/>
<text x="200" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">크게 틀린 구간 (정답 y=1 인데 z ≪ 0)</text>
<line x1="60" y1="190" x2="620" y2="190" stroke="#9AAAB8"/><line x1="340" y1="30" x2="340" y2="196" stroke="#9AAAB8"/>
<path d="M60,40 74,41 88,41 102,41 116,41 130,42 144,42 158,43 172,44 186,45 200,47 214,49 228,52 242,56 256,61 270,67 284,75 298,83 312,93 326,104 340,115 354,126 368,137 382,147 396,155 410,163 424,169 438,174 452,178 466,181 480,183 494,185 508,186 522,187 536,188 550,188 564,189 578,189 592,189 606,189 620,190" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<path d="M60,189 74,189 88,189 102,188 116,188 130,187 144,186 158,184 172,182 186,180 200,177 214,173 228,169 242,164 256,159 270,153 284,149 298,146 312,146 326,148 340,152 354,159 368,166 382,172 396,178 410,182 424,185 438,187 452,188 466,189 480,189 494,190 620,190" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<text x="392" y="66" font-size="12" font-weight="700" fill="#166B3A">교차엔트로피: |∂L/∂z| = 1 − σ(z) → 1</text>
<text x="420" y="120" font-size="12" font-weight="700" fill="#D6455D">MSE: σ′(z) 가 곱해져 → 0 (왼쪽 끝)</text>
<text x="308" y="136" text-anchor="end" font-size="10.5" fill="#D6455D">최대 0.30</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="60" y="206">−6</text><text x="200" y="206">−3</text><text x="340" y="206">0</text><text x="480" y="206">3</text><text x="620" y="206">6</text><text x="340" y="224">로짓 z = wᵀx (정답 y = 1)</text></g>
<text x="56" y="44" text-anchor="end" font-size="10.5" fill="#5E6B78">1</text><text x="56" y="194" text-anchor="end" font-size="10.5" fill="#5E6B78">0</text>
</svg>
<figcaption>세로축은 로짓에 대한 기울기의 크기. 교차엔트로피는 틀릴수록 기울기가 커져 빠르게 고쳐지고, 시그모이드에 MSE 를 붙이면 크게 틀린 샘플(왼쪽)에서 기울기가 거의 0 이 되어 "확신을 갖고 틀린" 상태에서 빠져나오지 못한다.</figcaption>
</figure>

## 3. 최적화

여기서 **헤시안(Hessian)** 이란 함수의 2차 미분을 모아 놓은 행렬로, 손실면이 어느 방향으로 얼마나 휘어 있는지를 알려 준다.

$$H = X^\top S X,\qquad S=\operatorname{diag}(p_i(1-p_i))\succeq 0$$

헤시안이 항상 0 이상이라는 것은 손실면이 그릇 모양(**볼록**)이라는 뜻이다. 그래서 **지역최소**(주변보다 낮은 지점)가 곧 **전역최소**(전체에서 가장 낮은 지점)가 되어, 어디서 시작하든 같은 답에 도달한다.

**뉴턴법**(기울기뿐 아니라 휘어진 정도까지 이용해 한 번에 크게 이동하는 최적화 방법)을 적용하면

$$w^{(t+1)} = w^{(t)} + (X^\top SX)^{-1}X^\top(y-p)$$

이는 가중최소제곱을 반복하는 형태로 정리되어 **IRLS(Iteratively Reweighted Least Squares)** 라 부른다. $p_i\approx0.5$ 인(경계 근처의 애매한) 샘플이 가장 큰 가중치를 받는다 — 결정경계 근처 데이터가 학습을 지배한다는 뜻이다.

> **완전분리(perfect separation) 문제**: 여기서 **초평면(hyperplane)** 이란 2차원에서는 직선, 3차원에서는 평면에 해당하는 "공간을 둘로 가르는 경계"다. 데이터가 초평면으로 완벽히 나뉘면 가중치를 키울수록 우도가 계속 커져서 최대우도추정이 무한대로 발산한다. 계수와 표준오차가 터무니없이 커진다. 처방은 $L_2$ 정규화(또는 Firth 보정)이며, 이는 실무에서 항상 정규화된 로지스틱을 쓰는 이유다.

## 4. 다중분류 — 소프트맥스

$$P(y=k\mid x) = \frac{\exp(w_k^\top x)}{\sum_{j=1}^K\exp(w_j^\top x)}$$

여기서 **소프트맥스(softmax)** 란 여러 개의 점수를 "모두 양수이고 합이 1 인 확률"로 바꿔 주는 함수다. 지수함수를 씌워 양수로 만든 뒤 전체 합으로 나누는 것이 전부다.

- **평행이동 불변**: 모든 $w_k$ 에 같은 벡터를 더해도 확률이 동일 → 파라미터가 과잉이라 한 클래스를 기준으로 고정하거나 정규화로 유일성을 준다.
- **수치 안정성**: 항상 최댓값을 빼고 계산한다($\text{logsumexp}$ 트릭). 안 그러면 $e^{1000}$ 에서 오버플로.
- 손실은 $-\log P(y=y_i\mid x_i)$, 기울기는 다시 $\sum_i(p_i - e_{y_i})x_i^\top$ 형태.

### 다중분류 전략 비교

| 전략 | 모델 수 | 특징 |
|---|---|---|
| 소프트맥스(다항) | 1 | 확률이 합 1, 상호배타 가정에 자연스러움 |
| OvR (one-vs-rest) | $K$ | 단순, 확률 정규화 필요, 클래스 불균형 유발 |
| OvO (one-vs-one) | $K(K-1)/2$ | 각 모델은 작지만 개수 폭증, SVM 에서 흔함 |
| 다중라벨 | $K$ 개 시그모이드 | **상호배타가 아닐 때** — 소프트맥스를 쓰면 안 됨 |

"이미지에 개와 고양이가 동시에 있을 수 있다"면 소프트맥스가 아니라 시그모이드 $K$개다. 이 선택 실수는 실무에서 매우 흔하다.

## 5. 확률 보정 (calibration)

여기서 **보정(calibration)** 이란 모델이 말한 확률이 실제 빈도와 일치하도록 맞추는 작업이다. 모델이 "0.8"이라고 말한 사례들을 모아 보면 실제로 80% 가 맞아야 쓸모가 있다. 신뢰도-정확도 곡선(reliability diagram)으로 확인한다.

| 모델 | 보정 경향 |
|---|---|
| 로지스틱 회귀 | 대체로 잘 보정됨(로그손실을 직접 최소화하므로) |
| 나이브베이즈 | 극단으로 몰림(독립 가정 위반이 확률을 부풀림) |
| SVM | 확률이 아예 없음 → 후처리 필요 |
| 랜덤포레스트 | 0·1 근처를 회피(평균화 때문) |
| 심층 신경망 | **과신(overconfident)** — 현대 대형 모델의 고질적 문제 |

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="180" y="20" width="200" height="180" fill="#FFF" stroke="#9AAAB8"/>
<line x1="180" y1="200" x2="380" y2="20" stroke="#9AAAB8" stroke-dasharray="5 4"/>
<g fill="#C9D3F0" stroke="#FFF"><rect x="180" y="191" width="20" height="9"/><rect x="200" y="173" width="20" height="27"/><rect x="220" y="160" width="20" height="40"/><rect x="240" y="146" width="20" height="54"/><rect x="260" y="133" width="20" height="67"/><rect x="280" y="124" width="20" height="76"/><rect x="300" y="110" width="20" height="90"/><rect x="320" y="101" width="20" height="99"/><rect x="340" y="92" width="20" height="108"/><rect x="360" y="83" width="20" height="117"/></g>
<polyline points="190,191 210,173 230,160 250,146 270,133 290,124 310,110 330,101 350,92 370,83" fill="none" stroke="#D6455D" stroke-width="2.2"/>
<g fill="#D6455D"><circle cx="330" cy="101" r="3.5"/><circle cx="370" cy="83" r="3.5"/></g>
<path d="M372,83 L372,29" stroke="#D6455D" stroke-width="1.5" stroke-dasharray="3 3"/>
<text x="390" y="54" font-size="11.5" font-weight="700" fill="#D6455D">"95% 확신"이라고 한 것 중</text>
<text x="390" y="72" font-size="11.5" font-weight="700" fill="#D6455D">실제로 맞은 건 65%</text>
<text x="390" y="100" font-size="11" fill="#5E6B78">← 대각선 아래 = 과신(overconfident)</text>
<text x="300" y="44" text-anchor="end" font-size="10.5" fill="#5E6B78">완벽한 보정</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="180" y="214">0</text><text x="380" y="214">1</text><text x="280" y="226">모델이 말한 확률 (구간별)</text></g>
<text x="168" y="110" text-anchor="end" font-size="10.5" fill="#5E6B78">실제 양성 비율</text>
</svg>
<figcaption>신뢰도 다이어그램: 예측 확률을 10 개 구간으로 나누고, 각 구간에서 실제 양성 비율을 막대로 그린다. 대각선에 붙어 있으면 보정이 잘 된 것이고, 대각선 아래로 처지면 모델이 실제보다 자신만만한 것이다(현대 신경망의 전형적인 모습).</figcaption>
</figure>

**한 숫자로 요약하면 ECE(Expected Calibration Error)** 다. 구간별로 |말한 확률 − 실제 비율| 을 표본 수로 가중평균한다.

```python
import numpy as np

def ece(y_true, prob, n_bins=10):
    edges = np.linspace(0, 1, n_bins + 1)
    idx = np.clip(np.digitize(prob, edges) - 1, 0, n_bins - 1)
    total = 0.0
    for b in range(n_bins):
        m = idx == b
        if m.any():
            total += m.mean() * abs(prob[m].mean() - y_true[m].mean())
    return total
```

**온도 스케일링은 이렇게 간단하다.** 검증셋에서 로짓을 $T$ 로 나눈 뒤 로그손실이 최소가 되는 $T$ 하나만 찾는다. $T>1$ 이면 확률이 0.5 쪽으로 누그러지고(과신 교정), argmax 는 바뀌지 않으므로 정확도는 그대로다.

```python
from scipy.optimize import minimize_scalar
from scipy.special import log_softmax

def fit_temperature(logits_val, y_val):
    nll = lambda T: -log_softmax(logits_val / T, axis=1)[np.arange(len(y_val)), y_val].mean()
    return minimize_scalar(nll, bounds=(0.05, 10), method="bounded").x
```

보정 기법:
- **플랫 스케일링**: 점수 $s$ 에 1차원 로지스틱 $\sigma(as+b)$ 를 검증셋에서 적합
- **아이소토닉 회귀**: 단조 비모수 적합, 데이터가 많을 때 유리
- **온도 스케일링**: 로짓을 $z/T$ 로 나눔. 파라미터 1개라 정확도를 바꾸지 않으면서 신경망 보정에 표준으로 쓰임

**보정은 반드시 학습에 쓰지 않은 데이터에서** 해야 한다. 훈련셋에서 보정하면 이미 과적합된 확률을 그대로 승인하게 된다.

## 6. 임계값은 학습의 일부가 아니다

$p>0.5$ 로 자르는 것은 관습일 뿐이다. 오분류 비용이 비대칭이면 최적 임계값은

$$p^* = \frac{C_{FP}}{C_{FP}+C_{FN}}$$

여기서 **FP(거짓 양성)** 는 아닌데 맞다고 한 경우, **FN(거짓 음성)** 은 맞는데 아니라고 놓친 경우다. 암 진단에서 놓침(FN) 비용이 오경보(FP)의 9 배라면 임계값은 0.1 이 된다. **모델은 확률만 내놓고, 임계값은 비용 구조가 정한다.** 불균형 데이터에서 "정확도가 낮다"며 모델을 바꾸기 전에 임계값부터 조정해야 하는 이유다(4장 참고).

## 정리

- 확률이 아니라 **로그오즈를 선형**으로 모델링 → 시그모이드. 지수족 가정에서 필연적으로 유도된다.
- 0/1 에 최소제곱을 쓰면 **이미 맞힌 먼 점**이 경계를 끌어간다. 시그모이드는 그 점들에서 평평하다.
- 계수의 지수 $e^{w_j}$ 는 **오즈비** — 확률비가 아니다(기준 확률이 높을수록 차이가 커진다).
- 손실은 교차엔트로피. 기울기 $X^\top(p-y)$ 는 선형회귀와 동형. MSE 는 기울기 소실과 비볼록성 때문에 부적절.
- 볼록 → 전역최적. 뉴턴법 = IRLS. **완전분리 시 발산하므로 정규화 필수.**
- 다중분류는 소프트맥스, **상호배타가 아니면 시그모이드 $K$개.**
- 확률의 신뢰도는 별도 문제 — 온도 스케일링 등으로 **홀드아웃에서 보정**한다.
- 임계값 0.5 는 관습이며 비용비 $C_{FP}/(C_{FP}+C_{FN})$ 가 정답이다.
