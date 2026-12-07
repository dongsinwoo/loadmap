---
id: op-convexity
title: "볼록집합과 볼록함수"
level: core
minutes: 38
tags: ["볼록성", "강볼록", "L-smooth"]
prereq: [op-formulation]
summary: "볼록성은 '국소가 곧 전역'을 보장하는 유일한 구조다"
---

> 볼록성은 최적화에서 유일하게 **"풀 수 있다"를 보장하는 성질**이다. 이 레슨은 볼록성을 판정하는 실전 기술과, 수렴 속도를 결정하는 두 상수(강볼록 $\mu$, 매끄러움 $L$)를 다룬다.

## 볼록집합

$$\mathbf{x},\mathbf{y}\in C \implies \theta\mathbf{x}+(1-\theta)\mathbf{y}\in C \quad \forall\theta\in[0,1]$$

**두 점을 잇는 선분이 집합 안에 있다.**

### 대표적 볼록집합

| 집합 | 형태 |
|---|---|
| 초평면 | $\{\mathbf{x}: \mathbf{a}^T\mathbf{x}=b\}$ |
| 반공간 | $\{\mathbf{x}: \mathbf{a}^T\mathbf{x}\le b\}$ |
| **다면체** | 반공간의 교집합 $\{A\mathbf{x}\le\mathbf{b}\}$ |
| 노름 공 | $\{\mathbf{x}:\|\mathbf{x}\|\le r\}$ (**모든** 노름) |
| 2차 원뿔 | $\{(\mathbf{x},t):\|\mathbf{x}\|\le t\}$ |
| PSD 원뿔 | $\{X: X\succeq0\}$ |

**초평면**은 공간을 둘로 가르는 평평한 면(3차원에서는 평면, 2차원에서는 직선)이고, **반공간**은 그 면의 한쪽 편 전체다. 부등식 제약 하나가 곧 반공간 하나이므로, 여러 제약을 걸면 반공간들의 교집합인 **다면체**(각진 상자 모양)가 된다. 여기서 $\succeq$ 는 부등호가 아니라 "양반정치"를 뜻하는 기호이며, **PSD 원뿔**은 양반정치 행렬들을 모은 집합이다.

### 볼록성을 보존하는 연산

- **교집합** (합집합은 아님!)
- 아핀 변환 $A\mathbf{x}+\mathbf{b}$
- 사영, 민코프스키 합

> **교집합은 되고 합집합은 안 된다

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">볼록 · 선분이 안에</text>
<ellipse cx="170" cy="110" rx="78" ry="52" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.8"/>
<line x1="120" y1="90" x2="220" y2="130" stroke="#166B3A" stroke-width="2"/>
<circle cx="120" cy="90" r="4" fill="#166B3A"/>
<circle cx="220" cy="130" r="4" fill="#166B3A"/>
<text x="510" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">비볼록 · 선분이 밖</text>
<path d="M430,70 C 470,40 500,140 590,80 C 560,170 450,170 430,70" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.8"/>
<line x1="450" y1="85" x2="560" y2="90" stroke="#D6455D" stroke-width="2"/>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">교집합은 볼록을 지키고, 합집합(OR 제약)은 깬다</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#8A4B12">정수 x=0 또는 1 이 어려운 이유 — OR 이 볼록성을 자른다</text>
</svg>
<figcaption>볼록집합은 두 점을 잇는 선분이 안에 있다. 교집합(AND 제약)은 볼록을 보존하지만 합집합(OR)은 깨뜨린다. 정수 제약 x=0 또는 x=1 이 볼록 최적화의 바깥으로 나가는 이유가 이것이다.</figcaption>
</figure>

** — 제약을 여러 개 걸면(AND) 볼록성이 유지되지만, "이거 또는 저거"(OR) 형태의 제약은 볼록성을 깬다. 정수 제약이 어려운 이유가 이것이다($x=0$ 또는 $x=1$).

## 볼록함수

$$f(\theta\mathbf{x}+(1-\theta)\mathbf{y})\le\theta f(\mathbf{x})+(1-\theta)f(\mathbf{y})$$

**함수 그래프가 현(chord) 아래에 있다.** 여기서 현이란 그래프 위의 두 점을 이은 선분이다. 그릇 모양이면 선분이 항상 그래프보다 위를 지나간다.

### 세 가지 판정법

**① 0차 (정의)** — 직접 확인. 번거롭다.

**② 1차 조건**

$$f(\mathbf{y})\ge f(\mathbf{x})+\nabla f(\mathbf{x})^T(\mathbf{y}-\mathbf{x})$$

**접평면이 함수를 아래에서 받친다** — 접선이 항상 과소평가한다는 뜻이다.

> 이 부등식이 결정적으로 중요한 이유: $\nabla f(\mathbf{x}^*)=\mathbf{0}$ 이면 모든 $\mathbf{y}$ 에 대해 $f(\mathbf{y})\ge f(\mathbf{x}^*)$ 다. **국소 최적이 곧 전역 최적**이라는 결론이 한 줄로 나온다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<path d="M40,50 Q 170,240 300,50" fill="none" stroke="#1F8A4C" stroke-width="2.2"/>
<line x1="95" y1="145" x2="245" y2="145" stroke="#3D4A8C" stroke-width="1.6" stroke-dasharray="5 4"/>
<text x="170" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">접평면이 아래에서 받침 → 국소 = 전역</text>
<path d="M380,60 Q 470,160 500,50 Q 560,170 640,80" fill="none" stroke="#D6455D" stroke-width="2.2"/>
<text x="510" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">비볼록 · 골짜기 여러 개</text>
<text x="340" y="178" text-anchor="middle" font-size="11" fill="#22303C">grad f=0 이면 모든 y 에 대해 f(y)≥f(x*) — 한 줄로 전역</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">실전 판정은 헤시안 psd, 또는 아는 볼록함수에서 조립</text>
</svg>
<figcaption>볼록함수는 접평면이 그래프를 아래에서 받친다. 그래서 기울기가 0 인 점은 전역 최소다. 비볼록은 골짜기가 여러 개라 같은 조건이 안장이나 국소 최소일 수 있다. 실무는 헤시안이 양반정치인지, 또는 max·아핀 합성으로 조립됐는지를 본다.</figcaption>
</figure>



**③ 2차 조건** — 실전에서 가장 많이 쓴다

$$\nabla^2f(\mathbf{x})\succeq0 \quad \forall\mathbf{x}$$

헤시안이 모든 점에서 양반정치.

### 볼록함수 사전

| 함수 | 볼록성 |
|---|---|
| $\mathbf{a}^T\mathbf{x}+b$ | 볼록 **이면서** 오목 |
| $\mathbf{x}^TA\mathbf{x}$ ($A\succeq0$) | 볼록 |
| $\|\mathbf{x}\|$ (모든 노름) | 볼록 |
| $e^{ax}$, $-\log x$, $x\log x$ | 볼록 |
| $\max\{f_1,\dots,f_k\}$ | **볼록** (각 $f_i$ 볼록) |
| $\log\sum e^{x_i}$ (logsumexp) | 볼록 |
| $\lambda_{\max}(X)$ | 볼록 |
| $-\log\det X$ | 볼록 ($X\succ0$) |

**logsumexp** 는 최댓값을 매끄럽게 근사한 함수로(가장 큰 항이 지수적으로 지배하므로 $\max$ 에 가깝다), 소프트맥스와 교차엔트로피 손실의 뼈대다. $\lambda_{\max}(X)$ 는 행렬의 최대 고유값, $\det$ 는 행렬식이며 이들이 볼록이라는 사실이 SDP 로 풀 수 있는 문제의 범위를 넓혀 준다.

## 볼록성을 보존하는 연산 — 실전 판정 기술

정의로 매번 확인하는 대신, **아는 볼록함수에서 조립**한다.

| 연산 | 조건 |
|---|---|
| 음이 아닌 가중합 $\sum w_if_i$ | $w_i\ge0$ |
| 아핀 합성 $f(A\mathbf{x}+\mathbf{b})$ | 항상 |
| **점별 최댓값** $\max_i f_i$ | 항상 |
| 점별 상한 $\sup_y f(x,y)$ | 항상 |
| 합성 $h(g(\mathbf{x}))$ | $h$ 볼록·비감소, $g$ 볼록 |
| 부분 최소화 $\inf_y f(x,y)$ | $f$ 가 $(x,y)$ 에서 볼록 |

합성에서 $h$ 가 **비감소**여야 하는 이유는, 안쪽이 볼록해 만든 위로 휜 모양을 바깥 함수가 뒤집어 버리면 안 되기 때문이다. **점별 최댓값**이 볼록인 것은 여러 그릇 중 가장 높은 것만 취해도 여전히 그릇 모양이기 때문이며, 이 성질이 힌지 손실과 minimax 문제를 다룰 수 있게 해 준다.

**예 — 로지스틱 손실이 볼록인 이유**:

$$\log(1+e^{-y\mathbf{w}^T\mathbf{x}})$$

$h(t)=\log(1+e^t)$ 는 볼록·비감소, $g(\mathbf{w})=-y\mathbf{w}^T\mathbf{x}$ 는 아핀(볼록) → **합성이 볼록**. 따라서 로지스틱 회귀는 전역 최적해가 보장된다.

**예 — SVM 힌지 손실**:

$$\max(0, 1-y\mathbf{w}^T\mathbf{x})$$

두 아핀 함수의 최댓값 → 볼록. 미분 불가능하지만 볼록이다.

> **미분가능성과 볼록성은 별개다.** $|x|$ 는 볼록이지만 원점에서 미분 불가능하다. 이런 함수에는 접선 후보 중 아무거나 골라 쓰는 **하위기울기법**이나, 매끄러운 부분과 꺾인 부분을 나눠 처리하는 **근접 경사법(proximal gradient)** 을 쓴다.

## 볼록성의 결정적 함의

| 성질 | 의미 |
|---|---|
| **국소 최적 = 전역 최적** | 임계점 하나 찾으면 끝 |
| 최적해 집합이 볼록 | 여러 해가 있으면 그 사이도 전부 최적 |
| $\nabla f=\mathbf{0}$ 이 **충분조건** | 안장점이 없음 |
| **강쌍대성** (조건 하) | 쌍대 문제로 풀 수 있음 |
| 다항시간 알고리즘 존재 | 실제로 풀린다 |

여기서 **다항시간**이란 문제 크기가 커질 때 계산량이 $n^2$, $n^3$ 처럼 거듭제곱으로만 늘어난다는 뜻으로, 지수적으로 폭발하는 것과 달리 실제로 감당 가능하다는 의미다.

## 강볼록 (Strong Convexity)

$$f(\mathbf{y})\ge f(\mathbf{x})+\nabla f(\mathbf{x})^T(\mathbf{y}-\mathbf{x})+\frac{\mu}{2}\|\mathbf{y}-\mathbf{x}\|^2, \qquad \mu>0$$

동등하게 $\nabla^2f\succeq\mu I$, 즉 **최소 고유값이 $\mu$ 이상**.

**의미**: 아래로 이차함수만큼은 휘어 있다. 평평한 방향이 없다.

**결과**:

- 최적해가 **유일**하다
- 수렴이 **선형(기하급수적)** 으로 빨라진다
- $\|\nabla f(\mathbf{x})\|^2 \ge 2\mu(f(\mathbf{x})-f^*)$ — **PL 부등식**이라 하며, 기울기가 작으면 이미 최적값에 가깝다는 보장이다. 평평한 구간에서 한없이 헤맬 수 없으므로 언제 멈춰야 할지를 기울기만 보고 판단할 수 있다

**$L_2$ 정규화 $\frac\lambda2\|\mathbf{x}\|^2$ 를 더하면 $\mu\ge\lambda$ 인 강볼록이 된다.** 정규화가 최적화를 쉽게 만드는 또 다른 이유다.

## 매끄러움 (L-smooth)

$$\|\nabla f(\mathbf{x})-\nabla f(\mathbf{y})\|\le L\|\mathbf{x}-\mathbf{y}\|$$

동등하게 $\nabla^2f\preceq LI$, 즉 **최대 고유값이 $L$ 이하**.

**의미**: 위로 이차함수보다 완만하다. 기울기가 급변하지 않는다.

$$f(\mathbf{y})\le f(\mathbf{x})+\nabla f(\mathbf{x})^T(\mathbf{y}-\mathbf{x})+\frac{L}{2}\|\mathbf{y}-\mathbf{x}\|^2$$

**결과**: 경사하강의 안전한 학습률이 $\alpha\le\frac1L$ 로 정해진다. 실제로 $\alpha=1/L$ 로 두면 매 단계 함수값이 확실히 감소한다.

## 조건수 — 두 상수의 비

$$\kappa=\frac{L}{\mu}=\frac{\lambda_{\max}}{\lambda_{\min}}$$

**$\mu$ 는 아래로, $L$ 은 위로 함수를 이차함수 사이에 가둔다.** 그 간격이 좁을수록(κ 작을수록) 최적화가 쉽다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">μ 강볼록</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">아래로 이만큼은 휨</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">L-smooth</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">위로 이만큼만 휨</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">κ = L/μ</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#D6455D">간격이 속도를 지배</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">경사하강 (1-1/k)^k · Nesterov (1-1/sqrt(k))^k 가 1차 최적</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#166B3A">L2 정규화는 μ≥λ 를 만들어 최적화를 쉽게 한다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#5E6B78">학습률 상한은 1/L. 많이 휘면 조금씩만 움직인다</text>
</svg>
<figcaption>μ 는 함수를 아래에서, L 은 위에서 이차함수 사이에 가둔다. 그 비 κ=L/μ 가 경사하강 속도를 지배한다. Nesterov 는 κ를 √κ 로 줄이며 기울기만 쓰는 한 이것이 최선이다. 릿지는 μ를 키워 같은 지형을 덜 길쭉하게 만든다.</figcaption>
</figure>



| 알고리즘 | 수렴률 (강볼록·매끄러움) |
|---|---|
| 경사하강 | $\left(1-\frac1\kappa\right)^k$ |
| **가속 경사법 (Nesterov)** | $\left(1-\frac{1}{\sqrt\kappa}\right)^k$ |
| 뉴턴법 | 이차 수렴 (국소) |

여기서 **1차 방법(first-order method)** 이란 기울기만 쓰고 헤시안은 쓰지 않는 알고리즘을 통칭한다. **Nesterov 가속이 $\kappa\to\sqrt\kappa$ 로 개선하며, 이것이 1차 방법의 이론적 최적**이다. 기울기 정보만으로는 이보다 빠를 수 없다는 하한이 증명되어 있으므로, 더 빨라지려면 2차 정보(헤시안)를 쓰는 수밖에 없다.

## 볼록화 기법

비볼록 문제를 다루는 표준 전략들:

| 기법 | 예 |
|---|---|
| **볼록 완화** | $L_0$(0 아닌 성분의 개수) → $L_1$(라쏘) |
| 변수 변환 | 기하계획 → 로그 변환 |
| **리프팅(lifting)** | 변수를 더 높은 차원으로 올려 비볼록성을 푸는 것. 이차 제약을 행렬 변수로 바꾸면 SDP 로 완화된다 |
| 국소 볼록 근사 | 지금 위치 근처만 볼록으로 근사해 풀기를 반복하는 순차 볼록 계획(SCP), 신뢰영역 |
| 정규화 추가 | 강볼록성 부여 |

**$L_0$ 노름**은 0 이 아닌 성분의 개수를 세는 것이라 "가장 적은 특징만 쓰라"는 요구를 그대로 표현하지만, 계단처럼 뚝뚝 끊겨 최적화가 불가능하다. $L_1$ 이 그것의 **볼록 포락(convex envelope)**, 즉 아래에서 받쳐 주는 볼록함수 중 가장 촘촘한 것이라는 사실이 압축센싱과 희소 학습 전체의 이론적 근거다.

## 정리

- 볼록집합은 **교집합에 닫혀 있고 합집합에는 아니다** — OR 제약이 볼록성을 깬다.
- 판정은 보통 **헤시안 $\succeq0$**, 실전에서는 **아는 볼록함수에서 조립**한다(max, 아핀 합성, 비감소 합성).
- 1차 조건(접평면이 아래에서 받침)이 **국소=전역**을 한 줄로 증명한다.
- **강볼록 $\mu$** → 유일해 + 선형 수렴. **$L$-smooth** → 학습률 $1/L$.
- **조건수 $\kappa=L/\mu$ 가 속도를 지배**하며, Nesterov 가속이 $\sqrt\kappa$ 로 개선(1차 방법의 최적).
- 정규화는 강볼록성을 부여해 최적화를 쉽게 만든다. $L_1$ 은 $L_0$ 의 볼록 완화다.
- 볼록집합의 선분 조건과 볼록함수의 접평면 받침은 같은 기하의 두 얼굴이다.
- 기울기만 쓰는 한 $\sqrt{\kappa}$ 가 최선이다. 더 빠르려면 헤시안이 필요하다.
