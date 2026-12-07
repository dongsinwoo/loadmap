---
id: mc-gradient
title: "기울기와 방향도함수"
level: core
minutes: 36
tags: ["gradient", "방향도함수", "경사하강"]
prereq: [mc-chain-rule]
summary: "기울기는 '가장 가파른 방향'이고 등위면의 법선이다"
---

> $\nabla f$ 는 편도함수를 그냥 모아놓은 것이 아니다. **가장 가파르게 증가하는 방향을 가리키는 벡터**이며, 동시에 **등위면에 수직**이다. 이 두 성질이 경사하강법과 라그랑주 승수법의 근거다.

## 기울기 벡터

$$\nabla f = \left(\frac{\partial f}{\partial x_1},\dots,\frac{\partial f}{\partial x_n}\right)$$

성분은 편도함수지만, **벡터로 묶는 순간 방향과 크기라는 새로운 의미**가 생긴다.

## 방향도함수

단위벡터 $\mathbf{u}$ 방향의 변화율:

$$D_\mathbf{u}f(\mathbf{a}) = \lim_{h\to0}\frac{f(\mathbf{a}+h\mathbf{u})-f(\mathbf{a})}{h}$$

$f$ 가 미분가능하면 연쇄법칙으로

$$\boxed{D_\mathbf{u}f = \nabla f\cdot\mathbf{u}}$$

**모든 방향의 변화율이 기울기 하나에 들어 있다.** $\mathbf{u}=\mathbf{e}_i$ 로 두면 편도함수가 나오므로, 편미분은 방향도함수의 특수한 경우다.

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcg1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mcg1b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="mcg1a" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<text x="200" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">D_u f = ∇f · u = ||∇f|| cosθ</text>
<line x1="112" y1="118" x2="288" y2="118" stroke="#9AAAB8"/><line x1="200" y1="206" x2="200" y2="30" stroke="#9AAAB8"/>
<circle cx="200" cy="118" r="70" fill="none" stroke="#E1E7EC"/>
<line x1="200" y1="118" x2="283" y2="94" stroke="#1F8A4C" stroke-width="2.4" marker-end="url(#mcg1g)"/>
<text x="286" y="87" font-size="12" fill="#166B3A">∇f</text>
<line x1="200" y1="118" x2="229" y2="54" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#mcg1b)"/>
<text x="237" y="54" font-size="12" fill="#3D4A8C">u</text>
<text x="228" y="110" font-size="11" fill="#8A4B12">θ</text>
<rect x="420" y="50" width="230" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="535" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">θ=0  최대 증가</text><text x="535" y="90" text-anchor="middle" font-size="10" fill="#166B3A">+||∇f||</text>
<rect x="420" y="118" width="230" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="535" y="143" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">θ=π  최대 감소</text><text x="535" y="158" text-anchor="middle" font-size="10" fill="#D6455D">경사하강 −∇f</text>
<text x="340" y="204" text-anchor="middle" font-size="11" fill="#22303C">u 는 반드시 단위벡터. 길이 2 를 넣으면 변화율이 두 배로 부풀려진다</text>
</svg>
<figcaption>방향도함수는 기울기를 그 방향에 정사영한 값이다. 모든 방향의 변화율이 ∇f 하나 안에 들어 있고, 축 방향이 편미분이다. 최댓값은 ‖∇f‖, 최솟값은 그 반대, 등위면 방향은 0 이다. u 를 정규화하지 않는 것이 가장 흔한 실수다.</figcaption>
</figure>



> **주의**: $\mathbf{u}$ 는 **단위벡터**(길이가 1 인 벡터)여야 한다. 방향만 묻는 것이지 얼마나 멀리 가는지를 묻는 게 아니기 때문이다. 길이가 2 인 벡터를 넣으면 변화율이 두 배로 부풀려진다. 주어진 방향벡터를 자기 길이로 나눠 **정규화**하는 것을 빠뜨리는 것이 가장 흔한 실수다.

## 최대 증가 방향

코시-슈바르츠에 의해

$$D_\mathbf{u}f = \nabla f\cdot\mathbf{u} = \|\nabla f\|\|\mathbf{u}\|\cos\theta = \|\nabla f\|\cos\theta$$

| $\theta$ | 방향 | 변화율 |
|---|---|---|
| $0$ | $\nabla f$ 방향 | $+\|\nabla f\|$ — **최대 증가** |
| $\pi$ | $-\nabla f$ 방향 | $-\|\nabla f\|$ — **최대 감소** |
| $\pi/2$ | 수직 | $0$ — **등위면 방향** |

> **$\nabla f$ 는 가장 가파른 오르막 방향, 크기는 그 경사도.**
> **$-\nabla f$ 는 가장 가파른 내리막** — 이것이 경사하강법이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcg2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mcg2b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker></defs>
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">∇f 는 등위선에 수직 · 가장 가파른 오르막</text>
<ellipse cx="340" cy="112" rx="90" ry="50" fill="none" stroke="#3D4A8C" stroke-width="1.3"/><ellipse cx="340" cy="112" rx="64" ry="36" fill="none" stroke="#3D4A8C" stroke-width="1.3"/><ellipse cx="340" cy="112" rx="38" ry="22" fill="none" stroke="#3D4A8C" stroke-width="1.3"/>
<line x1="340" y1="112" x2="340" y2="44" stroke="#1F8A4C" stroke-width="2.4" marker-end="url(#mcg2g)"/>
<text x="352" y="56" font-size="12" fill="#166B3A">∇f</text>
<line x1="250" y1="112" x2="430" y2="112" stroke="#3D4A8C" stroke-width="2" marker-end="url(#mcg2b)"/>
<text x="438" y="108" font-size="11" fill="#3D4A8C">등위선 접선</text>
<circle cx="340" cy="112" r="3.5" fill="#22303C"/>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">접함 ⇒ ∇f · r′ = 0. 물이 흐르는 방향은 −∇f</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">접평면·법선·라그랑주 ∇f ∥ ∇g 가 전부 이 한 줄에서 나온다</text>
</svg>
<figcaption>기울기는 등위면에 수직이다. 등위선 위를 걸으면 함수값이 안 변하므로 ∇f와 접선의 내적이 0 이다. 그래서 ∇f 가 가장 가파른 오르막이고, −∇f 가 경사하강이며, 제약 최적화에서 등고선과 제약면이 접할 조건이 ∇f ∥ ∇g 가 된다.</figcaption>
</figure>



$$\mathbf{x}_{k+1}=\mathbf{x}_k-\alpha\nabla f(\mathbf{x}_k)$$

## 기울기는 등위면에 수직이다

등위집합 $f(\mathbf{x})=c$ 위의 곡선 $\mathbf{r}(t)$ 를 잡으면 $f(\mathbf{r}(t))=c$ 이고, 양변을 미분하면

$$\nabla f\cdot\mathbf{r}'(t)=0$$

$\mathbf{r}'$ 은 등위면의 접벡터이므로 **$\nabla f \perp$ 등위면**. □

### 활용

- **접평면**: 등위면 $F=c$ 의 $\mathbf{p}$ 에서의 접평면은 $\nabla F(\mathbf{p})\cdot(\mathbf{x}-\mathbf{p})=0$
- **법선벡터**: 곡면의 법선이 곧 $\nabla F$
- **라그랑주 승수**: 제약 최적화에서 $\nabla f \parallel \nabla g$ 조건의 기하적 근거 (다음 챕터)
- **등고선 지도**: 물이 흐르는 방향은 등고선에 수직 = $-\nabla f$ 방향

## 경사하강법의 실제

### 학습률 문제

$$\mathbf{x}_{k+1}=\mathbf{x}_k-\alpha\nabla f$$

- $\alpha$ 가 너무 작으면 → 느림
- $\alpha$ 가 너무 크면 → 발산

여기서 **$L$-smooth** 란 기울기가 급격히 변하지 않는다는 조건이다. 즉 두 점의 기울기 차이가 두 점 사이 거리의 $L$ 배를 넘지 않는다는 뜻(**립시츠 조건**)이며, 함수가 얼마나 심하게 휘어질 수 있는지의 상한이 $L$ 이다. 이때 $\alpha < 2/L$ 이어야 수렴한다. 많이 휘는 함수일수록 조금씩 움직여야 한다는 상식이 식으로 나온 것이다. $L$ 은 헤시안의 최대 고유값이므로, **가장 곡률이 큰 방향 하나가 학습률 상한을 결정**한다.

### 지그재그 — 조건수의 저주

등위면이 길쭉한 타원이면($\kappa$ 가 큼) 기울기가 **골짜기 바닥을 향하지 않고 벽면을 향한다.** 그래서 좁은 방향으로 진동하며 긴 방향으로는 거의 못 나아간다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcg3r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="mcg3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">κ 큼 · 지그재그</text>
<ellipse cx="170" cy="108" rx="150" ry="36" fill="none" stroke="#B7791F" stroke-width="1.2"/><ellipse cx="170" cy="108" rx="110" ry="26" fill="none" stroke="#B7791F" stroke-width="1.2"/><ellipse cx="170" cy="108" rx="70" ry="16" fill="none" stroke="#B7791F" stroke-width="1.2"/><ellipse cx="170" cy="108" rx="36" ry="8" fill="none" stroke="#B7791F" stroke-width="1.2"/>
<path d="M300,78 L 268,138 L 236,80 L 206,132 L 176,86 L 152,122 L 170,108" fill="none" stroke="#D6455D" stroke-width="2" marker-end="url(#mcg3r)"/>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">원으로 바꾸면 곧장</text>
<ellipse cx="510" cy="108" rx="70" ry="70" fill="none" stroke="#1F8A4C" stroke-width="1.2"/><ellipse cx="510" cy="108" rx="48" ry="48" fill="none" stroke="#1F8A4C" stroke-width="1.2"/><ellipse cx="510" cy="108" rx="28" ry="28" fill="none" stroke="#1F8A4C" stroke-width="1.2"/>
<line x1="572" y1="70" x2="518" y2="104" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#mcg3g)"/>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">기울기가 골짜기 바닥이 아니라 벽면을 향한다</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">모멘텀·Adam·뉴턴·배치정규화는 전부 이 조건수 문제의 대응책</text>
</svg>
<figcaption>조건수의 저주. 등위선이 길쭉하면 기울기는 긴 축이 아니라 짧은 축(벽면)을 가리켜 지그재그로 진동한다. 수렴률은 ((κ−1)/(κ+1))ᵏ. 모멘텀은 진동을 상쇄하고, Adam은 축별 학습률을 맞추며, 뉴턴법은 등위면을 원으로 만든다. 전부 같은 병의 다른 약이다.</figcaption>
</figure>



$$\text{수렴률} \le \left(\frac{\kappa-1}{\kappa+1}\right)^k, \qquad \kappa=\frac{\lambda_{\max}}{\lambda_{\min}}$$

**해결책 계보**:

| 방법 | 아이디어 |
|---|---|
| 모멘텀 | 이전 이동을 관성처럼 이어받는다. 매번 방향이 뒤집히는 진동 성분은 서로 상쇄되고 골짜기를 따라가는 성분만 누적된다. $\kappa\to\sqrt\kappa$ |
| Nesterov | 관성으로 이동할 지점을 **미리 내다보고** 거기서 기울기를 재, 지나칠 상황을 앞당겨 감지한다 |
| **AdaGrad/RMSProp/Adam** | 좌표마다 지금까지의 기울기 크기를 기억해 두고, 많이 흔들린 축에는 작은 학습률을 준다. 축별로 눈금을 다시 매기는 **대각 전처리**에 해당 |
| 뉴턴법 | $H^{-1}\nabla f$ — 등위면을 원으로 만듦 |
| 배치 정규화 | 각 층 입력의 평균과 분산을 맞춰 축들의 스케일 차이를 없앤다 |

**전부 조건수 문제에 대한 대응**이라는 관점으로 묶어서 이해하면 각 기법이 왜 나왔는지가 분명해진다.

### 기울기가 0인 곳 — 임계점

$\nabla f=\mathbf{0}$ 인 점, 즉 어느 축으로도 기울기가 없는 평평한 지점이 극소·극대·안장점의 후보이며 이를 **임계점(critical point)** 이라 한다. 어느 쪽인지는 헤시안 고유값의 부호가 결정하는데, 고차원에서는 **안장점이 압도적으로 많다.** 극소점이 되려면 $n$개 고유값이 **전부** 양수여야 하는데, 부호가 반반이라 치면 그럴 확률이 $2^{-n}$ 이기 때문이다. 방향이 백만 개면 그중 하나라도 내리막인 쪽이 거의 확실하다. 딥러닝 최적화의 주적이 국소최소가 아니라 안장점이라는 관찰이 여기서 나온다.

## 기울기의 다른 얼굴들

### 발산과 회전 (7~8장 예고)

$\nabla$ 를 연산자 $\left(\frac{\partial}{\partial x},\frac{\partial}{\partial y},\frac{\partial}{\partial z}\right)$ 로 보면 세 가지 연산이 나온다.

| 연산 | 형태 | 입출력 | 의미 |
|---|---|---|---|
| 기울기 | $\nabla f$ | 스칼라→벡터 | 최대 증가 방향 |
| 발산 | $\nabla\cdot\mathbf{F}$ | 벡터→스칼라 | 샘/싱크의 세기 |
| 회전 | $\nabla\times\mathbf{F}$ | 벡터→벡터 | 소용돌이 |
| 라플라시안 | $\nabla^2f=\nabla\cdot\nabla f$ | 스칼라→스칼라 | 주변 평균과의 차이 |

**발산(divergence)** 은 그 점에서 무언가가 솟아나는지(샘) 빨려 들어가는지(싱크)를 재고, **회전(curl)** 은 그 자리에 작은 바람개비를 두면 돌아갈지를 잰다. **라플라시안**은 "그 점의 값이 주변 평균보다 얼마나 높은가"를 재는 연산자로, 값이 주변보다 높으면 낮은 쪽으로 흘러나가려는 경향을 나타낸다. 열이 퍼지고 물감이 번지는 현상이 전부 이 형태로 기술되며, 열방정식·확산·이미지 처리(급격히 변하는 자리를 찾는 엣지 검출)·그래프 라플라시안까지 이어지는 핵심 연산자다.

### 기울기 벡터장은 보존장이다

$\mathbf{F}=\nabla f$ 인 벡터장은 **보존장**이며, 선적분이 경로에 무관하다. 7장에서 다룬다.

## 정리

- $D_\mathbf{u}f=\nabla f\cdot\mathbf{u}$ — **모든 방향의 변화율이 기울기 하나에** 들어 있다 ($\mathbf{u}$ 는 단위벡터).
- $\nabla f$ = 최대 증가 방향, $\|\nabla f\|$ = 그 경사도, $-\nabla f$ = 경사하강 방향.
- **$\nabla f \perp$ 등위면** — 접평면·법선·라그랑주 승수의 근거.
- 경사하강의 속도는 **조건수**가 지배한다. 모멘텀·Adam·뉴턴법·배치정규화가 모두 이 문제의 대응책.
- $\nabla$ 연산자에서 발산·회전·라플라시안이 파생된다.
- 학습률 상한은 헤시안 최대 고유값 L 이 정한다. 많이 휘는 함수일수록 조금씩 움직여야 한다.
- 고차원 임계점은 거의 안장이다. 극소가 되려면 고유값 n 개가 전부 양수여야 한다.
