---
id: pr-expectation
title: "기댓값 · 분산 · 모멘트"
level: core
minutes: 38
tags: ["기댓값", "분산", "적률생성함수", "공분산"]
prereq: [pr-random-variable]
summary: "분포를 몇 개의 숫자로 요약하는 법 — 그리고 선형성의 위력"
---

> 분포 전체를 다루는 것은 무겁다. 대신 **중심(기댓값)** 과 **퍼짐(분산)** 같은 요약값을 쓴다. 그중 기댓값의 **선형성**은 조건이 거의 없어서, 어려운 문제를 순식간에 푸는 도구가 된다.

## 기댓값

$$E[X]=\sum_x xp(x) \qquad \text{또는} \qquad E[X]=\int_{-\infty}^\infty xf(x)\,dx$$

**물리적 의미**: 밀도를 질량으로 보면 **질량중심**이다.

### LOTUS — 무의식적 통계학자의 법칙

$$E[g(X)]=\sum_x g(x)p(x) \qquad \text{또는} \qquad \int g(x)f(x)dx$$

**$Y=g(X)$ 의 분포를 구할 필요가 없다.** $E[X^2]$ 을 구하려고 $X^2$ 의 분포를 새로 유도할 것 없이, 원래 분포에 $x^2$ 을 곱해 더하기만 하면 된다는 뜻이다. **LOTUS(Law of the Unconscious Statistician)** 라는 이름은 "통계학자가 무의식적으로 당연하게 이렇게 쓴다"는 데서 붙은 농담이지만, 실용성은 매우 크다.

### 선형성 — 가장 강력한 도구

$$\boxed{E[aX+bY+c]=aE[X]+bE[Y]+c}$$

> **독립이 아니어도 성립한다.** 이 사실이 결정적이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">E[aX+bY+c]</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#166B3A">= aE[X]+bE[Y]+c</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">독립 불필요</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">쿠폰 수집가가 증거</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">E[I_A]=P(A)</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">확률이 곧 기댓값</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">얽힌 사건들의 개수도 지시함수 합 + 선형성으로 즉시 풀린다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">LOTUS: E[g(X)] 는 g(X) 의 분포를 새로 구할 필요가 없다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">분산은 선형이 아니다. 합의 분산에는 공분산이 붙는다</text>
</svg>
<figcaption>기댓값의 선형성은 독립을 요구하지 않는다. 쿠폰 수집가의 대기 시간들은 종속인데도 평균만 더하면 n ln n 이 나온다. 지시함수 E[I_A]=P(A) 로 바꾸면 “몇 개가 일어나는가”가 선형성 한 줄이 된다. LOTUS 는 변환된 변수의 분포를 구하지 않고 기댓값을 계산하게 한다.</figcaption>
</figure>



**예 — 쿠폰 수집가 문제**: $n$종류 쿠폰을 모두 모으려면 평균 몇 번 뽑아야 하는가?

$X_i$ = $i-1$종을 모은 뒤 새 종류를 얻기까지의 횟수라 하자. 이미 $i-1$ 종을 갖고 있으면 새 종류가 나올 확률이 $(n-i+1)/n$ 이고, "성공할 때까지 걸리는 횟수"는 **기하분포**를 따르며 그 평균은 성공확률의 역수다. 따라서

$$E[X_i]=\frac{n}{n-i+1}$$

$$E[X]=\sum_{i=1}^n\frac{n}{n-i+1}=n\sum_{k=1}^n\frac1k\approx n\ln n$$

**$X_i$ 들은 독립이 아니지만** 선형성은 그대로 쓸 수 있다. 직접 분포를 구하려면 매우 어렵다.

**예 — 지시함수 기법**: **지시함수(indicator)** $I_A$ 란 사건 $A$ 가 일어나면 1, 아니면 0 을 주는 확률변수다. 그러면

$$E[I_A]=1\cdot P(A)+0\cdot P(A^c)=P(A)$$

즉 **확률이 곧 기댓값**이 된다. "몇 개가 일어나는가"를 세는 문제는 지시함수들의 합으로 바꾼 뒤 선형성을 쓰면, 사건들이 서로 얽혀 있어도 즉시 풀린다.

## 분산과 표준편차

$$\text{Var}(X)=E[(X-\mu)^2]=E[X^2]-(E[X])^2$$

$$\sigma=\sqrt{\text{Var}(X)}$$

### 성질

**분산**이란 평균에서 벗어난 정도를 제곱해 평균 낸 값이다. 제곱하는 이유는 위아래 편차가 서로 상쇄되지 않게 하기 위해서다. 다만 단위가 원래 값의 제곱이 되므로, 다시 제곱근을 씌워 단위를 맞춘 것이 **표준편차**다.

$$\text{Var}(aX+b)=a^2\text{Var}(X)$$

**평행이동은 분산을 바꾸지 않고**(전체를 통째로 옮겨도 퍼진 정도는 그대로), **스케일은 제곱으로 들어간다**(제곱해서 재는 값이므로).

$$\text{Var}(X+Y)=\text{Var}(X)+\text{Var}(Y)+2\text{Cov}(X,Y)$$

> **분산은 선형이 아니다.** 독립일 때만 $\text{Var}(X+Y)=\text{Var}(X)+\text{Var}(Y)$ 다. 기댓값과의 결정적 차이다.

### 계산 시 주의

$E[X^2]-(E[X])^2$ 는 수학적으로 맞지만 **수치적으로 위험**하다. 평균이 크고 분산이 작으면 상쇄로 음수가 나오기도 한다. 실제 구현은 웰포드(Welford) 알고리즘을 쓴다.

## 표본평균의 분산 — 왜 데이터가 많으면 좋은가

독립인 $X_1,\dots,X_n$ 에 대해

$$\text{Var}(\bar X)=\frac{\sigma^2}{n} \implies \text{SE}=\frac{\sigma}{\sqrt n}$$

여기서 **SE(표준오차, standard error)** 란 표본평균 자체가 얼마나 흔들리는지를 나타내는 값이다. 개별 데이터의 퍼짐인 표준편차 $\sigma$ 와 헷갈리기 쉬운데, SE 는 "평균을 다시 구할 때마다 얼마나 달라지는가"이므로 표본이 늘수록 줄어든다. 다만 $\sqrt n$ 으로만 줄어들기 때문에 **정밀도를 2배 올리려면 표본을 4배 늘려야 한다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">SE = σ / √n   정밀도 2배 → 표본 4배</text>
<circle cx="150" cy="100" r="58" fill="#E4E8F8" stroke="#3D4A8C"/><text x="150" y="160" text-anchor="middle" font-size="11" fill="#3D4A8C">n=25</text><circle cx="310" cy="100" r="38" fill="#E4E8F8" stroke="#3D4A8C"/><text x="310" y="160" text-anchor="middle" font-size="11" fill="#3D4A8C">n=100</text><circle cx="470" cy="100" r="28" fill="#E4E8F8" stroke="#3D4A8C"/><text x="470" y="160" text-anchor="middle" font-size="11" fill="#3D4A8C">n=400</text>
<text x="340" y="184" text-anchor="middle" font-size="10.5" fill="#5E6B78">데이터가 많으면 좋은 이유의 정확한 속도. 분산은 1/n, 폭은 1/√n</text>
</svg>
<figcaption>표본평균의 표준오차는 σ/√n 이다. 정밀도를 두 배로 만들려면 표본이 네 배 필요하다. 원의 반지름이 줄어드는 속도로 보면, 처음부터 네 배 모으려 하지 말고 필요한 자릿수에 맞춰 n 을 고르면 된다. 이것이 “데이터가 많으면 좋다”의 정량적 내용이다.</figcaption>
</figure>

이 $\sqrt n$ 의 벽이 실험 설계와 A/B 테스트 기간 산정의 핵심이다.

## 공분산과 상관계수

$$\text{Cov}(X,Y)=E[(X-\mu_X)(Y-\mu_Y)]=E[XY]-E[X]E[Y]$$

$$\rho=\frac{\text{Cov}(X,Y)}{\sigma_X\sigma_Y}\in[-1,1]$$

### 선형대수와의 연결

공분산은 **내적**이고, 상관계수는 **코사인**이다.

$$\langle X,Y\rangle=\text{Cov}(X,Y), \qquad \|X\|=\sigma_X, \qquad \rho=\cos\theta$$

$$\rho=0 \iff \text{직교}$$

$|\rho|\le1$ 은 곧 코시-슈바르츠 부등식이다. 선형대수의 내적 공간 이론이 그대로 적용된다.

### 무상관 ≠ 독립

$X\sim\text{Uniform}(-1,1)$, $Y=X^2$ 이면

$$\text{Cov}(X,Y)=E[X^3]-E[X]E[X^2]=0-0=0$$

**완전히 종속인데 상관계수가 0이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">ρ ≈ 0.8</text>
<ellipse cx="170" cy="110" rx="90" ry="36" fill="none" stroke="#1F8A4C" stroke-width="1.8" transform="rotate(-28 170 110)"/>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">ρ = 0 이어도 종속</text>
<path d="M440,70 Q 510,175 580,70" fill="none" stroke="#D6455D" stroke-width="1.8"/>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">공분산 = 내적, 상관계수 = 코사인. 무상관 ≠ 독립</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">정규분포에서만 무상관 = 독립. Y=X² 는 상관 0 이어도 완전 종속</text>
</svg>
<figcaption>공분산은 두 변수를 벡터로 볼 때의 내적이고, 상관계수는 그 코사인이다. 타원으로 기울면 선형 상관이 있다. 하지만 상관 0 이어도 X² 처럼 비선형 종속이 가능하다. 무상관=독립은 결합정규에서만 성립한다.</figcaption>
</figure>

** 상관계수는 **선형** 관계만 잡는다.

- 독립 ⟹ 무상관 (역은 거짓)
- **예외**: 결합정규분포에서는 무상관 = 독립

비선형 의존성까지 잡으려면 다른 척도가 필요하다. **상호정보량(mutual information)** 은 "한쪽을 알면 다른 쪽의 불확실성이 얼마나 줄어드는가"를 재는 값이라 관계의 모양과 무관하게 작동하며, 독립일 때만 정확히 0 이 된다.

## 고차 모멘트

| 모멘트 | 이름 | 의미 |
|---|---|---|
| 1차 | 평균 | 중심 |
| 2차 (중심) | 분산 | 퍼짐 |
| 3차 (표준화) | **왜도(skewness)** | 비대칭 |
| 4차 (표준화) | **첨도(kurtosis)** | 꼬리 두께 |

$$\text{Skew}=E\left[\left(\frac{X-\mu}{\sigma}\right)^3\right], \qquad \text{Kurt}=E\left[\left(\frac{X-\mu}{\sigma}\right)^4\right]$$

여기서 **모멘트(moment)** 란 $E[X^n]$ 처럼 거듭제곱의 기댓값이며, 차수가 높을수록 중심에서 먼 값의 영향을 크게 받는다. 그래서 3차는 좌우 비대칭을, 4차는 극단값의 빈도를 잡아낸다. **중심 모멘트**는 평균을 뺀 뒤 계산한 것, **표준화 모멘트**는 표준편차로 나누어 단위를 없앤 것이다.

- **왜도** > 0: 오른쪽 꼬리가 김. 소득 분포처럼 대다수는 낮고 소수가 아주 높은 경우다
- **초과첨도** = 첨도 − 3 > 0: 정규분포의 첨도가 정확히 3 이므로 그것을 기준선으로 삼아 뺀 값이다. 양수면 **정규분포보다 꼬리가 두껍다**, 즉 극단적인 사건이 정규분포가 예측하는 것보다 훨씬 자주 일어난다는 뜻이다 (금융 수익률)

금융에서 "fat tail"이라 부르는 현상이 이것이며, 정규분포 가정이 극단적 손실을 과소평가하는 이유다.

## 적률생성함수 (MGF)

$$M_X(t)=E[e^{tX}]$$

**적률생성함수(MGF)** 란 분포 전체의 정보를 함수 하나에 눌러 담은 것이다. $e^{tX}$ 를 급수로 펴면 $1+tX+\frac{t^2X^2}{2}+\cdots$ 가 되어 모든 차수의 모멘트가 계수로 들어가기 때문이다. "적률"은 모멘트의 한자어다.

### 세 가지 용도

**① 모멘트 생성**

$$E[X^n]=M^{(n)}(0)$$

미분만 하면 모멘트가 나온다.

**② 독립합의 분포**

$$X\perp Y \implies M_{X+Y}(t)=M_X(t)M_Y(t)$$

**곱으로 바뀐다.** 원래 두 확률변수의 합의 분포를 구하려면 **합성곱**(모든 조합을 훑으며 더하는 적분)을 해야 하는데, MGF 로 옮기면 그냥 곱하기만 하면 된다. 로그가 곱셈을 덧셈으로 바꾸듯, MGF 가 합성곱을 곱셈으로 바꿔 주는 셈이다.

이것으로 **재생성(reproductive) 성질**, 즉 같은 종류의 분포끼리 더하면 다시 같은 종류가 되는 성질이 즉시 증명된다.

$$N(\mu_1,\sigma_1^2)+N(\mu_2,\sigma_2^2)=N(\mu_1+\mu_2,\sigma_1^2+\sigma_2^2)$$
$$\text{Poisson}(\lambda_1)+\text{Poisson}(\lambda_2)=\text{Poisson}(\lambda_1+\lambda_2)$$

**③ 분포의 유일성**

MGF 가 같으면 분포가 같다 → **중심극한정리 증명의 표준 도구**.

> MGF 가 존재하지 않는 분포(코시 등)도 있다. 그럴 때는 항상 존재하는 **특성함수** $\varphi(t)=E[e^{itX}]$ 를 쓴다. 이것은 확률밀도의 푸리에 변환이며, 신호처리와 확률론이 만나는 지점이다.

## 부등식 — 꼬리 확률의 상한

| 이름 | 식 | 필요 정보 |
|---|---|---|
| 마르코프 | $P(X\ge a)\le\frac{E[X]}{a}$ | 평균 ($X\ge0$) |
| **체비쇼프** | $P(\|X-\mu\|\ge k\sigma)\le\frac{1}{k^2}$ | 평균+분산 |
| 체르노프 | $P(X\ge a)\le\frac{M_X(t)}{e^{ta}}$ | MGF (지수적으로 좋은 상한) |
| 젠센 | $E[g(X)]\ge g(E[X])$ ($g$ 볼록) | 볼록성 |

여기서 **꼬리 확률(tail probability)** 이란 "평균에서 크게 벗어난 극단값이 나올 확률"이다. 분포를 정확히 모를 때도 이 확률의 상한만은 말할 수 있다는 것이 이 부등식들의 가치다. **마르코프 부등식**의 논리는 단순하다. 평균이 10 인데 100 이상인 값이 10% 를 넘으면 그것들만으로도 평균이 10 을 넘어 버리기 때문이다.

**체비쇼프**: 어떤 분포든 평균에서 $2\sigma$ 이상 벗어날 확률이 25% 이하다. **분포를 몰라도** 쓸 수 있는 것이 강점이지만 느슨하다(정규분포면 실제로는 4.6%).

**젠센**: 볼록함수에서는 "먼저 평균 내고 함수에 넣기"보다 "함수에 넣고 평균 내기"가 항상 크거나 같다는 부등식이다. 그릇 모양 함수에서는 양 끝값의 평균이 가운데 값보다 위에 있기 때문이다. 여기서 $E[X^2]\ge(E[X])^2$(분산이 음수가 아닌 이유)나 $E[\log X]\le\log E[X]$(로그는 오목이라 부등호가 뒤집힌다)가 따라나온다. 계산 불가능한 $\log p(x)$ 를 계산 가능한 하한으로 바꾸는 변분추론의 ELBO 유도가 바로 이 부등식이다.

## 정리

- **기댓값의 선형성은 독립을 요구하지 않는다** — 쿠폰 수집가·지시함수 기법의 위력.
- LOTUS 로 $E[g(X)]$ 를 변수변환 없이 계산한다.
- 분산은 선형이 아니다. $\text{Var}(aX+b)=a^2\text{Var}(X)$, 합의 분산에는 공분산 항.
- $\text{SE}=\sigma/\sqrt n$ — **정밀도 2배에 표본 4배**.
- 공분산 = 내적, 상관계수 = 코사인. **무상관 ≠ 독립** (정규분포는 예외).
- MGF: 모멘트 생성 · 독립합이 곱 · 분포 유일성(CLT 증명).
- 체비쇼프는 분포를 몰라도 쓸 수 있고, 젠센은 ELBO 의 근거다.
- 공분산은 내적, 상관계수는 코사인. 선형 관계만 잡으므로 $Y=X^2$ 는 상관 0 이어도 종속이다.
- 체비쇼프는 분포를 몰라도 꼬리를 누르고, 젠센은 ELBO 의 근거가 된다.
