---
id: op-sgd
title: "확률적 최적화 — SGD와 적응 옵티마이저"
level: advanced
minutes: 38
tags: ["SGD", "Adam", "미니배치", "학습률"]
prereq: [op-descent-methods]
summary: "데이터가 많으면 기울기를 근사하는 것이 오히려 빠르다"
---

> 데이터가 100만 개면 전체 기울기 한 번 계산에 100만 번의 순전파가 필요하다. **부정확하지만 싼 기울기를 여러 번 쓰는 것

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">전체 기울기</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#D6455D">정확 · O(N) · 드묾</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">SGD 기울기</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">불편 · O(1) · 잦음</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">E[∇f_i]=∇F . 흔들리지만 체계적으로 틀린 쪽을 가리키지는 않는다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">데이터 100만 개면 전체 기울기 한 번에 순전파 100만 번</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">부정확하지만 싼 갱신을 여러 번 쓰는 것이 더 빠르다</text>
</svg>
<figcaption>데이터가 많으면 전체 기울기 한 번이 순전파 N번이다. 무작위로 고른 한 샘플의 기울기는 평균이 참값과 같은 불편추정량이다. 방향이 흔들려도 체계적으로 틀리지 않고, 갱신이 N배 싸서 대규모에서는 SGD 가 이긴다.</figcaption>
</figure>

**이 정확한 기울기를 한 번 쓰는 것보다 압도적으로 빠르다는 것이 확률적 최적화의 출발점이다.

## 문제 설정

$$\min_\mathbf{w}\ F(\mathbf{w})=\frac1N\sum_{i=1}^N f_i(\mathbf{w}) \qquad \text{(경험적 위험)}$$

여기서 **경험적 위험(empirical risk)** 이란 손에 쥔 데이터에 대한 평균 손실이다. 진짜 줄이고 싶은 것은 세상 모든 데이터에 대한 손실이지만 알 수 없으므로 이것으로 대신한다.

**전체 기울기** $\nabla F=\frac1N\sum\nabla f_i$ 는 데이터를 다 훑어야 하므로 $O(N)$ 비용이다. 반면 데이터 하나만 무작위로 골라 계산한 **확률적 기울기** $\nabla f_i$ 는 $O(1)$ 이면서 **불편추정량**, 즉 평균적으로는 참 기울기와 같다. 방향이 매번 흔들릴 뿐 체계적으로 틀린 쪽을 가리키지는 않는다는 뜻이다.

$$E[\nabla f_i(\mathbf{w})]=\nabla F(\mathbf{w})$$

## SGD

$$\mathbf{w}_{k+1}=\mathbf{w}_k-\alpha_k\nabla f_{i_k}(\mathbf{w}_k)$$

### 미니배치

$$\nabla F_{\mathcal{B}}=\frac{1}{|\mathcal{B}|}\sum_{i\in\mathcal{B}}\nabla f_i, \qquad \text{Var}\propto\frac{1}{|\mathcal{B}|}$$

| 배치 크기 | 특성 |
|---|---|
| 1 (순수 SGD) | 잡음 큼, 갱신 잦음, GPU 비효율 |
| 32~512 | **실무 표준** — 잡음과 병렬성의 균형 |
| 전체 (배치) | 잡음 없음, 갱신 드묾, 안장점에 취약 |

**배치를 4배 키우면 분산은 1/4 이지만 계산은 4배**다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">배치 1</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">잡음 큼 · GPU 비효율</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">32~512</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">실무 표준</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">전체</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">안장점에 취약</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">배치 4배 → 분산 1/4, 계산 4배. 개선은 sqrt(배치) 뿐</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">배치를 키우면 학습률도 키운다(선형 스케일링)</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">큰 배치는 잡음이 줄어 좁은 골짜기에 갇힐 수 있다</text>
</svg>
<figcaption>미니배치 분산은 1/|B| 에 비례한다. 배치를 네 배 키워도 표준편차는 절반뿐인데 계산은 네 배다. 실무 표준은 32~512 이고, 배치와 학습률을 함께 키운다. 아주 큰 배치는 평평한 최소로 밀어 주던 잡음이 사라져 일반화가 나빠질 수 있다.</figcaption>
</figure>

분산은 $\sqrt{|\mathcal{B}|}$ 만큼만 개선되므로, 배치를 무한정 키우는 것은 효율적이지 않다.

> 배치를 키우면 학습률도 그 비율만큼 키우는 것이 관행이다(**선형 스케일링 규칙**). 배치가 크면 갱신 횟수가 그만큼 줄어드니, 한 번에 더 크게 움직여야 같은 거리를 가기 때문이다. 다만 아주 큰 배치에서는 일반화 성능이 떨어진다는 관찰이 있다. 잡음이 **평평한 최소점**(주변이 완만한 골짜기)으로 모델을 밀어 주는데, 배치가 크면 그 잡음이 사라져 좁고 가파른 골짜기에 갇힌다는 가설이다. 평평한 곳에 있어야 데이터가 조금 달라져도 성능이 유지된다.

## 수렴 이론

### 학습률 조건 (Robbins-Monro)

$$\sum_k\alpha_k=\infty \quad\text{(멀리 갈 수 있어야)}, \qquad \sum_k\alpha_k^2<\infty \quad\text{(잡음이 잦아들어야)}$$

**Robbins-Monro 조건**은 두 요구의 절충이다. 스텝을 다 합치면 무한대여야 초기 위치가 어디든 최적점까지 도달할 수 있고, 제곱의 합은 유한해야 잡음의 누적 영향이 잦아들어 한 점에 정착한다. 너무 빨리 줄이면 도중에 멈추고, 너무 천천히 줄이면 영원히 흔들린다. $\alpha_k=\frac{c}{k}$ 나 $\frac{c}{\sqrt k}$ 가 이 조건을 만족한다.

### 수렴 속도

| 방법 | 볼록 | 강볼록 |
|---|---|---|
| 배치 경사하강 | $O(1/k)$ | **선형** $O(\rho^k)$ |
| SGD | $O(1/\sqrt k)$ | $O(1/k)$ |

**SGD 는 반복당 수렴이 느리지만, 반복 한 번이 $N$배 싸다.** 전체 계산량 기준으로는 대규모 데이터에서 압도적으로 유리하다.

$$\text{목표 정확도 } \epsilon \text{ 까지: 배치 } O(N\log\tfrac1\epsilon) \text{ vs SGD } O(\tfrac1\epsilon)$$

**$N$ 이 크고 $\epsilon$ 이 아주 작을 필요가 없으면 SGD 가 이긴다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">배치 GD</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">O(N log 1/ε)</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">SGD</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">O(1/ε) · N 이 식에 없음</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">N 이 크고 ε 을 극한까지 맞출 필요가 없으면 SGD 가 이긴다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">일반화 오차가 1/sqrt(N) 이라 훈련 손실을 소수점 열째까지 맞출 이유가 없다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">고정 α 는 잡음 반경 O(α) 에서 진동. 감쇠가 필요한 이유</text>
</svg>
<figcaption>목표 정확도 ε까지 배치 경사하강은 O(N log 1/ε), SGD 는 O(1/ε) 이고 식에 N이 없다. 머신러닝은 일반화 오차가 이미 1/√N 이라 최적화를 극단적으로 정밀하게 할 이유가 없다. 고정 학습률은 최적 근처에서 잡음 반경만큼 흔들린다.</figcaption>
</figure>

** 주목할 점은 SGD 의 비용에 $N$ 이 아예 없다는 것이다. 머신러닝에서는 훈련 손실을 소수점 열째 자리까지 맞춰 봐야 **일반화 오차**(보지 못한 데이터에서의 오차)가 어차피 그보다 훨씬 크므로, 최적화를 극단적으로 정밀하게 할 이유가 없다.

### 고정 학습률의 한계

$\alpha$ 를 고정하면 최적점 근처에서 **잡음 반경 안에서 진동**한다.

$$E[\|\mathbf{w}_k-\mathbf{w}^*\|^2]\to O(\alpha\sigma^2/\mu)$$

최적점에 도달해도 기울기 추정에 잡음이 있어 계속 밀려나기 때문이다. 그 반경이 학습률 $\alpha$ 에 비례하므로, 결국 $\alpha$ 를 줄이는 것 말고는 더 정밀해질 방법이 없다. 학습률 감쇠가 필요한 이유다.

## 학습률 스케줄

| 방식 | 식 |
|---|---|
| 단계 감쇠 | 특정 에폭마다 $\times0.1$ |
| 지수 감쇠 | $\alpha_0\gamma^k$ |
| **코사인 어닐링** | $\alpha_0\frac{1+\cos(\pi k/K)}{2}$ — 처음엔 천천히, 중반엔 빠르게, 끝에선 다시 완만하게 줄어드는 매끄러운 곡선 |
| **웜업 + 감쇠** | 초반 선형 증가 후 감쇠 |
| 주기적 재시작 | 학습률을 다시 확 올려 갇혀 있던 자리에서 튀어나오게 하는 SGDR |

**웜업이 필요한 이유**: 초기에는 파라미터가 무작위라 기울기가 불안정하다. 큰 학습률로 시작하면 발산하기 쉬우므로 서서히 올린다. 트랜스포머 학습에서 특히 중요하다.

## 분산 감소 기법

SGD 의 느린 수렴은 **기울기 분산** 때문이다. 유한 합 구조를 이용하면 분산을 줄일 수 있다.

| 방법 | 아이디어 |
|---|---|
| **SVRG** | 가끔 전체 기울기를 계산해 기준점으로 삼고, 이후에는 "지금 샘플의 기울기 − 그 샘플의 옛 기울기 + 옛 전체 기울기"로 보정한다. 평균은 그대로면서 흔들림만 줄어든다 |
| SAG/SAGA | 각 샘플의 최근 기울기를 전부 저장해 두고 그 평균을 쓴다. 정확하지만 $N$개를 저장해야 한다 |

**강볼록 문제에서 선형 수렴을 회복**한다. 다만 딥러닝에서는 샘플 수만큼 기울기를 저장하는 메모리 부담이 크고, 모델이 계속 변해 옛 기울기가 금세 쓸모없어지는 **비정상성** 때문에 잘 쓰이지 않는다.

## 적응 옵티마이저

### AdaGrad

$$G_k=\sum_{t\le k}\mathbf{g}_t^2 \quad(\text{성분별}), \qquad \mathbf{w}_{k+1}=\mathbf{w}_k-\frac{\alpha}{\sqrt{G_k}+\epsilon}\odot\mathbf{g}_k$$

**지금까지 기울기가 컸던 좌표일수록 학습률을 줄인다.** 여기서 $\odot$ 는 성분별 곱이며, 나눗셈도 좌표마다 따로 이뤄진다. 희소 특징에 특히 효과적인데, 드물게 등장하는 단어는 기울기를 받는 일이 적어 누적값이 작고 그만큼 큰 보폭을 유지하기 때문이다. 자주 나오는 흔한 단어에 묻히지 않는다.

**문제**: $G_k$ 가 단조 증가라 학습률이 0으로 죽는다.

### RMSProp

$$G_k=\beta G_{k-1}+(1-\beta)\mathbf{g}_k^2$$

누적 대신 **지수이동평균**을 쓴다. 오래된 기울기의 영향이 $\beta$ 배씩 계속 옅어져 사실상 최근 몇 스텝만 보게 되므로, 값이 무한정 쌓이지 않아 학습률이 죽지 않는다.

### Adam

$$\mathbf{m}_k=\beta_1\mathbf{m}_{k-1}+(1-\beta_1)\mathbf{g}_k \qquad \text{(모멘텀)}$$
$$\mathbf{v}_k=\beta_2\mathbf{v}_{k-1}+(1-\beta_2)\mathbf{g}_k^2 \qquad \text{(스케일)}$$
$$\hat{\mathbf{m}}=\frac{\mathbf{m}_k}{1-\beta_1^k},\quad \hat{\mathbf{v}}=\frac{\mathbf{v}_k}{1-\beta_2^k} \qquad \text{(편향 보정)}$$
$$\mathbf{w}_{k+1}=\mathbf{w}_k-\frac{\alpha\hat{\mathbf{m}}}{\sqrt{\hat{\mathbf{v}}}+\epsilon}$$

**모멘텀 + 적응 스케일**의 결합. 기본값 $\beta_1=0.9$, $\beta_2=0.999$, $\epsilon=10^{-8}$.

$\mathbf{m}$ 은 기울기의 이동평균으로 진동을 상쇄하는 모멘텀 역할, $\mathbf{v}$ 는 기울기 제곱의 이동평균으로 좌표별 보폭을 정하는 역할이다. **편향 보정이 필요한 이유**는 $\mathbf{m}_0=\mathbf{0}$ 에서 시작하기 때문이다. 첫 스텝의 $\mathbf{m}_1$ 은 실제 기울기의 $0.1$ 배밖에 되지 않아 초반 몇 스텝이 지나치게 작아진다. $1-\beta^k$ 로 나누면 이 과소평가가 정확히 상쇄되고, $k$ 가 커지면 그 값이 1 에 수렴해 보정이 자연히 사라진다.

> **선형대수 관점**: $\text{diag}(\sqrt{\mathbf{v}})^{-1}$ 은 **대각 전처리 행렬**이다. Adam 은 헤시안의 대각 근사를 쓰는 준뉴턴법으로 볼 수 있으며, 조건수 문제에 대한 값싼 대응이다.

### AdamW — 가중치 감쇠 분리

**가중치 감쇠(weight decay)** 란 매 스텝 가중치를 조금씩 0 쪽으로 끌어당기는 정규화다. 그런데 이를 $L_2$ 항으로 손실에 넣으면 그 기울기도 $\sqrt{\hat{\mathbf{v}}}$ 로 나눠지므로, 기울기가 컸던 좌표는 정규화까지 약해지는 왜곡이 생긴다. AdamW 는 **감쇠를 손실이 아니라 갱신식에 직접 붙여** 적응 스케일의 영향을 받지 않게 분리한다.

$$\mathbf{w}_{k+1}=\mathbf{w}_k-\alpha\left(\frac{\hat{\mathbf{m}}}{\sqrt{\hat{\mathbf{v}}}+\epsilon}+\lambda\mathbf{w}_k\right)$$

**현재 트랜스포머 학습의 사실상 표준**이다.

## Adam vs SGD — 실무 논쟁

| | Adam | SGD+모멘텀 |
|---|---|---|
| 수렴 속도 | 빠름 | 느림 |
| 튜닝 난이도 | 낮음 | 높음 |
| **최종 일반화** | 다소 나쁠 수 있음 | **종종 더 좋음** |
| 주 사용처 | 트랜스포머, GAN | CNN 비전 |

**관행**: 빠른 프로토타이핑은 Adam, 최고 성능을 짜낼 때는 SGD+모멘텀을 충분히 튜닝. 또는 Adam 으로 시작해 후반에 SGD 로 전환하는 방식도 쓰인다.

## 실무 체크리스트

1. **학습률이 가장 중요한 하이퍼파라미터**다. 로그 스케일로 탐색($10^{-5}\sim10^{-1}$).
2. 손실이 발산 → 학습률 감소 또는 **그래디언트 클리핑**.
3. 손실이 정체 → 학습률 증가, 웜업, 재시작.
4. **배치 크기와 학습률은 함께 조정**한다(선형 스케일링).
5. 학습 곡선을 로그 스케일로 본다.
6. 재현성이 필요하면 시드 고정 — 단, 병렬 리덕션 때문에 완전 재현은 어렵다.

## 정리

- SGD 는 기울기를 **불편추정**으로 대체한다. 반복당 느리지만 **반복이 $N$배 싸다**.
- 미니배치 분산 $\propto 1/|\mathcal{B}|$ — 배치를 키워도 개선은 $\sqrt{|\mathcal{B}|}$ 뿐.
- 학습률은 Robbins-Monro 조건($\sum\alpha=\infty$, $\sum\alpha^2<\infty$)을 만족해야 하며, 고정하면 잡음 반경에서 진동한다.
- 웜업은 초기 기울기 불안정을 완화하고, 코사인 감쇠가 널리 쓰인다.
- **Adam = 모멘텀 + 대각 전처리 + 편향 보정.** AdamW 가 가중치 감쇠를 올바르게 처리한다.
- Adam 은 빠르고 튜닝이 쉽지만, 최종 일반화는 SGD+모멘텀이 나은 경우가 있다.
- Adam = 모멘텀 + 대각 전처리 + 편향 보정. AdamW 가 가중치 감쇠를 올바르게 처리한다.
- 재현이 필요하면 시드를 고정하되, 병렬 리덕션 때문에 완전 재현은 어렵다.
