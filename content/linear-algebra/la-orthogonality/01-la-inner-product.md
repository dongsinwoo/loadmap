---
id: la-inner-product
title: "내적 · 노름 · 직교"
level: basic
minutes: 34
tags: ["내적", "노름", "코시-슈바르츠"]
prereq: [la-vector]
summary: "길이와 각도를 정의하는 순간 기하가 들어온다"
---

> 지금까지의 벡터공간에는 **길이도 각도도 없었다**. 덧셈과 스칼라배만 있는 뼈대였다. 내적을 정의하는 순간 "얼마나 긴가", "얼마나 비슷한가"를 말할 수 있게 되고, 여기서 정사영·최소제곱·푸리에·코사인 유사도가 전부 흘러나온다.

## 내적의 정의

$\mathbb{R}^n$ 의 표준 내적(점곱):

$$\langle \mathbf{u},\mathbf{v}\rangle = \mathbf{u}^T\mathbf{v} = \sum_{i=1}^n u_iv_i$$

일반적으로 내적은 다음 공리를 만족하는 함수다.

1. **대칭성**: $\langle\mathbf{u},\mathbf{v}\rangle = \langle\mathbf{v},\mathbf{u}\rangle$
2. **선형성**: $\langle a\mathbf{u}+b\mathbf{w},\mathbf{v}\rangle = a\langle\mathbf{u},\mathbf{v}\rangle + b\langle\mathbf{w},\mathbf{v}\rangle$
3. **양정치성**: $\langle\mathbf{v},\mathbf{v}\rangle \ge 0$ 이고, $=0 \iff \mathbf{v}=\mathbf{0}$

### 표준 내적만 있는 게 아니다

| 공간 | 내적 |
|---|---|
| $\mathbb{R}^n$ | $\mathbf{u}^T\mathbf{v}$ |
| 가중 $\mathbb{R}^n$ | $\mathbf{u}^TW\mathbf{v}$ ($W$ 대칭 양정치) |
| 함수 $C[a,b]$ | $\displaystyle\int_a^b f(x)g(x)\,dx$ |
| 행렬 | $\text{tr}(A^TB)$ (프로베니우스) |
| 확률변수 | $E[XY]$ |

**가중 내적**의 $W$ 는 방향마다 다른 중요도를 주는 장치다. 어떤 축의 오차를 다른 축보다 크게 셈하고 싶을 때 쓴다. **프로베니우스 내적** $\text{tr}(A^TB)$ 는 행렬을 그냥 길게 펴서 벡터로 본 뒤 성분끼리 곱해 더한 것과 같다. 여기서 $\text{tr}$ 은 대각합이다.

**함수의 내적**이 결정적으로 중요하다. 두 함수를 곱해 구간 전체에서 적분한다는 것은, 벡터의 내적이 "성분끼리 곱해 더하기"인 것을 성분이 무한히 많은 경우로 확장한 것이다. 이것 덕분에 "두 함수가 직교한다"는 말이 성립하고, 푸리에 급수가 곧 정규직교기저에 대한 좌표가 된다. 확률변수의 내적에서는 **공분산이 곧 내적**이고 **상관계수가 곧 코사인**이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="150" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="95" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Rⁿ</text><text x="95" y="83" text-anchor="middle" font-size="10" fill="#3D4A8C">uᵀv</text><text x="95" y="128" text-anchor="middle" font-size="10.5" fill="#5E6B78">성분 곱의 합</text><rect x="180" y="36" width="150" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="255" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">함수</text><text x="255" y="83" text-anchor="middle" font-size="10" fill="#166B3A">∫ f g dx</text><text x="255" y="128" text-anchor="middle" font-size="10.5" fill="#5E6B78">성분이 무한</text><rect x="340" y="36" width="150" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="415" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">행렬</text><text x="415" y="83" text-anchor="middle" font-size="10" fill="#8A4B12">tr(AᵀB)</text><text x="415" y="128" text-anchor="middle" font-size="10.5" fill="#5E6B78">펴서 내적</text><rect x="500" y="36" width="150" height="70" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="575" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">확률변수</text><text x="575" y="83" text-anchor="middle" font-size="10" fill="#8B3DBE">E[XY]</text><text x="575" y="128" text-anchor="middle" font-size="10.5" fill="#5E6B78">공분산</text>
<text x="340" y="156" text-anchor="middle" font-size="11.5" fill="#22303C">내적이 들어오는 순간 길이와 각도를 말할 수 있다</text>
<text x="340" y="178" text-anchor="middle" font-size="10.5" fill="#166B3A">함수 내적 때문에 "두 함수가 직교"가 성립하고 푸리에가 좌표가 된다</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#5E6B78">확률에서 공분산 = 내적, 상관계수 = 코사인, 무상관 = 직교</text>
</svg>
<figcaption>내적은 공간마다 다른 옷을 입지만 같은 세 공리다. 표준 점곱, 함수의 적분, 행렬의 프로베니우스, 확률변수의 기댓값. 함수를 성분이 무한한 벡터로 보는 관점이 푸리에를 선형대수 아래로 끌어오고, 확률변수를 벡터로 보면 무상관이 곧 직교다.</figcaption>
</figure>



## 노름 — 길이

$$\|\mathbf{v}\| = \sqrt{\langle\mathbf{v},\mathbf{v}\rangle} = \sqrt{\sum v_i^2}$$

### 자주 쓰는 노름들

| 노름 | 정의 | 성격 |
|---|---|---|
| $L_1$ | $\sum \|v_i\|$ | **희소성 유도** (라쏘) |
| $L_2$ | $\sqrt{\sum v_i^2}$ | 유클리드 거리, 미분 가능 |
| $L_\infty$ | $\max \|v_i\|$ | 최악 성분 |
| $L_p$ | $(\sum \|v_i\|^p)^{1/p}$ | 일반형 |

여기서 **노름(norm)** 이란 "길이"를 재는 방식을 일반화한 것으로, 재는 방법이 하나가 아니다. 격자 도시에서 대각선으로 갈 수 없다면 실제 이동 거리는 $L_1$ 이고, 직선거리는 $L_2$ 다.

**희소성(sparsity)** 이란 벡터의 성분 중 대부분이 정확히 0 인 성질을 말한다. **$L_1$ 이 희소성을 만드는 이유**는 노름이 일정한 점들의 모양 때문이다. $L_1$ 공은 마름모라 축 위에 뾰족한 꼭짓점이 있고, 목적함수가 이 영역에 처음 닿는 지점은 뾰족한 곳이 되기 쉽다. 그 꼭짓점은 다른 좌표가 0 인 자리다. 반면 $L_2$ 공은 원이라 어디나 매끄러워 특정 지점이 선택될 이유가 없다. **라쏘**(계수에 $L_1$ 벌점)와 **릿지**($L_2$ 벌점)의 차이가 여기서 나온다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">L₂ 공 = 원 · 매끄러움</text>
<text x="500" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">L₁ 공 = 마름모 · 희소성</text>
<ellipse cx="160" cy="110" rx="70" ry="70" fill="#E4E8F8" stroke="#3D4A8C"/>
<polygon points="500,40 570,110 500,180 430,110" fill="#FDF1F3" stroke="#D6455D"/>
<circle cx="500" cy="40" r="4" fill="#D6455D"/>
<text x="508" y="36" font-size="10.5" fill="#D6455D">축 꼭짓점 = 다른 좌표 0</text>
<text x="340" y="200" text-anchor="middle" font-size="11" fill="#22303C">목적함수가 먼저 닿는 지점이 L₁ 에서는 꼭짓점, L₂ 에서는 어디든</text>
<text x="340" y="218" text-anchor="middle" font-size="10.5" fill="#5E6B78">라쏘(L₁ 벌점) vs 릿지(L₂ 벌점)의 기하</text>
</svg>
<figcaption>노름이 일정한 점들의 모양이 희소성을 가른다. L₁ 공은 마름모라 축 위에 뾰족한 꼭짓점이 있고, 목적함수가 처음 닿는 지점은 다른 좌표가 0 인 자리다. L₂ 공은 원이라 특정 성분을 0 으로 만들 이유가 없다. 격자 도시의 이동 거리가 L₁, 직선거리가 L₂ 다.</figcaption>
</figure>



### 노름의 성질

$$\|c\mathbf{v}\| = |c|\,\|\mathbf{v}\|, \qquad \|\mathbf{u}+\mathbf{v}\| \le \|\mathbf{u}\|+\|\mathbf{v}\| \text{ (삼각부등식)}$$

## 코시-슈바르츠 부등식

$$|\langle\mathbf{u},\mathbf{v}\rangle| \le \|\mathbf{u}\|\,\|\mathbf{v}\|$$

등호는 두 벡터가 **평행할 때**만 성립한다.

이 부등식이 있어야 다음 정의가 말이 된다.

$$\cos\theta = \frac{\langle\mathbf{u},\mathbf{v}\rangle}{\|\mathbf{u}\|\,\|\mathbf{v}\|} \in [-1, 1]$$

**코시-슈바르츠가 없으면 "각도"라는 개념 자체가 정의되지 않는다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lip3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<line x1="60" y1="120" x2="220" y2="120" stroke="#9AAAB8"/><line x1="140" y1="200" x2="140" y2="40" stroke="#9AAAB8"/>
<line x1="140" y1="120" x2="220" y2="70" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#lip3)"/>
<line x1="140" y1="120" x2="230" y2="140" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#lip3)"/>
<text x="226" y="68" font-size="11" fill="#166B3A">u</text>
<text x="236" y="144" font-size="11" fill="#3D4A8C">v</text>
<text x="168" y="108" font-size="11" fill="#8A4B12" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">θ</text>
<g font-size="12" fill="#22303C">
<text x="360" y="70">cos θ = ⟨u,v⟩ / (‖u‖‖v‖)</text>
<text x="360" y="96" fill="#166B3A">코시-슈바르츠가 없으면</text>
<text x="360" y="114" fill="#166B3A">각도가 정의되지 않는다</text>
<text x="360" y="146" font-size="11">문서 유사도 = 같은 식 (방향만)</text>
<text x="360" y="168" font-size="11">상관계수 ρ = 같은 식</text>
<text x="360" y="190" font-size="10.5" fill="#5E6B78">ρ = 0 은 무상관 = 직교</text>
</g>
</svg>
<figcaption>코시-슈바르츠 |⟨u,v⟩| ≤ ‖u‖‖v‖ 가 있어야 코사인이 [−1,1] 에 갇혀 각도가 정의된다. 문서·임베딩의 코사인 유사도는 길이(문서 길이, 스케일)를 버리고 방향만 비교하는 이 식이고, 확률의 상관계수도 같은 식이다. 검색·추천·RAG 의 기본 연산이다.</figcaption>
</figure>

이것이 이 부등식이 해석학 전반에서 반복 등장하는 이유다.

### 응용 — 코사인 유사도

문서·임베딩 벡터의 유사도를 잴 때 거리 대신 각도를 쓴다.

$$\text{sim}(\mathbf{u},\mathbf{v}) = \frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{u}\|\|\mathbf{v}\|}$$

긴 문서일수록 모든 단어 개수가 커져 벡터가 통째로 길어지는데, 그것은 내용이 다르다는 뜻이 아니다. 그래서 크기(문서 길이, 임베딩 스케일)의 영향을 제거하고 **방향만** 비교한다. 검색·추천·RAG 의 기본 연산이다.

확률에서 같은 식이 **상관계수**다.

$$\rho_{XY} = \frac{\text{Cov}(X,Y)}{\sigma_X\sigma_Y} = \cos(\text{각도})$$

$\rho = 0$ 은 "무상관" = **직교**를 뜻한다. 즉 확률변수를 벡터로, 공분산을 내적으로 보면 "상관이 없다"와 "수직이다"가 같은 말이 된다.

## 직교와 정규직교

$$\mathbf{u}\perp\mathbf{v} \iff \langle\mathbf{u},\mathbf{v}\rangle = 0$$

영벡터는 모든 벡터와 직교한다(정의상).

**정규직교(orthonormal)** 집합은 서로 직교하면서 각자 길이가 1인 집합이다.

$$\langle\mathbf{q}_i,\mathbf{q}_j\rangle = \delta_{ij} = \begin{cases}1 & i=j\\ 0 & i \ne j\end{cases}$$

### 정규직교의 두 가지 특권

**① 좌표가 내적으로 즉시 나온다**

$$\mathbf{v} = \sum_i c_i\mathbf{q}_i \implies c_i = \langle\mathbf{v},\mathbf{q}_i\rangle$$

증명: 양변에 $\mathbf{q}_j$ 를 내적하면 $j$ 항만 살아남는다. **연립방정식을 풀 필요가 없다** — 이것이 푸리에 계수 공식의 전부다.

$$f(x) = \frac{a_0}{2} + \sum (a_n\cos nx + b_n\sin nx), \qquad a_n = \frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cos nx\,dx$$

**② 직교하면 자동으로 일차독립이다**

$\sum c_i\mathbf{q}_i = \mathbf{0}$ 에 $\mathbf{q}_j$ 를 내적하면 $c_j = 0$. 모든 $j$ 에 대해 성립하므로 독립. □

독립성을 따로 확인할 필요가 없다는 뜻이다.

## 피타고라스와 파스발

$\mathbf{u}\perp\mathbf{v}$ 이면

$$\|\mathbf{u}+\mathbf{v}\|^2 = \|\mathbf{u}\|^2 + \|\mathbf{v}\|^2$$

전개하면 $2\langle\mathbf{u},\mathbf{v}\rangle$ 항이 0이 되기 때문이다. 직각삼각형의 피타고라스 정리가 사실 "직교하면 교차항이 사라진다"는 대수적 사실이었던 셈이다. 정규직교기저로 확장하면 **파스발 항등식**이 된다.

$$\|\mathbf{v}\|^2 = \sum_i |\langle\mathbf{v},\mathbf{q}_i\rangle|^2$$

**"전체 에너지 = 각 성분 에너지의 합"**

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">전체 에너지 ‖v‖²</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">시간 영역</text>
<path d="M220,75 H268" stroke="#5E6B78"/>
<rect x="270" y="40" width="390" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="465" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">Σ |⟨v, qi⟩|²</text><text x="465" y="87" text-anchor="middle" font-size="10" fill="#166B3A">각 축 성분의 에너지 합</text>
<text x="340" y="140" text-anchor="middle" font-size="11.5" fill="#22303C">직교하면 교차항이 사라진다 — 피타고라스의 대수</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">정규직교기저로 확장하면 파스발: 시간영역 에너지 = 주파수영역 에너지</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">좌표 ci = ⟨v, qi⟩ 는 내적 한 번. 연립을 풀 필요가 없다</text>
</svg>
<figcaption>직교하면 ‖u+v‖² = ‖u‖²+‖v‖² 이다. 교차항 2⟨u,v⟩ 가 0 이기 때문이다. 정규직교기저에서는 전체 에너지가 각 성분 에너지의 합(파스발)이 되고, 좌표는 내적으로 즉시 나온다. 푸리에 계수 공식이 정확히 이 특권이다. 직교 집합은 자동으로 일차독립이기도 하다.</figcaption>
</figure>

— 신호처리에서 시간영역 에너지와 주파수영역 에너지가 같다는 파스발 정리가 정확히 이것이다.

## 정리

- 내적은 **길이와 각도를 도입하는 장치**. 함수·행렬·확률변수에도 정의된다.
- $L_1$ 은 희소성, $L_2$ 는 매끄러움 — 라쏘와 릿지의 차이가 여기서 나온다.
- 코시-슈바르츠가 있어야 $\cos\theta$ 가 정의된다. 코사인 유사도·상관계수가 같은 식이다.
- 정규직교기저에서는 **좌표 = 내적** 이고, 직교성이 독립성을 공짜로 준다.
- 피타고라스 → 파스발: 에너지가 성분별로 분해된다.
- 함수 내적이 푸리에를, 확률 내적이 상관계수를 같은 기하로 만든다.
- L₁ 마름모의 꼭짓점이 희소성을 만든다. L₂ 원은 특정 성분을 0 으로 밀지 않는다.
