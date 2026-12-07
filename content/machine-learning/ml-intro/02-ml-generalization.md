---
id: ml-generalization
title: "일반화 — 왜 훈련오차를 믿으면 안 되는가"
level: core
minutes: 38
tags: ["일반화", "과적합", "VC차원", "정규화"]
prereq: [ml-formulation]
summary: "훈련오차와 시험오차의 간극을 지배하는 것들"
---

> 학습을 마친 모델의 훈련 정확도가 100%다. 좋은 소식인가? **아무 정보도 아니다.** 훈련 데이터를 통째로 외운 표(lookup table)도 훈련 정확도는 100%이고 새 데이터에서는 무작위 수준이다. 우리가 알고 싶은 건 항상 $R(\hat f)$ 인데 손에 쥔 건 $\hat R_n(\hat f)$ 뿐이다.

## 1. 일반화 간극

$$\text{gap} = R(\hat f) - \hat R_n(\hat f)$$

**고정된** 함수 $f$ 하나에 대해서라면, $\hat R_n(f)$ 는 $R(f)$ 의 불편추정량이고 대수의 법칙으로 수렴한다. 문제는 $\hat f$ 가 **그 데이터를 보고 고른 함수**라는 것이다. 데이터에 맞춰 고른 함수의 성능을 같은 데이터로 재면 낙관적으로 편향된다.

> 1000명에게 동전을 10번씩 던지게 하고 "가장 앞면이 많이 나온 사람"을 뽑으면 그 사람은 10번 중 9번쯤 앞면이 나왔을 것이다. 그를 "동전 던지기 실력자"라고 부르면 안 된다. **선택이 곧 편향**이다. ERM 이 하는 일이 정확히 이 선택이다.

그래서 우리는 한 함수가 아니라 **가설공간 전체에 대한 균등 상계**가 필요하다.

$$R(\hat f) \le \hat R_n(\hat f) + \underbrace{\sup_{f\in\mathcal{F}}\left|R(f)-\hat R_n(f)\right|}_{\mathcal{F}\text{ 가 클수록 커진다}}$$

## 2. 복잡도를 재는 방법들

### VC 차원

여기서 **VC 차원**이란 "이 모델이 얼마나 제멋대로 데이터를 맞출 수 있는가"를 재는 숫자다. 점 $d$ 개에 정답을 어떻게 붙이든($2^d$ 가지 경우 전부) 다 맞출 수 있으면 VC 차원이 $d$ 이상이다. 이때 "다 맞출 수 있다"를 **산산조각 낸다(shatter)** 고 표현한다. 숫자가 클수록 모델이 유연하고, 유연할수록 외우기도 쉬워 과적합 위험이 커진다.

- 2차원 평면의 선형분류기: VC = 3 (일반적으로 $\mathbb{R}^d$ 에서 $d+1$)
- 축평행 사각형: VC = 4

<figure>
<svg width="680" viewBox="0 0 680 206" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="205" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">점 3개: 8가지 라벨 모두 직선 하나로 분리된다 (4가지만 표시)</text>
<g fill="#FFF" stroke="#E1E7EC"><rect x="10" y="36" width="92" height="96" rx="6"/><rect x="112" y="36" width="92" height="96" rx="6"/><rect x="214" y="36" width="92" height="96" rx="6"/><rect x="316" y="36" width="92" height="96" rx="6"/></g>
<g stroke="#22303C" stroke-width="1.5"><line x1="120" y1="60" x2="165" y2="130"/><line x1="216" y1="82" x2="304" y2="82"/><line x1="356" y1="128" x2="384" y2="40"/></g>
<g font-size="11" font-weight="700" text-anchor="middle" fill="#FFF">
<circle cx="35" cy="100" r="9" fill="#1F8A4C"/><text x="35" y="104">+</text><circle cx="75" cy="100" r="9" fill="#1F8A4C"/><text x="75" y="104">+</text><circle cx="55" cy="62" r="9" fill="#1F8A4C"/><text x="55" y="66">+</text>
<circle cx="137" cy="100" r="9" fill="#1F8A4C"/><text x="137" y="104">+</text><circle cx="177" cy="100" r="9" fill="#D6455D"/><text x="177" y="104">−</text><circle cx="157" cy="62" r="9" fill="#D6455D"/><text x="157" y="66">−</text>
<circle cx="239" cy="100" r="9" fill="#D6455D"/><text x="239" y="104">−</text><circle cx="279" cy="100" r="9" fill="#D6455D"/><text x="279" y="104">−</text><circle cx="259" cy="62" r="9" fill="#1F8A4C"/><text x="259" y="66">+</text>
<circle cx="341" cy="100" r="9" fill="#1F8A4C"/><text x="341" y="104">+</text><circle cx="381" cy="100" r="9" fill="#D6455D"/><text x="381" y="104">−</text><circle cx="361" cy="62" r="9" fill="#1F8A4C"/><text x="361" y="66">+</text>
</g>
<text x="205" y="152" text-anchor="middle" font-size="11" fill="#5E6B78">어떤 라벨을 붙여도 맞출 수 있다 = 산산조각 낸다(shatter)</text>
<line x1="424" y1="14" x2="424" y2="196" stroke="#E1E7EC"/>
<text x="548" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">점 4개 (XOR 배치)</text>
<g stroke="#D6455D" stroke-width="1.3" stroke-dasharray="4 3"><line x1="450" y1="104" x2="650" y2="104"/><line x1="548" y1="36" x2="548" y2="176"/><line x1="456" y1="168" x2="640" y2="40"/></g>
<g font-size="11" font-weight="700" text-anchor="middle" fill="#FFF">
<circle cx="490" cy="60" r="10" fill="#1F8A4C"/><text x="490" y="64">+</text><circle cx="606" cy="60" r="10" fill="#D6455D"/><text x="606" y="64">−</text>
<circle cx="490" cy="148" r="10" fill="#D6455D"/><text x="490" y="152">−</text><circle cx="606" cy="148" r="10" fill="#1F8A4C"/><text x="606" y="152">+</text>
</g>
<text x="548" y="194" text-anchor="middle" font-size="11" fill="#D6455D">어떤 직선을 그어도 한쪽에 +, − 가 섞인다</text>
</svg>
<figcaption>평면의 직선은 3개의 점은 어떻게 라벨을 붙여도 나눌 수 있지만, 4개의 점은 나눌 수 없는 라벨링이 반드시 존재한다(4점의 어떤 배치든 마찬가지). 그래서 2차원 선형분류기의 VC 차원은 3 이다.</figcaption>
</figure>

**VC 차원이 "파라미터 수"와 같지 않은 예.** $f(x)=\operatorname{sign}(\sin(\omega x))$ 는 파라미터가 $\omega$ 하나뿐인데 VC 차원이 **무한대**다. 진동수를 충분히 높이면 직선 위의 어떤 점 집합이든 원하는 라벨대로 맞출 수 있기 때문이다. 반대로 파라미터가 백만 개여도 대부분 0 근처로 묶여 있으면 실제 표현력은 작다. **표현력은 파라미터 개수가 아니라 "얼마나 제멋대로 휘어질 수 있는가"** 이고, 이것이 아래의 라데마허 복잡도가 노름을 보는 이유다.

$$R(f)\le \hat R_n(f) + O\!\left(\sqrt{\frac{d_{VC}\log n + \log(1/\delta)}{n}}\right)$$

읽는 법: **표본이 많을수록($\sqrt{n}$ 로) 줄고, 가설공간이 복잡할수록 늘어난다.** "파라미터 수의 몇 배쯤 데이터가 필요하다"는 경험칙이 여기서 나온다.

### 라데마허 복잡도

$$\hat{\mathfrak{R}}_n(\mathcal{F}) = \mathbb{E}_\sigma\left[\sup_{f\in\mathcal{F}}\frac{1}{n}\sum_i \sigma_i f(x_i)\right],\quad \sigma_i\in\{\pm1\}\ \text{균등}$$

여기서 **라데마허 복잡도**란 "정답을 동전 던지듯 아무렇게나 붙인 데이터를 이 모델이 얼마나 잘 따라가는가"를 재는 값이다. 아무 의미 없는 라벨까지 잘 맞춘다면 그 모델은 진짜 패턴이 아니라 외우는 능력이 큰 것이다.

VC 차원과 달리 데이터 분포와 함수의 크기(노름)를 반영해서, 파라미터 수보다 실제 표현력을 잘 잡는다. 참고로 **노름(norm)** 이란 벡터의 길이를 재는 값으로, 여기서는 가중치가 얼마나 큰지를 뜻한다. 정규화가 왜 먹히는지가 여기서 설명된다 — 가중치 노름을 제한하면 라데마허 복잡도가 줄어든다.

> 유명한 실험(Zhang et al., 2017): 이미지넷 라벨을 **완전히 무작위로 섞어도** 심층망은 훈련오차 0을 달성한다. 즉 신경망의 라데마허 복잡도는 사실상 1에 가깝다. 그런데도 진짜 라벨에서는 일반화한다. **고전 이론만으로는 딥러닝의 일반화를 설명하지 못한다**는 문제 제기의 출발점이다.

## 3. 편향-분산 분해

제곱손실, $y=g(x)+\varepsilon$, $\mathbb{E}[\varepsilon]=0,\operatorname{Var}(\varepsilon)=\sigma^2$ 일 때 훈련셋 $D$ 에 대한 기댓값으로:

$$\mathbb{E}_D\left[(y-\hat f_D(x))^2\right] = \underbrace{\left(g(x)-\mathbb{E}_D[\hat f_D(x)]\right)^2}_{\text{편향}^2} + \underbrace{\operatorname{Var}_D(\hat f_D(x))}_{\text{분산}} + \underbrace{\sigma^2}_{\text{잡음}}$$

여기서 **편향(bias)** 이란 여러 번 학습시켜 평균을 내도 정답에서 체계적으로 빗나가는 정도이고, **분산(variance)** 이란 훈련 데이터가 조금만 달라져도 결과가 크게 흔들리는 정도다. 둘은 서로 반대 방향으로 움직여서, 하나를 줄이면 다른 하나가 늘어나는 것이 이 분해의 핵심이다.

| | 편향 | 분산 |
|---|---|---|
| 의미 | 평균적으로 빗나간 정도 | 데이터가 바뀌면 흔들리는 정도 |
| 큰 경우 | 과소적합 | 과적합 |
| 증상 | 훈련·검증 오차 둘 다 높음 | 훈련은 낮고 검증은 높음 |
| 처방 | 모델 확장, 특징 추가 | 데이터 추가, 정규화, 앙상블 |

**데이터를 늘리면 분산만 줄고 편향은 그대로**라는 점이 중요하다. 훈련오차가 이미 높다면 데이터를 백만 개 더 모아도 소용없다. 학습곡선(training curve)에서 두 곡선이 **높은 위치에서 붙어 있으면** 편향 문제, **벌어져 있으면** 분산 문제다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="180" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">편향이 큰 경우 (과소적합)</text>
<text x="510" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">분산이 큰 경우 (과적합)</text>
<g stroke="#9AAAB8"><line x1="40" y1="180" x2="320" y2="180"/><line x1="40" y1="30" x2="40" y2="180"/><line x1="370" y1="180" x2="650" y2="180"/><line x1="370" y1="30" x2="370" y2="180"/></g>
<g stroke="#1F8A4C" stroke-dasharray="6 4" stroke-width="1.3"><line x1="40" y1="158" x2="320" y2="158"/><line x1="370" y1="150" x2="650" y2="150"/></g>
<text x="316" y="172" text-anchor="end" font-size="10.5" fill="#166B3A">목표 오차</text><text x="376" y="145" font-size="10.5" fill="#166B3A">목표 오차</text>
<path d="M40,169 54,157 68,147 82,140 96,134 110,130 124,126 138,124 152,121 166,120 180,119 194,118 208,117 222,116 236,116 250,115 264,115 278,115 292,115 306,114 320,114" fill="none" stroke="#3D4A8C" stroke-width="2.2"/>
<path d="M40,41 54,56 68,67 82,76 96,83 110,88 124,93 138,96 152,98 166,100 180,102 194,103 208,104 222,105 236,105 250,106 264,106 278,106 292,107 306,107 320,107" fill="none" stroke="#D6455D" stroke-width="2.2"/>
<path d="M370,176 440,173 510,171 580,169 650,167" fill="none" stroke="#3D4A8C" stroke-width="2.2"/>
<path d="M370,48 384,60 398,70 412,80 426,88 440,95 454,101 468,107 482,112 496,116 510,120 524,124 538,127 552,129 566,132 580,134 594,136 608,137 622,139 636,140 650,141" fill="none" stroke="#D6455D" stroke-width="2.2"/>
<g font-size="11" font-weight="700"><text x="200" y="98" fill="#D6455D">검증</text><text x="200" y="134" fill="#3D4A8C">훈련</text><text x="560" y="124" fill="#D6455D">검증</text><text x="588" y="164" fill="#3D4A8C">훈련</text></g>
<text x="180" y="62" text-anchor="middle" font-size="11" fill="#5E6B78">둘이 높은 곳에서 붙었다</text>
<line x1="642" y1="141" x2="642" y2="167" stroke="#B7791F" stroke-width="2"/><text x="626" y="96" text-anchor="end" font-size="11" fill="#8A4B12">간극이 크고</text><text x="626" y="110" text-anchor="end" font-size="11" fill="#8A4B12">아직 줄고 있다</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="180" y="196">훈련 데이터 크기 →</text><text x="510" y="196">훈련 데이터 크기 →</text></g>
<text x="180" y="220" text-anchor="middle" font-size="11.5" fill="#D6455D">데이터 추가 ✗ → 모델 키우기·특징 추가</text>
<text x="510" y="220" text-anchor="middle" font-size="11.5" fill="#166B3A">데이터 추가 ✓ · 정규화 · 앙상블</text>
</svg>
<figcaption>세로축은 오차. 왼쪽은 데이터를 아무리 늘려도 두 곡선이 목표선 위에서 수평이 된다. 오른쪽은 검증 곡선이 아직 내려가는 중이라 데이터가 늘면 간극이 계속 줄어든다.</figcaption>
</figure>

**직접 그려 보는 코드.** 훈련 크기를 바꿔 가며 교차검증 점수를 재면 위 그림이 나온다.

```python
import numpy as np
from sklearn.model_selection import learning_curve

sizes, tr, va = learning_curve(
    model, X, y, cv=5, scoring="neg_log_loss",
    train_sizes=np.linspace(0.1, 1.0, 8), shuffle=True, random_state=0,
)
tr_err, va_err = -tr.mean(axis=1), -va.mean(axis=1)
for n, a, b in zip(sizes, tr_err, va_err):
    print(f"n={n:6d}  train={a:.3f}  valid={b:.3f}  gap={b - a:.3f}")
```

> **마지막 두 점의 기울기를 본다.** 검증 오차가 아직 눈에 띄게 내려가고 있으면 데이터를 더 모을 가치가 있다. 이미 평평하면 데이터 수집에 쓸 예산을 모델·특징 쪽으로 돌린다. 이 그래프 하나가 "라벨 1만 개를 더 사야 하나요?"라는 질문에 답한다.

### 이중하강 (double descent)

고전 이론은 복잡도-오차 곡선이 U자라고 말한다. 그런데 파라미터 수가 표본 수를 넘어서면($p>n$) 시험오차가 **다시 떨어진다.**

<figure>
<svg width="680" viewBox="0 0 680 232" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="70" y="24" width="224" height="166" fill="#FBF7EE" opacity=".7"/><rect x="294" y="24" width="336" height="166" fill="#E4E8F8" opacity=".5"/>
<text x="182" y="40" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">고전 영역 (p &lt; n)</text><text x="462" y="40" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">과잉파라미터 영역 (p &gt; n)</text>
<line x1="70" y1="190" x2="630" y2="190" stroke="#9AAAB8"/><line x1="70" y1="24" x2="70" y2="190" stroke="#9AAAB8"/>
<line x1="294" y1="24" x2="294" y2="196" stroke="#D6455D" stroke-width="1.5" stroke-dasharray="5 3"/>
<path d="M81,78 92,90 104,100 115,108 126,115 137,120 148,124 160,127 171,130 182,131 193,132 204,132 216,131 227,130 238,127 249,122 260,116 272,106 283,89 294,81 305,106 316,120 328,129 339,136 350,141 361,144 372,147 384,150 395,152 406,154 417,155 428,157 440,158 451,159 462,160 473,161 484,161 496,162 507,163 518,164 529,164 540,165 552,165 563,166 574,166 585,167 596,167 608,168 619,168 630,168" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<path d="M81,99 92,106 104,114 115,121 126,128 137,134 148,140 160,146 171,152 182,157 193,162 204,167 216,172 227,176 238,179 249,182 260,185 272,188 283,189 294,190 630,190" fill="none" stroke="#3D4A8C" stroke-width="2.2"/>
<circle cx="199" cy="132" r="5" fill="#B7791F"/><text x="199" y="152" text-anchor="middle" font-size="10.5" fill="#8A4B12">고전적 최적점</text>
<text x="300" y="66" font-size="11" fill="#D6455D">보간 임계점 p ≈ n</text>
<circle cx="630" cy="168" r="5" fill="#1F8A4C"/><text x="626" y="156" text-anchor="end" font-size="10.5" fill="#166B3A">U 의 바닥보다 낮아진다</text>
<g font-size="11.5" font-weight="700"><text x="110" y="70" fill="#D6455D">시험 오차</text><text x="90" y="162" fill="#3D4A8C">훈련 오차</text></g>
<text x="350" y="208" text-anchor="middle" font-size="11" fill="#5E6B78">모델 복잡도 (파라미터 수 p) →</text>
<text x="350" y="226" text-anchor="middle" font-size="10.5" fill="#5E6B78">훈련 오차가 0 이 되는 순간(임계점)이 가장 위험하고, 그 너머에서는 "맞추는 해" 중 가장 매끄러운 것이 선택된다</text>
</svg>
<figcaption>모식도다. 왼쪽 절반만 보면 교과서의 U 자 곡선이고, 임계점을 넘어 오른쪽까지 보면 시험 오차가 두 번째로 내려간다. 실제로 이 봉우리가 얼마나 높은지는 잡음 수준과 정규화 강도에 따라 크게 달라진다(정규화가 충분하면 봉우리가 거의 사라진다).</figcaption>
</figure>

- $p\approx n$ (**보간 임계점** — 파라미터 수가 데이터 수와 비슷해져 훈련 데이터를 겨우 딱 맞출 수 있게 되는 지점): 여유가 없어 해가 극도로 불안정 → 오차 최대
- $p\gg n$: 데이터를 맞추는 해가 무수히 많아지고, 경사하강법이 그중 **최소노름에 가까운 해**(가중치가 가장 작은 해)를 고른다 → **암묵적 정규화**

여기서 **암묵적 정규화(implicit regularization)** 란 벌점을 명시적으로 넣지 않았는데도 최적화 알고리즘 자체가 단순한 해를 선호하는 현상이다. 그래서 파라미터가 아무리 많아도 실제로 선택되는 해는 얌전한 쪽이 된다.

과잉파라미터 모델이 잘 되는 이유는 "파라미터가 많아서"가 아니라 **최적화 알고리즘이 좋은 해를 골라주기 때문**이다. 이것이 딥러닝 일반화 이론의 현재 주요 관점이다.

## 4. 정규화 — 가설공간을 부드럽게 좁히기

$$\min_f\ \hat R_n(f) + \lambda\,\Omega(f)$$

$\mathcal{F}$ 를 딱 잘라 좁히는 대신 **복잡한 $f$ 에 벌점**을 준다. $\lambda$ 가 편향-분산 손잡이다.

| 방법 | 형태 | 효과 |
|---|---|---|
| $L_2$ (릿지) | $\|w\|_2^2$ | 계수 축소, 가우시안 사전분포와 등가 |
| $L_1$ (라쏘) | $\|w\|_1$ | **희소해**, 변수 선택, 라플라스 사전분포 |
| 조기종료 | 반복 제한 | $L_2$ 와 유사한 효과 |
| 드롭아웃 | 확률적 마스킹 | 앙상블 근사 |
| 데이터 증강 | 불변성 주입 | 가장 효과적인 정규화인 경우가 많음 |

여기서 **사전분포(prior)** 란 데이터를 보기 전에 "가중치가 대충 이럴 것 같다"고 미리 갖는 믿음이고, **MAP 추정(Maximum A Posteriori)** 이란 그 믿음과 데이터를 함께 고려해 가장 그럴듯한 값을 고르는 방법이다. 이 관점에서 보면 정규화항은 사전분포와 같은 것이다.

$$\arg\max_w p(w\mid D) = \arg\min_w \underbrace{-\log p(D\mid w)}_{\text{손실}} \underbrace{- \log p(w)}_{\text{정규화}}$$

$L_2$ 는 $w\sim\mathcal{N}(0,\tau^2)$, $L_1$ 은 라플라스 사전분포에 정확히 대응한다. **"큰 가중치를 싫어한다"는 믿음을 명시하는 것**이 정규화다.

## 5. 진짜 위험 요소: 분포 이동

지금까지 모든 이론은 **훈련과 시험이 같은 $P$ 에서 온다**는 i.i.d. 가정 위에 있다. 여기서 **i.i.d.** 란 independent and identically distributed 의 약자로, "데이터가 서로 영향을 주지 않고(독립) 모두 같은 규칙에서 뽑혔다(동일 분포)"는 뜻이다.

그런데 실무에서 모델이 무너지는 1순위 원인이 바로 이 가정이 깨지는 것이다. 이를 **분포 이동(distribution shift)** 이라 하며, 학습할 때 본 데이터와 실제로 만나는 데이터가 달라지는 현상이다.

| 유형 | 무엇이 바뀌나 | 예 |
|---|---|---|
| 공변량 이동 | $P(x)$ 바뀜, $P(y\mid x)$ 유지 | 카메라 교체, 계절 변화 |
| 라벨 이동 | $P(y)$ 바뀜 | 유행병 유병률 변화 |
| 개념 이동 | $P(y\mid x)$ 자체가 바뀜 | 사기 수법 진화, 사용자 취향 변화 |

특히 예측이 세상에 영향을 주는 경우(추천, 신용평가) **모델이 스스로 분포를 바꾼다**. 이때는 성능 저하가 아니라 피드백 루프를 봐야 한다. 시험셋 성능은 이 문제에 대해 아무 말도 해주지 않는다 — 시간 기반 분할과 지속 모니터링이 유일한 방어다.

## 정리

- 데이터를 보고 고른 함수를 같은 데이터로 평가하면 **낙관 편향**이 생긴다. 그래서 가설공간 전체의 균등 상계가 필요하다.
- VC 차원·라데마허 복잡도가 $\mathcal{F}$ 의 크기를 재고, 간극은 대략 $\sqrt{\text{복잡도}/n}$ 로 줄어든다.
- 제곱손실 오차 = **편향² + 분산 + 잡음.** 데이터 추가는 분산만 줄인다.
- **학습곡선**: 높은 곳에서 붙으면 편향(모델을 키운다), 벌어진 채 내려가면 분산(데이터를 늘린다).
- VC 차원은 파라미터 수가 아니라 **"얼마나 제멋대로 휠 수 있는가"** 다.
- 이중하강: $p\gg n$ 영역에서 다시 좋아지며, 이는 최적화의 **암묵적 정규화** 때문이다.
- 정규화는 MAP 의 사전분포다. $L_2$↔가우시안, $L_1$↔라플라스(희소).
- 모든 보장은 i.i.d. 가정 위에 있다. **분포 이동이 실무 실패의 최대 원인이다.**
