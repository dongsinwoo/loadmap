---
id: la-iterative
title: "대규모 문제와 반복법"
level: advanced
minutes: 34
tags: ["희소행렬", "켤레기울기법", "크릴로프"]
prereq: [la-conditioning]
summary: "n이 백만이면 직접법은 불가능하다 — 곱셈만으로 푸는 법"
---

> $n=10^6$ 인 시스템에 LU 분해를 쓰면 $O(n^3)=10^{18}$ 연산이고, 행렬 저장에만 8TB 가 필요하다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="300" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="170" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">직접법 LU</text><text x="170" y="87" text-anchor="middle" font-size="10" fill="#D6455D">n=10⁶ → 10¹⁸ 연산, 8TB</text>
<rect x="360" y="40" width="300" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">반복법</text><text x="510" y="87" text-anchor="middle" font-size="10" fill="#166B3A">곱셈만 O(nnz). 행당 5개면 5·10⁶</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">소거는 0 자리에 값을 채워(fill-in) 희소를 조밀로 만든다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">CSR 이 행렬-벡터 곱에 최적. 반복법은 A 를 분해하지 않으므로 희소가 유지</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">재배열(AMD, METIS)은 채움을 줄이지만 근본 해결은 반복법</text>
</svg>
<figcaption>n 이 백만이면 LU 는 불가능하다. 대규모 행렬은 희소하고, 행렬-벡터 곱이 O(nnz) 라 행당 몇 개면 수백만 연산으로 끝난다. 직접법은 소거 중 채움으로 조밀해진다. 반복법은 곱하기만 해서 희소를 유지한다.</figcaption>
</figure>

실제 대규모 문제(유한요소, 그래프, 추천)의 행렬은 **희소(sparse)** 하고, 이를 활용하는 알고리즘이 따로 있다.

## 희소행렬

성분 대부분이 0인 행렬. 유한요소 해석, 그래프 라플라시안, 추천 시스템의 사용자×아이템 행렬이 전형적이다.

### 저장 포맷

| 포맷 | 특징 | 용도 |
|---|---|---|
| COO | (행, 열, 값) 삼중쌍 | 생성·변환용 |
| **CSR** | 행 단위 압축 | **행렬-벡터 곱에 최적** |
| CSC | 열 단위 압축 | 열 접근·전치 |
| 대각/밴드 | 대각선만 저장 | 1D 미분방정식 |

$nnz$ 를 0이 아닌 원소 수라 하면 **행렬-벡터 곱이 $O(nnz)$** 다. $n=10^6$ 이어도 행당 평균 5개면 $5\times10^6$ 연산에 불과하다.

### 직접법의 한계 — 채움(fill-in)

희소행렬을 LU 분해하면 소거 과정에서 **0이던 자리에 0이 아닌 값이 생긴다.** 한 행의 배수를 다른 행에서 뺄 때, 원래 비어 있던 열에 값이 옮겨 붙기 때문이다. 이를 **채움(fill-in)** 이라 하며, 원래 $nnz=5n$ 이던 행렬이 분해 후 $n^2/2$ 로 조밀해질 수 있다. 행과 열의 순서를 잘 바꾸면 채움이 크게 줄기 때문에 **재배열**(AMD, METIS) 기법을 함께 쓰지만, 근본 해결은 아니다.

> **그래서 반복법을 쓴다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Kₖ = span{b, Ab, …}</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">크릴로프 부분공간</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">CG (SPD)</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">그 공간에서 A-노름 최소</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">GMRES</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">잔차 노름 최소</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">n 차원이 아니라 k ≪ n 차원에서 최적 근사를 찾는다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">CG 는 양정치 대칭에서 n 번 안에 이론상 끝. 실제로는 전처리로 k 를 줄인다</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">수렴 속도는 √κ. 전처리로 κ 를 낮추는 것이 반복법의 본체</text>
</svg>
<figcaption>크릴로프 반복법은 b, Ab, A²b, … 가 만드는 작은 부분공간에서 최적 근사를 고른다. SPD 면 CG, 비대칭이면 GMRES. 이론상 CG 는 n 번에 끝나지만, 실무는 전처리로 조건수를 낮춰 몇십 번에 끝낸다. 수렴이 √κ 에 묶이므로 전처리가 알고리즘의 본체다.</figcaption>
</figure>

반복법은 $A$ 를 **곱하기만** 하고 분해하지 않으므로 희소성이 유지된다.

## 고전 반복법

$A = M - N$ 으로 쪼개고 $M\mathbf{x}_{k+1} = N\mathbf{x}_k + \mathbf{b}$ 로 반복한다.

| 방법 | $M$ | 특징 |
|---|---|---|
| 야코비 | $D$ (대각) | 완전 병렬화 가능, 느림 |
| 가우스-자이델 | $D+L$ | 야코비의 약 2배 빠름, 순차적 |
| SOR | $\frac{1}{\omega}D+L$ | 완화 계수 $\omega$ 로 가속 |

$M$ 은 "$A$ 와 비슷하면서 풀기 쉬운 부분"(대각만, 또는 삼각까지)이고, 나머지 $N$ 은 이전 근사값을 넣어 우변으로 넘긴다. 그러면 매 반복이 쉬운 문제 하나를 푸는 일이 된다. **수렴 조건**은 반복 행렬 $M^{-1}N$ 의 스펙트럼 반지름 $\rho<1$ 인데, 이는 매 반복마다 오차가 일정 비율로 줄어든다는 뜻이다. **대각 우세(diagonally dominant)**, 즉 각 행에서 대각 성분이 나머지 전부의 합보다 큰 행렬이면 항상 수렴한다.

$$|a_{ii}| > \sum_{j\ne i}|a_{ij}|$$

현대 코드에서 이들은 단독으로 쓰이기보다 **다중격자(multigrid)** 의 평활화 단계나 전처리기로 쓰인다. 여기서 다중격자란 문제를 촘촘한 격자와 성긴 격자에서 번갈아 풀어, 잔 오차는 촘촘한 쪽에서 다듬고 넓게 퍼진 오차는 성긴 쪽에서 빠르게 걷어 내는 방법이다. 이때 잔 오차를 다듬는 역할을 **평활화(smoothing)** 라 하며 가우스-자이델 같은 고전 반복법이 이 자리를 맡는다.

## 켤레기울기법 (CG)

**대칭 양정치(SPD)** 행렬을 위한 표준 반복법.

### 발상 — 연립방정식을 최적화로

$$A\mathbf{x}=\mathbf{b} \iff \min_\mathbf{x}\ f(\mathbf{x})=\tfrac12\mathbf{x}^TA\mathbf{x}-\mathbf{b}^T\mathbf{x}$$

$\nabla f = A\mathbf{x}-\mathbf{b}$ 이므로 기울기가 0 이 되는 최소점이 곧 해다. $A$ 가 PD 라 이 함수는 **볼록**, 즉 아래로 열린 그릇 모양이어서 지역적 함정 없이 최소점이 하나뿐이다.

경사하강은 조건수가 나쁘면 지그재그로 느리다. CG 가 다른 점은 방향을 고르는 방식이다. **$A$-켤레(conjugate)** 란 $\mathbf{p}_i^TA\mathbf{p}_j=0$ 인 관계로, $A$ 가 만드는 일그러진 자로 재면 서로 수직이라는 뜻이다. 이런 방향들을 골라 나아가면 한 방향에서 최적으로 정한 값이 나중 방향들에 의해 흐트러지지 않으므로, **같은 방향을 두 번 탐색하는 낭비가 없다.**

### 성질

- **이론상 $n$ 회 이내에 정확한 해** (실제로는 반올림 때문에 성립하지 않음)
- 실용적으로는 훨씬 적은 횟수로 충분한 정확도 도달
- 저장할 것이 벡터 몇 개뿐 — **$A$ 를 저장할 필요조차 없다** (곱셈만 가능하면 됨)

$$\frac{\|\mathbf{x}_k-\mathbf{x}^*\|_A}{\|\mathbf{x}_0-\mathbf{x}^*\|_A} \le 2\left(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\right)^k$$

경사하강의 $\frac{\kappa-1}{\kappa+1}$ 과 비교하면 **$\kappa$ 가 $\sqrt\kappa$ 로 바뀌었다.** $\kappa=10^4$ 이면 100배 개선이다.

### 전처리 (PCG)

$\kappa$ 를 줄이는 근사 역행렬 $M^{-1}\approx A^{-1}$ 을 곱해서 푼다.

$$M^{-1}A\mathbf{x}=M^{-1}\mathbf{b}$$

| 전처리기 | 설명 |
|---|---|
| 야코비 | $M=D$ — 대각으로만 나눠 스케일을 맞추는 것. 가장 싸고 간단 |
| 불완전 촐레스키 (IC) | 촐레스키 분해를 하되 채움으로 생기는 값들을 그냥 버려 희소성을 유지한 근사 분해. 정확하지는 않지만 $A^{-1}$ 의 좋은 대역 노릇을 한다 |
| 다중격자 (AMG) | 격자 문제에 최적, 거의 $O(n)$ |

> **실무에서 CG 의 성능은 전처리기가 결정한다.** 알고리즘보다 전처리 선택이 중요하다.

## 비대칭 문제

| 방법 | 조건 | 특징 |
|---|---|---|
| **GMRES** | 일반 행렬 | 잔차 최소화, 메모리가 반복 횟수에 비례 → 재시작 필요 |
| BiCGSTAB | 일반 | 메모리 일정, 수렴이 불규칙할 수 있음 |
| **LSQR** | 최소제곱 | $A^TA$ 를 만들지 않고 안정적으로 처리 |

## 크릴로프 부분공간 — 공통 원리

이 모든 방법은 다음 부분공간 안에서 근사해를 찾는다.

$$\mathcal{K}_k(A,\mathbf{b}) = \text{span}\{\mathbf{b}, A\mathbf{b}, A^2\mathbf{b},\dots,A^{k-1}\mathbf{b}\}$$

**크릴로프 부분공간**이란 이렇게 시작 벡터에 $A$ 를 거듭 곱해 얻은 벡터들이 펼치는 공간이다. 반복을 한 번 더 할 때마다 탐색 범위가 한 차원씩 넓어지고, 그 안에서 가장 좋은 근사해를 고른다. **행렬-벡터 곱만으로 만들어지는 공간**이라 희소성이 그대로 유지된다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">A x = b</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#22303C">κ 큼 · 느림</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">M⁻¹ A x = M⁻¹ b</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">M ≈ A, 풀기 쉬움</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">전처리 예</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">야코비, ILU, 멀티그리드</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">좋은 전처리는 A 와 비슷하면서 삼각·대각처럼 싸다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">야코비·가우스-자이델·SOR 은 고전. 대각 우세면 수렴 보장</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">유한요소·그래프 라플라시안·추천 행렬이 이 도구의 주 무대</text>
</svg>
<figcaption>전처리는 원래 문제를 같은 해, 더 작은 조건수로 바꾸는 일이다. M ≈ A 이면서 풀기 쉬운(대각, 불완전 LU, 멀티그리드) 행렬을 고른다. 고전 분할법(야코비, GS, SOR)은 이 아이디어의 원형이고 대각 우세면 수렴한다. 대규모 과학계산과 그래프 문제의 표준 경로다.</figcaption>
</figure>



같은 아이디어가 고유값 계산에도 쓰인다.

- **란초스(Lanczos)**: 대칭 행렬의 극단 고유값 몇 개
- **아놀디(Arnoldi)**: 비대칭 행렬 — GMRES 의 내부 엔진

절단 SVD(`scipy.sparse.linalg.svds`)와 PageRank 계산이 전부 이 계열이다.

## 무행렬(matrix-free) 계산

반복법은 $A$ 자체가 아니라 **"$A\mathbf{v}$ 를 계산하는 함수"만 있으면 된다.**

```python
from scipy.sparse.linalg import LinearOperator, cg

def matvec(v):
    return apply_physics(v)      # A를 만들지 않고 곱셈만 정의

A_op = LinearOperator((n, n), matvec=matvec)
x, info = cg(A_op, b)
```

여기서 **무행렬(matrix-free)** 이란 행렬을 메모리에 만들지 않고, 곱한 결과만 그때그때 계산해 넘겨주는 방식이다. 덕분에 메모리에 담을 수 없는 크기의 문제도 풀 수 있다. 딥러닝에서 **헤시안-벡터 곱**($Hv$)을 자동미분으로 계산해 2차 최적화를 하는 것이 같은 발상이다. 파라미터가 10억 개면 $H$ 는 원소가 $10^{18}$ 개라 절대 만들 수 없지만, $Hv$ 하나는 역전파를 두 번 하는 비용이면 얻어진다.

## 선택 가이드

| 상황 | 방법 |
|---|---|
| $n \lesssim 10^4$, 조밀 | 직접법 (LU/QR/촐레스키) |
| 희소, SPD | **PCG** |
| 희소, 비대칭 | GMRES / BiCGSTAB |
| 희소 최소제곱 | LSQR |
| 고유값 몇 개만 | 란초스 / 아놀디 (`eigsh`, `eigs`) |
| $A$ 를 만들 수 없음 | 무행렬 + 크릴로프 |

## 정리

- 희소행렬은 **행렬-벡터 곱이 $O(nnz)$**. 직접법은 채움 때문에 희소성을 파괴한다.
- 반복법은 $A$ 를 **곱하기만** 하므로 희소성을 보존한다.
- **CG** 는 SPD 전용이며 연립방정식을 볼록 최적화로 바꿔 푼다. 수렴률이 $\kappa\to\sqrt\kappa$ 로 개선.
- **성능은 전처리기가 결정한다** (야코비 → IC → AMG).
- 비대칭은 GMRES/BiCGSTAB, 최소제곱은 LSQR.
- 공통 뼈대는 **크릴로프 부분공간**이며, 고유값 계산(란초스·아놀디)도 같은 계열이다.
- 무행렬 방식으로 메모리에 담을 수 없는 문제도 다룰 수 있다 (딥러닝의 $Hv$).
- $n=10^6$ 에서 LU 는 불가능. 반복법은 곱셈만 해서 희소를 유지한다.
- CG 수렴은 $\sqrt{\kappa}$. 전처리가 반복법의 본체다.
