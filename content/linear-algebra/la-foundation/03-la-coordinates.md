---
id: la-coordinates
title: "좌표와 기저 변환"
level: core
minutes: 36
tags: ["좌표", "기저변환", "닮음"]
prereq: [la-independence]
summary: "같은 벡터를 다른 기저에서 보면 숫자가 달라진다 — 그 변환 규칙"
---

> 벡터 $(3, 2)$ 라는 표기는 사실 **불완전**하다. "표준기저 기준으로 $3\mathbf{e}_1 + 2\mathbf{e}_2$" 라는 뜻을 생략한 것이기 때문이다. 기저를 바꾸면 같은 벡터가 다른 숫자로 표현된다. 이 레슨은 그 변환 규칙과, 왜 이것이 대각화·SVD·주성분분석의 언어인지를 다룬다.

## 좌표벡터

기저 $B = \{\mathbf{b}_1, \dots, \mathbf{b}_n\}$ 에 대해 $\mathbf{v} = c_1\mathbf{b}_1 + \cdots + c_n\mathbf{b}_n$ 일 때,

$$[\mathbf{v}]_B = \begin{bmatrix} c_1 \\ \vdots \\ c_n \end{bmatrix}$$

를 **$B$ 에 대한 좌표벡터**라 한다. 앞 레슨에서 봤듯 일차독립성이 이 표현의 **유일성**을 보장한다.

### 예제

$B = \{(1,1), (1,-1)\}$ 일 때 $\mathbf{v} = (4, 2)$ 의 좌표를 구해보자.

$$c_1(1,1) + c_2(1,-1) = (4,2) \implies \begin{cases} c_1 + c_2 = 4 \\ c_1 - c_2 = 2\end{cases} \implies c_1 = 3,\ c_2 = 1$$

$$[\mathbf{v}]_B = \begin{bmatrix} 3 \\ 1 \end{bmatrix}$$

**같은 벡터인데 표준기저에서는 $(4,2)$, $B$ 에서는 $(3,1)$** 이다. 벡터는 하나지만 이름표가 여러 개인 셈이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lac1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="lac1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lac1a" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">같은 벡터, 다른 이름표</text>
<line x1="50" y1="150" x2="230" y2="150" stroke="#9AAAB8"/><line x1="140" y1="240" x2="140" y2="60" stroke="#9AAAB8"/>
<line x1="140" y1="150" x2="252" y2="94" stroke="#D6455D" stroke-width="2.4" marker-end="url(#lac1)"/>
<line x1="140" y1="150" x2="168" y2="122" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#lac1g)"/>
<line x1="140" y1="150" x2="168" y2="178" stroke="#B7791F" stroke-width="1.8" marker-end="url(#lac1a)"/>
<text x="260" y="94" font-size="11" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">v</text>
<text x="174" y="118" font-size="10.5" fill="#166B3A">b₁=(1,1)</text>
<text x="174" y="192" font-size="10.5" fill="#8A4B12">b₂=(1,−1)</text>
<g font-size="12" fill="#22303C">
<text x="420" y="70">표준 좌표  [v] = (4, 2)</text>
<text x="420" y="100" fill="#166B3A">B 좌표  [v]B = (3, 1)</text>
<text x="420" y="130" font-size="11">3(1,1) + 1(1,−1) = (4, 2)</text>
<text x="420" y="160" font-size="11" fill="#5E6B78">(3, 2) 라는 표기는</text>
<text x="420" y="178" font-size="11" fill="#5E6B78">"표준기저 기준"이 생략된 것</text>
</g>
</svg>
<figcaption>좌표는 기저가 있어야 존재한다. v = (4, 2) 는 표준기저로 읽은 이름이고, 기저 B = {(1,1),(1,−1)} 에서는 (3, 1) 이다. 벡터는 하나, 이름표가 여러 개다. 일차독립이 이 이름표의 유일성을 보장하므로, 기저를 고정하기 전에는 "벡터의 성분"을 말할 수 없다.</figcaption>
</figure>



## 기저 행렬과 변환 공식

기저 벡터를 열로 세운 행렬 $P_B = [\mathbf{b}_1 \; \cdots \; \mathbf{b}_n]$ 을 생각하자. 앞서 배운 "$A\mathbf{x}$ 는 $A$ 열들의 선형결합" 을 그대로 적용하면

$$P_B [\mathbf{v}]_B = \mathbf{v}$$

즉 $P_B$ 는 **$B$ 좌표 → 표준 좌표** 로 되돌리는 행렬이다. 역방향은

$$[\mathbf{v}]_B = P_B^{-1}\mathbf{v}$$

$B$ 가 기저이므로 $P_B$ 의 열들이 독립이고, 따라서 $P_B$ 는 항상 **가역(invertible)** 이다. 여기서 가역이란 역행렬이 존재한다는 뜻, 즉 변환을 되돌릴 수 있다는 뜻이다. 열이 독립이면 뭉개지는 방향이 없으므로 원래대로 되돌릴 수 있다.

> **외우는 대신 유도하는 법**: $P_B$ 의 열이 기저벡터이므로 $P_B \mathbf{e}_1 = \mathbf{b}_1$. "$B$ 좌표계의 첫 축이 실제로는 $\mathbf{b}_1$" 이라는 뜻이니, $P_B$ 는 $B\to$ 표준 방향이다.

### 두 기저 사이의 변환

기저 $B$ 에서 기저 $C$ 로 바꾸려면 표준 좌표를 경유하면 된다.

$$[\mathbf{v}]_C = P_C^{-1} \mathbf{v} = P_C^{-1} P_B [\mathbf{v}]_B$$

$$\boxed{P_{C \leftarrow B} = P_C^{-1}P_B}$$

이 행렬을 **전이행렬(transition matrix)** 이라 한다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lac2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="lac2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="20" y="50" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="95" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">[v]B</text><text x="95" y="90" text-anchor="middle" font-size="10" fill="#8A4B12">B 좌표</text>
<path d="M170,78 H248" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#lac2g)"/>
<rect x="250" y="50" width="180" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">PB = [b₁ … bn]</text><text x="340" y="90" text-anchor="middle" font-size="10" fill="#166B3A">B 좌표 → 표준</text>
<path d="M430,78 H508" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#lac2g)"/>
<rect x="510" y="50" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="585" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">v</text><text x="585" y="90" text-anchor="middle" font-size="10" fill="#3D4A8C">표준 좌표</text>
<text x="340" y="140" text-anchor="middle" font-size="12" fill="#22303C">PB [v]B = v ,   [v]B = PB⁻¹ v</text>
<text x="340" y="166" text-anchor="middle" font-size="11" fill="#3D4A8C">C ← B 전이행렬  PC⁻¹ PB</text>
<text x="340" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">열이 독립이므로 PB 는 항상 가역 — 뭉개지는 방향이 없다</text>
</svg>
<figcaption>기저 행렬 PB 의 열은 기저벡터다. 그래서 PB 는 B 좌표를 표준 좌표로 되돌리는 사상이다. 역방향은 PB⁻¹ 이고, 두 기저 사이는 표준을 경유해 PC⁻¹ PB 가 된다. B 가 기저이므로 열은 독립이고 PB 는 항상 가역이다. 정규직교면 역행렬이 전치로 끝나 좌표는 내적 한 번이다.</figcaption>
</figure>



## 사상의 행렬도 기저에 의존한다

여기서 **선형사상(linear map)** 이란 벡터를 벡터로 보내되 "더한 뒤 보낸 것"과 "보낸 뒤 더한 것"이 같은 함수다($T(a\mathbf{u}+b\mathbf{v}) = aT(\mathbf{u})+bT(\mathbf{v})$). 회전·확대·투영이 모두 여기에 속하며, 이 성질 덕분에 기저벡터가 어디로 가는지만 정하면 나머지는 자동으로 결정되고, 그래서 행렬 하나로 적을 수 있다.

그런데 그 행렬 표현 역시 기저마다 다르다. 기저 $B$ 에서의 표현은

$$[T]_B = P_B^{-1} A P_B$$

($A$ 는 표준기저에서의 행렬)

오른쪽부터 읽으면 의미가 분명하다: **$B$ 좌표 → 표준 좌표로 되돌리고 → $A$ 를 적용하고 → 다시 $B$ 좌표로.**

### 닮음(similarity)

$$A' = P^{-1}AP$$

형태를 **닮은 행렬**이라 한다. 닮은 행렬은 **같은 사상을 다른 기저에서 본 것**이므로, 기저에 무관한 성질은 모두 보존된다.

| 보존되는 것 | 보존되지 않는 것 |
|---|---|
| 고유값 (특성다항식 전체) | 성분 값 |
| 행렬식 | 고유벡터의 **좌표** (방향 자체는 대응됨) |
| 대각합(trace) | |
| rank, 영공간 차원 | |

여기서 **고유값(eigenvalue)** 이란 그 사상이 어떤 특별한 방향을 몇 배로 늘이는지를 나타내는 수이고, **행렬식(determinant)** 은 그 사상이 부피를 몇 배로 만드는지, **대각합(trace)** 은 대각 성분을 모두 더한 값이다. 셋 모두 "좌표를 어떻게 매기든 변하지 않는, 사상 자체의 성질"이라 닮음 변환에서 살아남는다.

**행렬식이 보존되는 이유**: $\det(P^{-1}AP) = \det(P)^{-1}\det(A)\det(P) = \det(A)$.

**고유값이 보존되는 이유**: $\det(P^{-1}AP - \lambda I) = \det(P^{-1}(A-\lambda I)P) = \det(A - \lambda I)$.

> 그래서 "고유값은 행렬의 성질이 아니라 **사상의 성질**"이라고 말한다.

## 왜 이것이 중요한가

### 대각화의 진짜 의미

$A = PDP^{-1}$ 는 곧 $D = P^{-1}AP$ 다. 즉 **고유벡터를 기저로 삼으면 그 좌표계에서 사상은 대각행렬**이 된다. 대각화란 "좋은 좌표계를 찾는 일"이었던 것이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lac3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="40" width="140" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">A</text><text x="90" y="80" text-anchor="middle" font-size="10" fill="#22303C">복잡한 표준 표현</text>
<path d="M160,68 H218" stroke="#5E6B78" marker-end="url(#lac3)"/>
<text x="230" y="40" text-anchor="middle" font-size="10.5" fill="#166B3A">고유벡터 기저</text>
<rect x="220" y="50" width="140" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="290" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">D = P⁻¹AP</text><text x="290" y="87" text-anchor="middle" font-size="10" fill="#166B3A">축마다 늘이기만</text>
<path d="M360,68 H418" stroke="#5E6B78" marker-end="url(#lac3)"/>
<rect x="420" y="40" width="240" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="540" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">같은 사상</text><text x="540" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">고유값·det·trace·rank 불변</text>
<text x="340" y="130" text-anchor="middle" font-size="11.5" fill="#22303C">닮음 A′ = P⁻¹AP  = 같은 사상을 다른 기저에서 본 것</text>
<text x="340" y="156" text-anchor="middle" font-size="11" fill="#3D4A8C">대각화 = 좋은 좌표계를 찾는 일</text>
<text x="340" y="178" text-anchor="middle" font-size="10.5" fill="#5E6B78">성분 값과 고유벡터의 좌표는 바뀐다. 사상 자체의 성질만 남는다</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#166B3A">det(P⁻¹AP) = det(A)  — 좌표를 바꿔도 부피 배율은 같다</text>
</svg>
<figcaption>닮음은 같은 사상의 다른 좌표 표현이다. 고유값·행렬식·대각합·rank 는 기저에 무관한 사상의 성질이라 살아남고, 성분 값은 이름표이므로 바뀐다. 대각화 A = PDP⁻¹ 는 고유벡터를 기저로 삼으면 그 좌표계에서 사상이 대각이 된다는 뜻이다. 좋은 축에서는 거듭제곱이 스칼라 거듭제곱이다.</figcaption>
</figure>



$$\underbrace{A}_{\text{복잡한 표현}} \quad\xrightarrow{\text{기저 교체}}\quad \underbrace{D}_{\text{축마다 늘이기만}}$$

7장에서 다룬 $A^k = PD^kP^{-1}$ 도 같은 이야기다 — 좋은 좌표계에서는 거듭제곱이 스칼라 거듭제곱이다.

### 직교기저를 선호하는 이유

$B$ 가 **정규직교기저**($\mathbf{b}_i \cdot \mathbf{b}_j = \delta_{ij}$), 즉 축들이 서로 수직이고 길이가 모두 1 인 기저면 $P_B$ 는 **직교행렬**이 된다. 여기서 $\delta_{ij}$ 는 $i=j$ 일 때 1, 아니면 0 인 기호로 "자기 자신과의 내적은 1(길이 1), 다른 축과의 내적은 0(수직)"을 한 줄로 적은 것이다. 직교행렬은 길이와 각도를 보존하는 변환(회전·반사)이며, 이 경우

$$P_B^{-1} = P_B^T$$

역행렬 계산이 **전치로 끝난다.** 게다가 좌표를 구하는 것도 내적 한 번이면 된다.

$$c_i = \mathbf{v} \cdot \mathbf{b}_i$$

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lac4g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="20" y="36" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">정규직교 기저</text><text x="120" y="83" text-anchor="middle" font-size="10" fill="#166B3A">축이 수직 · 길이 1</text>
<path d="M220,71 H268" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#lac4g)"/>
<rect x="270" y="36" width="180" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="360" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">PB⁻¹ = PBᵀ</text><text x="360" y="83" text-anchor="middle" font-size="10" fill="#3D4A8C">역행렬이 전치</text>
<path d="M450,71 H498" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#lac4g)"/>
<rect x="500" y="36" width="160" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="580" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">ci = v · bi</text><text x="580" y="83" text-anchor="middle" font-size="10" fill="#8A4B12">내적 한 번</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">연립방정식을 풀 필요가 없다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">푸리에 계수 = 함수공간의 정규직교기저(사인·코사인)에 대한 좌표</text>
<text x="340" y="184" text-anchor="middle" font-size="10.5" fill="#166B3A">PCA = 분산을 가장 잘 설명하는 새 직교 기저로 좌표를 다시 매기는 것</text>
</svg>
<figcaption>정규직교기저를 선호하는 이유. 축이 서로 수직이고 길이가 1이면 PB 는 직교행렬이라 역행렬이 전치다. 좌표 ci 는 v 와 그 축의 내적 한 번으로 끝난다. 푸리에 급수는 이 공식을 함수공간에서 적분으로 쓴 것이고, PCA 는 상관이 있는 측정 축을 상관이 없는 주성분 축으로 갈아타는 좌표 교체다.</figcaption>
</figure>



연립방정식을 풀 필요가 없다. 5장(직교성)과 8장(스펙트럼 정리)이 직교기저에 집착하는 이유가 이것이다. **푸리에 계수 공식이 정확히 이 형태**다 — 함수공간의 정규직교기저(사인·코사인)에 대한 좌표를 내적(적분)으로 구하는 것이다.

### 데이터과학에서

PCA 는 "데이터의 **분산**(값들이 평균에서 얼마나 퍼져 있는지)을 가장 잘 설명하는 새 기저를 찾아 좌표를 다시 매기는 것"이다. 원 데이터의 좌표계(측정한 특징들)가 서로 **상관되어**, 즉 하나가 커지면 다른 것도 따라 커지는 관계에 있을 때, 상관이 없는 새 축(주성분)으로 갈아타면 소수의 좌표만으로 데이터를 기술할 수 있다. 9장에서 SVD 로 정확히 다룬다.

## 계산 요령 정리

| 구하려는 것 | 공식 |
|---|---|
| $B$ 좌표 → 표준 | $\mathbf{v} = P_B[\mathbf{v}]_B$ |
| 표준 → $B$ 좌표 | $[\mathbf{v}]_B = P_B^{-1}\mathbf{v}$ |
| $B$ → $C$ | $[\mathbf{v}]_C = P_C^{-1}P_B[\mathbf{v}]_B$ |
| 사상의 $B$ 표현 | $[T]_B = P_B^{-1}AP_B$ |
| $B$ 가 정규직교면 | $P_B^{-1} = P_B^T$, $c_i = \mathbf{v}\cdot\mathbf{b}_i$ |

## 정리

- 좌표는 **기저를 정해야 존재**한다. $(3,2)$ 는 "표준기저 기준"이 생략된 표기다.
- $P_B$(기저를 열로) 는 $B$ 좌표 → 표준 좌표. 역방향은 $P_B^{-1}$.
- $A' = P^{-1}AP$ (닮음) 은 같은 사상의 다른 좌표 표현. **고유값·행렬식·trace·rank 는 불변**.
- 대각화 = 고유벡터를 기저로 삼는 좌표 교체.
- 정규직교기저면 $P^{-1}=P^T$ 이고 좌표는 내적으로 즉시 구해진다 → 푸리에·PCA 의 토대.
- 같은 벡터가 표준에서는 $(4,2)$, 기저 $B$ 에서는 $(3,1)$ — 이름표가 다를 뿐이다.
- 닮음은 사상의 좌표 교체. 성분 값은 바뀌고 고유값·행렬식·trace·rank 는 남는다.
