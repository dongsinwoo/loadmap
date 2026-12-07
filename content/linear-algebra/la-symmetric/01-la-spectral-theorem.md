---
id: la-spectral-theorem
title: "스펙트럼 정리 — 대칭행렬의 특권"
level: advanced
minutes: 36
tags: ["스펙트럼정리", "직교대각화", "대칭행렬"]
prereq: [la-eigen-intro, la-gram-schmidt-qr]
summary: "대칭행렬은 예외 없이 직교 대각화된다 — 그리고 그것이 전부를 바꾼다"
---

> 일반 행렬은 대각화가 안 될 수도 있고, 되더라도 고유벡터가 비스듬하다. 대칭행렬은 다르다. **언제나 대각화되고, 고유벡터가 서로 직교하며, 고유값이 실수다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">일반 행렬</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#22303C">대각화 실패 가능 · 축 비스듬</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">대칭 Aᵀ=A</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">항상 QΛQᵀ · 축 직교 · λ 실수</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">역행렬 = QΛ⁻¹Qᵀ</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">전치로 끝</text>
<text x="340" y="140" text-anchor="middle" font-size="11.5" fill="#22303C">공분산 · 헤시안 · 그람 행렬이 전부 대칭 — 이 정리를 매일 쓴다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">서로 다른 λ 의 고유벡터가 직교하는 증명은 ⟨Ax,y⟩=⟨x,Aᵀy⟩ 한 줄</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">중복 고유값에도 그람-슈미트로 정규직교 기저를 채운다. 예외 없음</text>
</svg>
<figcaption>스펙트럼 정리. 실대칭행렬은 예외 없이 직교 대각화된다. 고유값은 실수, 고유벡터는 직교, 역행렬은 전치다. 일반 행렬은 대각화가 안 될 수도 있고 축이 비스듬하다. 실무 행렬(공분산·헤시안·AᵀA)이 대부분 대칭이라 이 정리의 사용 빈도가 매우 높다.</figcaption>
</figure>

실무에서 만나는 행렬(공분산·헤시안·그람 행렬)이 대부분 대칭이므로 이 정리의 사용 빈도가 매우 높다.

## 정리

$A$ 가 실대칭행렬($A^T=A$)이면

$$A = Q\Lambda Q^T$$

- $Q$: **직교행렬** ($Q^{-1}=Q^T$), 열은 정규직교 고유벡터
- $\Lambda$: 실수 고유값의 대각행렬

$P^{-1}$ 이 $Q^T$ 로 바뀐 것이 핵심이다. 역행렬 계산이 전치로 끝난다.

## 왜 성립하는가

### ① 고유값이 실수다

일반 행렬은 실수로만 이루어져 있어도 고유값이 복소수로 나올 수 있으므로(회전행렬이 그랬다), 실수임을 따로 보여야 한다. 여기서 **켤레(conjugate)** 란 복소수의 허수부 부호를 뒤집는 것이고, **켤레전치** $\bar{\mathbf{v}}^T$ 는 켤레를 취한 뒤 전치한 것이다. 복소수에서는 $\bar{\mathbf{v}}^T\mathbf{v}$ 가 길이의 제곱이 되므로 내적 자리에 이것을 쓴다. $A\mathbf{v}=\lambda\mathbf{v}$ 에 이를 곱하면

$$\bar{\mathbf{v}}^TA\mathbf{v} = \lambda\bar{\mathbf{v}}^T\mathbf{v} = \lambda\|\mathbf{v}\|^2$$

좌변은 실수다. 왜냐하면 $\overline{(\bar{\mathbf{v}}^TA\mathbf{v})} = \mathbf{v}^T\bar{A}\bar{\mathbf{v}} = \mathbf{v}^TA\bar{\mathbf{v}} = (\bar{\mathbf{v}}^TA^T\mathbf{v})^T = \bar{\mathbf{v}}^TA\mathbf{v}$ 로 자기 켤레와 같기 때문이다($A$ 가 실대칭). $\|\mathbf{v}\|^2>0$ 이므로 $\lambda$ 는 실수. □

### ② 서로 다른 고유값의 고유벡터는 직교한다

$A\mathbf{u}=\lambda\mathbf{u}$, $A\mathbf{v}=\mu\mathbf{v}$, $\lambda\ne\mu$ 라 하자.

$$\lambda\langle\mathbf{u},\mathbf{v}\rangle = \langle A\mathbf{u},\mathbf{v}\rangle = \langle\mathbf{u},A^T\mathbf{v}\rangle = \langle\mathbf{u},A\mathbf{v}\rangle = \mu\langle\mathbf{u},\mathbf{v}\rangle$$

$(\lambda-\mu)\langle\mathbf{u},\mathbf{v}\rangle=0$ 이고 $\lambda\ne\mu$ 이므로 $\langle\mathbf{u},\mathbf{v}\rangle=0$. □

> 두 줄짜리 증명이지만, 여기서 쓴 도구는 3장에서 강조한 **$\langle A\mathbf{x},\mathbf{y}\rangle=\langle\mathbf{x},A^T\mathbf{y}\rangle$** 하나뿐이다. 전치의 본질이 내적이라는 말이 이런 뜻이다.

### ③ 중복 고유값이 있어도 대각화된다

일반 행렬에서는 방정식이 요구하는 중복도만큼 실제 방향이 나오지 않아 대각화가 실패할 수 있다. 대칭행렬에서는 이런 일이 **일어나지 않는다**. 여기서 **슈어 분해**란 모든 정사각행렬을 직교(유니터리) 변환으로 상삼각까지는 반드시 만들 수 있다는 정리인데, 원래 행렬이 대칭이면 그 삼각행렬도 대칭일 수밖에 없고 대칭인 삼각행렬은 곧 대각행렬이므로 증명이 끝난다. 같은 고유값의 고유공간 안에서 그람-슈미트를 돌리면 정규직교 기저를 얻을 수 있으므로, 전체적으로 $n$개의 정규직교 고유벡터가 확보된다.

## 스펙트럼 분해 — 랭크-1 의 합

$$A = Q\Lambda Q^T = \sum_{i=1}^n \lambda_i \mathbf{q}_i\mathbf{q}_i^T$$

각 $\mathbf{q}_i\mathbf{q}_i^T$ 는 $\mathbf{q}_i$ 방향으로의 **정사영 행렬**이다. 즉

> **대칭행렬 = 서로 직교하는 축들에 대한 정사영을 $\lambda_i$ 배 해서 더한 것.**

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="640" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">A = Σ λᵢ qᵢ qᵢᵀ</text><text x="340" y="80" text-anchor="middle" font-size="10" fill="#166B3A">직교 축 위 정사영을 λᵢ 배 해서 더한 것</text>
<text x="340" y="124" text-anchor="middle" font-size="11" fill="#22303C">Aᵏ = QΛᵏQᵀ ,  f(A) = Q f(Λ) Qᵀ  — 행렬 함수가 스칼라 함수가 된다</text>
<text x="340" y="148" text-anchor="middle" font-size="10.5" fill="#166B3A">제곱근 A^{1/2} 로 화이트닝 Σ^{-1/2}: 모든 방향 분산 1, 상관 제거</text>
<text x="340" y="172" text-anchor="middle" font-size="10.5" fill="#5E6B78">양정치는 모든 λ&gt;0. 실무 판정은 촐레스키 시도 — 성공하면 PD</text>
<text x="340" y="194" text-anchor="middle" font-size="10.5" fill="#8A4B12">xᵀAx = Σ λᵢ yᵢ²  고유값이 곧 그 축 방향의 부호</text>
</svg>
<figcaption>대칭행렬은 직교 정사영의 가중합이다. 이 분해가 거듭제곱·역행렬·제곱근·임의의 행렬 함수를 고유값에 스칼라를 적용하는 일로 바꾼다. 화이트닝이 Σ^{-1/2} 인 이유고, xᵀAx 의 부호가 고유값 부호와 같은 이유다. 양정치 판정의 실무 표준은 고유값 전부가 아니라 촐레스키 시도다.</figcaption>
</figure>



3장에서 본 "행렬곱 = 랭크-1의 합" 해석이 여기서 가장 아름다운 형태로 나타난다. 이 구조가 다음 장 SVD 로 곧장 이어진다.

### 즉시 따라나오는 것들

$$A^k = Q\Lambda^kQ^T, \qquad A^{-1}=Q\Lambda^{-1}Q^T, \qquad f(A) = Qf(\Lambda)Q^T$$

**행렬 함수**를 고유값에 스칼라 함수를 적용하는 것으로 정의할 수 있다. 특히

$$A^{1/2} = Q\Lambda^{1/2}Q^T \quad (\lambda_i \ge 0 \text{ 일 때})$$

즉 **행렬 제곱근**이 존재한다. 제곱하면 원래 행렬이 되는 행렬이라는 뜻이다. 이것으로 **화이트닝(whitening) 변환** $\Sigma^{-1/2}$ 을 계산하는데, 여기서 화이트닝이란 데이터에 이 행렬을 곱해 모든 방향의 분산을 1 로 맞추고 변수 간 상관을 없애는 전처리다. 어느 축으로 봐도 똑같이 퍼진 백색잡음 같은 모양이 된다고 해서 붙은 이름이다.

## 양정치성과 판정

대칭행렬 $A$ 에 대해

| 이름 | 조건 | 고유값 |
|---|---|---|
| 양정치 (PD) | $\mathbf{x}^TA\mathbf{x}>0,\ \forall\mathbf{x}\ne0$ | 모두 $>0$ |
| 양반정치 (PSD) | $\mathbf{x}^TA\mathbf{x}\ge0$ | 모두 $\ge0$ |
| 음정치 | $\mathbf{x}^TA\mathbf{x}<0$ | 모두 $<0$ |
| 부정부호 | 부호가 섞임 | 양수·음수 혼재 |

스펙트럼 분해로 보면 자명하다. $\mathbf{y}=Q^T\mathbf{x}$ 로 두면

$$\mathbf{x}^TA\mathbf{x} = \mathbf{y}^T\Lambda\mathbf{y} = \sum_i \lambda_i y_i^2$$

**고유값이 곧 각 축 방향의 부호**다.

### 실전 판정법

1. **고유값 전부 계산** — 확실하지만 비쌈
2. **실베스터 판정** — 선행 주소행렬식이 모두 양수 ⟺ PD
3. **촐레스키 시도** — 분해가 성공하면 PD. **가장 빠르고 실무에서 실제로 쓰는 방법**

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="150" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="95" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">PD</text><text x="95" y="87" text-anchor="middle" font-size="10" fill="#166B3A">모든 λ &gt; 0</text><text x="95" y="132" text-anchor="middle" font-size="10.5" fill="#5E6B78">극소 · 촐레스키</text><rect x="180" y="40" width="150" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="255" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">PSD</text><text x="255" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">λ ≥ 0</text><text x="255" y="132" text-anchor="middle" font-size="10.5" fill="#5E6B78">공분산</text><rect x="340" y="40" width="150" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="415" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">ND</text><text x="415" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">모든 λ &lt; 0</text><text x="415" y="132" text-anchor="middle" font-size="10.5" fill="#5E6B78">극대</text><rect x="500" y="40" width="150" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="575" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">부정</text><text x="575" y="87" text-anchor="middle" font-size="10" fill="#D6455D">부호 섞임</text><text x="575" y="132" text-anchor="middle" font-size="10.5" fill="#5E6B78">안장점</text>
<text x="340" y="160" text-anchor="middle" font-size="11" fill="#22303C">그릇의 모양이 고유값 부호로 결정된다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#5E6B78">실베스터: 선행 주소행렬식이 모두 양수 ⇔ PD. 고유값 전보다 싸다</text>
</svg>
<figcaption>양정치성 사전. PD 는 어느 방향으로도 위로 열린 그릇(극소), PSD 는 평평한 방향이 있는 공분산, 부정부호는 안장이다. 스펙트럼 분해로 보면 xᵀAx = Σ λ y² 라 자명하다. 실베스터 판정과 촐레스키 시도가 고유값 전부보다 싸다.</figcaption>
</figure>



### 왜 중요한가

- **최적화**: 헤시안이 PD ⟹ 극소점, ND ⟹ 극대점, 부정부호 ⟹ **안장점**(어떤 방향으로는 올라가고 다른 방향으로는 내려가는, 말안장처럼 생긴 지점)
- **통계**: 공분산 행렬은 항상 PSD 다. $\mathbf{x}^T\Sigma\mathbf{x}$ 는 데이터를 $\mathbf{x}$ 방향으로 사영했을 때의 분산과 같은데, 분산은 음수가 될 수 없기 때문이다
- **커널 방법**: 여기서 **커널**이란 두 데이터의 유사도를 재는 함수로, 사실은 고차원 공간에서의 내적을 대신 계산하는 장치다. **머서 정리**는 그 유사도 행렬이 PSD 여야만 그런 내적으로 해석될 수 있음을 말한다
- **제어**: **리아푸노프 함수** $V(\mathbf{x})=\mathbf{x}^TP\mathbf{x}$ 는 시스템의 에너지에 해당하는 양으로, 이 값이 계속 줄어들면 시스템이 안정하다고 판정한다. 에너지 노릇을 하려면 평형점 말고는 항상 양수여야 하므로 $P$ 가 PD 여야 한다

## 레일리 몫 — 고유값의 변분적 정의

**레일리 몫(Rayleigh quotient)** 이란 이차형식을 길이의 제곱으로 나눈 값으로, "이 방향으로 $A$ 가 몇 배 늘이는가"를 재는 척도다. 길이로 나누었으므로 벡터를 몇 배 하든 값이 변하지 않고 오직 **방향**에만 의존한다.

$$R(\mathbf{x}) = \frac{\mathbf{x}^TA\mathbf{x}}{\mathbf{x}^T\mathbf{x}}$$

$$\lambda_{\min} \le R(\mathbf{x}) \le \lambda_{\max}$$

$$\lambda_{\max} = \max_{\mathbf{x}\ne0}R(\mathbf{x}), \qquad \lambda_{\min}=\min_{\mathbf{x}\ne0}R(\mathbf{x})$$

최댓값·최솟값은 각각 대응하는 고유벡터에서 달성된다.

**증명**: $\mathbf{y}=Q^T\mathbf{x}$ 로 두면 $R = \dfrac{\sum\lambda_iy_i^2}{\sum y_i^2}$ 로 고유값들의 **가중평균**이다. 가중평균은 최소와 최대 사이에 있다. □

> **고유값 문제가 최적화 문제로 바뀐다.** 이 관점이 PCA("분산을 최대화하는 방향을 찾아라" → 최대 고유벡터), 스펙트럼 클러스터링, 진동 해석의 공통 언어다.

일반화하면 **쿠랑-피셔 최소최대 정리**가 되어, 첫째·마지막뿐 아니라 $k$번째 고유값도 "$k$차원 부분공간 위에서의 최댓값을 다시 최소화한 값"처럼 최적화 문제로 특징지을 수 있다. 여기서 **변분적(variational)** 이란 이렇게 어떤 양을 "무언가를 최대·최소로 만드는 것"으로 정의하는 방식을 말한다.

## 정리

- **$A=Q\Lambda Q^T$** — 대칭행렬은 예외 없이 직교 대각화된다.
- 실고유값·직교고유벡터의 증명은 $\langle A\mathbf{x},\mathbf{y}\rangle=\langle\mathbf{x},A^T\mathbf{y}\rangle$ 한 줄에서 나온다.
- 스펙트럼 분해 $A=\sum\lambda_i\mathbf{q}_i\mathbf{q}_i^T$ = **직교 축들에 대한 정사영의 가중합**.
- $f(A)=Qf(\Lambda)Q^T$ 로 행렬 제곱근·역행렬·지수를 통일적으로 정의한다.
- 양정치성 = 모든 고유값 > 0. 실전 판정은 **촐레스키 시도**.
- 레일리 몫은 **고유값을 최적화 문제로** 바꾼다 — PCA 와 스펙트럼 클러스터링의 언어.
- 대칭행렬 = 직교 정사영의 $\lambda$ 가중합. $f(A)=Qf(\Lambda)Q^T$.
- 화이트닝 $\Sigma^{-1/2}$ 는 제곱근이 있어서 가능하다.
