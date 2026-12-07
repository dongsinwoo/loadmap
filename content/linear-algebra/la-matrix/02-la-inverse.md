---
id: la-inverse
title: "역행렬과 가역성"
level: core
minutes: 36
tags: ["역행렬", "가역성", "블록행렬"]
prereq: [la-matmul]
summary: "역행렬은 '되돌리는 사상' — 언제 존재하고 왜 직접 구하면 안 되는가"
---

> 역행렬을 "$ad-bc$ 로 나누는 공식"으로만 알면 $3\times3$ 부터 막힌다. **역행렬은 사상을 되돌리는 함수**이고, 존재 조건은 "정보를 잃지 않았는가"라는 한 가지 질문으로 귀결된다.

## 정의와 존재 조건

정사각행렬 $A$ 에 대해 $AB = BA = I$ 인 $B$ 가 있으면 $A$ 를 **가역(invertible)**, $B = A^{-1}$ 을 **역행렬**이라 한다.

### 왜 정사각행렬만 역행렬을 갖는가

$A: \mathbb{R}^n \to \mathbb{R}^m$ 을 되돌리려면 **전단사(일대일 + 전사)** 여야 한다. 여기서 **일대일(단사)** 이란 서로 다른 입력이 절대 같은 출력으로 가지 않는다는 뜻이다. 두 입력이 한 점으로 합쳐지면 결과만 보고 어느 쪽이었는지 알 수 없으니 되돌릴 수 없다. **전사**란 출력 공간의 모든 점이 적어도 하나의 입력에서 도달 가능하다는 뜻이다. 아무도 가지 않는 점이 있으면 그 점에서는 되돌릴 원본이 없다.

- $m < n$ (넓적한 행렬): 차원을 줄이므로 반드시 정보가 사라진다 → 일대일 불가
- $m > n$ (길쭉한 행렬): 출력 공간을 다 채울 수 없다 → 전사 불가

따라서 $m = n$ 이 필수 조건이고, 거기에 **$\text{rank} = n$** 이 추가 조건이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lin1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="lin1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">넓적 m &lt; n</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#D6455D">차원을 줄임 → 일대일 불가</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">정사각 m = n</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">전단사 가능 (rank = n)</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">길쭉 m &gt; n</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#D6455D">출력 공간을 못 채움 → 전사 불가</text>
<text x="340" y="140" text-anchor="middle" font-size="11.5" fill="#22303C">되돌리려면 정보가 사라지지도, 구멍이 나지도 않아야 한다</text>
<text x="340" y="166" text-anchor="middle" font-size="11" fill="#166B3A">정사각 + rank = n  ⇔  영공간이 {0}</text>
<text x="340" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">두 입력이 한 점으로 합쳐지면 결과만 보고 원본을 알 수 없다</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">도달하지 못하는 점이 있으면 그 점에서는 되돌릴 원본이 없다</text>
</svg>
<figcaption>역행렬은 사상을 되돌리는 함수다. 넓적한 행렬은 차원을 줄여 일대일이 깨지고, 길쭉한 행렬은 출력을 다 채우지 못해 전사가 깨진다. 정사각이어도 rank 가 n 보다 작으면 뭉개는 방향이 있어 되돌릴 수 없다. 가역성 동치 조건 열 가지는 전부 "영공간이 {0}인가"라는 한 질문이다.</figcaption>
</figure>



### 가역성 동치 조건 (반드시 통째로 외울 것)

$A$ 가 $n\times n$ 일 때 다음은 모두 동치다.

1. $A$ 는 가역이다
2. $\text{rank}(A) = n$ (full rank)
3. $A$ 의 열들이 일차독립
4. $A$ 의 행들이 일차독립
5. $N(A) = \{\mathbf{0}\}$ — **영공간이 자명**
6. $C(A) = \mathbb{R}^n$
7. $\det(A) \ne 0$
8. 0이 고유값이 아니다
9. $A\mathbf{x} = \mathbf{b}$ 가 모든 $\mathbf{b}$ 에 대해 유일해를 가짐
10. RREF 가 $I$ 다

여기서 **full rank** 란 랭크가 가질 수 있는 최댓값에 도달했다는 뜻이고, $C(A)$ 는 열공간, $N(A)$ 는 영공간이다. **RREF(기약행 사다리꼴, Reduced Row Echelon Form)** 란 가우스 소거를 끝까지 밀어붙여 각 피벗이 1 이고 그 열의 나머지가 전부 0 이 된 표준 형태로, 행연산만으로 도달할 수 있는 가장 단순한 모습이다.

> 열 개가 아니라 **한 개**를 열 가지로 말한 것이다. 핵심은 ⑤ — "찌부러지는 방향이 없다".

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="250" y="16" width="180" height="48" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="37" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">가역 · 영공간 {0}</text><text x="340" y="52" text-anchor="middle" font-size="10" fill="#166B3A">한 사실</text>
<rect x="20" y="84" width="150" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="95" y="110" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">rank = n</text><rect x="180" y="84" width="150" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="255" y="110" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">열 독립</text><rect x="340" y="84" width="150" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="415" y="110" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">행 독립</text><rect x="500" y="84" width="150" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="575" y="110" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">det ≠ 0</text><rect x="20" y="150" width="150" height="44" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="95" y="176" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">고유값 ≠ 0</text><rect x="180" y="150" width="150" height="44" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="255" y="176" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">유일해</text><rect x="340" y="150" width="150" height="44" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="415" y="176" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">RREF = I</text><rect x="500" y="150" width="150" height="44" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="575" y="176" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">C(A)=ℝⁿ</text>
<text x="340" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">열 개가 아니라 한 개를 열 가지로 말한 것 — 핵심은 찌부러지는 방향이 없다</text>
</svg>
<figcaption>가역성 동치 조건. rank = n, 열·행 독립, 영공간 {0}, 열공간이 전체, det ≠ 0, 0이 고유값이 아님, 모든 b 에 유일해, RREF 가 I. 겉모습은 다르지만 모두 "정보를 잃지 않았다"는 뜻이다. 시험에서는 편한 조건을 골라 확인하고, 실무에서는 조건수까지 봐야 한다.</figcaption>
</figure>



## 구하는 방법

### 2×2 공식

$$A = \begin{bmatrix} a & b \\ c & d\end{bmatrix} \implies A^{-1} = \frac{1}{ad-bc}\begin{bmatrix} d & -b \\ -c & a\end{bmatrix}$$

대각은 교환, 비대각은 부호 반전, 행렬식으로 나눈다.

### 가우스-조던 소거 (실전 방법)

$[A \mid I]$ 를 만들어 왼쪽이 $I$ 가 될 때까지 행연산하면 오른쪽이 $A^{-1}$ 이 된다.

$$[A \mid I] \xrightarrow{\text{행연산}} [I \mid A^{-1}]$$

**원리**: 행연산의 누적을 행렬 $E$ 라 하면 $EA = I$ 이므로 $E = A^{-1}$ 이고, 같은 연산이 $I$ 에 적용되어 $EI = A^{-1}$ 이 나온다.

### 수반행렬 공식 (이론용)

$$A^{-1} = \frac{1}{\det A}\,\text{adj}(A), \qquad \text{adj}(A)_{ij} = C_{ji} \text{ (여인수의 전치)}$$

여기서 **여인수(cofactor)** $C_{ij}$ 란 $i$행 $j$열을 지운 나머지 행렬의 행렬식에 부호 $(-1)^{i+j}$ 를 붙인 값이고, 그것들을 모아 전치한 것이 **수반행렬(adjugate)** 이다. 성분 하나마다 한 단계 작은 행렬식을 계산해야 하므로

$n \ge 4$ 부터는 계산량이 폭발하므로 **실용성이 없다.** 이론 증명이나 기호적 조작에만 쓴다.

## 연산 법칙

$$(AB)^{-1} = B^{-1}A^{-1} \qquad \text{(순서가 뒤집힌다)}$$

**이유**: $(AB)(B^{-1}A^{-1}) = A(BB^{-1})A^{-1} = AA^{-1} = I$. 함수로 보면 자명하다 — "양말 신고 신발 신기"를 되돌리려면 "신발 벗고 양말 벗기" 순이다.

$$(A^T)^{-1} = (A^{-1})^T, \qquad (A^{-1})^{-1} = A, \qquad (cA)^{-1} = \tfrac{1}{c}A^{-1}$$

$$\det(A^{-1}) = \frac{1}{\det(A)}$$

> **주의**: $(A+B)^{-1} \ne A^{-1} + B^{-1}$. 덧셈에 대해서는 어떤 간단한 공식도 없다.

## 실무에서는 역행렬을 구하지 않는다

$\mathbf{x} = A^{-1}\mathbf{b}$ 는 수학적으로 맞지만 **수치적으로 나쁜 선택**이다.

| 문제 | 이유 |
|---|---|
| 비용 | $A^{-1}$ 계산이 LU 분해보다 약 3배 비싸다 |
| 정확도 | 곱셈 단계가 추가되어 반올림 오차가 더 쌓인다 |
| 메모리 | 희소(sparse)행렬의 역행렬은 대개 조밀(dense)해져 메모리가 폭발 |

여기서 **희소행렬**이란 성분의 대부분이 0 인 행렬로, 0 이 아닌 값만 저장하면 되므로 $n$ 이 백만이어도 다룰 수 있다. 문제는 역행렬을 취하면 그 0 들이 거의 다 채워져 **조밀행렬**이 된다는 점이다. 백만 $\times$ 백만 조밀행렬은 저장 자체가 불가능하다.

```python
# 나쁨
x = np.linalg.inv(A) @ b
# 좋음
x = np.linalg.solve(A, b)
```

> **원칙: 역행렬을 구하지 말고 연립방정식을 풀어라.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="300" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="170" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">x = A⁻¹ b</text><text x="170" y="83" text-anchor="middle" font-size="10" fill="#D6455D">inv 계산 후 곱셈</text>
<rect x="360" y="36" width="300" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">x = solve(A, b)</text><text x="510" y="83" text-anchor="middle" font-size="10" fill="#166B3A">LU 한 번으로 끝</text>
<g font-size="11"><text x="170" y="130" text-anchor="middle" fill="#D6455D">비용 ≈ 3배 · 오차 추가</text>
<text x="170" y="148" text-anchor="middle" fill="#D6455D">희소 → 조밀, 메모리 폭발</text>
<text x="510" y="130" text-anchor="middle" fill="#166B3A">같은 답 · 싸고 정확</text>
<text x="510" y="148" text-anchor="middle" fill="#166B3A">희소 구조를 유지</text></g>
<text x="340" y="176" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">원칙: 역행렬을 구하지 말고 연립방정식을 풀어라</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">역행렬이 필요한 때는 (AᵀA)⁻¹ 처럼 원소 자체가 의미일 때뿐</text>
</svg>
<figcaption>실무에서는 역행렬을 직접 구하지 않는다. inv 는 LU 보다 약 3배 비싸고 곱셈이 한 단계 늘어 반올림 오차가 쌓이며, 희소행렬의 역은 대개 조밀해져 메모리가 폭발한다. np.linalg.solve 가 같은 답을 싸고 정확하게 낸다. 원소 자체가 공분산처럼 의미를 가질 때만 역행렬을 남긴다.</figcaption>
</figure>



역행렬이 정말 필요한 경우는 계수의 공분산 행렬 $(A^TA)^{-1}$ 처럼 **원소 자체가 의미를 갖는** 때뿐이다.

## 조건수 — "거의 특이한" 행렬

$\det(A) \ne 0$ 이어도 0에 아주 가까우면 실질적으로 위험하다. 여기서 **특이(singular)** 란 행렬식이 정확히 0 이라 역행렬이 없는 상태를 말하고, "거의 특이하다"는 것은 수학적으로는 가역이지만 조금만 흔들려도 특이해지는 아슬아슬한 상태를 뜻한다. 이를 재는 척도가 **조건수(condition number)** 다.

$$\kappa(A) = \|A\|\,\|A^{-1}\| \ge 1$$

$\|A\|$ 는 $A$ 가 벡터를 최대 몇 배까지 늘일 수 있는지, $\|A^{-1}\|$ 은 되돌릴 때 최대 몇 배로 늘어나는지를 나타낸다. 둘의 곱이 크다는 것은 어떤 방향은 크게 늘이고 어떤 방향은 심하게 눌러 **방향에 따른 왜곡이 심하다**는 뜻이다.

- $\kappa$ 가 크면 **ill-conditioned(악조건)** — 입력의 작은 오차가 해에서 크게 증폭된다
- 대략 $\kappa \approx 10^k$ 이면 유효숫자 $k$ 자리를 잃는다고 본다
- `double` 의 유효숫자가 약 16자리이므로 $\kappa > 10^{16}$ 이면 해가 무의미하다

$$\frac{\|\delta \mathbf{x}\|}{\|\mathbf{x}\|} \le \kappa(A)\frac{\|\delta \mathbf{b}\|}{\|\mathbf{b}\|}$$

**$\det$ 는 조건수의 지표가 아니다.**

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lin4g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lin4r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="160" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">양조건 κ ≈ 1</text>
<text x="500" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">악조건 κ ≫ 1</text>
<ellipse cx="160" cy="110" rx="70" ry="70" fill="#E7F5EC" stroke="#1F8A4C"/>
<ellipse cx="500" cy="110" rx="110" ry="28" fill="#FDF1F3" stroke="#D6455D"/>
<text x="160" y="114" text-anchor="middle" font-size="11" fill="#166B3A">고르게 늘림</text>
<text x="500" y="114" text-anchor="middle" font-size="11" fill="#D6455D">한 축은 늘리고 한 축은 누름</text>
<text x="340" y="176" text-anchor="middle" font-size="11" fill="#22303C">κ(A) = ‖A‖ ‖A⁻¹‖  ·  κ ≈ 10ᵏ 이면 유효숫자 k 자리를 잃는다</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#D6455D">det 는 지표가 아니다 — 0.1 I₁₀₀ 의 det 는 10⁻¹⁰⁰ 이지만 κ = 1</text>
</svg>
<figcaption>조건수는 방향에 따른 왜곡이다. 모든 방향을 비슷하게 늘리면 κ ≈ 1 이고 입력 오차가 해에서 그대로다. 한 축은 크게 늘리고 한 축은 누르면 작은 흔들림이 크게 증폭된다. κ ≈ 10ᵏ 이면 유효숫자 k 자리를 잃고, double 에서 κ &gt; 10¹⁶ 이면 해가 무의미하다. 행렬식이 작다고 악조건은 아니다.</figcaption>
</figure>

$0.1 I_{100}$ 은 행렬식이 $10^{-100}$ 이지만 조건수는 1로 완벽하다. 10장(수치선형대수)에서 SVD 를 이용한 정확한 정의를 다룬다.

## 블록 행렬과 유용한 항등식

큰 행렬을 블록으로 나누면 구조가 보인다.

$$\begin{bmatrix} A & 0 \\ 0 & D\end{bmatrix}^{-1} = \begin{bmatrix} A^{-1} & 0 \\ 0 & D^{-1}\end{bmatrix}, \qquad \begin{bmatrix} A & B \\ 0 & D\end{bmatrix}^{-1} = \begin{bmatrix} A^{-1} & -A^{-1}BD^{-1} \\ 0 & D^{-1}\end{bmatrix}$$

### 셔먼-모리슨 공식 (랭크-1 갱신)

$$(A + \mathbf{u}\mathbf{v}^T)^{-1} = A^{-1} - \frac{A^{-1}\mathbf{u}\mathbf{v}^TA^{-1}}{1 + \mathbf{v}^TA^{-1}\mathbf{u}}$$

여기서 **랭크-1 갱신**이란 행렬 전체가 바뀌는 것이 아니라 $\mathbf{u}\mathbf{v}^T$ 라는 랭크 1짜리 변화만 더해지는 상황이다. 데이터가 한 건 더 들어오거나 측정이 한 번 갱신될 때 흔히 이런 모양이 된다. $A^{-1}$ 을 이미 알고 있다면 처음부터 다시 계산할 것 없이, 위 공식으로 **$O(n^3)$ 재계산 없이 $O(n^2)$ 만에 갱신**할 수 있다. 칼만 필터, 재귀 최소제곱(RLS), 준뉴턴법(BFGS)의 갱신식이 전부 이 형태다.

## 정리

- 역행렬은 **사상을 되돌리는 것**. 정사각 + full rank 가 필수이며, 핵심은 "영공간이 자명한가".
- 가역성 동치 조건 10가지는 한 사실의 다른 표현이다.
- 실전 계산은 가우스-조던($[A|I]\to[I|A^{-1}]$). 수반행렬 공식은 이론용.
- $(AB)^{-1} = B^{-1}A^{-1}$ — 순서 반전.
- **역행렬 대신 `solve` 를 쓴다.** 비용·정확도·희소성 모두 불리하다.
- $\det \ne 0$ 만으로는 부족하다 — **조건수** $\kappa$ 가 실제 위험도를 말해준다.
- 셔먼-모리슨은 랭크-1 갱신을 $O(n^2)$ 로 만들어 칼만 필터·BFGS 의 뼈대가 된다.
- 넓적하면 일대일 불가, 길쭉하면 전사 불가. 정사각이어도 영공간이 자명해야 되돌린다.
- $\kappa \approx 10^k$ 이면 유효숫자 $k$ 자리를 잃는다. $\det$ 가 작다고 악조건은 아니다.
