---
id: la-special-matrices
title: "전치와 특수 행렬"
level: core
minutes: 33
tags: ["전치", "대칭행렬", "직교행렬", "삼각행렬"]
prereq: [la-inverse]
summary: "구조를 가진 행렬은 계산이 싸고 성질이 강하다"
---

> 실무에서 마주치는 행렬은 대부분 **구조를 갖고 있다**. 대칭이거나, 직교거나, 삼각이거나, 희소하다. 구조를 알아보면 알고리즘을 절반 이하로 줄일 수 있고, 이론적으로도 훨씬 강한 결론을 얻는다.

## 전치(transpose)

$$(A^T)_{ij} = A_{ji}$$

### 성질

$$(A+B)^T = A^T+B^T, \qquad (cA)^T = cA^T, \qquad (A^T)^T = A$$

$$\boxed{(AB)^T = B^TA^T} \qquad \text{(순서 반전)}$$

역행렬과 같은 패턴이다. 증명은 성분으로 한 줄이지만, 기억은 "전치·역행렬은 순서를 뒤집는다"로 묶어두면 된다.

### 전치와 내적의 관계 — 가장 중요한 성질

$$\langle A\mathbf{x}, \mathbf{y}\rangle = \langle \mathbf{x}, A^T\mathbf{y}\rangle$$

즉 $(A\mathbf{x})^T\mathbf{y} = \mathbf{x}^T(A^T\mathbf{y})$. **전치는 "내적의 반대편으로 넘길 때 생기는 것"** 이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lsp1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="40" width="180" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="110" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">⟨Ax, y⟩</text><text x="110" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">A 를 왼쪽에</text>
<path d="M200,68 H268" stroke="#5E6B78" marker-end="url(#lsp1)"/>
<rect x="270" y="40" width="140" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">전치 Aᵀ</text><text x="340" y="80" text-anchor="middle" font-size="10" fill="#166B3A">내적의 반대편</text>
<path d="M410,68 H478" stroke="#5E6B78" marker-end="url(#lsp1)"/>
<rect x="480" y="40" width="180" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="570" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">⟨x, Aᵀy⟩</text><text x="570" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">Aᵀ 를 오른쪽에</text>
<text x="340" y="130" text-anchor="middle" font-size="12" fill="#22303C">(AB)ᵀ = Bᵀ Aᵀ  — 전치와 역행렬은 순서를 뒤집는다</text>
<text x="340" y="156" text-anchor="middle" font-size="11" fill="#166B3A">이 항등식이 정규방정식과 네 부분공간의 직교를 만든다</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#5E6B78">전치는 "숫자 표의 행열 바꾸기"가 아니라 내적을 건너 옮기는 연산이다</text>
</svg>
<figcaption>전치의 본질은 내적의 반대편으로 넘기는 것이다. ⟨Ax, y⟩ = ⟨x, Aᵀy⟩. 이 한 줄이 최소제곱의 정규방정식 Aᵀ(b − Ax) = 0 과, 영공간이 행공간에 직교한다는 사실을 동시에 설명한다. (AB)ᵀ = BᵀAᵀ 는 역행렬과 같은 순서 반전이다.</figcaption>
</figure>

이 항등식 하나가 최소제곱의 정규방정식과 4장의 직교 관계를 전부 만들어낸다.

## 대칭행렬 (Symmetric)

$$A^T = A$$

**어디서 나오는가** — 우연이 아니라 구조적으로 등장한다.

- **그람 행렬** $A^TA$: 여기서 그람 행렬이란 벡터들끼리의 내적을 모두 모아 표로 만든 것으로, $(i,j)$ 성분이 $i$번째 열과 $j$번째 열의 내적이다. 내적은 순서를 바꿔도 같으므로 항상 대칭이다. $(A^TA)^T = A^T(A^T)^T = A^TA$.
- **공분산 행렬**: 두 변수가 함께 커지고 함께 작아지는 정도를 모은 표다. "$X_i$ 와 $X_j$ 의 관계"와 "$X_j$ 와 $X_i$ 의 관계"가 같은 말이므로 대칭이다
- **헤시안 행렬**: 이계 편도함수를 모은 행렬로, $x$ 로 먼저 미분하고 $y$ 로 미분하나 그 반대로 하나 결과가 같기 때문에(클레로 정리) 대칭이 된다
- **무방향 그래프의 인접행렬**: A 에서 B 로 가는 길이 있으면 B 에서 A 로도 있으므로 대칭
- **거리·유사도 행렬**

### 대칭행렬의 강력한 성질 (8장에서 증명)

1. **모든 고유값이 실수**다
2. **서로 다른 고유값의 고유벡터는 직교**한다
3. **항상 직교 대각화 가능**: $A = Q\Lambda Q^T$ ($Q$ 는 직교행렬)

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">어디서 오나</text><text x="120" y="83" text-anchor="middle" font-size="10" fill="#3D4A8C">AᵀA · 공분산 · 헤시안</text>
<rect x="240" y="36" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">스펙트럼 정리</text><text x="340" y="83" text-anchor="middle" font-size="10" fill="#166B3A">A = QΛQᵀ 항상</text>
<rect x="460" y="36" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">양정치</text><text x="560" y="83" text-anchor="middle" font-size="10" fill="#8A4B12">모든 고유값 &gt; 0</text>
<text x="340" y="134" text-anchor="middle" font-size="11" fill="#22303C">일반 행렬은 대각화가 안 될 수 있지만 대칭은 예외 없이 된다</text>
<text x="340" y="158" text-anchor="middle" font-size="10.5" fill="#5E6B78">고유값은 실수, 서로 다른 고유값의 고유벡터는 직교</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#166B3A">헤시안이 양정치면 그 점은 극소 — 그릇이 모든 방향으로 열려 있다</text>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">공분산은 양반정치(등호 허용): 완전히 겹친 방향의 분산은 0</text>
</svg>
<figcaption>대칭행렬은 구조적으로 등장한다. 그람 행렬 AᵀA, 공분산, 헤시안, 무방향 그래프 인접행렬. 스펙트럼 정리가 예외 없이 직교 대각화를 보장하므로 실무에서 다루는 행렬 상당수가 이 특권을 쓴다. 양정치는 모든 고유값 &gt; 0, 곧 어느 방향으로도 뒤집히지 않는 그릇이며 촐레스키와 극소점 판정의 조건이다.</figcaption>
</figure>



세 번째가 **스펙트럼 정리**다. 일반 행렬은 대각화가 안 될 수도 있지만, 대칭행렬은 **예외 없이** 대각화된다. 실무에서 다루는 행렬 상당수가 대칭이라 이 정리의 활용도가 매우 높다.

### 양정치성 (Positive Definite)

대칭행렬 $A$ 가 모든 $\mathbf{x} \ne \mathbf{0}$ 에 대해

$$\mathbf{x}^TA\mathbf{x} > 0$$

이면 **양정치(positive definite)** 라 한다. 여기서 $\mathbf{x}^TA\mathbf{x}$ 는 벡터를 넣으면 숫자 하나가 나오는 식(**이차형식**)이고, 그 값이 어느 방향에서 재든 항상 양수라는 것이 양정치다. 그릇이 모든 방향으로 위를 향해 열려 있는 모양을 떠올리면 된다. 동치 조건:

- 모든 고유값 $> 0$ — 어느 축으로도 늘이기만 하고 뒤집지 않는다는 뜻
- 모든 **선행 주소행렬식**(왼쪽 위 모서리에서 잘라낸 $1\times1, 2\times2, \dots$ 부분행렬의 행렬식) $> 0$ — 실베스터 판정
- $A = R^TR$ 인 가역 $R$ 이 존재 (촐레스키 분해). 즉 어떤 변환의 그람 행렬로 쓸 수 있다는 뜻

**의미**: 최적화에서 헤시안이 양정치면 어느 방향으로 움직여도 함수값이 올라가므로 그 점은 **극소점**이다. 통계에서 공분산 행렬은 항상 **양반정치**(부등호에 등호를 허용한 $\ge 0$)다. 분산은 음수가 될 수 없지만, 변수들이 완전히 겹치면 어떤 방향의 분산은 정확히 0 이 될 수 있기 때문이다.

## 직교행렬 (Orthogonal)

$$Q^TQ = QQ^T = I \iff Q^{-1} = Q^T$$

**열들이 정규직교기저**를 이룬다는 뜻이다.

### 왜 좋은가

| 성질 | 의미 |
|---|---|
| $Q^{-1} = Q^T$ | 역행렬이 **공짜** |
| $\|Q\mathbf{x}\| = \|\mathbf{x}\|$ | 길이 보존 |
| $\langle Q\mathbf{x}, Q\mathbf{y}\rangle = \langle \mathbf{x},\mathbf{y}\rangle$ | 각도 보존 |
| $\det Q = \pm 1$ | 부피 보존 ($+1$ 회전, $-1$ 반사) |
| $\kappa(Q) = 1$ | **수치적으로 완벽** — 오차를 증폭하지 않는다 |

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="150" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="95" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">Q⁻¹ = Qᵀ</text><text x="95" y="87" text-anchor="middle" font-size="10" fill="#166B3A">역행렬이 공짜</text><rect x="180" y="40" width="150" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="255" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">길이·각도 보존</text><text x="255" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">회전 또는 반사</text><rect x="340" y="40" width="150" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="415" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">det Q = ±1</text><text x="415" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">부피 보존</text><rect x="500" y="40" width="150" height="70" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="575" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">κ(Q) = 1</text><text x="575" y="87" text-anchor="middle" font-size="10" fill="#8B3DBE">오차를 안 키움</text>
<text x="340" y="140" text-anchor="middle" font-size="11.5" fill="#22303C">수치 알고리즘이 QR·하우스홀더·기븐스를 선호하는 이유</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">길이를 보존하니 이미 들어 있던 오차도 커지지 않는다</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#D6455D">가우스 소거는 작은 피벗으로 나누면 오차가 증폭된다</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#166B3A">순열행렬도 직교 — 행 순서만 바꾸므로 길이를 안 건드린다</text>
</svg>
<figcaption>직교행렬은 열이 정규직교기저인 행렬이다. 역행렬이 전치고, 길이와 각도와 부피를 보존하며 조건수가 1이다. 그래서 QR·하우스홀더·기븐스처럼 직교 변환을 쓰는 알고리즘은 오차를 키우지 않는다. 가우스 소거가 피벗팅을 필요로 하는 것과 대비된다.</figcaption>
</figure>



길이 보존 증명: $\|Q\mathbf{x}\|^2 = (Q\mathbf{x})^T(Q\mathbf{x}) = \mathbf{x}^TQ^TQ\mathbf{x} = \mathbf{x}^T\mathbf{x} = \|\mathbf{x}\|^2$. □

> 마지막 줄이 결정적이다. 수치 알고리즘이 QR 분해·하우스홀더 반사·기븐스 회전 같은 **직교 변환**을 선호하는 이유는, 길이를 보존하니 이미 들어 있던 오차도 그대로일 뿐 커지지 않기 때문이다. 반면 가우스 소거는 아주 작은 수로 나누는 일이 생기면 오차가 증폭되는데, 이를 막으려고 나눌 값이 큰 행을 골라 위로 올리는 **피벗팅**이 필요하다.

대표 예: 회전행렬, 반사행렬, 그리고 행의 순서만 바꾸는 **순열행렬(permutation matrix)** — 단위행렬의 행을 재배열한 것이라 길이를 전혀 건드리지 않는다.

## 삼각행렬 (Triangular)

**상삼각** $U$: 주대각 아래가 전부 0. **하삼각** $L$: 위가 전부 0.

삼각행렬이 좋은 이유는 **연립방정식이 도미노처럼 풀리기** 때문이다. 하삼각이면 첫 식에 미지수가 하나뿐이라 바로 구해지고, 그 값을 둘째 식에 넣으면 또 미지수가 하나만 남는다. 이렇게 위에서 아래로 내려가며 대입하는 것을 **전진대입**, 상삼각에서 아래부터 올라가는 것을 **후진대입**이라 한다.

| 연산 | 비용 |
|---|---|
| $L\mathbf{y}=\mathbf{b}$ 풀기 (전진대입) | $O(n^2)$ |
| $U\mathbf{x}=\mathbf{y}$ 풀기 (후진대입) | $O(n^2)$ |
| 행렬식 | **대각 성분의 곱** — $O(n)$ |
| 고유값 | **대각 성분 그 자체** |

일반 행렬은 연립방정식 풀이가 $O(n^3)$ 인데 삼각행렬은 $O(n^2)$ 다. **그래서 모든 분해는 삼각·직교·대각 꼴을 목표로 한다.**

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="130" height="64" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="85" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">LU</text><text x="85" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">일반 정사각</text><text x="85" y="116" text-anchor="middle" font-size="10" fill="#5E6B78">연립 반복</text><rect x="160" y="36" width="130" height="64" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="225" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">PLU</text><text x="225" y="80" text-anchor="middle" font-size="10" fill="#22303C">피벗팅</text><text x="225" y="116" text-anchor="middle" font-size="10" fill="#5E6B78">수치 안정</text><rect x="300" y="36" width="130" height="64" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="365" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">촐레스키</text><text x="365" y="80" text-anchor="middle" font-size="10" fill="#166B3A">대칭 양정치</text><text x="365" y="116" text-anchor="middle" font-size="10" fill="#5E6B78">비용 절반</text><rect x="440" y="36" width="130" height="64" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="505" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">QR</text><text x="505" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">일반</text><text x="505" y="116" text-anchor="middle" font-size="10" fill="#5E6B78">최소제곱</text><rect x="20" y="140" width="130" height="64" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="85" y="169" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">SVD</text><text x="85" y="184" text-anchor="middle" font-size="10" fill="#8B3DBE">모든 행렬</text><text x="85" y="220" text-anchor="middle" font-size="10" fill="#5E6B78">저계수·의사역</text><rect x="300" y="140" width="130" height="64" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="365" y="169" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">스펙트럼</text><text x="365" y="184" text-anchor="middle" font-size="10" fill="#166B3A">대칭</text><text x="365" y="220" text-anchor="middle" font-size="10" fill="#5E6B78">PCA·이차형식</text>
<text x="340" y="240" text-anchor="middle" font-size="11" fill="#22303C">모든 분해의 목표: 삼각 · 직교 · 대각 — 풀이가 O(n²) 가 되는 꼴</text>
</svg>
<figcaption>구조를 알면 알고리즘이 절반으로 줄어든다. 일반 정사각은 PLU, 대칭 양정치는 촐레스키(비용 절반·피벗 불필요), 과결정 최소제곱은 QR, 랭크 부족은 SVD, 대칭은 스펙트럼. 삼각행렬은 전진·후진대입이 O(n²) 이고 행렬식·고유값이 대각에 그대로라, 모든 분해가 그 꼴을 목표로 한다.</figcaption>
</figure>



| 분해 | 형태 | 조건 | 용도 |
|---|---|---|---|
| LU | $A = LU$ | 일반 정사각 | 연립방정식 반복 풀이 |
| PLU | $PA = LU$ | 일반 (피벗팅) | 수치 안정성 확보 |
| **촐레스키** | $A = LL^T$ | 대칭 양정치 | LU 의 **절반 비용** |
| QR | $A = QR$ | 일반 | 최소제곱, 고유값 |
| 고유분해 | $A = PDP^{-1}$ | 대각화 가능 | 거듭제곱, 동역학 |
| **스펙트럼** | $A = Q\Lambda Q^T$ | 대칭 | 이차형식, PCA |
| **SVD** | $A = U\Sigma V^T$ | **모든 행렬** | 저계수 근사, 유사역행렬 |

## 그 밖의 유용한 구조

| 이름 | 정의 | 비고 |
|---|---|---|
| 대각행렬 | 비대각 성분 0 | 곱셈·역행렬이 성분별 |
| 반대칭 | $A^T = -A$ | 대각은 0, 고유값은 순허수 |
| 멱등(projection) | $A^2 = A$ | 고유값은 0 또는 1, 정사영 행렬 |
| 멱영(nilpotent) | $A^k = 0$ | 모든 고유값 0, 대각화 불가 |
| 희소(sparse) | 대부분 0 | 전용 저장 포맷(CSR)·반복법 사용 |

**멱등(idempotent)** 이란 두 번 적용해도 한 번 적용한 것과 같다는 뜻으로, 그림자를 다시 바닥에 비춰도 그대로인 것과 같아 **정사영**(어떤 부분공간으로 수직으로 떨어뜨리는 변환)이 정확히 이 성질을 갖는다. **멱영(nilpotent)** 은 반대로 몇 번 적용하면 모든 것이 0 이 되어 버리는 행렬이다.

**모든 정사각행렬은 대칭 + 반대칭으로 유일하게 분해된다.**

$$A = \underbrace{\frac{A+A^T}{2}}_{\text{대칭}} + \underbrace{\frac{A-A^T}{2}}_{\text{반대칭}}$$

## 정리

- $(AB)^T = B^TA^T$, 그리고 $\langle A\mathbf{x},\mathbf{y}\rangle = \langle\mathbf{x},A^T\mathbf{y}\rangle$ — **후자가 전치의 본질**.
- 대칭행렬은 $A^TA$·공분산·헤시안으로 자연히 등장하며, **실고유값 + 직교 대각화**가 보장된다.
- 양정치 = 모든 고유값 > 0 = 극소점 판정 = 촐레스키 가능.
- 직교행렬은 $Q^{-1}=Q^T$, 길이·각도 보존, **조건수 1** → 수치 알고리즘의 주력.
- 삼각행렬은 풀이가 $O(n^2)$, 행렬식·고유값이 대각에 그대로 → 모든 분해의 목표 형태.
- 전치의 본질은 $\langle A\mathbf{x},\mathbf{y}\rangle=\langle\mathbf{x},A^T\mathbf{y}\rangle$ — 숫자 표의 행열 바꾸기가 아니다.
- 직교행렬은 $\kappa=1$ 이라 오차를 키우지 않는다. QR·하우스홀더가 가우스 소거보다 안정한 이유다.
