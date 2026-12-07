---
id: la-eigen-intro
title: "고유값과 고유벡터 — 방향이 변하지 않는 축"
level: core
minutes: 38
tags: ["고유값", "고유벡터", "대각화"]
prereq: [la-four-subspaces]
summary: "행렬을 '늘리기만 하는 축'의 관점에서 다시 본다"
---

> 대부분의 벡터는 $A$ 를 거치면 방향이 바뀐다. 그런데 **방향은 그대로이고 길이만 변하는 특별한 방향**이 있다. 그 방향이 고유벡터, 배율이 고유값이다. 이 축을 좌표계로 삼으면 복잡한 행렬이 단순한 대각행렬이 된다.

## 정의

$$A\mathbf{v} = \lambda\mathbf{v}, \qquad \mathbf{v} \ne \mathbf{0}$$

$\mathbf{v}$ 를 **고유벡터**, $\lambda$ 를 **고유값**이라 한다. $\mathbf{v} \ne \mathbf{0}$ 조건이 없으면 아무 $\lambda$ 나 성립하므로 의미가 없다.

$\mathbf{v}$ 가 고유벡터면 $c\mathbf{v}$ 도 고유벡터다 — 고유벡터는 **방향**이지 특정 벡터가 아니다. 보통 $\|\mathbf{v}\|=1$ 로 정규화해 쓴다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="leg1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="leg1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="leg1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="160" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5E6B78">대부분의 벡터: 방향이 꺾임</text>
<text x="500" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">고유벡터: 방향 유지, 길이만</text>
<line x1="90" y1="120" x2="230" y2="120" stroke="#9AAAB8"/><line x1="160" y1="190" x2="160" y2="50" stroke="#9AAAB8"/>
<line x1="160" y1="120" x2="220" y2="80" stroke="#9AAAB8" stroke-width="1.8" marker-end="url(#leg1)"/>
<line x1="160" y1="120" x2="210" y2="50" stroke="#D6455D" stroke-width="2.2" marker-end="url(#leg1r)"/>
<text x="226" y="78" font-size="10.5" fill="#5E6B78">v</text>
<text x="214" y="44" font-size="10.5" fill="#D6455D">Av</text>
<line x1="430" y1="120" x2="570" y2="120" stroke="#9AAAB8"/><line x1="500" y1="190" x2="500" y2="50" stroke="#9AAAB8"/>
<line x1="500" y1="120" x2="560" y2="80" stroke="#9AAAB8" stroke-width="1.8" marker-end="url(#leg1)"/>
<line x1="500" y1="120" x2="580" y2="66" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#leg1g)"/>
<text x="568" y="78" font-size="10.5" fill="#5E6B78">v</text>
<text x="588" y="64" font-size="10.5" fill="#166B3A">λv</text>
<text x="340" y="200" text-anchor="middle" font-size="11" fill="#22303C">Av = λv , v ≠ 0. 고유벡터는 방향이지 특정 화살표가 아니다</text>
<text x="340" y="218" text-anchor="middle" font-size="10.5" fill="#5E6B78">이 축을 기저로 삼으면 사상이 대각행렬이 된다</text>
</svg>
<figcaption>대부분의 벡터는 A 를 거치면 방향이 꺾인다. 고유벡터만 방향이 남고 길이만 λ 배 된다. v ≠ 0 이 필요한 이유는 0 은 아무 λ 에나 성립해서다. 고유벡터는 방향이므로 상수배도 같은 고유벡터고, 보통 길이 1 로 정규화한다. 이 축들이 기저가 되면 복잡한 행렬이 축마다 늘이기만 하는 대각행렬이 된다.</figcaption>
</figure>



## 구하는 법

$$A\mathbf{v} = \lambda\mathbf{v} \iff (A - \lambda I)\mathbf{v} = \mathbf{0}$$

$\mathbf{v} \ne \mathbf{0}$ 인 해가 있으려면 $(A-\lambda I)$ 의 영공간이 자명하지 않아야 하고, 그것은 곧

$$\det(A - \lambda I) = 0$$

여기서 논리를 되짚으면, $(A-\lambda I)\mathbf{v}=\mathbf{0}$ 에 0 아닌 해가 있다는 것은 그 행렬이 뭉개는 방향을 갖는다는 뜻이고, 그런 행렬은 가역이 아니므로 행렬식이 0 이다. 이 방정식을 **특성방정식(characteristic equation)** 이라 하며 그 근이 고유값이다. 좌변은 $\lambda$ 에 대한 $n$차 다항식이 되고 이를 **특성다항식**이라 부른다. 각 $\lambda$ 에 대해 $N(A - \lambda I)$ 를 구하면, 그 고유값에 대응하는 방향들이 이루는 공간인 **고유공간(eigenspace)** 이 나온다.

### 예제

$$A = \begin{bmatrix} 4 & 1 \\ 2 & 3 \end{bmatrix}$$

$$\det(A - \lambda I) = (4-\lambda)(3-\lambda) - 2 = \lambda^2 - 7\lambda + 10 = (\lambda-5)(\lambda-2)$$

$\lambda_1 = 5$: $(A-5I)\mathbf{v} = \begin{bmatrix} -1 & 1 \\ 2 & -2\end{bmatrix}\mathbf{v} = \mathbf{0} \Rightarrow \mathbf{v}_1 = (1,1)$

$\lambda_2 = 2$: $(A-2I)\mathbf{v} = \begin{bmatrix} 2 & 1 \\ 2 & 1\end{bmatrix}\mathbf{v} = \mathbf{0} \Rightarrow \mathbf{v}_2 = (1,-2)$

### 검산에 쓰는 두 공식

$$\sum_i \lambda_i = \text{tr}(A), \qquad \prod_i \lambda_i = \det(A)$$

위 예: $5 + 2 = 7 = 4+3$ ✓, $5 \times 2 = 10 = 12-2$ ✓. **계산 실수를 즉시 잡아주므로 반드시 습관화한다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">Av = λv  ⇔  (A−λI)v = 0  ⇔  det(A−λI) = 0</text>
<rect x="40" y="44" width="240" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/>
<text x="160" y="74" text-anchor="middle" font-size="13" fill="#22303C">A = [ 4  1 ]</text>
<text x="160" y="96" text-anchor="middle" font-size="13" fill="#22303C">    [ 2  3 ]</text>
<rect x="360" y="44" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="500" y="74" text-anchor="middle" font-size="13" fill="#166B3A">λ² − 7λ + 10 = 0</text>
<text x="500" y="96" text-anchor="middle" font-size="13" fill="#166B3A">λ = 5,  2</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">검산: Σλ = tr(A) = 7 ,  Πλ = det(A) = 10</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">특성다항식의 근이 고유값, N(A−λI) 가 고유공간</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">합과 곱 검산은 계산 실수를 즉시 잡으니 습관화한다</text>
</svg>
<figcaption>고유값 계산은 영공간이 자명하지 않을 조건 det(A−λI)=0 으로 환원된다. 예제에서 특성다항식이 (λ−5)(λ−2) 이고, 합이 대각합 7, 곱이 행렬식 10 과 맞는지 검산한다. 각 λ 의 영공간이 그 방향으로 늘이기만 하는 고유공간이다.</figcaption>
</figure>



## 대각화

$A$ 가 $n$개의 일차독립 고유벡터를 가지면, 이들을 열로 세운 $P = [\mathbf{v}_1 \cdots \mathbf{v}_n]$ 에 대해

$$A = PDP^{-1}, \qquad D = \text{diag}(\lambda_1, \dots, \lambda_n)$$

### 의미 — 좌표계를 바꾸는 것

$A\mathbf{x} = PDP^{-1}\mathbf{x}$ 를 오른쪽부터 읽으면:

1. $P^{-1}\mathbf{x}$ — 고유벡터 기저의 좌표로 변환
2. $D(\cdot)$ — 각 축을 $\lambda_i$ 배로 늘리기 (**대각행렬이라 축끼리 섞이지 않는다**)
3. $P(\cdot)$ — 원래 좌표계로 복귀

> 복잡해 보이던 사상이, 적절한 축에서 보면 **단순한 늘이기**였다는 이야기다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="leg3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="50" width="140" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">A</text><text x="90" y="90" text-anchor="middle" font-size="10" fill="#22303C">복잡한 표준 좌표</text>
<path d="M160,78 H208" stroke="#5E6B78" marker-end="url(#leg3)"/>
<rect x="210" y="50" width="160" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="290" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">P 고유벡터 열</text><text x="290" y="90" text-anchor="middle" font-size="10" fill="#166B3A">새 기저</text>
<path d="M370,78 H418" stroke="#5E6B78" marker-end="url(#leg3)"/>
<rect x="420" y="50" width="240" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="540" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">D = P⁻¹AP</text><text x="540" y="90" text-anchor="middle" font-size="10" fill="#8A4B12">축마다 λᵢ 배</text>
<text x="340" y="140" text-anchor="middle" font-size="12" fill="#22303C">A = PDP⁻¹  ⇔  Aᵏ = PDᵏP⁻¹</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#166B3A">거듭제곱이 스칼라 거듭제곱이 된다. n개 독립 고유벡터가 필요</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#D6455D">부족하면 대각화 불가 — 조르당 또는 SVD 로 우회</text>
</svg>
<figcaption>대각화는 고유벡터를 기저로 삼는 좌표 교체다. n개의 일차독립 고유벡터가 있어야 P 가 가역이고, 그때 Aᵏ = PDᵏP⁻¹ 로 거듭제곱이 스칼라 거듭제곱이 된다. 고유벡터가 모자라면 대각화할 수 없고, 조르당 형식이나 SVD 로 우회한다. 다음 레슨이 이 거듭제곱을 점화식·미분방정식에 쓴다.</figcaption>
</figure>



### 대각화 가능 조건

- 고유값이 모두 서로 다르면 → 항상 대각화 가능 (서로 다른 고유값의 고유벡터는 자동으로 독립)
- 중복 고유값이 있으면 → **기하적 중복도**와 **대수적 중복도**가 같아야 가능하다. 여기서 대수적 중복도란 특성다항식에서 그 근이 몇 겹으로 나왔는가(중근 차수)이고, 기하적 중복도는 실제로 그 고유값에 딸린 독립적인 방향이 몇 개인가(고유공간의 차원)다. 방정식은 두 개라고 말하는데 실제 방향은 하나뿐인 상황이 생길 수 있고, 그러면 기저를 채울 벡터가 모자라 대각화가 실패한다

대각화 불가능한 대표 예:

$$A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}$$

$\lambda = 1$ (중복도 2)이지만 고유벡터는 $(1,0)$ 방향 하나뿐이다. 이런 행렬은 대각까지는 못 가고, 대각선 바로 위에 1 이 몇 개 남는 **조르당 표준형**까지만 정리된다. 그 1 이 곧 "부족한 방향" 때문에 축끼리 완전히 분리되지 않고 남은 얽힘이다. (실무에서는 대칭행렬을 다루는 경우가 많고, 대칭행렬은 8장에서 보듯 **항상** 대각화된다.)

## 왜 유용한가 — 거듭제곱

$$A^k = (PDP^{-1})^k = PD^kP^{-1}, \qquad D^k = \text{diag}(\lambda_1^k, \dots, \lambda_n^k)$$

중간의 $P^{-1}P$ 가 전부 상쇄된다. **행렬 거듭제곱이 스칼라 거듭제곱 $n$개로 환원**된다.

### 응용 1 — 점화식 (피보나치)

$$\begin{bmatrix} F_{n+1} \\ F_n \end{bmatrix} = \begin{bmatrix} 1 & 1 \\ 1 & 0\end{bmatrix}\begin{bmatrix} F_n \\ F_{n-1}\end{bmatrix}$$

고유값이 $\lambda = \frac{1 \pm \sqrt5}{2}$ (황금비)이므로 $F_n \approx \frac{\phi^n}{\sqrt5}$. **점화식의 닫힌 형태가 고유값에서 바로 나온다.**

### 응용 2 — 안정성 판정

이산 시스템 $\mathbf{x}_{k+1} = A\mathbf{x}_k$ 에서 $\mathbf{x}_k = A^k\mathbf{x}_0$ 이므로

- 모든 $|\lambda_i| < 1$ → 0으로 수렴 (**안정**)
- 어떤 $|\lambda_i| > 1$ → 발산 (**불안정**)
- $\max|\lambda_i| = 1$ → 경계 (추가 분석 필요)

이산 시스템은 곱셈이 반복되므로 배율이 1 보다 작아야 사그라든다. 반면 연속 시스템 $\dot{\mathbf{x}} = A\mathbf{x}$ 에서는 해가 $\mathbf{x}(t) = e^{At}\mathbf{x}_0$ 형태라 각 모드가 $e^{\lambda t}$ 로 움직이고, 이것이 0 으로 가려면 지수가 음수여야 하므로 판정 기준이 **실수부** $\text{Re}(\lambda_i) < 0$ 으로 바뀐다. 제어공학에서 말하는 **극점(pole)** 이 바로 이 고유값이며, 원하는 응답을 얻도록 극점을 옮기는 것이 **극점 배치**다.

### 응용 3 — 마르코프 연쇄

**마르코프 연쇄**란 다음 상태의 확률이 오직 현재 상태에만 달려 있는 확률 과정이고, **전이행렬** $P$ 는 각 상태에서 다른 상태로 옮겨 갈 확률을 모은 표다. 여기서 $\lambda=1$ 에 대응하는 고유벡터는 한 스텝 더 진행해도 변하지 않는 분포, 즉 **정상분포(stationary distribution)** 다. 나머지 성분들은 $|\lambda|^k$ 로 사그라들므로 두 번째로 큰 고유값 $|\lambda_2|$ 가 **수렴 속도**를 결정한다. 구글 PageRank 가 정확히 이 계산이다.

## 복소 고유값의 의미

실행렬이어도 고유값은 복소수일 수 있다. 회전행렬

$$R_\theta = \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta\end{bmatrix}$$

의 고유값은 $e^{\pm i\theta}$ 다. 실벡터 중에는 방향이 유지되는 것이 없으니(회전이니까 당연하다) 실고유벡터가 없고, 대신 복소평면에서 **크기 1, 각도 $\theta$** 라는 정보가 나온다.

일반적으로 복소 고유값 $\lambda = re^{i\theta}$ 는 **$r$배 확대 + $\theta$ 회전**을 뜻한다. 진동하는 시스템에서 자연스럽게 등장한다.

## 정리

- $A\mathbf{v} = \lambda\mathbf{v}$ — 방향이 유지되는 축과 그 배율.
- $\det(A-\lambda I)=0$ 으로 $\lambda$, $N(A-\lambda I)$ 로 고유공간.
- 검산: $\sum\lambda_i = \text{tr}(A)$, $\prod\lambda_i = \det(A)$.
- $A = PDP^{-1}$ — 고유벡터 좌표계에서 보면 단순한 늘이기.
- $A^k = PD^kP^{-1}$ → 점화식·안정성·마르코프 연쇄가 전부 여기서 풀린다.
- 복소 고유값 = 회전 성분. 대각화 불가능한 행렬도 존재한다(조르당 형).
- 고유벡터는 방향이다. 대부분의 벡터는 $A$ 를 거치면 꺾이고, 이 축만 길이만 변한다.
- $\sum\lambda=\mathrm{tr}$, $\prod\lambda=\det$ 검산을 습관화하면 특성다항식 실수를 즉시 잡는다.
