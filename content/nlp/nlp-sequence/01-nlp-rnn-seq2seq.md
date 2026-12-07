---
id: nlp-rnn-seq2seq
title: "seq2seq와 어텐션의 등장 — 병목이 남긴 교훈"
level: core
minutes: 31
tags: ["seq2seq", "인코더-디코더", "어텐션", "기울기소실", "교사강요"]
prereq: [nlp-word-vectors, dl-lstm]
summary: "하나의 고정 벡터에 문장을 담으려던 시도가 실패하면서 어텐션이 나왔다"
---

## 1. 문제 설정

기계번역·요약·대화는 **가변 길이 입력을 가변 길이 출력으로** 바꾸는 문제다. 분류와 달리 출력 구조가 정해져 있지 않다.

**seq2seq**(Sutskever et al., 2014)의 답은 단순했다. 인코더 RNN 이 입력을 읽어 최종 은닉 상태 하나(**문맥 벡터**)를 만들고, 디코더 RNN 이 그것으로부터 출력을 생성한다.

$$c=h_T^{enc},\qquad P(y_t\mid y_{<t},x)=g(s_t, y_{t-1}, c)$$

개념적으로 우아하지만 구조적 결함이 있었다. **문장 전체가 고정 크기 벡터 하나를 통과해야 한다.** 문장이 길어질수록 성능이 급격히 떨어졌고, 이 현상이 그래프로 뚜렷하게 관찰되었다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="530" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<polyline points="70,42 78,42 85,42 93,43 101,43 108,44 116,45 124,46 131,47 139,49 147,51 154,53 162,55 170,58 177,62 185,66 193,70 200,75 208,80 216,86 223,92 231,99 239,105 246,111 254,118 262,124 269,130 277,135 285,140 292,144 300,148 308,152 315,155 323,157 331,159 338,161 346,163 354,164 361,165 369,166 377,167 384,167 392,168 400,168 407,168 415,169 423,169 430,169 438,169 446,169 453,170 461,170 469,170 476,170 484,170 492,170 499,170 507,170 515,170 522,170 530,170" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<polyline points="70,50 78,50 85,50 93,50 101,50 108,50 116,50 124,50 131,50 139,50 147,50 154,50 162,50 170,50 177,50 185,50 193,50 200,51 208,51 216,51 223,52 231,52 239,52 246,53 254,53 262,54 269,54 277,54 285,55 292,55 300,55 308,56 315,56 323,56 331,57 338,57 346,57 354,58 361,58 369,58 377,59 384,59 392,59 400,60 407,60 415,61 423,61 430,61 438,62 446,62 453,62 461,63 469,63 476,63 484,64 492,64 499,64 507,65 515,65 522,65 530,66" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<text x="392" y="150" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">고정 문맥 벡터 하나 (seq2seq)</text><text x="331" y="43" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">어텐션 (매 단계 입력 재참조)</text>
<text x="70" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="147" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="223" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">20</text><text x="300" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">30</text><text x="377" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">40</text><text x="453" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">50</text><text x="530" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">60</text><text x="300" y="212" text-anchor="middle" font-size="10.5" fill="#5E6B78">입력 문장 길이 (단어) · 세로: 번역 품질 (BLEU, 개념도)</text>
<text x="545" y="80" font-size="10.5" fill="#22303C">벡터 크기는 고정인데</text><text x="545" y="96" font-size="10.5" fill="#22303C">담을 내용은 길이에</text><text x="545" y="112" font-size="10.5" fill="#22303C">비례해 늘어난다</text>
</svg>
<figcaption>seq2seq 의 병목을 그린 개념도(Bahdanau et al., 2015 의 관찰을 단순화). 입력 전체를 고정 크기 벡터 하나로 요약하는 모델은 문장이 길어지면 품질이 급격히 떨어지고, 매 출력 단계에서 입력 전체를 다시 들여다보는 어텐션 모델은 긴 문장에서도 품질을 유지한다.</figcaption>
</figure>

## 2. 어텐션 — 병목 제거

Bahdanau et al.(2015)의 해법은 "요약하지 말고 필요할 때 돌아가서 보라"는 것이다.

$$e_{ti}=a(s_{t-1},h_i),\qquad \alpha_{ti}=\frac{\exp e_{ti}}{\sum_j \exp e_{tj}},\qquad c_t=\sum_i \alpha_{ti}h_i$$

디코더가 매 출력 단계마다 **입력 위치들에 대한 가중 평균**을 새로 만든다. 가중치는 학습된다.

이 설계가 준 것들:

- 고정 크기 병목 제거 → 긴 문장 성능 회복
- **경로 길이 단축**: 입력의 어느 위치든 디코더에서 한 걸음 거리 → 기울기 전달이 쉬워진다
- **해석 가능성**: 어텐션 가중치가 단어 정렬(alignment)처럼 보인다. 통계 기계번역의 정렬 모델이 명시적 학습 없이 창발한 셈이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="180" y="30" text-anchor="middle" font-size="11" fill="#3D4A8C">I</text><text x="244" y="30" text-anchor="middle" font-size="11" fill="#3D4A8C">ate</text><text x="308" y="30" text-anchor="middle" font-size="11" fill="#3D4A8C">an</text><text x="372" y="30" text-anchor="middle" font-size="11" fill="#3D4A8C">apple</text><text x="436" y="30" text-anchor="middle" font-size="11" fill="#3D4A8C">yesterday</text>
<text x="140" y="60" text-anchor="end" font-size="11.5" fill="#8A4B12">나는</text><rect x="150" y="40" width="60" height="32" fill="#1F8A4C" opacity="0.82"/><text x="180" y="61" text-anchor="middle" font-size="10" fill="#FFF">0.85</text><rect x="214" y="40" width="60" height="32" fill="#1F8A4C" opacity="0.08"/><text x="244" y="61" text-anchor="middle" font-size="10" fill="#22303C">0.03</text><rect x="278" y="40" width="60" height="32" fill="#1F8A4C" opacity="0.07"/><text x="308" y="61" text-anchor="middle" font-size="10" fill="#22303C">0.02</text><rect x="342" y="40" width="60" height="32" fill="#1F8A4C" opacity="0.09"/><text x="372" y="61" text-anchor="middle" font-size="10" fill="#22303C">0.04</text><rect x="406" y="40" width="60" height="32" fill="#1F8A4C" opacity="0.10"/><text x="436" y="61" text-anchor="middle" font-size="10" fill="#22303C">0.06</text><text x="140" y="96" text-anchor="end" font-size="11.5" fill="#8A4B12">어제</text><rect x="150" y="76" width="60" height="32" fill="#1F8A4C" opacity="0.09"/><text x="180" y="97" text-anchor="middle" font-size="10" fill="#22303C">0.04</text><rect x="214" y="76" width="60" height="32" fill="#1F8A4C" opacity="0.08"/><text x="244" y="97" text-anchor="middle" font-size="10" fill="#22303C">0.03</text><rect x="278" y="76" width="60" height="32" fill="#1F8A4C" opacity="0.07"/><text x="308" y="97" text-anchor="middle" font-size="10" fill="#22303C">0.02</text><rect x="342" y="76" width="60" height="32" fill="#1F8A4C" opacity="0.09"/><text x="372" y="97" text-anchor="middle" font-size="10" fill="#22303C">0.04</text><rect x="406" y="76" width="60" height="32" fill="#1F8A4C" opacity="0.83"/><text x="436" y="97" text-anchor="middle" font-size="10" fill="#FFF">0.87</text><text x="140" y="132" text-anchor="end" font-size="11.5" fill="#8A4B12">사과를</text><rect x="150" y="112" width="60" height="32" fill="#1F8A4C" opacity="0.08"/><text x="180" y="133" text-anchor="middle" font-size="10" fill="#22303C">0.03</text><rect x="214" y="112" width="60" height="32" fill="#1F8A4C" opacity="0.10"/><text x="244" y="133" text-anchor="middle" font-size="10" fill="#22303C">0.06</text><rect x="278" y="112" width="60" height="32" fill="#1F8A4C" opacity="0.21"/><text x="308" y="133" text-anchor="middle" font-size="10" fill="#22303C">0.18</text><rect x="342" y="112" width="60" height="32" fill="#1F8A4C" opacity="0.68"/><text x="372" y="133" text-anchor="middle" font-size="10" fill="#FFF">0.70</text><rect x="406" y="112" width="60" height="32" fill="#1F8A4C" opacity="0.08"/><text x="436" y="133" text-anchor="middle" font-size="10" fill="#22303C">0.03</text><text x="140" y="168" text-anchor="end" font-size="11.5" fill="#8A4B12">먹었다</text><rect x="150" y="148" width="60" height="32" fill="#1F8A4C" opacity="0.10"/><text x="180" y="169" text-anchor="middle" font-size="10" fill="#22303C">0.05</text><rect x="214" y="148" width="60" height="32" fill="#1F8A4C" opacity="0.79"/><text x="244" y="169" text-anchor="middle" font-size="10" fill="#FFF">0.82</text><rect x="278" y="148" width="60" height="32" fill="#1F8A4C" opacity="0.10"/><text x="308" y="169" text-anchor="middle" font-size="10" fill="#22303C">0.05</text><rect x="342" y="148" width="60" height="32" fill="#1F8A4C" opacity="0.10"/><text x="372" y="169" text-anchor="middle" font-size="10" fill="#22303C">0.05</text><rect x="406" y="148" width="60" height="32" fill="#1F8A4C" opacity="0.08"/><text x="436" y="169" text-anchor="middle" font-size="10" fill="#22303C">0.03</text>
<g font-size="10.5" fill="#22303C"><text x="490" y="60">어순이 다른 두 언어:</text><text x="490" y="78">"어제"는 마지막 단어,</text><text x="490" y="96">"먹었다"는 두 번째 단어를</text><text x="490" y="114">본다 — 대각선이 아니다</text><text x="490" y="146" fill="#5E6B78">"사과를" 이 관사 "an" 에도</text><text x="490" y="162" fill="#5E6B78">약간 주의 (0.18)</text></g>
<text x="310" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">행 = 생성 중인 한국어 단어, 열 = 영어 입력, 값 = 어텐션 가중치 (예시)</text>
</svg>
<figcaption>번역 중 어텐션 가중치. 출력 단어를 하나 만들 때마다 입력 단어들에 대한 가중치 분포가 새로 계산되고, 학습만으로 단어 정렬처럼 보이는 패턴이 나타난다. 영어와 한국어처럼 어순이 크게 다르면 정렬이 대각선을 벗어나는데, 고정 벡터 하나로는 이런 재배열을 기억해 두기 어렵다.</figcaption>
</figure>

다만 어텐션 가중치를 곧바로 "설명"으로 읽는 것에는 반론이 있다. 다른 가중치 분포로도 같은 출력이 나올 수 있다는 결과(Jain & Wallace)가 있으므로, 정렬처럼 보이는 것과 그것이 모델의 근거라는 것은 구분해야 한다.

## 3. 왜 RNN 은 결국 대체되었나

| 문제 | 내용 |
|---|---|
| **순차 의존** | $h_t$ 계산에 $h_{t-1}$ 이 필요 → 시퀀스 방향 병렬화 불가 |
| **장거리 기울기** | 경로 길이가 $O(T)$ → 기울기 소실/폭발. LSTM 이 완화했으나 제거하지는 못함 |
| **고정 용량** | 은닉 상태 크기가 기억 용량의 상한 |

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="npl" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="npl2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">RNN: 정보가 T 칸을 거쳐 전달</text>
<rect x="20" y="60" width="36" height="30" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="38" y="80" text-anchor="middle" font-size="10" fill="#22303C">h1</text><path d="M56,75 H64" stroke="#D6455D" stroke-width="1.5" marker-end="url(#npl)"/><rect x="66" y="60" width="36" height="30" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="84" y="80" text-anchor="middle" font-size="10" fill="#22303C">h2</text><path d="M102,75 H110" stroke="#D6455D" stroke-width="1.5" marker-end="url(#npl)"/><rect x="112" y="60" width="36" height="30" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="130" y="80" text-anchor="middle" font-size="10" fill="#22303C">h3</text><path d="M148,75 H156" stroke="#D6455D" stroke-width="1.5" marker-end="url(#npl)"/><rect x="158" y="60" width="36" height="30" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="176" y="80" text-anchor="middle" font-size="10" fill="#22303C">h4</text><path d="M194,75 H202" stroke="#D6455D" stroke-width="1.5" marker-end="url(#npl)"/><rect x="204" y="60" width="36" height="30" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="222" y="80" text-anchor="middle" font-size="10" fill="#22303C">h5</text><path d="M240,75 H248" stroke="#D6455D" stroke-width="1.5" marker-end="url(#npl)"/><rect x="250" y="60" width="36" height="30" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="268" y="80" text-anchor="middle" font-size="10" fill="#22303C">h6</text><path d="M286,75 H294" stroke="#D6455D" stroke-width="1.5" marker-end="url(#npl)"/><rect x="296" y="60" width="36" height="30" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="314" y="80" text-anchor="middle" font-size="10" fill="#22303C">h7</text>
<text x="170" y="120" text-anchor="middle" font-size="10.5" fill="#22303C">x₁ → y 까지 6 단계 · 기울기는 6 번 곱해짐</text><text x="170" y="138" text-anchor="middle" font-size="10" fill="#5E6B78">길이 T 이면 경로 O(T), 병렬화 불가</text>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">어텐션: 모든 위치가 한 걸음</text>
<rect x="360" y="110" width="36" height="30" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="378" y="130" text-anchor="middle" font-size="10" fill="#22303C">x1</text><path d="M378,108 L510,62" stroke="#1F8A4C" stroke-width="1.2" fill="none" marker-end="url(#npl2)"/><rect x="406" y="110" width="36" height="30" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="424" y="130" text-anchor="middle" font-size="10" fill="#22303C">x2</text><path d="M424,108 L510,62" stroke="#1F8A4C" stroke-width="1.2" fill="none" marker-end="url(#npl2)"/><rect x="452" y="110" width="36" height="30" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="470" y="130" text-anchor="middle" font-size="10" fill="#22303C">x3</text><path d="M470,108 L510,62" stroke="#1F8A4C" stroke-width="1.2" fill="none" marker-end="url(#npl2)"/><rect x="498" y="110" width="36" height="30" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="516" y="130" text-anchor="middle" font-size="10" fill="#22303C">x4</text><path d="M516,108 L510,62" stroke="#1F8A4C" stroke-width="1.2" fill="none" marker-end="url(#npl2)"/><rect x="544" y="110" width="36" height="30" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="562" y="130" text-anchor="middle" font-size="10" fill="#22303C">x5</text><path d="M562,108 L510,62" stroke="#1F8A4C" stroke-width="1.2" fill="none" marker-end="url(#npl2)"/><rect x="590" y="110" width="36" height="30" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="608" y="130" text-anchor="middle" font-size="10" fill="#22303C">x6</text><path d="M608,108 L510,62" stroke="#1F8A4C" stroke-width="1.2" fill="none" marker-end="url(#npl2)"/><rect x="636" y="110" width="36" height="30" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="654" y="130" text-anchor="middle" font-size="10" fill="#22303C">x7</text><path d="M654,108 L510,62" stroke="#1F8A4C" stroke-width="1.2" fill="none" marker-end="url(#npl2)"/>
<rect x="480" y="34" width="60" height="26" rx="5" fill="#1F8A4C"/><text x="510" y="52" text-anchor="middle" font-size="10.5" fill="#FFF">출력</text>
<text x="510" y="166" text-anchor="middle" font-size="10.5" fill="#22303C">어느 입력이든 경로 O(1)</text><text x="510" y="184" text-anchor="middle" font-size="10" fill="#5E6B78">대가: 쌍마다 계산 → O(T²)</text>
</svg>
<figcaption>경로 길이의 차이. RNN 에서는 첫 단어의 정보가 마지막 출력에 닿으려면 모든 중간 상태를 차례로 거쳐야 하고, 기울기도 그 길이만큼 곱해져 소실·폭발한다. 어텐션은 모든 입력 위치를 직접 연결해 경로를 한 걸음으로 줄였고, 순차 의존이 없어 전 위치를 병렬로 계산할 수 있다. 대신 모든 쌍을 계산하는 비용이 길이의 제곱으로 든다.</figcaption>
</figure>

어텐션이 병목과 경로 길이를 해결한 뒤 남은 것은 **순차성**이었다. "그렇다면 RNN 을 없애고 어텐션만 남기면 어떤가"라는 물음의 답이 트랜스포머다. 논문 제목 *Attention Is All You Need* 는 이 맥락에서 읽어야 한다 — 어텐션의 발명이 아니라 **RNN 의 제거**가 기여였다.

RNN 계열이 완전히 사라진 것은 아니다. Mamba 같은 상태공간 모델은 선형 순환의 형태로 돌아오되, 학습 시 병렬 스캔이 가능하고 추론 시 상태 크기가 일정하다는 이점을 노린다. **긴 시퀀스에서 트랜스포머의 $O(T^2)$ 를 피하려는 시도**로 이해하면 계보가 이어진다.

## 4. 학습의 실무 문제

**교사 강요(teacher forcing)**: 학습 시 디코더에 정답 이전 토큰을 넣는다. 학습이 빠르고 안정적이지만 **노출 편향(exposure bias)** 을 낳는다. 추론 시에는 자신의 예측을 다시 입력하므로, 한 번 틀리면 학습 중 본 적 없는 상태로 진입해 오류가 누적된다.

완화책으로 스케줄 샘플링, 시퀀스 수준 학습(minimum risk training), 강화학습 기반 미세조정이 제안되었으나, 실제로는 **대규모 사전학습이 이 문제를 상당 부분 완화**했다. 모델이 충분히 정확하면 궤도 이탈 자체가 드물어지기 때문이다. 이는 알고리즘적 해법이 규모로 대체된 여러 사례 중 하나다.

**손실과 지표의 불일치**: 학습은 토큰 단위 교차엔트로피, 평가는 BLEU 같은 시퀀스 지표다. 토큰 하나 차이가 지표에 미치는 영향이 균일하지 않다는 근본적 어긋남이 있다.

## 5. 남은 유산

seq2seq 틀 자체는 살아남았다. 오늘날 T5, BART 같은 인코더-디코더 모델과 디코더 전용 LLM 의 "프롬프트 → 응답" 구조 모두 같은 정식화다. 바뀐 것은 세 가지다.

1. 순환 → 어텐션
2. 과제별 학습 → 대규모 사전학습 + 파인튜닝/프롬프팅
3. 과제별 모델 → 지시로 과제를 지정하는 단일 모델

**인코더-디코더 vs 디코더 전용** 선택은 지금도 유효한 설계 문제다. 인코더-디코더는 입력을 양방향으로 볼 수 있어 번역·요약처럼 입력이 명확히 구분되는 과제에 유리하고, 디코더 전용은 구조가 단순하고 사전학습·확장이 쉬워 범용 모델의 표준이 되었다.

## 정리

- seq2seq 의 **고정 크기 문맥 벡터**가 긴 문장에서의 성능 저하를 낳았다.
- 어텐션은 매 단계 입력에 대한 **가중 평균을 새로 만들어** 병목을 제거하고 경로 길이를 $O(1)$ 로 줄였다.
- 어텐션 가중치가 정렬처럼 보이는 것과 그것이 모델의 근거라는 것은 **다른 주장**이다.
- 트랜스포머의 기여는 어텐션이 아니라 **순차성 제거**였다. 상태공간 모델은 그 반대 방향의 재시도다.
- **교사 강요**의 노출 편향은 알고리즘보다 규모로 완화되었다.
- seq2seq 정식화는 살아남았고, 인코더-디코더 vs 디코더 전용은 여전히 유효한 설계 선택이다.
- 어순이 다른 언어(영→한) 번역에서 어텐션 정렬은 **대각선을 벗어난다** — 고정 벡터로는 이 재배열을 기억하기 어렵다.
