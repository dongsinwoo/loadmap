---
id: op-constrained-methods
title: "제약 최적화 알고리즘"
level: advanced
minutes: 36
tags: ["사영경사법", "벌점법", "내부점법", "ADMM"]
prereq: [op-duality]
summary: "제약을 어떻게 다룰 것인가 — 밀어넣기, 벌주기, 피해가기"
---

> 제약을 처리하는 전략은 크게 셋이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">사영</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">밖으로 나가면 되밀기</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">벌점</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">위반에 비용</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">장벽</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">경계에 못 가게</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">제약을 다루는 세 전략. 사영이 싸고, 벌점은 조건수가 터지고, 장벽이 솔버 주력</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">prox 는 사영의 일반화. L1 의 prox 가 소프트 임계화 (ISTA)</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">ADMM 은 분리 가능한 문제를 교대 최소화로 병렬화한다</text>
</svg>
<figcaption>제약 처리의 큰 갈래는 세 가지다. 실행가능 영역으로 되밀기(사영), 위반에 벌점, 경계에 못 가게 막는 장벽. 사영은 상자·공처럼 공식이 싼 집합에서만 실용적이고, 상용 솔버는 내부점(장벽)이 주력이다.</figcaption>
</figure>

**① 실행가능 영역으로 되밀기(사영)**, **② 위반에 벌점 주기(벌점·증강 라그랑주)**, **③ 경계에 못 가게 막기(장벽·내부점)**. 각각의 장단이 뚜렷하다.

## ① 사영 경사법 (Projected Gradient)

$$\mathbf{x}_{k+1}=\Pi_\mathcal{C}\left(\mathbf{x}_k-\alpha\nabla f(\mathbf{x}_k)\right)$$

여기서 $\Pi_\mathcal{C}$ 는 **정사영 연산자**로, 주어진 점에서 가장 가까운 실행가능한 점을 찾아 준다. 제약을 신경 쓰지 않고 일단 내려간 뒤, 영역 밖으로 나갔으면 가장 가까운 안쪽 지점으로 되밀어 넣는 것이다. $\mathcal{C}$ 가 볼록이면 그런 점이 언제나 유일하게 정해지고(움푹 팬 곳이 없으므로), 수렴률도 무제약일 때와 같다.

**사영이 싼 경우에만 쓸 수 있다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="91" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">상자 clip</text><text x="91" y="80" text-anchor="middle" font-size="10" fill="#166B3A">O(n)</text>
<rect x="182" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="257" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">L2 공</text><text x="257" y="80" text-anchor="middle" font-size="10" fill="#166B3A">정규화 한 줄</text>
<rect x="348" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="423" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">단체</text><text x="423" y="80" text-anchor="middle" font-size="10" fill="#166B3A">O(n log n)</text>
<rect x="514" y="40" width="150" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="589" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">다면체</text><text x="589" y="80" text-anchor="middle" font-size="10" fill="#D6455D">QP 를 또 품</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">사영이 공식 한 줄로 끝나는 집합에서만 실용적</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">일반 다면체는 사영 자체가 최적화. 배보다 배꼽</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#166B3A">g = L1 이면 prox 가 작은 성분을 정확히 0 으로</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#8A4B12">FISTA = 소프트 임계화 + Nesterov</text>
</svg>
<figcaption>사영 경사법은 제약 집합으로의 정사영이 쌀 때만 쓴다. 상자 clip, L2 공 정규화, 단체 정렬은 공식으로 끝나고, 일반 다면체는 사영이 또 하나의 QP다. L1 정규화의 prox는 소프트 임계화로 희소해를 만든다.</figcaption>
</figure>

**

| 집합 | 사영 |
|---|---|
| 상자 $[l,u]$ | 성분별 clip — $O(n)$ |
| $L_2$ 공 | $\mathbf{x}\cdot\min(1, r/\|\mathbf{x}\|)$ |
| 비음 영역 | $\max(\mathbf{x},0)$ |
| 단체(simplex) | $O(n\log n)$ 정렬 기반 |
| 일반 다면체 | **QP 를 풀어야 함** — 비쌈 |

여기서 **단체(simplex)** 란 성분이 모두 0 이상이고 합이 1 인 점들의 집합, 즉 확률분포가 사는 공간이다. 상자 제약의 사영이 그냥 범위 밖 값을 잘라내는 `clip` 한 줄인 것처럼, **사영이 공식 한 줄로 끝나는 집합에서만 이 방법이 실용적**이다. 일반 다면체는 사영 자체가 또 하나의 최적화 문제라 배보다 배꼽이 커진다.

### 근접 경사법 (Proximal Gradient)

사영을 일반화한 것. $\min f(\mathbf{x})+g(\mathbf{x})$ 에서 $f$ 는 매끄럽고 $g$ 는 아닐 때

$$\mathbf{x}_{k+1}=\text{prox}_{\alpha g}\left(\mathbf{x}_k-\alpha\nabla f\right), \qquad \text{prox}_{\alpha g}(\mathbf{v})=\arg\min_\mathbf{x}\left(g(\mathbf{x})+\frac{1}{2\alpha}\|\mathbf{x}-\mathbf{v}\|^2\right)$$

**근접 연산자 prox** 는 "$g$ 를 줄이되 원래 자리에서 너무 멀어지지는 말라"는 절충을 푸는 것이다. $g$ 가 제약 집합 밖에서 무한대인 함수라면 이것이 정확히 정사영이 되므로, 사영의 일반화가 맞다.

**$g=\lambda\|\mathbf{x}\|_1$ 이면 prox 가 소프트 임계화(soft thresholding)** 가 된다.

$$\text{prox}(v)=\text{sign}(v)\max(|v|-\alpha\lambda,\ 0)$$

즉 크기가 $\alpha\lambda$ 이하인 성분은 **정확히 0 으로 만들고**, 나머지는 그만큼 크기를 깎아 0 쪽으로 당긴다. 단순히 0 으로 자르는 하드 임계화와 달리 살아남은 값도 함께 줄인다고 해서 "소프트"다. 이것이 **라쏘를 푸는 ISTA 알고리즘**이며, 미분 불가능한 $L_1$ 이 오히려 한 줄 공식으로 처리된다. **FISTA** 는 여기에 Nesterov 가속을 붙여 $O(1/k^2)$ 를 달성한 버전이다.

## ② 벌점법 (Penalty Method)

$$\min\ f(\mathbf{x})+\frac{\rho}{2}\sum_j h_j(\mathbf{x})^2+\frac\rho2\sum_i\max(0,g_i(\mathbf{x}))^2$$

제약 위반에 벌점을 주고 $\rho\to\infty$ 로 키운다.

$\rho$ 가 유한하면 제약을 조금 어기고 목적함수를 줄이는 쪽이 이득일 수 있어 해가 정확하지 않다. 그래서 $\rho$ 를 키워야 하는데, 여기서 문제가 생긴다.

**장점**: 무제약 문제로 바뀌어 기존 솔버를 쓸 수 있다.
**치명적 단점**: $\rho$ 가 커질수록 제약 방향의 곡률만 $\rho$ 배로 치솟아 등고선이 극단적으로 길쭉해진다. 즉 **조건수가 폭발**해 정작 풀기가 어려워진다.

### 증강 라그랑주 — 벌점의 문제를 해결

$$\mathcal{L}_\rho=f(\mathbf{x})+\boldsymbol\lambda^T\mathbf{h}(\mathbf{x})+\frac\rho2\|\mathbf{h}(\mathbf{x})\|^2$$

**라그랑주 항을 함께 두고 승수를 갱신**한다.

$$\boldsymbol\lambda_{k+1}=\boldsymbol\lambda_k+\rho\,\mathbf{h}(\mathbf{x}_{k+1})$$

갱신식을 보면 제약을 어긴 만큼 승수가 그 방향으로 커진다. 즉 벌점의 세기를 무작정 올리는 대신 **어긴 쪽에 정확히 필요한 만큼의 힘을 학습**하는 셈이다.

> **$\rho$ 를 무한대로 보내지 않아도 정확한 해에 수렴한다.** 승수가 제약을 붙드는 몫을 대신 맡아 주므로 벌점을 극단적으로 키울 필요가 없고, 그래서 조건수 폭발이 일어나지 않는다.

### ADMM

목적함수가 분리 가능할 때 증강 라그랑주를 **교대로** 최소화한다.

$$\min f(\mathbf{x})+g(\mathbf{z}) \quad\text{s.t.}\quad A\mathbf{x}+B\mathbf{z}=\mathbf{c}$$

$$\mathbf{x}^{k+1}=\arg\min\mathcal{L}_\rho(\mathbf{x},\mathbf{z}^k,\mathbf{u}^k)$$
$$\mathbf{z}^{k+1}=\arg\min\mathcal{L}_\rho(\mathbf{x}^{k+1},\mathbf{z},\mathbf{u}^k)$$
$$\mathbf{u}^{k+1}=\mathbf{u}^k+A\mathbf{x}^{k+1}+B\mathbf{z}^{k+1}-\mathbf{c}$$

**ADMM(교대방향 승수법)** 의 요령은 원래 하나였던 변수를 $\mathbf{x}$ 와 $\mathbf{z}$ 로 복제해 놓고 "둘이 같아야 한다"는 제약으로 묶는 것이다. 그러면 어려운 항들이 서로 다른 변수에 흩어져, 각각은 쉬운 문제가 된다. 이후 한쪽을 고정하고 다른 쪽을 최적화하기를 **교대로** 반복하며, $\mathbf{u}$ 는 두 복제본의 불일치를 누적하는 승수다. 분산 학습, 컨센서스 최적화, 영상 복원, 희소 역공분산 추정에 널리 쓰이며, 수렴은 느리지만 각 단계가 병렬화되어 대규모에 강하다.

## ③ 내부점법 (Interior Point)

$$\min\ f(\mathbf{x})-\mu\sum_i\log(-g_i(\mathbf{x}))$$

**로그 장벽**이 경계에 다가가면 $+\infty$ 로 발산해 실행가능 영역 **내부에 머물게** 한다.

**로그 장벽**이란 제약 경계에 가까워질수록 $-\log$ 값이 치솟아 사실상 벽처럼 막아 주는 항이다. 벌점법이 "나가면 벌준다"라면 이쪽은 "아예 못 나가게 한다"이며, 그래서 반복 내내 실행가능 영역 **안쪽**에 머문다는 뜻으로 내부점법이라 부른다.

$\mu$ 가 크면 벽이 두꺼워 한가운데로 밀리고, $\mu\to0$ 으로 줄이면 벽이 얇아져 해가 진짜 최적점(대개 경계 위)으로 다가간다. $\mu$ 값마다의 해를 이은 곡선을 **중심 경로(central path)** 라 하며, 알고리즘은 이 길을 따라 미끄러져 내려간다.

### 왜 강력한가

- **다항시간 보장** — 볼록 문제를 이론적으로 효율적으로 푼다
- 반복 수가 $O(\sqrt m\log\frac1\epsilon)$ 로 **문제 크기에 거의 무관**하게 적다 (보통 20~50회)
- LP·QP·SOCP·SDP 를 **통일된 틀**로 처리

**단점**: 각 반복에서 큰 선형계를 풀어야 하고(뉴턴 스텝), 희소성 활용이 까다롭다.

> **상용 솔버(Gurobi, MOSEK, CVXOPT)의 주력 알고리즘**이다. LP 에서는 심플렉스법과 경쟁하는데, 대규모·조밀 문제는 내부점, 웜스타트가 필요한 경우는 심플렉스가 유리하다.

## ④ 활성집합법 (Active Set)

**어떤 부등식 제약이 활성인지 추측**하고, 그것들을 등식으로 바꿔 푼 뒤 추측을 수정한다.

비활성 제약은 어차피 여유가 있어 답에 영향을 주지 않으므로, 실제로 붙들고 있는 제약만 골라내면 등식 제약 문제로 단순해진다는 발상이다.

- LP 의 심플렉스법이 바로 이 계열이다. 다면체의 꼭짓점을 옮겨 다니는데, 꼭짓점이 곧 "어떤 제약들이 활성인가"의 한 조합이다
- **웜스타트가 강력**하다. 여기서 웜스타트란 이전에 푼 해에서 이어서 시작하는 것으로, 문제가 조금만 바뀌었다면 활성 제약 집합도 거의 그대로라 몇 반복이면 끝난다
- 그래서 매 순간 비슷한 문제를 반복해 푸는 **MPC(모델 예측 제어)** 에서 필수적이다

## 순차 이차 계획법 (SQP)

비선형 제약 문제를 **매 반복 QP 로 근사**해 푼다.

$$\min_\mathbf{d}\ \nabla f^T\mathbf{d}+\tfrac12\mathbf{d}^TB\mathbf{d} \quad\text{s.t.}\quad \nabla g_i^T\mathbf{d}+g_i\le0$$

목적함수는 2차 근사, 제약은 1차 근사. **제약 있는 뉴턴법**에 해당하며, $B$ 는 라그랑주 함수의 헤시안(또는 BFGS 근사)이다.

비선형 최적화의 표준 알고리즘이며, SciPy 의 `SLSQP`, 상용 `SNOPT` 가 이 계열이다.

## 선택 가이드

| 상황 | 방법 |
|---|---|
| 상자·노름 제약, 사영이 쌈 | **사영 경사법** |
| $f$ 매끄럽 + $g$ 비매끄러움 ($L_1$) | **근접 경사법 (ISTA/FISTA)** |
| 분리 가능, 분산 처리 | **ADMM** |
| 중소 규모 볼록 (LP/QP/SOCP/SDP) | **내부점법** (CVXPY + 솔버) |
| 비슷한 문제 반복, 웜스타트 | 활성집합법 (심플렉스) |
| 일반 비선형 제약 | **SQP** |
| 등식 제약, 정확한 해 필요 | 증강 라그랑주 |

## 실무 조언

- **직접 구현하지 말고 모델링 언어를 쓴다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">순수 벌점 ρ→∞</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#D6455D">조건수 폭발</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">증강 라그랑주</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">승수가 벌점을 대신</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">ρ 를 키우지 않고도 제약을 맞춘다. ADMM 의 기반</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">내부점은 로그 장벽으로 경계에 못 가게. 반복 수 적고 다항시간</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">실무는 CVXPY + DCP 규칙 + 검증된 솔버</text>
</svg>
<figcaption>순수 벌점법은 ρ를 무한대로 키워야 해서 조건수가 터진다. 증강 라그랑주는 승수가 벌점의 일을 나눠 가져 ρ를 키우지 않고도 제약을 맞춘다. 내부점법은 로그 장벽으로 내부에 머물며 상용 솔버의 주력이다.</figcaption>
</figure>

** CVXPY 에 문제를 수식 그대로 쓰면 **DCP 규칙**(아는 볼록함수들을 볼록성이 보존되는 방식으로만 조립했는지 검사하는 규칙)으로 볼록성을 자동 검증한 뒤 적절한 솔버로 넘겨 준다.
- 제약이 서로 모순되어 만족하는 점이 아예 없는 상태를 **실행 불가능(infeasible)** 이라 하며 솔버가 알려 준다. 이때는 **제약을 완화하거나 소프트 제약**으로 바꾼다. 소프트 제약이란 **슬랙 변수**(어긴 정도를 담는 변수)를 두어 위반을 허용하되 그 크기에 벌점을 매기는 방식이다.
- 스케일링이 중요하다. 제약과 변수의 단위가 크게 다르면 수치 문제가 생긴다.

## 정리

- **사영 경사법**: 사영이 싼 집합(상자·공·단체)에서 최선. 일반화가 **근접 경사법**이며 $L_1$ 의 prox 가 소프트 임계화(ISTA/FISTA).
- **벌점법**은 $\rho\to\infty$ 에서 조건수가 폭발 → **증강 라그랑주**가 승수로 이를 해결.
- **ADMM** 은 분리 가능한 문제를 교대 최소화로 병렬화한다.
- **내부점법**은 로그 장벽으로 내부에 머물며, 반복 수가 적고 다항시간이 보장되어 상용 솔버의 주력이다.
- 활성집합법은 웜스타트에 강해 MPC 에 적합하고, **SQP** 는 비선형 제약의 표준이다.
- 실무는 **CVXPY 같은 모델링 언어 + 검증된 솔버**를 쓴다.
- 활성집합법은 웜스타트에 강해 MPC 에 적합하고, SQP 는 비선형 제약의 표준이다.
- 제약과 변수의 단위가 크게 다르면 수치 문제가 생긴다. 스케일링이 솔버 성능이다.
