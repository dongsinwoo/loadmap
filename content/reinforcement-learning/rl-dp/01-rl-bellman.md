---
id: rl-bellman
title: "벨만 방정식과 동적계획법"
level: core
minutes: 37
tags: ["벨만방정식", "정책반복", "가치반복", "축약사상"]
prereq: [rl-mdp]
summary: "재귀 구조 하나가 강화학습 전체를 지탱한다"
---

## 1. 벨만 기대 방정식

가치함수의 정의에서 첫 항을 분리하면 재귀가 나온다.

$$V^\pi(s)=\mathbb{E}_\pi\left[R_{t+1}+\gamma V^\pi(S_{t+1})\mid S_t=s\right]$$

$$V^\pi(s)=\sum_a\pi(a\mid s)\sum_{s',r}P(s',r\mid s,a)\left[r+\gamma V^\pi(s')\right]$$

$$Q^\pi(s,a)=\sum_{s',r}P(s',r\mid s,a)\left[r+\gamma\sum_{a'}\pi(a'\mid s')Q^\pi(s',a')\right]$$

> **"지금 가치 = 즉시 보상 + 할인된 다음 가치"** — 이 한 줄이 강화학습의 모든 알고리즘의 출발점이다. TD 학습, Q-러닝, DQN, 액터-크리틱 전부 이 식을 어떻게 근사·표본화하느냐의 차이다.

## 2. 벨만 최적 방정식

$$V^*(s)=\max_a\sum_{s',r}P(s',r\mid s,a)\left[r+\gamma V^*(s')\right]$$

$$Q^*(s,a)=\sum_{s',r}P(s',r\mid s,a)\left[r+\gamma\max_{a'}Q^*(s',a')\right]$$

<figure>
<svg width="680" viewBox="0 0 680 196" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="150" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">기대 방정식 V^π(s)</text>
<circle cx="150" cy="44" r="11" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="150" y="48" text-anchor="middle" font-size="10" fill="#22303C">s</text>
<line x1="150" y1="55" x2="90" y2="94" stroke="#5E6B78"/><circle cx="90" cy="100" r="6" fill="#22303C"/><line x1="150" y1="55" x2="150" y2="94" stroke="#5E6B78"/><circle cx="150" cy="100" r="6" fill="#22303C"/><line x1="150" y1="55" x2="210" y2="94" stroke="#5E6B78"/><circle cx="210" cy="100" r="6" fill="#22303C"/>
<text x="204" y="80" font-size="10.5" fill="#3D4A8C">π(a|s) 가중평균</text>
<line x1="90" y1="106" x2="72" y2="140" stroke="#9AAAB8"/><circle cx="72" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="90" y1="106" x2="108" y2="140" stroke="#9AAAB8"/><circle cx="108" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="150" y1="106" x2="132" y2="140" stroke="#9AAAB8"/><circle cx="132" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="150" y1="106" x2="168" y2="140" stroke="#9AAAB8"/><circle cx="168" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="210" y1="106" x2="192" y2="140" stroke="#9AAAB8"/><circle cx="192" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="210" y1="106" x2="228" y2="140" stroke="#9AAAB8"/><circle cx="228" cy="146" r="7" fill="#FFF" stroke="#22303C"/>
<text x="150" y="176" text-anchor="middle" font-size="10.5" fill="#5E6B78">s′ — P(s′|s,a) 가중평균 · r + γV(s′)</text><text x="490" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">최적 방정식 V*(s)</text>
<circle cx="490" cy="44" r="11" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="490" y="48" text-anchor="middle" font-size="10" fill="#22303C">s</text>
<line x1="490" y1="55" x2="430" y2="94" stroke="#5E6B78"/><circle cx="430" cy="100" r="6" fill="#22303C"/><line x1="490" y1="55" x2="490" y2="94" stroke="#5E6B78"/><circle cx="490" cy="100" r="6" fill="#22303C"/><line x1="490" y1="55" x2="550" y2="94" stroke="#5E6B78"/><circle cx="550" cy="100" r="6" fill="#22303C"/>
<path d="M450,76 Q490,92 530,76" fill="none" stroke="#D6455D" stroke-width="2"/><text x="544" y="80" font-size="11" font-weight="700" fill="#D6455D">max</text>
<line x1="430" y1="106" x2="412" y2="140" stroke="#9AAAB8"/><circle cx="412" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="430" y1="106" x2="448" y2="140" stroke="#9AAAB8"/><circle cx="448" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="490" y1="106" x2="472" y2="140" stroke="#9AAAB8"/><circle cx="472" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="490" y1="106" x2="508" y2="140" stroke="#9AAAB8"/><circle cx="508" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="550" y1="106" x2="532" y2="140" stroke="#9AAAB8"/><circle cx="532" cy="146" r="7" fill="#FFF" stroke="#22303C"/><line x1="550" y1="106" x2="568" y2="140" stroke="#9AAAB8"/><circle cx="568" cy="146" r="7" fill="#FFF" stroke="#22303C"/>
<text x="490" y="176" text-anchor="middle" font-size="10.5" fill="#5E6B78">s′ — P(s′|s,a) 가중평균 · r + γV(s′)</text>
<g font-size="10.5" fill="#5E6B78"><text x="14" y="48">상태</text><text x="14" y="104">행동</text><text x="14" y="150">다음 상태</text></g>
</svg>
<figcaption>백업 다이어그램: 빈 원은 상태, 검은 점은 (상태, 행동) 쌍이다. V(s) 를 계산하려면 아래 칸들의 값을 위로 "끌어올린다(back up)". 기대 방정식은 행동 단계에서 정책 확률로 평균을 내고, 최적 방정식은 가장 좋은 행동 하나를 고른다(max). 그 max 하나 때문에 식이 비선형이 되어 반복으로 풀어야 한다.</figcaption>
</figure>

기대 방정식과의 유일한 차이는 $\sum_a\pi(a|s)$ 가 $\max_a$ 로 바뀐 것이다. 그런데 이 $\max$ 때문에 **비선형**이 되어 닫힌형 해가 없고 반복법이 필요하다.

## 3. 왜 수렴하는가 — 축약 사상

벨만 연산자를 정의한다.

$$(\mathcal{T}V)(s)=\max_a\sum_{s'}P(s'|s,a)\left[r+\gamma V(s')\right]$$

**정리**: $\mathcal{T}$ 는 최대노름에 대해 **$\gamma$-축약(contraction)** 이다.

$$\|\mathcal{T}V_1-\mathcal{T}V_2\|_\infty \le \gamma\|V_1-V_2\|_\infty$$

바나흐 고정점 정리에 의해:
- **유일한 고정점** $V^*$ 가 존재
- 어떤 초기값에서 시작해도 **기하급수적으로 수렴** ($\gamma^k$ 로)

$$\|V_k-V^*\|_\infty\le\gamma^k\|V_0-V^*\|_\infty$$

<figure>
<svg width="680" viewBox="0 0 680 224" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="30" x2="70" y2="194" stroke="#9AAAB8"/>
<line x1="70" y1="30" x2="610" y2="30" stroke="#F4F7F9"/><text x="64" y="34" text-anchor="end" font-size="10" fill="#5E6B78">1e0</text><line x1="70" y1="83" x2="610" y2="83" stroke="#F4F7F9"/><text x="64" y="87" text-anchor="end" font-size="10" fill="#5E6B78">1e-2</text><line x1="70" y1="137" x2="610" y2="137" stroke="#F4F7F9"/><text x="64" y="141" text-anchor="end" font-size="10" fill="#5E6B78">1e-4</text><line x1="70" y1="190" x2="610" y2="190" stroke="#F4F7F9"/><text x="64" y="194" text-anchor="end" font-size="10" fill="#5E6B78">1e-6</text>
<path d="M70,30 75,32 81,35 86,37 92,40 97,42 102,45 108,47 113,50 119,52 124,54 129,57 135,59 140,62 146,64 151,67 156,69 162,71 167,74 173,76 178,79 183,81 189,84 194,86 200,89 205,91 210,93 216,96 221,98 227,101 232,103 237,106 243,108 248,111 254,113 259,115 264,118 270,120 275,123 281,125 286,128 291,130 297,132 302,135 308,137 313,140 318,142 324,145 329,147 335,150 340,152 345,154 351,157 356,159 362,162 367,164 372,167 378,169 383,172 389,174 394,176 399,179 405,181 410,184 416,186 421,189" fill="none" stroke="#D6455D" stroke-width="2.4"/><text x="184" y="103" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">γ = 0.9 — 132회에 1e-6</text><path d="M70,30 75,31 81,32 86,34 92,35 97,36 102,37 108,38 113,40 119,41 124,42 129,43 135,44 140,45 146,47 151,48 156,49 162,50 167,51 173,53 178,54 183,55 189,56 194,57 200,59 205,60 210,61 216,62 221,63 227,64 232,66 237,67 243,68 248,69 254,70 259,72 264,73 270,74 275,75 281,76 286,78 291,79 297,80 302,81 308,82 313,83 318,85 324,86 329,87 335,88 340,89 345,91 351,92 356,93 362,94 367,95 372,97 378,98 383,99 389,100 394,101 399,102 405,104 410,105 416,106 421,107 426,108 432,110 437,111 443,112 448,113 453,114 459,116 464,117 470,118 475,119 480,120 486,121 491,123 497,124 502,125 507,126 513,127 518,129 524,130 529,131 534,132 540,133 545,135 551,136 556,137 561,138 567,139 572,140 578,142 583,143 588,144 594,145 599,146 605,148 610,149" fill="none" stroke="#B7791F" stroke-width="2.4"/><text x="481" y="109" font-size="11" font-weight="700" fill="#B7791F" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">γ = 0.95 — 200회에도 4e-5</text><path d="M70,30 75,30 81,30 86,31 92,31 97,31 102,31 108,32 113,32 119,32 124,32 129,33 135,33 140,33 146,33 151,33 156,34 162,34 167,34 173,34 178,35 183,35 189,35 194,35 200,36 205,36 210,36 216,36 221,37 227,37 232,37 237,37 243,37 248,38 254,38 259,38 264,38 270,39 275,39 281,39 286,39 291,40 297,40 302,40 308,40 313,40 318,41 324,41 329,41 335,41 340,42 345,42 351,42 356,42 362,43 367,43 372,43 378,43 383,44 389,44 394,44 399,44 405,44 410,45 416,45 421,45 426,45 432,46 437,46 443,46 448,46 453,47 459,47 464,47 470,47 475,47 480,48 486,48 491,48 497,48 502,49 507,49 513,49 518,49 524,50 529,50 534,50 540,50 545,50 551,51 556,51 561,51 567,51 572,52 578,52 583,52 588,52 594,53 599,53 605,53 610,53" fill="none" stroke="#3D4A8C" stroke-width="2.4"/><text x="400" y="34" font-size="11" font-weight="700" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">γ = 0.99 — 200회에도 1e-1</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="70" y="210">0</text><text x="340" y="210">100</text><text x="610" y="210">200 반복</text></g>
<text x="20" y="112" font-size="10.5" fill="#5E6B78" transform="rotate(-90 20 112)" text-anchor="middle">오차 상한 ‖V_k − V*‖ / ‖V₀ − V*‖</text>
</svg>
<figcaption>벨만 연산자는 한 번 적용할 때마다 오차를 최소 γ 배로 줄인다(축약). 그래서 오차가 백만분의 1 이 되는 데 γ = 0.9 면 약 130회, 0.99 면 약 1,400회가 필요하다. "먼 미래까지 본다(γ↑)"는 선택이 곧 "수렴이 느려진다"는 비용으로 돌아온다.</figcaption>
</figure>

> 이것이 RL 이론의 가장 아름다운 부분이다. **"$\gamma<1$ 이라서 수렴한다"** — 할인율이 단순한 선호 표현이 아니라 알고리즘 수렴의 수학적 근거였음이 드러난다. $\gamma$ 가 1에 가까울수록 수렴이 느려지는 것도 이 식이 설명한다.

## 4. 정책 반복

두 단계를 번갈아 수행한다.

**① 정책 평가**: 현재 $\pi$ 에 대한 $V^\pi$ 를 구한다.

$$V_{k+1}(s)\leftarrow\sum_a\pi(a|s)\sum_{s'}P(s'|s,a)[r+\gamma V_k(s')]$$

수렴할 때까지 반복하거나(반복 정책평가), 선형 연립방정식 $V=R^\pi+\gamma P^\pi V$ 를 직접 풀 수도 있다($O(|S|^3)$).

**② 정책 개선**: 탐욕적으로 갱신한다.

$$\pi'(s)=\arg\max_a\sum_{s'}P(s'|s,a)[r+\gamma V^\pi(s')]$$

**정책 개선 정리**: $Q^\pi(s,\pi'(s))\ge V^\pi(s)$ 이면 $V^{\pi'}\ge V^\pi$ (모든 상태에서). 즉 **개선은 절대 나빠지지 않는다.**

유한 MDP 의 정책은 유한개($|A|^{|S|}$)이고 매 반복마다 엄격히 개선되므로 **유한 단계에 최적 정책에 도달**한다. 실제로는 놀랍도록 적은 반복(수~수십 회)이면 끝난다.

**손으로 한 바퀴 돌려보기** — 상태 두 개, $\gamma=0.9$.

- 상태 A: 행동 "머물기"(보상 1, A 로) 또는 "이동"(보상 0, B 로)
- 상태 B: 흡수 상태, 매 스텝 보상 2

① **평가** — 처음 정책이 A 에서 반반이라면, $V(B)=2/(1-0.9)=20$ 이고

$$V(A)=0.5\,[1+0.9V(A)]+0.5\,[0+0.9\cdot20]\ \Rightarrow\ 0.55V(A)=9.5\ \Rightarrow\ V(A)\approx17.27$$

② **개선** — 이 $V$ 로 A 의 두 행동을 비교한다.

$$Q(A,\text{머물기})=1+0.9\cdot17.27=16.55,\qquad Q(A,\text{이동})=0+0.9\cdot20=18$$

→ 새 정책은 "항상 이동". 다시 평가하면 $V(A)=18 > 17.27$ — 정책 개선 정리대로 가치가 올랐다. 한 번 더 개선해도 정책이 바뀌지 않으므로 **2번 만에 종료**. 즉시 보상(1 > 0)만 보면 "머물기"가 매력적이지만, 벨만 백업이 B 의 높은 미래 가치를 A 로 끌어올려 올바른 선택을 하게 만든다.

## 5. 가치 반복

정책 평가를 수렴까지 하지 않고 **한 번만** 하고 바로 개선한다. 두 단계를 합치면

$$V_{k+1}(s)\leftarrow\max_a\sum_{s'}P(s'|s,a)\left[r+\gamma V_k(s')\right]$$

벨만 최적 방정식을 그대로 갱신 규칙으로 쓴 것이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="78" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">k = 0</text><rect x="10" y="30" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="26" y="51" text-anchor="middle" font-size="11" fill="#FFF">끝</text><rect x="44" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="60" y="51" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="78" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="94" y="51" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="112" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="128" y="51" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="10" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="26" y="85" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="44" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="60" y="85" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="78" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="94" y="85" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="112" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="128" y="85" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="10" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="26" y="119" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="44" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="60" y="119" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="78" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="94" y="119" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="112" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="128" y="119" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="10" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="26" y="153" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="44" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="60" y="153" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="78" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.08)"/><text x="94" y="153" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="112" y="132" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="128" y="153" text-anchor="middle" font-size="11" fill="#FFF">끝</text><text x="246" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">k = 1</text><rect x="178" y="30" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="194" y="51" text-anchor="middle" font-size="11" fill="#FFF">끝</text><rect x="212" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="228" y="51" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="246" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="262" y="51" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="280" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="296" y="51" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="178" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="194" y="85" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="212" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="228" y="85" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="246" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="262" y="85" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="280" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="296" y="85" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="178" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="194" y="119" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="212" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="228" y="119" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="246" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="262" y="119" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="280" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="296" y="119" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="178" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="194" y="153" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="212" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="228" y="153" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="246" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="262" y="153" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="280" y="132" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="296" y="153" text-anchor="middle" font-size="11" fill="#FFF">끝</text><text x="414" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">k = 2</text><rect x="346" y="30" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="362" y="51" text-anchor="middle" font-size="11" fill="#FFF">끝</text><rect x="380" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="396" y="51" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="414" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="430" y="51" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="448" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="464" y="51" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="346" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="362" y="85" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="380" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="396" y="85" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="414" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="430" y="85" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="448" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="464" y="85" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="346" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="362" y="119" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="380" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="396" y="119" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="414" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="430" y="119" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="448" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="464" y="119" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="346" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="362" y="153" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="380" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="396" y="153" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="414" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="430" y="153" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="448" y="132" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="464" y="153" text-anchor="middle" font-size="11" fill="#FFF">끝</text><text x="582" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">k = 3 (수렴)</text><rect x="514" y="30" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="530" y="51" text-anchor="middle" font-size="11" fill="#FFF">끝</text><rect x="548" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="564" y="51" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="582" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="598" y="51" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="616" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><text x="632" y="51" text-anchor="middle" font-size="11" fill="#22303C">-3</text><rect x="514" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="530" y="85" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="548" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="564" y="85" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="582" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><text x="598" y="85" text-anchor="middle" font-size="11" fill="#22303C">-3</text><rect x="616" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="632" y="85" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="514" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="530" y="119" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="548" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><text x="564" y="119" text-anchor="middle" font-size="11" fill="#22303C">-3</text><rect x="582" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="598" y="119" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="616" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="632" y="119" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="514" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><text x="530" y="153" text-anchor="middle" font-size="11" fill="#22303C">-3</text><rect x="548" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="564" y="153" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="582" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="598" y="153" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="616" y="132" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="632" y="153" text-anchor="middle" font-size="11" fill="#FFF">끝</text>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">매 스텝 보상 −1, 초록 칸 도달 시 종료, γ = 1 — 값 = −(목표까지 최단 거리)</text>
</svg>
<figcaption>가치 반복 V ← max_a [r + γV(s′)] 를 4×4 격자에 적용한 결과. 반복할 때마다 정보가 목표에서 한 칸씩 바깥으로 퍼져 나가, k 번째 반복 후에는 목표까지 k 칸 이내인 상태들의 값이 정확해진다. 여기서는 가장 먼 칸이 3칸이라 3번 만에 수렴했고, 그 값에서 가장 큰 이웃을 향하는 화살표가 최적 정책이다.</figcaption>
</figure>

| | 정책 반복 | 가치 반복 |
|---|---|---|
| 반복당 비용 | 비쌈(평가 수렴까지) | 쌈 |
| 반복 횟수 | 적음 | 많음 |
| 정책 추출 | 매 단계 명시적 | 마지막에 한 번 |

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rlp" markerUnits="userSpaceOnUse" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6" fill="#22303C"/></marker></defs><text x="218" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">수렴한 V*</text><rect x="150" y="30" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="166" y="51" text-anchor="middle" font-size="11" fill="#FFF">끝</text><rect x="184" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="200" y="51" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="218" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="234" y="51" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="252" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><text x="268" y="51" text-anchor="middle" font-size="11" fill="#22303C">-3</text><rect x="150" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="166" y="85" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="184" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="200" y="85" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="218" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><text x="234" y="85" text-anchor="middle" font-size="11" fill="#22303C">-3</text><rect x="252" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="268" y="85" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="150" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="166" y="119" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="184" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><text x="200" y="119" text-anchor="middle" font-size="11" fill="#22303C">-3</text><rect x="218" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="234" y="119" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="252" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="268" y="119" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="150" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><text x="166" y="153" text-anchor="middle" font-size="11" fill="#22303C">-3</text><rect x="184" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><text x="200" y="153" text-anchor="middle" font-size="11" fill="#22303C">-2</text><rect x="218" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><text x="234" y="153" text-anchor="middle" font-size="11" fill="#22303C">-1</text><rect x="252" y="132" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="268" y="153" text-anchor="middle" font-size="11" fill="#FFF">끝</text><text x="468" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">π*(s) = argmax 방향</text><rect x="400" y="30" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="416" y="51" text-anchor="middle" font-size="11" fill="#FFF">끝</text><rect x="434" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><line x1="450" y1="46" x2="439" y2="46" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="450" cy="46" r="2" fill="#22303C"/><rect x="468" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><line x1="484" y1="46" x2="473" y2="46" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="484" cy="46" r="2" fill="#22303C"/><rect x="502" y="30" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><line x1="518" y1="46" x2="518" y2="57" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="518" y1="46" x2="507" y2="46" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="518" cy="46" r="2" fill="#22303C"/><rect x="400" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><line x1="416" y1="80" x2="416" y2="69" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="416" cy="80" r="2" fill="#22303C"/><rect x="434" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><line x1="450" y1="80" x2="450" y2="69" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="450" y1="80" x2="439" y2="80" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="450" cy="80" r="2" fill="#22303C"/><rect x="468" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><line x1="484" y1="80" x2="484" y2="69" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="484" y1="80" x2="484" y2="91" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="484" y1="80" x2="473" y2="80" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="484" y1="80" x2="495" y2="80" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="484" cy="80" r="2" fill="#22303C"/><rect x="502" y="64" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><line x1="518" y1="80" x2="518" y2="91" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="518" cy="80" r="2" fill="#22303C"/><rect x="400" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><line x1="416" y1="114" x2="416" y2="103" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="416" cy="114" r="2" fill="#22303C"/><rect x="434" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><line x1="450" y1="114" x2="450" y2="103" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="450" y1="114" x2="450" y2="125" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="450" y1="114" x2="439" y2="114" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="450" y1="114" x2="461" y2="114" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="450" cy="114" r="2" fill="#22303C"/><rect x="468" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><line x1="484" y1="114" x2="484" y2="125" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="484" y1="114" x2="495" y2="114" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="484" cy="114" r="2" fill="#22303C"/><rect x="502" y="98" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><line x1="518" y1="114" x2="518" y2="125" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="518" cy="114" r="2" fill="#22303C"/><rect x="400" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.6799999999999999)"/><line x1="416" y1="148" x2="416" y2="137" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><line x1="416" y1="148" x2="427" y2="148" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="416" cy="148" r="2" fill="#22303C"/><rect x="434" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.48)"/><line x1="450" y1="148" x2="461" y2="148" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="450" cy="148" r="2" fill="#22303C"/><rect x="468" y="132" width="32" height="32" rx="3" fill="rgba(214,69,93,0.27999999999999997)"/><line x1="484" y1="148" x2="495" y2="148" stroke="#22303C" stroke-width="1.8" marker-end="url(#rlp)"/><circle cx="484" cy="148" r="2" fill="#22303C"/><rect x="502" y="132" width="32" height="32" rx="3" fill="#1F8A4C"/><text x="518" y="153" text-anchor="middle" font-size="11" fill="#FFF">끝</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#5E6B78">화살표가 둘 이상인 칸은 두 방향이 똑같이 최적 — 최적 정책은 하나가 아닐 수 있지만 V* 는 유일하다</text>
</svg>
<figcaption>V* 만 알면 정책은 "가장 값이 큰 이웃으로 가라"로 바로 읽힌다(여기서는 전이 모델을 알기 때문에 가능하다 — 모델을 모르면 Q 가 필요한 이유).</figcaption>
</figure>

**일반화 정책 반복(GPI)**: 평가와 개선을 **어떤 비율로 섞든** 최적으로 수렴한다. 정책 반복과 가치 반복은 이 스펙트럼의 양 끝이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rlg" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<line x1="100" y1="40" x2="480" y2="170" stroke="#3D4A8C" stroke-width="2.4"/><text x="488" y="176" font-size="11.5" font-weight="700" fill="#3D4A8C">V = V^π (평가 완료)</text>
<line x1="100" y1="170" x2="480" y2="40" stroke="#1F8A4C" stroke-width="2.4"/><text x="488" y="44" font-size="11.5" font-weight="700" fill="#166B3A">π = greedy(V) (개선 완료)</text>
<circle cx="290" cy="105" r="7" fill="#D6455D"/><text x="290" y="128" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">V*, π*</text>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#rlg)"><path d="M117,160 L141,57"/><path d="M141,57 L178,145"/><path d="M178,145 L212,80"/><path d="M212,80 L239,124"/><path d="M239,124 L261,96"/><path d="M261,96 L275,110"/></g>
<text x="110" y="190" font-size="10.5" fill="#5E6B78">시작 (V₀, π₀)</text>
<text x="160" y="40" font-size="10.5" fill="#3D4A8C">평가: V 를 현재 π 에 맞춘다</text><text x="190" y="166" font-size="10.5" fill="#166B3A">개선: π 를 현재 V 에 맞춘다</text>
</svg>
<figcaption>일반화 정책 반복(GPI). 가치를 정책에 맞추면 정책이 더 이상 탐욕적이지 않게 되고, 정책을 가치에 맞추면 가치가 더 이상 정확하지 않게 된다. 두 과정이 서로를 끌고 가며 두 조건을 동시에 만족하는 유일한 점(V*, π*)으로 수렴한다. 정책 반복은 매번 선에 끝까지 닿고, 가치 반복은 한 걸음씩만 가는 차이일 뿐이다.</figcaption>
</figure>

> GPI 는 이후 모든 RL 알고리즘의 뼈대다. SARSA·Q-러닝·액터크리틱·PPO 전부 "가치를 조금 평가하고 정책을 조금 개선한다"의 변주다. **이 틀 하나로 강화학습 알고리즘 지도가 정리된다.**

## 6. 동적계획법의 한계

| 한계 | 내용 |
|---|---|
| **모델 필요** | $P,R$ 을 알아야 한다 — 대부분의 실제 문제에서 모름 |
| **전체 상태 순회** | $|S|$ 가 크면 한 번의 순회도 불가능 |
| **차원의 저주** | 상태가 $d$개 변수면 $|S|$ 가 지수적 |

체스의 상태 수는 $10^{47}$, 바둑은 $10^{170}$ 이다. 표를 만들 수 없다.

두 방향의 해법이 여기서 갈린다.
- **모델을 모르는 문제** → 표본으로 기댓값을 근사 → **몬테카를로·TD**(3장)
- **상태가 너무 많은 문제** → 함수로 근사 → **함수근사·DQN**(5장)

### 비동기 DP

전체를 순회하지 않고 상태를 하나씩 임의 순서로 갱신해도 (모든 상태를 무한히 자주 방문하면) 수렴한다.

- **우선순위 스위핑**: TD 오차가 큰 상태를 먼저 갱신 → 훨씬 효율적
- **실시간 DP**: 에이전트가 실제로 방문한 상태만 갱신

이 아이디어는 이후 **우선순위 경험 재생(prioritized replay)** 으로 이어진다.

## 정리

- 벨만 방정식 **"현재 가치 = 즉시 보상 + 할인된 다음 가치"** 가 모든 RL 알고리즘의 뿌리.
- 최적 방정식은 $\max$ 때문에 비선형 → 반복법 필요.
- 벨만 연산자는 **$\gamma$-축약**이라 유일 고정점으로 **기하급수 수렴**한다. $\gamma<1$ 이 수렴의 근거다.
- **정책 반복**(평가 수렴 + 개선)과 **가치 반복**(1회 평가 + 개선)은 GPI 스펙트럼의 양 끝.
- 정책 개선 정리에 의해 개선은 **절대 나빠지지 않는다.**
- DP 의 한계는 **모델 필요 + 전체 상태 순회** → 표본화(MC/TD)와 함수근사로 각각 해결한다.
- 비동기·우선순위 갱신 아이디어는 훗날 **우선순위 경험 재생**으로 이어진다.
- 백업 다이어그램: 기대 방정식은 **정책으로 평균**, 최적 방정식은 **max** 로 아래 값을 끌어올린다.
- 가치 반복의 정보는 **한 반복에 한 스텝씩** 퍼지고, 오차는 $\gamma^k$ 로 줄어 $\gamma=0.99$ 면 천 회 이상이 필요하다.
