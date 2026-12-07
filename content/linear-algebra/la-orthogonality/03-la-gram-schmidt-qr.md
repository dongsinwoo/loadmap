---
id: la-gram-schmidt-qr
title: "그람-슈미트와 QR 분해"
level: advanced
minutes: 36
tags: ["그람-슈미트", "QR분해", "하우스홀더"]
prereq: [la-projection]
summary: "아무 기저나 정규직교기저로 바꾸는 절차, 그리고 그 산물인 QR"
---

> 정규직교기저가 좋다는 건 알았다. 그러면 **주어진 기저를 정규직교기저로 바꾸는 방법**이 필요하다. 그것이 그람-슈미트이고, 그 과정을 행렬로 기록한 것이 QR 분해다.

## 그람-슈미트 직교화

일차독립인 $\mathbf{a}_1,\dots,\mathbf{a}_n$ 에서 정규직교 $\mathbf{q}_1,\dots,\mathbf{q}_n$ 을 만든다.

**아이디어**: 새 벡터에서 **이미 만든 방향들의 성분을 빼면** 남는 것은 그들과 직교한다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lqr1b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="lqr1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lqr1a" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<line x1="80" y1="130" x2="240" y2="130" stroke="#9AAAB8"/><line x1="160" y1="210" x2="160" y2="50" stroke="#9AAAB8"/>
<line x1="160" y1="130" x2="250" y2="90" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#lqr1b)"/>
<line x1="160" y1="130" x2="230" y2="50" stroke="#B7791F" stroke-width="2.2" marker-end="url(#lqr1a)"/>
<line x1="230" y1="50" x2="210" y2="100" stroke="#9AAAB8" stroke-dasharray="4 3"/>
<line x1="160" y1="130" x2="140" y2="70" stroke="#1F8A4C" stroke-width="2.4" marker-end="url(#lqr1g)"/>
<text x="256" y="88" font-size="11" fill="#3D4A8C">q₁</text>
<text x="236" y="44" font-size="11" fill="#8A4B12">a₂</text>
<text x="118" y="66" font-size="11" fill="#166B3A">v₂</text>
<g font-size="11" fill="#22303C">
<text x="360" y="70">v₂ = a₂ − ⟨a₂, q₁⟩ q₁</text>
<text x="360" y="96" fill="#166B3A">이미 만든 방향을 빼면 직교</text>
<text x="360" y="122">q₂ = v₂ / ‖v₂‖  정규화</text>
<text x="360" y="154" font-size="10.5" fill="#5E6B78">span{a₁..ak} = span{q₁..qk}</text>
<text x="360" y="176" font-size="10.5" fill="#5E6B78">공간은 그대로, 좌표계만 직교화</text>
</g>
</svg>
<figcaption>그람-슈미트는 새 벡터에서 이미 만든 방향의 정사영을 빼 직교 성분을 남긴다. 마지막에 길이로 나눠 정규화한다. 각 단계에서 span 이 보존되므로 공간은 그대로고 축만 직교가 된다. 이 성질 때문에 QR 의 R 이 상삼각이다 — ak 를 만드는 데 q_{k+1} 이후는 필요 없다.</figcaption>
</figure>



$$\mathbf{v}_1 = \mathbf{a}_1, \qquad \mathbf{q}_1 = \frac{\mathbf{v}_1}{\|\mathbf{v}_1\|}$$

$$\mathbf{v}_2 = \mathbf{a}_2 - \langle\mathbf{a}_2,\mathbf{q}_1\rangle\mathbf{q}_1, \qquad \mathbf{q}_2 = \frac{\mathbf{v}_2}{\|\mathbf{v}_2\|}$$

$$\mathbf{v}_k = \mathbf{a}_k - \sum_{i<k}\langle\mathbf{a}_k,\mathbf{q}_i\rangle\mathbf{q}_i, \qquad \mathbf{q}_k = \frac{\mathbf{v}_k}{\|\mathbf{v}_k\|}$$

빼는 항이 정확히 **앞서 만든 공간 위로의 정사영**이다. 즉 $\mathbf{v}_k = (I - P_{k-1})\mathbf{a}_k$ 이고, 이는 "이미 설명된 부분을 덜어 내고 새로 추가되는 정보만 남긴다"는 뜻이다. 마지막에 길이로 나누는 것을 **정규화(normalize)** 라 하며, 방향은 그대로 두고 길이만 1 로 맞추는 조작이다.

### 중요한 성질 — span 이 보존된다

$$\text{span}\{\mathbf{a}_1,\dots,\mathbf{a}_k\} = \text{span}\{\mathbf{q}_1,\dots,\mathbf{q}_k\} \quad \text{for all } k$$

각 단계에서 만드는 공간이 같으므로, 좌표계만 바뀌고 공간은 그대로다. 이 성질이 QR 을 삼각행렬로 만든다.

### 예제

$\mathbf{a}_1=(1,1,0)$, $\mathbf{a}_2=(1,0,1)$.

$$\mathbf{q}_1 = \tfrac{1}{\sqrt2}(1,1,0)$$

$$\langle\mathbf{a}_2,\mathbf{q}_1\rangle = \tfrac{1}{\sqrt2}, \quad \mathbf{v}_2 = (1,0,1)-\tfrac{1}{\sqrt2}\cdot\tfrac{1}{\sqrt2}(1,1,0) = (\tfrac12,-\tfrac12,1)$$

$$\|\mathbf{v}_2\| = \sqrt{\tfrac14+\tfrac14+1}=\tfrac{\sqrt6}{2}, \quad \mathbf{q}_2 = \tfrac{1}{\sqrt6}(1,-1,2)$$

검산: $\mathbf{q}_1\cdot\mathbf{q}_2 = \tfrac{1}{\sqrt{12}}(1-1+0)=0$ ✓

## QR 분해

그람-슈미트를 되짚으면 각 $\mathbf{a}_k$ 는 $\mathbf{q}_1,\dots,\mathbf{q}_k$ 의 결합이다(뒤의 $\mathbf{q}$ 는 안 쓴다). 이를 행렬로 쓰면

$$\boxed{A = QR}$$

- $Q$: 열이 정규직교 ($m\times n$, $Q^TQ=I$)
- $R$: **상삼각** ($n\times n$), $R_{ik} = \langle\mathbf{a}_k,\mathbf{q}_i\rangle$, 대각은 $\|\mathbf{v}_k\|>0$

**$R$ 이 상삼각인 이유**가 곧 위의 span 보존 성질이다 — $\mathbf{a}_k$ 를 만드는 데 $\mathbf{q}_{k+1}$ 이후는 필요 없기 때문에 대각 아래가 0이다.

### QR 로 최소제곱 풀기

$$A\mathbf{x}=\mathbf{b} \implies QR\mathbf{x}=\mathbf{b} \implies R\mathbf{x} = Q^T\mathbf{b}$$

$R$ 이 상삼각이므로 **후진대입만 하면 끝**이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lqr2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="50" width="140" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">A</text><text x="90" y="90" text-anchor="middle" font-size="10" fill="#22303C">임의 독립 열</text>
<path d="M160,78 H208" stroke="#5E6B78" marker-end="url(#lqr2)"/>
<rect x="210" y="50" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="285" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">Q</text><text x="285" y="90" text-anchor="middle" font-size="10" fill="#166B3A">정규직교 열</text>
<path d="M360,78 H408" stroke="#5E6B78" marker-end="url(#lqr2)"/>
<rect x="410" y="50" width="250" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="535" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">R 상삼각</text><text x="535" y="90" text-anchor="middle" font-size="10" fill="#8A4B12">Rik = ⟨ak, qi⟩</text>
<text x="340" y="140" text-anchor="middle" font-size="12" fill="#22303C">A = QR  →  Rx = Qᵀb  후진대입만</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#166B3A">최소제곱이 삼각 풀이 하나로 끝난다. κ 는 제곱되지 않는다</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">고전 그람-슈미트는 수치로 직교가 무너진다 → 하우스홀더가 실무</text>
</svg>
<figcaption>QR 은 그람-슈미트를 행렬로 기록한 것이다. Q 의 열은 정규직교, R 은 상삼각. 최소제곱 Ax≈b 는 Rx = Qᵀb 로 줄어 후진대입만 하면 되고 조건수가 제곱되지 않는다. 고전 그람-슈미트는 반올림에 직교성이 무너지므로 라이브러리는 하우스홀더 반사를 쓴다.</figcaption>
</figure>



정규방정식과 비교해보자.

$$A^TA = (QR)^T(QR) = R^TQ^TQR = R^TR$$

즉 정규방정식은 $R^TR\mathbf{x}=R^TQ^T\mathbf{b}$ 이고, $R^T$ 를 소거하면 $R\mathbf{x}=Q^T\mathbf{b}$ 다. **결과는 같지만 $A^TA$ 를 만들지 않으므로 조건수가 제곱되지 않는다.**

$$\kappa(R) = \kappa(A) \quad \text{vs} \quad \kappa(A^TA) = \kappa(A)^2$$

이것이 QR 이 최소제곱의 표준인 이유다.

## 고전 그람-슈미트는 수치적으로 불안정하다

이론상 완벽하지만, 부동소수점에서 앞서 만든 $\mathbf{q}_i$ 의 반올림 오차가 누적되어 **직교성이 무너진다**. 특히 벡터들이 거의 평행할 때 심각한데, 거의 같은 두 벡터를 빼면 남는 값이 아주 작아지고 그 작은 값 안에서 반올림 오차가 차지하는 비중이 커지기 때문이다. 이렇게 비슷한 수끼리 빼면서 유효숫자를 잃는 현상을 **상쇄 오차(catastrophic cancellation)** 라 한다.

### 수정 그람-슈미트 (MGS)

같은 수식이지만 **빼는 순서를 바꾼다** — 한꺼번에 빼지 말고 하나씩 빼면서 매번 갱신한다.

```text
고전(CGS):  v = a_k - Σ⟨a_k, q_i⟩q_i        (원본 a_k 로 모든 계수 계산)
수정(MGS):  v = a_k
            for i < k:  v ← v - ⟨v, q_i⟩q_i   (갱신된 v 로 매번 계산)
```

수학적으로 동일하지만 MGS 는 이미 제거된 성분의 오차가 다음 계산에 반영되어 훨씬 안정적이다.

### 실무 표준은 하우스홀더 반사

LAPACK 이 실제로 쓰는 방법은 그람-슈미트가 아니라 **하우스홀더 변환**이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="300" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="170" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">그람-슈미트</text><text x="170" y="87" text-anchor="middle" font-size="10" fill="#D6455D">빼기 누적 → 직교 손실</text>
<rect x="360" y="40" width="300" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">하우스홀더</text><text x="510" y="87" text-anchor="middle" font-size="10" fill="#166B3A">한 열씩 반사로 0 만들기</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">반사는 직교행렬이라 κ = 1 — 오차를 키우지 않는다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">기븐스 회전은 희소 패턴을 살릴 때. 완전 피벗 QR 은 거의 안 쓴다</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">고유값 계산의 QR 알고리즘도 같은 분해의 반복이다</text>
</svg>
<figcaption>실무 QR 은 하우스홀더 반사다. 한 열의 대각 아래를 한 번에 0 으로 만드는 반사는 직교행렬이라 조건수가 1 이고, 그람-슈미트처럼 빼기를 누적하지 않아 직교성이 유지된다. 기븐스는 희소 구조를 남길 때 쓰고, 고유값 계산의 QR 알고리즘이 이 분해를 반복한다.</figcaption>
</figure>



$$H = I - 2\frac{\mathbf{v}\mathbf{v}^T}{\mathbf{v}^T\mathbf{v}}$$

$H$ 는 **초평면**($n$차원 공간에서 한 차원 낮은 평평한 면)에 대한 **반사**, 즉 거울에 비추는 변환이다. 직교행렬이고 대칭이며, 두 번 비추면 제자리로 돌아오므로 $H^2=I$ 다. 거울의 각도를 잘 고르면 벡터 하나를 통째로 첫 축 방향 $\|\mathbf{x}\|\mathbf{e}_1$ 로 보내 나머지 성분을 한 번에 0 으로 만들 수 있고, 열마다 한 번씩 적용하면 $A$ 가 상삼각이 된다. 성분을 하나씩 지우는 가우스 소거와 달리 열 하나를 한 방에 처리하는 셈이다.

$$H_n\cdots H_2H_1 A = R \implies Q = (H_n\cdots H_1)^T$$

**직교 변환만 사용하므로 오차가 증폭되지 않는다** (조건수 1). **기븐스 회전**은 반대로 두 좌표만 관여하는 작은 회전으로 한 성분씩 0 으로 만드는 방법이다. 건드리는 자리가 적어, 대부분이 이미 0 인 희소행렬이나 데이터가 한 행씩 추가되는 갱신 상황에 유리하다.

| 방법 | 안정성 | 비고 |
|---|---|---|
| 고전 그람-슈미트 | 나쁨 | 교육용 |
| 수정 그람-슈미트 | 보통 | 반복법 내부(Arnoldi)에서 사용 |
| **하우스홀더** | **좋음** | LAPACK 표준, 조밀행렬 |
| 기븐스 | 좋음 | 희소·갱신·병렬 |

## 다른 활용처

### QR 알고리즘 — 고유값 계산

$$A_0 = A, \qquad A_k = Q_kR_k, \qquad A_{k+1} = R_kQ_k$$

$A_{k+1} = R_kQ_k = Q_k^TA_kQ_k$ 이므로 **닮음 변환**이고 고유값이 보존된다. 반복하면 $A_k$ 가 상삼각으로 수렴하는데, 삼각행렬의 고유값은 대각 성분 그 자체이므로 답이 대각에 저절로 떠오른다. **현대 고유값 계산의 표준 알고리즘**이며, 실제로는 먼저 대각 바로 아래까지만 값이 남도록 정리하는 **헤센베르크 축소**로 계산량을 줄이고, 수렴을 앞당기는 **시프트**(매 단계 $A-\mu I$ 로 값을 옮겨 놓고 처리한 뒤 되돌리는 기법)를 함께 쓴다.

### 함수공간의 그람-슈미트

$\{1, x, x^2, \dots\}$ 에 내적 $\int_{-1}^1 fg\,dx$ 로 그람-슈미트를 적용하면 **르장드르 다항식**이 나온다. 가중치를 바꾸면 체비쇼프·에르미트·라게르 다항식이 된다. 직교 다항식 이론 전체가 이 절차의 산물이다.

## 정리

- 그람-슈미트 = **이미 만든 방향의 정사영을 빼서** 직교화. span 이 단계마다 보존된다.
- $A=QR$ — $Q$ 는 정규직교 열, $R$ 은 상삼각. $R$ 이 삼각인 이유가 span 보존이다.
- 최소제곱은 $R\mathbf{x}=Q^T\mathbf{b}$ 후진대입. **조건수가 제곱되지 않아** 정규방정식보다 안정적.
- 고전 그람-슈미트는 불안정 → 수정 그람-슈미트 → **실무는 하우스홀더 반사**(직교 변환이라 오차 증폭 없음).
- QR 반복은 고유값 계산의 표준 알고리즘이고, 함수공간에 적용하면 직교 다항식이 나온다.
- span 이 단계마다 보존되므로 $R$ 이 상삼각이다. $a_k$ 는 $q_1,\dots,q_k$ 만 쓴다.
- 하우스홀더는 직교행렬($\kappa=1$)이라 그람-슈미트처럼 직교가 무너지지 않는다.
