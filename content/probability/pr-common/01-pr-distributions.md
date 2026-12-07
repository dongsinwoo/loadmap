---
id: pr-distributions
title: "주요 분포와 그 관계"
level: core
minutes: 40
tags: ["이항분포", "포아송", "정규분포", "지수분포"]
prereq: [pr-expectation]
summary: "분포를 외우지 말고 '어떤 상황에서 나오는가'로 기억한다"
---

> 분포마다 평균·분산 공식을 외우면 금방 잊는다. **각 분포가 어떤 실험 상황에서 유도되는지**를 잡고, 분포들 사이의 관계망을 그리면 자연스럽게 기억된다.

## 이산 분포

### 베르누이 — 모든 것의 출발점

$$X\sim\text{Bern}(p): \quad P(X=1)=p,\ P(X=0)=1-p$$

$$E[X]=p, \qquad \text{Var}(X)=p(1-p)$$

분산은 $p=0.5$ 에서 최대(0.25)다. **가장 예측하기 어려운 상태**가 반반일 때라는 직관과 맞는다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">p=0.1</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">분산 0.09 · 예측 쉬움</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">p=0.5</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#D6455D">분산 0.25 · 최대</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">p=0.9</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">분산 0.09 · 예측 쉬움</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">베르누이 분산 p(1-p) 는 반반일 때 가장 크다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">가장 예측하기 어려운 상태가 공평한 동전 — 직관과 맞다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">이항 공식은 합의 선형성에서 바로 나온다. 외울 필요 없다</text>
</svg>
<figcaption>베르누이 분산은 p=0.5 에서 최대다. 가장 예측하기 어려운 상태가 반반이라는 직관과 같다. 이항의 평균 np, 분산 np(1-p) 는 독립 합의 선형성에서 따라 나오므로 공식을 따로 외울 필요가 없다.</figcaption>
</figure>



### 이항 — 베르누이 $n$번의 합

$$X\sim B(n,p): \quad P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}$$

$$E[X]=np, \qquad \text{Var}(X)=np(1-p)$$

**유도**: $X=\sum X_i$ 이고 독립이므로 평균과 분산이 각각 $n$배. 공식을 외울 필요가 없다.

**조건**: 시행 횟수 고정, 각 시행 독립, 성공확률 일정.

### 기하 — 첫 성공까지

$$P(X=k)=(1-p)^{k-1}p, \qquad E[X]=\frac1p, \qquad \text{Var}=\frac{1-p}{p^2}$$

**무기억성(memorylessness)** 이란 지금까지 얼마나 기다렸는지가 앞으로 얼마나 더 기다릴지에 아무 영향을 주지 않는다는 성질이다. 과거를 기억하지 못하는 셈이라 이런 이름이 붙었다.

$$P(X>m+n\mid X>m)=P(X>n)$$

> 이미 10번 실패했어도 다음 성공까지 기대 횟수는 여전히 $1/p$ 다. 여기서 **도박사의 오류(gambler's fallacy)** 란 "계속 졌으니 이제 이길 때가 됐다"고 믿는 것인데, 동전은 앞선 결과를 기억하지 못하므로 틀린 생각이다.

이산 분포 중 무기억성을 갖는 것은 기하분포뿐이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">무기억</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#166B3A">기다린 시간이 앞으로에 무관</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">마모 있음</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#D6455D">와이블 · 오래 쓸수록 잘 고장</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">P(X&gt;m+n | X&gt;m) = P(X&gt;n)  기하와 지수만</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">버스 10분 기다렸다고 남은 시간이 줄어들지 않는 모델</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">부품 수명은 보통 마모가 있어 와이블을 쓴다</text>
</svg>
<figcaption>무기억성. 지금까지 얼마나 기다렸는지가 앞으로 얼마나 더 기다릴지에 영향을 주지 않는다. 이산에서는 기하, 연속에서는 지수만 이 성질을 갖는다. 버스 대기처럼 쓰면 직관과 어긋날 수 있고, 마모가 있는 수명은 와이블이다.</figcaption>
</figure>



### 포아송 — 드문 사건의 개수

$$P(X=k)=\frac{\lambda^ke^{-\lambda}}{k!}, \qquad E[X]=\text{Var}(X)=\lambda$$

여기서 $\lambda$ 는 단위 시간(또는 단위 구간)당 평균 발생 횟수다. **평균과 분산이 같다**는 것이 특징이자 강한 가정인데, 실제 데이터에서 분산이 평균보다 눈에 띄게 크면 **과산포(overdispersion)** 라 한다. 발생률 $\lambda$ 자체가 상황에 따라 들쭉날쭉하다는 신호이며(붐비는 시간대와 한산한 시간대가 섞인 경우), 이때는 $\lambda$ 가 다시 확률변수라고 보는 음이항분포를 쓴다.

**유도 — 이항의 극한**: 시간을 아주 잘게 쪼개면 각 조각에서 사건이 일어나거나 말거나이므로 이항분포가 된다. 조각을 무한히 잘게 나누면($n\to\infty$) 각 조각의 확률은 0 에 가까워지지만($p\to0$) 전체 기대 횟수 $np=\lambda$ 는 그대로다.

$$\binom{n}{k}p^k(1-p)^{n-k} \to \frac{\lambda^ke^{-\lambda}}{k!}$$

**실무 기준**: $n\ge20$, $p\le0.05$ 면 포아송 근사가 쓸 만하다.

**등장 상황**: 시간당 도착 고객 수, 페이지당 오탈자, 방사성 붕괴, 서버 요청 수, 단위 시간당 결함.

## 연속 분포

### 균등분포

$$f(x)=\frac{1}{b-a}, \qquad E=\frac{a+b}{2}, \qquad \text{Var}=\frac{(b-a)^2}{12}$$

구간 안 어디든 똑같이 가능하다고 볼 때 쓴다. 아는 것이 범위뿐일 때의 **무정보 사전분포**이자, 컴퓨터 난수 생성의 출발점이다.

### 지수분포 — 첫 사건까지의 대기시간

$$f(x)=\lambda e^{-\lambda x}, \quad F(x)=1-e^{-\lambda x}, \quad E=\frac1\lambda, \quad \text{Var}=\frac1{\lambda^2}$$

**연속 분포 중 유일하게 무기억성**을 갖는다.

$$P(X>s+t\mid X>s)=P(X>t)$$

> **함정**: 전자부품 수명을 지수분포로 모델링하면 "10년 쓴 부품이나 새 부품이나 남은 수명 기대치가 같다"는 뜻이 된다. 이는 고장이 순전히 우연한 충격으로만 일어난다는 가정이라, 쓸수록 닳는 부품에는 맞지 않는다. 그런 경우에는 시간이 갈수록 고장률이 올라가도록 모양을 조절할 수 있는 **와이블 분포**를 쓴다.

**포아송과의 관계**: 사건 발생이 포아송 과정이면 **사건 사이 간격이 지수분포**다. 같은 현상의 두 관점이다.

$$\text{포아송: 시간당 개수} \iff \text{지수: 개수당 시간}$$

### 감마분포 — $k$번째 사건까지

$$X\sim\text{Gamma}(k,\lambda) = \text{지수분포 } k \text{개의 합}$$

$$E=\frac{k}{\lambda}, \qquad \text{Var}=\frac{k}{\lambda^2}$$

$k=1$ 이면 지수분포로 돌아간다. 대기행렬 이론과 베이지안 사전분포에 쓰이는데, 여기서 **켤레사전(conjugate prior)** 이란 사전분포와 사후분포가 같은 종류가 되도록 짝이 맞춰진 분포를 말한다. 갱신할 때마다 분포의 모양이 바뀌지 않고 파라미터만 바뀌므로 계산이 매우 쉬워진다.

### 정규분포 — 합의 극한

$$f(x)=\frac{1}{\sqrt{2\pi}\sigma}\exp\left(-\frac{(x-\mu)^2}{2\sigma^2}\right)$$

**왜 이렇게 자주 나오는가**: 중심극한정리 — **많은 독립 요인의 합은 정규분포에 가까워진다.** 키, 측정오차, 잡음이 정규분포인 이유다.

### 표준정규와 68-95-99.7

$$Z=\frac{X-\mu}{\sigma}\sim N(0,1)$$

| 범위 | 확률 |
|---|---|
| $\mu\pm\sigma$ | 68.3% |
| $\mu\pm2\sigma$ | 95.4% |
| $\mu\pm3\sigma$ | 99.7% |

$Z$ 로 바꾸는 것을 **표준화**라 하는데, 평균을 빼고 표준편차로 나누어 "평균에서 표준편차 몇 개만큼 떨어져 있는가"라는 단위 없는 값으로 만드는 것이다. 이렇게 하면 모든 정규분포를 표 하나로 다룰 수 있다.

**자주 쓰는 임계값**: $z_{0.975}=1.96$ (양측 95%), $z_{0.995}=2.576$ (99%).

제조업의 **6시그마**는 규격 한계가 평균에서 표준편차 6개만큼 떨어져 있도록 공정 산포를 줄인다는 뜻으로, 장기적으로 공정 평균이 1.5σ 정도 흔들리는 것까지 감안해 불량률 3.4 PPM(백만 개당 3.4개)을 목표로 삼는다.

### 정규분포의 중요한 성질

- **선형결합도 정규**: $aX+bY \sim$ 정규 ($X,Y$ 독립 정규)
- 무상관 ⟺ 독립 (**정규분포에서만**)
- 최대 엔트로피 분포 (평균·분산이 주어졌을 때)

## 분포 관계망

```
    베르누이 ──n번 합──▶ 이항 ──n→∞, p→0──▶ 포아송
        │                  │                  │
     첫 성공             n→∞, CLT          사건 간격
        ▼                  ▼                  ▼
      기하 ──연속화──▶  정규  ◀──k→∞──  지수 ──k개 합──▶ 감마
                          │
                    제곱합 k개
                          ▼
                       카이제곱 ──▶ t분포, F분포
```

### 표본분포 (추론에 필요)

| 분포 | 정의 | 용도 |
|---|---|---|
| $\chi^2_k$ | 표준정규 $k$개의 제곱합 | 분산 추론, 적합도 검정 |
| $t_k$ | $\frac{Z}{\sqrt{\chi^2_k/k}}$ | **$\sigma$ 를 모를 때** 평균 추론 |
| $F_{k_1,k_2}$ | 두 카이제곱의 비 | 분산비 검정, ANOVA |

여기서 $k$ 를 **자유도(degrees of freedom)** 라 하는데, 독립적으로 변할 수 있는 값의 개수다. $n$개 데이터로 분산을 구할 때 이미 평균을 그 데이터에서 뽑아 썼으므로 하나가 묶여 자유도가 $n-1$ 이 된다.

**t분포**는 정규분포보다 꼬리가 두껍다. $\sigma$ 를 모른 채 추정값으로 대신 쓰기 때문에 불확실성이 이중으로 겹치고, 그만큼 극단값이 나올 여지가 커지기 때문이다. 표본이 커지면 $\sigma$ 추정이 정확해져 $k\to\infty$ 에서 정규분포로 수렴하며, $n\ge30$ 이면 정규 근사가 관행이다.

## 어떤 분포를 쓸 것인가

| 상황 | 분포 |
|---|---|
| 성공/실패 1회 | 베르누이 |
| $n$번 중 성공 횟수 | 이항 |
| 첫 성공까지 시행 수 | 기하 |
| 단위시간 사건 수 | 포아송 |
| 사건까지 대기시간 | 지수 |
| $k$번째 사건까지 | 감마 |
| 많은 요인의 합 | **정규** |
| 마모가 있는 수명 | 와이블 |
| 비율(0~1) | 베타 |
| 극단적 꼬리 | 파레토, t |

> **모델 선택의 첫 질문**: "이 데이터가 어떤 과정에서 생성되었는가?" 분포는 그 과정의 요약이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="150" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="95" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">베르누이</text><text x="95" y="73" text-anchor="middle" font-size="10" fill="#22303C">한 번</text>
<rect x="190" y="36" width="150" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="265" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">이항 n번 합</text><text x="265" y="73" text-anchor="middle" font-size="10" fill="#3D4A8C">np, np(1-p)</text>
<rect x="360" y="36" width="150" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="435" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">포아송</text><text x="435" y="73" text-anchor="middle" font-size="10" fill="#166B3A">n↑ p↓ λ=np</text>
<rect x="530" y="36" width="150" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="605" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">정규</text><text x="605" y="73" text-anchor="middle" font-size="10" fill="#8A4B12">합의 극한</text>
<text x="340" y="110" text-anchor="middle" font-size="11" fill="#22303C">기하(이산) ↔ 지수(연속)  둘만 무기억성</text>
<text x="340" y="134" text-anchor="middle" font-size="10.5" fill="#5E6B78">포아송 개수 ↔ 지수 간격  — 같은 과정의 두 얼굴</text>
<text x="340" y="158" text-anchor="middle" font-size="10.5" fill="#166B3A">감마 = 지수의 합. σ 모르면 t, 분산 추론은 χ², 분산비는 F</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">평균≠분산이면 포아송이 아니다 — 과산포를 의심</text>
<text x="340" y="202" text-anchor="middle" font-size="10.5" fill="#5E6B78">외우지 말고 생성 과정으로 기억한다</text>
</svg>
<figcaption>분포는 생성 과정으로 기억한다. 이항은 베르누이의 합, 포아송은 n 크고 p 작은 이항의 극한, 정규는 합의 극한이다. 무기억성은 기하와 지수뿐이고, 포아송 개수와 지수 간격은 같은 과정의 두 관점이다. 포아송은 평균=분산이므로 아니면 과산포다.</figcaption>
</figure>



## 정리

- 분포는 **생성 과정**으로 기억한다. 이항 = 베르누이의 합, 감마 = 지수의 합.
- 포아송은 이항의 극한($n$ 크고 $p$ 작음)이며 **평균 = 분산**. 아니면 과산포를 의심한다.
- **무기억성은 기하(이산)와 지수(연속)뿐**. 마모가 있으면 와이블.
- 포아송(개수) ↔ 지수(간격)는 같은 과정의 두 관점.
- 정규분포는 **합의 극한**이라 흔하고, 무상관=독립이 성립하는 유일한 경우다.
- $\sigma$ 를 모르면 t분포, 분산 추론엔 카이제곱, 분산비엔 F.
- 이항 공식은 독립 합의 선형성에서 바로 나온다. $np$, $np(1-p)$ 를 외울 필요가 없다.
- 포아송 근사는 $n\ge20$, $p\le0.05$ 정도. 과산포면 음이항을 의심한다.
