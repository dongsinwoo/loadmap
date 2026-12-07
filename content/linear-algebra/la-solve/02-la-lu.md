---
id: la-lu
title: "LU · PLU · 촐레스키 분해"
level: advanced
minutes: 36
tags: ["LU분해", "피벗팅", "촐레스키"]
prereq: [la-elimination, la-special-matrices]
summary: "소거 과정을 행렬로 저장해 재사용한다 — 그리고 왜 피벗팅이 필수인가"
---

> 가우스 소거는 한 번 쓰고 버리기엔 아까운 계산이다. 그 과정을 **행렬로 저장**해두면 같은 $A$ 에 대해 몇 번이든 재사용할 수 있다. 이 레슨은 그 저장 방식과, 실제 라이브러리가 반드시 피벗팅을 하는 이유를 다룬다.

## 소거를 행렬로 쓰기

"3행에서 1행의 2배를 뺀다"는 연산은 다음 행렬을 **왼쪽에서 곱하는 것**과 같다.

$$E = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ -2 & 0 & 1\end{bmatrix}$$

(앞 레슨의 "행 관점": 왼쪽 곱셈 = 행 조작)

소거 전체는 이런 행렬들의 곱이다.

$$E_k \cdots E_2 E_1 A = U$$

$$A = (E_k\cdots E_1)^{-1}U = \underbrace{E_1^{-1}E_2^{-1}\cdots E_k^{-1}}_{L}\,U$$

### 왜 $L$ 이 하삼각이고, 왜 계수를 그대로 적으면 되는가

각 $E_i$ 는 단위행렬에서 **대각 아래 한 곳만** 바꾼 하삼각행렬이다. 그 역행렬은 놀랍게도 **부호만 바꾸면 된다**.

$$E^{-1} = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ +2 & 0 & 1\end{bmatrix}$$

게다가 이런 행렬들을 곱하면 **성분이 그냥 제자리에 모인다**(서로 간섭하지 않는다). 그래서

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="llu1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="40" width="160" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="100" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">A</text><text x="100" y="80" text-anchor="middle" font-size="10" fill="#22303C">원본</text>
<path d="M180,68 H228" stroke="#5E6B78" marker-end="url(#llu1)"/>
<rect x="230" y="40" width="180" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="320" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">E₃…E₁ A = U</text><text x="320" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">왼쪽 곱 = 행 조작</text>
<path d="M410,68 H458" stroke="#5E6B78" marker-end="url(#llu1)"/>
<rect x="460" y="40" width="200" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">A = LU</text><text x="560" y="80" text-anchor="middle" font-size="10" fill="#166B3A">L 에 소거 계수</text>
<text x="340" y="128" text-anchor="middle" font-size="11" fill="#22303C">E⁻¹ 은 부호만 바꾸면 되고, 곱하면 성분이 제자리에 모인다</text>
<text x="340" y="152" text-anchor="middle" font-size="11" fill="#166B3A">Lᵢⱼ = i행에서 j행을 뺄 때 쓴 배수 — 적어두기만 하면 끝</text>
<text x="340" y="176" text-anchor="middle" font-size="10.5" fill="#5E6B78">구현은 A 를 덮어써 하삼각에 L, 상삼각에 U (추가 메모리 0)</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#3D4A8C">det A = Π uᵢᵢ 가 공짜. 여인수 전개 n! 은 n=20 에서 우주 나이</text>
</svg>
<figcaption>소거는 왼쪽 곱셈이다. Eₖ…E₁ A = U 를 뒤집으면 A = LU 이고, 각 E⁻¹ 은 부호만 바꾼 하삼각이라 L 의 성분이 소거 계수 그대로다. 그래서 계수를 그 자리에 적어두면 L 이 완성되고, 실제 라이브러리는 A 를 덮어써 추가 메모리 없이 저장한다. 행렬식은 U 의 대각 곱이다.</figcaption>
</figure>



$$L_{ij} = (\text{i행에서 j행을 뺄 때 쓴 배수})$$

**소거하면서 쓴 계수를 그 자리에 적어두기만 하면 $L$ 이 완성된다.** 실제 구현은 $A$ 를 덮어써서 하삼각부에 $L$, 상삼각부에 $U$ 를 저장한다(추가 메모리 0).

## LU 로 푸는 절차

$$A\mathbf{x} = \mathbf{b} \iff LU\mathbf{x}=\mathbf{b} \iff \begin{cases} L\mathbf{y}=\mathbf{b} & \text{전진대입 } O(n^2)\\ U\mathbf{x}=\mathbf{y} & \text{후진대입 } O(n^2)\end{cases}$$

| 상황 | 비용 |
|---|---|
| 분해 (1회) | $\tfrac{2}{3}n^3$ |
| $\mathbf{b}$ 하나 풀기 | $2n^2$ |
| $\mathbf{b}$ 가 $k$ 개 | $\tfrac{2}{3}n^3 + 2kn^2$ |
| 매번 소거했다면 | $\tfrac{2}{3}kn^3$ |

$n=1000$, $k=100$ 이면 약 **300배** 차이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="150" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="95" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">분해 1회</text><text x="95" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">(2/3) n³</text><rect x="180" y="40" width="150" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="255" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">b 하나</text><text x="255" y="87" text-anchor="middle" font-size="10" fill="#166B3A">2 n²</text><rect x="340" y="40" width="150" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="415" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">b 가 k 개</text><text x="415" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">n³ + k n²</text><rect x="500" y="40" width="150" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="575" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">매번 소거</text><text x="575" y="87" text-anchor="middle" font-size="10" fill="#D6455D">k n³</text>
<text x="340" y="140" text-anchor="middle" font-size="12" fill="#22303C">같은 A 를 반복해 푸는 비용은 대입이 지배한다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#166B3A">n=1000, k=100 이면 약 300배 — 실시간 제어에서 선택의 여지가 없다</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">det 와 삼각 풀이가 부산물로 따라온다</text>
</svg>
<figcaption>LU 의 경제성. 분해는 한 번 (2/3)n³, 이후 각 우변은 2n² 이다. k 번 풀 때 매번 소거하면 kn³ 이라 n=1000, k=100 에서 약 300배 차이다. 같은 시스템을 반복하는 제어·시뮬레이션에서는 분해를 저장하는 것 외에 선택이 없다.</figcaption>
</figure>

실시간 제어처럼 같은 시스템을 반복해 푸는 곳에서는 선택의 여지가 없다.

### 부수적으로 얻는 것

$$\det(A) = \det(L)\det(U) = 1 \cdot \prod u_{ii}$$

행렬식이 **대각 성분의 곱**으로 공짜로 나온다. 여기서 **여인수 전개**란 행렬식을 한 줄씩 뜯어 한 단계 작은 행렬식들의 합으로 계산하는 교과서적 방법인데, 크기가 하나 늘 때마다 계산량이 곱절로 늘어 $n!$ 규모가 된다. $n=20$ 만 되어도 우주의 나이보다 오래 걸리므로 비교 자체가 무의미하다.

## 피벗팅이 필요한 이유

### 문제 1 — 피벗이 0이면 아예 진행 불가

$$A = \begin{bmatrix} 0 & 1 \\ 1 & 0\end{bmatrix}$$

$A$ 는 가역인데도 첫 피벗이 0이라 소거가 멈춘다. 행을 바꾸면 즉시 해결된다.

### 문제 2 — 피벗이 0에 가까우면 오차가 폭발

$$\begin{bmatrix} 10^{-20} & 1 \\ 1 & 1\end{bmatrix}\begin{bmatrix}x_1\\x_2\end{bmatrix} = \begin{bmatrix}1\\2\end{bmatrix}$$

2행에서 1행의 $10^{20}$ 배를 빼면

$$(1 - 10^{20})x_2 = 2 - 10^{20}$$

**부동소수점(floating point)** 이란 컴퓨터가 실수를 유효숫자 몇 자리 + 지수 형태로 근사 저장하는 방식으로, `double` 은 유효숫자가 약 16자리다. 그래서 $10^{20}$ 에 1 을 더하거나 빼도 그 1 은 표현 범위 밖으로 밀려나 흔적도 없이 사라진다. 결국 $1 - 10^{20}$ 은 $-10^{20}$ 으로 반올림되고, $2 - 10^{20}$ 도 똑같이 $-10^{20}$ 이 된다. 결과는 $x_2 = 1$, 이어서 $x_1 = 0$. **정답은 $x_1 \approx 1$ 인데 완전히 틀린 답**이 나온다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">작은 피벗으로 나누면</text>
<text x="510" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">큰 피벗으로 행을 바꾸면</text>
<rect x="20" y="40" width="300" height="88" rx="8" fill="#FDF1F3" stroke="#D6455D"/>
<text x="170" y="70" text-anchor="middle" font-size="12" fill="#22303C">10⁻²⁰ 로 나누고 10²⁰ 배를 빼면</text>
<text x="170" y="96" text-anchor="middle" font-size="12" fill="#D6455D">1 이 유효숫자 밖으로 사라짐</text>
<text x="170" y="116" text-anchor="middle" font-size="11" fill="#D6455D">x₁ = 0  (정답은 ≈ 1)</text>
<rect x="360" y="40" width="300" height="88" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="510" y="70" text-anchor="middle" font-size="12" fill="#22303C">부분 피벗팅: 열에서 |최댓값|</text>
<text x="510" y="96" text-anchor="middle" font-size="12" fill="#166B3A">PA = LU ,  |ℓᵢⱼ| ≤ 1</text>
<text x="510" y="116" text-anchor="middle" font-size="11" fill="#166B3A">오차 증폭이 통제된다</text>
<text x="340" y="156" text-anchor="middle" font-size="11" fill="#22303C">행렬 자체는 well-conditioned — 알고리즘이 나빴다</text>
<text x="340" y="178" text-anchor="middle" font-size="10.5" fill="#5E6B78">피벗 0 이면 진행 불가, 피벗이 작으면 오차 폭발. 둘 다 행 교환으로 막는다</text>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#166B3A">LAPACK dgetrf · SciPy lu 는 전부 부분 피벗팅</text>
<text x="340" y="218" text-anchor="middle" font-size="10.5" fill="#8A4B12">문제의 난이도(κ)와 알고리즘의 안정성은 다른 축</text>
</svg>
<figcaption>피벗팅은 선택이 아니라 필수다. 가역인데 첫 피벗이 0이면 소거가 멈추고, 10⁻²⁰ 처럼 작은 피벗으로 나누면 double 의 16자리가 한 방에 날아 완전히 틀린 답이 나온다. 그 행렬의 조건수는 작을 수 있다 — 문제가 어려운 게 아니라 푸는 방법이 나쁜 것이다. 열에서 절댓값이 큰 성분을 올리는 부분 피벗팅 PA = LU 가 표준이다.</figcaption>
</figure>



행을 바꿔서 큰 피벗을 쓰면 이 문제가 사라진다. 주목할 점은 이 행렬 자체는 **well-conditioned(양조건)**, 즉 조건수가 작아 문제가 원래는 멀쩡했다는 것이다. 답이 민감한 게 아니라 **푸는 방법이 나빠서** 틀린 답이 나왔다. 이렇게 문제의 난이도(조건수)와 알고리즘의 안정성을 구분하는 것이 수치해석의 기본 관점이다.

### 부분 피벗팅(partial pivoting)

각 단계에서 해당 열의 **절댓값이 가장 큰 성분**을 피벗으로 올린다. 행 교환을 순열행렬 $P$ 로 기록하면

$$\boxed{PA = LU}$$

$L$ 의 모든 성분이 $|l_{ij}| \le 1$ 로 억제되어 오차 증폭이 통제된다. LAPACK 의 `dgetrf`, NumPy 의 `scipy.linalg.lu` 가 전부 이 방식이다.

> **완전 피벗팅**(행·열 모두 탐색)은 더 안전하지만 비용이 커서 거의 쓰지 않는다. 부분 피벗팅으로 실무에서는 충분하다.

## 촐레스키 분해 — 대칭 양정치의 특권

$A$ 가 **대칭 양정치**면

$$A = LL^T$$

- 비용이 LU 의 **절반** ($\tfrac{1}{3}n^3$) — 대칭성 덕에 절반만 계산

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="310" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="175" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">촐레스키 A = LLᵀ</text><text x="175" y="83" text-anchor="middle" font-size="10" fill="#166B3A">대칭 양정치의 특권</text>
<rect x="350" y="36" width="310" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="505" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">LU 대비</text><text x="505" y="83" text-anchor="middle" font-size="10" fill="#3D4A8C">비용 절반 · 피벗 불필요</text>
<text x="340" y="132" text-anchor="middle" font-size="11" fill="#22303C">분해가 성공하는지가 곧 양정치 판정 — 실무에서 이렇게 검사한다</text>
<text x="340" y="156" text-anchor="middle" font-size="10.5" fill="#5E6B78">정규방정식 · 칼만 공분산 · GP 커널 · 다변량 정규 샘플링 x = μ + Lz</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#D6455D">최소제곱에 AᵀA 를 쓰면 κ 가 제곱된다 — 정확하면 QR</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#5E6B78">일반 정사각은 PLU, 과결정은 QR, 랭크 부족은 SVD, 대규모 희소는 반복법</text>
</svg>
<figcaption>대칭 양정치면 촐레스키 A = LLᵀ 가 정답이다. LU 의 절반 비용이고 양정치성이 안정성을 보장해 피벗팅이 필요 없다. 분해 실패가 곧 양정치가 아니라는 판정이다. 다만 최소제곱에서 정규방정식 AᵀA 는 조건수를 제곱하므로, 정확도가 중요하면 QR 을 쓴다.</figcaption>
</figure>


- **피벗팅이 불필요** — 양정치성이 수치 안정성을 자동 보장
- 분해가 성공하는지 여부가 곧 **양정치 판정법**이다 (실무에서 실제로 이렇게 검사한다)

### 어디에 쓰이는가

- **정규방정식** $A^TA\hat{\mathbf{x}} = A^T\mathbf{b}$ — 식이 미지수보다 많아 정확한 해가 없을 때 오차를 최소로 만드는 답을 구하는 식이며, $A^TA$ 는 그람 행렬이므로 대칭 양반정치다
- **칼만 필터**의 공분산 갱신
- **가우스 과정(GP)** 회귀의 커널 행렬
- **다변량 정규분포 샘플링**: 서로 독립인 표준정규 잡음 $\mathbf{z}\sim N(0,I)$ 를 만든 뒤 $L$ 을 곱하면 원하는 상관 구조를 가진 $L\mathbf{z} \sim N(0, LL^T)$ 가 된다. 촐레스키 인자가 "상관을 입히는 변환" 역할을 하는 셈이다

$$\text{공분산 } \Sigma = LL^T \implies \mathbf{x} = \boldsymbol\mu + L\mathbf{z}$$

## 어떤 분해를 언제 쓰는가

| 상황 | 선택 |
|---|---|
| 일반 정사각, $\mathbf{b}$ 여러 개 | **PLU** |
| 대칭 양정치 | **촐레스키** (비용 절반) |
| 과결정 최소제곱 | **QR** (정규방정식보다 안정) |
| 랭크 부족·특이값 필요 | **SVD** |
| 대규모 희소 | 반복법 (CG, GMRES) |

여기서 **과결정(overdetermined)** 이란 식이 미지수보다 많아 모든 식을 동시에 만족시킬 수 없는 상태다. 측정을 100번 했는데 미지수는 3개인 상황이 그렇고, 이때는 정확한 해 대신 오차가 가장 작은 답을 찾는 **최소제곱**을 쓴다. **반복법**이란 정확한 해를 한 번에 구하지 않고 근사값을 조금씩 개선해 가는 방법으로, 행렬이 너무 커서 분해 자체가 불가능할 때 쓴다.

**최소제곱에 정규방정식 + 촐레스키를 쓰면 조건수가 제곱된다**($\kappa(A^TA) = \kappa(A)^2$). 조건수가 $10^8$ 이던 문제가 $10^{16}$ 이 되어 `double` 의 유효숫자를 전부 잃는다는 뜻이다. 정확도가 중요하면 QR 을 쓴다 — 5장에서 다룬다.

## 정리

- 소거 계수를 그대로 모아두면 $L$, 결과가 $U$. 추가 메모리 없이 $A$ 를 덮어써 저장한다.
- $\mathbf{b}$ 가 여러 개일 때 $O(kn^3) \to O(n^3 + kn^2)$.
- $\det A = \prod u_{ii}$ 가 공짜로 나온다.
- **피벗팅은 선택이 아니라 필수** — 피벗 0(진행 불가)과 작은 피벗(오차 폭발) 모두를 막는다. 표준은 $PA=LU$.
- 대칭 양정치면 **촐레스키** $A=LL^T$: 비용 절반, 피벗팅 불필요, 양정치 판정까지 겸한다.
- 작은 피벗으로 나누면 well-conditioned 문제도 틀린 답을 낸다. 난이도($\kappa$)와 알고리즘 안정성은 다른 축이다.
- $L$ 의 성분은 소거 배수 그대로. $A$ 를 덮어써 추가 메모리 없이 저장한다.
