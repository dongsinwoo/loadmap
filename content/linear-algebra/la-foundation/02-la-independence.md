---
id: la-independence
title: "일차독립 · 기저 · 차원"
level: basic
minutes: 38
tags: ["일차독립", "기저", "차원"]
prereq: [la-vector]
summary: "공간을 낭비 없이 기술하는 최소 집합을 찾는다"
---

> span 은 "이 벡터들로 무엇을 만들 수 있는가"를 묻는다. 이번 레슨은 반대 방향이다 — **"낭비 없이 만들려면 몇 개가 필요한가"**. 그 답이 기저(basis)와 차원(dimension)이고, 여기서부터 좌표라는 개념이 생긴다.

## 일차독립의 정의

벡터 $\mathbf{v}_1, \dots, \mathbf{v}_k$ 에 대해

$$c_1\mathbf{v}_1 + \cdots + c_k\mathbf{v}_k = \mathbf{0}$$

를 만족하는 해가 $c_1 = \cdots = c_k = 0$ **뿐**이면 **일차독립(linearly independent)**, 그렇지 않은 해가 하나라도 있으면 **일차종속(dependent)** 이다.

### 정의를 말로 옮기면

일차종속이라는 것은, 어떤 벡터 하나를 **나머지 벡터들의 선형결합으로 표현할 수 있다**는 뜻이다. 즉 그 벡터는 정보를 추가하지 않는 **군더더기**다.

$$c_1 \ne 0 \implies \mathbf{v}_1 = -\frac{c_2}{c_1}\mathbf{v}_2 - \cdots - \frac{c_k}{c_1}\mathbf{v}_k$$

> **핵심 직관** — 일차독립은 "서로 다른 방향을 가리킨다"가 아니라 **"어느 하나도 나머지로 대체될 수 없다"** 이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lai1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lai1b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="lai1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="160" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">일차독립 — 어느 하나도 나머지로 못 만듦</text>
<text x="500" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">일차종속 — 하나가 군더더기</text>
<line x1="90" y1="120" x2="230" y2="120" stroke="#9AAAB8"/><line x1="160" y1="190" x2="160" y2="50" stroke="#9AAAB8"/>
<line x1="160" y1="120" x2="230" y2="80" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#lai1g)"/>
<line x1="160" y1="120" x2="200" y2="175" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#lai1b)"/>
<text x="236" y="78" font-size="10.5" fill="#166B3A">v₁</text>
<text x="214" y="168" font-size="10.5" fill="#3D4A8C">v₂</text>
<line x1="430" y1="120" x2="570" y2="120" stroke="#9AAAB8"/><line x1="500" y1="190" x2="500" y2="50" stroke="#9AAAB8"/>
<line x1="500" y1="120" x2="570" y2="70" stroke="#D6455D" stroke-width="2.2" marker-end="url(#lai1r)"/>
<line x1="500" y1="120" x2="546" y2="86" stroke="#B7791F" stroke-width="2.2" marker-end="url(#lai1r)"/>
<text x="578" y="64" font-size="10.5" fill="#D6455D">v₁</text>
<text x="430" y="92" font-size="10.5" fill="#8A4B12">v₂ = 2v₁</text>
<text x="340" y="204" text-anchor="middle" font-size="11" fill="#22303C">독립 ≠ "서로 다른 방향을 가리킨다" — "어느 하나도 나머지로 대체 불가"</text>
</svg>
<figcaption>일차독립의 기하. 왼쪽 두 벡터는 서로를 상수배로 만들 수 없다. 오른쪽은 v₂ = 2v₁ 이라 하나를 빼도 span 이 그대로다. 독립은 "각도가 크다"가 아니라 "정보가 겹치지 않는다"는 뜻이다. 영벡터가 섞이면 무조건 종속이고, ℝⁿ 에서 n개보다 많으면 볼 것도 없이 종속이다.</figcaption>
</figure>



### 바로 판정할 수 있는 경우들

- 영벡터가 포함되어 있으면 → 무조건 **종속** ($1 \cdot \mathbf{0} = \mathbf{0}$)
- 벡터가 2개일 때 → 한쪽이 다른 쪽의 스칼라배면 종속, 아니면 독립
- $\mathbb{R}^n$ 에서 벡터가 $n$개보다 많으면 → 무조건 **종속**. 미지수 $c_i$ 는 벡터 개수만큼 있는데 식은 성분 개수인 $n$ 개뿐이라 변수가 식보다 많고, 그러면 0 이 아닌 해(**자명하지 않은 해**)가 반드시 생기기 때문이다. 여기서 자명한 해란 전부 0 인 해를 말한다

이 마지막 항목이 자주 나오는 시험 포인트다. $\mathbb{R}^3$ 에 있는 벡터 4개는 볼 것도 없이 종속이다.

## 판정 방법 — 행렬로 환원

벡터들을 열로 세워 행렬 $A = [\mathbf{v}_1 \; \mathbf{v}_2 \; \cdots \; \mathbf{v}_k]$ 를 만들면, 일차독립 조건은

$$A\mathbf{c} = \mathbf{0} \text{ 의 해가 } \mathbf{c} = \mathbf{0} \text{ 뿐}$$

즉 **$A$ 의 영공간이 $\{\mathbf{0}\}$ 이다**. 여기서 **영공간(null space)** 이란 $A$ 를 곱했을 때 0 이 되어 버리는 벡터들의 모임으로, "이 변환이 뭉개 버리는 방향"의 집합이다. 영공간에 0 말고는 아무것도 없다는 것이 곧 뭉개지는 방향이 없다는 뜻이고, 그것이 일차독립이다.

실무적으로는 가우스 소거 후 **피벗의 개수 = 벡터의 개수**인지 보면 된다. **피벗(pivot)** 이란 소거를 마친 계단 모양 행렬에서 각 행의 맨 앞에 남은 0 이 아닌 원소로, 계단 하나가 진짜 새로운 방향 하나에 대응한다.

$$
A = \begin{bmatrix} 1 & 2 & 3 \\ 2 & 4 & 7 \\ 3 & 6 & 8 \end{bmatrix}
\xrightarrow{\text{소거}}
\begin{bmatrix} 1 & 2 & 3 \\ 0 & 0 & 1 \\ 0 & 0 & 0 \end{bmatrix}
$$

피벗이 1열·3열에 2개뿐이고 벡터는 3개 → **종속**. 실제로 두 번째 열은 첫 번째 열의 2배다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">열 3개를 세워 소거 — 피벗이 곧 독립인 방향의 개수</text>
<text x="150" y="52" text-anchor="middle" font-size="12" fill="#3D4A8C">A</text>
<rect x="40" y="62" width="220" height="78" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/>
<text x="150" y="92" text-anchor="middle" font-size="13" fill="#22303C">1  2  3</text>
<text x="150" y="112" text-anchor="middle" font-size="13" fill="#22303C">2  4  7</text>
<text x="150" y="132" text-anchor="middle" font-size="13" fill="#22303C">3  6  8</text>
<text x="340" y="100" font-size="18" fill="#5E6B78">→</text>
<text x="510" y="52" text-anchor="middle" font-size="12" fill="#166B3A">RREF</text>
<rect x="400" y="62" width="240" height="78" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="520" y="92" text-anchor="middle" font-size="13" fill="#166B3A">1  2  3</text>
<text x="520" y="112" text-anchor="middle" font-size="13" fill="#166B3A">0  0  1</text>
<text x="520" y="132" text-anchor="middle" font-size="13" fill="#5E6B78">0  0  0</text>
<text x="340" y="168" text-anchor="middle" font-size="11" fill="#D6455D">피벗 2개 · 벡터 3개 → 종속. 2열은 1열의 2배</text>
<text x="340" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">피벗 개수 = 벡터 개수 이면 독립. 영공간은 {0} 뿐이다</text>
</svg>
<figcaption>행렬로 환원하는 판정. 벡터를 열로 세운 A 에 대해 Ac = 0 의 해가 자명한지가 독립성이다. 소거 후 피벗 개수가 열 개수와 같으면 영공간이 {0} 이고 독립, 작으면 종속이다. 예제의 2열은 1열의 2배라 피벗이 두 개뿐이다. 실무에서는 이 피벗 개수가 곧 rank 다.</figcaption>
</figure>



## 기저(basis)

부분공간 $W$ 에 대해, 벡터 집합 $B = \{\mathbf{b}_1, \dots, \mathbf{b}_n\}$ 가

1. $\text{span}(B) = W$ — 빠짐없이 다 만들고 (**충분**)
2. $B$ 가 일차독립 — 군더더기가 없다 (**최소**)

를 모두 만족하면 $B$ 를 $W$ 의 **기저**라 한다.

> 기저 = **필요충분한 최소한의 재료 목록**. 하나라도 빼면 못 만들고, 하나라도 더하면 낭비다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="180" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="130" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">span = W</text><text x="130" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">빠짐없이 만든다</text>
<rect x="250" y="40" width="180" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">일차독립</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">군더더기 없음</text>
<rect x="460" y="40" width="180" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="550" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">기저</text><text x="550" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">필요충분한 최소</text>
<text x="340" y="140" text-anchor="middle" font-size="11.5" fill="#22303C">하나라도 빼면 못 만들고, 하나라도 더하면 낭비</text>
<text x="340" y="168" text-anchor="middle" font-size="11" fill="#3D4A8C">독립이 좌표의 유일성을 보장한다</text>
<text x="340" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">종속인 집합으로도 span 은 되지만, 같은 벡터의 좌표가 여러 개가 된다</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#166B3A">dim W = n 이면 n개의 독립 또는 n개의 생성만 확인하면 기저다</text>
</svg>
<figcaption>기저 = span 하면서 독립. 충분(다 만들고)과 최소(군더더기 없음)를 동시에 만족하는 재료 목록이다. 일차독립이 필요한 진짜 이유는 좌표의 유일성이다. 두 표현이 있으면 차를 0 으로 만드는 비자명 결합이 생기고, 독립이면 그런 결합이 없다. 차원이 n 일 때 벡터 n개는 독립과 생성 중 하나만 보면 된다.</figcaption>
</figure>



### 좌표는 기저가 있어야 존재한다

기저 $B$ 를 고정하면, $W$ 의 모든 벡터 $\mathbf{w}$ 는 **유일한** 방법으로

$$\mathbf{w} = c_1\mathbf{b}_1 + \cdots + c_n\mathbf{b}_n$$

로 표현된다. 이 $(c_1, \dots, c_n)$ 이 기저 $B$ 에 대한 $\mathbf{w}$ 의 **좌표**다.

**유일성이 왜 성립하는가**: 두 표현 $\sum c_i \mathbf{b}_i = \sum d_i \mathbf{b}_i$ 가 있다면 $\sum (c_i - d_i)\mathbf{b}_i = \mathbf{0}$ 이고, 일차독립이므로 $c_i - d_i = 0$, 즉 $c_i = d_i$. **일차독립이 곧 좌표의 유일성을 보장한다.**

이것이 일차독립을 요구하는 진짜 이유다. 종속인 집합으로도 span 은 할 수 있지만, 좌표가 유일하지 않아 "표현"으로서 쓸모가 없다.

## 차원(dimension)

한 부분공간의 기저는 여러 개지만, **원소의 개수는 항상 같다**. 어떻게 고르든 개수가 변하지 않는 이런 값을 **불변량(invariant)** 이라 하고, 기저의 크기라는 이 불변량을 **차원** $\dim W$ 라 한다.

$\mathbb{R}^2$ 에서:

- $\{(1,0), (0,1)\}$ — 표준기저
- $\{(1,1), (1,-1)\}$ — 회전된 기저
- $\{(2,0), (1,3)\}$ — 비스듬한 기저

셋 다 기저이고, 셋 다 원소가 2개다. $\dim \mathbb{R}^2 = 2$.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lai4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="340" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">ℝ² 의 기저 세 개 — 모양은 달라도 개수는 항상 2</text>
<rect x="20" y="40" width="200" height="110" rx="10" fill="#E4E8F8" stroke="#3D4A8C"/>
<text x="120" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">표준</text>
<text x="120" y="92" text-anchor="middle" font-size="12" fill="#22303C">(1,0) (0,1)</text>
<text x="120" y="122" text-anchor="middle" font-size="11" fill="#5E6B78">원소 2개</text><rect x="240" y="40" width="200" height="110" rx="10" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="340" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">회전</text>
<text x="340" y="92" text-anchor="middle" font-size="12" fill="#22303C">(1,1) (1,−1)</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#5E6B78">원소 2개</text><rect x="460" y="40" width="200" height="110" rx="10" fill="#FBF7EE" stroke="#B7791F"/>
<text x="560" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#B7791F">비스듬</text>
<text x="560" y="92" text-anchor="middle" font-size="12" fill="#22303C">(2,0) (1,3)</text>
<text x="560" y="122" text-anchor="middle" font-size="11" fill="#5E6B78">원소 2개</text>
<text x="340" y="176" text-anchor="middle" font-size="11" fill="#22303C">차원 = 기저의 크기 = 선택과 무관한 불변량</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">n개보다 많으면 종속, 적으면 생성 불가 — 개수가 차원을 넘지 못한다</text>
</svg>
<figcaption>차원은 불변량이다. 표준기저, 회전된 기저, 비스듬한 기저는 전부 ℝ² 를 펼치지만 원소는 항상 2개다. 어떻게 골라도 개수가 같다는 이 값이 dim 이다. 그래서 벡터가 차원보다 많으면 반드시 종속이고, 적으면 절대 전체를 생성할 수 없다. 데이터에서 열이 종속이면 다중공선성·랭크 부족으로 나타난다.</figcaption>
</figure>



### 차원 관련 핵심 정리

$\dim W = n$ 일 때:

- $W$ 안의 벡터 $n$개가 **일차독립이면** → 자동으로 기저 (span 확인 불필요)
- $W$ 안의 벡터 $n$개가 **$W$ 를 생성하면** → 자동으로 기저 (독립 확인 불필요)
- $W$ 안의 벡터가 $n$개보다 많으면 → 반드시 종속
- $W$ 안의 벡터가 $n$개보다 적으면 → 절대 $W$ 를 생성할 수 없음

**개수가 차원과 같을 때는 두 조건 중 하나만 확인하면 된다** — 계산량을 절반으로 줄여주는 실전 팁이다.

## 응용 감각 — 왜 데이터과학에서 중요한가

데이터 행렬의 열(특징)들이 일차종속이라는 것은 **어떤 특징이 다른 특징들의 조합으로 완전히 설명된다**는 뜻이다.

- **다중공선성(multicollinearity)**: 여기서 다중공선성이란 설명변수들끼리 강하게 겹쳐 서로를 거의 대신할 수 있는 상태다. 키를 cm 와 inch 두 열로 함께 넣은 경우를 생각하면 된다. 어느 쪽에 얼마의 계수를 주든 합이 같으면 예측이 동일하므로 답이 하나로 정해지지 않고, 수식으로는 $A^TA$ 가 역행렬을 갖지 못해 계수가 발산한다.
- **차원 축소**: 데이터가 실제로는 낮은 차원 부분공간 근처에 몰려 있다면, 그 부분공간의 기저만 찾으면 정보 손실 없이 압축된다. 이것이 PCA의 아이디어이고, 9장 SVD에서 정확히 다룬다.
- **랭크 부족(rank deficient)**: **랭크(rank)** 란 행렬의 열들이 실제로 만들어 내는 공간의 차원, 즉 군더더기를 뺀 독립적인 정보의 개수다. 센서를 100개 달았는데 실제 독립적인 정보는 5개뿐이라면 시스템의 랭크는 5이고, 열 개수보다 랭크가 작은 이 상태를 랭크 부족이라 한다.

## 정리

- **일차독립** = 어느 하나도 나머지로 대체 불가능. 판정은 $A\mathbf{c}=\mathbf{0}$ 의 해가 자명한지.
- **기저** = span 하면서 독립 = 필요충분한 최소 재료. 기저가 있어야 **좌표**가 유일하게 정의된다.
- **차원** = 기저의 크기. 기저 선택과 무관한 불변량.
- 벡터 개수 = 차원일 때는 독립성·생성성 중 **하나만** 확인하면 된다.
- 종속성은 실무에서 다중공선성·랭크 부족으로 나타나며, 차원 축소의 출발점이다.
- 피벗 개수 = 독립인 방향의 개수 = rank. 열 개수보다 작으면 종속이다.
- $\mathbb{R}^n$ 에서 $n$개보다 많으면 무조건 종속 — 식보다 미지수가 많다.
