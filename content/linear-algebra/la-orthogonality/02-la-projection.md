---
id: la-projection
title: "정사영과 최소제곱법"
level: core
minutes: 40
tags: ["정사영", "최소제곱", "정규방정식"]
prereq: [la-inner-product, la-four-subspaces]
summary: "해가 없는 방정식에 '가장 가까운 답'을 주는 법"
---

> 현실의 데이터는 언제나 $A\mathbf{x}=\mathbf{b}$ 를 만족하지 않는다. 측정 오차가 있고 식이 미지수보다 많다. 이때 **"틀린 정도가 가장 작은 답"** 을 찾는 것이 최소제곱법이고, 그 답은 결국 **정사영**이다.

## 한 벡터 위로의 정사영

**정사영(orthogonal projection)** 이란 한 벡터의 그림자를 다른 방향(또는 부분공간) 위에 수직으로 떨어뜨린 것이다. 정오에 태양이 바로 위에 있을 때 막대가 바닥에 만드는 그림자를 생각하면 된다.

$\mathbf{b}$ 를 $\mathbf{a}$ 방향으로 정사영한 것을 $\hat{\mathbf{b}} = c\mathbf{a}$ 라 하자. 오차 $\mathbf{b}-c\mathbf{a}$ 가 $\mathbf{a}$ 와 **직교**해야 가장 짧다. 직선 밖의 점에서 직선까지 가장 가까운 길이 수선의 발인 것과 같은 이유다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lpr1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="lpr1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="lpr1b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker></defs>
<line x1="70" y1="130" x2="250" y2="130" stroke="#9AAAB8"/><line x1="160" y1="220" x2="160" y2="40" stroke="#9AAAB8"/>
<line x1="80" y1="170" x2="260" y2="80" stroke="#C9D3F0" stroke-width="5"/>
<line x1="160" y1="130" x2="240" y2="90" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#lpr1b)"/>
<line x1="160" y1="130" x2="210" y2="70" stroke="#D6455D" stroke-width="2.2" marker-end="url(#lpr1r)"/>
<line x1="210" y1="70" x2="200" y2="110" stroke="#1F8A4C" stroke-width="1.8" stroke-dasharray="4 3"/>
<circle cx="200" cy="110" r="4" fill="#1F8A4C"/>
<text x="246" y="86" font-size="11" fill="#3D4A8C">a</text>
<text x="218" y="64" font-size="11" fill="#D6455D">b</text>
<text x="206" y="128" font-size="10.5" fill="#166B3A">b̂</text>
<g font-size="12" fill="#22303C">
<text x="380" y="70">오차 b−b̂ 가 a 와 직교</text>
<text x="380" y="96">c = (aᵀb)/(aᵀa)</text>
<text x="380" y="122" fill="#166B3A">P = aaᵀ / aᵀa</text>
<text x="380" y="148" font-size="11">분자 외적 · 분모 내적</text>
<text x="380" y="178" font-size="10.5" fill="#5E6B78">수선의 발이 최단 거리</text>
</g>
</svg>
<figcaption>한 벡터 위로의 정사영. b 에서 a 방향 직선까지 가장 가까운 점은 수선의 발이다. 오차 b−ca 가 a 와 직교해야 해서 c = (aᵀb)/(aᵀa). 정사영 행렬 P = aaᵀ/aᵀa 는 분자 외적(행렬), 분모 내적(스칼라)이다. 이미 정사영된 것을 다시 해도 그대로(멱등)다.</figcaption>
</figure>



$$\mathbf{a}^T(\mathbf{b}-c\mathbf{a}) = 0 \implies c = \frac{\mathbf{a}^T\mathbf{b}}{\mathbf{a}^T\mathbf{a}}$$

$$\hat{\mathbf{b}} = \frac{\mathbf{a}^T\mathbf{b}}{\mathbf{a}^T\mathbf{a}}\mathbf{a} = \underbrace{\frac{\mathbf{a}\mathbf{a}^T}{\mathbf{a}^T\mathbf{a}}}_{P}\mathbf{b}$$

$P = \dfrac{\mathbf{a}\mathbf{a}^T}{\mathbf{a}^T\mathbf{a}}$ 가 **정사영 행렬**이다. 분자는 외적(행렬), 분모는 내적(스칼라)이라는 점에 주의.

## 부분공간 위로의 정사영

이제 $\mathbf{b}$ 를 $C(A)$ (열공간) 위로 정사영하자. $A\mathbf{x}$ 로 만들 수 있는 것은 전부 열공간 안에 있으므로, 도달 가능한 것 중 $\mathbf{b}$ 에 가장 가까운 점을 찾는 일이다. $\hat{\mathbf{b}} = A\hat{\mathbf{x}}$ 라 두면, 오차가 열공간의 어느 한 벡터가 아니라 **전체**와 직교해야 하고, 그것은 $A$ 의 모든 열과 직교한다는 말이므로 $A^T$ 를 곱해 한 줄로 쓸 수 있다.

$$A^T(\mathbf{b}-A\hat{\mathbf{x}}) = \mathbf{0}$$

$$\boxed{A^TA\hat{\mathbf{x}} = A^T\mathbf{b}} \qquad \text{(정규방정식)}$$

$A$ 의 열이 독립이면 $A^TA$ 가 가역이므로

$$\hat{\mathbf{x}} = (A^TA)^{-1}A^T\mathbf{b}, \qquad \hat{\mathbf{b}} = \underbrace{A(A^TA)^{-1}A^T}_{P}\mathbf{b}$$

> **기억법**: 정규방정식은 "$A\mathbf{x}=\mathbf{b}$ 의 양변에 $A^T$ 를 곱한 것"이다. 그 이유가 바로 4장의 "잔차는 좌영공간에 있다"는 사실이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lpr2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="lpr2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="20" y="40" width="160" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="100" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">b</text><text x="100" y="80" text-anchor="middle" font-size="10" fill="#22303C">열공간 밖일 수 있음</text>
<path d="M180,68 H228" stroke="#1F8A4C" marker-end="url(#lpr2g)"/>
<rect x="230" y="40" width="180" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="320" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">A x̂ = b̂</text><text x="320" y="80" text-anchor="middle" font-size="10" fill="#166B3A">열공간 위 정사영</text>
<path d="M410,68 H458" stroke="#5E6B78" marker-end="url(#lpr2)"/>
<rect x="460" y="30" width="200" height="76" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">Aᵀ(b−Ax̂)=0</text><text x="560" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">잔차 ⊥ 모든 열</text>
<text x="340" y="140" text-anchor="middle" font-size="12" fill="#22303C">정규방정식  AᵀA x̂ = Aᵀb</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">"양변에 Aᵀ"로 기억하되, 근거는 잔차가 좌영공간에 있다는 사실</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">기하(최단거리)와 미적분(기울기 0)이 같은 식을 준다</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#8A4B12">P = A(AᵀA)⁻¹Aᵀ : 멱등·대칭, 고유값 0 또는 1</text>
</svg>
<figcaption>부분공간 위로의 정사영이 최소제곱이다. 도달 가능한 점 중 b 에 가장 가까운 점은 열공간 위의 수선의 발이고, 오차가 A 의 모든 열과 직교해야 해서 Aᵀ(b−Ax̂)=0. 이것이 정규방정식이다. 기하로 풀든 제곱오차를 미분하든 같은 식이 나온다.</figcaption>
</figure>



### 정사영 행렬의 성질

| 성질 | 의미 |
|---|---|
| $P^2 = P$ (멱등) | 이미 정사영된 것을 또 해도 그대로 |
| $P^T = P$ (대칭) | 직교 정사영 |
| 고유값은 0 또는 1 | 1 = 열공간 방향, 0 = 직교여공간 방향 |
| $I - P$ 도 정사영 | $N(A^T)$ 위로의 정사영 |
| $\text{rank}(P) = \text{rank}(A)$ | 정사영하는 공간의 차원 |

$\mathbf{b} = P\mathbf{b} + (I-P)\mathbf{b}$ — **열공간 성분 + 도달 불가능한 성분**으로의 유일한 분해다.

## 최소제곱법의 두 얼굴

### 기하적 관점

$\|\mathbf{b}-A\mathbf{x}\|$ 를 최소화한다 = $\mathbf{b}$ 에서 $C(A)$ 까지의 **최단 거리** = 수직으로 내리기.

### 미적분 관점

$$f(\mathbf{x}) = \|\mathbf{b}-A\mathbf{x}\|^2 = \mathbf{b}^T\mathbf{b} - 2\mathbf{x}^TA^T\mathbf{b} + \mathbf{x}^TA^TA\mathbf{x}$$

$$\nabla f = -2A^T\mathbf{b} + 2A^TA\mathbf{x} = \mathbf{0} \implies A^TA\mathbf{x} = A^T\mathbf{b}$$

여기서 $\nabla f$(**기울기 벡터, gradient**)란 각 변수로 편미분한 값을 모아 놓은 벡터로, 함수가 가장 가파르게 증가하는 방향을 가리킨다. 최소점에서는 어느 방향으로도 더 내려갈 곳이 없으므로 이 벡터가 0 이 된다. **기하로 풀든 미분으로 풀든 같은 식이 나오고**, $A^TA$ 가 양반정치라 그릇이 아래로 열린 모양이므로 이 **임계점**(기울기가 0 인 점)은 안장점이나 극대가 아니라 확실히 최소점이다.

## 응용 — 선형회귀

데이터 $(x_i, y_i)$ 에 직선 $y = c + dx$ 를 맞춘다고 하자.

$$A = \begin{bmatrix} 1 & x_1 \\ 1 & x_2 \\ \vdots & \vdots \\ 1 & x_n\end{bmatrix}, \quad \mathbf{x} = \begin{bmatrix} c \\ d\end{bmatrix}, \quad \mathbf{b} = \begin{bmatrix} y_1 \\ \vdots \\ y_n\end{bmatrix}$$

$$A^TA = \begin{bmatrix} n & \sum x_i \\ \sum x_i & \sum x_i^2\end{bmatrix}, \qquad A^T\mathbf{b} = \begin{bmatrix}\sum y_i \\ \sum x_iy_i\end{bmatrix}$$

풀면 고등학교에서 외웠던 회귀계수 공식이 그대로 나온다.

$$d = \frac{n\sum x_iy_i - \sum x_i\sum y_i}{n\sum x_i^2 - (\sum x_i)^2} = \frac{\text{Cov}(x,y)}{\text{Var}(x)}$$

**"모델이 선형"이라는 것은 파라미터에 대해 선형이라는 뜻**이지 그래프가 직선이라는 뜻이 아니다. $y = c_0 + c_1x + c_2x^2$ 은 곡선이지만 미지수 $c_i$ 에 대해서는 여전히 1차이므로, $A$ 의 열에 $x^2$ 값을 담은 열을 하나 더 추가하기만 하면 똑같은 최소제곱 문제가 된다. 다항식·푸리에 기저·**스플라인**(구간마다 다른 다항식을 매끄럽게 이어 붙인 곡선) 모두 같은 틀로 처리된다.

## 정규방정식의 함정 — 조건수 제곱

$$\kappa(A^TA) = \kappa(A)^2$$

$\kappa(A) = 10^6$ 이면 $\kappa(A^TA)=10^{12}$ 로, `double` 유효숫자 16자리 중 12자리를 잃는다.

| 방법 | 조건수 | 비용 | 비고 |
|---|---|---|---|
| 정규방정식 + 촐레스키 | $\kappa^2$ | 가장 쌈 | 조건이 좋을 때만 |
| **QR 분해** | $\kappa$ | 중간 | **실무 표준** |
| SVD | $\kappa$ | 가장 비쌈 | 랭크 부족까지 처리 |

> 그래서 통계 패키지(R 의 `lm`, NumPy 의 `lstsq`)는 정규방정식을 쓰지 않고 **QR 또는 SVD** 를 쓴다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="80" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">정규방정식 + 촐레스키</text><text x="120" y="92" text-anchor="middle" font-size="10" fill="#D6455D">κ(AᵀA) = κ(A)²</text>
<rect x="240" y="40" width="200" height="80" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">QR</text><text x="340" y="92" text-anchor="middle" font-size="10" fill="#166B3A">κ 그대로 · 실무 표준</text>
<rect x="460" y="40" width="200" height="80" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">SVD</text><text x="560" y="92" text-anchor="middle" font-size="10" fill="#8A4B12">κ 그대로 · 랭크 부족까지</text>
<text x="340" y="150" text-anchor="middle" font-size="11" fill="#D6455D">κ(A)=10⁶ 이면 κ(AᵀA)=10¹² — double 16자리 중 12자리를 잃는다</text>
<text x="340" y="174" text-anchor="middle" font-size="10.5" fill="#22303C">R 의 lm, NumPy lstsq 는 정규방정식을 쓰지 않는다</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">조건이 아주 좋을 때만 촐레스키가 싸다. 랭크 부족이면 SVD</text>
</svg>
<figcaption>정규방정식의 함정은 조건수 제곱이다. A 의 κ 가 10⁶ 이면 AᵀA 는 10¹² 가 되어 유효숫자 대부분이 날아간다. 그래서 실무 표준은 QR(κ 유지)이고, 랭크 부족까지 처리하려면 SVD 다. 통계 패키지가 고등학교 공식을 그대로 쓰지 않는 이유다.</figcaption>
</figure>

다음 레슨에서 QR 을 다룬다.

## 열이 독립이 아니면 — 최소노름해

$A^TA$ 가 특이하면 최소제곱해가 무한히 많다. 이때 표준 선택은 **노름이 가장 작은 해**다.

$$\mathbf{x}^+ = A^+\mathbf{b}$$

$A^+$ 는 **유사역행렬(pseudoinverse)**. 4장에서 봤듯 최소노름해는 **행공간에 있는 해**이며, 다른 해들은 여기에 영공간 성분이 더해진 것이다.

$$\|\mathbf{x}\|^2 = \|\mathbf{x}_{row}\|^2+\|\mathbf{x}_{null}\|^2 \ge \|\mathbf{x}_{row}\|^2$$

$A^+$ 는 SVD 로 계산한다(9장).

## 가중 최소제곱과 릿지

**가중**: 측정마다 신뢰도가 다르면 $W$ 를 넣는다.

$$A^TWA\hat{\mathbf{x}} = A^TW\mathbf{b}$$

**릿지(Tikhonov)**: $A^TA$ 가 거의 특이할 때 대각을 살짝 키워 안정화한다.

$$(A^TA+\lambda I)\hat{\mathbf{x}} = A^T\mathbf{b}$$

여기서 **정규화(regularization)** 란 답이 하나로 정해지지 않거나 지나치게 민감할 때, 원래 목적에 "계수가 너무 커지지 않게" 같은 추가 조건을 얹어 답을 안정시키는 것이다. $\lambda>0$ 이면 모든 고유값이 $\lambda$ 만큼 밀려 올라가므로 $A^TA+\lambda I$ 는 **항상 양정치**가 되어 반드시 풀리고, 가장 작은 고유값이 0 에서 떨어지니 조건수도 좋아진다. 통계에서는 "계수 크기에 벌점을 준다"로, 선형대수에서는 "특이성을 피한다"로 읽히는 같은 식이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="300" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="170" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">AᵀA 가 거의 특이</text><text x="170" y="87" text-anchor="middle" font-size="10" fill="#D6455D">해가 무한·민감</text>
<rect x="360" y="40" width="300" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">AᵀA + λI</text><text x="510" y="87" text-anchor="middle" font-size="10" fill="#166B3A">모든 고유값 +λ → 항상 양정치</text>
<text x="340" y="140" text-anchor="middle" font-size="11.5" fill="#22303C">릿지 = 계수 크기 벌점 = 특이성을 피하는 같은 식</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">가중 최소제곱 AᵀWA x̂ = AᵀW b 는 측정마다 신뢰도가 다를 때</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">랭크 부족의 표준 선택은 최소노름해 x⁺ = A⁺b (행공간 성분만)</text>
</svg>
<figcaption>열이 독립이 아니면 최소제곱해가 무한하고, 거의 특이면 답이 민감하다. 릿지 (AᵀA+λI)x̂ = Aᵀb 는 모든 고유값을 λ 만큼 밀어 올려 항상 양정치로 만든다. 통계에서는 계수 벌점, 선형대수에서는 특이성 회피다. 해가 많을 때는 행공간에 있는 최소노름해를 고른다.</figcaption>
</figure>



## 정리

- 정사영의 원리: **오차가 부분공간과 직교**하도록 만든다.
- 정규방정식 $A^TA\hat{\mathbf{x}}=A^T\mathbf{b}$ — "양변에 $A^T$" 로 기억하되, 근거는 잔차 ⊥ 열공간.
- $P = A(A^TA)^{-1}A^T$ 는 멱등·대칭이며 고유값은 0/1.
- 기하(최단거리)와 미적분(∇=0)이 같은 식을 준다.
- 선형회귀는 최소제곱의 특수한 경우이며, "파라미터에 대해 선형"이면 다항식도 포함된다.
- **정규방정식은 조건수를 제곱**한다 → 실무는 QR/SVD.
- 랭크 부족 시엔 유사역행렬의 최소노름해, 불안정하면 릿지 정규화.
- 수선의 발이 최단 거리 — 오차가 부분공간과 직교해야 하는 이유다.
- 릿지 $A^TA+\lambda I$ 는 고유값을 $\lambda$ 만큼 밀어 항상 양정치로 만든다.
