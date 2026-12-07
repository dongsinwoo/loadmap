---
id: rl-trpo-ppo
title: "신뢰영역 방법 — TRPO, PPO, GAE"
level: advanced
minutes: 38
tags: ["TRPO", "PPO", "GAE", "KL제약"]
prereq: [rl-policy-gradient]
summary: "정책을 얼마나 크게 바꿔도 되는가"
---

## 1. 문제 제기

지도학습에서 학습률이 크면 손실이 잠깐 튀었다가 회복된다. 강화학습은 다르다.

> **정책이 나빠지면 수집하는 데이터도 나빠진다.** 나쁜 데이터로 학습하면 정책이 더 나빠진다. **회복 불가능한 붕괴**가 일어날 수 있다.

게다가 파라미터 공간에서의 작은 변화가 **정책 공간에서는 거대한 변화**일 수 있다. 소프트맥스 로짓을 조금만 바꿔도 확률분포가 완전히 달라질 수 있기 때문이다. 그래서 "얼마나 바꿀지"를 파라미터가 아니라 **정책 분포의 거리**로 재야 한다.

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rltp" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="15" y="22" width="200" height="36" rx="8" fill="#FFF" stroke="#D6455D" stroke-width="1.4"/><text x="115" y="44" text-anchor="middle" font-size="11" fill="#22303C">정책 갱신이 너무 큼</text><rect x="240" y="22" width="200" height="36" rx="8" fill="#FFF" stroke="#D6455D" stroke-width="1.4"/><text x="340" y="44" text-anchor="middle" font-size="11" fill="#22303C">정책 성능 붕괴</text><rect x="465" y="22" width="200" height="36" rx="8" fill="#FFF" stroke="#B7791F" stroke-width="1.4"/><text x="565" y="44" text-anchor="middle" font-size="11" fill="#22303C">나쁜 상태만 방문하는 데이터</text><rect x="240" y="102" width="200" height="36" rx="8" fill="#FFF" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="124" text-anchor="middle" font-size="11" fill="#22303C">그 데이터로 추정한 어드밴티지 부정확</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#rltp)"><path d="M215,40 H238"/><path d="M440,40 H463"/><path d="M565,58 V120 H442"/><path d="M240,120 H115 V60"/></g>
<text x="340" y="162" text-anchor="middle" font-size="10.5" fill="#5E6B78">지도학습은 데이터가 고정이라 이 고리가 없다 — 강화학습에서만 "한 번의 큰 실수"가 스스로 강화된다</text>
</svg>
<figcaption>RL 에서 큰 갱신이 위험한 이유. 정책이 데이터를 만들기 때문에, 한 번 나빠진 정책은 나쁜 데이터를 모으고 그 데이터가 다시 잘못된 갱신을 만든다. 신뢰 영역 방법은 이 고리가 시작되지 않도록 "한 번에 너무 멀리 가지 않기"를 강제한다.</figcaption>
</figure>

<figure>
<svg width="680" viewBox="0 0 680 206" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">로짓 (0, 0) 에서 출발</text>
 <text x="70" y="32" text-anchor="middle" font-size="10.5" fill="#5E6B78">갱신 전</text><text x="230" y="32" text-anchor="middle" font-size="10.5" fill="#5E6B78">로짓 +1.5 후</text>
 <rect x="30" y="100" width="34" height="50" fill="#3D4A8C"/><text x="47" y="95" text-anchor="middle" font-size="10" fill="#22303C">0.500</text><text x="47" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">a₁</text><rect x="70" y="100" width="34" height="50" fill="#C9D3DD"/><text x="87" y="95" text-anchor="middle" font-size="10" fill="#22303C">0.500</text><text x="87" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">a₂</text><rect x="190" y="68.24255238063563" width="34" height="81.75744761936437" fill="#3D4A8C"/><text x="207" y="63.24255238063563" text-anchor="middle" font-size="10" fill="#22303C">0.818</text><text x="207" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">a₁</text><rect x="230" y="131.75744761936437" width="34" height="18.242552380635637" fill="#C9D3DD"/><text x="247" y="126.75744761936437" text-anchor="middle" font-size="10" fill="#22303C">0.182</text><text x="247" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">a₂</text>
 <line x1="20" y1="150" x2="300" y2="150" stroke="#9AAAB8"/>
 <text x="160" y="190" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">KL = 0.2583</text><text x="510" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">로짓 (4, 0) 에서 출발</text>
 <text x="420" y="32" text-anchor="middle" font-size="10.5" fill="#5E6B78">갱신 전</text><text x="580" y="32" text-anchor="middle" font-size="10.5" fill="#5E6B78">로짓 +1.5 후</text>
 <rect x="380" y="51.79862099620915" width="34" height="98.20137900379085" fill="#3D4A8C"/><text x="397" y="46.79862099620915" text-anchor="middle" font-size="10" fill="#22303C">0.982</text><text x="397" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">a₁</text><rect x="420" y="148.20137900379083" width="34" height="1.7986209962091548" fill="#C9D3DD"/><text x="437" y="143.20137900379083" text-anchor="middle" font-size="10" fill="#22303C">0.018</text><text x="437" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">a₂</text><rect x="540" y="50.407013771589604" width="34" height="99.5929862284104" fill="#3D4A8C"/><text x="557" y="45.407013771589604" text-anchor="middle" font-size="10" fill="#22303C">0.996</text><text x="557" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">a₁</text><rect x="580" y="149.59298622841038" width="34" height="0.40701377158960383" fill="#C9D3DD"/><text x="597" y="144.59298622841038" text-anchor="middle" font-size="10" fill="#22303C">0.004</text><text x="597" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">a₂</text>
 <line x1="370" y1="150" x2="650" y2="150" stroke="#9AAAB8"/>
 <text x="510" y="190" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">KL = 0.0129</text><line x1="345" y1="20" x2="345" y2="190" stroke="#E1E7EC"/>
</svg>
<figcaption>똑같은 파라미터 변화(로짓 +1.5)가 정책을 얼마나 바꾸는지는 출발점에 따라 수십 배 차이 난다. 확률이 반반이던 정책은 크게 흔들리고(KL ≈ 0.2), 이미 확신하던 정책은 거의 움직이지 않는다. 그래서 "학습률"(파라미터 거리) 대신 KL(분포 거리)로 보폭을 정하자는 것이 TRPO 의 출발점이다.</figcaption>
</figure>

## 2. 성능 차이 보조정리

$$J(\pi')-J(\pi)=\mathbb{E}_{s\sim d^{\pi'},\,a\sim\pi'}\left[A^\pi(s,a)\right]$$

새 정책의 성능 향상은 **새 정책의 방문 분포**에서 옛 어드밴티지를 평균한 값이다. 문제는 $d^{\pi'}$ 를 모른다는 것(새 정책을 굴려봐야 안다).

$d^{\pi'}\approx d^\pi$ 로 근사하면 대리 목적함수를 얻는다.

$$L_\pi(\pi')=\mathbb{E}_{s\sim d^\pi,a\sim\pi}\left[\frac{\pi'(a|s)}{\pi(a|s)}A^\pi(s,a)\right]$$

**중요도 비율** $r(\theta)=\frac{\pi_\theta(a|s)}{\pi_{old}(a|s)}$ 가 등장한다. 이 근사는 두 정책이 **가까울 때만** 유효하다. 그래서 제약이 필요하다.

## 3. TRPO

$$\max_\theta\ \mathbb{E}\left[r(\theta)A\right]\quad\text{s.t.}\quad \mathbb{E}_s\left[\text{KL}(\pi_{old}(\cdot|s)\,\|\,\pi_\theta(\cdot|s))\right]\le\delta$$

**KL 발산으로 신뢰 영역을 정의**한다. 파라미터 거리가 아니라 **분포 거리**라는 점이 핵심이다.

이론적으로 단조 개선을 보장하는 하한이 존재한다.

$$J(\pi')\ge L_\pi(\pi')-C\cdot\max_s\text{KL}[\pi\|\pi'],\qquad C=\frac{4\epsilon\gamma}{(1-\gamma)^2}$$

풀이: 목적함수는 1차, KL 제약은 2차 근사한 뒤 **자연경사** 방향을 구한다.

$$\theta\leftarrow\theta+\sqrt{\frac{2\delta}{g^\top F^{-1}g}}F^{-1}g$$

$F$ 는 **피셔 정보행렬**이다. $F^{-1}g$ 는 켤레경사법으로 계산하고(행렬을 명시적으로 만들지 않음), 선형탐색으로 제약을 실제로 만족하는지 확인한다.

**성능은 좋지만 구현이 복잡하고 무겁다.** 켤레경사, 헤시안-벡터 곱, 선형탐색이 모두 필요하다.

## 4. PPO — 실용적 단순화

같은 목표를 훨씬 단순하게 달성한다.

$$L^{CLIP}(\theta)=\mathbb{E}\left[\min\Big(r(\theta)A,\ \ \text{clip}\big(r(\theta),1-\epsilon,1+\epsilon\big)A\Big)\right]$$

$\epsilon\approx0.2$.

**$\min$ 이 만드는 비대칭이 핵심이다.**

| 상황 | 동작 |
|---|---|
| $A>0$, $r>1+\epsilon$ | 클립되어 이득 없음 → **좋은 행동이라도 확률을 과도하게 올리지 않음** |
| $A>0$, $r<1$ | 클립 안 됨 → 자유롭게 되돌릴 수 있음 |
| $A<0$, $r<1-\epsilon$ | 클립되어 이득 없음 → 과도하게 낮추지 않음 |
| $A<0$, $r>1$ | 클립 안 됨 → 페널티 그대로 받음 |

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">A &gt; 0 (좋았던 행동)</text>
 <rect x="184" y="28" width="96" height="150" fill="#F4F7F9"/>
 <line x1="40" y1="105" x2="290" y2="105" stroke="#9AAAB8"/><line x1="160" y1="28" x2="160" y2="178" stroke="#9AAAB8" stroke-dasharray="3 3"/>
 <line x1="136" y1="28" x2="136" y2="178" stroke="#E1E7EC"/><text x="136" y="200" text-anchor="middle" font-size="10" fill="#5E6B78">0.8</text><line x1="184" y1="28" x2="184" y2="178" stroke="#E1E7EC"/><text x="184" y="200" text-anchor="middle" font-size="10" fill="#5E6B78">1.2</text>
 <text x="160" y="213" text-anchor="middle" font-size="10" fill="#5E6B78">r = 1</text>
 <polyline points="41,105 280,21" fill="none" stroke="#9AAAB8" stroke-width="1.4" stroke-dasharray="4 3"/>
 <polyline points="41,105 42,104 44,104 45,103 46,103 47,102 48,102 50,102 51,101 52,101 53,100 54,100 56,100 57,99 58,99 59,98 60,98 62,97 63,97 64,97 65,96 66,96 68,95 69,95 70,95 71,94 72,94 74,93 75,93 76,92 77,92 78,92 80,91 81,91 82,90 83,90 84,89 86,89 87,89 88,88 89,88 90,87 92,87 93,87 94,86 95,86 96,85 98,85 99,84 100,84 101,84 102,83 104,83 105,82 106,82 107,81 108,81 110,81 111,80 112,80 113,79 114,79 116,79 117,78 118,78 119,77 120,77 122,76 123,76 124,76 125,75 126,75 128,74 129,74 130,73 131,73 132,73 134,72 135,72 136,71 137,71 138,71 140,70 141,70 142,69 143,69 144,68 146,68 147,68 148,67 149,67 150,66 152,66 153,66 154,65 155,65 156,64 158,64 159,63 160,63 161,63 162,62 164,62 165,61 166,61 167,60 168,60 170,60 171,59 172,59 173,58 174,58 176,58 177,57 178,57 179,56 180,56 182,55 183,55 184,55 185,55 186,55 188,55 189,55 190,55 191,55 192,55 194,55 195,55 196,55 197,55 198,55 200,55 201,55 202,55 203,55 204,55 206,55 207,55 208,55 209,55 210,55 212,55 213,55 214,55 215,55 216,55 218,55 219,55 220,55 221,55 222,55 224,55 225,55 226,55 227,55 228,55 230,55 231,55 232,55 233,55 234,55 236,55 237,55 238,55 239,55 240,55 242,55 243,55 244,55 245,55 246,55 248,55 249,55 250,55 251,55 252,55 254,55 255,55 256,55 257,55 258,55 260,55 261,55 262,55 263,55 264,55 266,55 267,55 268,55 269,55 270,55 272,55 273,55 274,55 275,55 276,55 278,55 279,55" fill="none" stroke="#1F8A4C" stroke-width="2.6"/>
 <text x="234" y="73" text-anchor="middle" font-size="10.5" fill="#5E6B78">평평 = 기울기 0</text>
 <text x="100" y="70" text-anchor="middle" font-size="10.5" fill="#22303C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">되돌리기 허용</text>
 <text x="300" y="25" text-anchor="end" font-size="10" fill="#9AAAB8">r·A</text><text x="500" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">A &lt; 0 (나빴던 행동)</text>
 <rect x="380" y="28" width="96" height="150" fill="#F4F7F9"/>
 <line x1="380" y1="105" x2="630" y2="105" stroke="#9AAAB8"/><line x1="500" y1="28" x2="500" y2="178" stroke="#9AAAB8" stroke-dasharray="3 3"/>
 <line x1="476" y1="28" x2="476" y2="178" stroke="#E1E7EC"/><text x="476" y="200" text-anchor="middle" font-size="10" fill="#5E6B78">0.8</text><line x1="524" y1="28" x2="524" y2="178" stroke="#E1E7EC"/><text x="524" y="200" text-anchor="middle" font-size="10" fill="#5E6B78">1.2</text>
 <text x="500" y="213" text-anchor="middle" font-size="10" fill="#5E6B78">r = 1</text>
 <polyline points="381,105 620,189" fill="none" stroke="#9AAAB8" stroke-width="1.4" stroke-dasharray="4 3"/>
 <polyline points="381,139 382,139 384,139 385,139 386,139 387,139 388,139 390,139 391,139 392,139 393,139 394,139 396,139 397,139 398,139 399,139 400,139 402,139 403,139 404,139 405,139 406,139 408,139 409,139 410,139 411,139 412,139 414,139 415,139 416,139 417,139 418,139 420,139 421,139 422,139 423,139 424,139 426,139 427,139 428,139 429,139 430,139 432,139 433,139 434,139 435,139 436,139 438,139 439,139 440,139 441,139 442,139 444,139 445,139 446,139 447,139 448,139 450,139 451,139 452,139 453,139 454,139 456,139 457,139 458,139 459,139 460,139 462,139 463,139 464,139 465,139 466,139 468,139 469,139 470,139 471,139 472,139 474,139 475,139 476,139 477,139 478,139 480,140 481,140 482,141 483,141 484,142 486,142 487,142 488,143 489,143 490,144 492,144 493,144 494,145 495,145 496,146 498,146 499,147 500,147 501,147 502,148 504,148 505,149 506,149 507,150 508,150 510,150 511,151 512,151 513,152 514,152 516,152 517,153 518,153 519,154 520,154 522,155 523,155 524,155 525,156 526,156 528,157 529,157 530,158 531,158 532,158 534,159 535,159 536,160 537,160 538,160 540,161 541,161 542,162 543,162 544,163 546,163 547,163 548,164 549,164 550,165 552,165 553,165 554,166 555,166 556,167 558,167 559,168 560,168 561,168 562,169 564,169 565,170 566,170 567,171 568,171 570,171 571,172 572,172 573,173 574,173 576,173 577,174 578,174 579,175 580,175 582,176 583,176 584,176 585,177 586,177 588,178 589,178 590,179 591,179 592,179 594,180 595,180 596,181 597,181 598,181 600,182 601,182 602,183 603,183 604,184 606,184 607,184 608,185 609,185 610,186 612,186 613,186 614,187 615,187 616,188 618,188 619,189" fill="none" stroke="#D6455D" stroke-width="2.6"/>
 <text x="428" y="129" text-anchor="middle" font-size="10.5" fill="#5E6B78">평평 = 기울기 0</text>
 <text x="590" y="149" text-anchor="middle" font-size="10.5" fill="#22303C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">벌점 그대로</text>
 <text x="640" y="193" text-anchor="end" font-size="10" fill="#9AAAB8">r·A</text>
</svg>
<figcaption>PPO 의 클립 목적함수를 비율 r = π_θ/π_old 의 함수로 그린 것(점선은 클립 없는 r·A). 좋았던 행동은 확률을 1.2배까지만 올릴 유인이 있고, 그 너머는 평평해 기울기가 0 이 된다. 나빴던 행동은 0.8배까지만 내리면 된다. 반대로 "잘못된 방향"(A &gt; 0 인데 r &lt; 1, A &lt; 0 인데 r &gt; 1)에는 클립이 걸리지 않아 언제든 되돌아올 수 있다.</figcaption>
</figure>

> **"이미 충분히 바꿨으면 더 밀어붙일 인센티브를 없애되, 되돌아오는 방향은 항상 허용한다."** 1차 방법만으로 신뢰 영역 효과를 얻는 영리한 설계다.

**숫자로 따라가기** — $\epsilon=0.2$, 어떤 행동의 확률이 $\pi_{old}=0.25$ 에서 몇 번의 미니배치 갱신 후 $\pi_\theta=0.35$ 가 되었다($r=1.4$).

| 어드밴티지 | $r\cdot A$ | $\text{clip}(r)\cdot A$ | $\min$ | 기울기 |
|---|---|---|---|---|
| $A=+2$ | $2.8$ | $1.2\cdot2=2.4$ | $2.4$ (클립 항) | **0** — 이미 충분히 올렸다 |
| $A=-2$ | $-2.8$ | $-2.4$ | $-2.8$ (원래 항) | **살아 있음** — 나쁜 행동을 너무 올렸으니 되돌려라 |

$\min$ 은 언제나 **더 비관적인 쪽**을 고른다. 그래서 클립은 "이득을 더 얻는 것"만 막고 "손해를 바로잡는 것"은 절대 막지 않는다.

**PPO 의 실제 손실**

$$L = L^{CLIP} - c_1\underbrace{(V_\phi-V^{targ})^2}_{\text{가치 손실}} + c_2\underbrace{H(\pi_\theta)}_{\text{엔트로피}}$$

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rlpl" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="0" y="30" width="140" height="66" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="70" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">① 수집</text><text x="70" y="70" text-anchor="middle" font-size="10.5" fill="#166B3A">N 환경 × T 스텝</text><text x="70" y="86" text-anchor="middle" font-size="10.5" fill="#166B3A">π_old 로 롤아웃</text><rect x="160" y="30" width="140" height="66" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="230" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">② 어드밴티지</text><text x="230" y="70" text-anchor="middle" font-size="10.5" fill="#3D4A8C">GAE(λ) 역순 계산</text><text x="230" y="86" text-anchor="middle" font-size="10.5" fill="#3D4A8C">정규화</text><rect x="340" y="30" width="140" height="66" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="410" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#8A4B12">③ K 에폭 최적화</text><text x="410" y="70" text-anchor="middle" font-size="10.5" fill="#8A4B12">미니배치 셔플</text><text x="410" y="86" text-anchor="middle" font-size="10.5" fill="#8A4B12">L_CLIP + 가치 + 엔트로피</text><rect x="510" y="30" width="140" height="66" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="580" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">④ 폐기</text><text x="580" y="70" text-anchor="middle" font-size="10.5" fill="#D6455D">π_old ← π_θ</text><text x="580" y="86" text-anchor="middle" font-size="10.5" fill="#D6455D">데이터 버림</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#rlpl)"><path d="M140,63 H158"/><path d="M300,63 H338"/><path d="M480,63 H508"/><path d="M580,96 V130 H70 V98"/></g>
<text x="325" y="148" text-anchor="middle" font-size="10.5" fill="#5E6B78">예: 8 환경 × 128 스텝 = 1,024 전이 → 4 미니배치 × 4 에폭 = 16번 갱신 후 버림</text>
</svg>
<figcaption>PPO 한 반복의 구조. 같은 배치를 K 번 재사용하는 것이 바닐라 정책경사 대비 샘플 효율의 원천이고, 그렇게 여러 번 갱신해도 정책이 π_old 에서 너무 멀어지지 않게 막는 것이 클립의 역할이다. 에폭을 늘리거나 학습률을 키우면 KL 이 커지므로, 실무에서는 근사 KL 을 모니터링해 0.01~0.02 를 넘으면 에폭을 조기 종료하기도 한다.</figcaption>
</figure>

## 5. PPO 구현 세부사항 — 성능의 상당 부분이 여기 있다

연구(Engstrom et al., 2020)에 따르면 **PPO 의 성능 우위 중 상당 부분이 클리핑이 아니라 구현 디테일에서 온다.**

| 항목 | 내용 |
|---|---|
| 어드밴티지 정규화 | 미니배치 단위 표준화 |
| 관측 정규화 | 러닝 평균/분산 (**필수급**) |
| 보상 스케일링 | 반환값의 러닝 표준편차로 나눔 |
| 가치 손실 클리핑 | 가치 함수도 급변 방지 |
| 직교 초기화 | 정책 마지막 층은 작은 gain(0.01) |
| 학습률 어닐링 | 선형 감소 |
| 기울기 클리핑 | max_norm 0.5 |
| 에폭 수 | 같은 배치를 3~10회 재사용 |
| 미니배치 수 | 4~32 |

> **교훈**: 논문 제목이 된 알고리즘 아이디어만 구현하면 재현이 안 된다. RL 논문 재현 실패의 상당 부분이 이런 "언급되지 않은 디테일" 때문이다.

## 6. GAE — 어드밴티지 추정의 편향-분산

$$\hat A_t^{(k)}=\sum_{l=0}^{k-1}\gamma^l\delta_{t+l},\qquad \delta_t=r_t+\gamma V(s_{t+1})-V(s_t)$$

$k=1$ 은 저분산·고편향(가치함수 의존), $k=\infty$ 는 고분산·저편향(MC 에 가까움).

**GAE(λ)** 는 모든 $k$ 를 기하가중 평균한다.

$$\hat A_t^{GAE(\gamma,\lambda)}=\sum_{l=0}^{\infty}(\gamma\lambda)^l\delta_{t+l}$$

- $\lambda=0$: $\delta_t$ 하나 → 저분산·고편향
- $\lambda=1$: MC 어드밴티지 → 고분산·무편향
- 실무 표준: **$\lambda=0.95$, $\gamma=0.99$**

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="170" x2="610" y2="170" stroke="#9AAAB8"/><line x1="70" y1="25" x2="70" y2="170" stroke="#9AAAB8"/>
<polyline points="70,30 81,170 92,170 102,170 113,170 124,170 135,170 146,170 156,170 167,170 178,170 189,170 200,170 210,170 221,170 232,170 243,170 254,170 264,170 275,170 286,170 297,170 308,170 318,170 329,170 340,170 351,170 362,170 372,170 383,170 394,170 405,170 416,170 426,170 437,170 448,170 459,170 470,170 480,170 491,170 502,170 513,170 524,170 534,170 545,170 556,170 567,170 578,170 588,170 599,170 610,170" fill="none" stroke="#D6455D" stroke-width="2.2"/><text x="87" y="86" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">λ = 0</text><polyline points="70,30 81,101 92,136 102,153 113,162 124,166 135,168 146,169 156,169 167,170 178,170 189,170 200,170 210,170 221,170 232,170 243,170 254,170 264,170 275,170 286,170 297,170 308,170 318,170 329,170 340,170 351,170 362,170 372,170 383,170 394,170 405,170 416,170 426,170 437,170 448,170 459,170 470,170 480,170 491,170 502,170 513,170 524,170 534,170 545,170 556,170 567,170 578,170 588,170 599,170 610,170" fill="none" stroke="#B7791F" stroke-width="2.2"/><text x="141" y="160" font-size="11" font-weight="700" fill="#B7791F" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">λ = 0.5</text><polyline points="70,30 81,38 92,46 102,54 113,60 124,67 135,73 146,79 156,84 167,89 178,94 189,99 200,103 210,107 221,111 232,114 243,118 254,121 264,124 275,126 286,129 297,131 308,134 318,136 329,138 340,140 351,142 362,143 372,145 383,146 394,148 405,149 416,150 426,152 437,153 448,154 459,155 470,156 480,156 491,157 502,158 513,159 524,159 534,160 545,161 556,161 567,162 578,162 588,163 599,163 610,163" fill="none" stroke="#1F8A4C" stroke-width="2.2"/><text x="314" y="126" font-size="11" font-weight="700" fill="#1F8A4C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">λ = 0.95</text><polyline points="70,30 81,31 92,33 102,34 113,36 124,37 135,38 146,40 156,41 167,42 178,43 189,45 200,46 210,47 221,48 232,50 243,51 254,52 264,53 275,54 286,55 297,57 308,58 318,59 329,60 340,61 351,62 362,63 372,64 383,65 394,66 405,67 416,69 426,70 437,71 448,72 459,73 470,73 480,74 491,75 502,76 513,77 524,78 534,79 545,80 556,81 567,82 578,83 588,84 599,84 610,85" fill="none" stroke="#3D4A8C" stroke-width="2.2"/><text x="508" y="68" font-size="11" font-weight="700" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">λ = 1</text>
<text x="70" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="178" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="286" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">20</text><text x="394" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">30</text><text x="502" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">40</text><text x="610" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">50</text>
<text x="64" y="34" text-anchor="end" font-size="10" fill="#5E6B78">1</text><text x="64" y="174" text-anchor="end" font-size="10" fill="#5E6B78">0</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">l 스텝 뒤의 TD 오차 δ_{t+l} 에 주는 가중치 (γλ)ˡ, γ = 0.99</text>
</svg>
<figcaption>GAE 는 "몇 스텝 앞의 TD 오차까지 어드밴티지에 반영할까"를 λ 로 정한다. λ = 0 이면 바로 다음 δ 하나(크리틱을 강하게 믿음 → 저분산·고편향), λ = 1 이면 에피소드 끝까지 전부(크리틱을 거의 안 믿음 → MC). 표준값 λ = 0.95 는 약 20스텝 거리에서 가중치가 1/e 로 줄어드는 중간 지점이다.</figcaption>
</figure>

3장 TD(λ) 의 어드밴티지 버전이며, 역순 재귀로 효율적으로 계산된다.

$$\hat A_t = \delta_t + \gamma\lambda\hat A_{t+1}$$

```python
# GAE: 롤아웃 길이 T, 마지막 상태의 가치 last_value 로 부트스트랩
adv = torch.zeros(T); gae = 0.0
for t in reversed(range(T)):
    next_v = last_value if t == T - 1 else values[t + 1]
    nonterminal = 1.0 - terminated[t]          # truncated 는 여기서 끊지 않는다
    delta = rewards[t] + gamma * next_v * nonterminal - values[t]
    gae = delta + gamma * lam * nonterminal * gae
    adv[t] = gae
returns = adv + values                          # 가치 함수의 회귀 타깃
```

## 7. 오늘날의 위치

PPO 는 **RL 의 기본값**이 되었다. 로봇, 게임, 그리고 **LLM 의 RLHF** 까지.

RLHF 에서의 PPO:
- 정책 = 언어모델, 행동 = 토큰, 보상 = 보상모델 점수
- **참조 모델과의 KL 페널티**를 보상에 추가해 원 모델에서 너무 멀어지지 않게 한다 — 신뢰 영역 사고가 여기서도 반복된다
- 최근에는 보상모델과 PPO 를 생략하는 **DPO** 가 단순성 때문에 널리 쓰인다

## 정리

- RL 은 **정책이 나빠지면 데이터도 나빠지는** 되먹임 때문에 큰 갱신이 치명적이다.
- 대리 목적함수는 **중요도 비율 × 어드밴티지**이며, 두 정책이 가까울 때만 유효하다.
- **TRPO**: KL 제약으로 신뢰 영역 정의, 자연경사로 해결. 이론적으로 단조 개선 하한 존재. 무겁다.
- **PPO**: 비율 클리핑 + $\min$ 의 비대칭으로 같은 효과를 1차 방법으로. 실무 표준.
- **PPO 성능의 상당 부분은 구현 디테일**(정규화·초기화·클리핑)에서 온다.
- **GAE(λ)** 로 어드밴티지의 편향-분산을 조절($\lambda=0.95$ 표준).
- RLHF 의 KL 페널티도 같은 신뢰 영역 사고의 적용이다.
- 같은 파라미터 변화도 출발점에 따라 KL 이 **20배** 차이 난다 — 보폭은 분포 거리로 재야 한다.
- 클립의 $\min$ 은 항상 **비관적인 쪽**: 이득 추가는 막고 손해 교정은 허용한다.
- PPO 한 반복 = 수집 → GAE → K 에폭 → 폐기. 근사 KL 을 보며 에폭을 조기 종료하기도 한다.
