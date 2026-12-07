---
id: dl-rnn
title: "순환 신경망과 장기의존성 문제"
level: core
minutes: 32
tags: ["RNN", "BPTT", "기울기소실", "시퀀스"]
prereq: [dl-backprop]
summary: "시간을 따라 상태를 나르는 구조와 그 한계"
---

## 1. 구조

**RNN(순환 신경망)** 이란 입력을 한 번에 다 받지 않고 시간 순서대로 하나씩 받으면서, 지금까지 읽은 내용을 **은닉상태(hidden state)** 라는 벡터에 담아 다음 시점으로 넘기는 신경망이다. 문장을 왼쪽부터 한 단어씩 읽으며 머릿속 요약을 계속 갱신하는 것과 같다.

$$h_t=\tanh(W_{hh}h_{t-1}+W_{xh}x_t+b),\qquad y_t=W_{hy}h_t$$

$h_t$ 가 그 요약이고, 매 시점 "직전 요약 $h_{t-1}$" 과 "새 입력 $x_t$" 를 섞어 새 요약을 만든다. 핵심은 **모든 시점이 같은 $W$ 를 공유**한다는 것이다. CNN 이 공간에 대해 가중치를 공유하듯 RNN 은 **시간에 대해** 공유한다. 덕분에

- 임의 길이 시퀀스 처리 가능
- 파라미터가 길이와 무관
- 시간 축 평행이동 등변성

$h_t$ 는 **과거 전체의 요약**이며, 이 압축이 RNN 의 힘이자 병목이다.

## 2. 입출력 형태

| 형태 | 예 |
|---|---|
| many-to-one | 감성분류, 시계열 예측 |
| one-to-many | 이미지 캡셔닝 |
| many-to-many(정렬) | 품사 태깅, 프레임 라벨링 |
| many-to-many(비정렬) | 기계번역 — 인코더-디코더 |
| 양방향 | 앞뒤 문맥 모두 필요할 때(실시간 불가) |

여기서 **정렬(aligned)** 이란 입력 하나에 출력 하나가 일대일로 대응한다는 뜻이다. 품사 태깅은 단어마다 품사가 하나씩 붙으니 정렬이지만, 번역은 한국어 5단어가 영어 8단어가 될 수 있으므로 비정렬이다. 비정렬이면 입력을 다 읽어 하나의 벡터로 요약한 뒤(인코더) 그것을 풀어 출력을 생성하는(디코더) 구조가 필요하다. **양방향(bidirectional)** RNN 은 문장을 앞에서 뒤로 읽는 RNN 과 뒤에서 앞으로 읽는 RNN 을 함께 두고 두 요약을 합치는데, 문장이 끝나야 계산이 가능하므로 실시간 처리에는 쓸 수 없다.

## 3. BPTT — 시간을 따라 펼친 역전파

**BPTT(Backpropagation Through Time)** 란 RNN 을 시간 방향으로 펼쳐 놓고 보통의 역전파를 그대로 적용하는 것이다. $T$ 시점짜리 시퀀스를 펼치면 같은 층이 $T$ 번 반복된 깊이 $T$ 의 심층망과 똑같은 모양이 되므로, 새로운 알고리즘이 필요 없다. 기울기는

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dls1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="dls1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="20" y="104" font-size="11" fill="#5E6B78">h₀</text><line x1="36" y1="100" x2="54" y2="100" stroke="#3D4A8C" stroke-width="2" marker-end="url(#dls1)"/>
<rect x="56" y="86" width="68" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="90" y="111" text-anchor="middle" font-size="13" font-weight="700" fill="#3D4A8C">h₁</text>
<rect x="70" y="168" width="40" height="26" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="90" y="186" text-anchor="middle" font-size="12" fill="#22303C">x₁</text>
<line x1="90" y1="168" x2="90" y2="130" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dls1)"/><text x="96" y="152" font-size="10" fill="#5E6B78">W_xh</text>
<line x1="90" y1="86" x2="90" y2="52" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dls1)"/><text x="90" y="42" text-anchor="middle" font-size="11" fill="#22303C">y₁</text><line x1="124" y1="100" x2="194" y2="100" stroke="#3D4A8C" stroke-width="2" marker-end="url(#dls1)"/><text x="160" y="92" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">W_hh</text><line x1="194" y1="116" x2="126" y2="116" stroke="#D6455D" stroke-width="2" marker-end="url(#dls1r)"/><text x="160" y="134" text-anchor="middle" font-size="10" fill="#D6455D">× W_hhᵀ·tanh′</text><rect x="196" y="86" width="68" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="230" y="111" text-anchor="middle" font-size="13" font-weight="700" fill="#3D4A8C">h₂</text>
<rect x="210" y="168" width="40" height="26" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="230" y="186" text-anchor="middle" font-size="12" fill="#22303C">x₂</text>
<line x1="230" y1="168" x2="230" y2="130" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dls1)"/><text x="236" y="152" font-size="10" fill="#5E6B78">W_xh</text>
<line x1="230" y1="86" x2="230" y2="52" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dls1)"/><text x="230" y="42" text-anchor="middle" font-size="11" fill="#22303C">y₂</text><line x1="264" y1="100" x2="334" y2="100" stroke="#3D4A8C" stroke-width="2" marker-end="url(#dls1)"/><text x="300" y="92" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">W_hh</text><line x1="334" y1="116" x2="266" y2="116" stroke="#D6455D" stroke-width="2" marker-end="url(#dls1r)"/><text x="300" y="134" text-anchor="middle" font-size="10" fill="#D6455D">× W_hhᵀ·tanh′</text><rect x="336" y="86" width="68" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="370" y="111" text-anchor="middle" font-size="13" font-weight="700" fill="#3D4A8C">h₃</text>
<rect x="350" y="168" width="40" height="26" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="370" y="186" text-anchor="middle" font-size="12" fill="#22303C">x₃</text>
<line x1="370" y1="168" x2="370" y2="130" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dls1)"/><text x="376" y="152" font-size="10" fill="#5E6B78">W_xh</text>
<line x1="370" y1="86" x2="370" y2="52" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dls1)"/><text x="370" y="42" text-anchor="middle" font-size="11" fill="#22303C">y₃</text><line x1="404" y1="100" x2="474" y2="100" stroke="#3D4A8C" stroke-width="2" marker-end="url(#dls1)"/><text x="440" y="92" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">W_hh</text><line x1="474" y1="116" x2="406" y2="116" stroke="#D6455D" stroke-width="2" marker-end="url(#dls1r)"/><text x="440" y="134" text-anchor="middle" font-size="10" fill="#D6455D">× W_hhᵀ·tanh′</text><rect x="476" y="86" width="68" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="510" y="111" text-anchor="middle" font-size="13" font-weight="700" fill="#3D4A8C">h₄</text>
<rect x="490" y="168" width="40" height="26" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="510" y="186" text-anchor="middle" font-size="12" fill="#22303C">x₄</text>
<line x1="510" y1="168" x2="510" y2="130" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dls1)"/><text x="516" y="152" font-size="10" fill="#5E6B78">W_xh</text>
<line x1="510" y1="86" x2="510" y2="52" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dls1)"/><text x="510" y="42" text-anchor="middle" font-size="11" fill="#22303C">y₄</text>
<text x="620" y="104" font-size="11.5" font-weight="700" fill="#D6455D">L</text><line x1="546" y1="106" x2="612" y2="106" stroke="#D6455D" stroke-dasharray="3 3"/>
<text x="340" y="218" text-anchor="middle" font-size="11" fill="#5E6B78">파란 화살표 = 순전파 (모든 칸이 같은 W_hh) · 빨간 화살표 = BPTT 역전파 (칸을 건널 때마다 같은 행렬이 또 곱해진다)</text>
</svg>
<figcaption>RNN 을 시간축으로 펼치면 같은 층이 T 번 반복된 깊은 망이 된다. L 의 기울기가 h₄ 에서 h₁ 까지 가려면 W_hhᵀ 를 세 번 곱받는다. 시퀀스가 100 이면 100 번이다 — 층마다 가중치가 다른 일반 깊은 망과 달리, 같은 행렬의 거듭제곱이라 줄어들거나 커지는 방향이 매번 같다.</figcaption>
</figure>

$$\frac{\partial L_T}{\partial h_k}=\frac{\partial L_T}{\partial h_T}\prod_{t=k+1}^{T}\frac{\partial h_t}{\partial h_{t-1}},\qquad \frac{\partial h_t}{\partial h_{t-1}}=W_{hh}^\top\operatorname{diag}(\tanh'(\cdot))$$

**같은 행렬 $W_{hh}$ 가 $T-k$ 번 곱해진다.** 여기서 **특이값(singular value)** 이란 행렬이 벡터의 길이를 방향에 따라 몇 배로 늘리는지를 나타내는 값이고, 그중 최대치 $\sigma$ 가 그 행렬이 낼 수 있는 최대 확대율이다. 같은 행렬을 $T-k$ 번 곱하면 확대율도 그만큼 거듭제곱되어 전체는 대략 $\sigma^{T-k}$ 로 변한다. $\sigma$ 가 0.9 만 되어도 100 스텝 뒤에는 $10^{-5}$ 수준으로 사라지고, 1.1 이면 폭발한다.

| 조건 | 결과 |
|---|---|
| $\sigma<1$ | **기울기 소실** — 먼 과거의 영향이 사라져 장기의존성 학습 불가 |
| $\sigma>1$ | **기울기 폭발** — 손실 NaN |

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="20" x2="70" y2="246" stroke="#9AAAB8"/>
<line x1="70" y1="44" x2="590" y2="44" stroke="#F4F7F9"/><text x="64" y="48" text-anchor="end" font-size="10" fill="#5E6B78">1e3</text><line x1="70" y1="66" x2="590" y2="66" stroke="#F4F7F9"/><text x="64" y="70" text-anchor="end" font-size="10" fill="#5E6B78">1e2</text><line x1="70" y1="88" x2="590" y2="88" stroke="#F4F7F9"/><text x="64" y="92" text-anchor="end" font-size="10" fill="#5E6B78">1e1</text><line x1="70" y1="110" x2="590" y2="110" stroke="#9AAAB8"/><text x="64" y="114" text-anchor="end" font-size="10" fill="#5E6B78">1e0</text><line x1="70" y1="132" x2="590" y2="132" stroke="#F4F7F9"/><text x="64" y="136" text-anchor="end" font-size="10" fill="#5E6B78">1e-1</text><line x1="70" y1="154" x2="590" y2="154" stroke="#F4F7F9"/><text x="64" y="158" text-anchor="end" font-size="10" fill="#5E6B78">1e-2</text><line x1="70" y1="176" x2="590" y2="176" stroke="#F4F7F9"/><text x="64" y="180" text-anchor="end" font-size="10" fill="#5E6B78">1e-3</text><line x1="70" y1="198" x2="590" y2="198" stroke="#F4F7F9"/><text x="64" y="202" text-anchor="end" font-size="10" fill="#5E6B78">1e-4</text><line x1="70" y1="220" x2="590" y2="220" stroke="#F4F7F9"/><text x="64" y="224" text-anchor="end" font-size="10" fill="#5E6B78">1e-5</text>
<path d="M70,110 75,109 80,108 86,107 91,106 96,105 101,105 106,104 112,103 117,102 122,101 127,100 132,99 138,98 143,97 148,96 153,95 158,95 164,94 169,93 174,92 179,91 184,90 190,89 195,88 200,87 205,86 210,85 216,85 221,84 226,83 231,82 236,81 242,80 247,79 252,78 257,77 262,76 268,75 273,74 278,74 283,73 288,72 294,71 299,70 304,69 309,68 314,67 320,66 325,65 330,64 335,64 340,63 346,62 351,61 356,60 361,59 366,58 372,57 377,56 382,55 387,54 392,54 398,53 403,52 408,51 413,50 418,49 424,48 429,47 434,46 439,45 444,44 450,44 455,44 460,44 465,44 470,44 476,44 481,44 486,44 491,44 496,44 502,44 507,44 512,44 517,44 522,44 528,44 533,44 538,44 543,44 548,44 554,44 559,44 564,44 569,44 574,44 580,44 585,44 590,44" fill="none" stroke="#D6455D" stroke-width="2.4"/><text x="596" y="48" font-size="11" font-weight="700" fill="#D6455D">RNN σ = 1.1</text><path d="M70,110 75,111 80,112 86,113 91,114 96,115 101,116 106,117 112,118 117,119 122,120 127,121 132,122 138,123 143,124 148,125 153,126 158,127 164,128 169,129 174,130 179,131 184,132 190,133 195,134 200,135 205,136 210,137 216,138 221,139 226,140 231,141 236,142 242,143 247,144 252,145 257,146 262,147 268,148 273,149 278,150 283,151 288,152 294,153 299,154 304,155 309,156 314,157 320,158 325,159 330,160 335,161 340,162 346,163 351,164 356,165 361,166 366,167 372,168 377,169 382,170 387,171 392,172 398,173 403,174 408,175 413,176 418,177 424,178 429,179 434,180 439,181 444,182 450,183 455,184 460,185 465,187 470,188 476,189 481,190 486,191 491,192 496,193 502,194 507,195 512,196 517,197 522,198 528,199 533,200 538,201 543,202 548,203 554,204 559,205 564,206 569,207 574,208 580,209 585,210 590,211" fill="none" stroke="#9AAAB8" stroke-width="2.4"/><text x="596" y="215" font-size="11" font-weight="700" fill="#5E6B78">RNN σ = 0.9</text><path d="M70,110 75,110 80,110 86,110 91,110 96,110 101,111 106,111 112,111 117,111 122,111 127,111 132,111 138,111 143,111 148,111 153,112 158,112 164,112 169,112 174,112 179,112 184,112 190,112 195,112 200,112 205,112 210,113 216,113 221,113 226,113 231,113 236,113 242,113 247,113 252,113 257,113 262,114 268,114 273,114 278,114 283,114 288,114 294,114 299,114 304,114 309,114 314,115 320,115 325,115 330,115 335,115 340,115 346,115 351,115 356,115 361,115 366,115 372,116 377,116 382,116 387,116 392,116 398,116 403,116 408,116 413,116 418,116 424,117 429,117 434,117 439,117 444,117 450,117 455,117 460,117 465,117 470,117 476,117 481,118 486,118 491,118 496,118 502,118 507,118 512,118 517,118 522,118 528,118 533,119 538,119 543,119 548,119 554,119 559,119 564,119 569,119 574,119 580,119 585,120 590,120" fill="none" stroke="#1F8A4C" stroke-width="2.4"/><text x="596" y="124" font-size="11" font-weight="700" fill="#1F8A4C">LSTM f = 0.99</text><path d="M70,110 75,110 80,111 86,111 91,112 96,112 101,113 106,113 112,114 117,114 122,115 127,115 132,116 138,116 143,117 148,117 153,118 158,118 164,119 169,119 174,120 179,120 184,121 190,121 195,122 200,122 205,123 210,123 216,124 221,124 226,125 231,125 236,126 242,126 247,127 252,127 257,128 262,128 268,129 273,129 278,130 283,130 288,131 294,131 299,132 304,132 309,133 314,133 320,134 325,134 330,135 335,135 340,135 346,136 351,136 356,137 361,137 366,138 372,138 377,139 382,139 387,140 392,140 398,141 403,141 408,142 413,142 418,143 424,143 429,144 434,144 439,145 444,145 450,146 455,146 460,147 465,147 470,148 476,148 481,149 486,149 491,150 496,150 502,151 507,151 512,152 517,152 522,153 528,153 533,154 538,154 543,155 548,155 554,156 559,156 564,157 569,157 574,158 580,158 585,159 590,159" fill="none" stroke="#3D4A8C" stroke-width="2.4"/><text x="596" y="163" font-size="11" font-weight="700" fill="#3D4A8C">LSTM f = 0.95</text>
<g font-size="10" fill="#5E6B78" text-anchor="middle"><text x="70" y="232">0</text><text x="330" y="232">50</text><text x="590" y="232">100 스텝 전</text></g>
</svg>
<figcaption>현재 손실의 기울기가 k 스텝 전 상태까지 거슬러 가면 몇 배가 되는지(로그 눈금, 단순화한 상한). 바닐라 RNN 은 확대율 σ 의 k 제곱이라 0.9 면 100 스텝 뒤 10⁻⁵, 1.1 이면 10⁴ 으로 폭발한다. LSTM 의 셀 경로는 망각 게이트 값 f 의 곱이라, 기억이 필요한 칸에서 f 를 0.99 근처로 배우면 100 스텝 뒤에도 신호의 1/3 이 남는다.</figcaption>
</figure>

> CNN 의 깊이 문제와 형태는 같지만 **더 심각하다.** CNN 은 층마다 다른 가중치라 우연한 상쇄를 기대할 수 있지만, RNN 은 **동일 행렬의 거듭제곱**이라 지수적 거동이 확정적이다.

### 대처

- **기울기 클리핑(gradient clipping)**: 기울기 벡터의 크기가 정해 둔 한도를 넘으면 방향은 그대로 두고 길이만 줄여 잘라 내는 것이다. 폭발은 이걸로 대부분 해결된다. `clip_grad_norm_(params, 1.0)` 은 RNN 학습에서 사실상 필수
- **소실은 클리핑으로 해결되지 않는다.** 0 에 가까워진 기울기는 잘라 낼 것이 아니라 애초에 사라지지 않게 해야 하므로 → 구조를 바꿔야 한다(게이트, 다음 절)
- **절단 BPTT(TBPTT)**: 전체가 아니라 $k$ 스텝만 역전파한다. 펼친 그래프를 다 들고 있지 않아도 되니 메모리가 절약되지만, 그보다 긴 의존성은 배우지 못한다
- **직교 초기화(orthogonal init)**: $W_{hh}$ 를 모든 특이값이 정확히 1 인 행렬로 시작해 거듭제곱해도 크기가 변하지 않게 하는 것. IRNN 은 아예 단위행렬로 시작해 ReLU 를 쓴다

## 4. 장기의존성이 왜 본질적으로 어려운가

"프랑스에서 자란 나는 … 유창한 **프랑스어**를 한다"에서 마지막 단어를 맞히려면 수십 토큰 전 정보가 필요하다.

문제는 두 가지다.

1. **기울기 신호가 지수적으로 감쇠**한다 (최적화 문제)
2. **고정 크기 $h_t$ 에 모든 과거를 압축**해야 한다 (표현 문제)

게이트 구조(LSTM/GRU)는 1번을 크게 완화한다. 하지만 2번은 남아 있고, 이것이 어텐션이 등장한 직접적 동기다.

## 5. 실무 이슈

**패딩과 마스킹**: 길이가 다른 시퀀스를 하나의 배치로 묶으려면 짧은 것 뒤에 의미 없는 값을 채워 길이를 맞춰야 하는데(**패딩**), 그 자리는 실제 데이터가 아니므로 손실 계산이나 상태 갱신에 기여하면 안 된다. 여기서 **마스킹(masking)** 이란 "여기는 패딩이니 무시하라"고 표시하는 불리언 배열을 함께 넘겨 그 위치의 기여를 0 으로 만드는 것이다(`pack_padded_sequence`, attention mask).

**Teacher forcing**: 디코더 학습 시 모델이 방금 내놓은 예측 대신 이전 시점의 **정답**을 다음 입력으로 넣는 것이다. 앞을 한 번 틀리면 뒤가 전부 엉키는 사태를 막아 준다. 학습은 빠르고 안정적이지만, 추론 시에는 자기 예측을 입력하므로 오차가 누적되는 **노출 편향(exposure bias)** 이 생긴다. 스케줄드 샘플링 등이 완화책이다.

<figure>
<svg width="680" viewBox="0 0 680 212" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlt" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="14" y="22" font-size="12" font-weight="700" fill="#166B3A">학습 (teacher forcing)</text>
<rect x="140" y="40" width="58" height="26" rx="5" fill="#E7F5EC" stroke="#166B3A"/><text x="169" y="57" text-anchor="middle" font-size="11.5" fill="#166B3A">&lt;s&gt;</text><rect x="270" y="40" width="58" height="26" rx="5" fill="#E7F5EC" stroke="#166B3A"/><text x="299" y="57" text-anchor="middle" font-size="11.5" fill="#166B3A">나는</text><rect x="400" y="40" width="58" height="26" rx="5" fill="#E7F5EC" stroke="#166B3A"/><text x="429" y="57" text-anchor="middle" font-size="11.5" fill="#166B3A">학교에</text><rect x="530" y="40" width="58" height="26" rx="5" fill="#E7F5EC" stroke="#166B3A"/><text x="559" y="57" text-anchor="middle" font-size="11.5" fill="#166B3A">간다</text>
<rect x="140" y="80" width="58" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="169" y="97" text-anchor="middle" font-size="11.5" fill="#3D4A8C">나는</text><rect x="270" y="80" width="58" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="299" y="97" text-anchor="middle" font-size="11.5" fill="#3D4A8C">학교에</text><rect x="400" y="80" width="58" height="26" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="429" y="97" text-anchor="middle" font-size="11.5" fill="#D6455D">갔다 ✗</text><rect x="530" y="80" width="58" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="559" y="97" text-anchor="middle" font-size="11.5" fill="#3D4A8C">&lt;/s&gt;</text>
<text x="130" y="57" text-anchor="end" font-size="10.5" fill="#5E6B78">입력 = 정답</text><text x="130" y="97" text-anchor="end" font-size="10.5" fill="#5E6B78">예측</text>
<text x="340" y="122" text-anchor="middle" font-size="10.5" fill="#5E6B78">3번째에서 틀려도 4번째 입력은 다시 정답 "간다" — 실수가 다음 스텝으로 번지지 않는다</text>
<line x1="14" y1="134" x2="666" y2="134" stroke="#E1E7EC"/>
<text x="14" y="156" font-size="12" font-weight="700" fill="#D6455D">추론 (자기 예측을 입력으로)</text>
<rect x="140" y="166" width="58" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="169" y="183" text-anchor="middle" font-size="11.5" fill="#3D4A8C">&lt;s&gt;</text><rect x="270" y="166" width="58" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="299" y="183" text-anchor="middle" font-size="11.5" fill="#3D4A8C">나는</text><rect x="400" y="166" width="58" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="429" y="183" text-anchor="middle" font-size="11.5" fill="#3D4A8C">학교에</text><rect x="530" y="166" width="58" height="26" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="559" y="183" text-anchor="middle" font-size="11.5" fill="#D6455D">갔다</text>
<g stroke="#5E6B78" marker-end="url(#dlt)"><path d="M198,179 H268" fill="none"/><path d="M328,179 H398" fill="none"/><path d="M458,179 H528" fill="none"/></g>
<text x="664" y="206" text-anchor="end" font-size="10.5" fill="#D6455D">학습 때 본 적 없는 "틀린 문맥" 위에서 계속 예측</text>
</svg>
<figcaption>Teacher forcing 은 학습 중 매 스텝의 입력으로 정답 토큰을 넣는다. 그래서 학습은 빠르고 안정적이지만, 모델은 "앞이 항상 맞은 상황"만 보고 자란다. 추론에서는 자기가 만든 토큰을 이어 쓰므로 한 번 틀리면 처음 보는 문맥에 놓이고 오류가 눈덩이처럼 커진다 — 이것이 노출 편향이다.</figcaption>
</figure>

**상태 초기화**: 문서 단위 학습에서 배치 간 상태를 이어갈지(stateful) 초기화할지 결정해야 한다.

## 6. 시계열 예측에서의 주의

- **분할은 반드시 시간 순**으로 — 미래 데이터로 학습해 과거를 맞히면 실제로는 불가능한 성적이 나온다 (4장 ML 참고)
- 정상성(통계적 성질이 시간에 따라 변하지 않는 성질) 확보를 위한 **차분**(연속한 값의 차이를 쓰는 것)·로그 변환
- 다단계 예측: 한 스텝 예측을 다시 입력에 넣어 반복하는 **재귀 방식**(오차 누적)과, "3스텝 뒤"를 직접 맞히는 모델을 스텝마다 따로 두는 **직접 방식**(모델 여러 개)이 있다
- **단순 베이스라인을 반드시 비교**할 것 — 여기서 **계절 나이브(seasonal naive)** 란 "작년 같은 달 값을 그대로 답한다"처럼 주기만 따라 하는 무학습 예측이다. 딥러닝이 이를 못 이기는 경우가 아주 흔하다
- 표 형식 시계열에서는 부스팅 + **시차 특징**(3일 전 값, 7일 전 값처럼 과거 값을 그냥 열로 만들어 넣은 것)이 RNN 을 이기는 경우가 많다

## 7. RNN 의 계산적 한계

$$h_t = f(h_{t-1}, x_t)$$

**순차 의존성** 때문에 시간 축을 병렬화할 수 없다. GPU 시대에 이것은 치명적이다. 길이 1000 시퀀스는 1000번의 순차 연산이 필요하다.

트랜스포머는 이 의존을 끊어 **모든 시점을 동시에 계산**한다. 성능뿐 아니라 이 병렬성이 대규모 학습을 가능하게 했다.

> 최근 **상태공간모델(SSM; S4, Mamba)** 은 순환 구조를 유지하되 그 안의 비선형을 걷어내 선형으로 만든다. 선형이면 결합법칙이 성립해 앞에서부터 하나씩 계산하지 않고 반씩 묶어 동시에 계산할 수 있고(**병렬 스캔**), 그러면서 추론할 때는 상태 하나만 들고 다니면 되므로 $O(1)$ 메모리다. 길이 $T$ 시퀀스에서 모든 쌍을 보는 트랜스포머의 $O(T^2)$ 비용을 긴 문맥에서 피하려는 시도다.

## 정리

- RNN 은 **시간 축 가중치 공유**로 임의 길이를 처리하고 과거를 $h_t$ 에 압축한다.
- BPTT 는 **같은 행렬의 거듭제곱**이라 기울기 소실·폭발이 CNN 보다 구조적으로 심하다.
- **폭발은 클리핑으로, 소실은 구조(게이트)로** 해결한다. σ = 0.9 면 100 스텝 뒤 신호가 10⁻⁵ 로 줄어든다.
- 장기의존성 문제는 최적화(기울기)와 표현(고정 크기 상태) 두 층위를 가진다.
- Teacher forcing 은 **노출 편향**을 만든다.
- **순차 계산이라 병렬화 불가** — 트랜스포머로 넘어간 결정적 이유.
