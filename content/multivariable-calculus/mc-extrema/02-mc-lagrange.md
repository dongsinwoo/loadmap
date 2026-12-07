---
id: mc-lagrange
title: "라그랑주 승수법과 KKT"
level: advanced
minutes: 38
tags: ["라그랑주승수", "제약최적화", "KKT"]
prereq: [mc-extrema]
summary: "제약이 있으면 기울기가 0이 아니라 '평행'해야 한다"
---

> 제약이 없으면 $\nabla f=\mathbf{0}$ 이 조건이었다. 제약이 있으면 최적점에서 기울기가 0일 필요가 없다 — 대신 **제약면의 법선과 평행**해야 한다. 이 기하적 통찰이 라그랑주 승수법이고, 부등식으로 확장하면 KKT 조건이 된다.

## 기하적 직관

문제: $g(\mathbf{x})=0$ 위에서 $f(\mathbf{x})$ 를 최대화.

제약 곡선을 따라 걸으면서 $f$ 의 등고선을 지나간다고 상상하자.

- 등고선을 **가로지르고 있다면** → 아직 더 좋아질 수 있다 (계속 걸으면 $f$ 가 증가)
- 등고선과 **접했다면** → 그 방향으로 더 가도 $f$ 가 늘지 않는다 → **최적**

접한다는 것은 두 곡선의 법선이 같은 직선 위에 있다는 뜻이고, $\nabla f$ 는 $f$ 의 등고선에, $\nabla g$ 는 제약 곡선에 각각 수직이므로 둘이 평행해야 한다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mlg1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mlg1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="mlg1b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker></defs>
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">최적 = 등고선이 제약 곡선에 접할 때</text>
<ellipse cx="250" cy="112" rx="80.5" ry="70" fill="none" stroke="#3D4A8C" stroke-width="1.25"/><ellipse cx="250" cy="112" rx="57.49999999999999" ry="50" fill="none" stroke="#3D4A8C" stroke-width="1.25"/><ellipse cx="250" cy="112" rx="36.8" ry="32" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.25"/>
<circle cx="250" cy="112" r="74" fill="none" stroke="#1F8A4C" stroke-width="2.2"/>
<circle cx="324" cy="112" r="5" fill="#D6455D"/>
<line x1="324" y1="104" x2="430" y2="104" stroke="#D6455D" stroke-width="2.2" marker-end="url(#mlg1r)"/>
<text x="438" y="100" font-size="12" fill="#D6455D">∇f</text>
<line x1="324" y1="120" x2="400" y2="120" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#mlg1g)"/>
<text x="408" y="136" font-size="12" fill="#166B3A">∇g</text>
<text x="530" y="108" font-size="12" fill="#22303C">∇f = λ ∇g</text>
<text x="530" y="128" font-size="10.5" fill="#5E6B78">평행 · 같은 법선</text>
<text x="340" y="204" text-anchor="middle" font-size="11" fill="#22303C">가로지르면 아직 더 좋아질 수 있다. 접해야 멈춘다</text>
<text x="340" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">초록 = 제약 g=0 · 파랑 = f 등고선</text>
</svg>
<figcaption>라그랑주 승수의 기하. 제약 곡선을 따라 걸으며 목적함수 등고선을 가로지르면 아직 값이 변한다. 등고선과 제약이 접하는 순간 그 방향으로는 더 나아갈 이득이 없다. 접한다는 것은 두 법선 ∇f 와 ∇g 가 평행하다는 뜻이고, 그 비례상수가 승수 λ 다.</figcaption>
</figure>



$$\boxed{\nabla f = \lambda\nabla g}$$

여기서 $\lambda$ 를 **라그랑주 승수(Lagrange multiplier)** 라 한다. 두 벡터가 평행하다는 것은 방향만 같고 길이는 다를 수 있다는 뜻이므로, 그 길이 차이를 메우는 비례상수가 필요한데 그것이 $\lambda$ 다. 단순한 보조 변수처럼 보이지만 뒤에서 보듯 그 자체로 중요한 의미를 갖는다.

## 절차

$$\mathcal{L}(\mathbf{x},\lambda)=f(\mathbf{x})-\lambda g(\mathbf{x})$$

$$\nabla_\mathbf{x}\mathcal{L}=\mathbf{0}, \qquad \frac{\partial\mathcal{L}}{\partial\lambda}=-g(\mathbf{x})=0$$

미지수 $n+1$ 개($\mathbf{x}$ 의 성분 $n$ 개와 $\lambda$), 식도 $n+1$ 개다. **제약을 자동으로 포함하는 것이 라그랑주 함수의 장점**이다. $\lambda$ 로 미분하면 제약식 $g=0$ 이 그대로 튀어나오므로, 제약 있는 문제를 제약 없는 문제 하나로 바꿔 놓은 셈이 된다.

### 예제 — 최대 넓이

둘레 $2x+2y=P$ 인 직사각형 중 넓이 $A=xy$ 최대인 것.

$$\nabla A=(y,x), \quad \nabla g=(2,2)$$

$$y=2\lambda,\ x=2\lambda \implies x=y$$

**정사각형**. 대칭성으로 예상되는 답이 계산으로 확인된다.

### 예제 — 레일리 몫 (선형대수와의 연결)

$\|\mathbf{x}\|=1$ 제약 아래 $f=\mathbf{x}^TA\mathbf{x}$ 최대화 ($A$ 대칭).

$$\nabla f = 2A\mathbf{x}, \qquad \nabla g = 2\mathbf{x}$$

$$A\mathbf{x}=\lambda\mathbf{x}$$

**고유값 방정식이 그대로 나온다!** 그리고 최댓값은 $\mathbf{x}^TA\mathbf{x}=\lambda\mathbf{x}^T\mathbf{x}=\lambda$ 이므로 $\lambda_{\max}$ 다.

> 선형대수에서 "레일리 몫의 최댓값이 최대 고유값"이라고 했던 것이 라그랑주 승수법의 결과였다. **PCA 가 고유값 문제인 이유**가 여기서 완결된다.

## 제약이 여러 개

$$g_1=\cdots=g_m=0 \implies \nabla f=\sum_{i=1}^m\lambda_i\nabla g_i$$

**$\nabla f$ 가 제약들의 법선이 만드는 공간 안에 있어야 한다.**

**정칙성 조건(constraint qualification)** 이란 이 방법이 통하기 위해 제약들이 갖춰야 할 최소한의 조건이다. 대표적인 것이 최적점에서 $\nabla g_i$ 들이 일차독립이어야 한다는 **LICQ** 인데, 제약들이 서로 겹쳐 법선이 종속이면 "법선들이 만드는 방향"이 제대로 펼쳐지지 않아 $\nabla f$ 를 표현할 수 없게 되고 방법이 실패한다. 같은 제약을 두 번 적어 넣은 경우를 생각하면 된다.

## 승수 $\lambda$ 의 의미 — 그림자 가격

제약을 $g(\mathbf{x})=c$ 로 바꾸면

$$\boxed{\frac{df^*}{dc}=\lambda}$$

**$\lambda$ 는 제약을 한 단위 완화했을 때 최적값이 얼마나 좋아지는가**를 뜻한다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">제약 g=c</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">자원이 c 만큼</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">λ = df*/dc</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">한 단위 완화의 이득</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">λ=0 이면</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">그 제약은 무의미</text>
<text x="340" y="138" text-anchor="middle" font-size="11" fill="#22303C">경제학의 그림자 가격 · 릿지 λ · 구속력의 크기가 같은 숫자</text>
<text x="340" y="162" text-anchor="middle" font-size="10.5" fill="#5E6B78">t 를 줄이면(공을 조이면) 대응되는 벌점 λ 가 커진다</text>
<text x="340" y="184" text-anchor="middle" font-size="10.5" fill="#166B3A">제약 형태 ‖x‖²≤t 와 벌점 형태 λ‖x‖² 가 승수로 연결된다</text>
</svg>
<figcaption>승수 λ 는 보조 변수가 아니라 그림자 가격이다. 제약을 한 단위 완화했을 때 최적값이 얼마나 좋아지는가다. λ=0 이면 그 제약은 있으나 마나다. 릿지 회귀에서 공 제약 ‖x‖²≤t 와 벌점 λ‖x‖² 가 같은 문제인 이유가 이 대응이고, t를 줄이면 λ가 커진다.</figcaption>
</figure>



- 경제학: **그림자 가격(shadow price)** — 자원 한 단위의 한계가치
- 기계학습: 정규화 강도와 제약 반지름의 대응 (릿지의 $\lambda$)
- 물리: 구속력(constraint force)의 크기

$\lambda=0$ 이면 그 제약은 **무의미**하다(있으나 마나). 이 관찰이 다음의 상보성 조건으로 이어진다.

## 부등식 제약 — KKT 조건

$$\min f(\mathbf{x}) \quad \text{s.t.}\quad g_i(\mathbf{x})\le0,\quad h_j(\mathbf{x})=0$$

$$\mathcal{L}=f+\sum_i\mu_ig_i+\sum_j\lambda_jh_j$$

**KKT 조건** (Karush-Kuhn-Tucker):

| 조건 | 식 | 의미 |
|---|---|---|
| 정상성 | $\nabla f+\sum\mu_i\nabla g_i+\sum\lambda_j\nabla h_j=\mathbf{0}$ | 기울기 균형 |
| 원시 실행가능 | $g_i\le0,\ h_j=0$ | 제약 만족 |
| 쌍대 실행가능 | $\mu_i\ge0$ | **부등식 승수는 음이 아님** |
| **상보 여유** | $\mu_ig_i=0$ | 활성이거나 승수가 0 |

여기서 **원시(primal)** 란 원래 문제의 변수 $\mathbf{x}$ 쪽을, **쌍대(dual)** 란 승수 $\mu,\lambda$ 쪽을 가리킨다. **실행가능(feasible)** 이란 제약을 어기지 않는다는 뜻이며, **활성(active)** 제약이란 등호가 성립해 실제로 최적점을 붙들고 있는 제약을 말한다.

### 상보 여유의 의미

$$\mu_ig_i=0 \implies \begin{cases} g_i<0 \text{ (비활성)} \implies \mu_i=0\\ \mu_i>0 \implies g_i=0 \text{ (활성, 경계에 붙음)}\end{cases}$$

> **"제약이 실제로 걸리지 않으면 그 승수는 0이다.

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mlg3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mlg3r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">비활성 g&lt;0 → μ=0</text>
<circle cx="170" cy="118" r="70" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.6"/>
<circle cx="170" cy="118" r="5" fill="#3D4A8C"/>
<text x="186" y="106" font-size="11" fill="#3D4A8C">내부 최적</text>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">활성 g=0 → μ&gt;0</text>
<circle cx="510" cy="118" r="70" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.6"/>
<circle cx="580" cy="118" r="5" fill="#D6455D"/>
<line x1="580" y1="118" x2="630" y2="118" stroke="#D6455D" stroke-width="2" marker-end="url(#mlg3r)"/>
<text x="340" y="204" text-anchor="middle" font-size="11" fill="#22303C">상보 여유 μᵢgᵢ=0 : 둘 중 하나는 반드시 0</text>
<text x="340" y="220" text-anchor="middle" font-size="10.5" fill="#5E6B78">SVM 에서 μᵢ&gt;0 인 점만 서포트 벡터 — 나머지 데이터는 해에 기여하지 않는다</text>
</svg>
<figcaption>KKT 상보 여유. 부등식이 실제로 안 걸리면(점이 영역 안) 그 승수는 0 이다. 승수가 양수면 점은 경계에 붙어 있다. 예산이 남으면 그림자 가격이 0 인 것과 같다. SVM이 마진에 붙은 일부 점만 기억하는 이유가 바로 이 조건이다. 볼록 문제에서는 KKT가 곧 전역 최적의 충분조건이다.</figcaption>
</figure>

"** 예산이 남았다면 예산 제약의 그림자 가격은 0이라는 상식과 같다.

### $\mu\ge0$ 인 이유

등식 제약은 양방향으로 막지만 부등식은 **한쪽만** 막는다. 최소화 문제에서 $f$ 를 줄이려는 방향과 제약이 막는 방향이 반대여야 하므로 부호가 정해진다. 등식 제약의 $\lambda$ 는 부호 제한이 없다.

### KKT 의 지위

- **필요조건**: 정칙성 조건 하에서 최적해는 KKT 를 만족한다
- **충분조건**: 문제가 **볼록**이면 KKT 를 만족하는 점은 전역 최적이다

볼록 최적화가 강력한 이유가 이것이다 — KKT 를 푸는 것이 곧 문제를 푸는 것이 된다.

## 응용 사례

### SVM

$$\min \tfrac12\|\mathbf{w}\|^2 \quad\text{s.t.}\quad y_i(\mathbf{w}^T\mathbf{x}_i+b)\ge1$$

여기서 **SVM(서포트 벡터 머신)** 은 두 클래스를 가르는 경계면을 긋되 양쪽 데이터에서 가장 멀리 떨어지도록 긋는 분류기이고, 그 여백을 **마진(margin)** 이라 한다. $\|\mathbf{w}\|$ 를 최소화하는 것이 곧 마진을 최대화하는 것에 해당한다. 상보 여유에 의해 $\mu_i>0$ 인 점은 $y_i(\mathbf{w}^T\mathbf{x}_i+b)=1$ 인 점, 즉 **마진 경계에 딱 붙어 있는 점**뿐이며 이것을 **서포트 벡터**라 부른다.

$$\mathbf{w}=\sum_i\mu_iy_i\mathbf{x}_i$$

나머지 데이터는 $\mu_i=0$ 이라 해에 전혀 기여하지 않는다. **SVM 이 일부 데이터만 기억하는 이유가 상보 여유 조건**이다.

### 릿지 회귀

$$\min\|A\mathbf{x}-\mathbf{b}\|^2 \quad\text{s.t.}\quad \|\mathbf{x}\|^2\le t$$

라그랑주 형태로 바꾸면

$$\min\|A\mathbf{x}-\mathbf{b}\|^2+\lambda\|\mathbf{x}\|^2$$

**제약 형태와 벌점 형태가 승수를 통해 대응**된다. $t$ 를 줄이면 $\lambda$ 가 커진다. 라쏘도 $L_1$ 노름으로 같은 구조다.

### 최대 엔트로피

**엔트로피(entropy)** 란 확률분포가 얼마나 퍼져 있는지, 곧 불확실성의 크기를 재는 값이다. **최대 엔트로피 원리**는 "알고 있는 사실만 제약으로 넣고, 그 밖에는 아무것도 가정하지 말자"는 발상으로, 아는 것 외에 가장 판단을 보태지 않은 분포를 고른다. 제약(평균, 분산 등) 하에 엔트로피를 최대화하면

- 제약 없음 → **균등분포**
- 평균 고정 → **지수분포**
- 평균·분산 고정 → **정규분포**

즉 정규분포는 신비로운 것이 아니라 "평균과 분산만 알고 나머지는 모를 때 가장 겸손한 답"이다. 이때 나오는 $e^{\lambda\cdot(\text{제약항})}$ 꼴의 분포들을 묶어 **지수족(exponential family)** 이라 하는데, 그 지수 자리에 붙는 것이 바로 라그랑주 승수다. 통계물리의 볼츠만 분포도 에너지 평균을 제약으로 둔 같은 유도이며, 그때의 승수가 온도의 역수다.

## 정리

- 제약 최적화의 조건은 $\nabla f=\mathbf{0}$ 이 아니라 **$\nabla f \parallel \nabla g$** (등고선과 제약면이 접함).
- 라그랑주 함수 $\mathcal{L}=f-\lambda g$ 를 세우면 제약이 자동 포함된다.
- **$\lambda$ = 그림자 가격** = 제약 완화 시 최적값의 변화율.
- KKT = 정상성 + 실행가능성 + $\mu\ge0$ + **상보 여유** $\mu_ig_i=0$.
- 볼록 문제에서는 KKT 가 **충분조건**이다.
- 응용: 레일리 몫 → 고유값 · SVM 의 서포트 벡터 · 릿지의 제약↔벌점 대응 · 최대 엔트로피 분포.
- 제약이 여러 개면 $\nabla f$ 는 법선들의 span 안에 있어야 한다. 법선이 종속이면(LICQ 실패) 방법이 깨진다.
- SVM 의 서포트 벡터는 상보 여유 $\mu_i>0$ 인 점뿐이다. 나머지 데이터는 해에 기여하지 않는다.
