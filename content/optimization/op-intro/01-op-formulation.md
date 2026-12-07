---
id: op-formulation
title: "최적화 문제의 구조"
level: basic
minutes: 33
tags: ["최적화", "문제정식화", "최적성조건"]
summary: "문제를 어떻게 세우느냐가 풀 수 있는지를 결정한다"
---

> 최적화에서 가장 중요한 결정은 알고리즘 선택이 아니라 **문제를 어떻게 정식화하는가**다. 같은 현실 문제도 어떻게 쓰느냐에 따라 볼록 문제가 되기도 하고 NP-난해가 되기도 한다.

## 표준형

$$
\begin{aligned}
\min_{\mathbf{x}\in\mathbb{R}^n}\quad & f(\mathbf{x}) & \text{(목적함수)}\\
\text{s.t.}\quad & g_i(\mathbf{x})\le0, & i=1,\dots,m \quad \text{(부등식 제약)}\\
& h_j(\mathbf{x})=0, & j=1,\dots,p \quad \text{(등식 제약)}
\end{aligned}
$$

여기서 **목적함수(objective)** 란 좋고 나쁨을 재는 잣대이고, **제약(constraint)** 은 반드시 지켜야 하는 조건이며, `s.t.` 는 "subject to(~를 만족하면서)"의 줄임말이다. **최대화는 $-f$ 를 최소화**하면 되므로(부호를 뒤집으면 가장 높은 곳이 가장 낮은 곳이 된다) 최소화만 다뤄도 일반성을 잃지 않는다. 부등식도 마찬가지로 양변에 $-1$ 을 곱해 $\le$ 로 통일한다.

### 용어

| 용어 | 정의 |
|---|---|
| **실행가능 집합** $\mathcal{F}$ | 모든 제약을 만족하는 점들 |
| 실행가능해 | $\mathbf{x}\in\mathcal{F}$ |
| **전역 최적** | $f(\mathbf{x}^*)\le f(\mathbf{x})\ \forall\mathbf{x}\in\mathcal{F}$ |
| **국소 최적** | 어떤 근방 안에서만 최소 |
| 활성 제약 | $g_i(\mathbf{x})=0$ (경계에 붙음) |
| 비활성 제약 | $g_i(\mathbf{x})<0$ (여유 있음) |

## 문제의 분류

| 축 | 종류 |
|---|---|
| 변수 | 연속 / **정수(조합)** / 혼합 |
| 목적·제약 | 선형 / 이차 / 비선형 |
| **볼록성** | **볼록 / 비볼록** |
| 제약 | 무제약 / 제약 |
| 데이터 | 결정론적 / 확률적 / 강건 |
| 목적 개수 | 단일 / 다목적 |

> **가장 중요한 구분선은 "볼록이냐 아니냐"

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">볼록</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#166B3A">국소 = 전역 · 솔버가 품</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">비볼록</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#D6455D">임계점만 보장 · 일반적으로 어려움</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">가장 중요한 구분선은 선형 vs 비선형이 아니라 볼록이냐다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">정수 변수는 볼록해도 어렵다. 점이 띄엄띄엄이라 미분 하강이 안 통한다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">같은 현실도 정식화에 따라 볼록 문제가 되기도 NP-난해가 되기도 한다</text>
</svg>
<figcaption>최적화의 갈림길은 볼록이냐다. 볼록이면 국소 최적이 전역이라 사실상 풀린 문제고, 비볼록이면 임계점에 멈춘다는 것만 보장된다. 정수 변수는 실행가능점이 흩어져 있어 볼록해도 조합 탐색이 된다. 알고리즘보다 먼저 문제를 어떻게 쓸지가 난이도를 정한다.</figcaption>
</figure>

** 이지 "선형이냐 비선형이냐"가 아니다. 볼록이면 국소 최적이 전역 최적이라 사실상 풀린 문제이고, 비볼록이면 일반적으로 어렵다.

정수 변수가 들어가면 볼록해도 어렵다. 실행가능한 점들이 띄엄띄엄 흩어져 있어 "조금 움직여 개선한다"는 미분 기반 접근이 통하지 않고, 결국 조합을 하나씩 따져 봐야 하기 때문이다. 이런 문제를 **조합 최적화**라 하며, 경우의 수가 변수 개수에 대해 지수적으로 늘어난다. 그래서 계산량이 감당 불가능하게 커지는 부류를 **NP-난해(NP-hard)** 라 부른다.

## 해가 존재하는가

### 바이어슈트라스 정리

**$f$ 가 연속이고 $\mathcal{F}$ 가 컴팩트(닫혀 있고 유계)면 최솟값이 존재한다.**

존재하지 않는 경우들:

- $\min x$ on $(0,1)$ — **열린집합** (경계에 도달 못 함)
- $\min e^{-x}$ on $[0,\infty)$ — **유계가 아님** (하한 0에 도달 못 함)
- $\mathcal{F}=\emptyset$ — 제약이 모순

**강제성(coercivity)** 이란 멀리 갈수록 함수값이 무조건 커지는 성질($\|\mathbf{x}\|\to\infty$ 일 때 $f\to\infty$)이다. 그러면 아무리 정의역이 무한히 넓어도 최적해가 먼 곳으로 달아날 수 없으니, 사실상 유한한 영역만 뒤지면 되어 최솟값이 존재한다. 정규화 항 $\lambda\|\mathbf{x}\|^2$ 를 더하면 이 성질이 생기므로, **정규화는 과적합만 막는 게 아니라 해의 존재성까지 보장

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">열린집합</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#D6455D">min x on (0,1) · 경계 못 닿음</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">비유계</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">min e^{-x} on [0,∞) · 하한 0</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">강제성</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">멀리 갈수록 f→∞</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">연속 + 컴팩트이면 최솟값 존재 (바이어슈트라스)</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#166B3A">L2 정규화는 과적합만이 아니라 강제성, 곧 해의 존재까지 만든다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#5E6B78">F=∅ 이면 제약이 모순. 솔버가 infeasible 을 알려 준다</text>
</svg>
<figcaption>해가 있으려면 연속함수와 컴팩트(닫힘+유계) 실행가능 집합이면 충분하다. 열린구간은 경계에 못 닿고, 비유계면 하한에 도달 못 한다. 강제성(멀리 갈수록 값이 커짐)이 있으면 무한 영역에서도 해가 존재한다. 릿지 항이 그 강제성을 부여한다.</figcaption>
</figure>

**한다.

## 최적성 조건

### 무제약 — 1계 필요조건

$$\nabla f(\mathbf{x}^*)=\mathbf{0}$$

**필요조건일 뿐**이다. 안장점도 만족한다.

### 무제약 — 2계

- 필요: $\nabla^2f(\mathbf{x}^*)\succeq0$ (양반정치)
- 충분: $\nabla f=\mathbf{0}$ 이고 $\nabla^2f\succ0$ (양정치)

### 제약 — KKT 조건

$$\nabla f+\sum_i\mu_i\nabla g_i+\sum_j\lambda_j\nabla h_j=\mathbf{0}$$
$$g_i\le0,\quad h_j=0,\quad \mu_i\ge0,\quad \mu_ig_i=0$$

**볼록 문제에서는 KKT 가 필요충분조건**이다. 그래서 볼록 최적화는 "KKT 를 푸는 문제"로 환원된다.

## 정식화가 전부다 — 사례

### ① 비선형을 선형으로

$$\min \max_i |a_i^T\mathbf{x}-b_i|$$

절댓값과 최댓값이 섞여 있어 꺾인 지점이 많고 미분이 안 되지만, **보조변수(auxiliary variable)** $t$ 를 하나 도입하면 목적함수도 제약도 전부 1차식인 **선형계획(LP, Linear Programming)** 이 된다.

$$\min t \quad \text{s.t.}\quad -t\le a_i^T\mathbf{x}-b_i\le t$$

$t$ 는 "모든 오차의 상한"이고, 그 상한을 최대한 낮추라고 시키는 것이다. 상한이 최소가 되는 지점에서는 결국 가장 큰 오차와 $t$ 가 맞닿으므로 원래 문제와 답이 같다. **"최댓값 최소화"를 보조변수로 선형화하는 이 기법**이 최적화에서 가장 자주 쓰이며, $\|\mathbf{x}\|_1$ 도 같은 방식으로 LP 가 된다.

### ② 비볼록을 볼록으로 — 변수 변환

$$\min \frac{c^Tx}{d^Tx} \quad \text{(선형분수, 비볼록)}$$

$y=x/(d^Tx)$, $z=1/(d^Tx)$ 로 바꾸면 LP 가 된다(Charnes-Cooper 변환).

$$\min\ \prod x_i^{a_i} \quad \text{(기하계획)} \xrightarrow{x=e^y} \text{볼록}$$

**로그 변환으로 곱이 합이 되어 볼록해지는 경우**가 많다. 최대가능도 추정에서 로그를 취하는 것도 같은 이유다.

### ③ 정수 제약 완화

$$x_i\in\{0,1\} \quad \longrightarrow \quad 0\le x_i\le1$$

여기서 **완화(relaxation)** 란 어려운 제약을 느슨하게 풀어 쉬운 문제로 바꾸는 것이다. 조건을 덜 까다롭게 했으니 완화 문제의 답은 원래 문제보다 좋거나 같고, 따라서 **하한**을 준다. "이 가지를 더 뒤져 봐야 이 값보다 좋을 수 없다"는 판단으로 탐색을 잘라내는 **분기한정법**이 이 하한 위에 세워진다. 어떤 문제에서는 완화해가 저절로 정수로 떨어져 그대로 최적해가 되는데, 최대유량과 이분매칭이 그 예다.

## 목적함수 설계의 함정

> **"측정한 것을 최적화하면, 측정하지 않은 것이 희생된다."** **굿하트의 법칙**은 원래 "지표가 목표가 되는 순간 좋은 지표이기를 그친다"는 말인데, 지표는 진짜 목적의 대리물일 뿐이라 그것만 밀어붙이면 대리물과 본질이 어긋나기 때문이다.

- 클릭률만 최적화 → 낚시성 콘텐츠
- 정확도만 최적화 → 불균형 데이터에서 다수 클래스만 예측
- 속도만 최적화 → 안전 마진 소실

**제약과 정규화가 이를 막는 장치**다. 목적이 여럿일 때는 하나로 억지로 합치는 대신 **파레토 최적** 개념을 쓴다. 어느 목적도 나빠지지 않으면서 다른 목적을 개선할 방법이 더는 없는 지점들을 말하며, 그 지점들이 이루는 곡선(**파레토 프런티어**) 위에서 무엇을 고를지는 수학이 아니라 사람이 결정할 몫이다.

## 실무 워크플로

1. **의사결정 변수**를 정한다 — 무엇을 바꿀 수 있는가
2. **목적함수**를 쓴다 — 무엇을 좋게 만들 것인가
3. **제약**을 쓴다 — 무엇을 지켜야 하는가
4. **볼록성을 확인**한다 — 여기가 갈림길
5. **표준형**에 맞춰본다 → 맞으면 전용 솔버 사용
6. 안 맞으면 근사·완화·휴리스틱

여기서 표준형이란 전용 알고리즘이 이미 완성되어 있는 문제 유형들이다. **LP**(목적·제약이 전부 1차), **QP**(목적이 2차, 제약은 1차), **SOCP**(원뿔 모양 제약까지 허용), **SDP**(행렬이 양반정치라는 제약까지 허용) 순으로 표현력이 넓어지며, 뒤로 갈수록 더 많은 문제를 담을 수 있지만 계산은 무거워진다.

> **5번이 핵심이다.** 문제를 표준형으로 쓸 수 있으면

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="91" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">정식화</text><text x="91" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">목적 + 제약</text>
<rect x="182" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="257" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">볼록?</text><text x="257" y="80" text-anchor="middle" font-size="10" fill="#166B3A">갈림길</text>
<rect x="348" y="40" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="423" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">표준형</text><text x="423" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">LP QP SOCP SDP</text>
<rect x="514" y="40" width="150" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="589" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">솔버</text><text x="589" y="80" text-anchor="middle" font-size="10" fill="#22303C">CVXPY · Gurobi</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">표준형에 들어가면 수십 년 다듬은 솔버가 즉시 푼다</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">직접 알고리즘을 짜는 것은 마지막 수단이다</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#8A4B12">보조변수로 max·절댓값을 선형화하고, 로그로 곱셈을 볼록화한다</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#166B3A">목적함수를 숫자로 바꾸면 굿하트의 법칙 — 지표가 곧 목표가 된다</text>
</svg>
<figcaption>실무 워크플로는 정식화 → 볼록 확인 → 표준형 매칭 → 솔버다. LP·QP·SOCP·SDP 에 들어가면 직접 구현할 필요가 없다. 보조변수와 변환으로 표준형에 넣는 눈이 알고리즘 지식보다 먼저다.</figcaption>
</figure>

수십 년간 다듬어진 솔버(CVXPY, Gurobi, MOSEK)가 즉시 풀어 준다. 직접 알고리즘을 짜는 것은 마지막 수단이다.

## 정리

- 표준형: $\min f$ s.t. $g_i\le0$, $h_j=0$. 최대화·부등식 방향은 부호로 통일.
- **가장 중요한 구분은 볼록 vs 비볼록**이다.
- 해의 존재는 바이어슈트라스(연속 + 컴팩트) 또는 **강제성**이 보장한다. 정규화가 강제성을 만든다.
- 최적성 조건: 무제약은 $\nabla f=0$ + 헤시안, 제약은 KKT. **볼록이면 KKT 가 필요충분**.
- **정식화가 전부다** — 보조변수로 max/절댓값을 선형화, 로그 변환으로 볼록화, 정수 완화.
- 표준형에 맞추면 기존 솔버로 끝난다. 목적함수 설계 시 굿하트의 법칙을 경계한다.
- 정수 변수는 점이 흩어져 있어 집합이 볼록이어도 미분 하강이 통하지 않는다.
- 같은 현실도 정식화에 따라 볼록 LP 가 되기도 NP-난해가 되기도 한다. 알고리즘보다 쓰는 법이 먼저다.
