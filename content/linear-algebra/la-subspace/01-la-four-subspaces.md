---
id: la-four-subspaces
title: "네 개의 근본 부분공간"
level: advanced
minutes: 38
tags: ["열공간", "영공간", "직교", "rank-nullity"]
prereq: [la-elimination]
summary: "행렬 하나가 만드는 네 공간과 그 직교 관계"
---

> 스트랭(Strang)이 "선형대수학의 큰 그림"이라 부른 구조다. **행렬 $A$ 하나가 네 개의 부분공간을 만들고, 이들이 두 쌍의 직교 관계로 묶인다.** 이 그림을 이해하면 최소제곱·SVD·의사역행렬이 전부 한 줄로 설명된다.

## 네 공간의 정의

$A$ 가 $m \times n$, $r = \text{rank}(A)$ 라 하자.

| 공간 | 기호 | 정의 | 사는 곳 | 차원 |
|---|---|---|---|---|
| 열공간 | $C(A)$ | $\{A\mathbf{x}\}$ — 가능한 모든 출력 | $\mathbb{R}^m$ | $r$ |
| 영공간 | $N(A)$ | $\{\mathbf{x} : A\mathbf{x}=\mathbf{0}\}$ | $\mathbb{R}^n$ | $n-r$ |
| 행공간 | $C(A^T)$ | $A$ 행들의 span | $\mathbb{R}^n$ | $r$ |
| 좌영공간 | $N(A^T)$ | $\{\mathbf{y} : A^T\mathbf{y}=\mathbf{0}\}$ | $\mathbb{R}^m$ | $m-r$ |

여기서 **좌영공간(left null space)** 이라는 이름은 $A^T\mathbf{y}=\mathbf{0}$ 을 전치해 $\mathbf{y}^TA=\mathbf{0}^T$ 로 쓰면 $\mathbf{y}$ 가 $A$ 의 **왼쪽에서** 곱해져 0 을 만들기 때문에 붙었다. 의미상으로는 "$A$ 로는 절대 도달할 수 없는 출력 방향"의 집합이다.

**열공간과 좌영공간은 $\mathbb{R}^m$(출력 쪽)에**, **행공간과 영공간은 $\mathbb{R}^n$(입력 쪽)에** 산다. 이 배치를 먼저 머리에 넣어야 한다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="300" height="160" rx="12" fill="#E4E8F8" stroke="#3D4A8C"/>
<text x="170" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">입력 ℝⁿ</text>
<rect x="50" y="70" width="240" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="170" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">행공간 C(Aᵀ)  dim r</text><text x="170" y="107" text-anchor="middle" font-size="10" fill="#166B3A">A 가 일대일로 옮김</text>
<rect x="50" y="130" width="240" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="170" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">영공간 N(A)  dim n−r</text><text x="170" y="167" text-anchor="middle" font-size="10" fill="#22303C">A 가 0 으로 뭉갬</text>
<text x="340" y="108" text-anchor="middle" font-size="18" fill="#5E6B78">→</text>
<rect x="360" y="36" width="300" height="160" rx="12" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="510" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">출력 ℝᵐ</text>
<rect x="390" y="70" width="240" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">열공간 C(A)  dim r</text><text x="510" y="107" text-anchor="middle" font-size="10" fill="#166B3A">도달 가능한 출력</text>
<rect x="390" y="130" width="240" height="50" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="510" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">좌영공간 N(Aᵀ) dim m−r</text><text x="510" y="167" text-anchor="middle" font-size="10" fill="#D6455D">영원히 도달 불가</text>
<text x="170" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">같은 쪽끼리는 직교</text>
<text x="510" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">rank-nullity: r + (n−r) = n</text>
<text x="340" y="232" text-anchor="middle" font-size="10.5" fill="#22303C">행공간 ↔ 열공간은 일대일. 의사역행렬은 이 구간만 되돌린다</text>
</svg>
<figcaption>스트랭의 큰 그림. 행렬 하나가 네 부분공간을 만든다. 입력 쪽은 행공간과 영공간으로 쪼개지고(차원 r + n−r = n), 출력 쪽은 열공간과 좌영공간으로 쪼개진다. A 는 행공간과 열공간 사이의 일대일 대응이고, 영공간은 0으로 뭉개며 좌영공간은 도달하지 못한다. 의사역행렬은 되돌릴 수 있는 이 구간만 되돌린다.</figcaption>
</figure>



## 차원 정리 (rank-nullity)

**rank-nullity 정리**에서 nullity 란 영공간의 차원, 즉 뭉개져 사라지는 방향의 개수를 뜻한다. 이 정리는 "살아남는 차원(rank) + 사라지는 차원(nullity) = 원래 차원"이라는 회계 장부에 해당한다. 입력 공간 $\mathbb{R}^n$ 이 행공간과 영공간으로 정확히 쪼개진다.

$$\dim C(A^T) + \dim N(A) = r + (n - r) = n$$

출력 쪽도 마찬가지:

$$\dim C(A) + \dim N(A^T) = r + (m - r) = m$$

**해석**: $A$ 는 $n$차원 입력을 받아 $r$차원으로 찌부러뜨린다. 잃어버린 $n-r$ 차원이 곧 영공간이다. **정보가 사라지는 방향의 개수 = 영공간의 차원.**

## 직교 관계 — 핵심

$$N(A) \perp C(A^T) \quad \text{(입력 쪽)}, \qquad N(A^T) \perp C(A) \quad \text{(출력 쪽)}$$

### 왜 영공간과 행공간이 직교하는가

$\mathbf{x} \in N(A)$ 이면 $A\mathbf{x} = \mathbf{0}$. 이 식을 성분으로 보면

$$(\text{A의 } i\text{행}) \cdot \mathbf{x} = 0 \quad \text{for all } i$$

즉 **$\mathbf{x}$ 는 $A$ 의 모든 행과 직교**한다. 행들의 선형결합(=행공간의 모든 원소)과도 직교한다. □

증명이 한 줄이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">Ax = 0 이라는 식 자체가 "모든 행과 직교"다</text>
<rect x="40" y="46" width="280" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="180" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">x ∈ N(A)</text><text x="180" y="93" text-anchor="middle" font-size="10" fill="#3D4A8C">A의 모든 행 · x = 0</text>
<rect x="360" y="46" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">∴ x ⊥ C(Aᵀ)</text><text x="500" y="93" text-anchor="middle" font-size="10" fill="#166B3A">영공간 ⊥ 행공간</text>
<text x="340" y="146" text-anchor="middle" font-size="11" fill="#3D4A8C">같은 논리로 N(Aᵀ) ⊥ C(A) — 좌영공간 ⊥ 열공간</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#22303C">직교여공간: 행공간에 수직인 벡터는 전부 영공간에 있다. 빈틈 없음</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#166B3A">x = x_row + x_null  로 유일하게 분해되고, Ax = A x_row 만 살아남는다</text>
</svg>
<figcaption>직교 관계의 증명는 한 줄이다. Ax = 0 을 성분으로 읽으면 각 행과 x 의 내적이 0 이고, 따라서 x 는 행공간 전체와 직교한다. 차원이 딱 맞으므로 직교여공간이다. 모든 입력은 행공간 성분과 영공간 성분으로 유일하게 나뉘고, 출력에는 행공간 성분만 기여한다.</figcaption>
</figure>

$A\mathbf{x}=\mathbf{0}$ 이라는 식 자체가 "직교한다"는 진술이었던 것이다.

같은 논리를 $A^T$ 에 적용하면 좌영공간 ⊥ 열공간이 나온다.

### 직교여공간이라는 더 강한 진술

단지 직교하는 게 아니라 **직교여공간(orthogonal complement)** 이다. 여기서 직교여공간 $W^\perp$ 란 $W$ 의 모든 벡터와 수직인 벡터를 **하나도 빠짐없이** 모은 것이다. 3차원에서 어떤 평면의 직교여공간은 그 평면에 수직인 직선 전체이며, 평면과 직선을 합치면 3차원이 꽉 찬다.

$$N(A) = C(A^T)^{\perp}, \qquad N(A^T) = C(A)^{\perp}$$

즉 행공간에 직교하는 벡터는 **전부** 영공간에 있다. 차원이 $r + (n-r) = n$ 으로 딱 맞으므로 빈틈이 없다.

**결과**: 모든 $\mathbf{x} \in \mathbb{R}^n$ 은 유일하게 분해된다.

$$\mathbf{x} = \mathbf{x}_{row} + \mathbf{x}_{null}, \qquad \mathbf{x}_{row} \in C(A^T),\ \mathbf{x}_{null} \in N(A)$$

그리고 $A\mathbf{x} = A\mathbf{x}_{row}$ — **행공간 성분만 출력에 기여한다.** 영공간 성분은 통째로 버려진다.

## 큰 그림

```
     입력 ℝⁿ                          출력 ℝᵐ
  ┌─────────────┐                 ┌─────────────┐
  │ 행공간 C(Aᵀ)│ ──── A ───────▶ │ 열공간 C(A) │   (일대일 대응!)
  │   dim = r   │                 │   dim = r   │
  ├─────────────┤  ⊥              ├─────────────┤  ⊥
  │ 영공간 N(A) │ ──── A ───────▶ │      0      │
  │  dim = n−r  │                 │             │
  └─────────────┘                 │좌영공간N(Aᵀ)│
                                  │  dim = m−r  │
                                  └─────────────┘
```

$A$ 는 **행공간과 열공간 사이의 일대일 대응(전단사)** 이다. 영공간은 0으로 뭉개고, 좌영공간은 도달하지 못한다.

이 "일대일 대응 부분만 되돌리는" 것이 바로 **의사역행렬(pseudoinverse) $A^+$** 이다. 진짜 역행렬은 없더라도, 되돌릴 수 있는 구간(행공간↔열공간)에서는 되돌리고 나머지는 최선의 근사로 처리하는 대역 역행렬이다. SVD가 그 대응을 명시적으로 보여준다.

## 이 그림이 설명하는 것들

### 해가 없는 경우의 정확한 의미

$\mathbf{b} \notin C(A)$ 이면 해가 없다. $\mathbf{b}$ 를 $C(A)$ 와 $N(A^T)$ 성분으로 나누면

$$\mathbf{b} = \mathbf{b}_{col} + \mathbf{b}_{left}$$

도달 불가능한 부분이 $\mathbf{b}_{left}$ 다. **최소제곱법은 이 도달 불가능한 부분을 버리고 $\mathbf{b}_{col}$ 만 맞추는 것**이다.

<figure>
<svg width="680" viewBox="0 0 680 228" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lfs3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lfs3r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<rect x="20" y="40" width="200" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="120" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">목표 b</text><text x="120" y="80" text-anchor="middle" font-size="10" fill="#22303C">열공간 밖일 수 있음</text>
<path d="M220,68 H268" stroke="#5E6B78" marker-end="url(#lfs3g)"/>
<rect x="270" y="30" width="180" height="76" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="360" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">b_col = Pb</text><text x="360" y="80" text-anchor="middle" font-size="10" fill="#166B3A">열공간 정사영</text>
<rect x="270" y="116" width="180" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="360" y="141" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">잔차 b_left</text><text x="360" y="156" text-anchor="middle" font-size="10" fill="#D6455D">좌영공간 · ⊥ C(A)</text>
<rect x="480" y="40" width="180" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="570" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">최소제곱</text><text x="570" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">잔차만 버리고 맞춤</text>
<text x="340" y="196" text-anchor="middle" font-size="11" fill="#22303C">Aᵀ(b − Ax̂) = 0  ⇔  잔차 ⊥ 열공간  ⇔  정규방정식</text>
<text x="340" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">해가 무한하면 행공간에 있는 해가 유일하게 가장 짧다 (최소노름)</text>
</svg>
<figcaption>최소제곱과 최소노름이 이 그림에서 나온다. b 가 열공간 밖이면 해가 없고, 열공간 성분만 맞추는 것이 최소제곱이다. 잔차는 좌영공간에 있어 열공간과 직교하고, 그것이 정규방정식이다. 해가 무한할 때는 영공간 성분을 0 으로 둔 행공간 해가 피타고라스에 의해 가장 짧다.</figcaption>
</figure>

여기서 **잔차(residual)** 란 실제 목표 $\mathbf{b}$ 와 모델이 낸 값 $A\hat{\mathbf{x}}$ 의 차이, 즉 끝내 맞추지 못하고 남은 오차다. 그래서 최소제곱 잔차는 항상 좌영공간에 있고, 열공간과 직교한다 — 이것이 정규방정식 $A^TA\hat{\mathbf{x}} = A^T\mathbf{b}$ 의 유래다.

$$A^T(\mathbf{b} - A\hat{\mathbf{x}}) = \mathbf{0} \iff \text{잔차} \perp C(A)$$

### 최소노름해

**최소노름해(minimum-norm solution)** 란 해가 무한히 많을 때 그중 길이가 가장 짧은 답을 뜻한다. 무한개 해 중에서 **행공간에 있는 해**가 유일하게 노름이 가장 작다. 다른 해들은 여기에 영공간 성분이 더해진 것이고, 직교하므로 피타고라스에 의해

$$\|\mathbf{x}\|^2 = \|\mathbf{x}_{row}\|^2 + \|\mathbf{x}_{null}\|^2 \ge \|\mathbf{x}_{row}\|^2$$

**과소결정(underdetermined)** 시스템, 즉 미지수가 식보다 많아 정보가 모자란 경우에는 답이 무한히 많은데, 근거 없이 큰 값을 쓰지 않겠다는 뜻에서 "가장 작은 해"를 고르는 것이 표준인 이유다.

### 가역성 조건 정리

$A$ 가 $n \times n$ 일 때 다음은 모두 동치다.

- $A$ 는 가역
- $\text{rank}(A) = n$
- $N(A) = \{\mathbf{0}\}$
- $C(A) = \mathbb{R}^n$
- $\det(A) \ne 0$
- 모든 고유값이 0이 아니다
- 열들이 일차독립
- $A\mathbf{x}=\mathbf{b}$ 가 모든 $\mathbf{b}$ 에 대해 유일해를 가짐

**전부 "영공간이 0뿐"이라는 한 사실의 다른 표현**이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="240" y="20" width="200" height="48" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="41" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">영공간 = {0}</text><text x="340" y="56" text-anchor="middle" font-size="10" fill="#166B3A">한 사실</text>
<rect x="20" y="90" width="150" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="95" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">가역</text><rect x="180" y="90" width="150" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="255" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">rank = n</text><rect x="340" y="90" width="150" height="40" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="415" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">C(A)=ℝⁿ</text><rect x="500" y="90" width="150" height="40" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="575" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">det ≠ 0</text><rect x="100" y="140" width="150" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="175" y="164" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">열 독립</text><rect x="360" y="140" width="150" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="435" y="164" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">모든 b 유일해</text>
<text x="340" y="198" text-anchor="middle" font-size="11" fill="#5E6B78">정사각에서 네 공간이 두 쌍의 {전체, {0}} 으로 붕괴하면 되돌릴 수 있다</text>
</svg>
<figcaption>가역성은 네 공간이 붕괴하는 특수한 경우다. n×n 에서 영공간이 {0} 이면 rank = n 이고 열공간이 전체이며 모든 b 에 유일해가 있다. 앞 레슨의 동치 조건 목록이 이 한 그림의 다른 이름이다.</figcaption>
</figure>



## 정리

- 행렬 하나가 네 부분공간을 만든다: 열공간·영공간·행공간·좌영공간.
- 차원: $r$, $n-r$, $r$, $m-r$. rank-nullity 는 "찌부러뜨린 만큼 영공간이 생긴다".
- $N(A) \perp C(A^T)$ 인 이유는 $A\mathbf{x}=\mathbf{0}$ 이 곧 "모든 행과 직교"라는 뜻이기 때문.
- $A$ 는 행공간 ↔ 열공간의 **일대일 대응**. 나머지는 버려지거나 도달 불가.
- 최소제곱(잔차 ⊥ 열공간)과 최소노름해(행공간 성분만)가 이 그림에서 바로 나온다.
- $A\mathbf{x}=\mathbf{0}$ 이 곧 "모든 행과 직교"다. 직교 관계의 증명은 그 한 줄이다.
- 입력은 $\mathbf{x}_{row}+\mathbf{x}_{null}$ 로 유일하게 나뉘고, 출력에는 행공간 성분만 산다.
