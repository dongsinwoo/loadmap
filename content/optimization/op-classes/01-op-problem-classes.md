---
id: op-problem-classes
title: "표준 문제군 — LP · QP · SOCP · SDP"
level: advanced
minutes: 36
tags: ["선형계획", "이차계획", "SOCP", "SDP"]
prereq: [op-convexity]
summary: "문제를 표준형에 맞추면 성숙한 솔버가 즉시 풀어준다"
---

> 볼록 최적화 실무의 핵심 기술은 **"내 문제를 어떤 표준형으로 쓸 수 있는가"** 를 알아보는 것이다. 표준형에 들어가면 수십 년간 최적화된 솔버가 즉시 답을 준다.

## 포함 관계

$$\text{LP} \subset \text{QP} \subset \text{SOCP} \subset \text{SDP} \subset \text{일반 볼록}$$

**오른쪽으로 갈수록 표현력이 크지만 비싸다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="120" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="76" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">LP</text><text x="76" y="80" text-anchor="middle" font-size="10" fill="#166B3A">가장 쌈</text>
<rect x="150" y="40" width="120" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="210" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">QP</text><text x="210" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">P psd</text>
<rect x="284" y="40" width="120" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="344" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">SOCP</text><text x="344" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">원뿔</text>
<rect x="418" y="40" width="120" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="478" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">SDP</text><text x="478" y="80" text-anchor="middle" font-size="10" fill="#22303C">행렬</text>
<rect x="552" y="40" width="112" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="608" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">일반</text><text x="608" y="80" text-anchor="middle" font-size="10" fill="#D6455D">가장 비쌈</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">포함 관계. 가능한 한 왼쪽 계열로 쓴다</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">표현력은 오른쪽이 크고, 계산은 왼쪽이 싸다</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#166B3A">표준형에 들어가면 성숙한 솔버가 즉시 푼다</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#8A4B12">정수 제약이 붙으면 볼록해도 NP-난해. MILP 솔버는 실무에서 강하다</text>
</svg>
<figcaption>LP ⊂ QP ⊂ SOCP ⊂ SDP ⊂ 일반 볼록이다. 오른쪽으로 갈수록 표현력이 커지지만 비싸다. 가능한 한 왼쪽 계열로 쓰는 것이 실무의 핵심이고, 표준형에 들어가면 솔버가 즉시 답을 준다.</figcaption>
</figure>

** 가능한 한 왼쪽 계열로 쓰는 것이 좋다.

## LP — 선형계획

$$\min\ \mathbf{c}^T\mathbf{x} \quad\text{s.t.}\quad A\mathbf{x}\le\mathbf{b},\ \mathbf{x}\ge0$$

**기하**: 실행가능 영역이 다면체(각진 상자 모양)이고, **최적해는 반드시 꼭짓점에 있다

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<polygon points="140,50 240,80 220,170 80,160 70,90" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.8"/>
<line x1="40" y1="140" x2="280" y2="70" stroke="#3D4A8C" stroke-width="1.6" stroke-dasharray="4 3"/>
<circle cx="140" cy="50" r="6" fill="#D6455D"/>
<text x="152" y="42" font-size="11" font-weight="700" fill="#D6455D">최적 꼭짓점</text>
<text x="160" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">LP · 등고선이 직선</text>
<text x="500" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#8A4B12">QP · 등고선이 타원</text>
<ellipse cx="500" cy="110" rx="90" ry="52" fill="none" stroke="#3D4A8C" stroke-width="1.4"/>
<ellipse cx="500" cy="110" rx="58" ry="32" fill="none" stroke="#3D4A8C" stroke-width="1.4"/>
<polygon points="430,70 560,60 580,150 450,160" fill="#E8EEF9" fill-opacity="0.45" stroke="#3D4A8C" stroke-width="1.4"/>
<circle cx="470" cy="88" r="5" fill="#D6455D"/>
<text x="340" y="196" text-anchor="middle" font-size="11" fill="#22303C">LP 는 꼭짓점만 훑으면 된다(심플렉스). QP 는 경계 안쪽일 수 있다</text>
</svg>
<figcaption>선형계획의 목적 등고선은 평행한 직선이라 영역을 밀다 마지막에 꼭짓점에 걸린다. 그래서 심플렉스는 내부는 보지 않고 꼭짓점만 이동한다. 이차계획은 등고선이 타원이라 최적점이 경계 안쪽에 올 수 있다.</figcaption>
</figure>

**. 목적함수가 선형이라 등고선이 평행한 직선들이고, 그 직선을 한 방향으로 계속 밀다 보면 영역을 벗어나기 직전에 걸리는 곳이 결국 모서리나 꼭짓점이기 때문이다. 이것이 심플렉스법의 근거다 — 내부는 볼 것 없이 꼭짓점만 훑으면 된다.

### 알고리즘

| 방법 | 특징 |
|---|---|
| **심플렉스법** | 꼭짓점 이동. 실무에서 매우 빠르지만 이론적 최악은 지수시간 |
| **내부점법** | 다항시간 보장. 대규모·조밀 문제에 유리 |

### 응용

- 자원 배분·생산 계획·수송 문제
- 포트폴리오 (선형 위험 척도)
- 네트워크 유량 (최대유량·최소비용유량)
- **$L_1$ / $L_\infty$ 회귀** — 보조변수로 LP 화

$$\min\|A\mathbf{x}-\mathbf{b}\|_1 \implies \min\sum t_i \ \text{s.t.}\ -t_i\le(A\mathbf{x}-\mathbf{b})_i\le t_i$$

## QP — 이차계획

$$\min\ \tfrac12\mathbf{x}^TP\mathbf{x}+\mathbf{q}^T\mathbf{x} \quad\text{s.t.}\quad A\mathbf{x}\le\mathbf{b}$$

**$P\succeq0$ 이면 볼록**, 아니면 NP-난해다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">P psd · 볼록 QP</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#166B3A">몇 초면 풀림</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">음의 고유값 · NP-난해</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#D6455D">골짜기 여러 개</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">행렬 하나의 부호가 난이도를 가른다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">SOCP 는 타원체 불확실성을 노름으로 흡수. 강건 최적화의 언어</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">SDP 는 λ_max · rank 완화를 표현. 슈어 보수가 변환의 열쇠</text>
</svg>
<figcaption>QP는 P가 양반정치일 때만 볼록이다. 음의 고유값이 있으면 그 방향으로 아래로 휘어 골짜기가 여러 개 생긴다. SOCP는 강건 최적화의 언어이고, SDP는 고유값 제약과 핵노름 rank 완화를 담는다.</figcaption>
</figure>

행렬 하나의 부호 조건이 "몇 초면 풀림"과 "사실상 못 풂"을 가르는 셈이라, 이 구분이 결정적이다. $P$ 에 음의 고유값이 있으면 그 방향으로 함수가 아래로 휘어 골짜기가 여러 개 생기기 때문이다.

### 응용

- **최소제곱 + 제약**: $\min\|A\mathbf{x}-\mathbf{b}\|^2$ s.t. $\mathbf{x}\ge0$ (비음 최소제곱)
- **마코위츠 포트폴리오**: $\min \mathbf{w}^T\Sigma\mathbf{w}$ s.t. $\boldsymbol\mu^T\mathbf{w}\ge r$, $\sum w_i=1$. 목표 수익률 이상을 지키면서 위험(수익률의 분산)을 최소화하는 자산 배분이며, 분산이 곧 이차형식이라 자연스럽게 QP 가 된다
- **SVM**: 힌지 손실 + $L_2$ 정규화
- **MPC**: 예측 구간의 상태·입력 비용 최소화 (실시간으로 매 스텝 QP 를 푼다)
- **라쏘**: $\min\|A\mathbf{x}-\mathbf{b}\|^2+\lambda\|\mathbf{x}\|_1$ → 변수 분할로 QP

## SOCP — 2차 원뿔 계획

$$\min\ \mathbf{c}^T\mathbf{x} \quad\text{s.t.}\quad \|A_i\mathbf{x}+\mathbf{b}_i\|_2\le\mathbf{c}_i^T\mathbf{x}+d_i$$

제약이 **"노름 ≤ 선형"** 형태다. $\|\mathbf{x}\|\le t$ 를 그려 보면 위로 벌어지는 아이스크림콘 모양이 되므로 **2차 원뿔**이라 부른다.

### 표현할 수 있는 것들

- 모든 QP (이차 제약도 포함)
- **강건 최적화(robust optimization)**: 계수를 정확히 모를 때, 그 값이 어떤 범위 안에서 어떻게 나오든 제약이 지켜지도록 하는 것. 평균적으로 좋은 답이 아니라 **최악의 경우에도 안전한 답**을 구한다

$$\mathbf{a}^T\mathbf{x}\le b \ \forall\mathbf{a}\in\mathcal{E} \iff \bar{\mathbf{a}}^T\mathbf{x}+\|P\mathbf{x}\|_2\le b$$

왼쪽은 "타원체 $\mathcal{E}$ 안의 모든 $\mathbf{a}$ 에 대해"라는 무한히 많은 제약인데, 최악의 경우를 미리 계산해 넣으면 $\|P\mathbf{x}\|_2$ 라는 항 하나로 압축된다. **불확실성이 노름 항, 즉 안전 여유(margin)로 흡수되는 것**이며, 이것이 강건 최적화가 SOCP 로 풀리는 이유다.

- **기회 제약(chance constraint)**: $P(\mathbf{a}^T\mathbf{x}\le b)\ge1-\epsilon$ — 반드시 지키라는 대신 "95% 확률로 지키면 된다"고 완화한 제약이다. 정규분포를 가정하면 이것도 위와 같은 형태가 되어 SOCP 로 풀린다
- 최소 부피 포함 타원체, 시설 위치 문제

## SDP — 반정치 계획

$$\min\ \text{tr}(CX) \quad\text{s.t.}\quad \text{tr}(A_iX)=b_i,\ X\succeq0$$

변수가 **행렬**이고 제약이 양반정치성이다.

### 왜 강력한가

**"고유값에 대한 제약"을 선형으로 표현할 수 있다.**

$$\lambda_{\max}(X)\le t \iff tI-X\succeq0$$

### 응용

- **행렬 완성**: 핵노름 최소화 (Netflix 문제)

$$\min\|X\|_* \ \text{s.t.}\ X_{ij}=M_{ij} \ \text{(관측된 항목)}$$

**행렬 완성(matrix completion)** 이란 일부 항목만 관측된 행렬의 빈칸을 채우는 문제로, 사용자×영화 평점표에서 안 본 영화의 점수를 메우는 추천 시스템이 그 예다. 아무 값이나 넣으면 답이 무한히 많으므로 "숨은 요인이 몇 개뿐일 것", 즉 rank 가 낮을 것이라는 가정을 넣는데, rank 는 특이값 중 0 이 아닌 것의 **개수**라 최적화가 불가능하다. **핵노름(nuclear norm)** 은 그 개수 대신 특이값의 **합**을 쓰는 것으로, rank 의 볼록 완화다. $L_1$ 이 $L_0$ 의 완화인 것과 정확히 같은 구조다.

- **제어 이론**: 리아푸노프 안정성 조건 $A^TP+PA\prec0$, $P\succ0$ 이 그대로 행렬 부등식이라 SDP 로 풀린다
- **최대컷 완화** (Goemans-Williamson): 그래프의 정점을 두 편으로 갈라 가로지르는 간선을 최대화하는 NP-난해 문제인데, SDP 로 완화해 풀면 **최적값의 0.878배 이상**을 보장하는 답을 얻는다. 정확히 못 풀어도 얼마나 좋은지는 보장할 수 있다는 근사 알고리즘의 대표 사례다
- 실험 설계, 스펙트럼 클러스터링 완화

**비용**: 변수가 $n\times n$ 행렬이라 $n$ 이 수백만 되어도 무거워진다.

## 슈어 보수 — SDP 변환의 열쇠

$$\begin{bmatrix}A & B\\ B^T & C\end{bmatrix}\succeq0 \iff A\succ0,\ C-B^TA^{-1}B\succeq0$$

**슈어 보수(Schur complement)** 는 블록 행렬의 양반정치성을 더 작은 조건들로 쪼개 주는 항등식이다. 이를 거꾸로 쓰면 $C-B^TA^{-1}B\succeq0$ 처럼 역행렬과 곱이 뒤엉킨 비선형 조건을, 왼쪽의 커다란 블록 행렬 하나가 양반정치라는 조건으로 바꿔 쓸 수 있다. 후자는 변수에 대해 1차식이라 **선형 행렬 부등식(LMI)** 이라 부르며 SDP 로 곧장 풀린다.

$$\frac{\|\mathbf{x}\|^2}{t}\le s \iff \begin{bmatrix}sI & \mathbf{x}\\ \mathbf{x}^T & t\end{bmatrix}\succeq0$$

제어 이론의 LMI 기법이 전부 이 변환 위에 있다.

## DCP — 볼록성 자동 검증

CVXPY 같은 모델링 언어는 **Disciplined Convex Programming** 규칙으로 볼록성을 자동 판정한다.

```python
import cvxpy as cp
x = cp.Variable(n)
objective = cp.Minimize(cp.sum_squares(A @ x - b) + lam * cp.norm(x, 1))
constraints = [x >= 0, cp.sum(x) == 1]
cp.Problem(objective, constraints).solve()
```

**규칙**: 아는 볼록 원자(atom)를 볼록성 보존 연산으로만 조립하면 볼록이 보장된다. 규칙을 어기면 "DCP 위반" 오류가 나므로, **볼록성을 스스로 증명할 필요가 없다.**

> 수학적으로 볼록인데 DCP 규칙에 안 맞는 경우도 있다. 그럴 때는 동등한 형태로 다시 써야 한다 — 이것이 최적화 모델링의 기술이다.

## 정수 계획

변수에 $x_i\in\mathbb{Z}$ 가 붙으면 **볼록해도 NP-난해**다.

| 문제 | 이름 |
|---|---|
| 선형 + 정수 | **MILP** |
| 이차 + 정수 | MIQP |

**해법**: **분기한정법**은 정수 조건을 풀어 LP 로 완화해 하한을 얻고, $x=0.4$ 처럼 정수가 아닌 변수를 골라 "$x\le0$"과 "$x\ge1$" 두 가지로 갈라(분기) 탐색하되, 하한이 이미 찾은 답보다 나쁜 가지는 통째로 버린다. **절단평면**은 정수해는 전부 남기면서 소수해만 잘라내는 부등식을 추가해 완화를 조여 가는 기법이다.

**실무 규모**: MILP 는 상용 솔버(Gurobi, CPLEX)로 변수 수십만 개까지 실용적으로 풀린다. 이론적 어려움과 실무 가능성이 다른 대표적 영역이다.

## 문제를 표준형으로 옮기는 요령

| 원래 형태 | 변환 |
|---|---|
| $\max_i \|a_i^T\mathbf{x}-b_i\|$ | 보조변수 $t$ → LP |
| $\|\mathbf{x}\|_1$ | $\mathbf{x}=\mathbf{u}-\mathbf{v}$, $\mathbf{u},\mathbf{v}\ge0$ → LP |
| 분수 목적함수 | Charnes-Cooper 변환 → LP |
| 곱셈 목적함수 | 로그 변환 → 볼록 |
| $\|\mathbf{x}\|_2\le t$ | 그대로 SOCP |
| $\lambda_{\max}(X)\le t$ | $tI-X\succeq0$ → SDP |
| rank 최소화 | 핵노름 완화 → SDP |

## 정리

- $\text{LP}\subset\text{QP}\subset\text{SOCP}\subset\text{SDP}$ — 왼쪽일수록 싸다.
- **LP 의 최적해는 꼭짓점**에 있다(심플렉스의 근거). $L_1$·$L_\infty$ 회귀가 LP 로 환원된다.
- **QP 는 $P\succeq0$ 일 때만 볼록**. SVM·포트폴리오·MPC 가 여기 속한다.
- **SOCP 는 강건 최적화의 언어** — 타원체 불확실성이 노름 항으로 흡수된다.
- **SDP 는 고유값 제약과 rank 완화**(핵노름)를 표현한다. 슈어 보수가 변환의 열쇠.
- 정수 제약이 붙으면 볼록해도 NP-난해지만, 상용 MILP 솔버는 실무에서 매우 강력하다.
- **CVXPY 의 DCP 규칙**을 쓰면 볼록성을 직접 증명하지 않아도 된다.
- $L_1$/$L_\infty$ 회귀는 보조변수로 LP 가 되고, rank 최소화는 핵노름으로 SDP 완화가 된다.
- DCP 규칙을 지키면 볼록성을 직접 증명하지 않아도 솔버가 받아 준다.
