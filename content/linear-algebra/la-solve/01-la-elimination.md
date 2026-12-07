---
id: la-elimination
title: "가우스 소거 · 계수(rank) · 해의 구조"
level: core
minutes: 38
tags: ["가우스소거", "rank", "연립방정식"]
prereq: [la-matmul]
summary: "해가 0개·1개·무한개인 이유를 rank 하나로 설명한다"
---

> 연립방정식을 푸는 절차는 중학교에서 배웠다. 여기서 새로 얻을 것은 **"왜 해가 없거나 무한한가"를 계산 없이 판정하는 눈**이다. 그 열쇠가 계수(rank)다.

## 가우스 소거와 RREF

기본행연산 세 가지 — ① 두 행 교환 ② 한 행에 0 아닌 상수 곱 ③ 한 행의 상수배를 다른 행에 더하기 — 는 **해집합을 바꾸지 않는다**. 세 연산 모두 되돌릴 수 있어서(더한 것은 다시 빼면 되고, 곱한 것은 다시 나누면 된다) 정보가 사라지지 않기 때문이다.

이 연산으로 도달하는 표준형이 **기약행사다리꼴(RREF)** 이다. 왼쪽 아래가 계단 모양으로 비어 가고, 각 계단의 첫 숫자가 1 이며 그 열의 나머지가 전부 0 인 상태를 말한다. 여기까지 오면 답이 거의 읽히는 형태가 된다.

$$
[A|\mathbf{b}] = \left[\begin{array}{ccc|c} 1 & 2 & 1 & 3 \\ 2 & 4 & 3 & 8 \\ 1 & 2 & 2 & 5 \end{array}\right]
\longrightarrow
\left[\begin{array}{ccc|c} 1 & 2 & 0 & 1 \\ 0 & 0 & 1 & 2 \\ 0 & 0 & 0 & 0 \end{array}\right]
$$

- **피벗(pivot)**: 각 행에서 처음 나오는 1. 위 예에서 1열·3열.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">첨가행렬 → RREF. 피벗이 있는 열이 진짜 미지수</text>
<rect x="20" y="40" width="280" height="90" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/>
<text x="160" y="68" text-anchor="middle" font-size="13" fill="#22303C">1  2  1  |  3</text>
<text x="160" y="90" text-anchor="middle" font-size="13" fill="#22303C">2  4  3  |  8</text>
<text x="160" y="112" text-anchor="middle" font-size="13" fill="#22303C">1  2  2  |  5</text>
<text x="330" y="90" font-size="18" fill="#5E6B78">→</text>
<rect x="370" y="40" width="290" height="90" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="515" y="68" text-anchor="middle" font-size="13" fill="#166B3A">1  2  0  |  1</text>
<text x="515" y="90" text-anchor="middle" font-size="13" fill="#166B3A">0  0  1  |  2</text>
<text x="515" y="112" text-anchor="middle" font-size="13" fill="#5E6B78">0  0  0  |  0</text>
<text x="340" y="156" text-anchor="middle" font-size="11" fill="#3D4A8C">피벗: 1열·3열   자유변수: x₂ = t</text>
<text x="340" y="178" text-anchor="middle" font-size="11" fill="#22303C">x = (1, 0, 2) + t(−2, 1, 0)  — 해집합은 직선</text>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">기본행연산은 되돌릴 수 있어서 해집합을 바꾸지 않는다</text>
</svg>
<figcaption>가우스 소거는 해집합을 보존하는 되돌릴 수 있는 행연산이다. RREF 에서 피벗 열이 진짜 미지수, 피벗이 없는 열이 자유변수다. 자유변수가 하나면 해는 직선, 둘이면 평면으로 퍼진다. 예제는 x₂ = t 를 남겨 x = (1,0,2) + t(−2,1,0) 이 된다.</figcaption>
</figure>


- **자유변수(free variable)**: 피벗이 없는 열에 대응하는 변수. 위 예에서 $x_2$. 여기서 자유롭다는 것은 그 값을 아무렇게나 정해도 나머지 변수를 맞춰 주면 방정식이 성립한다는 뜻이며, 그래서 자유변수가 하나라도 있으면 해가 무한히 많아진다.

여기서 $[A|\mathbf{b}]$ 처럼 계수행렬 오른쪽에 상수항을 붙여 세로줄로 구분한 것을 **첨가행렬(augmented matrix)** 이라 한다. 소거할 때 방정식의 좌변과 우변에 같은 조작을 해야 하므로 아예 붙여서 함께 다루는 것이다.

## rank 의 정의와 세 얼굴

$$\text{rank}(A) = \text{피벗의 개수} = \dim(\text{열공간}) = \dim(\text{행공간})$$

여기서 **행공간**이란 행벡터들이 만드는 모든 선형결합의 집합이다. **행랭크 = 열랭크**라는 사실은 전혀 자명하지 않지만 항상 참이다. 직관적으로는 "이 행렬이 담고 있는 독립적인 정보의 개수"가 행으로 세든 열로 세든 같다는 뜻이다.

$A$ 가 $m \times n$ 일 때 $\text{rank}(A) \le \min(m, n)$ 이고, 등호가 성립하면 **full rank** 라 한다.

## 해의 개수 판정 — 이 표 하나면 끝

$A\mathbf{x} = \mathbf{b}$ ($A$ 는 $m \times n$)

| 조건 | 해 |
|---|---|
| $\text{rank}(A) < \text{rank}([A\|\mathbf{b}])$ | **해 없음** (불능) |
| $\text{rank}(A) = \text{rank}([A\|\mathbf{b}]) = n$ | **유일해** |
| $\text{rank}(A) = \text{rank}([A\|\mathbf{b}]) < n$ | **무한개** (자유변수 $n - \text{rank}$ 개) |

**첫 줄의 의미**: 소거 결과 $[0\ 0\ \cdots\ 0 \mid c]$ ($c \ne 0$) 인 행이 나왔다는 것 = "$0 = c$" 라는 모순. 기하적으로는 $\mathbf{b}$ 가 $A$ 의 열공간 **밖**에 있다는 뜻이다.

**셋째 줄의 의미**: 자유변수가 있으면 방향을 마음대로 고를 수 있으므로 해가 직선·평면 등으로 퍼진다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="80" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">rank A &lt; rank [A|b]</text><text x="120" y="92" text-anchor="middle" font-size="10" fill="#D6455D">0 = c 모순 · 해 없음</text>
<rect x="240" y="40" width="200" height="80" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">rank A = rank [A|b] = n</text><text x="340" y="92" text-anchor="middle" font-size="10" fill="#166B3A">유일해</text>
<rect x="460" y="40" width="200" height="80" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">같되 n 보다 작음</text><text x="560" y="92" text-anchor="middle" font-size="10" fill="#8A4B12">무한개 · 자유 n−r</text>
<text x="340" y="150" text-anchor="middle" font-size="11.5" fill="#22303C">rank(A) = 피벗 수 = dim(열공간) = dim(행공간)</text>
<text x="340" y="174" text-anchor="middle" font-size="10.5" fill="#D6455D">해 없음 = b 가 열공간 밖   ·   무한개 = 영공간이 자명하지 않음</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">이 표 하나면 해가 0개·1개·무한개인 이유가 계산 없이 보인다</text>
</svg>
<figcaption>해의 개수는 rank 하나로 판정한다. 첨가행렬의 rank 가 A 보다 크면 0 = c 모순이라 해가 없고, 둘이 같고 n 이면 유일, 같되 n 보다 작으면 자유변수 n−r 개로 무한이다. 기하로는 b 가 열공간 안인가, 영공간이 자명한가만 보면 된다.</figcaption>
</figure>



## 해의 구조 — 특수해 + 영공간

$A\mathbf{x} = \mathbf{b}$ 의 해집합은 언제나

$$\mathbf{x} = \underbrace{\mathbf{x}_p}_{\text{특수해 하나}} + \underbrace{\mathbf{x}_n}_{\text{영공간의 임의 원소}}$$

**증명**: $A\mathbf{x}_1 = \mathbf{b}$, $A\mathbf{x}_2 = \mathbf{b}$ 이면 $A(\mathbf{x}_1 - \mathbf{x}_2) = \mathbf{0}$. 즉 두 해의 차는 항상 영공간 원소다. □

**특수해(particular solution)** 란 조건을 만족하는 답 아무거나 하나이고, 거기에 영공간의 원소를 더해도 $A$ 를 곱하면 그 부분이 0 이 되어 사라지므로 여전히 해가 된다. 기하적으로 **해집합은 영공간을 $\mathbf{x}_p$ 만큼 평행이동한 것**이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lel3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="lel3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lel3b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker></defs>
<text x="340" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">해집합 = 특수해 + 영공간 (평행이동된 평평한 것)</text>
<line x1="80" y1="130" x2="280" y2="70" stroke="#C9D3F0" stroke-width="10"/>
<line x1="80" y1="130" x2="280" y2="70" stroke="#3D4A8C" stroke-width="2"/>
<circle cx="140" cy="112" r="5" fill="#1F8A4C"/>
<text x="148" y="104" font-size="11" fill="#166B3A">xp 특수해</text>
<line x1="140" y1="112" x2="220" y2="88" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#lel3g)"/>
<text x="226" y="84" font-size="10.5" fill="#3D4A8C">+ xn ∈ N(A)</text>
<g font-size="11" fill="#22303C">
<text x="360" y="80">A xp = b,  A xn = 0</text>
<text x="360" y="104">두 해의 차는 항상 영공간</text>
<text x="360" y="136" fill="#166B3A">b ≠ 0 이면 원점을 안 지남</text>
<text x="360" y="158" fill="#5E6B78">부분공간이 아니라 아핀 집합</text>
<text x="360" y="186" font-size="10.5" fill="#8A4B12">ODE 일반해 = 특수해 + 제차해</text>
</g>
</svg>
<figcaption>해의 구조는 특수해 하나와 영공간의 합이다. A(x1−x2)=0 이므로 두 해의 차는 항상 영공간에 있다. 기하적으로 해집합은 영공간을 xp 만큼 평행이동한 아핀 집합이다. b ≠ 0 이면 원점을 지나지 않아 부분공간이 아니다. 미분방정식의 일반해 = 특수해 + 제차해와 같은 선형성의 구조다.</figcaption>
</figure>

$\mathbf{b} \ne \mathbf{0}$ 이면 원점을 지나지 않으므로 해집합은 부분공간이 아니라 **아핀(affine) 집합** — 원점을 지날 필요가 없는, 평행이동된 평평한 집합 — 이다.

이 구조는 미분방정식의 "일반해 = 특수해 + **제차해**"와 정확히 같다. 여기서 제차(homogeneous)란 우변이 0 인 경우를 말하며, 미분방정식의 제차해가 곧 선형대수의 영공간에 해당한다. **선형성이 있는 곳에는 항상 이 구조가 있다.**

## 계산 예 — 무한개 해 쓰기

위 RREF 에서 $x_2 = t$ (자유변수)로 두면

$$x_1 = 1 - 2t, \quad x_2 = t, \quad x_3 = 2$$

$$\mathbf{x} = \begin{bmatrix} 1 \\ 0 \\ 2 \end{bmatrix} + t \begin{bmatrix} -2 \\ 1 \\ 0 \end{bmatrix}$$

앞이 특수해, 뒤가 영공간의 기저다. 해집합은 3차원 공간 속 **직선**이다.

## LU 분해 — 소거를 저장해두기

가우스 소거를 행렬곱으로 기록하면 $A = LU$ 를 얻는다. $L$ 은 하삼각(소거에 쓴 계수), $U$ 는 상삼각(소거 결과).

**왜 유용한가**: 같은 $A$ 에 대해 $\mathbf{b}$ 만 바뀌며 여러 번 풀어야 할 때, 소거를 매번 반복할 필요가 없다.

$$A\mathbf{x} = \mathbf{b} \iff LU\mathbf{x} = \mathbf{b} \iff \begin{cases} L\mathbf{y} = \mathbf{b} & \text{(전진대입)} \\ U\mathbf{x} = \mathbf{y} & \text{(후진대입)} \end{cases}$$

- 소거: $O(n^3)$ — **한 번만**
- 대입: $O(n^2)$ — $\mathbf{b}$ 마다

$\mathbf{b}$ 가 $k$개면 $O(n^3 + kn^2)$ vs 매번 소거하는 $O(kn^3)$. 실시간 제어처럼 같은 시스템을 반복해서 푸는 곳에서 결정적이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="300" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="170" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">매번 소거</text><text x="170" y="87" text-anchor="middle" font-size="10" fill="#22303C">같은 A, b 만 바뀜</text>
<rect x="360" y="40" width="300" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">LU 한 번 + 대입</text><text x="510" y="87" text-anchor="middle" font-size="10" fill="#166B3A">전진 O(n²) + 후진 O(n²)</text>
<text x="170" y="140" text-anchor="middle" font-size="12" fill="#5E6B78">b 가 k 개면 (2/3)k n³</text>
<text x="510" y="140" text-anchor="middle" font-size="12" fill="#166B3A">(2/3)n³ + 2k n²</text>
<text x="340" y="170" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">n=1000, k=100 → 약 300배</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#5E6B78">실시간 제어처럼 같은 시스템을 반복해 푸는 곳에서는 선택이 아니다</text>
</svg>
<figcaption>같은 A 에 b 만 바뀌면 소거를 저장해야 한다. LU 는 그 저장이고, 이후 각 b 는 전진·후진대입 O(n²) 로 끝난다. n=1000 에 b 가 100개면 매번 소거 대비 약 300배다. 다음 레슨에서 이 저장을 행렬로 쓰고, 왜 피벗팅이 필수인지를 다룬다.</figcaption>
</figure>



행 교환이 필요하면 $PA = LU$ (부분 피벗팅). 수치 안정성을 위해 실제 라이브러리는 거의 항상 피벗팅을 한다.

## 역행렬은 왜 쓰지 말라고 하는가

$\mathbf{x} = A^{-1}\mathbf{b}$ 는 수학적으로 맞지만 **수치적으로 나쁜 방법**이다.

- $A^{-1}$ 을 명시적으로 구하는 비용이 LU 보다 크다 ($\approx 3\times$)
- 오차가 더 크게 누적된다
- $A$ 가 희소(sparse)해도 $A^{-1}$ 은 보통 조밀(dense)해져 메모리가 폭발한다

> 실무 규칙: **역행렬을 구하지 말고 연립방정식을 풀어라.** NumPy 에서도 `inv(A) @ b` 대신 `solve(A, b)` 를 쓴다.

## 정리

- 기본행연산은 해집합을 보존한다 → RREF 로 표준화.
- $\text{rank}$ = 피벗 수 = 열공간 차원 = 행공간 차원.
- 해 판정: $\text{rank}(A)$ vs $\text{rank}([A|\mathbf{b}])$ vs $n$ 의 삼자 비교.
- 해 구조 = **특수해 + 영공간**. 선형성이 있는 모든 곳에 나타나는 패턴.
- $LU$ 분해는 같은 $A$ 를 반복해 풀 때 $O(n^3) \to O(n^2)$.
- 역행렬 명시적 계산은 피한다.
- 자유변수가 하나면 해는 직선: $\mathbf{x}=\mathbf{x}_p+t\mathbf{x}_n$. 원점을 안 지나면 아핀 집합이다.
- 해 없음 = $\mathbf{b}$ 가 열공간 밖, 무한개 = 영공간이 자명하지 않음.
