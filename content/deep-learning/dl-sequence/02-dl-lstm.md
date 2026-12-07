---
id: dl-lstm
title: "LSTM과 GRU — 게이트로 기억을 관리하기"
level: core
minutes: 29
tags: ["LSTM", "GRU", "게이트", "셀상태"]
prereq: [dl-rnn]
summary: "덧셈 경로를 만들어 기울기를 살린다"
---

## 1. 핵심 아이디어

기울기 소실은 상태가 **매 시점 곱셈으로 변환**되기 때문에 생긴다. 1보다 조금만 작은 수를 백 번 곱하면 0 이 되는 것과 같다. 그렇다면 곱셈을 거치지 않고 **덧셈으로 흐르는 경로**를 따로 만들면 된다.

$$C_t = f_t\odot C_{t-1} + i_t\odot\tilde C_t$$

여기서 **게이트(gate)** 란 0 과 1 사이의 값을 내놓는 작은 신경망으로, 정보가 흐르는 관에 달린 밸브 역할을 한다. $f_t$ 는 옛 기억을 얼마나 통과시킬지, $i_t$ 는 새 정보를 얼마나 흘려 넣을지를 정한다. $\odot$ 는 벡터의 같은 자리끼리 곱하는 **원소별 곱**이므로, 기억의 항목 하나하나에 대해 밸브가 따로 열리고 닫힌다. $f_t\approx1$ 이면 $C_{t-1}$ 이 거의 그대로 전달된다. 야코비안이 $\approx I$ 가 되어 기울기가 감쇠 없이 흐른다 — **ResNet 의 잔차 연결과 정확히 같은 원리**이며, 시간 축에서 2년 앞서 나온 아이디어다(1997).

## 2. LSTM 의 구조

$$f_t=\sigma(W_f[h_{t-1},x_t]+b_f) \quad\text{망각 게이트}$$
$$i_t=\sigma(W_i[h_{t-1},x_t]+b_i) \quad\text{입력 게이트}$$
$$\tilde C_t=\tanh(W_C[h_{t-1},x_t]+b_C) \quad\text{후보}$$
$$C_t=f_t\odot C_{t-1}+i_t\odot\tilde C_t \quad\text{셀 상태 갱신}$$
$$o_t=\sigma(W_o[h_{t-1},x_t]+b_o),\qquad h_t=o_t\odot\tanh(C_t)$$

<figure>
<svg width="680" viewBox="0 0 680 262" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dll" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="dllg" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9" fill="#1F8A4C"/></marker></defs>
<rect x="110" y="30" width="460" height="200" rx="14" fill="#FBFCFD" stroke="#E1E7EC"/>
<line x1="30" y1="56" x2="648" y2="56" stroke="#1F8A4C" stroke-width="4" marker-end="url(#dllg)"/>
<text x="30" y="46" font-size="12" font-weight="700" fill="#166B3A">C_{t−1}</text><text x="650" y="46" text-anchor="end" font-size="12" font-weight="700" fill="#166B3A">C_t</text>
<text x="340" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">셀 상태 — 곱셈 하나(×f)와 덧셈 하나(+)만 지나는 고속도로</text>
<circle cx="200" cy="56" r="13" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="200" y="61" text-anchor="middle" font-size="14" fill="#22303C">×</text>
<circle cx="330" cy="56" r="13" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="330" y="61" text-anchor="middle" font-size="14" fill="#22303C">+</text>
<circle cx="330" cy="110" r="13" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="330" y="115" text-anchor="middle" font-size="14" fill="#22303C">×</text>
<circle cx="480" cy="160" r="13" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="480" y="165" text-anchor="middle" font-size="14" fill="#22303C">×</text>
<rect x="455" y="88" width="50" height="22" rx="4" fill="#FFF" stroke="#5E6B78"/><text x="480" y="103" text-anchor="middle" font-size="11" fill="#22303C">tanh</text>
<g font-size="12" font-weight="700" text-anchor="middle" fill="#FFF">
<rect x="176" y="168" width="48" height="30" rx="6" fill="#D6455D"/><text x="200" y="188">f σ</text>
<rect x="266" y="168" width="48" height="30" rx="6" fill="#3D4A8C"/><text x="290" y="188">i σ</text>
<rect x="336" y="168" width="48" height="30" rx="6" fill="#B7791F"/><text x="360" y="188">C̃ tanh</text>
<rect x="406" y="168" width="48" height="30" rx="6" fill="#8B3DBE"/><text x="430" y="188">o σ</text>
</g>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#dll)">
<line x1="200" y1="168" x2="200" y2="71"/><path d="M290,168 V124 H316"/><path d="M360,168 V124 H344"/><line x1="330" y1="97" x2="330" y2="71"/>
<path d="M480,56 V86"/><line x1="480" y1="110" x2="480" y2="145"/><path d="M430,168 V160 H465"/><path d="M493,160 H600 V230 H650"/>
<path d="M30,244 H140 V210 H430 V200"/><path d="M60,262 H150 V214"/>
</g>
<line x1="150" y1="214" x2="150" y2="210" stroke="#5E6B78"/>
<g stroke="#5E6B78" stroke-width="1.4"><line x1="200" y1="210" x2="200" y2="198"/><line x1="290" y1="210" x2="290" y2="198"/><line x1="360" y1="210" x2="360" y2="198"/></g>
<text x="30" y="240" font-size="11.5" fill="#3D4A8C">h_{t−1}</text><text x="60" y="258" font-size="11.5" fill="#22303C">x_t</text><text x="652" y="226" text-anchor="end" font-size="11.5" font-weight="700" fill="#8B3DBE">h_t</text>
<g font-size="10.5" fill="#22303C"><text x="208" y="128">무엇을 지울까</text><text x="246" y="148">무엇을 쓸까</text><text x="372" y="148">쓸 내용 후보</text><text x="500" y="196">무엇을 내보낼까</text></g>
</svg>
<figcaption>네 개의 작은 층이 모두 [h_{t−1}, x_t] 를 보고 각자 판단한다. 망각 게이트 f(빨강)는 옛 기억을 얼마나 남길지, 입력 게이트 i(파랑)는 후보 C̃(주황)를 얼마나 기록할지, 출력 게이트 o(보라)는 기억 중 무엇을 h_t 로 내보낼지 정한다. 위의 초록 선은 원소별 곱 하나와 덧셈 하나만 지나므로 기울기가 거의 그대로 흐른다.</figcaption>
</figure>

| 요소 | 역할 |
|---|---|
| **셀 상태 $C_t$** | 장기 기억. 고속도로처럼 정보를 나른다 |
| **은닉 상태 $h_t$** | 단기 기억이자 출력 |
| 망각 게이트 | 무엇을 지울까 |
| 입력 게이트 | 무엇을 새로 쓸까 |
| 출력 게이트 | 지금 무엇을 내보낼까 |

$[h_{t-1},x_t]$ 는 직전 은닉 상태와 이번 입력을 그냥 이어 붙인 벡터이고, 네 개의 식이 모두 이 같은 재료를 서로 다른 가중치로 읽어 각자의 판단을 내린다. 게이트는 모두 **시그모이드 $\sigma$** 를 거쳐 $(0,1)$ 값이 되는데, 이는 어떤 실수든 0 과 1 사이로 눌러 주는 S자 함수다. 덕분에 게이트는 딱 열림/닫힘이 아니라 **연속적인 밸브**가 되고, 연속이라 미분이 가능하므로 "언제 잊어야 하는가"까지 역전파로 학습된다.

> **실전 팁**: 망각 게이트 편향 $b_f$ 를 1~2 로 초기화한다. 학습 초기에 $f_t\approx1$ 이 되어 기본적으로 "기억하는" 상태에서 출발하고, 필요할 때 잊는 법을 배운다. 이 한 줄이 수렴을 눈에 띄게 개선한다.

## 3. GRU — 단순화

$$z_t=\sigma(W_z[h_{t-1},x_t]) \quad\text{업데이트 게이트}$$
$$r_t=\sigma(W_r[h_{t-1},x_t]) \quad\text{리셋 게이트}$$
$$\tilde h_t=\tanh(W[r_t\odot h_{t-1},x_t])$$
$$h_t=(1-z_t)\odot h_{t-1}+z_t\odot\tilde h_t$$

- 셀 상태와 은닉 상태를 **하나로 통합**
- 망각·입력 게이트를 $z_t$ 하나로 묶음. 여기서 $(1-z)h_{t-1}+z\tilde h_t$ 처럼 계수의 합이 1 이 되도록 두 값을 섞는 것을 **볼록결합(convex combination)** 이라 하는데, 잊는 만큼만 새로 쓰게 되어 상태의 크기가 저절로 안정된다
- 게이트 3개 → 2개, 파라미터 약 25% 감소

**리셋 게이트 $r_t$** 는 새 후보를 만들 때만 과거를 얼마나 참고할지 정한다. $r_t\approx0$ 이면 과거를 무시하고 이번 입력만으로 후보를 만드는데, 문단이 바뀌는 지점처럼 과거와 끊어야 할 때 쓰인다.

| | LSTM | GRU |
|---|---|---|
| 파라미터 | 많음 | 적음(≈3/4) |
| 속도 | 느림 | 빠름 |
| 아주 긴 시퀀스 | 약간 유리 | — |
| 데이터 적을 때 | — | 유리 |
| 성능 | 과제별로 갈림, **큰 차이 없음** |

> 여러 대규모 비교 연구의 결론은 "**과제에 따라 다르며 평균적으로 대등**"이다. 둘 다 시도해 보는 것이 정답이고, 어느 하나가 원리적으로 우월하지 않다.

## 4. 게이트가 기울기에 하는 일

$$\frac{\partial C_t}{\partial C_{t-1}} = f_t \quad(\text{게이트 값 자체})$$

**학습 가능한 감쇠율**이다. 필요한 정보는 $f\approx1$ 로 오래 보존하고, 불필요하면 $f\approx0$ 으로 즉시 잊는다. 단일 고정 행렬의 거듭제곱이던 바닐라 RNN 과 결정적으로 다르다.

> 그렇다고 소실이 완전히 사라지는 것은 아니다. $f_t<1$ 이면 여전히 누적 곱이라 **수백~수천 스텝 규모에서는 여전히 어렵다.** LSTM 이 "장기의존성을 해결했다"기보다 "실용적 범위를 크게 넓혔다"고 말하는 것이 정확하다.

## 5. 확장

| 확장 | 내용 |
|---|---|
| 양방향(Bi-LSTM) | 앞·뒤 방향 두 개를 이어붙임. 실시간 스트리밍에는 사용 불가 |
| 다층(stacked) | 상위 층이 더 추상적인 시간 패턴 |
| Peephole | 게이트가 $C_{t-1}$ 도 참조 |
| **어텐션 결합** | 인코더-디코더에 어텐션 추가 → 트랜스포머로 가는 다리 |
| ConvLSTM | 게이트를 합성곱으로 → 시공간 데이터 |

**다층(stacked)** 이란 한 LSTM 의 출력 $h_t$ 를 다시 다음 LSTM 의 입력으로 넣어 층을 겹쳐 쌓는 것으로, 아래층이 음소나 단어 수준의 변화를 보면 위층은 문장 수준의 흐름을 본다. **Peephole** 은 게이트들이 $[h_{t-1},x_t]$ 만 보던 것을 셀 상태 $C_{t-1}$ 까지 훔쳐보게(peep) 한 변형이다. **ConvLSTM** 은 게이트 안의 행렬곱을 합성곱으로 바꿔 상태 자체를 벡터가 아닌 이미지로 유지하며, 기상 레이더 영상처럼 공간과 시간이 함께 있는 데이터에 쓴다.

## 6. 오늘날의 위치

트랜스포머가 대부분의 NLP 를 대체했지만 RNN 계열이 여전히 유효한 영역이 있다.

- **저지연 스트리밍 추론**: 토큰 하나가 들어올 때마다 고정 크기 상태 하나만 갱신하면 되므로 $O(1)$ 이다. 반면 트랜스포머는 지금까지 본 모든 토큰의 정보를 **KV 캐시**(어텐션 계산에 필요한 키·값 벡터를 저장해 둔 것)로 들고 있어야 해서 메모리가 길이에 비례해 계속 늘어난다
- **온디바이스·임베디드**: 메모리 예산이 작을 때
- **짧은 시퀀스·소량 데이터**: 트랜스포머는 데이터를 많이 요구
- **온라인 시계열**: 상태를 계속 이어가는 구조가 자연스러움

또한 상태공간모델(S4, Mamba)의 부상은 "선형 순환 + 병렬 학습"이라는 형태로 RNN 의 발상이 되돌아온 것이라 볼 수 있다. **순환 구조는 사라진 것이 아니라 재발명되고 있다.**

## 정리

- 게이트의 핵심은 $C_t=f_t\odot C_{t-1}+i_t\odot\tilde C_t$ 의 **덧셈 경로** — 잔차 연결과 같은 원리.
- LSTM: 셀 상태 + 3게이트. **망각 게이트 편향을 1~2 로 초기화**하는 것이 실전 팁.
- GRU: 상태 통합 + 2게이트로 단순화. 성능은 대체로 대등.
- $\partial C_t/\partial C_{t-1}=f_t$ — **학습 가능한 감쇠율**이 바닐라 RNN 과의 결정적 차이.
- 장기의존성을 완전히 해결한 것은 아니며 **실용 범위를 넓힌 것**이다.
- 스트리밍·온디바이스·짧은 시퀀스에서는 지금도 유효하며, 상태공간모델로 발상이 계승되고 있다.
