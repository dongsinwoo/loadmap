---
id: op-convergence
title: "수렴 해석 — 얼마나 빨리 도달하는가"
level: advanced
minutes: 34
tags: ["수렴률", "복잡도", "하한"]
prereq: [op-descent-methods]
summary: "알고리즘 선택의 근거가 되는 이론적 속도"
---

> "어떤 알고리즘이 빠른가"는 취향이 아니라 정리로 답할 수 있다. 함수의 성질(볼록·강볼록·매끄러움)이 정해지면 **달성 가능한 최고 속도의 하한**까지 알려져 있다.

## 수렴률의 종류

$e_k=\|\mathbf{x}_k-\mathbf{x}^*\|$ 또는 $f(\mathbf{x}_k)-f^*$ 라 하자.

| 종류 | 정의 | 자릿수 |
|---|---|---|
| 준선형(sublinear) | $e_k=O(1/k)$, $O(1/k^2)$ | 매우 느림 — 자릿수 하나 늘리려면 반복이 10배 |
| **선형(linear)** | $e_{k+1}\le\rho e_k$, $\rho<1$ | 매 반복 **일정 자릿수** |
| 초선형 | $e_{k+1}/e_k\to0$ | 점점 빨라짐 |
| **이차(quadratic)** | $e_{k+1}\le Ce_k^2$ | 매 반복 **자릿수 2배** |

**"선형"이 실제로는 지수적 감소

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="150" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="91" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">준선형</text><text x="91" y="80" text-anchor="middle" font-size="10" fill="#22303C">1/k · 느림</text>
<rect x="182" y="40" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="257" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">선형</text><text x="257" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">r^k · 자릿수 일정</text>
<rect x="348" y="40" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="423" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">초선형</text><text x="423" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">BFGS</text>
<rect x="514" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="589" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">이차</text><text x="589" y="80" text-anchor="middle" font-size="10" fill="#166B3A">자릿수 2배</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">선형이 실제로는 지수적 감소. 반복마다 오차가 r 배</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">log 스케일에서 직선이면 선형 수렴 중이다</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#8A4B12">1/ε 은 재앙, log(1/ε) 은 사실상 상수. 여섯 자리면 14배뿐</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#166B3A">선형 수렴은 강볼록일 때, 준선형은 그냥 볼록일 때</text>
</svg>
<figcaption>수렴률은 오차가 얼마나 빨리 0으로 가는가다. 선형은 반복마다 일정 비율로 줄어 실제로는 지수적이고, 이차는 자릿수가 두 배가 된다. 반복 복잡도에서 log 1/ε 은 정밀도를 올려도 거의 안 늘고, 1/ε 은 재앙이다.</figcaption>
</figure>

**라는 점이 헷갈리기 쉽다. $e_k\approx\rho^ke_0$ 이므로 로그 스케일에서 직선이다.

이차 수렴의 위력: 오차가 $10^{-2}\to10^{-4}\to10^{-8}\to10^{-16}$. **네 번이면 기계 정밀도**에 도달한다.

## 함수 성질별 수렴률

| 함수 성질 | 경사하강 | 가속 경사법 | 하한 (1차 방법) |
|---|---|---|---|
| 볼록 + $L$-smooth | $O(1/k)$ | $O(1/k^2)$ | $\Omega(1/k^2)$ |
| $\mu$-강볼록 + $L$-smooth | $\left(1-\frac1\kappa\right)^k$ | $\left(1-\frac{1}{\sqrt\kappa}\right)^k$ | $\Omega\left(\left(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\right)^k\right)$ |
| 볼록, 비매끄러움 | $O(1/\sqrt k)$ | 개선 불가 | $\Omega(1/\sqrt k)$ |

여기서 $\Omega$ 표기는 $O$ 와 반대로 **하한**을 뜻한다. "어떤 알고리즘도 이보다 빠를 수 없다"는 진술이며, 특정 알고리즘의 성능이 아니라 문제 자체의 난이도를 말한다.

> **Nesterov 가속은 그 하한을 달성한다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">1차 하한</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">sqrt(k) 보다 빠를 수 없음</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">Nesterov</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">그 하한을 달성</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">기울기만 쓰는 한 정보 이론이 막는다. 더 빠르려면 헤시안</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">비매끄러운 볼록은 O(1/sqrt(k)) 가 한계. prox 로 우회</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">FISTA 가 L1 에 가속을 붙여 O(1/k²) 를 되찾는다</text>
</svg>
<figcaption>Nesterov 가속은 1차 방법의 이론적 하한을 달성한다. 기울기 정보만으로는 √κ 보다 빠를 수 없다. 비매끄러운 볼록 함수는 더 느린 O(1/√k) 가 한계이지만, 근접 연산자가 있으면 매끄러운 경우의 가속을 되살릴 수 있다.</figcaption>
</figure>

** 기울기 정보만 쓰는 한 더 빠를 수 없음이 증명되어 있으므로 개선의 여지가 없고, 그래서 "최적(optimal) 방법"이라 불린다. 더 빨라지려면 헤시안 같은 추가 정보를 써야 한다.

**비매끄러운 함수는 $O(1/\sqrt k)$ 가 한계**다. $|x|$ 같은 함수에서 하위기울기법이 느린 것은 알고리즘 탓이 아니라 문제의 성질이다. 꺾인 지점에서는 기울기가 국소적인 정보를 제대로 주지 못하기 때문이다. 이를 우회하려면 **근접 연산자(proximal operator)** 를 쓴다. 손실을 매끄러운 부분과 꺾인 부분으로 나눈 뒤, 매끄러운 쪽은 보통의 경사하강으로 처리하고 꺾인 쪽은 그 자리에서 정확히 풀어 버리는 방식이다. 라쏘에서 $L_1$ 항의 근접 연산자가 "작은 값을 0 으로 자르는" 간단한 연산이 되어 희소해가 정확히 얻어진다.

## 반복 복잡도

정확도 $\epsilon$ 에 도달하는 데 필요한 반복 수:

| 수렴률 | 반복 수 |
|---|---|
| $O(1/k)$ | $O(1/\epsilon)$ |
| $O(1/k^2)$ | $O(1/\sqrt\epsilon)$ |
| 선형 $\rho^k$ | $O\left(\kappa\log\frac1\epsilon\right)$ |
| 가속 선형 | $O\left(\sqrt\kappa\log\frac1\epsilon\right)$ |
| 이차 | $O\left(\log\log\frac1\epsilon\right)$ |

**$\log\frac1\epsilon$ 은 사실상 상수**다. $\epsilon=10^{-16}$ 이어도 37 정도다. 반면 $\frac1\epsilon$ 은 $10^{16}$ 이다.

> **선형 수렴과 준선형 수렴의 차이가 실용성의 경계선**이다.

## 전체 계산 비용 — 반복 수 × 반복당 비용

수렴률만 보면 뉴턴법이 압도적이지만, 반복당 비용을 곱해야 한다.

| 방법 | 반복 수 | 반복당 | 총 비용 |
|---|---|---|---|
| 경사하강 | $O(\kappa\log\frac1\epsilon)$ | $O(n)$ | $O(n\kappa\log\frac1\epsilon)$ |
| 가속 | $O(\sqrt\kappa\log\frac1\epsilon)$ | $O(n)$ | $O(n\sqrt\kappa\log\frac1\epsilon)$ |
| L-BFGS | 초선형 | $O(mn)$ | 실무에서 우수 |
| 뉴턴 | $O(\log\log\frac1\epsilon)$ | $O(n^3)$ | $n$ 작을 때만 |

**$n=10^6$ 이면 $O(n^3)=10^{18}$ 로 뉴턴법은 논외

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">뉴턴 O(n^3)</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#D6455D">n=10^6 이면 10^18</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">L-BFGS O(n)</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">중간 규모</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">SGD O(1)</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">대규모 데이터</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">총비용 = 반복 수 × 반복당 비용. 빠른 수렴이 항상 싸지는 않다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">추정 오차 1/sqrt(N) 보다 정밀하게 맞출 이유가 없다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">뉴턴의 이차 수렴은 국소적. 전역화 장치가 붙는다</text>
</svg>
<figcaption>총 비용은 반복 수 곱하기 반복당 비용이다. 뉴턴은 반복이 적어도 n이 크면 한 번이 불가능하다. 머신러닝에서는 일반화 오차가 이미 1/√N 이라 SGD로 충분하고, 뉴턴의 이차 수렴도 국소적이라 신뢰영역이 붙는다.</figcaption>
</figure>

**다. 이론적 수렴률과 실용성이 다른 대표적 예다.

## SGD 는 다른 척도로 봐야 한다

머신러닝에서 진짜 목표는 훈련 손실이 아니라 **일반화 오차**다.

$$\underbrace{F(\hat{\mathbf{w}})-F^*}_{\text{최적화 오차}}+\underbrace{F^*-F_{\text{true}}^*}_{\text{추정 오차} \sim O(1/\sqrt N)}$$

앞항은 "훈련 손실의 최적점에 얼마나 못 미쳤나", 뒷항은 "훈련 데이터로 잰 것과 실제 세상의 차이"다. 뒷항은 데이터를 더 모으는 것 말고는 줄일 방법이 없고 그 크기가 $O(1/\sqrt N)$ 인데, 그보다 훨씬 작은 앞항을 더 줄여 봐야 합이 거의 변하지 않는다. **추정 오차가 $10^{-3}$ 수준인데 최적화 오차를 $10^{-10}$ 까지 낮출 이유가 없다.** 이것이 부정확한 SGD 로도 충분한 근본 이유다.

$$\text{총 계산량}: \text{배치 } O\left(N\kappa\log\tfrac1\epsilon\right) \quad\text{vs}\quad \text{SGD } O\left(\tfrac{\sigma^2}{\mu\epsilon}\right)$$

$N$ 이 매우 크고 $\epsilon$ 이 적당하면 SGD 가 이긴다.

## 국소 vs 전역 수렴

| 개념 | 뜻 |
|---|---|
| 전역 수렴 | **아무 초기값**에서 시작해도 임계점으로 감 |
| 국소 수렴 | 최적점 근처에서 시작해야 보장됨 |

**뉴턴법의 이차 수렴은 국소 성질**이다. 멀리서 시작하면 발산할 수 있다. 그래서 실무 구현은

$$\text{멀리서는 경사하강처럼} \longrightarrow \text{가까이서는 뉴턴처럼}$$

동작하도록 라인서치·신뢰영역을 붙인다. 이것을 **전역화(globalization)** 라 한다. 이름은 "전역 최적을 찾는다"는 뜻이 아니라 "아무 데서 시작해도 수렴을 보장한다"는 뜻이다.

## 실무에서 수렴을 진단하기

| 증상 | 원인 | 대응 |
|---|---|---|
| 손실이 증가/발산 | 학습률 과대 ($\alpha>2/L$) | 감소, 클리핑 |
| 로그 스케일에서 직선 | 선형 수렴 중 | 정상 |
| 초반 급감 후 평평 | 조건수 나쁨 또는 안장점 | 전처리, 모멘텀, 재시작 |
| 진동 | 학습률 과대 또는 배치 잡음 | 감쇠, 배치 증가 |
| 매우 느린 일정한 감소 | 준선형 수렴 | 가속법, 더 나은 알고리즘 |

> **손실 곡선을 로그 스케일로 그리는 습관**을 들이면 수렴 종류를 눈으로 판별할 수 있다.

## 정리

- 선형 수렴 = 지수적 감소 = **반복당 일정 자릿수**. 이차 수렴 = 자릿수 2배.
- 반복 복잡도에서 $\log\frac1\epsilon$ 은 사실상 상수, $\frac1\epsilon$ 은 재앙이다.
- **Nesterov 가속은 1차 방법의 이론적 하한을 달성**한다($\kappa\to\sqrt\kappa$, $1/k\to1/k^2$).
- 비매끄러운 볼록 함수는 $O(1/\sqrt k)$ 가 한계 — 근접 연산자로 우회한다.
- **수렴률 × 반복당 비용**을 함께 봐야 한다. 뉴턴법은 $n$ 이 클 때 논외.
- 머신러닝에서는 **추정 오차 $O(1/\sqrt N)$ 보다 최적화를 정밀하게 할 이유가 없다** → SGD 로 충분.
- 뉴턴법의 이차 수렴은 국소적이며, 실무에서는 전역화 장치를 붙인다.
- 손실을 로그 스케일로 보면 선형 수렴이 직선으로 보인다. 초반 급감 후 평평하면 조건수나 안장점을 의심한다.
- 비매끄러운 볼록은 prox 로 우회한다. 뉴턴의 이차 수렴은 국소적이라 전역화 장치가 붙는다.
