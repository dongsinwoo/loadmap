---
id: la-vector
title: "벡터와 벡터공간"
level: basic
minutes: 33
tags: ["벡터공간", "선형결합"]
summary: "벡터를 '화살표'가 아니라 '규칙을 만족하는 원소'로 다시 정의한다"
---

> 선형대수는 "벡터가 무엇인가"를 다시 정의하면서 시작한다. 화살표는 하나의 예시일 뿐이고, 진짜 정의는 **덧셈과 스칼라배가 정해진 규칙을 만족하는 집합의 원소**다. 이 추상화 덕분에 다항식, 함수, 신호, 이미지가 전부 같은 도구로 다뤄진다.

## 벡터의 세 가지 얼굴

같은 대상 $\mathbf{v} = (3, 2)$ 를 세 가지로 볼 수 있고, 세 관점을 자유롭게 오갈 수 있어야 한다.

| 관점 | 의미 | 주로 쓰는 분야 |
|---|---|---|
| 기하 | 원점에서 뻗은 화살표 | 물리·그래픽스 |
| 대수 | 순서쌍(숫자 목록) | 프로그래밍·데이터 |
| 추상 | 벡터공간의 원소 | 함수해석·신호처리 |

프로그래밍에서 `float v[2]`는 대수적 관점이고, 그 배열이 화면 위 점의 이동량이면 기하적 관점이다. **둘은 같은 것이다.**

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lav1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="40" width="200" height="90" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">기하</text><text x="120" y="97" text-anchor="middle" font-size="10" fill="#3D4A8C">원점에서 뻗은 화살표</text>
<rect x="240" y="40" width="200" height="90" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">대수</text><text x="340" y="97" text-anchor="middle" font-size="10" fill="#8A4B12">순서쌍 (3, 2)</text>
<rect x="460" y="40" width="200" height="90" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">추상</text><text x="560" y="97" text-anchor="middle" font-size="10" fill="#166B3A">벡터공간의 원소</text>
<path d="M220,85 H238" stroke="#5E6B78" marker-end="url(#lav1)"/>
<path d="M440,85 H458" stroke="#5E6B78" marker-end="url(#lav1)"/>
<text x="340" y="160" text-anchor="middle" font-size="11.5" fill="#22303C">같은 대상 v = (3, 2) 를 세 관점으로 읽는다</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#5E6B78">프로그래밍의 float[2] 는 대수, 화면 위 이동량이면 기하 — 둘은 같은 것이다</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#166B3A">추상화 덕분에 다항식·함수·신호·이미지가 같은 도구로 다뤄진다</text>
</svg>
<figcaption>벡터의 세 얼굴. 화살표(기하), 숫자 목록(대수), 공리를 만족하는 원소(추상)는 같은 대상을 다른 언어로 읽은 것이다. 코드를 짤 때는 대수, 그림을 그릴 때는 기하, 함수공간을 다룰 때는 추상을 쓴다. 세 관점을 오갈 수 있어야 뒤에 나올 span·기저·선형사상이 같은 이야기로 붙는다.</figcaption>
</figure>



## 벡터공간의 정의

집합 $V$ 와 **스칼라체** $\mathbb{F}$ 에 대해, 덧셈 $+ : V \times V \to V$ 와 스칼라배 $\cdot : \mathbb{F} \times V \to V$ 가 다음 8개 **공리**를 만족하면 $V$ 를 **벡터공간**이라 한다. 여기서 스칼라체란 벡터에 곱할 수 있는 "숫자"들의 모임으로, 사칙연산이 자유롭게 되는 집합(보통 실수 $\mathbb{R}$ 또는 복소수 $\mathbb{C}$)을 말한다. 공리란 증명하는 대상이 아니라 "이걸 만족하는 것을 벡터공간이라 부르기로 하자"고 정한 약속이다.

1. 덧셈 결합법칙: $(\mathbf{u}+\mathbf{v})+\mathbf{w} = \mathbf{u}+(\mathbf{v}+\mathbf{w})$
2. 덧셈 교환법칙: $\mathbf{u}+\mathbf{v} = \mathbf{v}+\mathbf{u}$
3. 영벡터 존재: $\exists\, \mathbf{0}$ such that $\mathbf{v}+\mathbf{0} = \mathbf{v}$
4. 덧셈 역원 존재: $\forall \mathbf{v},\ \exists\, -\mathbf{v}$ such that $\mathbf{v}+(-\mathbf{v}) = \mathbf{0}$
5. 스칼라배 결합: $a(b\mathbf{v}) = (ab)\mathbf{v}$
6. 단위원: $1\mathbf{v} = \mathbf{v}$
7. 분배법칙 1: $a(\mathbf{u}+\mathbf{v}) = a\mathbf{u} + a\mathbf{v}$
8. 분배법칙 2: $(a+b)\mathbf{v} = a\mathbf{v} + b\mathbf{v}$

공리를 외울 필요는 없다. **중요한 건 "닫혀 있다(closed)"는 것** — 벡터끼리 더하거나 상수배해도 여전히 그 공간 안에 있다는 성질이다. 이 성질 하나가 뒤에 나올 모든 이론을 떠받친다.

### 벡터공간이 아닌 예 — 함정 찾기

- $\{(x, y) \mid x \ge 0\}$ (1사분면 반평면): $(1,0)$ 에 $-1$ 을 곱하면 $(-1,0)$ 으로 나가버린다. ✗
- $\{(x, y) \mid x + y = 1\}$ (원점을 지나지 않는 직선): $\mathbf{0}$ 을 포함하지 않는다. ✗
- $\{(x, y) \mid x + y = 0\}$ (원점을 지나는 직선): 더해도 상수배해도 조건이 유지된다. ✓

**규칙 한 줄**: 부분집합이 벡터공간이 되려면 반드시 원점을 지나야 한다. 이렇게 큰 벡터공간 안에 들어 있으면서 그 자체로도 벡터공간인 부분집합을 **부분공간(subspace)** 이라 한다. 즉 부분공간은 "원점을 지나는 평평한 것"(직선·평면·초평면)이며, 휘어 있거나 원점에서 떨어져 있으면 자격이 없다.

<figure>
<svg width="680" viewBox="0 0 680 228" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lav2r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="lav2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="110" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">✗ x ≥ 0 반평면</text>
<line x1="40" y1="120" x2="180" y2="120" stroke="#9AAAB8"/><line x1="110" y1="190" x2="110" y2="50" stroke="#9AAAB8"/>
<rect x="110" y="50" width="70" height="140" fill="#FDF1F3" opacity="0.7"/>
<line x1="110" y1="120" x2="170" y2="120" stroke="#D6455D" stroke-width="2.2" marker-end="url(#lav2r)"/>
<line x1="110" y1="120" x2="50" y2="120" stroke="#D6455D" stroke-width="2.2" marker-end="url(#lav2r)"/>
<text x="150" y="112" font-size="10.5" fill="#D6455D">v</text>
<text x="58" y="112" font-size="10.5" fill="#D6455D">−v 이탈</text>
<text x="340" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">✗ x + y = 1</text>
<line x1="270" y1="120" x2="410" y2="120" stroke="#9AAAB8"/><line x1="340" y1="190" x2="340" y2="50" stroke="#9AAAB8"/>
<line x1="290" y1="90" x2="390" y2="150" stroke="#D6455D" stroke-width="2.2"/>
<circle cx="340" cy="120" r="3.5" fill="#22303C"/>
<text x="300" y="148" font-size="10" fill="#5E6B78">원점 밖</text>
<text x="570" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">✓ x + y = 0</text>
<line x1="500" y1="120" x2="640" y2="120" stroke="#9AAAB8"/><line x1="570" y1="190" x2="570" y2="50" stroke="#9AAAB8"/>
<line x1="520" y1="70" x2="620" y2="170" stroke="#1F8A4C" stroke-width="2.2"/>
<circle cx="570" cy="120" r="3.5" fill="#1F8A4C"/>
<text x="578" y="108" font-size="10.5" fill="#166B3A">원점 포함</text>
<text x="340" y="210" text-anchor="middle" font-size="11" fill="#22303C">부분공간 = 큰 공간 안의 벡터공간 = 원점을 지나는 평평한 것</text>
<text x="340" y="226" text-anchor="middle" font-size="10.5" fill="#5E6B78">닫힘(상수배·덧셈)이 깨지면 자격이 없다. 휘어 있거나 원점에서 떨어져 있으면 탈락</text>
</svg>
<figcaption>부분공간이 아닌 함정. 반평면은 −v 가 밖으로 나가고, 원점을 안 지나는 직선은 영벡터가 없다. 원점을 지나는 직선만 덧셈·스칼라배에 닫혀 있다. 규칙 한 줄: 부분집합이 벡터공간이려면 반드시 원점을 지나야 한다. 원점을 지나는 직선·평면·초평면이 부분공간이고, 평행이동된 직선은 아핀 집합일 뿐 부분공간이 아니다.</figcaption>
</figure>



## 익숙하지 않은 벡터공간들

| 공간 | 원소 | 왜 벡터공간인가 |
|---|---|---|
| $\mathbb{R}^n$ | $n$개 실수의 순서쌍 | 성분별 덧셈·스칼라배 |
| $P_n$ | 차수 $\le n$ 다항식 | 다항식끼리 더해도 차수가 안 커짐 |
| $M_{m \times n}$ | $m \times n$ 행렬 | 성분별 연산 |
| $C[a,b]$ | $[a,b]$ 위 연속함수 | 연속함수의 합·상수배도 연속 |
| 신호 | 이산 시퀀스 $x[n]$ | 신호의 중첩(superposition) |

여기서 **중첩(superposition)** 이란 두 신호를 동시에 흘려보내면 각각의 파형이 그냥 더해진다는 성질로, 곧 신호의 덧셈이 잘 정의된다는 뜻이다.

마지막 두 개가 중요하다. **함수와 신호가 벡터라는 관점**이 푸리에 해석과 신호처리 전체를 선형대수 아래로 끌어온다. 함수 하나를 "각 $x$ 마다 값이 하나씩 있는, 성분이 무한히 많은 벡터"로 보는 것이다. 푸리에 급수는 그렇게 보면 "함수공간에서 **정규직교기저**로 좌표를 구하는 것"에 지나지 않는다. 정규직교기저란 서로 수직이면서 길이가 1인 축들의 모음이며, 사인·코사인 함수들이 그 역할을 한다.

## 선형결합과 생성(span)

벡터 $\mathbf{v}_1, \dots, \mathbf{v}_k$ 와 스칼라 $c_1, \dots, c_k$ 에 대해

$$c_1\mathbf{v}_1 + c_2\mathbf{v}_2 + \cdots + c_k\mathbf{v}_k$$

를 **선형결합(linear combination)** 이라 한다. 주어진 벡터들을 각자 늘이거나 줄여서 더한 것, 즉 그 벡터들만 재료로 써서 만들 수 있는 결과물이다. 그렇게 가능한 모든 선형결합을 남김없이 모은 집합을 **생성(span)** 이라 하고 $\text{span}\{\mathbf{v}_1, \dots, \mathbf{v}_k\}$ 로 쓴다.

$$\text{span}\{\mathbf{v}_1,\dots,\mathbf{v}_k\} = \left\{ \sum_{i=1}^{k} c_i \mathbf{v}_i \;\middle|\; c_i \in \mathbb{F} \right\}$$

기하적으로:

- 영벡터가 아닌 벡터 1개의 span → 원점을 지나는 **직선**
- 평행하지 않은 벡터 2개의 span → 원점을 지나는 **평면**
- $\mathbb{R}^3$ 에서 벡터 2개가 평행하면 → 여전히 직선 (평면이 안 됨)

**span 은 항상 부분공간이다.** 선형결합끼리 더해도, 상수배해도 여전히 선형결합이기 때문이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lav3b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="lav3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lav3a" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<text x="110" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">벡터 1개 → 직선</text>
<line x1="40" y1="120" x2="180" y2="120" stroke="#9AAAB8"/><line x1="110" y1="190" x2="110" y2="50" stroke="#9AAAB8"/>
<line x1="60" y1="160" x2="160" y2="80" stroke="#C9D3F0" stroke-width="6"/>
<line x1="110" y1="120" x2="150" y2="88" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#lav3b)"/>
<text x="340" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">독립 2개 → 평면</text>
<line x1="270" y1="120" x2="410" y2="120" stroke="#9AAAB8"/><line x1="340" y1="190" x2="340" y2="50" stroke="#9AAAB8"/>
<polygon points="340,120 400,90 430,140 370,170" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.2"/>
<line x1="340" y1="120" x2="400" y2="90" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#lav3g)"/>
<line x1="340" y1="120" x2="370" y2="170" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#lav3b)"/>
<text x="570" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">평행 2개 → 여전히 직선</text>
<line x1="500" y1="120" x2="640" y2="120" stroke="#9AAAB8"/><line x1="570" y1="190" x2="570" y2="50" stroke="#9AAAB8"/>
<line x1="520" y1="160" x2="620" y2="80" stroke="#FBF7EE" stroke-width="8"/>
<line x1="570" y1="120" x2="610" y2="88" stroke="#B7791F" stroke-width="2.2" marker-end="url(#lav3a)"/>
<line x1="570" y1="120" x2="600" y2="96" stroke="#8A4B12" stroke-width="2.2" marker-end="url(#lav3a)"/>
<text x="340" y="210" text-anchor="middle" font-size="11" fill="#22303C">span 은 항상 부분공간이다 — 선형결합끼리 더해도 선형결합</text>
</svg>
<figcaption>span 의 기하. 영이 아닌 벡터 하나의 span 은 원점을 지나는 직선, 평행하지 않은 둘은 평면이다. 둘이 평행하면 개수는 둘이어도 span 은 직선에 머문다. "벡터를 몇 개 넣었는가"가 아니라 "서로 다른 방향이 몇 개인가"가 차원을 정한다. 그리고 span 은 항상 부분공간이다.</figcaption>
</figure>



## 왜 이게 중요한가 — 연립방정식과의 연결

$A\mathbf{x} = \mathbf{b}$ 를 다음처럼 다시 쓰면,

$$x_1 \mathbf{a}_1 + x_2 \mathbf{a}_2 + \cdots + x_n \mathbf{a}_n = \mathbf{b}$$

($\mathbf{a}_i$ 는 $A$ 의 $i$번째 열)

즉 $A\mathbf{x}$ 란 $A$ 의 열벡터들을 $x_1, x_2, \dots$ 만큼씩 섞어 만든 선형결합이다. 그러므로

연립방정식의 해가 존재한다 $\iff$ $\mathbf{b}$ 가 $A$ 의 열들의 span 안에 있다.

$A$ 의 열들이 만드는 span 을 **열공간(column space)** 이라 하는데, 이는 "$A$ 로 도달할 수 있는 모든 목적지의 집합"이다. 계산 절차(가우스 소거)로 보던 문제가 이렇게 **"$\mathbf{b}$ 가 이 열공간에 들어 있는가"** 라는 기하 질문으로 바뀐다. 이 전환이 선형대수를 처음 이해하는 순간이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lav4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="lav4g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lav4r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<rect x="20" y="40" width="150" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="95" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">열 a₁</text><text x="95" y="77" text-anchor="middle" font-size="10" fill="#22303C">A 의 1열</text>
<rect x="20" y="110" width="150" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="95" y="132" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">열 a₂</text><text x="95" y="147" text-anchor="middle" font-size="10" fill="#22303C">A 의 2열</text>
<text x="210" y="108" font-size="18" fill="#5E6B78">+</text>
<path d="M170,65 H248" stroke="#5E6B78" marker-end="url(#lav4)"/>
<path d="M170,135 H248" stroke="#5E6B78" marker-end="url(#lav4)"/>
<rect x="250" y="70" width="160" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="330" y="95" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">x₁ a₁ + x₂ a₂</text><text x="330" y="110" text-anchor="middle" font-size="10" fill="#3D4A8C">A의 열 선형결합</text>
<path d="M410,98 H488" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#lav4g)"/>
<rect x="490" y="70" width="170" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="575" y="95" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">b 가 열공간 안</text><text x="575" y="110" text-anchor="middle" font-size="10" fill="#166B3A">해 존재</text>
<text x="340" y="168" text-anchor="middle" font-size="11" fill="#22303C">Ax = b  ⇔  b 를 A 의 열들로 만들 수 있는가</text>
<text x="340" y="188" text-anchor="middle" font-size="10.5" fill="#D6455D">b 가 열공간 밖이면 어떤 x 를 골라도 도달 불가 — 해 없음</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">열공간 = A 로 도달할 수 있는 모든 목적지의 집합</text>
</svg>
<figcaption>연립방정식을 기하로 읽기. Ax 는 언제나 A 의 열들을 x 의 성분만큼 섞은 선형결합이다. 따라서 해가 존재한다는 것은 b 가 열공간 안에 있다는 뜻이다. 가우스 소거는 이 기하 질문을 계산으로 바꾼 절차일 뿐이고, 열공간이 부분공간이라는 사실이 해의 존재·유일·무한을 한 그림으로 묶는다.</figcaption>
</figure>

다음 레슨에서 이어간다.

## 정리

- 벡터 = 덧셈과 스칼라배에 대해 **닫힌** 집합의 원소. 화살표는 예시일 뿐이다.
- 부분집합이 벡터공간이려면 **원점을 포함**해야 한다.
- 함수·신호·행렬도 벡터공간이며, 그래서 같은 도구를 쓸 수 있다.
- **span** = 가능한 모든 선형결합의 집합 = 항상 부분공간.
- $A\mathbf{x}=\mathbf{b}$ 는 "$\mathbf{b}$ 를 $A$ 의 열들로 만들 수 있는가"라는 질문이다.
- 부분공간은 원점을 지나는 평평한 것만 해당한다. 반평면·아핀 직선은 닫힘이 깨진다.
- span 의 차원은 벡터 개수가 아니라 **독립인 방향의 개수**다. 평행한 둘은 직선에 머문다.
