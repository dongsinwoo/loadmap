---
id: la-quadratic-form
title: "이차형식과 최적화"
level: advanced
minutes: 34
tags: ["이차형식", "헤시안", "주축정리"]
prereq: [la-spectral-theorem]
summary: "곡면의 모양은 고유값이 결정한다 — 극소·극대·안장점 판정"
---

> $f(\mathbf{x})=\mathbf{x}^TA\mathbf{x}$ 는 다변수 함수의 **이차 근사**다. 테일러 전개의 2차 항이 정확히 이 꼴이므로, 이 형식의 모양을 읽을 수 있으면 임의의 매끄러운 함수의 임계점을 판정할 수 있다.

## 이차형식

**이차형식(quadratic form)** 이란 모든 항이 정확히 2차인 다항식이다. $x^2$, $xy$, $y^2$ 은 되지만 $x$ 나 상수는 없다. 어떤 이차형식이든 행렬 하나로 적을 수 있다.

$$Q(\mathbf{x}) = \mathbf{x}^TA\mathbf{x} = \sum_{i,j}a_{ij}x_ix_j$$

$A$ 는 **대칭으로 잡아도 일반성을 잃지 않는다**. 비대칭 부분은 $\mathbf{x}^TA\mathbf{x}$ 에 기여하지 않기 때문이다.

$$\mathbf{x}^TA\mathbf{x} = \mathbf{x}^T\left(\frac{A+A^T}{2}\right)\mathbf{x}$$

### 예

$$Q(x,y) = 2x^2+6xy+5y^2 \implies A=\begin{bmatrix}2&3\\3&5\end{bmatrix}$$

교차항 계수를 **반씩 나눠** 비대각에 넣는다. 이 변환이 손계산에서 가장 자주 틀리는 부분이다.

## 주축 정리 (Principal Axis Theorem)

$A=Q\Lambda Q^T$ 이므로, $\mathbf{y}=Q^T\mathbf{x}$ 로 좌표를 바꾸면

$$Q(\mathbf{x}) = \mathbf{y}^T\Lambda\mathbf{y} = \lambda_1y_1^2+\lambda_2y_2^2+\cdots+\lambda_ny_n^2$$

**교차항이 사라진다.**

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="110" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">λ₁,λ₂ &gt; 0 타원 · 극소</text>
<ellipse cx="110" cy="110" rx="70" ry="40" fill="#E7F5EC" stroke="#1F8A4C" transform="rotate(-25 110 110)"/>
<text x="340" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">부호 다름 쌍곡선 · 안장</text>
<path d="M270,70 Q 340,110 410,70" fill="none" stroke="#D6455D" stroke-width="2"/>
<path d="M270,150 Q 340,110 410,150" fill="none" stroke="#D6455D" stroke-width="2"/>
<text x="570" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">λ₁,λ₂ &lt; 0 타원 · 극대</text>
<ellipse cx="570" cy="110" rx="70" ry="40" fill="#E4E8F8" stroke="#3D4A8C" transform="rotate(25 570 110)"/>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">주축 정리: y = Qᵀx 로 바꾸면 교차항이 사라지고 Q = Σ λᵢ yᵢ²</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">축 방향 = 고유벡터, 축 길이 ∝ 1/√λ. λ 가 크면 그 방향으로 가파르고 좁다</text>
</svg>
<figcaption>이차형식의 등위집합 모양은 고유값 부호가 정한다. 둘 다 양수면 타원(극소), 둘 다 음수면 뒤집힌 타원(극대), 부호가 섞이면 쌍곡선(안장), 하나가 0 이면 퇴화. 주축 정리로 교차항을 없애면 이 판정이 끝난다. 테일러 2차 항이 이 꼴이므로 임의의 매끄러운 함수의 임계점 판정이 된다.</figcaption>
</figure>

고유벡터 방향을 축으로 삼으면 이차형식은 순수한 제곱합이 되고, 그 축을 **주축**이라 한다.

### 등위집합의 모양

**등위집합(level set)** 이란 함수값이 같은 점들을 모아 놓은 것으로, 지도의 등고선에 해당한다. $Q(\mathbf{x})=c$ 라는 이 등고선의 모양이 고유값 부호로 결정된다.

| 고유값 부호 (2D) | 등위곡선 | 임계점 |
|---|---|---|
| $\lambda_1,\lambda_2>0$ | 타원 | **극소점** |
| $\lambda_1,\lambda_2<0$ | 타원 | **극대점** |
| 부호가 다름 | 쌍곡선 | **안장점** |
| 하나가 0 | 평행선 (퇴화) | 판정 불가 |

타원의 **축 방향은 고유벡터**, **축 길이는 $1/\sqrt{\lambda_i}$ 에 비례**한다. 고유값이 크면 그 방향으로 가파르고 좁다.

## 다변수 함수의 임계점 판정

$f:\mathbb{R}^n\to\mathbb{R}$ 의 임계점 $\mathbf{x}_0$($\nabla f=\mathbf{0}$) 근처에서 **테일러 전개**하면 — 여기서 테일러 전개란 함수를 한 점 근처에서 다항식으로 근사하는 것으로, 1차항은 기울기, 2차항은 휘어진 정도를 담는다 —

$$f(\mathbf{x}_0+\mathbf{h}) \approx f(\mathbf{x}_0)+\underbrace{\nabla f(\mathbf{x}_0)^T\mathbf{h}}_{=0}+\frac{1}{2}\mathbf{h}^TH\mathbf{h}$$

$H$ 는 **헤시안**(이계 편도함수 행렬)이고, 클레로 정리에 의해 **대칭**이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">임계점 ∇f=0</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">1차로 안 보임</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">헤시안 H</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">2차 항 = xᵀ H x</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">H 의 고유값</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">극소·극대·안장</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">교차항 계수는 반씩 나눠 비대각에 넣는다 — 손계산 최고 빈도 실수</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">비대칭 부분은 xᵀAx 에 기여하지 않으므로 A 를 대칭으로 잡아도 된다</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">뉴턴법은 이 이차 근사의 꼭짓점으로 한 번에 점프한다</text>
</svg>
<figcaption>다변수 임계점 판정은 헤시안이라는 이차형식의 판정이다. ∇f=0 인 점에서 2차 항 xᵀHx 의 고유값 부호가 극소·극대·안장을 가른다. 교차항은 반씩 나눠 대칭행렬을 만들고, 뉴턴법은 그 이차 근사의 꼭짓점으로 점프하는 알고리즘이다.</figcaption>
</figure>



$$H_{ij}=\frac{\partial^2f}{\partial x_i\partial x_j}$$

| 헤시안 | 판정 |
|---|---|
| 양정치 (모든 $\lambda>0$) | 극소점 |
| 음정치 (모든 $\lambda<0$) | 극대점 |
| 부정부호 (부호 혼재) | **안장점** |
| 반정치 (0 포함) | 판정 불가 — 고차항 필요 |

1변수의 $f''>0 \Rightarrow$ 극소 판정을 $n$차원으로 일반화한 것이다.

### 2×2 빠른 판정

$$\det H = \lambda_1\lambda_2, \qquad \text{tr}\,H = \lambda_1+\lambda_2$$

- $\det H>0$ 이고 $\text{tr}H>0$ → 극소
- $\det H>0$ 이고 $\text{tr}H<0$ → 극대
- $\det H<0$ → **안장점** (고유값 부호가 다름)
- $\det H=0$ → 판정 불가

고유값을 실제로 구하지 않고도 판정된다.

## 최적화 알고리즘과의 연결

### 경사하강의 수렴 속도

$f(\mathbf{x})=\tfrac12\mathbf{x}^TA\mathbf{x}$ ($A$ 는 PD)에 대해 최적 스텝 경사하강의 수렴률은

$$\frac{\|\mathbf{x}_{k+1}-\mathbf{x}^*\|}{\|\mathbf{x}_k-\mathbf{x}^*\|} \le \frac{\kappa-1}{\kappa+1}, \qquad \kappa=\frac{\lambda_{\max}}{\lambda_{\min}}$$

**조건수가 크면(길쭉한 골짜기) 지그재그로 아주 느리게 수렴한다.**

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="28" text-anchor="middle" font-size="12" fill="#22303C">최적화에서 헤시안이 PD 면 그 점은 확실한 극소</text>
<rect x="20" y="50" width="200" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">PD 헤시안</text><text x="120" y="90" text-anchor="middle" font-size="10" fill="#166B3A">어느 쪽으로도 올라감</text>
<rect x="240" y="50" width="200" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="340" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">부정 헤시안</text><text x="340" y="90" text-anchor="middle" font-size="10" fill="#D6455D">내려가는 방향 존재</text>
<rect x="460" y="50" width="200" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">PSD 헤시안</text><text x="560" y="90" text-anchor="middle" font-size="10" fill="#8A4B12">평평한 방향 · 판정 보류</text>
<text x="340" y="134" text-anchor="middle" font-size="10.5" fill="#5E6B78">제약 최적화의 KKT 2차 조건도 같은 이차형식을 접평면 위에서 본다</text>
<text x="340" y="158" text-anchor="middle" font-size="10.5" fill="#166B3A">머신러닝 손실의 헤시안이 PD 에 가까울수록 최적화가 잘 된다</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#8A4B12">안장점이 딥러닝에 흔한 이유: 고차원에서 부호가 섞일 확률이 크다</text>
</svg>
<figcaption>최적화와 이차형식. 헤시안이 PD 면 그 점은 극소고 뉴턴 스텝이 안전하다. 부정부호면 내려가는 방향이 있어 안장이고, 고차원일수록 고유값 부호가 섞일 확률이 커 딥러닝 손실 지형에 안장점이 흔하다. PSD 는 평평한 방향이 남아 판정을 보류한다.</figcaption>
</figure>

등고선이 가늘고 긴 타원이면 기울기가 골짜기를 따라 앞으로가 아니라 벽을 향해 옆으로 가리키기 때문이다. 결국 좌우 벽을 오가며 조금씩만 전진하게 된다. $\kappa=100$ 이면 한 스텝마다 오차가 0.98배로만 줄어 거의 진전이 없다.

이 문제의 해결책들이 전부 여기서 나온다.

- **전처리(preconditioning)**: 축의 눈금을 다시 매겨 길쭉한 골짜기를 둥글게 펴는 것. $\kappa$ 가 줄어든다
- **모멘텀**: 이전 스텝의 이동을 관성처럼 이어받는 방식. 좌우로 오가는 성분은 방향이 매번 뒤집혀 서로 상쇄되고, 골짜기를 따라가는 성분은 계속 같은 방향이라 누적된다 ($\kappa \to \sqrt\kappa$)
- **뉴턴법**: $H^{-1}$ 을 곱해 등위면을 **원으로** 만든다 ⟹ 조건수 1

$$\mathbf{x}_{k+1}=\mathbf{x}_k-H^{-1}\nabla f$$

뉴턴법이 빠른 이유가 "곡률을 반영해서"가 아니라 **"좌표계를 구형으로 바꿔서"** 라고 이해하면 정확하다.

### 신뢰영역과 정규화

$H$ 가 부정부호면 뉴턴 방향이 오히려 함수를 키울 수 있다. 그래서 실무에서는

$$(H+\mu I)\mathbf{d}=-\nabla f$$

로 고유값을 $\mu$ 만큼 밀어 올려 양정치로 만든다(레벤버그-마쿼트). 여기서 **신뢰영역(trust region)** 이란 "이차 근사가 믿을 만한 범위"를 정해 두고 그 안에서만 이동하는 전략인데, $\mu$ 를 키우는 것이 곧 그 반경을 좁히는 것에 해당한다. $\mu$ 가 크면 스텝이 짧아져 경사하강에 가까워지고, 작으면 뉴턴법에 가까워진다. 릿지 회귀의 $(A^TA+\lambda I)$ 와 **정확히 같은 조작**이다.

## 응용 — 주성분과 분산

공분산 행렬 $\Sigma$ 에 대해 단위벡터 $\mathbf{u}$ 방향의 분산은

$$\text{Var}(\mathbf{u}^TX) = \mathbf{u}^T\Sigma\mathbf{u}$$

레일리 몫 그 자체다. 따라서

$$\max_{\|\mathbf{u}\|=1}\mathbf{u}^T\Sigma\mathbf{u} = \lambda_{\max}, \quad \text{달성점} = \mathbf{q}_{\max}$$

**"분산이 최대인 방향 = 최대 고유벡터"** — PCA 의 제1주성분이다. 두 번째 주성분은 첫 번째와 직교한다는 제약 아래 같은 문제를 풀면 $\lambda_2$ 의 고유벡터가 된다.

## 그 밖의 등장처

- **관성 텐서** (동역학): 물체를 어느 축으로 돌리기가 얼마나 어려운지를 담은 행렬이다. 주축이 관성 주축, 고유값이 주관성모멘트이며, 이 축으로 돌리면 흔들림 없이 안정적으로 회전한다
- **응력 텐서** (재료역학): 재료 내부의 힘 상태를 담은 행렬로, 고유값이 **주응력**(그 점에서 가장 크게 당기거나 누르는 힘의 크기), 고유벡터가 그 힘의 방향이다. 파괴가 어느 방향에서 시작될지를 알려 준다
- **리아푸노프 안정성**: $V=\mathbf{x}^TP\mathbf{x}$ 가 에너지 함수이려면 $P$ 가 PD
- **선형판별분석(LDA)**: 클래스끼리는 멀고 클래스 안에서는 뭉치도록 사영 방향을 찾는 기법으로, 그 비율이 레일리 몫 형태라 고유값 문제로 풀린다

## 정리

- 이차형식 $\mathbf{x}^TA\mathbf{x}$ 에서 $A$ 는 대칭으로 잡는다 (교차항 계수를 반으로 나눠 배치).
- **주축 정리**: 고유벡터 좌표계에서 교차항이 사라지고 $\sum\lambda_iy_i^2$ 이 된다.
- 등위면 모양과 임계점 성격은 **고유값의 부호**가 결정한다. 헤시안이 그 역할.
- 2×2 는 $\det H$, $\text{tr}H$ 만으로 판정 가능.
- 조건수 $\kappa=\lambda_{\max}/\lambda_{\min}$ 가 경사하강 속도를 지배 → 전처리·모멘텀·뉴턴법의 존재 이유.
- 레일리 몫 최대화 = 최대 고유벡터 = **PCA 제1주성분**. 관성/응력 텐서의 주축도 같은 구조.
- 등위집합: 타원(극소) · 쌍곡선(안장) · 퇴화. 축 길이 $\propto 1/\sqrt{\lambda}$.
- 헤시안 PD 가 극소 판정. 고차원일수록 안장점이 흔하다.
