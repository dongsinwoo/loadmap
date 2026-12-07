---
id: op-descent-methods
title: "무제약 최적화 — 경사하강에서 준뉴턴까지"
level: core
minutes: 38
tags: ["경사하강", "뉴턴법", "BFGS", "라인서치"]
prereq: [op-convexity]
summary: "하강 방향을 고르고, 얼마나 갈지 정한다 — 모든 알고리즘의 공통 골격"
---

> 무제약 최적화 알고리즘은 전부 같은 골격이다. **① 하강 방향 $\mathbf{d}_k$ 를 고르고 ② 얼마나 갈지 $\alpha_k$ 를 정한다.** 알고리즘들의 차이는 오직 ①을 어떻게 고르느냐에 있다.

$$\mathbf{x}_{k+1}=\mathbf{x}_k+\alpha_k\mathbf{d}_k$$

**하강 방향 조건**: $\nabla f(\mathbf{x}_k)^T\mathbf{d}_k<0$. 기울기는 가장 가파른 오르막을 가리키므로, 그것과 내적이 음수라는 것은 오르막과 둔각을 이룬다는 뜻, 곧 어느 정도라도 내리막 쪽으로 가고 있다는 뜻이다. 정확히 반대 방향이 아니어도 되고 90도만 넘으면 된다는 점이 여러 알고리즘이 존재할 여지를 만든다.

## 방향 선택 — 알고리즘의 계보

| 방법 | 방향 $\mathbf{d}_k$ | 비용 | 수렴 |
|---|---|---|---|
| **경사하강** | $-\nabla f$ | $O(n)$ | 선형 ($\kappa$ 의존) |
| **뉴턴법** | $-H^{-1}\nabla f$ | $O(n^3)$ | **이차** (국소) |
| **준뉴턴 (BFGS)** | $-B_k^{-1}\nabla f$ | $O(n^2)$ | 초선형 |
| **L-BFGS** | 위와 같으나 근사 | $O(mn)$ | 초선형 |
| 켤레기울기 | $-\nabla f+\beta_k\mathbf{d}_{k-1}$ | $O(n)$ | $\sqrt\kappa$ |
| 좌표하강 | 한 좌표만 | $O(1)$/회 | 문제 의존 |

**켤레기울기**는 이전 방향을 조금 섞어 이미 최적화한 방향을 다시 망치지 않게 하는 방법이고, **좌표하강**은 한 번에 변수 하나씩만 최적화하는 방식으로 라쏘처럼 좌표별로 답이 딱 떨어지는 문제에서 매우 빠르다.

**일반형**: $\mathbf{d}_k=-B_k^{-1}\nabla f$ 에서 $B_k$ 를 무엇으로 두느냐의 차이다.

- $B_k=I$ → 경사하강 (모든 방향을 똑같이 취급)
- $B_k=H$ → 뉴턴법 (곡률을 정확히 반영)
- $B_k\approx H$ → 준뉴턴
- $B_k=\text{diag}$ → Adam 계열. 헤시안의 대각 성분만 근사해 축마다 보폭을 달리 주는 것이며, 축끼리의 상호작용은 포기하는 대신 계산이 $O(n)$ 으로 유지된다

> **모든 방법이 "헤시안을 얼마나 잘 근사하는가"의 스펙트럼 위에 있다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="150" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="91" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">GD · B=I</text><text x="91" y="80" text-anchor="middle" font-size="10" fill="#22303C">O(n) · 선형</text>
<rect x="182" y="40" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="257" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Adam · 대각</text><text x="257" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">축별 보폭</text>
<rect x="348" y="40" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="423" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">BFGS · ≈H</text><text x="423" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">O(n²) 초선형</text>
<rect x="514" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="589" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">뉴턴 · H</text><text x="589" y="80" text-anchor="middle" font-size="10" fill="#166B3A">O(n³) 이차</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">전부 d = -B^{-1} grad f . B 가 헤시안을 얼마나 닮았느냐의 스펙트럼</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">하강 조건은 ∇fᵀ d < 0 뿐. 정확히 반대가 아니어도 둔각이면 된다</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#166B3A">n 작으면 뉴턴, 중간은 L-BFGS, 데이터 많으면 SGD/Adam</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#8A4B12">골격은 항상 방향 + 스텝. 차이는 방향뿐</text>
</svg>
<figcaption>무제약 방법은 모두 x ← x+αd 이고, 방향은 −B⁻¹∇f 에서 B를 무엇으로 두느냐다. 항등행렬이 경사하강, 대각이 Adam, 근사 헤시안이 BFGS, 진짜 헤시안이 뉴턴이다. 정확히 내리막이 아니어도 기울기와 둔각이면 하강이다.</figcaption>
</figure>

**

## 경사하강

$$\mathbf{x}_{k+1}=\mathbf{x}_k-\alpha\nabla f(\mathbf{x}_k)$$

**장점**: 저장 $O(n)$, 구현이 간단, 대규모에 적용 가능.
**단점**: 조건수에 취약 — 길쭉한 골짜기에서 지그재그.

$$f(\mathbf{x}_k)-f^*\le\left(1-\frac{\mu}{L}\right)^k(f(\mathbf{x}_0)-f^*)$$

이렇게 오차가 매 스텝 일정 비율씩 곱해져 줄어드는 것을 **선형 수렴**이라 한다(로그를 취하면 직선이라 붙은 이름이며, 실제로는 지수적으로 줄어든다). 문제는 그 비율이 $1-1/\kappa$ 라는 것이다. $\kappa=1000$ 이면 비율이 0.999 로 사실상 진전이 없다.

### 모멘텀 — 진동을 상쇄한다

$$\mathbf{v}_{k+1}=\beta\mathbf{v}_k-\alpha\nabla f, \qquad \mathbf{x}_{k+1}=\mathbf{x}_k+\mathbf{v}_{k+1}$$

**물리적 직관**: 공이 골짜기를 굴러 내려간다. 진동하는 방향은 부호가 번갈아 상쇄되고, 일관된 방향은 속도가 누적된다.

### Nesterov 가속 — 미리 보고 결정

$$\mathbf{y}_k=\mathbf{x}_k+\beta(\mathbf{x}_k-\mathbf{x}_{k-1}), \qquad \mathbf{x}_{k+1}=\mathbf{y}_k-\alpha\nabla f(\mathbf{y}_k)$$

**기울기를 현재가 아니라 "관성으로 도착할 지점"에서 계산**한다. 미리 보고 브레이크를 밟는 셈이라 오버슈트가 줄어든다.

$$\text{수렴률}: \left(1-\frac{1}{\sqrt\kappa}\right)^k$$

**1차 방법의 이론적 최적**이며 더 빠를 수 없다는 하한이 증명되어 있다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">경사하강</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#D6455D">κ 의존 지그재그</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">Nesterov</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">미리 보고 브레이크 · sqrt(k)</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">관성으로 도착할 지점에서 기울기를 잰다. 1차 방법의 이론적 최적</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">모멘텀은 진동 부호를 상쇄하고 일관된 방향만 누적한다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">더 빨라지려면 헤시안이 필요하다. 기울기만으로는 하한이 막는다</text>
</svg>
<figcaption>Nesterov 가속은 관성으로 도착할 지점에서 기울기를 잰다. 수렴률이 (1−1/√κ)^k 로, 1차 방법의 하한을 달성한다. 모멘텀이 지그재그 진동을 상쇄하고, 그 이상 빨라지려면 2차 정보로 넘어가야 한다.</figcaption>
</figure>



## 뉴턴법

$$\mathbf{x}_{k+1}=\mathbf{x}_k-H_k^{-1}\nabla f(\mathbf{x}_k)$$

**이차 근사를 정확히 최소화**한다. 국소적으로 이차 수렴 — 정확한 자릿수가 매번 두 배.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">이차 수렴</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#166B3A">자릿수 매번 두 배</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">세 문제</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#D6455D">비용 · 부호 · 초기값</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">대응</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">L-BFGS · H+μI · 라인서치</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">H^{-1} 는 등위면을 원으로 만든다. 조건수 1</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">부정부호면 위로 점프한다. 신뢰영역이나 (H+μI) 로 고유값을 민다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">Wolfe = Armijo(충분 감소) + 곡률. 실전은 백트래킹</text>
</svg>
<figcaption>뉴턴법은 이차 근사의 꼭짓점으로 점프해 자릿수가 매번 두 배가 된다. 대가는 헤시안 비용, 부정부호일 때의 발산, 나쁜 초기값이다. L-BFGS·신뢰영역·라인서치가 그 세 구멍의 대응이다.</figcaption>
</figure>



### 세 가지 문제와 대응

**① $H$ 계산·저장 비용**

$O(n^2)$ 저장, $O(n^3)$ 역행렬. $n=10^6$ 이면 헤시안 성분이 $10^{12}$ 개라 저장부터 불가능하다.
→ **준뉴턴**, 또는 **무행렬(matrix-free)** 방식. 뉴턴 방향은 결국 $H\mathbf{d}=-\nabla f$ 라는 연립방정식의 해이므로, $H$ 를 만들지 않고 $H\mathbf{v}$ 곱만 제공하면 켤레기울기법으로 근사해를 얻을 수 있다

**② $H$ 가 부정부호면 발산**

뉴턴 방향이 상승 방향이 될 수 있다.
→ **수정 뉴턴**: $(H+\mu I)$ 로 고유값을 밀어 올림 (레벤버그-마쿼트)
→ **신뢰영역**: 근사를 믿을 반경 안에서만 최소화

**③ 초기값이 나쁘면 발산**

→ **감쇠 뉴턴**: 라인서치로 스텝 크기 조절. 멀리서는 경사하강처럼, 가까이서는 뉴턴처럼 동작한다.

> **실무 뉴턴법 = 신뢰영역 + 정규화 + 라인서치.** 순수 뉴턴법은 교과서에만 있다.

## 준뉴턴 — BFGS

헤시안을 계산하지 않고 **기울기 변화로부터 추정**한다.

$$\mathbf{s}_k=\mathbf{x}_{k+1}-\mathbf{x}_k, \qquad \mathbf{y}_k=\nabla f_{k+1}-\nabla f_k$$

**시컨트 조건**: $B_{k+1}\mathbf{s}_k=\mathbf{y}_k$. "이만큼 움직였더니($\mathbf{s}_k$) 기울기가 이만큼 변했다($\mathbf{y}_k$)"는 관측을 근사 헤시안이 설명해야 한다는 요구다. 1차원에서 미분 대신 두 점을 잇는 할선의 기울기를 쓰는 **할선법(secant method)** 을 다차원으로 일반화한 것이다.

이 조건만으로는 $B_{k+1}$ 이 하나로 정해지지 않는데(방정식보다 미지수가 많다), BFGS 갱신은 그중 **이전 근사에서 가장 덜 벗어나면서 대칭 양정치인 것**을 고른다. 양정치를 유지하는 것이 중요한데, 그래야 만들어지는 방향이 항상 하강 방향이기 때문이다. 변화량이 랭크 2 뿐이라 셔먼-모리슨 계열 공식으로 $B^{-1}$ 을 직접 갱신할 수 있어 역행렬 계산 자체가 필요 없다.

### L-BFGS

$B^{-1}$ 을 저장하지 않고 **최근 $m$개의 $(\mathbf{s}_i,\mathbf{y}_i)$ 쌍만** 저장한다($m=5\sim20$).

$$\text{메모리}: O(mn) \approx O(n)$$

그 쌍들로부터 곱 $B^{-1}\nabla f$ 를 곧바로 계산해 내는 **two-loop recursion** 이라는 절차가 있어, 행렬을 만들지 않고 $O(mn)$ 에 방향을 얻는다. 오래된 정보는 어차피 현재 위치의 곡률과 무관하므로 버려도 손해가 적다.

> **전통적 머신러닝의 표준 옵티마이저**다. 로지스틱 회귀, CRF, 최대엔트로피 모델의 기본 학습기이며, 배치 전체를 쓸 수 있는 중소 규모 문제에서 SGD 보다 훨씬 빠르다.

## 라인서치 — 얼마나 갈 것인가

### 정확한 라인서치

$$\alpha_k=\arg\min_\alpha f(\mathbf{x}_k+\alpha\mathbf{d}_k)$$

**라인서치(line search)** 란 방향을 정한 뒤 그 직선 위에서 얼마나 갈지를 정하는 단계다. 정확히 최소가 되는 지점을 찾는 것은 그 자체로 또 하나의 최적화 문제라 비싸므로, 실무에서는 "충분히 좋으면 그만"이라는 **부정확 라인서치**를 쓴다.

### Armijo 조건 (충분 감소)

$$f(\mathbf{x}_k+\alpha\mathbf{d}_k)\le f(\mathbf{x}_k)+c_1\alpha\nabla f^T\mathbf{d}_k, \qquad c_1\approx10^{-4}$$

**"예상 감소량의 최소 $c_1$ 배만큼은 실제로 줄어야 한다."** 너무 작은 감소로 수렴이 정체되는 것을 막는다.

### 곡률 조건

$$\nabla f(\mathbf{x}_k+\alpha\mathbf{d}_k)^T\mathbf{d}_k\ge c_2\nabla f^T\mathbf{d}_k, \qquad c_2\approx0.9$$

**"스텝이 너무 작지 않아야 한다."** 도착 지점에서 기울기가 아직 가파른 내리막이라면 더 갈 수 있다는 뜻이므로, 그 기울기가 충분히 완만해질 때까지는 받아들이지 않는 것이다. Armijo 조건만 있으면 아주 작은 스텝도 통과해 버려 진전이 없을 수 있으므로 둘을 함께 요구하며, 이를 합쳐 **Wolfe 조건**이라 한다.

### 백트래킹 (실전 구현)

```text
α = 1
while f(x + αd) > f(x) + c₁·α·∇fᵀd:
    α = ρ·α        (ρ = 0.5 정도)
```

**백트래킹**이란 일단 큰 스텝으로 시도해 보고, 조건을 만족하지 않으면 절반씩 줄여 가며 되짚어 보는 방식이다. 간단하면서 실용적이다. 뉴턴·준뉴턴에서 $\alpha=1$ 부터 시작하는 것이 중요한데, 뉴턴 방향은 이미 "이 정도 가면 최소"라는 계산이 들어 있어 최적해 근처에서는 $\alpha=1$ 이 곧바로 통과되고 그래야 이차 수렴이 유지되기 때문이다.

## 종료 조건

| 조건 | 식 |
|---|---|
| 기울기 크기 | $\|\nabla f\|<\epsilon$ |
| 상대 개선 | $\frac{f_k-f_{k+1}}{\|f_k\|}<\epsilon$ |
| 스텝 크기 | $\|\mathbf{x}_{k+1}-\mathbf{x}_k\|<\epsilon$ |
| 최대 반복 | $k>K$ |

**절대 기준보다 상대 기준**을 쓴다. 손실값이 원 단위인지 억 단위인지에 따라 "충분히 작다"의 기준이 완전히 달라지므로, 값 자체가 아니라 값 대비 비율로 판단해야 스케일이 바뀌어도 그대로 쓸 수 있다. 실무에서는 여러 조건을 OR 로 걸고 최대 반복 횟수를 항상 둔다.

## 선택 가이드

| 상황 | 추천 |
|---|---|
| $n$ 작음, $H$ 계산 가능 | 뉴턴법 (+ 신뢰영역) |
| $n$ 중간 ($10^3\sim10^5$) | **L-BFGS** |
| $n$ 매우 큼, 데이터 많음 | **SGD 계열 (Adam)** |
| 이차 목적함수, 희소 | 켤레기울기 |
| 미분 불가능 | 하위기울기, 근접 경사법 |
| 미분 불가능하고 비쌈 | 베이지안 최적화, CMA-ES |

## 정리

- 모든 방법은 **방향 + 스텝**. 방향은 $-B_k^{-1}\nabla f$ 에서 $B_k$ 선택의 문제다.
- 경사하강은 조건수에 취약 → **모멘텀·Nesterov 가속**($\kappa\to\sqrt\kappa$, 1차 방법 최적).
- 뉴턴법은 이차 수렴이지만 **비용·부정부호·초기값** 세 문제 → 신뢰영역·정규화·라인서치로 보완.
- **BFGS 는 기울기 변화로 헤시안을 추정**(시컨트 조건), **L-BFGS 는 $O(n)$ 메모리**로 대규모에 적용.
- 라인서치는 **Armijo(충분 감소) + 곡률 = Wolfe 조건**. 실전은 백트래킹.
- 종료는 상대 기준 + 최대 반복.
- 스텝은 고정·라인서치·신뢰영역 중 하나다. 방향만큼 보폭도 수렴을 가른다.
- L-BFGS 는 최근 몇 쌍의 기울기만 보관해 대규모에서 준뉴턴을 살린다.
