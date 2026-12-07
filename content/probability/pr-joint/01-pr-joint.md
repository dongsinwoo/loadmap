---
id: pr-joint
title: "결합분포와 조건부기댓값"
level: core
minutes: 38
tags: ["결합분포", "주변화", "조건부기댓값", "다변량정규"]
prereq: [pr-expectation]
summary: "여러 변수를 함께 다루고, 조건부기댓값이 왜 최적 예측인지 이해한다"
---

> 변수 하나만 보는 일은 실무에 거의 없다. 여러 변수의 **관계**를 다루는 것이 결합분포이고, 그 위에서 정의되는 **조건부기댓값이 곧 최적 예측**이라는 사실이 회귀분석 전체의 근거가 된다.

## 결합분포와 주변분포

$$f_{XY}(x,y) \ge 0, \qquad \iint f_{XY}\,dx\,dy=1$$

**주변화(marginalization)** — 관심 없는 변수를 적분해 없앤다.

$$f_X(x)=\int f_{XY}(x,y)\,dy$$

> 다변수 미적분학에서 배운 중적분이 여기서 실제로 쓰인다. 베이지안 추론의 대부분이 "고차원 결합분포에서 관심 변수만 남기고 주변화하는 계산"인데, 변수가 수백 개면 그 적분을 손으로도 격자로도 할 수 없다. 그래서 표본을 뽑아 근사하는 **MCMC** 나 다루기 쉬운 분포로 갈음하는 **변분추론**이 필요해진다.

## 조건부분포

$$f_{Y\mid X}(y\mid x)=\frac{f_{XY}(x,y)}{f_X(x)}$$

**독립**의 정의:

$$f_{XY}(x,y)=f_X(x)f_Y(y) \iff f_{Y\mid X}=f_Y$$

실무 판정법: **결합밀도가 $x$ 만의 함수와 $y$ 만의 함수의 곱으로 인수분해되고, 정의역이 사각형**이면 독립이다.

> **정의역 조건이 중요하다.** $f(x,y)=2$ on $\{0<x<y<1\}$ 은 밀도가 상수라 분리되어 보이지만, 정의역이 삼각형이라 종속이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="180" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="130" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">결합 f(x,y)</text><text x="130" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">두 변수를 함께</text>
<rect x="250" y="40" width="180" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">주변화</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">관심 없는 쪽을 적분</text>
<rect x="460" y="40" width="180" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="550" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">주변 f_X</text><text x="550" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">한 변수만 남음</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">베이지안의 대부분이 이 적분이다. 차원이 높으면 MCMC·변분추론</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">독립 판정: 인수분해 + 정의역이 사각형. 삼각형 위 상수는 종속</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">x=0.9 이면 y&gt;0.9 — 정의역이 범위를 제한하면 종속이다</text>
</svg>
<figcaption>주변화는 관심 없는 변수를 적분해 없애는 일이다. 베이지안 추론의 핵심 난제고, 변수가 많으면 격자가 불가능해 MCMC 나 변분추론을 쓴다. 독립은 밀도가 곱으로 떨어지고 정의역이 사각형일 때만이다. 삼각형 위 상수 밀도는 분리돼 보여도 종속이다.</figcaption>
</figure>

$x=0.9$ 라는 것을 알면 $y$ 는 0.9 보다 커야 하므로, $x$ 값이 $y$ 의 범위를 제한하기 때문이다.

## 조건부기댓값

$$E[Y\mid X=x]=\int y f_{Y\mid X}(y\mid x)\,dy$$

**중요**: $E[Y\mid X=x]$ 는 $x$ 를 하나 정하면 나오는 숫자지만, $X$ 가 아직 정해지지 않았다고 보면 $E[Y\mid X]$ 는 $X$ 의 함수이므로 **그 자체가 확률변수**다. 이 구분이 아래 두 법칙의 열쇠다.

### 전체기댓값의 법칙 (타워 성질)

$$\boxed{E[Y]=E\big[E[Y\mid X]\big]}$$

**"조건부로 나눠 계산한 뒤 다시 평균낸다."** 복잡한 기댓값을 쪼개는 강력한 도구다.

**예**: 동전을 던져 앞면이면 주사위 1개, 뒷면이면 2개를 던진다. 눈의 합의 기댓값은?

$$E[S]=\tfrac12 E[S\mid H]+\tfrac12 E[S\mid T]=\tfrac12(3.5)+\tfrac12(7)=5.25$$

### 전체분산의 법칙

$$\text{Var}(Y)=\underbrace{E[\text{Var}(Y\mid X)]}_{\text{설명 안 되는 분산}}+\underbrace{\text{Var}(E[Y\mid X])}_{\text{설명되는 분산}}$$

**"총 변동 = 그룹 내 변동 + 그룹 간 변동"** — 앞항은 $X$ 를 알고도 남는 흔들림, 뒷항은 $X$ 가 달라짐에 따라 평균 자체가 움직이는 몫이다. 여러 그룹의 평균 차이가 우연인지 검정하는 **ANOVA(분산분석)** 가 정확히 이 분해를 쓴다.

$$R^2=\frac{\text{Var}(E[Y\mid X])}{\text{Var}(Y)}$$

**결정계수 $R^2$** 의 의미가 여기서 명확해진다. 전체 변동 중 **$X$ 로 설명되는 몫의 비율**이며, 1 에 가까울수록 $X$ 만 알아도 $Y$ 가 거의 결정된다는 뜻이다.

## 조건부기댓값이 최적 예측인 이유

$X$ 를 관측하고 $Y$ 를 예측한다고 하자. 제곱오차를 최소화하는 예측함수 $g$ 는?

$$\min_g E[(Y-g(X))^2]$$

**답**: $g^*(X)=E[Y\mid X]$

**증명 스케치**: $Y-g(X)=(Y-E[Y|X])+(E[Y|X]-g(X))$ 로 쪼개면 교차항의 기댓값이 0이 되어

$$E[(Y-g)^2]=\underbrace{E[(Y-E[Y|X])^2]}_{\text{줄일 수 없음}}+\underbrace{E[(E[Y|X]-g)^2]}_{g=E[Y|X] \text{일 때 } 0}$$

> **회귀함수의 정의가 곧 조건부기댓값**이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">E[Y|X]</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#166B3A">제곱오차 최적 예측</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">타워 법칙</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">E[Y]=E[E[Y|X]]</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">분산 분해</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">E[Var|X]+Var(E|X)</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">회귀함수의 정의가 곧 E[Y|X]. 손실을 바꾸면 중앙값·분위수가 나온다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">ANOVA 의 R² 가 이 분산 분해다. 설명된 분산 / 전체 분산</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">E[Y|X=x] 는 숫자, E[Y|X] 는 확률변수 — 이 구분이 열쇠</text>
</svg>
<figcaption>조건부기댓값 E[Y|X] 는 제곱오차를 최소화하는 예측이다. 이것이 회귀함수의 정의다. 손실을 바꾸면 최적 예측이 중앙값(절대오차)이나 분위수(핀볼)로 바뀐다. 타워 법칙과 분산 분해(ANOVA)가 이 한 대상에서 나온다.</figcaption>
</figure>

모든 회귀 모델(선형회귀, 트리, 신경망)은 $E[Y\mid X]$ 를 근사하려는 시도이며, MSE 손실을 쓰는 이유가 바로 이것이다.

**기하적으로는 정사영**이다. 선형대수의 최소제곱과 완전히 같은 구조 — 확률변수를 벡터, 공분산을 내적으로 보면 $E[Y|X]$ 는 "$X$ 로 만들 수 있는 함수 공간 위로의 정사영"이다.

### 손실함수와 최적 예측

| 손실 | 최적 예측 |
|---|---|
| 제곱오차 $(Y-g)^2$ | **평균** $E[Y\mid X]$ |
| 절대오차 $\|Y-g\|$ | **중앙값** |
| 핀볼 손실 $\tau$ | **$\tau$ 분위수** |
| 0-1 손실 | **최빈값** (분류의 MAP) |

여기서 **핀볼 손실**이란 과대예측과 과소예측에 서로 다른 벌점을 매기는 손실로, 그 비율을 $\tau$ 로 두면 최적 예측이 $\tau$ 분위수가 된다. 재고 예측처럼 "모자란 것이 남는 것보다 훨씬 큰 손해"인 상황에 쓴다. **0-1 손실**은 맞으면 0, 틀리면 1 로 똑같이 세는 것이라 가장 확률이 높은 답 하나를 고르는 것이 최선이 되며, 이를 **MAP(최대 사후확률) 추정**이라 한다.

**손실함수를 바꾸면 예측하는 통계량이 바뀐다.** 이상치가 많으면 MAE(중앙값), 분위수 회귀가 필요하면 핀볼 손실을 쓰는 이유다.

## 독립합의 분포 — 합성곱

$$f_{X+Y}(z)=\int f_X(x)f_Y(z-x)\,dx \qquad \text{(합성곱)}$$

합이 $z$ 가 되는 모든 조합($x$ 와 $z-x$)을 훑으며 확률을 더하는 것이며, 신호처리의 컨볼루션과 **같은 연산**이다. MGF 나 특성함수를 쓰면 이것이 곱으로 바뀌므로 계산이 훨씬 쉬워지는데, 특성함수가 확률밀도의 푸리에 변환이고 푸리에 변환이 합성곱을 곱으로 바꾼다는 사실과 정확히 같은 이야기다.

## 다변량 정규분포

$$\mathbf{X}\sim N(\boldsymbol\mu,\Sigma), \qquad f(\mathbf{x})=\frac{1}{(2\pi)^{n/2}|\Sigma|^{1/2}}\exp\left(-\tfrac12(\mathbf{x}-\boldsymbol\mu)^T\Sigma^{-1}(\mathbf{x}-\boldsymbol\mu)\right)$$

**선형대수가 전면에 나온다.**

- $\Sigma$ 는 대칭 양정치 → 스펙트럼 정리 적용
- 지수부는 **이차형식** → 등밀도면이 **타원체**
- 타원체의 축 = $\Sigma$ 의 고유벡터, 축 길이 ∝ $\sqrt{\lambda_i}$
- $|\Sigma|$ (행렬식) = 부피 배율 → 정규화 상수
- $(\mathbf{x}-\boldsymbol\mu)^T\Sigma^{-1}(\mathbf{x}-\boldsymbol\mu)$ = **마할라노비스 거리** 제곱

> **마할라노비스 거리**는 유클리드 거리를 데이터의 퍼짐으로 나눠 보정한 거리다. 데이터가 원래 크게 퍼지는 방향으로 조금 벗어난 것은 흔한 일이지만, 거의 변하지 않는 방향으로 같은 만큼 벗어났다면 훨씬 이상한 일이다. $\Sigma^{-1}$ 이 그 보정을 맡아 방향마다 잣대를 달리 적용하며, 그래서 이상치 탐지의 표준 척도가 된다.

### 세 가지 핵심 성질

**① 주변분포도 정규**

$$\mathbf{X}_1 \sim N(\boldsymbol\mu_1,\Sigma_{11})$$

**② 조건부분포도 정규 — 그리고 선형**

$$\mathbf{X}_1\mid\mathbf{X}_2=\mathbf{x}_2 \sim N\big(\boldsymbol\mu_1+\Sigma_{12}\Sigma_{22}^{-1}(\mathbf{x}_2-\boldsymbol\mu_2),\ \Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}\big)$$

두 가지를 주목한다.

- **조건부 평균이 $\mathbf{x}_2$ 의 선형함수** → **선형회귀가 최적 예측**이 되는 근거
- **조건부 분산이 $\mathbf{x}_2$ 에 의존하지 않는다** → 관측값이 무엇이든 남는 불확실성이 같다는 뜻이며, 회귀에서 흔히 두는 **등분산(homoscedasticity)** 가정의 근거다

또 조건부 분산 $\Sigma_{11}-\Sigma_{12}\Sigma_{22}^{-1}\Sigma_{21}$ 이 원래 분산 $\Sigma_{11}$ 보다 작다는 점도 눈여겨볼 만하다. 관측이 불확실성을 줄인 몫이 정확히 뒤의 항이다. 칼만 필터와 가우스 과정 회귀가 전부 이 공식을 반복 적용하는 것이다.

**③ 무상관 = 독립**

정규분포에서만 성립하는 특권이다.

### 샘플링

$$\mathbf{z}\sim N(\mathbf{0},I), \quad \Sigma=LL^T \implies \mathbf{x}=\boldsymbol\mu+L\mathbf{z}\sim N(\boldsymbol\mu,\Sigma)$$

**촐레스키 분해**가 여기서 쓰인다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<ellipse cx="200" cy="96" rx="100" ry="42" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6" transform="rotate(-30 200 96)"/>
<text x="200" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">등밀도면 = 타원체</text>
<rect x="380" y="48" width="260" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="73" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">조건부 = 선형</text><text x="510" y="88" text-anchor="middle" font-size="10" fill="#166B3A">칼만 필터의 근거</text>
<rect x="380" y="118" width="260" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="510" y="143" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">샘플링 Σ=LLᵀ</text><text x="510" y="158" text-anchor="middle" font-size="10" fill="#8A4B12">촐레스키</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#5E6B78">마할라노비스 거리 = 타원 눈금으로 잰 거리. 축 스케일·상관을 반영</text>
</svg>
<figcaption>다변량 정규의 등밀도면은 타원체다. 조건부가 입력이 선형인 것이 선형회귀와 칼만 필터의 근거고, 샘플링은 촐레스키 Σ=LLᵀ 로 x=Lz+μ 하면 된다. 마할라노비스 거리는 이 타원 눈금으로 잰 거리라 축 스케일과 상관을 자동으로 반영한다.</figcaption>
</figure>

선형대수에서 배운 도구가 그대로 실행된다.

## 정리

- 주변화 = 관심 없는 변수를 **적분해 없애기**. 베이지안 계산의 핵심 난제.
- 독립 판정: 인수분해 + **정의역이 사각형**.
- $E[Y]=E[E[Y\mid X]]$ (타워), $\text{Var}(Y)=E[\text{Var}(Y|X)]+\text{Var}(E[Y|X])$ (ANOVA·$R^2$).
- **$E[Y\mid X]$ 가 제곱오차 최적 예측** = 회귀함수의 정의. 손실을 바꾸면 중앙값·분위수·최빈값이 나온다.
- 다변량 정규: 등밀도면이 타원체, 마할라노비스 거리, **조건부가 선형**(→ 선형회귀·칼만 필터).
- 샘플링은 촐레스키 $\Sigma=LL^T$ 로.
- 손실을 바꾸면 최적 예측이 중앙값(MAE)·분위수(핀볼)·최빈값으로 바뀐다.
- 다변량 정규의 등밀도면은 타원체고, 마할라노비스가 그 눈금으로 잰 거리다.
