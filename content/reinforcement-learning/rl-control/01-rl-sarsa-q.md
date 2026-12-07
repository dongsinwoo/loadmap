---
id: rl-sarsa-q
title: "SARSA와 Q-러닝 — on-policy vs off-policy"
level: core
minutes: 35
tags: ["SARSA", "Q러닝", "온폴리시", "오프폴리시"]
prereq: [rl-mc-td]
summary: "한 글자 차이가 만드는 완전히 다른 행동"
---

## 1. 제어로 넘어가기

예측(가치 추정)에서 제어(최적 정책 찾기)로 가려면 $V$ 가 아니라 $Q$ 를 학습해야 한다(모델 없이 행동을 고르려면). 그리고 **GPI** 를 적용한다: $Q$ 를 조금 평가하고, $\epsilon$-탐욕으로 조금 개선한다.

## 2. SARSA — on-policy

이름이 갱신에 쓰이는 다섯 요소 $(S,A,R,S',A')$ 에서 왔다.

$$Q(S_t,A_t)\leftarrow Q(S_t,A_t)+\alpha\left[R_{t+1}+\gamma\,Q(S_{t+1},\underbrace{A_{t+1}}_{\text{실제 한 행동}})-Q(S_t,A_t)\right]$$

$A_{t+1}$ 은 **현재 정책이 실제로 선택한 행동**이다. 따라서 SARSA 는 $\epsilon$-탐욕 정책의 가치, 즉 **탐험 중 실수까지 포함한 가치**를 학습한다.

## 3. Q-러닝 — off-policy

$$Q(S_t,A_t)\leftarrow Q(S_t,A_t)+\alpha\left[R_{t+1}+\gamma\max_{a}Q(S_{t+1},a)-Q(S_t,A_t)\right]$$

$\max$ 를 쓴다. 실제로 어떤 행동을 했든 상관없이 **최적 정책의 가치**를 학습한다.

| | SARSA | Q-러닝 |
|---|---|---|
| 타깃 | $Q(S',A')$ | $\max_a Q(S',a)$ |
| 학습 대상 | 현재 행동정책의 가치 | **최적 정책의 가치** |
| 행동정책 = 타깃정책 | 예 (on-policy) | 아니오 (**off-policy**) |
| 탐험 반영 | 함 | 안 함 |
| 데이터 재사용 | 어려움 | **가능**(리플레이 버퍼) |

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rloo" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="160" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">on-policy (SARSA)</text>
<rect x="40" y="40" width="110" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="95" y="65" text-anchor="middle" font-size="11" fill="#3D4A8C">정책 π (ε-탐욕)</text>
<rect x="190" y="40" width="100" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8"/><text x="240" y="65" text-anchor="middle" font-size="11" fill="#22303C">방금 경험</text>
<path d="M150,60 H188" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#rloo)"/><path d="M240,80 V110 H95 V82" stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#rloo)"/>
<text x="167" y="126" text-anchor="middle" font-size="10.5" fill="#5E6B78">같은 π 를 평가·개선 → 경험은 한 번 쓰고 버림</text>
<text x="500" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#B7791F">off-policy (Q-러닝)</text>
<rect x="360" y="40" width="110" height="40" rx="8" fill="#FBF7EE" stroke="#B7791F"/><text x="415" y="58" text-anchor="middle" font-size="11" fill="#8A4B12">행동정책 b</text><text x="415" y="72" text-anchor="middle" font-size="10" fill="#8A4B12">(탐험, 과거 정책, 사람)</text>
<rect x="500" y="40" width="80" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8"/><text x="540" y="58" text-anchor="middle" font-size="11" fill="#22303C">경험 버퍼</text><text x="540" y="72" text-anchor="middle" font-size="10" fill="#5E6B78">재사용 가능</text>
<rect x="500" y="110" width="140" height="40" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="570" y="128" text-anchor="middle" font-size="11" fill="#166B3A">타깃정책 π = greedy(Q)</text><text x="570" y="142" text-anchor="middle" font-size="10" fill="#166B3A">max 로 학습</text>
<path d="M470,60 H498" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#rloo)"/><path d="M540,80 V108" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#rloo)"/>
<text x="500" y="176" text-anchor="middle" font-size="10.5" fill="#5E6B78">데이터를 모은 정책 ≠ 배우는 정책 → 리플레이 버퍼·오프라인 RL 이 가능</text>
</svg>
<figcaption>on-policy 는 "지금의 나"가 모은 데이터로 "지금의 나"를 평가하므로 정책이 바뀌면 옛 데이터는 쓸모가 없어진다. off-policy 는 누가 모았든 (s, a, r, s′) 만 있으면 max 타깃으로 최적 Q 를 배울 수 있어, 경험 재사용(DQN 의 리플레이 버퍼)과 사람 시연·로그 데이터 학습이 가능해진다.</figcaption>
</figure>

## 4. 절벽 걷기 — 차이가 드러나는 순간

절벽 옆을 지나 목표에 가는 격자 문제. 절벽에 빠지면 큰 벌점.

- **Q-러닝**: 절벽 바로 옆의 **최단 경로**를 학습한다(최적 정책이므로). 하지만 $\epsilon$-탐욕으로 행동하면 가끔 무작위로 절벽에 떨어져 **실제 온라인 성능은 나쁘다.**
- **SARSA**: 탐험 중 떨어질 위험을 가치에 반영해 절벽에서 **떨어진 안전 경로**를 학습한다. 최적은 아니지만 **실제 성능은 더 좋다.**

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="60" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="94" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="128" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="162" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="196" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="230" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="264" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="298" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="332" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="366" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="400" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="434" y="30" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="60" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="94" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="128" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="162" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="196" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="230" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="264" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="298" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="332" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="366" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="400" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="434" y="64" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="60" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="94" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="128" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="162" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="196" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="230" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="264" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="298" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="332" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="366" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="400" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="434" y="98" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="60" y="132" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/><rect x="94" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="128" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="162" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="196" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="230" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="264" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="298" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="332" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="366" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="400" y="132" width="32" height="32" rx="3" fill="#FDF1F3" stroke="#D6455D"/><rect x="434" y="132" width="32" height="32" rx="3" fill="#F4F7F9" stroke="#E1E7EC"/>
<text x="281" y="153" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">절벽 (보상 −100, 출발점으로)</text>
<text x="77" y="153" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">S</text><text x="451" y="153" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">G</text>
<path d="M77,149 77,115 77,81 111,81 111,47 145,47 179,47 213,47 247,47 281,47 315,47 349,47 383,47 383,81 417,81 451,81 451,115 451,149" fill="none" stroke="#3D4A8C" stroke-width="3" stroke-linejoin="round"/><path d="M77,149 77,115 111,115 145,115 179,115 213,115 247,115 281,115 315,115 349,115 383,115 417,115 451,115 451,149" fill="none" stroke="#B7791F" stroke-width="3" stroke-linejoin="round"/>
<g font-size="11" font-weight="700"><text x="60" y="190" fill="#3D4A8C">━ SARSA 가 학습한 경로: 절벽에서 멀리 (안전)</text><text x="60" y="210" fill="#B7791F">━ Q-러닝이 학습한 경로: 절벽 바로 위 (최단)</text></g>
</svg>
<figcaption>4×12 절벽 걷기에서 ε = 0.1, α = 0.5 로 500 에피소드 학습한 뒤의 탐욕 경로(실제 시뮬레이션 결과). 매 스텝 −1 이므로 최단 경로가 최적이지만, 그 길은 탐험으로 한 번만 잘못 디뎌도 −100 이다. SARSA 는 "내가 10% 확률로 엉뚱한 칸을 고른다"는 사실까지 Q 에 반영하기 때문에 한두 줄 위로 돌아간다.</figcaption>
</figure>

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="190" x2="540" y2="190" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="190" stroke="#9AAAB8"/>
<line x1="70" y1="30" x2="540" y2="30" stroke="#F4F7F9"/><text x="64" y="34" text-anchor="end" font-size="10" fill="#5E6B78">0</text><line x1="70" y1="63" x2="540" y2="63" stroke="#F4F7F9"/><text x="64" y="67" text-anchor="end" font-size="10" fill="#5E6B78">-25</text><line x1="70" y1="97" x2="540" y2="97" stroke="#F4F7F9"/><text x="64" y="101" text-anchor="end" font-size="10" fill="#5E6B78">-50</text><line x1="70" y1="130" x2="540" y2="130" stroke="#F4F7F9"/><text x="64" y="134" text-anchor="end" font-size="10" fill="#5E6B78">-75</text><line x1="70" y1="163" x2="540" y2="163" stroke="#F4F7F9"/><text x="64" y="167" text-anchor="end" font-size="10" fill="#5E6B78">-100</text>
<line x1="70" y1="47" x2="540" y2="47" stroke="#9AAAB8" stroke-dasharray="3 3"/><text x="536" y="42" text-anchor="end" font-size="10" fill="#5E6B78">최단 경로 −13</text>
<path d="M70,190 71,190 72,190 73,190 74,190 75,190 76,190 77,190 78,190 78,190 79,190 80,190 81,190 82,179 83,170 84,162 85,153 86,146 87,140 88,134 89,126 90,123 91,118 92,117 93,113 94,111 94,109 95,110 96,109 97,108 98,108 99,106 100,106 101,103 102,103 103,101 104,98 105,95 106,92 107,89 108,87 109,86 109,85 110,84 111,82 112,82 113,82 114,83 115,83 116,83 117,83 118,82 119,81 120,81 121,79 122,79 123,77 124,75 125,74 125,73 126,72 127,72 128,72 129,71 130,71 131,73 132,73 133,73 134,74 135,74 136,74 137,74 138,74 139,74 140,74 141,73 141,73 142,74 143,73 144,74 145,74 146,74 147,74 148,74 149,75 150,75 151,75 152,73 153,74 154,73 155,74 156,74 156,73 157,73 158,72 159,72 160,72 161,72 162,72 163,72 164,72 165,72 166,72 167,71 168,72 169,71 170,71 171,72 172,72 172,72 173,72 174,71 175,71 176,71 177,70 178,70 179,71 180,70 181,70 182,69 183,69 184,68 185,68 186,68 187,68 188,68 188,68 189,68 190,70 191,70 192,71 193,71 194,72 195,72 196,73 197,73 198,73 199,72 200,71 201,72 202,71 203,71 203,71 204,71 205,71 206,70 207,70 208,71 209,71 210,70 211,70 212,71 213,69 214,70 215,71 216,72 217,71 218,71 219,70 219,71 220,71 221,71 222,72 223,71 224,70 225,69 226,70 227,69 228,69 229,68 230,68 231,69 232,69 233,69 234,70 235,70 235,68 236,69 237,69 238,69 239,68 240,68 241,66 242,66 243,66 244,65 245,66 246,66 247,67 248,67 249,67 250,67 250,67 251,68 252,67 253,68 254,68 255,67 256,67 257,66 258,66 259,65 260,66 261,67 262,68 263,67 264,66 265,67 266,67 266,68 267,68 268,68 269,67 270,67 271,66 272,67 273,67 274,67 275,67 276,67 277,69 278,69 279,70 280,70 281,72 282,71 282,72 283,71 284,73 285,72 286,71 287,70 288,71 289,70 290,69 291,69 292,68 293,68 294,67 295,67 296,67 297,68 297,68 298,67 299,68 300,67 301,67 302,67 303,67 304,68 305,68 306,67 307,67 308,66 309,66 310,67 311,67 312,67 313,68 313,66 314,66 315,66 316,66 317,66 318,65 319,64 320,63 321,64 322,64 323,64 324,65 325,66 326,67 327,67 328,68 329,68 329,70 330,71 331,71 332,72 333,71 334,71 335,71 336,71 337,70 338,71 339,69 340,69 341,69 342,68 343,68 344,69 344,69 345,69 346,69 347,69 348,69 349,69 350,69 351,69 352,68 353,68 354,67 355,66 356,66 357,66 358,65 359,65 360,65 360,65 361,64 362,64 363,64 364,64 365,64 366,63 367,65 368,66 369,66 370,66 371,67 372,67 373,66 374,67 375,68 376,69 376,69 377,67 378,68 379,67 380,67 381,67 382,67 383,67 384,68 385,67 386,67 387,67 388,67 389,67 390,67 391,66 391,66 392,65 393,65 394,65 395,65 396,64 397,65 398,65 399,66 400,67 401,66 402,66 403,65 404,66 405,65 406,66 407,68 407,68 408,68 409,68 410,68 411,68 412,69 413,69 414,70 415,69 416,66 417,67 418,67 419,67 420,67 421,69 422,70 423,71 423,73 424,74 425,75 426,74 427,74 428,76 429,76 430,74 431,72 432,71 433,69 434,68 435,68 436,68 437,68 438,65 438,65 439,65 440,65 441,64 442,65 443,64 444,64 445,63 446,64 447,65 448,64 449,65 450,65 451,66 452,65 453,67 454,67 454,70 455,71 456,72 457,72 458,72 459,72 460,73 461,73 462,73 463,72 464,69 465,70 466,68 467,68 468,68 469,68 470,69 470,70 471,70 472,70 473,71 474,70 475,70 476,70 477,69 478,69 479,68 480,67 481,67 482,67 483,66 484,66 485,65 485,65 486,66 487,66 488,65 489,65 490,65 491,65 492,65 493,65 494,67 495,68 496,67 497,67 498,69 499,69 500,70 501,70 501,70 502,70 503,69 504,68 505,69 506,68 507,67 508,67 509,67 510,67 511,67 512,66 513,66 514,66 515,66 516,66 517,66 517,66 518,66 519,66 520,67 521,68 522,68 523,68 524,68 525,68 526,68 527,68 528,68 529,67 530,68 531,68 532,68 532,67 533,67 534,66 535,67 536,67 537,67 538,68 539,67" fill="none" stroke="#3D4A8C" stroke-width="2"/>
<path d="M70,190 71,190 72,190 73,190 74,190 75,190 76,190 77,190 78,190 78,190 79,190 80,190 81,189 82,183 83,170 84,166 85,161 86,158 87,155 88,150 89,145 90,141 91,136 92,132 93,130 94,126 94,123 95,119 96,118 97,116 98,115 99,114 100,111 101,111 102,107 103,106 104,106 105,103 106,102 107,100 108,101 109,100 109,102 110,100 111,100 112,100 113,98 114,97 115,96 116,94 117,93 118,93 119,92 120,93 121,92 122,91 123,91 124,92 125,92 125,92 126,93 127,94 128,94 129,93 130,94 131,96 132,97 133,98 134,98 135,98 136,95 137,94 138,93 139,94 140,95 141,94 141,95 142,93 143,93 144,93 145,94 146,94 147,96 148,96 149,96 150,96 151,96 152,95 153,96 154,96 155,96 156,98 156,99 157,98 158,97 159,98 160,96 161,99 162,99 163,97 164,98 165,96 166,96 167,96 168,97 169,96 170,98 171,95 172,95 172,97 173,96 174,95 175,96 176,95 177,96 178,96 179,96 180,98 181,99 182,99 183,99 184,99 185,97 186,96 187,93 188,95 188,95 189,93 190,93 191,93 192,95 193,95 194,95 195,95 196,97 197,96 198,96 199,95 200,93 201,92 202,90 203,89 203,90 204,93 205,93 206,91 207,92 208,92 209,95 210,96 211,96 212,96 213,95 214,94 215,97 216,98 217,96 218,96 219,94 219,94 220,94 221,95 222,94 223,92 224,88 225,87 226,89 227,90 228,91 229,91 230,92 231,91 232,93 233,94 234,96 235,98 235,96 236,97 237,97 238,98 239,96 240,98 241,99 242,99 243,98 244,99 245,100 246,100 247,100 248,98 249,97 250,98 250,98 251,97 252,97 253,95 254,94 255,93 256,93 257,95 258,95 259,94 260,94 261,96 262,95 263,96 264,96 265,98 266,99 266,97 267,97 268,95 269,97 270,95 271,96 272,95 273,98 274,96 275,96 276,99 277,100 278,100 279,99 280,98 281,98 282,101 282,99 283,98 284,98 285,96 286,94 287,93 288,91 289,92 290,92 291,90 292,89 293,89 294,89 295,88 296,87 297,90 297,93 298,93 299,93 300,96 301,97 302,96 303,97 304,97 305,98 306,96 307,95 308,94 309,93 310,92 311,92 312,93 313,93 313,92 314,93 315,94 316,94 317,94 318,95 319,93 320,93 321,94 322,92 323,95 324,97 325,98 326,98 327,99 328,100 329,101 329,101 330,101 331,103 332,102 333,99 334,99 335,97 336,96 337,95 338,95 339,96 340,96 341,96 342,96 343,97 344,97 344,97 345,98 346,100 347,100 348,98 349,98 350,99 351,99 352,99 353,100 354,102 355,101 356,100 357,99 358,99 359,101 360,97 360,98 361,98 362,97 363,98 364,101 365,101 366,101 367,100 368,98 369,101 370,101 371,101 372,102 373,100 374,97 375,98 376,99 376,99 377,100 378,100 379,99 380,98 381,97 382,98 383,98 384,98 385,97 386,100 387,100 388,100 389,100 390,101 391,101 391,102 392,104 393,101 394,100 395,99 396,97 397,95 398,96 399,97 400,96 401,94 402,94 403,95 404,96 405,95 406,95 407,98 407,98 408,98 409,98 410,97 411,96 412,97 413,96 414,97 415,96 416,94 417,94 418,92 419,90 420,92 421,94 422,94 423,94 423,94 424,95 425,95 426,95 427,96 428,97 429,96 430,95 431,95 432,95 433,96 434,96 435,97 436,95 437,96 438,97 438,96 439,95 440,96 441,95 442,96 443,95 444,95 445,95 446,95 447,94 448,94 449,96 450,95 451,96 452,94 453,95 454,95 454,95 455,95 456,97 457,98 458,97 459,97 460,97 461,99 462,97 463,96 464,97 465,96 466,95 467,95 468,94 469,94 470,93 470,92 471,91 472,92 473,93 474,93 475,93 476,92 477,93 478,93 479,94 480,93 481,94 482,93 483,93 484,95 485,94 485,95 486,94 487,96 488,95 489,98 490,97 491,97 492,100 493,100 494,100 495,98 496,98 497,98 498,98 499,99 500,98 501,99 501,95 502,94 503,94 504,96 505,96 506,94 507,94 508,92 509,91 510,92 511,92 512,92 513,93 514,92 515,93 516,95 517,95 517,95 518,96 519,94 520,96 521,97 522,96 523,97 524,98 525,97 526,98 527,98 528,98 529,99 530,99 531,99 532,98 532,99 533,97 534,100 535,99 536,98 537,100 538,98 539,97" fill="none" stroke="#B7791F" stroke-width="2"/>
<text x="552" y="72" font-size="11" font-weight="700" fill="#3D4A8C">SARSA ≈ -28.6</text>
<text x="552" y="100" font-size="11" font-weight="700" fill="#B7791F">Q-러닝 ≈ -49.5</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="70" y="206">0</text><text x="305" y="206">250</text><text x="540" y="206">500</text><text x="305" y="224">에피소드 (ε = 0.1 로 행동하며 받은 보상 합, 100회 평균)</text></g>
</svg>
<figcaption>같은 실험에서 학습 중 실제로 받은 에피소드 보상. Q-러닝은 최적 경로를 알고 있음에도 그 경로에서 탐험하다 절벽에 떨어지는 일이 잦아 온라인 성능이 더 낮다(오른쪽 숫자는 100회 이후 평균). "무엇을 배우는가(최적 정책)"와 "배우는 동안 얼마나 잘하는가"는 다른 질문이다.</figcaption>
</figure>

**같은 경험, 다른 갱신** — $\alpha=0.5$, $\gamma=1$. 절벽 옆 칸 $s$ 에서 오른쪽으로 가서 보상 $-1$ 을 받고 $s'$ 에 도착했다. $s'$ 의 Q 값은 "오른쪽 $=-10$, 아래(절벽) $=-100$" 이고 현재 $Q(s,\text{오른쪽})=-12$ 다. ε-탐욕이 이번엔 $s'$ 에서 **아래**를 골랐다.

| | 타깃 | 갱신 후 $Q(s,\text{오른쪽})$ |
|---|---|---|
| SARSA | $-1+Q(s',\text{아래})=-101$ | $-12+0.5(-101+12)=-56.5$ |
| Q-러닝 | $-1+\max=-1+(-10)=-11$ | $-12+0.5(-11+12)=-11.5$ |

SARSA 는 "이 칸에 오면 다음에 실수로 떨어질 수도 있다"를 값에 새기고, Q-러닝은 그 실수를 없던 일로 친다. 이런 갱신이 쌓여 SARSA 의 절벽 옆 칸 가치가 낮아지고, 결국 위쪽 경로를 택하게 된다.

> **교훈: 탐험하면서 행동할 때는 "탐험 중 실수"를 고려하는 것이 실제로 유리하다.** 실제 로봇처럼 실패 비용이 큰 환경에서 SARSA 계열(또는 위험 민감 방법)이 선호되는 이유다. $\epsilon\to0$ 이면 두 방법은 같아진다.

## 5. Expected SARSA

$$Q(S,A)\leftarrow Q(S,A)+\alpha\left[R+\gamma\sum_{a}\pi(a\mid S')Q(S',a)-Q(S,A)\right]$$

$A'$ 을 샘플링하는 대신 **정책에 대한 기댓값**을 취한다.

- $A'$ 샘플링의 분산이 사라져 SARSA 보다 안정적
- $\pi$ 를 탐욕 정책으로 두면 **Q-러닝이 정확히 특수 케이스**가 된다
- 계산 비용은 $|A|$ 배(이산 행동에서는 무시할 수준)

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<circle cx="70" cy="100" r="16" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="70" y="105" text-anchor="middle" font-size="12" fill="#22303C">S′</text>
<line x1="86" y1="100" x2="160" y2="50" stroke="#9AAAB8"/><circle cx="166" cy="50" r="6" fill="#22303C"/><text x="180" y="54" font-size="11" fill="#22303C">a₁: Q = 2</text><line x1="86" y1="100" x2="160" y2="100" stroke="#9AAAB8"/><circle cx="166" cy="100" r="6" fill="#22303C"/><text x="180" y="104" font-size="11" fill="#22303C">a₂: Q = 5 (최대)</text><line x1="86" y1="100" x2="160" y2="150" stroke="#9AAAB8"/><circle cx="166" cy="150" r="6" fill="#22303C"/><text x="180" y="154" font-size="11" fill="#22303C">a₃: Q = 3</text>
<text x="180" y="180" font-size="10.5" fill="#5E6B78">ε-탐욕 π: a₂ 에 0.933, 나머지 0.033씩</text>
<rect x="380" y="18" width="290" height="44" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="390" y="36" font-size="11.5" font-weight="700" fill="#3D4A8C">SARSA: 실제로 뽑힌 A′ 의 값</text><text x="390" y="53" font-size="10.5" fill="#22303C">a₁ 이 뽑혔다면 → 2.0</text><rect x="380" y="73" width="290" height="44" rx="6" fill="#FFF" stroke="#B7791F"/><text x="390" y="91" font-size="11.5" font-weight="700" fill="#B7791F">Q-러닝: max_a Q(S′, a)</text><text x="390" y="108" font-size="10.5" fill="#22303C">항상 → 5.0</text><rect x="380" y="128" width="290" height="44" rx="6" fill="#FFF" stroke="#1F8A4C"/><text x="390" y="146" font-size="11.5" font-weight="700" fill="#1F8A4C">Expected SARSA: Σ π(a|S′) Q(S′, a)</text><text x="390" y="163" font-size="10.5" fill="#22303C">0.033·2 + 0.933·5 + 0.033·3 ≈ 4.83</text>
</svg>
<figcaption>다음 상태 S′ 에서 세 알고리즘이 타깃에 넣는 값. SARSA 는 실제로 고른 행동을 써서 탐험의 실수(가끔 a₁)까지 반영하지만 어떤 행동이 뽑히냐에 따라 타깃이 출렁인다. Expected SARSA 는 그 출렁임을 정책 기댓값으로 없애고, Q-러닝은 행동정책을 무시하고 최댓값만 본다(정책이 완전 탐욕이면 Expected SARSA 와 같아진다).</figcaption>
</figure>

SARSA·Q-러닝·Expected SARSA 가 하나의 틀로 통합되는 지점이다.

## 6. 최대화 편향과 Double Q-러닝

$\max$ 연산의 문제: 추정치에 잡음이 있을 때

$$\mathbb{E}\left[\max_a \hat Q(a)\right] \ge \max_a\mathbb{E}\left[\hat Q(a)\right]$$

**추정치의 최댓값은 최댓값의 추정치보다 크다**(옌센 부등식). 우연히 과대추정된 행동이 선택되고, 그 값이 타깃에 들어가 편향이 전파된다. 모든 행동의 참값이 같아도 $Q$ 가 양수로 부풀어 오른다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="170" x2="640" y2="170" stroke="#9AAAB8"/>
<line x1="70" y1="131" x2="640" y2="131" stroke="#F4F7F9"/><text x="64" y="135" text-anchor="end" font-size="10" fill="#5E6B78">0.5</text><line x1="70" y1="92" x2="640" y2="92" stroke="#F4F7F9"/><text x="64" y="96" text-anchor="end" font-size="10" fill="#5E6B78">1</text><line x1="70" y1="53" x2="640" y2="53" stroke="#F4F7F9"/><text x="64" y="57" text-anchor="end" font-size="10" fill="#5E6B78">1.5</text><text x="64" y="174" text-anchor="end" font-size="10" fill="#5E6B78">0</text>
<rect x="95" y="171" width="26" height="-1" fill="#D6455D"/><text x="108" y="166" text-anchor="middle" font-size="10" fill="#D6455D">-0.01</text><rect x="125" y="170" width="26" height="2" fill="#1F8A4C"/><text x="138" y="164" text-anchor="middle" font-size="10" fill="#166B3A">-0.01</text><text x="123" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">1</text><rect x="173" y="126" width="26" height="44" fill="#D6455D"/><text x="186" y="121" text-anchor="middle" font-size="10" fill="#D6455D">0.56</text><rect x="203" y="170" width="26" height="2" fill="#1F8A4C"/><text x="216" y="164" text-anchor="middle" font-size="10" fill="#166B3A">0.00</text><text x="201" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">2</text><rect x="251" y="104" width="26" height="66" fill="#D6455D"/><text x="264" y="99" text-anchor="middle" font-size="10" fill="#D6455D">0.85</text><rect x="281" y="170" width="26" height="2" fill="#1F8A4C"/><text x="294" y="164" text-anchor="middle" font-size="10" fill="#166B3A">-0.00</text><text x="279" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">3</text><rect x="329" y="90" width="26" height="80" fill="#D6455D"/><text x="342" y="85" text-anchor="middle" font-size="10" fill="#D6455D">1.03</text><rect x="359" y="170" width="26" height="2" fill="#1F8A4C"/><text x="372" y="164" text-anchor="middle" font-size="10" fill="#166B3A">-0.01</text><text x="357" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">4</text><rect x="407" y="72" width="26" height="98" fill="#D6455D"/><text x="420" y="67" text-anchor="middle" font-size="10" fill="#D6455D">1.27</text><rect x="437" y="170" width="26" height="2" fill="#1F8A4C"/><text x="450" y="164" text-anchor="middle" font-size="10" fill="#166B3A">0.00</text><text x="435" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">6</text><rect x="485" y="59" width="26" height="111" fill="#D6455D"/><text x="498" y="54" text-anchor="middle" font-size="10" fill="#D6455D">1.43</text><rect x="515" y="170" width="26" height="2" fill="#1F8A4C"/><text x="528" y="164" text-anchor="middle" font-size="10" fill="#166B3A">-0.00</text><text x="513" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">8</text><rect x="563" y="51" width="26" height="119" fill="#D6455D"/><text x="576" y="46" text-anchor="middle" font-size="10" fill="#D6455D">1.53</text><rect x="593" y="169" width="26" height="2" fill="#1F8A4C"/><text x="606" y="164" text-anchor="middle" font-size="10" fill="#166B3A">0.01</text><text x="591" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">10</text>
<text x="355" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">행동 수 (모든 행동의 참값 = 0, 추정치 잡음 표준편차 1)</text>
<rect x="90" y="20" width="12" height="12" fill="#D6455D"/><text x="108" y="30" font-size="11" fill="#22303C">max_a Q̂(a) — 같은 추정치로 고르고 평가</text>
<rect x="390" y="20" width="12" height="12" fill="#1F8A4C"/><text x="408" y="30" font-size="11" fill="#22303C">Q̂₂(argmax Q̂₁) — 이중 추정</text>
</svg>
<figcaption>최대화 편향 시뮬레이션(각 2만 회 평균). 모든 행동의 참값이 0 이어도, 잡음 섞인 추정치의 최댓값은 평균적으로 양수이고 행동이 많을수록 커진다(10개면 약 +1.5σ). 독립적인 두 번째 추정치로 값을 매기면 이 편향이 사라진다 — Double Q-러닝의 원리다.</figcaption>
</figure>

**Double Q-러닝**: 두 추정치 $Q_1,Q_2$ 를 두고 **선택과 평가를 분리**한다.

$$Q_1(S,A)\leftarrow Q_1(S,A)+\alpha\left[R+\gamma\,Q_2\!\left(S',\ \arg\max_a Q_1(S',a)\right)-Q_1(S,A)\right]$$

$Q_1$ 이 행동을 고르고 $Q_2$ 가 값을 매긴다. $Q_1$ 이 어떤 행동을 우연히 과대추정해도 $Q_2$ 가 같은 잡음을 가질 이유가 없어 편향이 상쇄된다. 매 스텝 두 추정치의 역할을 무작위로 바꾼다.

> 이 아이디어가 그대로 **Double DQN** 으로 이어진다(5장).

## 7. 수렴 조건

**Q-러닝은 다음 조건에서 $Q^*$ 로 확률 1 수렴**한다(Watkins & Dayan, 1992).
- 모든 상태-행동 쌍을 **무한히 자주 방문**
- 학습률이 로빈스-먼로 조건 만족
- 유한 MDP, 표(tabular) 표현

**SARSA 는 추가로 GLIE 조건**이 필요하다: Greedy in the Limit with Infinite Exploration — 탐험은 무한히 하되 $\epsilon\to0$ 으로 결국 탐욕적이 되어야 한다(예: $\epsilon_t=1/t$).

> **주의**: 이 보장은 **표 표현에서만** 성립한다. 신경망 함수근사를 붙이는 순간 어떤 수렴 보장도 사라진다 — 다음 장의 주제다.

## 정리

- **SARSA**(on-policy): 타깃이 $Q(S',A')$ — 실제 한 행동. **탐험 중 실수를 가치에 반영**한다.
- **Q-러닝**(off-policy): 타깃이 $\max_a Q(S',a)$ — 행동정책과 무관하게 **최적 정책**을 학습한다.
- 절벽 걷기: Q-러닝은 최적 경로, SARSA 는 안전 경로. **탐험하며 행동할 때는 SARSA 의 온라인 성능이 낫다.**
- **Expected SARSA** 는 $A'$ 샘플링 분산을 제거하며, Q-러닝을 특수 케이스로 포함한다.
- $\max$ 는 **최대화 편향**을 만든다 → **Double Q-러닝**으로 선택과 평가를 분리.
- 수렴 보장은 **표 표현 + 무한 방문 + 로빈스-먼로**(SARSA 는 GLIE 추가) 조건에서만이다.
- 같은 전이라도 SARSA 는 **실제 다음 행동(실수 포함)**, Q-러닝은 **최선의 다음 행동**으로 타깃을 만든다 — 절벽 실험에서 온라인 보상 약 −29 대 −50.
- 최대화 편향은 행동 수가 많을수록 커진다(참값 0, 잡음 σ=1 에서 10개면 약 +1.5).
