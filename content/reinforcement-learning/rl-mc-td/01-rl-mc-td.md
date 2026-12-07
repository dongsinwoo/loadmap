---
id: rl-mc-td
title: "몬테카를로와 TD 학습"
level: core
minutes: 37
tags: ["몬테카를로", "TD", "부트스트랩", "TD람다"]
prereq: [rl-bellman]
summary: "모델 없이 경험만으로 가치를 추정하는 두 방식"
---

> 동적계획법은 $P$ 를 알아야 한다. 모르면? **직접 해보고 평균 내면 된다.** 이 단순한 발상이 모델프리 강화학습의 출발점이며, 여기서 몬테카를로와 TD 라는 두 갈래가 갈린다.

## 1. 몬테카를로 (MC)

에피소드를 끝까지 진행하고 **실제 반환값**으로 갱신한다.

$$V(S_t)\leftarrow V(S_t)+\alpha\left[G_t - V(S_t)\right]$$

| 성질 | 내용 |
|---|---|
| 편향 | **없음** ($G_t$ 는 $V^\pi$ 의 불편추정량) |
| 분산 | **큼** (에피소드 전체의 무작위성이 누적) |
| 마르코프 가정 | 불필요 → **POMDP 에도 적용 가능** |
| 부트스트랩 | 안 함 |
| 초기값 민감도 | 낮음 |
| 제약 | **에피소드가 끝나야 갱신** — 연속 과제 불가 |

**첫 방문 MC vs 모든 방문 MC**: 한 에피소드에서 같은 상태를 여러 번 방문했을 때 처음만 셀지 전부 셀지. 첫 방문은 불편, 모든 방문은 편향이 있지만 둘 다 수렴한다.

## 2. 시간차 학습 (TD)

한 스텝만 진행하고 **자신의 현재 추정치로 나머지를 대신**한다.

$$V(S_t)\leftarrow V(S_t)+\alpha\underbrace{\left[R_{t+1}+\gamma V(S_{t+1})-V(S_t)\right]}_{\text{TD 오차 }\delta_t}$$

**한 스텝 손계산** — $\alpha=0.1$, $\gamma=0.9$, 현재 $V(s)=5$, $V(s')=8$ 이고, 행동 후 보상 $r=1$ 을 받았다.

$$\text{TD 타깃}=1+0.9\cdot8=8.2,\qquad \delta=8.2-5=3.2,\qquad V(s)\leftarrow5+0.1\cdot3.2=5.32$$

에피소드가 끝나기를 기다리지 않고 **방금 한 스텝**만으로 $V(s)$ 를 올렸다. 만약 이 에피소드의 실제 반환값이 $G=4$ 였다면 MC 는 $V(s)\leftarrow5+0.1(4-5)=4.9$ 로 오히려 내렸을 것이다. 누가 맞을지는 $V(s')=8$ 이 얼마나 정확한지(TD 의 편향)와 $G=4$ 가 얼마나 운이었는지(MC 의 분산)에 달려 있다.

$R_{t+1}+\gamma V(S_{t+1})$ 을 **TD 타깃**이라 한다. 이것이 **부트스트랩** — 추정치를 추정치로 갱신하는 것이다.

| 성질 | 내용 |
|---|---|
| 편향 | **있음** (타깃에 추정치 $V(S_{t+1})$ 포함) |
| 분산 | **작음** (한 스텝의 무작위성만) |
| 마르코프 가정 | 필요(활용한다) |
| 온라인 | **매 스텝 갱신** — 연속 과제 가능 |
| 수렴 속도 | 대체로 MC 보다 빠름 |

<figure>
<svg width="680" viewBox="0 0 680 290" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="100" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3D4A8C">DP</text><text x="100" y="34" text-anchor="middle" font-size="10.5" fill="#5E6B78">모든 가지 · 1스텝 · 모델 필요</text><line x1="100" y1="57" x2="60" y2="86" stroke="#3D4A8C" stroke-width="2.2"/><line x1="60" y1="94" x2="40" y2="123" stroke="#3D4A8C" stroke-width="2.2"/><line x1="60" y1="94" x2="80" y2="123" stroke="#3D4A8C" stroke-width="2.2"/><line x1="100" y1="57" x2="140" y2="86" stroke="#3D4A8C" stroke-width="2.2"/><line x1="140" y1="94" x2="120" y2="123" stroke="#3D4A8C" stroke-width="2.2"/><line x1="140" y1="94" x2="160" y2="123" stroke="#3D4A8C" stroke-width="2.2"/><line x1="80" y1="137" x2="80" y2="166" stroke="#E1E7EC" stroke-width="1"/><line x1="80" y1="174" x2="80" y2="203" stroke="#E1E7EC" stroke-width="1"/><rect x="72" y="203" width="16" height="16" fill="#C9D3DD"/><circle cx="80" cy="170" r="4" fill="#C9D3DD"/><circle cx="100" cy="50" r="7" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="60" cy="90" r="4" fill="#3D4A8C"/><circle cx="140" cy="90" r="4" fill="#3D4A8C"/><circle cx="40" cy="130" r="7" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="80" cy="130" r="7" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="120" cy="130" r="7" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="160" cy="130" r="7" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.4"/><text x="330" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#B7791F">몬테카를로</text><text x="330" y="34" text-anchor="middle" font-size="10.5" fill="#5E6B78">표본 1개 · 끝(■)까지</text><line x1="330" y1="57" x2="290" y2="86" stroke="#B7791F" stroke-width="2.2"/><line x1="290" y1="94" x2="270" y2="123" stroke="#E1E7EC" stroke-width="1"/><line x1="290" y1="94" x2="310" y2="123" stroke="#B7791F" stroke-width="2.2"/><line x1="330" y1="57" x2="370" y2="86" stroke="#E1E7EC" stroke-width="1"/><line x1="370" y1="94" x2="350" y2="123" stroke="#E1E7EC" stroke-width="1"/><line x1="370" y1="94" x2="390" y2="123" stroke="#E1E7EC" stroke-width="1"/><line x1="310" y1="137" x2="310" y2="166" stroke="#B7791F" stroke-width="2.2"/><line x1="310" y1="174" x2="310" y2="203" stroke="#B7791F" stroke-width="2.2"/><rect x="302" y="203" width="16" height="16" fill="#B7791F"/><circle cx="310" cy="170" r="4" fill="#B7791F"/><circle cx="330" cy="50" r="7" fill="#B7791F" stroke="#B7791F" stroke-width="1.4"/><circle cx="290" cy="90" r="4" fill="#B7791F"/><circle cx="370" cy="90" r="4" fill="#C9D3DD"/><circle cx="270" cy="130" r="7" fill="#FFF" stroke="#C9D3DD" stroke-width="1.4"/><circle cx="310" cy="130" r="7" fill="#B7791F" stroke="#B7791F" stroke-width="1.4"/><circle cx="350" cy="130" r="7" fill="#FFF" stroke="#C9D3DD" stroke-width="1.4"/><circle cx="390" cy="130" r="7" fill="#FFF" stroke="#C9D3DD" stroke-width="1.4"/><text x="560" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1F8A4C">TD(0)</text><text x="560" y="34" text-anchor="middle" font-size="10.5" fill="#5E6B78">표본 1개 · 1스텝 + V(s′) 추정</text><line x1="560" y1="57" x2="520" y2="86" stroke="#1F8A4C" stroke-width="2.2"/><line x1="520" y1="94" x2="500" y2="123" stroke="#E1E7EC" stroke-width="1"/><line x1="520" y1="94" x2="540" y2="123" stroke="#1F8A4C" stroke-width="2.2"/><line x1="560" y1="57" x2="600" y2="86" stroke="#E1E7EC" stroke-width="1"/><line x1="600" y1="94" x2="580" y2="123" stroke="#E1E7EC" stroke-width="1"/><line x1="600" y1="94" x2="620" y2="123" stroke="#E1E7EC" stroke-width="1"/><line x1="540" y1="137" x2="540" y2="166" stroke="#E1E7EC" stroke-width="1"/><line x1="540" y1="174" x2="540" y2="203" stroke="#E1E7EC" stroke-width="1"/><rect x="532" y="203" width="16" height="16" fill="#C9D3DD"/><circle cx="540" cy="170" r="4" fill="#C9D3DD"/><circle cx="560" cy="50" r="7" fill="#1F8A4C" stroke="#1F8A4C" stroke-width="1.4"/><circle cx="520" cy="90" r="4" fill="#1F8A4C"/><circle cx="600" cy="90" r="4" fill="#C9D3DD"/><circle cx="500" cy="130" r="7" fill="#FFF" stroke="#C9D3DD" stroke-width="1.4"/><circle cx="540" cy="130" r="7" fill="#1F8A4C" stroke="#1F8A4C" stroke-width="1.4"/><circle cx="580" cy="130" r="7" fill="#FFF" stroke="#C9D3DD" stroke-width="1.4"/><circle cx="620" cy="130" r="7" fill="#FFF" stroke="#C9D3DD" stroke-width="1.4"/>
<g font-size="10.5" font-weight="700" text-anchor="middle"><text x="100" y="254" fill="#3D4A8C">폭: 모든 가지</text><text x="100" y="272" fill="#3D4A8C">깊이: 1스텝</text><text x="330" y="254" fill="#8A4B12">폭: 표본 1개</text><text x="330" y="272" fill="#8A4B12">깊이: 끝까지 (부트스트랩 없음)</text><text x="560" y="254" fill="#166B3A">폭: 표본 1개</text><text x="560" y="272" fill="#166B3A">깊이: 1스텝 (부트스트랩)</text></g>
</svg>
<figcaption>세 방법의 백업 범위 비교. 색칠된 부분이 한 번의 갱신에 쓰이는 정보다. DP 는 모델로 모든 가지를 평균하지만 한 스텝만 보고, MC 는 실제로 겪은 한 줄기만 끝(■)까지 따라가며, TD 는 한 줄기를 한 스텝만 따라간 뒤 나머지를 자기 추정치 V(s′) 로 메운다. "폭"을 포기한 대가가 분산이고, "깊이"를 포기한 대가가 (부트스트랩) 편향이다.</figcaption>
</figure>

> **TD 는 DP 와 MC 의 결합**이다. DP 처럼 부트스트랩하고(모델 대신 표본으로), MC 처럼 표본으로 학습한다. 서튼은 이를 "강화학습의 가장 중심적이고 새로운 아이디어"라고 표현했다.

### TD 오차의 신경과학적 의미

도파민 뉴런의 발화 패턴이 TD 오차와 놀랍도록 유사하다는 것이 실험으로 확인되었다(Schultz et al., 1997). 예상보다 좋으면 $\delta>0$ 로 발화 증가, 예상대로면 발화 없음, 예상보다 나쁘면 감소. **알고리즘이 생물학적 학습 메커니즘의 모형이 된 드문 사례**다.

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="200" x2="540" y2="200" stroke="#9AAAB8"/><line x1="70" y1="25" x2="70" y2="200" stroke="#9AAAB8"/>
<text x="64" y="204" text-anchor="end" font-size="10" fill="#5E6B78">0</text><text x="64" y="170" text-anchor="end" font-size="10" fill="#5E6B78">0.05</text><text x="64" y="136" text-anchor="end" font-size="10" fill="#5E6B78">0.1</text><text x="64" y="102" text-anchor="end" font-size="10" fill="#5E6B78">0.15</text><text x="64" y="68" text-anchor="end" font-size="10" fill="#5E6B78">0.2</text><text x="64" y="34" text-anchor="end" font-size="10" fill="#5E6B78">0.25</text>
<path d="M70,40 75,41 79,43 84,45 89,46 94,48 98,50 103,51 108,53 112,54 117,56 122,57 126,58 131,60 136,61 141,63 145,64 150,65 155,66 159,68 164,69 169,70 173,72 178,73 183,74 188,75 192,77 197,78 202,80 206,80 211,82 216,83 220,84 225,85 230,86 235,87 239,88 244,90 249,91 253,91 258,92 263,93 267,94 272,95 277,96 282,97 286,98 291,99 296,100 300,101 305,102 310,103 314,104 319,105 324,106 329,107 333,108 338,109 343,109 347,110 352,110 357,110 361,111 366,112 371,113 376,114 380,114 385,115 390,115 394,116 399,117 404,118 408,119 413,119 418,120 423,121 427,121 432,121 437,122 441,122 446,123 451,123 455,124 460,125 465,125 470,126 474,126 479,127 484,127 488,128 493,128 498,128 502,128 507,129 512,129 517,129 521,130 526,131 531,132 535,132 540,133" fill="none" stroke="#B7791F" stroke-width="2" stroke-dasharray="4 3"/><path d="M70,40 75,44 79,46 84,51 89,55 94,59 98,62 103,65 108,68 112,71 117,74 122,77 126,80 131,82 136,84 141,88 145,89 150,91 155,93 159,95 164,98 169,98 173,100 178,101 183,104 188,106 192,106 197,107 202,108 206,110 211,113 216,115 220,115 225,114 230,115 235,117 239,117 244,118 249,117 253,118 258,119 263,122 267,123 272,123 277,122 282,123 286,122 291,122 296,124 300,126 305,128 310,128 314,127 319,129 324,131 329,131 333,131 338,131 343,132 347,132 352,131 357,130 361,129 366,130 371,131 376,130 380,130 385,132 390,133 394,134 399,135 404,134 408,135 413,135 418,135 423,132 427,132 432,131 437,131 441,132 446,132 451,131 455,132 460,132 465,135 470,135 474,134 479,134 484,136 488,134 493,134 498,136 502,136 507,137 512,137 517,137 521,138 526,140 531,140 535,139 540,139" fill="none" stroke="#B7791F" stroke-width="2" /><path d="M70,40 75,44 79,49 84,53 89,58 94,62 98,66 103,70 108,74 112,78 117,81 122,85 126,88 131,92 136,95 141,98 145,101 150,105 155,107 159,110 164,113 169,116 173,118 178,121 183,123 188,125 192,128 197,130 202,132 206,134 211,136 216,138 220,140 225,141 230,143 235,145 239,146 244,148 249,149 253,151 258,152 263,154 267,155 272,156 277,157 282,158 286,160 291,161 296,162 300,163 305,164 310,165 314,166 319,167 324,167 329,168 333,168 338,169 343,169 347,170 352,170 357,171 361,171 366,172 371,172 376,173 380,173 385,173 390,173 394,174 399,174 404,174 408,174 413,174 418,174 423,175 427,175 432,175 437,175 441,175 446,175 451,175 455,175 460,175 465,175 470,175 474,175 479,176 484,176 488,176 493,175 498,175 502,176 507,176 512,176 517,176 521,176 526,176 531,176 535,176 540,176" fill="none" stroke="#1F8A4C" stroke-width="2" stroke-dasharray="4 3"/><path d="M70,40 75,49 79,57 84,66 89,74 94,81 98,88 103,95 108,101 112,107 117,113 122,118 126,122 131,127 136,131 141,135 145,139 150,142 155,146 159,148 164,151 169,154 173,156 178,158 183,160 188,161 192,162 197,163 202,165 206,165 211,166 216,167 220,167 225,167 230,167 235,167 239,167 244,167 249,168 253,167 258,167 263,167 267,167 272,168 277,167 282,167 286,167 291,167 296,166 300,166 305,165 310,165 314,165 319,165 324,164 329,164 333,163 338,163 343,164 347,164 352,164 357,164 361,164 366,164 371,164 376,164 380,164 385,163 390,162 394,162 399,162 404,162 408,162 413,162 418,161 423,162 427,162 432,161 437,161 441,161 446,161 451,161 455,161 460,161 465,161 470,161 474,161 479,162 484,162 488,162 493,163 498,162 502,163 507,162 512,162 517,162 521,162 526,162 531,162 535,162 540,161" fill="none" stroke="#1F8A4C" stroke-width="2" /><path d="M70,40 75,53 79,66 84,77 89,88 94,98 98,107 103,115 108,123 112,130 117,135 122,141 126,145 131,150 136,152 141,155 145,157 150,159 155,160 159,161 164,161 169,161 173,160 178,160 183,161 188,160 192,159 197,158 202,157 206,157 211,157 216,157 220,157 225,156 230,156 235,155 239,154 244,154 249,153 253,153 258,153 263,153 267,154 272,154 277,153 282,151 286,150 291,152 296,152 300,152 305,152 310,152 314,152 319,152 324,152 329,153 333,152 338,152 343,153 347,153 352,152 357,153 361,153 366,153 371,153 376,153 380,153 385,154 390,154 394,154 399,155 404,156 408,155 413,154 418,153 423,153 427,152 432,152 437,153 441,153 446,153 451,153 455,153 460,152 465,152 470,151 474,151 479,151 484,151 488,151 493,151 498,151 502,152 507,153 512,152 517,153 521,154 526,153 531,154 535,153 540,153" fill="none" stroke="#166B3A" stroke-width="2" stroke-dasharray="1 3"/>
<line x1="556" y1="50" x2="584" y2="50" stroke="#B7791F" stroke-width="2" stroke-dasharray="4 3"/><text x="590" y="54" font-size="10.5" fill="#B7791F">MC α=0.01 · 0.099</text><line x1="556" y1="72" x2="584" y2="72" stroke="#B7791F" stroke-width="2" /><text x="590" y="76" font-size="10.5" fill="#B7791F">MC α=0.03 · 0.090</text><line x1="556" y1="94" x2="584" y2="94" stroke="#1F8A4C" stroke-width="2" stroke-dasharray="4 3"/><text x="590" y="98" font-size="10.5" fill="#1F8A4C">TD α=0.05 · 0.035</text><line x1="556" y1="116" x2="584" y2="116" stroke="#1F8A4C" stroke-width="2" /><text x="590" y="120" font-size="10.5" fill="#1F8A4C">TD α=0.1 · 0.057</text><line x1="556" y1="138" x2="584" y2="138" stroke="#166B3A" stroke-width="2" stroke-dasharray="1 3"/><text x="590" y="142" font-size="10.5" fill="#166B3A">TD α=0.15 · 0.069</text>
<text x="556" y="34" font-size="10.5" font-weight="700" fill="#22303C">100회 후 RMS</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="70" y="216">0</text><text x="305" y="216">50</text><text x="540" y="216">100</text><text x="305" y="232">에피소드 수 (200회 실험 평균)</text></g>
<text x="20" y="112" font-size="10.5" fill="#5E6B78" transform="rotate(-90 20 112)" text-anchor="middle">V 추정 RMS 오차</text>
</svg>
<figcaption>5칸 무작위 보행(가운데에서 출발, 오른쪽 끝 보상 1)에서 MC 와 TD(0) 를 직접 비교한 결과. TD 는 같은 에피소드 수에서 오차가 더 빨리 줄어든다 — 매 스텝 갱신하고, 이웃 상태의 추정치를 재활용하기 때문이다. 다만 α 가 크면(α = 0.15, 점선) 초반엔 빠르지만 잡음 때문에 바닥이 높게 남는다: 상수 학습률은 "빨리 배우기"와 "정확히 수렴하기" 사이의 교환이다.</figcaption>
</figure>

## 3. 편향-분산의 실체

$$\text{MC 타깃}: G_t \qquad \text{TD 타깃}: R_{t+1}+\gamma V(S_{t+1})$$

MC 는 $T-t$ 개 확률변수(보상, 전이, 행동)의 합이라 분산이 누적된다. TD 는 한 스텝만이라 분산이 작지만, $V(S_{t+1})$ 이 틀렸으면 그 오차가 타깃에 그대로 들어간다.

**AB 예제(서튼 & 바르토)**: 같은 데이터에서 MC 와 TD 가 **다른 답**을 낸다.
- MC 는 관측된 반환값의 **평균제곱오차를 최소화**하는 값으로 수렴
- TD 는 데이터로 추정한 MDP 의 **최대우도 모델**에서의 가치로 수렴

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rlab" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">관측된 8개 에피소드</text>
<g font-size="11" fill="#22303C"><text x="20" y="44">A, 0, B, 0 (끝)</text><text x="20" y="64">B, 1 (끝) × 6</text><text x="20" y="84">B, 0 (끝) × 1</text></g>
<circle cx="250" cy="70" r="20" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/><text x="250" y="75" text-anchor="middle" font-size="13" font-weight="700" fill="#3D4A8C">A</text>
<circle cx="370" cy="70" r="20" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/><text x="370" y="75" text-anchor="middle" font-size="13" font-weight="700" fill="#3D4A8C">B</text>
<path d="M272,70 H346" stroke="#5E6B78" stroke-width="1.6" marker-end="url(#rlab)"/><text x="310" y="62" text-anchor="middle" font-size="10.5" fill="#5E6B78">100%, r=0</text>
<path d="M388,58 L440,34" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#rlab)"/><text x="446" y="34" font-size="10.5" fill="#166B3A">75%, r=1 → 끝</text>
<path d="M388,82 L440,106" stroke="#D6455D" stroke-width="1.6" marker-end="url(#rlab)"/><text x="446" y="112" font-size="10.5" fill="#D6455D">25%, r=0 → 끝</text>
<rect x="20" y="118" width="300" height="40" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="30" y="136" font-size="11" font-weight="700" fill="#8A4B12">MC: V(A) = 0</text><text x="30" y="151" font-size="10.5" fill="#8A4B12">A 를 거친 유일한 에피소드의 반환값이 0 이었으니</text>
<rect x="340" y="118" width="320" height="40" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="350" y="136" font-size="11" font-weight="700" fill="#166B3A">TD: V(A) = 0 + V(B) = 0.75</text><text x="350" y="151" font-size="10.5" fill="#166B3A">A 는 항상 B 로 가고, B 의 가치는 6/8 이니</text>
</svg>
<figcaption>서튼 &amp; 바르토의 AB 예제. 같은 8개 에피소드로 학습해도 MC 는 "A 에서 실제로 받은 반환값의 평균"인 0 을, TD 는 데이터로부터 추정한 마르코프 모델(가운데 그림)에서의 가치 0.75 를 답한다. 환경이 정말 마르코프라면 TD 의 답이 새 데이터에서 더 정확하다 — B 에 관한 7개 에피소드를 A 의 추정에도 활용했기 때문이다.</figcaption>
</figure>

즉 TD 는 마르코프 구조를 활용해 데이터에 없는 정보를 채운다. 마르코프 성질이 성립하면 TD 가 유리하고, 깨지면 MC 가 안전하다.

## 4. n-스텝과 TD(λ)

MC 와 TD 사이를 연속적으로 잇는다.

$$G_t^{(n)}=R_{t+1}+\gamma R_{t+2}+\cdots+\gamma^{n-1}R_{t+n}+\gamma^nV(S_{t+n})$$

$n=1$ 이 TD(0), $n=\infty$ 가 MC 다. 실제로 **중간값($n=3\sim10$)이 양 극단보다 좋은 경우가 많다.**

**λ-반환값**: 모든 $n$ 을 기하가중 평균한다.

$$G_t^\lambda=(1-\lambda)\sum_{n=1}^\infty\lambda^{n-1}G_t^{(n)}$$

$\lambda=0$ → TD(0), $\lambda=1$ → MC. **하나의 파라미터로 편향-분산을 연속 조절**한다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="20" font-size="11.5" font-weight="700" fill="#22303C">λ = 0.7 일 때 n-스텝 반환값 G⁽ⁿ⁾ 에 주는 가중치 (1−λ)λⁿ⁻¹</text>
<line x1="60" y1="180" x2="640" y2="180" stroke="#9AAAB8"/>
<rect x="70" y="50" width="36" height="130" fill="#1F8A4C" opacity="0.85"/><text x="88" y="44" text-anchor="middle" font-size="10" fill="#22303C">0.300</text><text x="88" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">1</text><rect x="114" y="89" width="36" height="91" fill="#1F8A4C" opacity="0.85"/><text x="132" y="83" text-anchor="middle" font-size="10" fill="#22303C">0.210</text><text x="132" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">2</text><rect x="158" y="116" width="36" height="64" fill="#1F8A4C" opacity="0.85"/><text x="176" y="110" text-anchor="middle" font-size="10" fill="#22303C">0.147</text><text x="176" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">3</text><rect x="202" y="135" width="36" height="45" fill="#1F8A4C" opacity="0.85"/><text x="220" y="129" text-anchor="middle" font-size="10" fill="#22303C">0.103</text><text x="220" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">4</text><rect x="246" y="149" width="36" height="31" fill="#1F8A4C" opacity="0.85"/><text x="264" y="143" text-anchor="middle" font-size="10" fill="#22303C">0.072</text><text x="264" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">5</text><rect x="290" y="158" width="36" height="22" fill="#1F8A4C" opacity="0.85"/><text x="308" y="152" text-anchor="middle" font-size="10" fill="#22303C">0.050</text><text x="308" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">6</text><rect x="334" y="165" width="36" height="15" fill="#1F8A4C" opacity="0.85"/><text x="352" y="159" text-anchor="middle" font-size="10" fill="#22303C">0.035</text><text x="352" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">7</text><rect x="378" y="169" width="36" height="11" fill="#1F8A4C" opacity="0.85"/><text x="396" y="163" text-anchor="middle" font-size="10" fill="#22303C">0.025</text><text x="396" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">8</text><rect x="422" y="173" width="36" height="7" fill="#1F8A4C" opacity="0.85"/><text x="440" y="167" text-anchor="middle" font-size="10" fill="#22303C">0.017</text><text x="440" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">9</text><rect x="466" y="175" width="36" height="5" fill="#1F8A4C" opacity="0.85"/><text x="484" y="169" text-anchor="middle" font-size="10" fill="#22303C">0.012</text><text x="484" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">10</text><rect x="510" y="176" width="36" height="4" fill="#1F8A4C" opacity="0.85"/><text x="528" y="170" text-anchor="middle" font-size="10" fill="#22303C">0.008</text><text x="528" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">11</text><rect x="554" y="177" width="36" height="3" fill="#1F8A4C" opacity="0.85"/><text x="572" y="171" text-anchor="middle" font-size="10" fill="#22303C">0.006</text><text x="572" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">12</text>
<text x="350" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">n (몇 스텝 실제 보상을 쓰고 부트스트랩할지) — 가중치 합 = 1, 에피소드가 끝나면 남은 가중치는 전부 MC 반환값에</text>
</svg>
<figcaption>TD(λ) 는 1-스텝, 2-스텝, … 반환값을 기하급수 가중치로 섞는다. λ = 0.7 이면 1-스텝 TD 타깃이 30%, 2-스텝이 21%, … 로 점점 줄어든다. λ → 0 이면 막대가 첫 칸에만 몰려 TD(0), λ → 1 이면 고르게 퍼져 MC 가 된다. "n 하나를 고르는" 대신 "모든 n 의 앙상블"을 쓰는 셈이라 특정 n 선택에 덜 민감하다.</figcaption>
</figure>

### 자격 흔적 (eligibility traces)

$G_t^\lambda$ 를 계산하려면 미래를 알아야 해서 온라인 구현이 안 된다. 시선을 뒤집는다 — **"현재의 TD 오차를 과거의 방문 상태들에 얼마나 나눠줄까"**.

$$E_t(s)=\gamma\lambda E_{t-1}(s)+\mathbb{1}[S_t=s]$$
$$V(s)\leftarrow V(s)+\alpha\,\delta_t\,E_t(s)\quad\forall s$$

최근에 자주 방문한 상태일수록 큰 흔적을 갖고 갱신을 많이 받는다. **전방 관점(λ-반환)과 후방 관점(자격 흔적)이 동등**함이 증명되어 있으며, 후자는 온라인·증분적으로 계산된다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="150" x2="630" y2="150" stroke="#9AAAB8"/>
<line x1="117" y1="150" x2="117" y2="164" stroke="#3D4A8C" stroke-width="2"/><text x="117" y="178" text-anchor="middle" font-size="10" fill="#3D4A8C">방문</text><line x1="187" y1="150" x2="187" y2="164" stroke="#3D4A8C" stroke-width="2"/><text x="187" y="178" text-anchor="middle" font-size="10" fill="#3D4A8C">방문</text><line x1="210" y1="150" x2="210" y2="164" stroke="#3D4A8C" stroke-width="2"/><text x="210" y="178" text-anchor="middle" font-size="10" fill="#3D4A8C">방문</text><line x1="397" y1="150" x2="397" y2="164" stroke="#3D4A8C" stroke-width="2"/><text x="397" y="178" text-anchor="middle" font-size="10" fill="#3D4A8C">방문</text>
<path d="M70,150 93,150 93,150 117,150 117,104 140,117 140,117 163,126 163,126 187,133 187,87 210,105 210,59 233,84 233,84 257,103 257,103 280,116 280,116 303,126 303,126 327,132 327,132 350,137 350,137 373,141 373,141 397,143 397,98 420,112 420,112 443,123 443,123 467,130 467,130 490,136 490,136 513,140 513,140 537,143 537,143 560,145 560,145 583,146 583,146 607,147 607,147 630,148 630,148" fill="none" stroke="#1F8A4C" stroke-width="2.2"/>
<text x="64" y="108" text-anchor="end" font-size="10" fill="#5E6B78">1</text><line x1="70" y1="104" x2="630" y2="104" stroke="#F4F7F9"/><text x="64" y="62" text-anchor="end" font-size="10" fill="#5E6B78">2</text><line x1="70" y1="58" x2="630" y2="58" stroke="#F4F7F9"/>
<text x="218" y="55" font-size="10.5" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">연속 방문 → 흔적 누적 1.99</text>
<text x="467" y="109" font-size="10.5" fill="#5E6B78">매 스텝 γλ = 0.72 배로 감쇠</text>
<text x="350" y="194" text-anchor="middle" font-size="10.5" fill="#5E6B78">시간 t → (γ = 0.9, λ = 0.8)</text>
<text x="20" y="95" font-size="10.5" fill="#22303C" transform="rotate(-90 20 95)" text-anchor="middle">E(s)</text>
</svg>
<figcaption>한 상태의 자격 흔적 E(s). 방문할 때마다 1 이 더해지고 매 스텝 γλ 배로 사라진다. 지금 TD 오차 δ 가 생기면 모든 상태가 δ × E(s) 만큼 갱신되므로, "최근에, 자주" 방문한 상태가 공을 많이 받는다. λ = 0 이면 흔적이 즉시 사라져 방금 상태만 갱신(TD(0)), λ = 1 이면 에피소드 내내 남아 MC 와 같은 효과를 낸다.</figcaption>
</figure>

> 자격 흔적은 **공로 배분 문제에 대한 직접적인 답**이다. "지금 좋은 일이 일어났다면, 최근에 한 행동들에 공을 나눠주자."

## 5. 실무 관점

| 상황 | 선택 |
|---|---|
| 에피소드가 짧고 명확 | MC 도 괜찮음 |
| 연속 과제, 온라인 학습 | TD |
| 마르코프성이 의심스러움 | MC 또는 큰 $\lambda$ |
| 함수근사 사용 | TD(작은 $\lambda$)가 불안정할 수 있음(5장) |
| 현대 심층 RL | **n-스텝(3~5) 또는 GAE**(7장) |

**학습률 $\alpha$**: 이론적 수렴 조건은 $\sum\alpha_t=\infty,\ \sum\alpha_t^2<\infty$ (로빈스-먼로 조건)이지만, 실무에서는 비정상 환경 대응을 위해 **작은 상수**를 쓴다. 상수 학습률은 최근 경험에 지수적 가중을 준다.

## 정리

- **MC**: 실제 반환값으로 갱신. 불편·고분산, 에피소드 종료 필요, 마르코프 가정 불필요.
- **TD**: 부트스트랩으로 갱신. 편향·저분산, 온라인 가능, 마르코프 구조를 활용.
- TD 오차 $\delta_t=R+\gamma V(S')-V(S)$ 는 **도파민 신호와 대응**되는 것으로 알려져 있다.
- MC 는 MSE 최소화 해로, TD 는 **최대우도 MDP** 의 해로 수렴한다 — 같은 데이터, 다른 답.
- **n-스텝**과 **TD(λ)** 가 둘 사이를 연속적으로 잇고, 실무에서는 중간값이 최선인 경우가 많다.
- **자격 흔적**은 λ-반환의 온라인 구현이자 공로 배분에 대한 직접적 답이다.
- 무작위 보행 실험에서 TD 는 같은 에피소드 수로 **더 빨리** 오차를 줄이지만, 큰 상수 $\alpha$ 는 바닥 오차를 높인다.
- 자격 흔적은 방문 시 +1, 매 스텝 $\gamma\lambda$ 배로 감쇠 — **"최근에·자주"** 방문한 상태가 공을 받는다.
