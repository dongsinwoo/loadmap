---
id: dl-backprop
title: "역전파 — 연쇄법칙의 효율적 구현"
level: core
minutes: 36
tags: ["역전파", "계산그래프", "연쇄법칙"]
prereq: [dl-perceptron]
summary: "왜 앞이 아니라 뒤에서부터 미분하는가"
---

> 여기서 **연쇄법칙(chain rule)** 이란 여러 함수가 연결되어 있을 때 전체 미분을 각 단계 미분의 **곱**으로 구하는 규칙이다. "A 가 B 에 영향을 주고 B 가 C 에 영향을 준다면, A 가 C 에 주는 영향은 두 영향의 곱"이라는 뜻이다.
>
> 역전파는 새로운 수학이 아니라 **연쇄법칙을 계산 순서만 바꿔서 적용한 것**이다. 그런데 그 순서 하나가 계산량을 파라미터 수만큼 줄인다. 이 절의 목표는 "왜 뒤에서부터인가"를 이해하는 것이다.

## 1. 계산그래프

**계산그래프(computational graph)** 란 신경망의 계산을 "값이 흘러가는 흐름도"로 그린 것이다. 각 상자는 곱셈·덧셈·활성함수 같은 기본 연산 하나이고, 화살표는 값이 전달되는 방향이다. 되돌아가는 화살표가 없어서 **유향 비순환 그래프**라 부른다.

$$x \to z^{(1)}{=}W^{(1)}x{+}b^{(1)} \to a^{(1)}{=}\sigma(z^{(1)}) \to \cdots \to \hat y \to L$$

각 노드는 지역적으로 자기 입력에 대한 미분만 알면 된다. 전체 미분은 이 지역 미분들을 **경로를 따라 곱하고, 여러 경로는 더한다**(다변수 연쇄법칙).

$$\frac{\partial L}{\partial x}=\sum_{\text{경로 }p}\ \prod_{e\in p}\frac{\partial(\text{출력})}{\partial(\text{입력})}$$

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlb1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<g stroke="#5E6B78" stroke-width="1.5" marker-end="url(#dlb1)"><line x1="62" y1="60" x2="138" y2="98"/><line x1="62" y1="150" x2="138" y2="114"/><line x1="180" y1="106" x2="268" y2="106"/><line x1="172" y1="190" x2="268" y2="116"/><line x1="310" y1="106" x2="398" y2="106"/><line x1="440" y1="106" x2="528" y2="106"/><line x1="570" y1="106" x2="636" y2="106"/></g>
<rect x="18" y="46" width="44" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="40" y="65" text-anchor="middle" font-size="12.5" fill="#22303C">w = 0.5</text><rect x="18" y="136" width="44" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="40" y="155" text-anchor="middle" font-size="12.5" fill="#22303C">x = 2</text><rect x="128" y="176" width="44" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="150" y="195" text-anchor="middle" font-size="12.5" fill="#22303C">b = −0.5</text>
<circle cx="160" cy="106" r="20" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="160" y="111" text-anchor="middle" font-size="14" font-weight="700" fill="#22303C">×</text><circle cx="290" cy="106" r="20" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="290" y="111" text-anchor="middle" font-size="14" font-weight="700" fill="#22303C">+</text><circle cx="420" cy="106" r="20" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="420" y="111" text-anchor="middle" font-size="14" font-weight="700" fill="#22303C">σ</text><circle cx="550" cy="106" r="20" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="550" y="111" text-anchor="middle" font-size="14" font-weight="700" fill="#22303C">(·−y)²</text>
<text x="652" y="110" font-size="13" font-weight="700" fill="#22303C">L</text>
<text x="224" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">u = 1.0</text><text x="354" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">z = 0.5</text><text x="484" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">a = 0.622</text><text x="650" y="90" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">0.143</text>
<text x="484" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">∂L/∂a = -0.755</text><text x="354" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">∂L/∂z = -0.177</text><text x="224" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">∂L/∂u = -0.177</text>
<text x="40" y="36" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">∂L/∂w = -0.355</text><text x="40" y="182" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">∂L/∂x = -0.089</text><text x="150" y="222" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">∂L/∂b = -0.177</text>
<g font-size="10.5" fill="#5E6B78"><text x="420" y="152" text-anchor="middle">× σ′(z) = a(1−a) = 0.235</text><text x="550" y="152" text-anchor="middle">2(a − y), y = 1</text><text x="290" y="152" text-anchor="middle">덧셈: 그대로 통과</text><text x="160" y="152" text-anchor="middle">곱셈: 상대 입력을 곱함</text></g>
<g font-size="11" font-weight="700"><text x="250" y="22" fill="#166B3A">초록 = 순전파 값 (왼→오)</text><text x="430" y="22" fill="#D6455D">빨강 = 역전파 기울기 (오→왼)</text></g>
</svg>
<figcaption>L = (σ(w·x + b) − y)² 의 계산그래프. 순전파로 각 노드의 값을 구해 저장해 두고, 역전파는 L 에서 출발해 각 노드의 "지역 미분"만 곱하며 거슬러 간다. 곱셈 노드에서 w 쪽 기울기는 상대 입력 x(=2)를, x 쪽 기울기는 w(=0.5)를 곱한다 — 그래서 순전파 값이 저장돼 있어야 한다.</figcaption>
</figure>

## 2. 순방향 미분 vs 역방향 미분

여기서 **야코비안(Jacobian)** 이란 입력이 여러 개, 출력도 여러 개일 때 "어느 입력이 어느 출력에 얼마나 영향을 주는지"를 표로 모아 놓은 행렬이다. 입력 $n$ 개, 출력 $m$ 개면 $m\times n$ 크기가 된다.

미분을 계산하는 방향은 두 가지가 있다.

| 방식 | 하는 일 | 비용 |
|---|---|---|
| **순방향(forward-mode)** | 입력 하나를 흔들어 보고 모든 출력이 어떻게 변하는지 본다 | **입력 수** $n$ 에 비례 |
| **역방향(reverse-mode)** | 출력 하나를 기준으로 모든 입력의 영향을 거꾸로 추적한다 | **출력 수** $m$ 에 비례 |

신경망은 입력(= 조정할 파라미터)이 수백만~수십억 개인데 출력은 **손실값 하나**뿐이다.

> **출력이 하나이므로 역방향이 압도적으로 유리하다.** 역전파 1회의 비용은 순전파와 같은 정도($\approx 2\sim3$배)이며, 파라미터 수와 무관하다. 순방향으로 하면 파라미터마다 한 번씩, 즉 수백만 번의 순전파가 필요하다.

**이 비대칭이 딥러닝을 가능하게 한 계산적 토대**다.

## 3. 유도 — 층별 공식

여기서 **사전활성(pre-activation) $z$** 란 활성함수를 통과하기 **직전**의 값(가중합)이고, **활성 $a$** 는 통과한 **뒤**의 값이다.

각 층에서 "이 층의 계산 결과를 조금 바꾸면 손실이 얼마나 변하는가"를 나타내는 값을 **오차 신호 $\delta$** 라 정의한다. 이것이 층을 거슬러 전달되는 주인공이다.

$$\delta^{(l)}\equiv\frac{\partial L}{\partial z^{(l)}}$$

**출력층** (소프트맥스 + 교차엔트로피의 경우):

$$\delta^{(L)}=\hat y - y$$

놀랍도록 단순하다 — 그냥 **예측 − 정답**이다. 시그모이드+BCE 조합도 똑같은 형태가 나오는데, 이는 출력 활성함수와 손실을 짝지어 고른 덕분에 복잡한 항들이 서로 상쇄되기 때문이다.

**역방향 전파**:

$$\delta^{(l)}=\left(W^{(l+1)\top}\delta^{(l+1)}\right)\odot\sigma'(z^{(l)})$$

**파라미터 기울기**:

$$\frac{\partial L}{\partial W^{(l)}}=\delta^{(l)}a^{(l-1)\top},\qquad \frac{\partial L}{\partial b^{(l)}}=\delta^{(l)}$$

읽는 법:

1. 다음 층의 오차를 **가중치의 전치로 되돌린다**($W^\top$). 순전파에서 $W$ 로 보냈으니 역방향은 뒤집어서 되받는 것이다. 여기서 **전치(transpose)** 란 행렬의 행과 열을 바꾸는 연산이다
2. 이번 층 활성함수의 기울기를 **원소별로 곱한다**($\odot$ 는 같은 자리끼리 곱하는 연산)
3. 가중치의 기울기는 **오차 × 그 층에 들어온 입력**이다 — "누가 얼마나 잘못했나 = 오차 크기 × 그때 들어온 신호 크기"

> **$\sigma'$ 가 매 층 곱해진다**는 사실이 기울기 소실/폭발의 수학적 근원이다. 시그모이드면 $\le1/4$ 씩 줄고, 가중치가 크면 폭발한다.

## 4. 순전파 값을 저장해야 하는 이유

$\partial L/\partial W^{(l)}$ 에 $a^{(l-1)}$ 이 등장한다. 즉 **역전파는 순전파의 중간 활성값을 필요로 한다.**

$$\text{메모리} \approx O(\text{배치} \times \text{층 수} \times \text{층 크기})$$

이것이 딥러닝의 주 메모리 병목이다. 파라미터보다 활성값이 훨씬 크다.

**그래디언트 체크포인팅(gradient checkpointing)** 은 이 문제를 시간으로 맞바꾸는 기법이다. 모든 층의 중간값을 저장하는 대신 **띄엄띄엄 몇 곳만 저장해 두고**, 역전파할 때 필요한 구간을 그 지점부터 다시 계산한다. 메모리를 크게 줄이는 대신 계산이 약 30% 늘어난다. 대형 모델 학습의 필수 기법이다.

<figure>
<svg width="680" viewBox="0 0 680 150" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="390" y="18" text-anchor="middle" font-size="11" fill="#5E6B78">층 1 → 12 (칠한 칸 = 역전파까지 메모리에 들고 있는 활성값)</text>
<text x="14" y="46" font-size="12" font-weight="700" fill="#3D4A8C">전부 저장</text><rect x="150" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="188" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="226" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="264" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="302" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="340" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="378" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="416" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="454" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="492" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="530" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><rect x="568" y="32" width="32" height="22" rx="4" fill="#3D4A8C" stroke="#3D4A8C" opacity="0.85"/><text x="610" y="47" font-size="10.5" fill="#22303C">메모리 12</text>
<text x="14" y="86" font-size="12" font-weight="700" fill="#1F8A4C">체크포인트 4칸마다</text><rect x="150" y="72" width="32" height="22" rx="4" fill="#1F8A4C" stroke="#1F8A4C" opacity="0.85"/><rect x="188" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><rect x="226" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><rect x="264" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><rect x="302" y="72" width="32" height="22" rx="4" fill="#1F8A4C" stroke="#1F8A4C" opacity="0.85"/><rect x="340" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><rect x="378" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><rect x="416" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><rect x="454" y="72" width="32" height="22" rx="4" fill="#1F8A4C" stroke="#1F8A4C" opacity="0.85"/><rect x="492" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><rect x="530" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><rect x="568" y="72" width="32" height="22" rx="4" fill="#FFF" stroke="#1F8A4C" opacity="1"/><text x="610" y="87" font-size="10.5" fill="#22303C">메모리 3 + 4</text>
<path d="M470,104 h120" stroke="#B7791F" stroke-width="2"/><text x="530" y="122" text-anchor="middle" font-size="10.5" fill="#8A4B12">역전파가 이 구간에 오면 층 9 체크포인트부터 다시 순전파</text>
<text x="340" y="144" text-anchor="middle" font-size="10.5" fill="#5E6B78">√L 칸마다 저장하면 메모리 O(√L), 계산은 순전파 한 번 더 (약 +30%)</text>
</svg>
<figcaption>그래디언트 체크포인팅은 모든 층의 활성값을 들고 있는 대신 몇 개의 체크포인트만 저장하고, 역전파가 그 구간에 도달했을 때 체크포인트부터 순전파를 다시 해서 필요한 값을 복원한다. 메모리를 계산 시간과 바꾸는 거래다.</figcaption>
</figure>

## 5. 기울기 소실과 폭발

$L$ 층을 지나는 기울기는 야코비안들의 곱이다.

$$\frac{\partial L}{\partial h^{(1)}}=\frac{\partial L}{\partial h^{(L)}}\prod_{l=2}^{L}\frac{\partial h^{(l)}}{\partial h^{(l-1)}}$$

여기서 각 층이 신호를 평균 몇 배로 키우거나 줄이는지를 $\rho$ 라 하면(정확히는 야코비안의 **스펙트럼 노름**, 즉 그 행렬이 벡터를 늘릴 수 있는 최대 배율), 전체는 $\rho$ 를 $L$ 번 곱한 $\rho^L$ 이 된다. 0.9 를 100 번 곱하면 거의 0 이고, 1.1 을 100 번 곱하면 1 만이 넘는다.

| $\rho$ | 결과 |
|---|---|
| $<1$ | 지수적 **소실** — 앞쪽 층이 학습 안 됨 |
| $>1$ | 지수적 **폭발** — 손실 NaN, 발산 |
| $\approx1$ | 안정 |

처방:

- **잔차 연결**: $h^{(l)}=h^{(l-1)}+F(h^{(l-1)})$ 처럼 층을 건너뛰는 **지름길**을 만든다. 그러면 기울기가 그 지름길을 타고 감쇠 없이 앞쪽까지 전달된다. **깊은 망을 학습 가능하게 만든 결정적 장치**다
- **정규화층**: 각 층의 출력 크기를 일정하게 다시 맞춰 줘 $\rho$ 가 1 근처를 유지하게 한다
- **기울기 클리핑(gradient clipping)**: 기울기 크기가 정해 둔 한도 $\tau$ 를 넘으면 **방향은 유지하고 길이만 잘라** 준다. 폭발을 막는 가장 단순한 안전장치로, RNN 학습에는 사실상 필수다
- **적절한 초기화**: 처음부터 각 층의 신호 크기가 유지되도록 초깃값을 고른다

## 6. 디버깅 — 수치 기울기 검사

$$\frac{\partial L}{\partial\theta_i}\approx\frac{L(\theta+\epsilon e_i)-L(\theta-\epsilon e_i)}{2\epsilon}$$

**수치 기울기 검사**란 직접 구현한 역전파가 맞는지 확인하는 방법이다. 파라미터를 아주 조금 키웠다 줄였다 하면서 손실이 실제로 얼마나 변하는지 재고, 그것을 역전파가 말한 기울기와 비교한다.

위처럼 양쪽으로 흔들어 보는 방식을 **중심차분**이라 하며 한쪽만 흔드는 것보다 훨씬 정확하다. 두 값의 상대오차가 $10^{-7}$ 이하면 정상, $10^{-2}$ 이상이면 구현에 버그가 있다는 뜻이다.

주의:
- $\epsilon\approx10^{-4}$ 가 적당(너무 작으면 반올림 오차 지배)
- **float64 로 검사**할 것
- 드롭아웃·배치정규화 같은 **확률적 요소는 끄고** 검사
- ReLU 의 꺾인 점 근처는 불일치가 정상

직접 층을 구현할 때만 필요하지만, **이 검사를 할 줄 아는 것과 모르는 것의 차이가 크다.**

## 7. 자동미분과의 관계

현대 프레임워크는 사용자가 역전파 공식을 쓰지 않는다. 각 원자 연산의 미분 규칙(VJP, vector-Jacobian product)이 등록되어 있고, 실행 그래프를 따라 자동으로 조립한다.

> 그래도 원리를 알아야 하는 이유: **커스텀 연산 구현, 메모리 최적화, NaN·기울기 소실 디버깅, `detach()`·`stop_gradient` 의 정확한 사용**은 전부 이 이해를 요구한다.

## 정리

- 각 노드는 **지역 미분**만 안다. 곱셈 노드는 상대 입력을, 덧셈 노드는 그대로, 활성 노드는 σ′ 를 곱해 넘긴다.
- 역전파 = 연쇄법칙의 **역방향 자동미분**. 출력이 스칼라라서 역방향이 압도적으로 싸다.
- 비용은 순전파의 상수배이며 **파라미터 수와 무관**하다.
- 핵심 식: $\delta^{(l)}=(W^{(l+1)\top}\delta^{(l+1)})\odot\sigma'(z^{(l)})$, $\ \partial L/\partial W^{(l)}=\delta^{(l)}a^{(l-1)\top}$.
- 순전파 활성값 저장이 **메모리 병목** → 그래디언트 체크포인팅.
- 야코비안 곱의 스펙트럼이 $\rho^L$ 로 변해 **소실/폭발** — 잔차 연결·정규화·클리핑으로 대응.
- 수치 기울기 검사(중심차분, float64, 확률요소 off)는 커스텀 구현의 필수 도구.
