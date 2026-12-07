---
id: la-diagonalization-apps
title: "대각화의 응용 — 점화식 · 행렬지수 · 마르코프"
level: advanced
minutes: 38
tags: ["점화식", "행렬지수", "마르코프연쇄", "안정성"]
prereq: [la-eigen-intro]
summary: "고유값 하나로 수열·미분방정식·확률과정의 장기 거동이 결정된다"
---

> 대각화의 값어치는 $A^k$ 와 $e^{At}$ 를 다룰 수 있다는 데 있다. 이산 시스템(점화식·마르코프)과 연속 시스템(미분방정식)의 **장기 거동이 고유값 하나로 결정**된다는 것이 이 레슨의 핵심이다.

## 점화식 — 피보나치를 닫힌 식으로

$$F_{n+1}=F_n+F_{n-1}$$

를 벡터로 올린다.

$$\mathbf{v}_n = \begin{bmatrix}F_{n+1}\\F_n\end{bmatrix}, \qquad \mathbf{v}_n = A\mathbf{v}_{n-1}, \quad A=\begin{bmatrix}1&1\\1&0\end{bmatrix}$$

$$\mathbf{v}_n = A^n\mathbf{v}_0$$

특성방정식 $\lambda^2-\lambda-1=0$ 의 근은

$$\phi = \frac{1+\sqrt5}{2}\approx 1.618, \qquad \psi = \frac{1-\sqrt5}{2}\approx -0.618$$

$A=PDP^{-1}$ 로 대각화하면

$$F_n = \frac{\phi^n-\psi^n}{\sqrt5} \qquad \text{(비네 공식)}$$

$|\psi|<1$ 이라 $\psi^n \to 0$ 이므로 $F_n \approx \phi^n/\sqrt5$. **성장률이 가장 큰 고유값(황금비)** 로 결정된다.

> **일반 원리**: $\mathbf{v}_n = A^n\mathbf{v}_0 = \sum_i c_i\lambda_i^n\mathbf{u}_i$. $n$이 커지면 **절댓값이 가장 큰 고유값 항만 살아남는다**. 이를 **지배 고유값(dominant eigenvalue)** 이라 한다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">vₙ = Aⁿ v₀ = Σ cᵢ λᵢⁿ uᵢ  — n 이 커지면 지배 고유값만 남는다</text>
<line x1="60" y1="160" x2="620" y2="160" stroke="#9AAAB8"/>
<line x1="60" y1="40" x2="60" y2="160" stroke="#9AAAB8"/>
<path d="M80,150 Q 200,140 320,90 T 600,48" fill="none" stroke="#1F8A4C" stroke-width="2.2"/>
<path d="M80,150 Q 200,152 320,148 T 600,146" fill="none" stroke="#D6455D" stroke-width="1.6"/>
<text x="610" y="46" font-size="11" fill="#166B3A">|λ|_maxⁿ</text>
<text x="610" y="148" font-size="11" fill="#D6455D">|λ|_smallⁿ → 0</text>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">피보나치 성장률 = 황금비 φ. PageRank = 거듭제곱법</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">임의 벡터에 A 를 반복해 곱하고 정규화하면 지배 고유벡터가 남는다</text>
</svg>
<figcaption>Aⁿ 의 장기 거동은 절댓값이 가장 큰 고유값이 결정한다. 나머지 항은 (λ_small/λ_max)ⁿ 으로 사그라든다. 피보나치가 φⁿ/√5 로 자라는 이유고, 거듭제곱법이 고유값 전체를 구하지 않고 가장 중요한 방향 하나만 뽑는 원리다. PageRank 가 정확히 이 계산이다.</figcaption>
</figure>



이것이 **거듭제곱법(power method)** 의 원리다 — $A$ 를 임의 벡터에 반복해 곱하고 매번 길이를 1 로 되돌리기만 하면, 다른 성분은 상대적으로 사그라들어 지배 고유벡터만 남는다. 고유값을 다 구하지 않고도 가장 중요한 방향 하나를 얻을 수 있어 거대한 행렬에 특히 유용하며, PageRank 가 정확히 이 계산이다.

## 이산 시스템의 안정성

$$\mathbf{x}_{k+1}=A\mathbf{x}_k$$

| 조건 | 거동 |
|---|---|
| 모든 $\|\lambda_i\|<1$ | **점근 안정** — 0으로 수렴 |
| 어떤 $\|\lambda_i\|>1$ | **불안정** — 발산 |
| $\max\|\lambda_i\|=1$ | 경계 — 추가 분석 필요 |

여기서 **점근 안정(asymptotically stable)** 이란 시간이 충분히 지나면 상태가 0 으로 돌아온다는 뜻이다. $\rho(A)=\max|\lambda_i|$ 는 고유값들을 복소평면에 찍었을 때 그 전부를 담는 원의 반지름이라 **스펙트럼 반지름**이라 부르며, 수렴 여부와 **속도**를 모두 결정한다. $\rho$ 가 작을수록 빨리 수렴한다.

## 행렬지수 — 연속 시스템

$$\dot{\mathbf{x}} = A\mathbf{x} \implies \mathbf{x}(t)=e^{At}\mathbf{x}(0)$$

행렬지수는 스칼라와 같은 급수로 정의한다.

$$e^{At} = I + At + \frac{(At)^2}{2!}+\frac{(At)^3}{3!}+\cdots$$

대각화하면 급수가 접힌다.

$$e^{At}=Pe^{Dt}P^{-1}, \qquad e^{Dt}=\text{diag}(e^{\lambda_1t},\dots,e^{\lambda_nt})$$

### 연속 시스템의 안정성 — 기준이 다르다

$$\text{안정} \iff \text{Re}(\lambda_i)<0 \quad \forall i$$

**이산은 $|\lambda|<1$ (단위원 내부), 연속은 $\text{Re}(\lambda)<0$ (좌반평면).**

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<circle cx="200" cy="110" r="70" fill="#E7F5EC" stroke="#1F8A4C"/>
<circle cx="200" cy="110" r="3" fill="#22303C"/>
<text x="200" y="200" text-anchor="middle" font-size="11" fill="#166B3A">이산: 단위원 안 |λ|&lt;1 이면 0으로</text>
<circle cx="500" cy="110" r="70" fill="#E4E8F8" stroke="#3D4A8C"/>
<line x1="430" y1="110" x2="570" y2="110" stroke="#9AAAB8"/>
<line x1="500" y1="40" x2="500" y2="180" stroke="#9AAAB8"/>
<text x="508" y="52" font-size="11" fill="#3D4A8C">Re λ &lt; 0</text>
<text x="500" y="200" text-anchor="middle" font-size="11" fill="#3D4A8C">연속: 좌반평면이면 0으로</text>
<text x="340" y="218" text-anchor="middle" font-size="10.5" fill="#5E6B78">ρ(A)=max|λ| 가 수렴 여부와 속도를 모두 정한다. 경계는 추가 분석</text>
</svg>
<figcaption>이산 시스템 x_{k+1}=Ax_k 는 모든 |λ|&lt;1 이면 점근 안정, 하나라도 |λ|&gt;1 이면 발산한다. 연속 시스템 x'=Ax 는 고유값의 실수부가 전부 음수여야 안정이다. 스펙트럼 반지름 ρ 가 작을수록 빨리 수렴한다. 단위원·허수축 위의 고유값은 경계라 별도 분석이 필요하다.</figcaption>
</figure>

시험과 면접에서 가장 자주 혼동되는 지점이다.

두 기준의 관계는 $e^{\lambda t}$ 에서 나온다. $|e^{\lambda t}| = e^{\text{Re}(\lambda)t}$ 이므로 실수부가 음수여야 감쇠한다. 연속 신호를 주기 $T$ 마다 **샘플링**해 이산 시스템으로 바꾸면 한 스텝의 배율이 $z = e^{\lambda T}$ 가 되는데, $\text{Re}(\lambda)<0$ 이면 $|z|<1$ 이므로 좌반평면이 그대로 단위원 내부로 옮겨 간다. 제어공학에서 연속 시스템을 다루는 좌표평면을 **s-평면**, 이산 시스템의 것을 **z-평면**이라 부르며, 두 안정 영역이 이렇게 대응된다.

### 복소 고유값의 물리적 의미

$\lambda = \sigma \pm i\omega$ 이면

$$e^{\lambda t} = e^{\sigma t}(\cos\omega t \pm i\sin\omega t)$$

- $\sigma$: 감쇠(음수)/증폭(양수) 속도
- $\omega$: **진동 주파수**

$\sigma<0, \omega\ne0$ 이면 **감쇠 진동**이다. 스프링-댐퍼, RLC 회로, 로봇 관절 제어에서 그대로 나타난다.

### 주의 — $e^{A}e^{B} \ne e^{A+B}$

$AB=BA$ (교환 가능)일 때만 성립한다. 급수를 전개해 보면 $AB$ 와 $BA$ 를 맞바꿔야 정리되는 항이 나오는데, 그게 안 되면 식이 맞지 않기 때문이다. "먼저 회전하고 늘이기"와 "늘이고 회전하기"가 다르다는 것과 같은 이야기이며, 이 어긋남의 정도를 재는 $AB-BA$ 를 **교환자(commutator)** 라 한다. 양자역학의 불확정성 원리와 리 군 이론이 여기서 출발한다.

## 마르코프 연쇄

전이행렬 $P$ (각 열의 합이 1, 성분 $\ge 0$)에 대해

$$\mathbf{\pi}_{k+1}=P\mathbf{\pi}_k$$

### 항상 $\lambda=1$ 이 고유값이다

열의 합이 1이므로 $\mathbf{1}^TP = \mathbf{1}^T$, 즉 $P^T$ 가 고유값 1을 갖고, 고유값은 전치에서 보존되므로 $P$ 도 $\lambda=1$ 을 갖는다.

$\lambda=1$ 의 고유벡터(성분 합을 1로 정규화)가 **정상분포(stationary distribution)** 다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">x' = Ax</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">연속 동역학</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">x(t)=e^{At}x₀</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">e^{At}=P e^{Λt} P⁻¹</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">마르코프</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">λ=1 정상분포</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">e^{At} 의 성분 e^{λt} — 성장·진동·감쇠가 고유값에서 읽힌다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">확률행렬의 열합이 1 이면 λ=1 이 항상 있고, 그 고유벡터가 장기 분포</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">나머지는 |λ|&lt;1 이라 사그라든다 — 수렴 속도는 둘째 고유값</text>
</svg>
<figcaption>행렬지수 e^{At} = P e^{Λt} P⁻¹ 로 연속 시스템이 닫힌 식을 갖는다. 각 모드가 e^{λt} 로 자라거나 줄어든다. 마르코프 연쇄는 열합 1 때문에 λ=1 이 항상 있고, 그 고유벡터가 정상분포다. 나머지 |λ|&lt;1 성분이 사그라드는 속도가 혼합 시간이다.</figcaption>
</figure>



$$P\boldsymbol\pi = \boldsymbol\pi$$

### 수렴 속도는 두 번째 고유값이 결정한다

**페론-프로베니우스 정리**는 성분이 모두 0 이상인 행렬에서 가장 큰 고유값이 실수이고 그 고유벡터도 성분이 모두 0 이상임을 보장하는 정리로, 확률분포가 음수가 되지 않는다는 상식을 수학적으로 떠받친다. 여기서 **기약(irreducible)** 이란 어느 상태에서 어느 상태로든 언젠가 갈 수 있다는 뜻(그래프가 하나로 이어져 있다는 뜻)이고, **비주기적(aperiodic)** 이란 정해진 박자로만 되돌아오는 일이 없다는 뜻이다. 이 조건에서는 $\lambda_1=1$ 이 유일한 최대 고유값이고 나머지는 $|\lambda_i|<1$ 이다. 따라서

$$\|\boldsymbol\pi_k - \boldsymbol\pi\| = O(|\lambda_2|^k)$$

$1-|\lambda_2|$ 를 **스펙트럼 갭(spectral gap)** 이라 하는데, 최대 고유값과 그 다음 고유값 사이의 간격이라는 뜻이다. 이 간격이 클수록 초기 상태의 흔적이 빨리 지워져 금방 **섞인다(mixing)**. 무작위 표본을 얻기 위해 마르코프 연쇄를 돌리는 MCMC 샘플러에서, 몇 번 돌려야 믿을 만한 표본이 되는지가 정확히 이 값으로 결정된다.

### PageRank

웹 그래프의 전이행렬에 감쇠 인자 $d=0.85$ 를 섞은

$$G = dP + (1-d)\frac{1}{n}\mathbf{1}\mathbf{1}^T$$

의 정상분포가 페이지 순위다. 뒤 항은 "일정 확률로 링크를 따라가지 않고 아무 페이지로 점프한다"는 뜻으로, 이것이 없으면 밖으로 나가는 링크가 없는 페이지에 확률이 갇혀 버린다. 이 **감쇠 인자** $d$ 가 $|\lambda_2| \le d$ 를 보장해 수렴을 담보한다 — 이론이 곧 엔지니어링 결정이 된 사례다.

## 케일리-해밀턴 정리

모든 정사각행렬은 **자기 자신의 특성방정식을 만족**한다.

$$p(\lambda)=\det(A-\lambda I) \implies p(A)=0$$

**활용**: $A^n$ 이상의 거듭제곱을 낮은 차수로 환원할 수 있다. $2\times2$ 에서 $A^2 = \text{tr}(A)A - \det(A)I$ 이므로, $A^{100}$ 도 $\alpha A + \beta I$ 꼴로 쓸 수 있다. 대각화가 불가능한 행렬에도 적용된다는 점이 장점이다.

## 정리

- $A^k\mathbf{v} = \sum c_i\lambda_i^k\mathbf{u}_i$ → **지배 고유값이 장기 거동을 결정**. 거듭제곱법·PageRank 의 원리.
- 점화식은 벡터로 올려 $A^n$ 으로 풀면 닫힌 식이 나온다 (피보나치 → 황금비).
- 안정성 기준: **이산은 $|\lambda|<1$, 연속은 $\text{Re}(\lambda)<0$**. 혼동 주의.
- 복소 고유값 $\sigma\pm i\omega$ = 감쇠율 $\sigma$ + 진동 주파수 $\omega$.
- 마르코프 연쇄는 항상 $\lambda=1$ 을 갖고 그 고유벡터가 정상분포. **수렴 속도는 $|\lambda_2|$**.
- 케일리-해밀턴으로 고차 거듭제곱을 저차로 환원할 수 있다.
- $n$ 이 커지면 $|\lambda|_{\max}^n$ 만 남는다. 피보나치·거듭제곱법·PageRank 가 같은 원리다.
- 이산은 단위원 안, 연속은 좌반평면. 시험·면접에서 가장 자주 혼동되는 쌍이다.
