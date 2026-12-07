---
id: rl-dqn
title: "함수근사와 DQN — 치명적 삼중주"
level: advanced
minutes: 38
tags: ["DQN", "리플레이버퍼", "타깃네트워크", "Rainbow"]
prereq: [rl-sarsa-q]
summary: "표를 신경망으로 바꾸는 순간 모든 보장이 사라진다"
---

## 1. 왜 함수근사인가

Atari 게임 화면은 $210\times160\times3$ 픽셀이다. 가능한 상태 수는 천문학적이라 표를 만들 수 없다. 게다가 대부분의 상태를 한 번도 방문하지 않는다 — **일반화가 필수**다.

$$Q(s,a)\approx Q_\theta(s,a)$$

목적함수는 자연스럽게 회귀 문제처럼 쓰인다.

$$\mathcal{L}(\theta)=\mathbb{E}\left[\left(\underbrace{r+\gamma\max_{a'}Q_\theta(s',a')}_{\text{타깃}}-Q_\theta(s,a)\right)^2\right]$$

**하지만 이것은 진짜 경사하강이 아니다.** 타깃 자체가 $\theta$ 에 의존하는데 그 의존성을 무시하고 미분하기 때문이다(반경사법, semi-gradient). 이 지점부터 이론적 보장이 흔들린다.

## 2. 치명적 삼중주 (deadly triad)

다음 셋이 **동시에** 있으면 발산할 수 있다.

| 요소 | 왜 필요한가 | 왜 위험한가 |
|---|---|---|
| **함수근사** | 큰 상태공간 일반화 | 한 상태 갱신이 다른 상태 값을 흔든다 |
| **부트스트랩** | 효율적 학습(TD) | 틀린 타깃이 자기 자신을 강화한다 |
| **off-policy** | 데이터 재사용 | 방문 분포와 학습 분포가 어긋난다 |

**두 개만 있으면 대체로 안전**하다. MC(부트스트랩 없음)나 on-policy SARSA 는 상대적으로 안정적이다. 그런데 심층 Q-러닝은 셋을 모두 쓴다 — **발산 가능성이 설계에 내장되어 있다.**

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rldq1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<circle cx="60" cy="80" r="24" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/><text x="60" y="78" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">s₁</text><text x="60" y="93" text-anchor="middle" font-size="10" fill="#3D4A8C">V = w</text>
<circle cx="170" cy="80" r="24" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/><text x="170" y="78" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">s₂</text><text x="170" y="93" text-anchor="middle" font-size="10" fill="#3D4A8C">V = 2w</text>
<path d="M84,80 H144" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#rldq1)"/><text x="114" y="72" text-anchor="middle" font-size="10" fill="#5E6B78">r = 0</text>
<path d="M170,104 V134" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#rldq1)"/><text x="178" y="130" font-size="10" fill="#5E6B78">끝, r = 0</text>
<text x="20" y="166" font-size="10.5" fill="#22303C">참값은 w = 0. 파라미터 하나 w 를</text><text x="20" y="182" font-size="10.5" fill="#22303C">두 상태가 공유(특징 1, 2) = 함수근사</text>
<line x1="250" y1="20" x2="250" y2="170" stroke="#9AAAB8"/><line x1="250" y1="170" x2="630" y2="170" stroke="#9AAAB8"/>
<text x="244" y="174" text-anchor="end" font-size="10" fill="#5E6B78">0.001</text><line x1="250" y1="170" x2="630" y2="170" stroke="#F4F7F9"/><text x="244" y="151" text-anchor="end" font-size="10" fill="#5E6B78">0.01</text><line x1="250" y1="147" x2="630" y2="147" stroke="#F4F7F9"/><text x="244" y="127" text-anchor="end" font-size="10" fill="#5E6B78">0.1</text><line x1="250" y1="123" x2="630" y2="123" stroke="#F4F7F9"/><text x="244" y="104" text-anchor="end" font-size="10" fill="#5E6B78">1</text><line x1="250" y1="100" x2="630" y2="100" stroke="#F4F7F9"/><text x="244" y="81" text-anchor="end" font-size="10" fill="#5E6B78">10</text><line x1="250" y1="77" x2="630" y2="77" stroke="#F4F7F9"/><text x="244" y="57" text-anchor="end" font-size="10" fill="#5E6B78">100</text><line x1="250" y1="53" x2="630" y2="53" stroke="#F4F7F9"/><text x="244" y="34" text-anchor="end" font-size="10" fill="#5E6B78">1000</text><line x1="250" y1="30" x2="630" y2="30" stroke="#F4F7F9"/>
<path d="M250,100 256,99 263,98 269,97 275,96 282,95 288,94 294,93 301,92 307,91 313,91 320,90 326,89 332,88 339,87 345,86 351,85 358,84 364,83 370,82 377,81 383,80 389,79 396,78 402,77 408,76 415,75 421,74 427,73 434,73 440,72 446,71 453,70 459,69 465,68 472,67 478,66 484,65 491,64 497,63 503,62 510,61 516,60 522,59 529,58 535,57 541,56 548,55 554,55 560,54 567,53 573,52 579,51 586,50 592,49 598,48 605,47 611,46 617,45 624,44 630,43" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<path d="M250,100 256,104 263,108 269,113 275,117 282,121 288,125 294,130 301,134 307,138 313,142 320,147 326,151 332,155 339,159 345,163 351,168 358,170 364,170 370,170 377,170 383,170 389,170 396,170 402,170 408,170 415,170 421,170 427,170 434,170 440,170 446,170 453,170 459,170 465,170 472,170 478,170 484,170 491,170 497,170 503,170 510,170 516,170 522,170 529,170 535,170 541,170 548,170 554,170 560,170 567,170 573,170 579,170 586,170 592,170 598,170 605,170 611,170 617,170 624,170 630,170" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<path d="M250,100 256,101 263,102 269,103 275,104 282,105 288,106 294,107 301,109 307,110 313,111 320,112 326,113 332,114 339,115 345,116 351,117 358,118 364,119 370,120 377,121 383,122 389,123 396,125 402,126 408,127 415,128 421,129 427,130 434,131 440,132 446,133 453,134 459,135 465,136 472,137 478,138 484,140 491,141 497,142 503,143 510,144 516,145 522,146 529,147 535,148 541,149 548,150 554,151 560,152 567,153 573,154 579,156 586,157 592,158 598,159 605,160 611,161 617,162 624,163 630,164" fill="none" stroke="#B7791F" stroke-width="2.4" stroke-dasharray="5 3"/>
<text x="313" y="58" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">s₁ 만 TD 갱신 (off-policy) → 발산</text>
<text x="301" y="150" font-size="10.5" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">s₁, s₂ 모두 TD (on-policy) → 0</text>
<text x="440" y="124" font-size="10.5" font-weight="700" fill="#8A4B12" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">s₁ 만, MC 타깃 (부트스트랩 X) → 0</text>
<text x="440" y="198" text-anchor="middle" font-size="10.5" fill="#5E6B78">갱신 횟수 (α = 0.1, γ = 0.99) — 세로축 w (로그)</text>
</svg>
<figcaption>가장 작은 치명적 삼중주. s₁ 에서의 TD 타깃은 γ·V(s₂) = 2γw 라서, w 를 타깃 쪽으로 올리면 s₂ 의 값(=타깃)도 두 배로 같이 올라간다. s₂ 를 직접 갱신해 끌어내리는 일이 없는 off-policy 분포에서는 매 스텝 w 가 (1 + α(2γ−1)) 배가 되어 폭주한다. 셋 중 하나만 빼도(on-policy 분포 또는 MC 타깃) 안정적으로 0 에 수렴한다.</figcaption>
</figure>

> 베어드의 반례(Baird's counterexample)는 선형 함수근사에서도 off-policy TD 가 무한대로 발산함을 보인다. 신경망이라서 생기는 문제가 아니라 **구조적 문제**다.

## 3. DQN 의 두 가지 처방

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rldq2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="30" width="110" height="46" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="75" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">환경</text><text x="75" y="65" text-anchor="middle" font-size="10" fill="#166B3A">Atari 등</text>
<rect x="170" y="30" width="130" height="46" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="235" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">리플레이 버퍼</text><text x="235" y="65" text-anchor="middle" font-size="10" fill="#22303C">(s, a, r, s′) × 10⁶</text>
<rect x="340" y="30" width="120" height="46" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="400" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">미니배치 32개</text><text x="400" y="65" text-anchor="middle" font-size="10" fill="#22303C">무작위 샘플</text>
<rect x="340" y="130" width="120" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="400" y="150" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">온라인 망 Q_θ</text><text x="400" y="165" text-anchor="middle" font-size="10" fill="#3D4A8C">Q(s, a)</text>
<rect x="520" y="130" width="140" height="46" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="590" y="150" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">타깃 망 Q_θ⁻ (고정)</text><text x="590" y="165" text-anchor="middle" font-size="10" fill="#8A4B12">r + γ max Q_θ⁻(s′,·)</text>
<rect x="430" y="200" width="120" height="40" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="490" y="217" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">Huber 손실</text><text x="490" y="232" text-anchor="middle" font-size="10" fill="#D6455D">∇ 는 θ 로만</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#rldq2)">
<path d="M130,53 H168"/><path d="M300,53 H338"/><path d="M400,76 V128"/><path d="M460,53 H590 V128"/>
<path d="M400,176 V218 H428"/><path d="M590,176 V218 H552"/>
<path d="M340,153 H75 V78"/></g>
<text x="200" y="148" font-size="10.5" fill="#5E6B78">ε-탐욕으로 행동</text>

<path d="M460,140 Q490,110 520,140" fill="none" stroke="#B7791F" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#rldq2)"/><text x="490" y="112" text-anchor="middle" font-size="10" fill="#8A4B12">C 스텝마다 복사</text>
<text x="480" y="80" font-size="10" fill="#5E6B78">s′</text>
</svg>
<figcaption>DQN 의 데이터 흐름. 환경에서 얻은 전이는 곧바로 학습에 쓰이지 않고 버퍼에 쌓였다가 무작위로 뽑힌다(상관 제거). 손실의 예측 쪽은 온라인 망이, 타깃 쪽은 C 스텝 전에 얼려 둔 사본이 계산하고, 기울기는 온라인 망으로만 흐른다. 이 두 장치가 치명적 삼중주의 "움직이는 타깃"과 "상관된 데이터"를 각각 완화한다.</figcaption>
</figure>

### ① 경험 재생 (Experience Replay)

전이 $(s,a,r,s')$ 를 버퍼(보통 100만 개)에 저장하고 **무작위로 미니배치를 샘플링**해 학습한다.

- **상관 제거**: 연속된 전이는 강하게 상관되어 있어 SGD 의 i.i.d. 가정을 깬다
- **샘플 효율**: 한 전이를 여러 번 재사용
- **분포 평활화**: 최근 정책의 데이터에만 과적합하는 것을 막는다

**우선순위 경험 재생(PER)**: TD 오차가 큰 전이를 더 자주 뽑는다. 편향이 생기므로 중요도 가중치로 보정한다. 2장의 우선순위 스위핑이 되돌아온 것이다.

### ② 타깃 네트워크

$$\mathcal{L}=\left(r+\gamma\max_{a'}Q_{\theta^-}(s',a')-Q_\theta(s,a)\right)^2$$

타깃 계산에 **고정된 사본** $\theta^-$ 를 쓰고 $C$ 스텝(예: 10,000)마다 복사한다.

> **왜 결정적인가**: $\theta$ 를 갱신하면 $Q(s,a)$ 만 바뀌는 게 아니라 $Q(s',a')$ 도 함께 움직인다. **쫓아가는 목표가 도망가는** 상황이라 진동·발산이 일어난다. 타깃을 얼려두면 잠시나마 지도학습 회귀 문제가 되어 안정된다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="610" y2="180" stroke="#9AAAB8"/><line x1="70" y1="25" x2="70" y2="180" stroke="#9AAAB8"/>
<path d="M70,181 72,181 74,181 75,183 77,184 79,183 81,183 83,182 84,182 86,183 88,181 90,182 92,181 93,180 95,181 97,179 99,178 101,176 102,176 104,177 106,176 108,175 110,173 111,172 113,173 115,174 117,173 119,171 120,172 122,171 124,172 126,172 128,171 129,172 131,171 133,169 135,169 137,170 138,169 140,169 142,167 144,168 146,169 147,166 149,167 151,165 153,165 155,163 156,164 158,163 160,163 162,164 164,165 165,164 167,163 169,163 171,163 173,163 174,163 176,163 178,164 180,163 182,163 183,165 185,164 187,163 189,161 191,160 192,160 194,159 196,160 198,158 200,156 201,155 203,155 205,154 207,152 209,152 210,153 212,150 214,150 216,150 218,150 219,151 221,150 223,150 225,150 227,150 228,147 230,146 232,145 234,145 236,145 237,144 239,144 241,142 243,140 245,140 246,140 248,140 250,140 252,139 254,140 255,142 257,142 259,140 261,143 263,142 264,142 266,142 268,141 270,142 272,140 273,138 275,136 277,136 279,134 281,132 282,130 284,131 286,132 288,130 290,131 291,130 293,131 295,132 297,132 299,133 300,132 302,131 304,130 306,129 308,129 309,129 311,129 313,128 315,128 317,126 318,126 320,124 322,123 324,123 326,123 327,122 329,121 331,121 333,120 335,119 336,119 338,117 340,116 342,114 344,111 345,112 347,112 349,111 351,110 353,109 354,110 356,108 358,110 360,110 362,109 363,109 365,107 367,107 369,109 371,108 372,105 374,103 376,102 378,102 380,101 381,102 383,101 385,100 387,99 389,97 390,95 392,94 394,92 396,91 398,89 399,88 401,86 403,83 405,84 407,81 408,81 410,79 412,77 414,76 416,77 417,77 419,77 421,78 423,78 425,78 426,76 428,77 430,78 432,79 434,78 435,78 437,77 439,77 441,74 443,76 444,75 446,73 448,73 450,74 452,71 453,69 455,70 457,70 459,70 461,69 462,70 464,70 466,69 468,69 470,69 471,69 473,67 475,64 477,65 479,63 480,63 482,63 484,62 486,61 488,61 489,60 491,58 493,58 495,55 497,53 498,53 500,54 502,52 504,51 506,52 507,53 509,52 511,52 513,50 515,51 516,52 518,52 520,52 522,52 524,53 525,53 527,51 529,49 531,49 533,50 534,51 536,50 538,49 540,48 542,51 543,48 545,48 547,48 549,44 551,42 552,39 554,38 556,38 558,38 560,40 561,40 563,39 565,38 567,36 569,35 570,35 572,37 574,37 576,37 578,36 579,35 581,33 583,34 585,33 587,33 588,32 590,32 592,30 594,33 596,34 597,32 599,31 601,32 603,31 605,30 606,29 608,29" fill="none" stroke="#3D4A8C" stroke-width="1.6" opacity="0.8"/>
<path d="M70,181 72,181 74,181 75,181 77,181 79,181 81,181 83,181 84,181 86,181 88,181 90,181 92,181 93,181 95,181 97,181 99,181 101,181 102,181 104,181 106,181 108,181 110,181 111,181 113,181 115,181 117,181 119,181 120,181 122,181 124,181 126,181 128,181 129,181 131,181 133,181 135,181 137,181 138,181 140,181 142,181 144,181 146,181 147,181 149,181 151,181 153,181 155,181 156,181 158,181 160,181 162,181 164,181 165,181 167,181 169,181 171,181 173,181 174,181 176,181 178,164 180,164 182,164 183,164 185,164 187,164 189,164 191,164 192,164 194,164 196,164 198,164 200,164 201,164 203,164 205,164 207,164 209,164 210,164 212,164 214,164 216,164 218,164 219,164 221,164 223,164 225,164 227,164 228,164 230,164 232,164 234,164 236,164 237,164 239,164 241,164 243,164 245,164 246,164 248,164 250,164 252,164 254,164 255,164 257,164 259,164 261,164 263,164 264,164 266,164 268,164 270,164 272,164 273,164 275,164 277,164 279,164 281,164 282,164 284,164 286,132 288,132 290,132 291,132 293,132 295,132 297,132 299,132 300,132 302,132 304,132 306,132 308,132 309,132 311,132 313,132 315,132 317,132 318,132 320,132 322,132 324,132 326,132 327,132 329,132 331,132 333,132 335,132 336,132 338,132 340,132 342,132 344,132 345,132 347,132 349,132 351,132 353,132 354,132 356,132 358,132 360,132 362,132 363,132 365,132 367,132 369,132 371,132 372,132 374,132 376,132 378,132 380,132 381,132 383,132 385,132 387,132 389,132 390,132 392,132 394,92 396,92 398,92 399,92 401,92 403,92 405,92 407,92 408,92 410,92 412,92 414,92 416,92 417,92 419,92 421,92 423,92 425,92 426,92 428,92 430,92 432,92 434,92 435,92 437,92 439,92 441,92 443,92 444,92 446,92 448,92 450,92 452,92 453,92 455,92 457,92 459,92 461,92 462,92 464,92 466,92 468,92 470,92 471,92 473,92 475,92 477,92 479,92 480,92 482,92 484,92 486,92 488,92 489,92 491,92 493,92 495,92 497,92 498,92 500,92 502,52 504,52 506,52 507,52 509,52 511,52 513,52 515,52 516,52 518,52 520,52 522,52 524,52 525,52 527,52 529,52 531,52 533,52 534,52 536,52 538,52 540,52 542,52 543,52 545,52 547,52 549,52 551,52 552,52 554,52 556,52 558,52 560,52 561,52 563,52 565,52 567,52 569,52 570,52 572,52 574,52 576,52 578,52 579,52 581,52 583,52 585,52 587,52 588,52 590,52 592,52 594,52 596,52 597,52 599,52 601,52 603,52 605,52 606,52 608,52" fill="none" stroke="#B7791F" stroke-width="2.4"/>
<path d="M70,180 72,180 74,180 75,180 77,180 79,180 81,180 83,180 84,180 86,180 88,180 90,180 92,180 93,180 95,180 97,180 99,180 101,180 102,180 104,180 106,180 108,180 110,180 111,180 113,180 115,179 117,179 119,179 120,179 122,179 124,179 126,179 128,178 129,178 131,178 133,178 135,178 137,178 138,177 140,177 142,177 144,177 146,177 147,177 149,176 151,176 153,176 155,176 156,175 158,175 160,175 162,175 164,174 165,174 167,174 169,174 171,174 173,173 174,173 176,173 178,173 180,173 182,172 183,172 185,172 187,172 189,172 191,171 192,171 194,171 196,171 198,171 200,170 201,170 203,170 205,169 207,169 209,169 210,168 212,168 214,168 216,167 218,167 219,167 221,166 223,166 225,166 227,165 228,165 230,165 232,164 234,164 236,163 237,163 239,163 241,162 243,162 245,161 246,161 248,160 250,160 252,160 254,159 255,159 257,159 259,158 261,158 263,158 264,157 266,157 268,157 270,156 272,156 273,156 275,155 277,155 279,154 281,154 282,154 284,153 286,153 288,152 290,152 291,151 293,151 295,151 297,150 299,150 300,149 302,149 304,149 306,148 308,148 309,148 311,147 313,147 315,146 317,146 318,146 320,145 322,145 324,144 326,144 327,143 329,143 331,143 333,142 335,142 336,141 338,141 340,140 342,140 344,139 345,139 347,138 349,138 351,137 353,136 354,136 356,135 358,135 360,134 362,134 363,133 365,133 367,132 369,132 371,131 372,131 374,130 376,130 378,129 380,129 381,128 383,127 385,127 387,126 389,126 390,125 392,125 394,124 396,123 398,122 399,122 401,121 403,120 405,120 407,119 408,118 410,117 412,116 414,116 416,115 417,114 419,113 421,113 423,112 425,111 426,111 428,110 430,109 432,109 434,108 435,107 437,107 439,106 441,106 443,105 444,104 446,104 448,103 450,103 452,102 453,101 455,101 457,100 459,99 461,99 462,98 464,98 466,97 468,97 470,96 471,96 473,95 475,94 477,94 479,93 480,93 482,92 484,91 486,91 488,90 489,90 491,89 493,88 495,88 497,87 498,86 500,86 502,85 504,84 506,84 507,83 509,82 511,82 513,81 515,81 516,80 518,79 520,79 522,78 524,78 525,77 527,77 529,76 531,76 533,75 534,75 536,74 538,74 540,73 542,73 543,72 545,72 547,71 549,71 551,70 552,70 554,69 556,68 558,68 560,67 561,67 563,66 565,65 567,65 569,64 570,64 572,63 574,63 576,62 578,62 579,61 581,61 583,60 585,59 587,59 588,58 590,58 592,57 594,57 596,56 597,56 599,55 601,55 603,54 605,54 606,53 608,53" fill="none" stroke="#1F8A4C" stroke-width="2.4" stroke-dasharray="6 3"/>
<g font-size="11" font-weight="700"><text x="340" y="94" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">온라인 θ</text><text x="403" y="110" fill="#8A4B12" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">하드 복사 (C = 60)</text><text x="250" y="182" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">소프트 τ = 0.02</text></g>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">학습 스텝 → (세로: 파라미터 하나의 값, 개념도)</text>
</svg>
<figcaption>타깃 망 갱신 방식 두 가지. 하드 복사는 C 스텝 동안 타깃을 완전히 고정했다가 한 번에 따라잡고(계단), 소프트 갱신은 매 스텝 τ 만큼만 따라가 약 1/τ 스텝 뒤처진 매끄러운 이동평균이 된다. 어느 쪽이든 핵심은 "타깃이 예측보다 느리게 움직이게" 만들어 쫓고 쫓기는 진동을 끊는 것이다.</figcaption>
</figure>

부드러운 갱신(soft update) $\theta^-\leftarrow\tau\theta+(1-\tau)\theta^-$ ($\tau\approx0.005$)도 널리 쓰인다.

## 4. DQN 의 다른 설계 결정

- **출력 구조**: 입력 $s$ 하나로 **모든 행동의 $Q$ 를 동시에** 출력 → 한 번의 순전파로 $\max$ 계산
- **프레임 스태킹**: 4프레임을 쌓아 속도 정보 확보(마르코프성 회복)
- **보상 클리핑**: 보상을 $[-1,1]$ 로 잘라 게임마다 다른 스케일을 통일. 대신 보상 크기 구분을 잃는다
- **$\epsilon$ 어닐링**: 1.0 → 0.1 로 선형 감소
- **Huber 손실**: 큰 TD 오차의 영향을 제한해 안정화

## 5. Rainbow — 개선들의 종합

| 기법 | 해결하는 문제 |
|---|---|
| **Double DQN** | 최대화 편향 — 선택은 온라인 망, 평가는 타깃 망 |
| **Dueling** | $Q=V+(A-\bar A)$ 분리 — 행동이 무의미한 상태에서 $V$ 를 효율적으로 학습 |
| **PER** | 정보량 많은 전이 우선 |
| **다중 스텝** | n-스텝 반환으로 편향-분산 조절 |
| **분포적 RL(C51)** | 기댓값이 아니라 **수익의 분포**를 학습 |
| **Noisy Nets** | 가중치 잡음으로 학습되는 탐험 |

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rldq3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="75" width="90" height="46" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="65" y="95" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">상태 s</text><text x="65" y="110" text-anchor="middle" font-size="10" fill="#22303C">화면 4프레임</text>
<rect x="150" y="75" width="110" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="205" y="95" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">공유 CNN</text><text x="205" y="110" text-anchor="middle" font-size="10" fill="#3D4A8C">특징 추출</text>
<rect x="310" y="30" width="120" height="40" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="370" y="47" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">V(s)</text><text x="370" y="62" text-anchor="middle" font-size="10" fill="#166B3A">스칼라 1개</text>
<rect x="310" y="126" width="120" height="40" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="370" y="143" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">A(s, a)</text><text x="370" y="158" text-anchor="middle" font-size="10" fill="#8A4B12">행동 수만큼</text>
<rect x="480" y="75" width="180" height="46" rx="8" fill="#FFF" stroke="#22303C" stroke-width="1.4"/><text x="570" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">Q = V + (A − mean A)</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#rldq3)"><path d="M110,98 H148"/><path d="M260,90 L308,52"/><path d="M260,106 L308,144"/><path d="M430,50 L478,90"/><path d="M430,146 L478,108"/></g>
<text x="480" y="150" font-size="10" fill="#5E6B78">평균을 빼서 V 와 A 의</text><text x="480" y="164" font-size="10" fill="#5E6B78">분해가 유일해지게 고정</text>
<text x="20" y="190" font-size="10.5" fill="#5E6B78">예: 도로에 차가 없을 때는 어느 방향으로 핸들을 꺾든 비슷하다 → A ≈ 0 이고 V 만 배우면 된다</text>
</svg>
<figcaption>Dueling 구조. Q 를 "이 상태가 얼마나 좋은가(V)"와 "그중 이 행동이 평균보다 얼마나 나은가(A)"로 나눠 출력한다. 어떤 행동을 해서 얻은 경험이든 V 갱신에 쓰이므로, 행동이 결과에 별 영향을 주지 않는 상태가 많은 게임에서 학습이 빨라진다.</figcaption>
</figure>

Rainbow 는 이 여섯을 결합해 개별 기법보다 크게 앞섰다. 절제 실험에서 **우선순위 재생과 다중 스텝의 기여가 가장 컸다.**

**Double DQN 의 구현**은 놀랍도록 간단하다.

$$y = r+\gamma\,Q_{\theta^-}\!\left(s',\ \arg\max_{a'}Q_\theta(s',a')\right)$$

이미 있는 두 네트워크의 역할만 나누면 된다.

**숫자로 보는 Double DQN** — 다음 상태 $s'$ 의 참값이 모든 행동에서 0 인데, 추정치에 잡음이 끼어 있다.

| | $a_1$ | $a_2$ | $a_3$ | 타깃에 들어가는 값 |
|---|---|---|---|---|
| 온라인 망 $Q_\theta(s',\cdot)$ | 0.3 | **1.2** | −0.4 | — |
| 타깃 망 $Q_{\theta^-}(s',\cdot)$ | **0.9** | −0.1 | 0.2 | — |
| DQN: $\max_a Q_{\theta^-}$ | | | | $0.9$ ($a_1$ 이 타깃 망에서 우연히 큼) |
| Double DQN: $Q_{\theta^-}(s',\arg\max Q_\theta)$ | | | | $Q_{\theta^-}(s',a_2)=-0.1$ |

두 망이 **같은 행동을 동시에** 과대추정할 이유가 없으므로, 한쪽이 고르고 다른 쪽이 매기면 잡음이 평균적으로 상쇄된다. 이런 +0.9 짜리 편향이 매 스텝 $\gamma$ 배로 상류 상태에 전파되는 것이 DQN 의 Q 값 폭주의 정체다.

```python
with torch.no_grad():
    a_star = q_online(s2).argmax(dim=1, keepdim=True)          # 선택: 온라인 망
    q_next = q_target(s2).gather(1, a_star).squeeze(1)          # 평가: 타깃 망
    y = r + gamma * (1 - done) * q_next                         # 종료 상태는 부트스트랩 X
q_sa = q_online(s).gather(1, a.unsqueeze(1)).squeeze(1)
loss = F.smooth_l1_loss(q_sa, y)                                # Huber
```

**분포적 RL**: $Z(s,a)$ 의 분포 전체를 학습하면 같은 기댓값이라도 위험 구조를 구분할 수 있고, 학습 신호가 풍부해져 표현 학습에 도움이 된다는 것이 실험적 발견이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="150" x2="610" y2="150" stroke="#9AAAB8"/>
<rect x="66" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="70" y="150" width="4" height="0" fill="#D6455D"/><rect x="77" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="81" y="150" width="4" height="0" fill="#D6455D"/><rect x="88" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="92" y="150" width="4" height="0" fill="#D6455D"/><rect x="98" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="102" y="150" width="4" height="0" fill="#D6455D"/><rect x="109" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="113" y="150" width="4" height="0" fill="#D6455D"/><rect x="120" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="124" y="150" width="4" height="0" fill="#D6455D"/><rect x="131" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="135" y="150" width="4" height="0" fill="#D6455D"/><rect x="142" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="146" y="150" width="4" height="0" fill="#D6455D"/><rect x="152" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="156" y="150" width="4" height="0" fill="#D6455D"/><rect x="163" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="167" y="149" width="4" height="1" fill="#D6455D"/><rect x="174" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="178" y="148" width="4" height="2" fill="#D6455D"/><rect x="185" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="189" y="143" width="4" height="7" fill="#D6455D"/><rect x="196" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="200" y="132" width="4" height="18" fill="#D6455D"/><rect x="206" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="210" y="117" width="4" height="33" fill="#D6455D"/><rect x="217" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="221" y="102" width="4" height="48" fill="#D6455D"/><rect x="228" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="232" y="95" width="4" height="55" fill="#D6455D"/><rect x="239" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="243" y="102" width="4" height="48" fill="#D6455D"/><rect x="250" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="254" y="117" width="4" height="33" fill="#D6455D"/><rect x="260" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="264" y="132" width="4" height="18" fill="#D6455D"/><rect x="271" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="275" y="143" width="4" height="7" fill="#D6455D"/><rect x="282" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="286" y="148" width="4" height="2" fill="#D6455D"/><rect x="293" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="297" y="149" width="4" height="1" fill="#D6455D"/><rect x="304" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="308" y="150" width="4" height="0" fill="#D6455D"/><rect x="314" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="318" y="150" width="4" height="0" fill="#D6455D"/><rect x="325" y="149" width="4" height="1" fill="#3D4A8C"/><rect x="329" y="150" width="4" height="0" fill="#D6455D"/><rect x="336" y="145" width="4" height="5" fill="#3D4A8C"/><rect x="340" y="150" width="4" height="0" fill="#D6455D"/><rect x="347" y="135" width="4" height="15" fill="#3D4A8C"/><rect x="351" y="150" width="4" height="0" fill="#D6455D"/><rect x="358" y="114" width="4" height="36" fill="#3D4A8C"/><rect x="362" y="150" width="4" height="0" fill="#D6455D"/><rect x="368" y="83" width="4" height="67" fill="#3D4A8C"/><rect x="372" y="150" width="4" height="0" fill="#D6455D"/><rect x="379" y="53" width="4" height="97" fill="#3D4A8C"/><rect x="383" y="150" width="4" height="0" fill="#D6455D"/><rect x="390" y="40" width="4" height="110" fill="#3D4A8C"/><rect x="394" y="150" width="4" height="0" fill="#D6455D"/><rect x="401" y="53" width="4" height="97" fill="#3D4A8C"/><rect x="405" y="150" width="4" height="0" fill="#D6455D"/><rect x="412" y="83" width="4" height="67" fill="#3D4A8C"/><rect x="416" y="150" width="4" height="0" fill="#D6455D"/><rect x="422" y="114" width="4" height="36" fill="#3D4A8C"/><rect x="426" y="150" width="4" height="0" fill="#D6455D"/><rect x="433" y="135" width="4" height="15" fill="#3D4A8C"/><rect x="437" y="150" width="4" height="0" fill="#D6455D"/><rect x="444" y="145" width="4" height="5" fill="#3D4A8C"/><rect x="448" y="150" width="4" height="0" fill="#D6455D"/><rect x="455" y="149" width="4" height="1" fill="#3D4A8C"/><rect x="459" y="150" width="4" height="0" fill="#D6455D"/><rect x="466" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="470" y="150" width="4" height="0" fill="#D6455D"/><rect x="476" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="480" y="150" width="4" height="0" fill="#D6455D"/><rect x="487" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="491" y="149" width="4" height="1" fill="#D6455D"/><rect x="498" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="502" y="148" width="4" height="2" fill="#D6455D"/><rect x="509" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="513" y="143" width="4" height="7" fill="#D6455D"/><rect x="520" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="524" y="132" width="4" height="18" fill="#D6455D"/><rect x="530" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="534" y="117" width="4" height="33" fill="#D6455D"/><rect x="541" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="545" y="102" width="4" height="48" fill="#D6455D"/><rect x="552" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="556" y="95" width="4" height="55" fill="#D6455D"/><rect x="563" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="567" y="102" width="4" height="48" fill="#D6455D"/><rect x="574" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="578" y="117" width="4" height="33" fill="#D6455D"/><rect x="584" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="588" y="132" width="4" height="18" fill="#D6455D"/><rect x="595" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="599" y="143" width="4" height="7" fill="#D6455D"/><rect x="606" y="150" width="4" height="0" fill="#3D4A8C"/><rect x="610" y="148" width="4" height="2" fill="#D6455D"/>
<line x1="394" y1="30" x2="394" y2="150" stroke="#22303C" stroke-dasharray="3 3"/><text x="398" y="32" font-size="10.5" fill="#22303C">두 행동 모두 기댓값 Q = 2</text>
<text x="414" y="60" font-size="11" font-weight="700" fill="#3D4A8C">행동 1: 안정적으로 +2 근처</text>
<text x="75" y="88" font-size="11" font-weight="700" fill="#D6455D">행동 2: 반반 확률로 −4 또는 +8</text>
<text x="70" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">-10</text><text x="205" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">-5</text><text x="340" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="475" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">5</text><text x="610" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">10</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">반환값 Z(s, a) — C51 은 [−10, 10] 을 51개 원자로 나눈 범주 분포로 표현</text>
</svg>
<figcaption>분포적 RL 이 보는 것. 일반 DQN 에게 두 행동은 Q = 2 로 똑같지만, 반환값의 분포는 완전히 다르다. 분포 전체를 예측하게 하면 위험을 구분할 수 있고, "평균 하나"보다 훨씬 풍부한 학습 신호가 신경망의 표현 학습을 돕는다.</figcaption>
</figure>

## 6. 실무 감각

| 항목 | 관례 |
|---|---|
| 리플레이 크기 | $10^5\sim10^6$ |
| 학습 시작 전 워밍업 | 수만 전이 |
| 타깃 갱신 주기 | 1k~10k 스텝 또는 soft $\tau=0.005$ |
| 옵티마이저 | Adam, lr $10^{-4}$ 내외 |
| 배치 | 32~256 |
| 학습 빈도 | 환경 스텝 4회당 1회 갱신 등 |

**진단 팁**
- **$Q$ 값이 계속 커지면** 발산 신호 → 학습률↓, 타깃 갱신 주기↑, Double DQN
- 손실이 작은데 성능이 나쁘면 → 타깃이 잘못됐거나 탐험 부족
- **평균 $Q$ 와 실제 반환값을 비교**하면 과대추정을 직접 관찰할 수 있다

> **DQN 은 연속 행동에 쓸 수 없다.** $\max_a$ 를 계산하려면 행동을 열거해야 하기 때문이다. 연속 제어는 정책을 직접 학습하는 방법(6·8장)이 필요하다.

## 정리

- 함수근사 목적함수는 타깃의 $\theta$ 의존을 무시하는 **반경사법**이라 보장이 약하다.
- **치명적 삼중주**(함수근사 + 부트스트랩 + off-policy)가 겹치면 발산할 수 있다. 심층 Q-러닝은 셋을 모두 쓴다.
- **경험 재생**은 상관을 끊고 샘플 효율을 올린다. **타깃 네트워크**는 움직이는 목표를 잠시 고정한다.
- **Double DQN**(선택/평가 분리), **Dueling**($V+A$), **PER**, **n-스텝**, **분포적 RL**, **Noisy Nets** → Rainbow.
- 진단은 **$Q$ 값 추이**를 보는 것이 핵심이다.
- DQN 은 $\max_a$ 때문에 **연속 행동에 적용 불가**하다.
- 가장 작은 삼중주 예제(w → 2w): off-policy 분포에서 TD 갱신이 **매 스텝 $(1+\alpha(2\gamma-1))$ 배**로 폭주한다. on-policy 또는 MC 로 바꾸면 수렴한다.
- 타깃 망은 하드 복사(C 스텝 고정) 또는 소프트 갱신($\tau$, 약 $1/\tau$ 스텝 지연) — 둘 다 **타깃을 느리게** 만든다.
- Dueling 은 $V$ 와 $A$ 를 분리, C51 은 같은 기댓값 아래 **다른 위험 구조**를 구분한다.
