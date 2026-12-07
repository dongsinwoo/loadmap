---
id: la-svd
title: "특이값 분해(SVD)"
level: advanced
minutes: 40
tags: ["SVD", "특이값", "유사역행렬"]
prereq: [la-spectral-theorem, la-four-subspaces]
summary: "모든 행렬에 통하는 최종 분해 — 회전·늘이기·회전"
---

> 고유분해는 정사각행렬에만, 그것도 대각화 가능할 때만 쓸 수 있다. **SVD 는 모든 행렬에 예외 없이 존재한다.** 직사각이어도, 랭크가 부족해도 된다. 선형대수학의 최종 정리라고 불리는 이유다.

## 정리

임의의 $m\times n$ 실행렬 $A$ 에 대해

$$A = U\Sigma V^T$$

- $U$: $m\times m$ **직교행렬** — 열은 **좌특이벡터**
- $\Sigma$: $m\times n$ 대각 — 대각성분 $\sigma_1\ge\sigma_2\ge\cdots\ge0$ 이 **특이값**
- $V$: $n\times n$ **직교행렬** — 열은 **우특이벡터**

여기서 **특이값(singular value)** 이란 그 행렬이 각 방향으로 벡터를 몇 배 늘이는지를 나타내는 값이다. 고유값과 달리 항상 실수이고 음이 아니며, 정사각이 아닌 행렬에도 정의된다. 좌·우라는 이름은 단순히 $\Sigma$ 의 왼쪽에 있는지 오른쪽에 있는지를 가리킨다.

## 기하적 의미 — 세 단계

$$A\mathbf{x} = U\Sigma V^T\mathbf{x}$$

오른쪽부터 읽는다.

1. $V^T$ — **회전** (입력 공간에서 좋은 축으로 정렬)
2. $\Sigma$ — **축별로 $\sigma_i$ 배 늘이기** (차원이 다르면 잘라내거나 0을 채움)
3. $U$ — **회전** (출력 공간의 좋은 축으로)

> **모든 선형사상은 "회전 → 축별 늘이기 → 회전"으로 분해된다.**

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lsv1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="50" width="140" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="90" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Vᵀ</text><text x="90" y="90" text-anchor="middle" font-size="10" fill="#3D4A8C">입력 회전</text>
<path d="M160,78 H198" stroke="#5E6B78" marker-end="url(#lsv1)"/>
<rect x="200" y="50" width="140" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="270" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">Σ</text><text x="270" y="90" text-anchor="middle" font-size="10" fill="#8A4B12">축별 σᵢ 배</text>
<path d="M340,78 H378" stroke="#5E6B78" marker-end="url(#lsv1)"/>
<rect x="380" y="50" width="140" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="450" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">U</text><text x="450" y="90" text-anchor="middle" font-size="10" fill="#166B3A">출력 회전</text>
<rect x="540" y="50" width="120" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="600" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">Ax</text><text x="600" y="90" text-anchor="middle" font-size="10" fill="#22303C">타원체</text>
<text x="340" y="140" text-anchor="middle" font-size="12" fill="#22303C">모든 선형사상 = 회전 → 늘이기 → 회전</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#166B3A">단위구 → 타원체. 축 방향 uᵢ, 축 길이 σᵢ, 원래 방향 vᵢ</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">A vᵢ = σᵢ uᵢ. 고유분해와 달리 직사각·랭크 부족에도 예외 없이 존재</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#8A4B12">σ 는 항상 실수 ≥ 0 — AᵀA 가 양반정치라서</text>
</svg>
<figcaption>SVD 의 기하. 임의의 행렬은 입력에서 좋은 축으로 돌리고(Vᵀ), 축마다 σᵢ 배 늘이고(Σ), 출력의 좋은 축으로 돌린다(U). 단위구는 타원체로 가고, 이것이 모든 선형사상의 완전한 그림이다. 정사각이 아니어도, 대각화가 안 돼도 존재한다.</figcaption>
</figure>



기하적으로: $A$ 는 단위구를 **타원체**로 보낸다. 타원체의 축 방향이 $\mathbf{u}_i$, 축 길이가 $\sigma_i$, 그 축으로 가는 원래 방향이 $\mathbf{v}_i$ 다.

$$A\mathbf{v}_i = \sigma_i\mathbf{u}_i$$

이 관계식 하나가 SVD 의 정의라고 봐도 된다.

## 고유분해와의 관계

$$A^TA = V\Sigma^T U^TU\Sigma V^T = V(\Sigma^T\Sigma)V^T$$
$$AA^T = U(\Sigma\Sigma^T)U^T$$

| | |
|---|---|
| $V$ | $A^TA$ 의 고유벡터 |
| $U$ | $AA^T$ 의 고유벡터 |
| $\sigma_i$ | $\sqrt{\lambda_i(A^TA)}$ |

$A^TA$ 는 항상 대칭 양반정치이므로 고유값이 실수이고 $\ge 0$ — **특이값이 항상 실수이고 음이 아닌 이유**다.

> **주의**: 이론적 관계일 뿐 실제 계산법은 아니다. $A^TA$ 를 만드는 순간 조건수가 제곱되어 작은 특이값이 반올림에 묻혀 버린다. 그래서 수치 라이브러리는 $A$ 를 그대로 두고 양쪽에서 직교 변환을 걸어 이중대각선 꼴로 줄인 뒤 처리하는 **골룹-라한** 방식을 쓴다.

## 네 부분공간이 즉시 나온다

$r = \text{rank}(A)$ = 0이 아닌 특이값의 개수라 하면

| 공간 | 기저 |
|---|---|
| 열공간 $C(A)$ | $\mathbf{u}_1,\dots,\mathbf{u}_r$ |
| 좌영공간 $N(A^T)$ | $\mathbf{u}_{r+1},\dots,\mathbf{u}_m$ |
| 행공간 $C(A^T)$ | $\mathbf{v}_1,\dots,\mathbf{v}_r$ |
| 영공간 $N(A)$ | $\mathbf{v}_{r+1},\dots,\mathbf{v}_n$ |

4장에서 그림으로만 봤던 네 부분공간의 **정규직교 기저를 SVD 가 한 번에 준다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="150" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="95" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">열공간</text><text x="95" y="87" text-anchor="middle" font-size="10" fill="#166B3A">u₁ … uᵣ</text><rect x="180" y="40" width="150" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="255" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">좌영공간</text><text x="255" y="87" text-anchor="middle" font-size="10" fill="#D6455D">u_{r+1} … uₘ</text><rect x="340" y="40" width="150" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="415" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">행공간</text><text x="415" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">v₁ … vᵣ</text><rect x="500" y="40" width="150" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="575" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">영공간</text><text x="575" y="87" text-anchor="middle" font-size="10" fill="#22303C">v_{r+1} … vₙ</text>
<text x="340" y="140" text-anchor="middle" font-size="11.5" fill="#22303C">네 부분공간의 정규직교 기저를 SVD 가 한 번에 준다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#166B3A">A vᵢ = σᵢ uᵢ (i≤r) 가 행공간 ↔ 열공간의 일대일 대응</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#D6455D">AᵀA 를 만들어 구하지 말 것 — κ 가 제곱되어 작은 σ 가 묻힌다</text>
</svg>
<figcaption>SVD 는 네 부분공간의 정규직교 기저를 명시한다. 0이 아닌 특이값 개수가 rank 고, 남은 u·v 가 두 영공간이다. 이론적으로 V 는 AᵀA 의 고유벡터지만, 실제로 AᵀA 를 만들면 조건수가 제곱되어 작은 특이값이 반올림에 묻힌다. 라이브러리는 A 를 직접 줄인다.</figcaption>
</figure>

"$A$ 는 행공간과 열공간 사이의 일대일 대응"이라는 말이 $A\mathbf{v}_i=\sigma_i\mathbf{u}_i$ ($i\le r$) 로 명시된다.

## 축약형 SVD

$\sigma_{r+1}$ 이후는 전부 0이라 곱에 기여하지 않는다. 그 부분을 버리면

$$A = U_r\Sigma_rV_r^T = \sum_{i=1}^r \sigma_i\mathbf{u}_i\mathbf{v}_i^T$$

**랭크-1 행렬들의 가중합**이다. 3장의 "외적의 합" 해석이 여기서 최종 형태로 나타난다. $\sigma_i$ 가 큰 항일수록 $A$ 를 더 많이 설명한다.

## 저계수 근사 — 에카르트-영 정리

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="300" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="170" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">Aₖ = Σ_{i=1..k} σᵢ uᵢ vᵢᵀ</text><text x="170" y="87" text-anchor="middle" font-size="10" fill="#166B3A">랭크 k 이하 중 최근접</text>
<rect x="360" y="40" width="300" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="510" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">에카르트-영</text><text x="510" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">‖A−Aₖ‖₂ = σ_{k+1}</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">큰 σ 항만 남기면 최적 압축. 이미지·추천·토픽이 이 한 줄</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">의사역행렬은 σᵢ⁻¹ 로 뒤집되, 0 은 0 으로 둔다. 행공간↔열공간만 되돌림</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">κ(A)=σ_max/σ_min. 최소 특이값이 실질적 특이성 지표다</text>
</svg>
<figcaption>에카르트-영 정리: 큰 특이값 k 개만 남긴 Aₖ 가 랭크 k 이하 근사 중 최근접이다. 2-노름 오차가 바로 σ_{k+1}. 의사역행렬은 0이 아닌 σ 만 뒤집어 행공간과 열공간 사이만 되돌린다. 조건수 σ_max/σ_min 이 det 대신 쓰는 실질적 특이성 지표다.</figcaption>
</figure>



$k$개 항만 남긴 것을

$$A_k = \sum_{i=1}^k\sigma_i\mathbf{u}_i\mathbf{v}_i^T$$

라 하면, **랭크 $k$ 이하의 모든 행렬 중 $A$ 에 가장 가깝다.**

$$\min_{\text{rank}(B)\le k}\|A-B\|_F = \|A-A_k\|_F = \sqrt{\sum_{i>k}\sigma_i^2}$$

$$\min_{\text{rank}(B)\le k}\|A-B\|_2 = \sigma_{k+1}$$

여기서 $\|\cdot\|_F$ 는 **프로베니우스 노름**으로 모든 성분을 제곱해 더한 뒤 제곱근을 취한 값(행렬을 통째로 벡터로 본 길이)이고, $\|\cdot\|_2$ 는 **스펙트럼 노름**으로 그 행렬이 벡터를 최대 몇 배 늘일 수 있는지, 즉 최대 특이값이다. 버린 특이값들이 그대로 오차가 된다는 것이 두 식의 내용이다.

> **"가장 좋은 압축은 큰 특이값부터 남기는 것"** 임을 수학적으로 보장한다. 근사가 아니라 **최적**이다.

### 응용

- **이미지 압축**: $m\times n$ 이미지를 $k$개 항으로 저장하면 $k(m+n+1)$ 개 수만 필요
- **잡음 제거**: 작은 특이값은 대개 잡음 — 잘라내면 신호만 남는다
- **추천 시스템**: 사용자×아이템 평점 행렬을 낮은 랭크로 근사하면, 사람마다 다른 취향이 사실은 몇 개의 숨은 축(액션 선호도, 로맨스 선호도 등)으로 설명된다는 구조가 드러난다. 이 숨은 축을 **잠재 요인(latent factor)** 이라 하며, 빈칸(아직 평가하지 않은 항목)의 값도 이 구조로 채워 넣는다
- **잠재의미분석(LSA)**: 문서×단어 행렬에 같은 일을 하면 축이 주제(topic)에 해당하게 되어, 단어가 정확히 겹치지 않아도 의미가 비슷한 문서를 찾을 수 있다

## 유사역행렬 (무어-펜로즈)

$$A^+ = V\Sigma^+U^T, \qquad \Sigma^+ = \text{diag}(1/\sigma_1,\dots,1/\sigma_r,0,\dots,0)$$

0이 아닌 특이값만 역수를 취하고 나머지는 **0으로 둔다**. 0 을 뒤집으면 무한대가 되어야 하지만, "되돌릴 수 없는 방향은 아예 손대지 않는다"는 뜻으로 0 을 넣는 것이다. 이렇게 정의된 것을 **무어-펜로즈 유사역행렬**이라 하며, 진짜 역행렬이 있으면 그것과 일치한다.

$$\mathbf{x}^+ = A^+\mathbf{b}$$

는 항상 존재하며 다음을 만족한다.

- 해가 있으면 → **최소노름해**
- 해가 없으면 → **최소제곱해** (그중 최소노름)

4장에서 말한 "행공간과 열공간의 일대일 대응만 되돌린다"가 정확히 이 정의다. 도달 불가능한 부분($\mathbf{u}_{r+1}$ 이후)은 버리고, 찌부러진 방향($\mathbf{v}_{r+1}$ 이후)은 0으로 둔다.

### 절단 SVD 정규화

$\sigma_i$ 가 아주 작으면 $1/\sigma_i$ 가 폭발해 잡음이 증폭된다. 임계값 이하를 잘라내는 것이 **절단 SVD(truncated SVD)** 이며, `numpy.linalg.pinv` 의 `rcond` 인자가 바로 이 임계값이다. 릿지 회귀와 목적이 같다.

## 조건수의 정확한 정의

$$\kappa(A) = \frac{\sigma_{\max}}{\sigma_{\min}}$$

앞 장들에서 미뤄둔 정의가 여기서 완성된다. 타원체가 얼마나 길쭉한지를 재는 값이다.

- $\kappa=1$: 완전한 구 → 직교행렬
- $\kappa$ 가 큼: 극도로 납작한 타원체 → 한 방향의 정보가 거의 소멸

**$\det$ 이 아니라 $\sigma_{\min}$ 이 특이성의 실질 지표**인 이유가 이것이다. 아래 식이 말하는 바는 $\sigma_{\min}$ 이 "$A$ 를 얼마나 흔들어야 특이행렬이 되는가", 즉 **특이행렬까지의 거리**와 정확히 같다는 것이다. 이 값이 측정 오차 수준이라면 그 행렬은 실질적으로 특이한 것과 다름없다.

$$\sigma_{\min}(A) = \min_{\text{rank}(B)<n}\|A-B\|_2$$

## 정리

- **$A=U\Sigma V^T$ — 모든 행렬에 존재**한다. 정사각·대각화 조건 불필요.
- 기하: **회전 → 축별 늘이기 → 회전**. 단위구를 타원체로 보내며 $A\mathbf{v}_i=\sigma_i\mathbf{u}_i$.
- $V,U$ 는 각각 $A^TA$, $AA^T$ 의 고유벡터. $\sigma_i=\sqrt{\lambda_i}$.
- 네 부분공간의 정규직교 기저를 한 번에 준다.
- $A=\sum\sigma_i\mathbf{u}_i\mathbf{v}_i^T$ 에서 앞 $k$개만 남기면 **랭크 $k$ 최적 근사**(에카르트-영).
- $A^+ = V\Sigma^+U^T$ 는 최소제곱·최소노름해를 동시에 준다.
- $\kappa(A)=\sigma_{\max}/\sigma_{\min}$ — 조건수의 정확한 정의.
- 모든 선형사상 = 회전·늘이기·회전. 단위구는 타원체로 간다.
- $\kappa=\sigma_{\max}/\sigma_{\min}$. 최소 특이값이 실질적 특이성 지표다.
