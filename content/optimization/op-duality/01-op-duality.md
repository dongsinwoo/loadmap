---
id: op-duality
title: "라그랑주 쌍대성"
level: advanced
minutes: 38
tags: ["쌍대성", "약쌍대성", "강쌍대성", "슬레이터조건"]
prereq: [op-convexity]
summary: "모든 문제에는 짝이 되는 문제가 있고, 종종 그쪽이 더 쉽다"
---

> 쌍대성은 "제약을 목적함수 안으로 흡수해 벌점으로 바꾸는" 발상이다. 그 결과 나오는 쌍대 문제는 **항상 볼록**이고, 원 문제의 하한을 준다. SVM 의 커널 트릭이 여기서 나온다.

## 라그랑주 함수

원 문제:

$$\min f(\mathbf{x}) \quad\text{s.t.}\quad g_i(\mathbf{x})\le0,\ h_j(\mathbf{x})=0$$

$$\mathcal{L}(\mathbf{x},\boldsymbol\mu,\boldsymbol\lambda)=f(\mathbf{x})+\sum_i\mu_ig_i(\mathbf{x})+\sum_j\lambda_jh_j(\mathbf{x})$$

**제약을 위반하면 벌점을 받는 형태**다. $\mu_i\ge0$ 이므로 $g_i>0$(위반)이면 $\mathcal{L}$ 이 커진다.

## 쌍대함수

$$q(\boldsymbol\mu,\boldsymbol\lambda)=\inf_\mathbf{x}\mathcal{L}(\mathbf{x},\boldsymbol\mu,\boldsymbol\lambda)$$

### 결정적 성질 — 항상 오목하다

**쌍대함수(dual function)** 란 승수를 고정해 놓고 $\mathbf{x}$ 에 대해서만 라그랑주 함수를 최소화한 값이다. 여기서 $\inf$(**하한, infimum**)는 최솟값과 비슷하되 실제로 도달하지 못하는 경우까지 포함한 개념이다.

$\mathbf{x}$ 를 하나 고정하면 $\mathcal{L}$ 은 승수들에 대해 1차식(아핀)이다. 따라서 $q$ 는 무수히 많은 **아핀 함수들 중 가장 낮은 것을 취한 것**이 되고, 직선들의 아래쪽 포락선은 언제나 위로 볼록한 모양(오목)이 되므로

> **원 문제가 비볼록이어도 쌍대 문제는 항상 볼록(오목 최대화)이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">원 문제</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#D6455D">볼록일 수도 아닐 수도</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">쌍대 문제</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">항상 볼록(오목 최대화)</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">q(μ,λ)=inf_x L . x 를 고정하면 L 은 승수에 대해 아핀</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">아핀들의 아래 포락선은 언제나 오목. 원 문제가 비볼록이어도 그렇다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">제약을 목적 안으로 흡수해 벌점으로 바꾸는 발상</text>
</svg>
<figcaption>쌍대함수는 승수를 고정하고 x 로 라그랑주를 최소화한 값이다. x를 고정하면 라그랑주는 승수에 대해 직선이므로, 그 아래 포락선인 q 는 항상 오목이다. 원 문제가 비볼록이어도 쌍대는 볼록 최대화가 된다.</figcaption>
</figure>

**

이것이 쌍대성의 가장 강력한 점이다.

## 약쌍대성 — 언제나 성립

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">약쌍대 d* ≤ p*</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">언제나</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">쌍대 간극</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">p* − d* ≥ 0</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">인증서</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">지금 해가 최적에서 최대 이만큼</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">실행가능 x 와 쌍대해만 있으면 참값을 몰라도 증명 가능한 상한</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">정수계획의 분기한정이 이 하한으로 가지치기한다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">휴리스틱과 다른 점: 얼마나 좋은지 증명할 수 있다</text>
</svg>
<figcaption>약쌍대성 d*≤p* 는 볼록성과 무관하게 항상 성립한다. 실행가능해와 쌍대해만 있으면 참 최적값을 몰라도 “최적에서 최대 이만큼”이라고 증명할 수 있다. 분기한정이 이 하한으로 탐색 가지를 자른다.</figcaption>
</figure>



$$q(\boldsymbol\mu,\boldsymbol\lambda)\le p^* \qquad \forall\boldsymbol\mu\ge0$$

**증명 한 줄**: 실행가능한 $\tilde{\mathbf{x}}$ 에 대해 $g_i(\tilde{\mathbf{x}})\le0$, $\mu_i\ge0$ 이므로

$$\mathcal{L}(\tilde{\mathbf{x}},\boldsymbol\mu,\boldsymbol\lambda)=f(\tilde{\mathbf{x}})+\underbrace{\sum\mu_ig_i}_{\le0}+\underbrace{\sum\lambda_jh_j}_{=0}\le f(\tilde{\mathbf{x}})$$

$\inf$ 를 취해도 부등호가 유지된다. □

**쌍대 문제**:

$$d^*=\max_{\boldsymbol\mu\ge0,\boldsymbol\lambda}q(\boldsymbol\mu,\boldsymbol\lambda)\le p^*$$

$$\text{쌍대 간극}=p^*-d^*\ge0$$

여기서 $p^*$ 는 원 문제(**원시 문제, primal**)의 최적값, $d^*$ 는 쌍대 문제의 최적값이며, 그 차이를 **쌍대 간극(duality gap)** 이라 한다. 쌍대 문제는 "가장 좋은 하한을 주는 승수를 찾는" 문제인 셈이다.

### 활용 — 하한과 인증서

**정수계획 같은 어려운 문제에서도 쌍대해가 하한을 준다.** 분기한정법이 이 하한으로 탐색 트리를 가지치기한다.

또한 어떤 실행가능해 $\mathbf{x}$ 와 쌍대해 $(\boldsymbol\mu,\boldsymbol\lambda)$ 를 찾으면

$$f(\mathbf{x})-q(\boldsymbol\mu,\boldsymbol\lambda) \ge p^*-q \ge 0$$

**최적성 인증서(certificate)** 가 된다. 참값 $p^*$ 를 몰라도 그것이 두 값 사이에 끼어 있음은 확실하므로, "지금 해가 최적에서 최대 이만큼 이내"라고 **증명**할 수 있다는 뜻이다. 휴리스틱이 준 답이 얼마나 좋은지 알 길이 없는 상황과 결정적으로 다른 점이다.

## 강쌍대성 — 조건이 필요하다

$$p^*=d^* \quad \text{(쌍대 간극 = 0)}$$

### 슬레이터 조건

**슬레이터 조건**이란 문제가 볼록이고, 부등식 제약을 **여유 있게** 만족하는 점이 하나라도 존재한다는 조건이다. 등호로 아슬아슬하게 걸치는 것이 아니라 확실히 안쪽에 있는 점이 있어야 한다는 뜻이며, 실행가능 영역이 납작하게 찌부러져 있지 않다는 것을 보장한다.

$$\exists\mathbf{x}: g_i(\mathbf{x})<0 \ \forall i, \quad h_j(\mathbf{x})=0$$

(아핀 제약은 등호 허용)

> **볼록 + 슬레이터 ⟹ 강쌍대성 ⟹ KKT 가 필요충분조건.** 볼록 최적화 이론의 핵심 결론이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">볼록 + 슬레이터</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#166B3A">강쌍대 · KKT 필요충분</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">비볼록</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#D6455D">일반적으로 간극 > 0</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">슬레이터 = 부등식을 여유 있게 만족하는 점이 하나 있다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">영역이 납작하게 찌부러져 있지 않다는 조건</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">SVM 쌍대에서 데이터가 내적으로만 등장 → 커널 트릭</text>
</svg>
<figcaption>볼록이고 슬레이터 조건(엄격 실행가능점)이 있으면 쌍대 간극이 0 이고 KKT 가 필요충분조건이 된다. 이것이 볼록 최적화 이론의 핵심 결론이다. SVM 쌍대에서 데이터가 내적만으로 나타나 커널 트릭이 열린다.</figcaption>
</figure>



**비볼록이면 일반적으로 쌍대 간극이 존재**하지만, 예외적으로 0이 되는 경우도 있다(예: S-procedure, 특정 이차 문제).

## 최소최대 관점

$$\sup_{\boldsymbol\mu\ge0}\mathcal{L}(\mathbf{x},\boldsymbol\mu)=\begin{cases}f(\mathbf{x}) & \text{실행가능}\\ +\infty & \text{위반}\end{cases}$$

제약을 어기면 $\mu_i\to\infty$ 로 무한대가 되므로, 원 문제는

$$p^*=\inf_\mathbf{x}\sup_{\boldsymbol\mu\ge0}\mathcal{L}, \qquad d^*=\sup_{\boldsymbol\mu\ge0}\inf_\mathbf{x}\mathcal{L}$$

**약쌍대성 = $\inf\sup \ge \sup\inf$ (최소최대 부등식)**, **강쌍대성 = 순서를 바꿔도 같다**.

$$\inf\sup=\sup\inf \iff \text{안장점이 존재}$$

순서가 중요한 이유는 나중에 움직이는 쪽이 앞선 선택을 보고 대응할 수 있어 유리하기 때문이다. 두 값이 같다는 것은 어느 쪽이 먼저 두든 결과가 같은 균형점, 즉 **안장점**이 있다는 뜻이다.

> GAN 의 학습이 정확히 $\min_G\max_D$ 형태다. 이 관점에서 GAN 의 불안정성은 "안장점을 찾는 것이 어렵다"는 문제로 이해된다.

## 예제 — SVM 의 쌍대

$$\min\tfrac12\|\mathbf{w}\|^2 \quad\text{s.t.}\quad y_i(\mathbf{w}^T\mathbf{x}_i+b)\ge1$$

라그랑주 함수를 $\mathbf{w},b$ 로 최소화하면

$$\mathbf{w}=\sum_i\mu_iy_i\mathbf{x}_i, \qquad \sum_i\mu_iy_i=0$$

대입하면 쌍대 문제:

$$\max_{\boldsymbol\mu\ge0}\ \sum_i\mu_i-\frac12\sum_{i,j}\mu_i\mu_jy_iy_j\,\underbrace{\mathbf{x}_i^T\mathbf{x}_j}_{\text{내적!}}$$

### 두 가지 결정적 이득

**① 커널 트릭**

쌍대 문제에서는 데이터가 낱개로 등장하지 않고 오직 **두 점의 내적** 형태로만 나타난다. 그런데 내적은 "두 점이 얼마나 닮았는가"를 재는 값이므로, 이것을 다른 유사도 함수 $K(\mathbf{x}_i,\mathbf{x}_j)$ 로 바꿔치기해도 식이 그대로 성립한다. 적절한 $K$ 는 사실 어떤 고차원 공간에서의 내적과 같으므로, **그 공간의 좌표를 실제로 계산하지 않고도** 그곳에서 선형 분류를 한 것과 같은 결과를 얻는다. 이것이 **커널 트릭**이다.

$$K(\mathbf{x},\mathbf{y})=\exp\left(-\frac{\|\mathbf{x}-\mathbf{y}\|^2}{2\sigma^2}\right) \quad \text{(무한 차원에 대응)}$$

> **쌍대 문제로 가지 않으면 커널 트릭이 불가능하다.** 이것이 쌍대성의 가장 유명한 응용이다.

**② 차원 전환**

원 문제는 변수가 $d$개(특징 수), 쌍대는 $n$개(데이터 수)다. **$d\gg n$ 이면 쌍대가 훨씬 작다.** 유전체 데이터처럼 특징이 수만 개고 샘플이 수백 개인 경우 쌍대가 압도적으로 유리하다.

**③ 상보 여유 → 서포트 벡터**

$\mu_i>0$ 인 데이터만 $\mathbf{w}$ 에 기여한다. 그것이 마진 위의 점, 즉 **서포트 벡터**다.

## 쌍대 분해 — 대규모 문제 분할

목적함수가 분리 가능하면

$$\min\sum_i f_i(\mathbf{x}_i) \quad\text{s.t.}\quad \sum_i A_i\mathbf{x}_i=\mathbf{b}$$

여기서 목적함수는 이미 조각조각 나뉘어 있는데 제약 하나가 그것들을 묶고 있다. 라그랑주를 취해 그 제약을 목적함수 안으로 흡수하면 묶는 끈이 사라져 **$\mathbf{x}_i$ 별 독립 문제로 분해**된다. 각 조각은 따로 풀고, 승수 $\boldsymbol\lambda$ 만 중앙에서 조율하면 되므로 병렬·분산 계산이 가능해진다. 승수가 곧 "자원을 나눠 쓰라"고 전달하는 가격 신호 역할을 한다.

$$\text{각 노드: } \min f_i(\mathbf{x}_i)+\boldsymbol\lambda^TA_i\mathbf{x}_i \quad\longrightarrow\quad \text{마스터: }\boldsymbol\lambda \text{ 갱신}$$

**ADMM**(교대방향 승수법)이 이 아이디어의 현대적 형태로, 분산 학습·컨센서스 최적화·영상 복원에 널리 쓰인다.

## 경제적 해석

| 최적화 | 경제 |
|---|---|
| 제약 | 자원 한계 |
| **승수 $\mu_i$** | **그림자 가격** |
| 쌍대 문제 | 자원 가격 결정 문제 |
| 강쌍대성 | 시장 균형 |
| 상보 여유 | 남는 자원의 가격은 0 |

**그림자 가격**이란 제약을 한 단위 완화했을 때 최적값이 얼마나 좋아지는지, 곧 그 자원의 한계가치다. 자원이 남아돌면 한 단위 더 준다고 나아질 것이 없으므로 가격이 0 이 되는데, 그것이 곧 상보 여유 조건이다. 전력망의 실시간 가격(LMP), 통신 자원 할당, 네트워크 혼잡 제어(TCP의 혼잡 신호가 사실상 가격 역할을 한다)가 전부 이 구조로 설계되어 있다.

## 정리

- **쌍대함수는 항상 오목** — 원 문제가 비볼록이어도 쌍대는 볼록.
- **약쌍대성 $d^*\le p^*$ 은 언제나 성립** → 하한·가지치기·최적성 인증서.
- **볼록 + 슬레이터 ⟹ 강쌍대성 ⟹ KKT 필요충분**.
- 최소최대 관점: 강쌍대성 = $\inf\sup=\sup\inf$ = 안장점 존재 (GAN 의 구조).
- **SVM 쌍대에서 데이터가 내적으로만 등장** → 커널 트릭. $d\gg n$ 이면 쌍대가 유리.
- 쌍대 분해로 대규모 문제를 병렬화한다(ADMM).
- 승수 = 그림자 가격이라는 경제적 해석이 자원 배분 시스템 설계에 쓰인다.
- 상보 여유: 남는 자원의 가격은 0. 그림자 가격이 제약 완화의 한계가치다.
- 최소최대의 안장점이 GAN 의 구조고, ADMM 이 쌍대 분해의 실무형이다.
