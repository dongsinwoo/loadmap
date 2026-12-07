---
id: la-matmul
title: "행렬곱의 네 가지 해석"
level: core
minutes: 38
tags: ["행렬곱", "선형사상"]
prereq: [la-vector]
summary: "같은 계산을 네 가지로 읽으면 문제마다 유리한 관점을 고를 수 있다"
---

> 행렬곱 $C = AB$ 를 "$i$행과 $j$열의 내적"으로만 알고 있으면 계산은 되지만 이해는 멈춘다. 같은 연산을 네 가지 방식으로 읽을 수 있고, 문제마다 유리한 해석이 다르다. **이 레슨이 선형대수 전체에서 가장 활용도가 높다.**

## 해석 1 — 내적 (성분 하나씩)

가장 익숙한 정의. $A$ 가 $m \times n$, $B$ 가 $n \times p$ 일 때

$$c_{ij} = \sum_{k=1}^{n} a_{ik} b_{kj} = (\text{A의 } i\text{행}) \cdot (\text{B의 } j\text{열})$$

**쓸모**: 특정 성분 하나만 필요할 때. 전체를 계산하지 않고 $c_{23}$ 만 뽑아낼 수 있다.

**한계**: 구조가 안 보인다. 왜 결합법칙이 성립하는지, 왜 교환법칙이 안 되는지 이 관점으로는 알기 어렵다.

## 해석 2 — 열 관점 (가장 중요)

$$AB = A[\mathbf{b}_1 \; \mathbf{b}_2 \; \cdots \; \mathbf{b}_p] = [A\mathbf{b}_1 \; A\mathbf{b}_2 \; \cdots \; A\mathbf{b}_p]$$

즉 **$C$ 의 각 열은 $A$ 가 $B$ 의 대응하는 열에 작용한 결과**다. 그리고 $A\mathbf{b}$ 자체가

$$A\mathbf{b} = b_1\mathbf{a}_1 + b_2\mathbf{a}_2 + \cdots + b_n\mathbf{a}_n$$

**$A$ 의 열들의 선형결합**이다. 계수는 $\mathbf{b}$ 의 성분.

> **가장 중요한 한 문장**: $A\mathbf{x}$ 는 언제나 **$A$ 의 열들의 선형결합**이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lam2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="lam2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="20" y="50" width="120" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="80" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">a₁</text><text x="80" y="87" text-anchor="middle" font-size="10" fill="#22303C">1열</text>
<rect x="20" y="120" width="120" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="80" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">a₂</text><text x="80" y="157" text-anchor="middle" font-size="10" fill="#22303C">2열</text>
<text x="175" y="72" font-size="12" fill="#3D4A8C">× x₁</text>
<text x="175" y="142" font-size="12" fill="#3D4A8C">× x₂</text>
<path d="M250,75 L318,100" stroke="#5E6B78" marker-end="url(#lam2)"/>
<path d="M250,145 L318,115" stroke="#5E6B78" marker-end="url(#lam2)"/>
<rect x="320" y="80" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="395" y="105" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Ax</text><text x="395" y="120" text-anchor="middle" font-size="10" fill="#3D4A8C">열 선형결합</text>
<path d="M470,108 H528" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#lam2g)"/>
<rect x="530" y="80" width="130" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="595" y="105" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">C(A) 안</text><text x="595" y="120" text-anchor="middle" font-size="10" fill="#166B3A">도달 가능</text>
<text x="340" y="176" text-anchor="middle" font-size="11" fill="#22303C">C = AB 의 모든 열도 C(A) 안에 있다</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">결과가 더 좁은 공간에 갇히므로 rank 는 늘지 않는다</text>
</svg>
<figcaption>열 관점이 가장 중요하다. Ax 는 a₁, a₂, … 를 x 의 성분만큼 섞은 것이고, AB 의 각 열은 A 가 B 의 그 열에 작용한 결과라 전부 열공간 안에 산다. rank 가 그 공간의 차원이므로 곱해도 rank 는 줄 수만 있다. 연립방정식의 존재성, 차원 정리, SVD 의 저계수 항이 모두 이 한 그림에서 나온다.</figcaption>
</figure>



**따라서**: $C = AB$ 의 모든 열은 $A$ 의 **열공간**(= $A$ 의 열들이 만드는 모든 선형결합의 집합) 안에 있다. 그런데 **랭크(rank)** 란 바로 그 열공간의 차원, 즉 열들이 실제로 펼치는 공간이 몇 차원인가를 재는 값이다. 결과가 더 좁은 공간에 갇혀 있으니 $\text{rank}(AB) \le \text{rank}(A)$ 가 즉시 따라나온다. 증명할 것도 없다.

## 해석 3 — 행 관점

대칭적으로, **$C$ 의 각 행은 $B$ 의 행들의 선형결합**이다. 계수는 $A$ 의 대응하는 행.

$$(\text{C의 } i\text{행}) = \sum_{k} a_{ik} \cdot (\text{B의 } k\text{행})$$

**따라서** $\text{rank}(AB) \le \text{rank}(B)$ 도 성립한다. 둘을 합치면

$$\text{rank}(AB) \le \min(\text{rank}(A), \text{rank}(B))$$

**쓸모**: 가우스 소거를 행렬곱으로 이해할 때 쓴다. 여기서 **기본행연산**이란 "한 행에 상수를 곱해 다른 행에서 빼기", "두 행 바꾸기" 같은 소거 과정의 낱개 동작인데, 각 동작은 적당한 행렬을 왼쪽에서 곱하는 것과 정확히 같다. 정리하면 **왼쪽 곱셈 = 행 조작, 오른쪽 곱셈 = 열 조작**이다.

## 해석 4 — 외적의 합 (랭크-1 분해)

$$AB = \sum_{k=1}^{n} \mathbf{a}_k \mathbf{b}_k^T$$

($\mathbf{a}_k$ = $A$ 의 $k$번째 **열**, $\mathbf{b}_k^T$ = $B$ 의 $k$번째 **행**)

여기서 **외적(outer product)** 이란 세로 벡터에 가로 벡터를 곱해 행렬을 만드는 연산이다. 내적이 두 벡터에서 숫자 하나를 뽑아내는 것과 정반대다. 이렇게 만든 $\mathbf{a}_k\mathbf{b}_k^T$ 는 $m \times p$ 행렬이면서 **랭크가 1**인데, 모든 열이 $\mathbf{a}_k$ 를 상수배한 것이라 방향이 하나뿐이기 때문이다. 즉 행렬곱은 랭크-1 행렬 $n$개의 합이다.

**쓸모**: 이 관점이 **SVD·저계수 근사·PCA의 뿌리**다. 여기서 **저계수 근사(low-rank approximation)** 란 큰 행렬을 랭크가 낮은 행렬로 갈음해 정보를 거의 잃지 않고 저장량을 줄이는 것이다. SVD는 $A = \sum \sigma_i \mathbf{u}_i \mathbf{v}_i^T$ 로 쓰고, 기여도 $\sigma$ 가 큰 항 몇 개만 남기면 그것이 최적의 압축이 된다. 9장에서 다시 만난다.

## 네 관점 요약

| 해석 | 형태 | 언제 쓰나 |
|---|---|---|
| 내적 | $c_{ij} = \mathbf{a}_i^{row} \cdot \mathbf{b}_j^{col}$ | 성분 하나 필요할 때 |
| 열 | $C$ 열 = $A$ 열들의 결합 | **열공간·랭크·연립방정식** |
| 행 | $C$ 행 = $B$ 행들의 결합 | 가우스 소거·행공간 |
| 외적합 | $C = \sum \mathbf{a}_k\mathbf{b}_k^T$ | **SVD·저계수 근사** |

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="150" height="90" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="95" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">내적</text><text x="95" y="93" text-anchor="middle" font-size="10" fill="#3D4A8C">cij = 행i · 열j</text><text x="95" y="150" text-anchor="middle" font-size="10.5" fill="#5E6B78">성분 하나</text><rect x="180" y="36" width="150" height="90" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="255" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">열</text><text x="255" y="93" text-anchor="middle" font-size="10" fill="#166B3A">C열 = A·(B열)</text><text x="255" y="150" text-anchor="middle" font-size="10.5" fill="#5E6B78">열공간 · rank</text><rect x="340" y="36" width="150" height="90" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="415" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">행</text><text x="415" y="93" text-anchor="middle" font-size="10" fill="#8A4B12">C행 = (A행)·B</text><text x="415" y="150" text-anchor="middle" font-size="10.5" fill="#5E6B78">소거 · 행공간</text><rect x="500" y="36" width="150" height="90" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="575" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">외적합</text><text x="575" y="93" text-anchor="middle" font-size="10" fill="#8B3DBE">Σ ak bkᵀ</text><text x="575" y="150" text-anchor="middle" font-size="10.5" fill="#5E6B78">SVD · 압축</text>
<text x="340" y="180" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">Ax 는 언제나 A 의 열들의 선형결합</text>
<text x="340" y="202" text-anchor="middle" font-size="10.5" fill="#166B3A">rank(AB) ≤ min(rank A, rank B) — 열·행 관점에서 즉시</text>
<text x="340" y="220" text-anchor="middle" font-size="10.5" fill="#5E6B78">외적합 해석이 저계수 근사·PCA 의 뿌리다</text>
</svg>
<figcaption>행렬곱의 네 해석. 내적은 성분 하나, 열 관점은 열공간과 rank, 행 관점은 소거, 외적합은 SVD 다. 가장 중요한 문장은 Ax = A 열들의 선형결합. 그래서 AB 의 열은 전부 C(A) 안에 갇혀 rank(AB) ≤ rank(A) 가 공짜로 나온다. 문제마다 유리한 해석을 고르는 것이 선형대수의 읽기 능력이다.</figcaption>
</figure>



## 행렬 = 선형사상

행렬을 "숫자 표"가 아니라 **함수**로 보자. $A : \mathbb{R}^n \to \mathbb{R}^m$, $\mathbf{x} \mapsto A\mathbf{x}$.

이 함수는 **선형(linear)** 이다:

$$A(\mathbf{u}+\mathbf{v}) = A\mathbf{u} + A\mathbf{v}, \qquad A(c\mathbf{v}) = cA\mathbf{v}$$

역으로, **모든 선형사상은 행렬로 표현된다**. 이유는 간단하다. 표준기저 $\mathbf{e}_1, \dots, \mathbf{e}_n$ 에 대해 $T(\mathbf{e}_j)$ 만 알면

$$T(\mathbf{x}) = T\left(\sum x_j \mathbf{e}_j\right) = \sum x_j T(\mathbf{e}_j)$$

이므로, $T(\mathbf{e}_j)$ 를 열로 세운 행렬이 곧 $T$ 다.

> **행렬을 만드는 법**: 기저벡터가 어디로 가는지만 보고, 그 결과를 열로 세운다.

### 예 — 2D 회전행렬 유도

$\theta$ 만큼 반시계 회전하는 사상 $R_\theta$ 에서:

- $\mathbf{e}_1 = (1,0) \mapsto (\cos\theta, \sin\theta)$
- $\mathbf{e}_2 = (0,1) \mapsto (-\sin\theta, \cos\theta)$

두 결과를 열로 세우면 끝이다.

$$R_\theta = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix}$$

외울 필요가 없다. 기저가 어디로 가는지만 그리면 매번 다시 만들 수 있다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lam3b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="lam3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="160" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">기저가 어디로 가는지만 보면 행렬이 나온다</text>
<line x1="40" y1="130" x2="200" y2="130" stroke="#9AAAB8"/><line x1="120" y1="210" x2="120" y2="50" stroke="#9AAAB8"/>
<line x1="120" y1="130" x2="190" y2="130" stroke="#9AAAB8" stroke-width="1.6" marker-end="url(#lam3b)"/>
<line x1="120" y1="130" x2="120" y2="60" stroke="#9AAAB8" stroke-width="1.6" marker-end="url(#lam3b)"/>
<line x1="120" y1="130" x2="177" y2="89" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#lam3g)"/>
<line x1="120" y1="130" x2="79" y2="73" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#lam3g)"/>
<text x="196" y="134" font-size="10.5" fill="#5E6B78">e₁</text>
<text x="102" y="56" font-size="10.5" fill="#5E6B78">e₂</text>
<text x="185" y="89" font-size="10.5" fill="#166B3A">(cos θ, sin θ)</text>
<text x="9" y="73" font-size="10.5" fill="#3D4A8C">(−sin θ, cos θ)</text>
<g font-size="12" fill="#22303C">
<text x="380" y="80">열 1 = T(e₁)</text>
<text x="380" y="104">열 2 = T(e₂)</text>
<text x="380" y="140" fill="#166B3A">Rθ = [ cos  −sin ]</text>
<text x="424" y="160" fill="#166B3A">[ sin   cos ]</text>
<text x="380" y="190" font-size="10.5" fill="#5E6B78">외울 필요 없다. 매번 다시 그린다</text>
</g>
</svg>
<figcaption>행렬은 선형사상의 표다. 표준기저가 어디로 가는지만 열로 세우면 그 사상의 행렬이 완성된다. 2D 회전은 e₁ → (cos θ, sin θ), e₂ → (−sin θ, cos θ) 이므로 그 두 열이 곧 Rθ 다. 모든 선형사상이 행렬로 표현되는 이유도 같다 — 기저에서의 값만 알면 나머지는 선형성이 결정한다.</figcaption>
</figure>



## 왜 곱셈은 교환법칙이 성립하지 않는가

행렬곱 $AB$ 는 **함수 합성** $A \circ B$ 다 — 먼저 $B$ 를 적용하고 그다음 $A$.

$$(AB)\mathbf{x} = A(B\mathbf{x})$$

합성 순서가 다르면 결과가 다른 건 함수에서 당연하다. "회전한 뒤 늘리기"와 "늘린 뒤 회전하기"는 다른 결과를 낸다. **$AB \ne BA$ 는 이상한 규칙이 아니라 함수 합성의 성질이다.**

반면 **결합법칙 $(AB)C = A(BC)$ 는 성립**한다. 함수 합성이 원래 결합적이기 때문이다. 성분으로 증명하려면 지저분하지만, 사상으로 보면 자명하다.

> 이것이 관점 전환의 힘이다. 계산으로 어려운 것이 구조로 보면 당연해진다.

## 실전 메모 — 계산 비용

$m \times n$ 과 $n \times p$ 를 곱하면 $O(mnp)$. 그래서 **곱셈 순서가 성능을 좌우한다.**

$A_{1000\times 2}$, $B_{2 \times 1000}$, $C_{1000 \times 1}$ 일 때:

- $(AB)C$: $1000 \cdot 2 \cdot 1000 + 1000\cdot1000\cdot1 = 3{,}000{,}000$
- $A(BC)$: $2 \cdot 1000 \cdot 1 + 1000 \cdot 2 \cdot 1 = 4{,}000$

**750배 차이**다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lam4r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="lam4g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">결합법칙은 결과를 안 바꾸지만 비용은 바꾼다</text>
<rect x="20" y="44" width="300" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="170" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">(AB)C</text><text x="170" y="91" text-anchor="middle" font-size="10" fill="#D6455D">1000×2 × 2×1000  다음 1000×1000×1</text>
<rect x="360" y="44" width="300" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">A(BC)</text><text x="510" y="91" text-anchor="middle" font-size="10" fill="#166B3A">2×1000×1  다음 1000×2×1</text>
<text x="170" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="#D6455D">3,000,000 곱셈</text>
<text x="510" y="140" text-anchor="middle" font-size="13" font-weight="700" fill="#166B3A">4,000 곱셈</text>
<text x="340" y="168" text-anchor="middle" font-size="12" fill="#22303C">같은 결과 · 750배 차이</text>
<text x="340" y="190" text-anchor="middle" font-size="10.5" fill="#5E6B78">AB ≠ BA 는 함수 합성의 성질 — 회전 후 늘리기와 늘린 뒤 회전은 다르다</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#166B3A">딥러닝 프레임워크가 연산 그래프를 다시 짜는 이유가 여기 있다</text>
</svg>
<figcaption>곱셈 순서가 성능을 좌우한다. (AB)C 는 중간 행렬이 1000×1000 이라 300만 곱셈이고, A(BC) 는 중간이 2×1 이라 4천 곱셈이다. 결합법칙이 결과를 보존하니 순서를 바꿔도 답이 같다. 반면 교환법칙은 합성 순서가 다르므로 성립하지 않는다. 계산으로 어려운 항등식이 사상으로 보면 당연해지는 지점이다.</figcaption>
</figure>

여기서 $O(mnp)$ 라는 표기는 정확한 연산 횟수가 아니라 **입력 크기가 커질 때 비용이 어떤 비율로 늘어나는가**를 나타내는 표기법이다. 딥러닝 프레임워크가 **연산 그래프**(계산을 어떤 순서로 이어 붙일지 그린 설계도)를 최적화하는 이유가 여기 있다. 결합법칙은 결과를 바꾸지 않지만 비용은 바꾼다.

## 정리

- $A\mathbf{x}$ = **$A$ 열들의 선형결합**. 이 한 문장이 열공간·랭크·해의 존재성을 전부 설명한다.
- 네 가지 해석: 내적(성분) / 열(구조) / 행(소거) / 외적합(SVD).
- $\text{rank}(AB) \le \min(\text{rank} A, \text{rank} B)$ — 열·행 관점에서 즉시 나온다.
- 행렬 = 선형사상. 사상의 행렬은 **기저가 어디로 가는지**를 열로 세워 만든다.
- $AB$ = 합성이므로 교환법칙 ✗, 결합법칙 ✓. 결합 순서는 비용을 크게 바꾼다.
- 행렬은 기저의 상을 열로 세운 것이다. 회전행렬 $R_\theta$ 도 그 한 예일 뿐 외울 대상이 아니다.
- $(AB)C$ 대 $A(BC)$ 는 같은 값에 750배 비용 차 — 연산 그래프 최적화의 근거.
