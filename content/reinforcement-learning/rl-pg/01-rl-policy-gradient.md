---
id: rl-policy-gradient
title: "정책경사와 액터-크리틱"
level: advanced
minutes: 38
tags: ["REINFORCE", "정책경사정리", "베이스라인", "액터크리틱"]
prereq: [rl-dqn]
summary: "가치를 거치지 않고 정책을 직접 미분한다"
---

## 1. 왜 정책을 직접 배우나

가치 기반 방법의 한계:
- **연속 행동** 불가($\max_a$ 계산 불가)
- **확률적 정책**을 표현 못 함 — 가위바위보처럼 무작위성이 최적인 문제, 부분관측 환경에서 필수
- $Q$ 의 작은 변화가 정책을 **급격히** 바꾼다(argmax 는 불연속) → 불안정

정책을 직접 파라미터화한다.

$$\pi_\theta(a\mid s),\qquad J(\theta)=\mathbb{E}_{\tau\sim\pi_\theta}\left[\sum_t\gamma^tr_t\right]$$

목표: $\nabla_\theta J$ 를 구해 경사상승.

## 2. 정책경사 정리

문제: 궤적 분포 자체가 $\theta$ 에 의존해서 기댓값의 미분이 까다롭다. 로그 미분 항등식이 열쇠다.

$$\nabla_\theta p_\theta(\tau)=p_\theta(\tau)\nabla_\theta\log p_\theta(\tau)$$

$$\nabla_\theta J(\theta)=\mathbb{E}_{\tau}\left[\left(\sum_t\nabla_\theta\log\pi_\theta(a_t\mid s_t)\right)R(\tau)\right]$$

**$\log p_\theta(\tau)=\log p(s_0)+\sum_t[\log P(s_{t+1}|s_t,a_t)+\log\pi_\theta(a_t|s_t)]$ 에서 환경 항은 $\theta$ 와 무관해 미분하면 사라진다.**

> **전이확률을 몰라도 정책의 기울기를 계산할 수 있다** — 이것이 정책경사 정리의 핵심이자 아름다움이다. 모델프리 정책 최적화가 가능한 이유다.

$$\boxed{\nabla_\theta J=\mathbb{E}\left[\sum_t\nabla_\theta\log\pi_\theta(a_t|s_t)\,\Psi_t\right]}$$

$\Psi_t$ 자리에 무엇을 넣느냐가 알고리즘을 결정한다.

| $\Psi_t$ | 알고리즘 | 분산 |
|---|---|---|
| $R(\tau)$ 전체 반환 | REINFORCE | 매우 큼 |
| $G_t$ (이후 보상만) | 인과성 활용 | 큼 |
| $G_t-b(s_t)$ | 베이스라인 | 중간 |
| $Q^\pi(s_t,a_t)$ | Q 액터크리틱 | 중간 |
| **$A^\pi(s_t,a_t)$** | **어드밴티지 액터크리틱** | 작음 |
| TD 오차 $\delta_t$ | TD 액터크리틱 | 작음(편향 있음) |

## 3. 직관 — 왜 이 식이 맞는가

$$\nabla_\theta\log\pi_\theta(a|s)\times\Psi$$

- $\Psi>0$ (좋았음) → 그 행동의 **로그확률을 올린다**
- $\Psi<0$ (나빴음) → 확률을 낮춘다
- 크기는 $\Psi$ 에 비례

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="100" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">갱신 전 π(·|s)</text><rect x="30" y="93.33333333333334" width="40" height="56.666666666666664" fill="#C9D3DD"/><text x="50" y="88.33333333333334" text-anchor="middle" font-size="10.5" fill="#22303C">0.33</text><text x="50" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₁</text><rect x="85" y="93.33333333333334" width="40" height="56.666666666666664" fill="#3D4A8C"/><text x="105" y="88.33333333333334" text-anchor="middle" font-size="10.5" fill="#22303C">0.33</text><text x="105" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₂</text><rect x="140" y="93.33333333333334" width="40" height="56.666666666666664" fill="#C9D3DD"/><text x="160" y="88.33333333333334" text-anchor="middle" font-size="10.5" fill="#22303C">0.33</text><text x="160" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₃</text><line x1="20" y1="150" x2="190" y2="150" stroke="#9AAAB8"/><text x="330" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F8A4C">a₂ 를 했고 Ψ = +2</text><rect x="260" y="113.96993520509548" width="40" height="36.030064794904526" fill="#C9D3DD"/><text x="280" y="108.96993520509548" text-anchor="middle" font-size="10.5" fill="#22303C">0.21</text><text x="280" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₁</text><rect x="315" y="52.06012958980905" width="40" height="97.93987041019095" fill="#1F8A4C"/><text x="335" y="47.06012958980905" text-anchor="middle" font-size="10.5" fill="#22303C">0.58</text><text x="335" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₂</text><rect x="370" y="113.96993520509548" width="40" height="36.030064794904526" fill="#C9D3DD"/><text x="390" y="108.96993520509548" text-anchor="middle" font-size="10.5" fill="#22303C">0.21</text><text x="390" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₃</text><line x1="250" y1="150" x2="420" y2="150" stroke="#9AAAB8"/><text x="560" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">a₂ 를 했고 Ψ = −2</text><rect x="490" y="78.20580429724191" width="40" height="71.79419570275809" fill="#C9D3DD"/><text x="510" y="73.20580429724191" text-anchor="middle" font-size="10.5" fill="#22303C">0.42</text><text x="510" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₁</text><rect x="545" y="123.58839140551618" width="40" height="26.411608594483816" fill="#D6455D"/><text x="565" y="118.58839140551618" text-anchor="middle" font-size="10.5" fill="#22303C">0.16</text><text x="565" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₂</text><rect x="600" y="78.20580429724191" width="40" height="71.79419570275809" fill="#C9D3DD"/><text x="620" y="73.20580429724191" text-anchor="middle" font-size="10.5" fill="#22303C">0.42</text><text x="620" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">a₃</text><line x1="480" y1="150" x2="650" y2="150" stroke="#9AAAB8"/>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">로짓 기울기 ∇log π(a₂) = (onehot(a₂) − π) = (−⅓, +⅔, −⅓) 에 학습률 0.5 × Ψ 를 곱해 더한 결과</text>
</svg>
<figcaption>정책경사 한 번의 효과. 실제로 한 행동 a₂ 의 확률이 Ψ 의 부호대로 오르거나 내리고, 나머지 행동이 그만큼 반대로 움직인다. 교차엔트로피로 "정답 a₂" 를 학습하는 것과 같은 기울기에, 정답 여부 대신 "얼마나 좋았나(Ψ)"가 가중치로 붙은 것뿐이다.</figcaption>
</figure>

> **"좋았던 행동은 더 자주, 나빴던 행동은 덜 자주."** 시행착오 학습의 가장 직접적 수식화다. 지도학습의 교차엔트로피와 형태가 같고, 라벨 대신 $\Psi$ 가 가중치로 붙은 형태다.

## 4. 분산 감소 — 실용성의 관건

REINFORCE 는 원리적으로 옳지만 분산이 커서 실제로는 거의 쓸 수 없다.

### ① 인과성

$t$ 시점의 행동은 그 이전 보상에 영향을 줄 수 없다. $R(\tau)$ 대신 $G_t$ 를 쓰면 무관한 항이 빠져 분산이 준다.

### ② 베이스라인

$$\mathbb{E}\left[\nabla_\theta\log\pi_\theta(a|s)\,b(s)\right]=b(s)\nabla_\theta\underbrace{\sum_a\pi_\theta(a|s)}_{=1}=0$$

**어떤 $b(s)$ 를 빼도 기울기의 기댓값은 변하지 않는다**(불편성 유지). 그런데 분산은 크게 줄어든다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="170" x2="610" y2="170" stroke="#9AAAB8"/>
<rect x="70.0" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="78.4" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="86.9" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="95.3" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="103.8" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="112.2" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="120.6" y="168" width="7.4" height="2" fill="#D6455D" opacity="0.8"/><rect x="129.1" y="164" width="7.4" height="6" fill="#D6455D" opacity="0.8"/><rect x="137.5" y="155" width="7.4" height="15" fill="#D6455D" opacity="0.8"/><rect x="145.9" y="139" width="7.4" height="31" fill="#D6455D" opacity="0.8"/><rect x="154.4" y="120" width="7.4" height="50" fill="#D6455D" opacity="0.8"/><rect x="162.8" y="106" width="7.4" height="64" fill="#D6455D" opacity="0.8"/><rect x="171.3" y="105" width="7.4" height="65" fill="#D6455D" opacity="0.8"/><rect x="179.7" y="119" width="7.4" height="51" fill="#D6455D" opacity="0.8"/><rect x="188.1" y="139" width="7.4" height="31" fill="#D6455D" opacity="0.8"/><rect x="196.6" y="155" width="7.4" height="15" fill="#D6455D" opacity="0.8"/><rect x="205.0" y="164" width="7.4" height="6" fill="#D6455D" opacity="0.8"/><rect x="213.4" y="168" width="7.4" height="2" fill="#D6455D" opacity="0.8"/><rect x="221.9" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="230.3" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="238.8" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="247.2" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="255.6" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="264.1" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="272.5" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="280.9" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="289.4" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="297.8" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="306.3" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="314.7" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="323.1" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="331.6" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="340.0" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="348.4" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="356.9" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="365.3" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="373.8" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="382.2" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="390.6" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="399.1" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="407.5" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="415.9" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="424.4" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="432.8" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="441.3" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="449.7" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="458.1" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="466.6" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="475.0" y="168" width="7.4" height="2" fill="#D6455D" opacity="0.8"/><rect x="483.4" y="164" width="7.4" height="6" fill="#D6455D" opacity="0.8"/><rect x="491.9" y="155" width="7.4" height="15" fill="#D6455D" opacity="0.8"/><rect x="500.3" y="139" width="7.4" height="31" fill="#D6455D" opacity="0.8"/><rect x="508.8" y="120" width="7.4" height="50" fill="#D6455D" opacity="0.8"/><rect x="517.2" y="105" width="7.4" height="65" fill="#D6455D" opacity="0.8"/><rect x="525.6" y="105" width="7.4" height="65" fill="#D6455D" opacity="0.8"/><rect x="534.1" y="119" width="7.4" height="51" fill="#D6455D" opacity="0.8"/><rect x="542.5" y="138" width="7.4" height="32" fill="#D6455D" opacity="0.8"/><rect x="550.9" y="155" width="7.4" height="15" fill="#D6455D" opacity="0.8"/><rect x="559.4" y="164" width="7.4" height="6" fill="#D6455D" opacity="0.8"/><rect x="567.8" y="168" width="7.4" height="2" fill="#D6455D" opacity="0.8"/><rect x="576.3" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="584.7" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="593.1" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/><rect x="601.6" y="170" width="7.4" height="0" fill="#D6455D" opacity="0.8"/>
<rect x="70.0" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="78.4" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="86.9" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="95.3" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="103.8" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="112.2" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="120.6" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="129.1" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="137.5" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="145.9" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="154.4" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="162.8" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="171.3" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="179.7" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="188.1" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="196.6" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="205.0" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="213.4" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="221.9" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="230.3" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="238.8" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="247.2" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="255.6" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="264.1" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="272.5" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="280.9" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="289.4" y="169" width="7.4" height="1" fill="#1F8A4C" opacity="0.75"/><rect x="297.8" y="167" width="7.4" height="3" fill="#1F8A4C" opacity="0.75"/><rect x="306.3" y="159" width="7.4" height="11" fill="#1F8A4C" opacity="0.75"/><rect x="314.7" y="140" width="7.4" height="30" fill="#1F8A4C" opacity="0.75"/><rect x="323.1" y="108" width="7.4" height="62" fill="#1F8A4C" opacity="0.75"/><rect x="331.6" y="69" width="7.4" height="101" fill="#1F8A4C" opacity="0.75"/><rect x="340.0" y="41" width="7.4" height="129" fill="#1F8A4C" opacity="0.75"/><rect x="348.4" y="40" width="7.4" height="130" fill="#1F8A4C" opacity="0.75"/><rect x="356.9" y="68" width="7.4" height="102" fill="#1F8A4C" opacity="0.75"/><rect x="365.3" y="107" width="7.4" height="63" fill="#1F8A4C" opacity="0.75"/><rect x="373.8" y="140" width="7.4" height="30" fill="#1F8A4C" opacity="0.75"/><rect x="382.2" y="159" width="7.4" height="11" fill="#1F8A4C" opacity="0.75"/><rect x="390.6" y="167" width="7.4" height="3" fill="#1F8A4C" opacity="0.75"/><rect x="399.1" y="169" width="7.4" height="1" fill="#1F8A4C" opacity="0.75"/><rect x="407.5" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="415.9" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="424.4" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="432.8" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="441.3" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="449.7" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="458.1" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="466.6" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="475.0" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="483.4" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="491.9" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="500.3" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="508.8" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="517.2" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="525.6" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="534.1" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="542.5" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="550.9" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="559.4" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="567.8" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="576.3" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="584.7" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="593.1" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/><rect x="601.6" y="170" width="7.4" height="0" fill="#1F8A4C" opacity="0.75"/>
<line x1="348" y1="30" x2="348" y2="170" stroke="#22303C" stroke-dasharray="3 3"/><text x="352" y="28" font-size="10.5" fill="#22303C">참 기울기 0.25</text>
<text x="84" y="80" font-size="11" font-weight="700" fill="#D6455D">베이스라인 없음</text><text x="84" y="96" font-size="10.5" fill="#D6455D">평균 0.27, 표준편차 5.27</text>
<text x="394" y="80" font-size="11" font-weight="700" fill="#166B3A">b = 10.5 를 뺌</text><text x="394" y="96" font-size="10.5" fill="#166B3A">평균 0.25, 표준편차 0.50</text>
<text x="70" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">-8</text><text x="205" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">-4</text><text x="340" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="475" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">4</text><text x="610" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">8</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">기울기 추정치 한 개의 분포 (보상 10 vs 11 인 두 행동, 정책 50:50, 20만 회)</text>
</svg>
<figcaption>베이스라인의 효과를 직접 시뮬레이션했다. 보상이 모두 양수(10, 11)이면 어떤 행동을 하든 "확률을 올려라"는 큰 신호가 나와, 추정치는 ±5 근처의 두 덩어리로 갈라지고 참 기울기(0.25)는 그 사이에 묻힌다. 평균 보상을 빼면 기댓값은 그대로인데 표준편차가 약 10배 줄어든다 — 같은 정확도를 얻는 데 필요한 샘플이 약 100배 줄어든다는 뜻이다.</figcaption>
</figure>

최선의 선택은 $b(s)=V^\pi(s)$ 이고, 그러면 $\Psi_t=Q-V=A$ — **어드밴티지**가 된다.

> 왜 필수인가: 모든 보상이 양수인 환경(예: 매 스텝 +1)에서는 모든 행동의 확률이 함께 올라간다. **상대적 비교가 없으면 학습이 거의 안 된다.** 베이스라인이 "평균보다 나은가"로 기준을 옮긴다.

### ③ 보상 정규화

배치 안에서 어드밴티지를 표준화($(A-\mu)/\sigma$)하는 것이 실무 표준이다. 스케일에 대한 학습률 민감도를 없앤다.

**최소 구현** — REINFORCE + 학습된 베이스라인(사실상 몬테카를로 액터-크리틱).

```python
# 한 에피소드: dist = 각 스텝의 Categorical(π_θ(·|s_t)), log_probs = dist.log_prob(actions),
# values[t] = V_φ(s_t), rewards[t]
G, returns = 0.0, []
for r in reversed(rewards):                 # 인과성: t 이후 보상만
    G = r + gamma * G
    returns.insert(0, G)
returns = torch.tensor(returns)
adv = returns - values.detach()             # 베이스라인 차감 (V 로는 기울기 X)
adv = (adv - adv.mean()) / (adv.std() + 1e-8)   # 배치 정규화

policy_loss = -(log_probs * adv).sum()      # 경사"상승"이므로 부호 반전
value_loss  = F.mse_loss(values, returns)
entropy     = dist.entropy().mean()
loss = policy_loss + 0.5 * value_loss - 0.01 * entropy
```

`values.detach()` 를 빼먹으면 정책 손실의 기울기가 크리틱으로 흘러 "어드밴티지를 키우도록 V 를 낮추는" 엉뚱한 학습이 일어난다 — 정책경사 구현에서 가장 흔한 버그다.

## 5. 액터-크리틱

두 네트워크를 함께 학습한다.

- **액터** $\pi_\theta$: 행동을 고른다 → 정책경사로 갱신
- **크리틱** $V_\phi$: 상태 가치를 평가한다 → TD 오차 회귀로 갱신

$$\delta_t = r_t+\gamma V_\phi(s_{t+1})-V_\phi(s_t)$$
$$\theta\leftarrow\theta+\alpha_\theta\,\delta_t\nabla_\theta\log\pi_\theta(a_t|s_t),\qquad \phi\leftarrow\phi-\alpha_\phi\,\delta_t\nabla_\phi V_\phi(s_t)$$

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rlac" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="90" width="110" height="46" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="75" y="117" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">환경</text>
<rect x="250" y="20" width="150" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="325" y="42" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">액터 π_θ(a|s)</text><text x="325" y="57" text-anchor="middle" font-size="10" fill="#3D4A8C">행동을 고른다</text>
<rect x="250" y="150" width="150" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="325" y="172" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">크리틱 V_φ(s)</text><text x="325" y="187" text-anchor="middle" font-size="10" fill="#8A4B12">상태를 평가한다</text>
<rect x="480" y="85" width="180" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="570" y="110" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">δ = r + γV(s′) − V(s)</text><text x="570" y="125" text-anchor="middle" font-size="10" fill="#D6455D">어드밴티지 추정</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#rlac)"><path d="M250,45 H75 V88"/><path d="M130,113 H190 V175 H248"/><path d="M400,175 H570 V143"/><path d="M570,83 V45 H402"/><path d="M130,103 H200 V60 H248" stroke-dasharray="3 3"/></g>
<g font-size="10.5"><text x="150" y="38" fill="#5E6B78">a</text><text x="140" y="190" fill="#5E6B78">s, r, s′</text><text x="420" y="194" fill="#8A4B12">V(s), V(s′)</text>
<text x="580" y="60" fill="#3D4A8C">θ += α δ ∇log π</text><text x="420" y="130" fill="#8A4B12">φ: δ² 최소화</text><text x="160" y="80" fill="#5E6B78">s</text></g>
</svg>
<figcaption>액터-크리틱의 역할 분담. 크리틱은 TD 오차를 줄이도록 가치를 회귀하고, 그 TD 오차 δ 가 곧 "방금 행동이 예상보다 얼마나 좋았나"라는 어드밴티지 추정치가 되어 액터를 갱신한다. REINFORCE 가 에피소드 끝의 반환값을 기다려야 했던 것과 달리 매 스텝 학습할 수 있고, 분산도 훨씬 작다(대신 크리틱이 틀린 만큼 편향이 생긴다).</figcaption>
</figure>

TD 오차가 어드밴티지의 불편추정량이라는 점이 핵심이다($\mathbb{E}[\delta_t|s,a]=A^\pi(s,a)$).

**GPI 관점**: 크리틱이 평가, 액터가 개선. 2장의 일반화 정책 반복이 신경망 버전으로 돌아왔다.

| | 가치 기반(DQN) | 정책 기반(PG) | 액터-크리틱 |
|---|---|---|---|
| 연속 행동 | ✗ | ✓ | ✓ |
| 확률적 정책 | ✗ | ✓ | ✓ |
| 분산 | 낮음 | 높음 | 중간 |
| 샘플 효율 | 높음(재생) | **낮음**(on-policy) | 중간 |
| 수렴 | 진동 가능 | 지역최적 보장 | 중간 |

## 6. 실무 요소

**엔트로피 보너스**

$$J'=J+\beta\,\mathbb{E}\left[H(\pi_\theta(\cdot|s))\right]$$

정책이 너무 빨리 결정적으로 굳는 것을 막는다(**조기 수렴 방지**). 정책 기반 방법에서 탐험을 확보하는 주된 수단이며, $\beta$ 는 보통 0.001~0.01. 8장의 SAC 는 이를 목적함수의 중심에 놓는다.

**A2C/A3C**: 여러 환경을 병렬로 굴려 배치를 모은다. 궤적 간 상관을 줄이고 처리량을 높인다. A3C 는 비동기, A2C 는 동기 버전이며 실제로는 A2C 가 더 안정적이고 GPU 효율이 좋다.

**on-policy 의 근본 제약**: 정책이 바뀌면 이전 데이터를 쓸 수 없다. 그래서 샘플 효율이 DQN 계열보다 크게 떨어진다. 이 문제를 완화하려는 시도가 다음 장의 **신뢰 영역 방법**(데이터를 조금 더 오래 쓰기)이다.

## 정리

- 정책경사 정리: $\nabla J=\mathbb{E}[\nabla\log\pi_\theta(a|s)\Psi]$ — **전이확률을 몰라도 계산된다.**
- 의미는 단순하다: **좋았던 행동의 로그확률을 올린다.**
- REINFORCE 는 분산이 너무 커서 **인과성·베이스라인·정규화**가 사실상 필수.
- 임의의 $b(s)$ 는 기울기를 편향시키지 않는다. 최적은 $V^\pi$ → $\Psi=A$ (**어드밴티지**).
- **액터-크리틱** = 크리틱(평가) + 액터(개선), TD 오차가 어드밴티지의 불편추정량.
- **엔트로피 보너스**로 조기 수렴을 막고, A2C 로 병렬 수집.
- on-policy 라 **샘플 효율이 낮은 것**이 근본 제약이다.
- 정책경사 한 번은 **실제 행동의 확률을 $\Psi$ 부호대로** 옮기고 나머지를 반대로 옮긴다.
- 보상이 모두 양수인 예에서 베이스라인은 기댓값은 그대로 두고 **표준편차를 약 10배** 줄였다.
- 구현 시 베이스라인은 `detach()` — 정책 손실의 기울기가 크리틱으로 새지 않게.
