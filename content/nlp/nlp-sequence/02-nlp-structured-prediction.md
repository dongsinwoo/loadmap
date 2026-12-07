---
id: nlp-structured-prediction
title: "구조 예측 — 태깅, 파싱, 그리고 제약 있는 출력"
level: advanced
minutes: 31
tags: ["CRF", "비터비", "의존파싱", "BIO", "구조예측"]
prereq: [nlp-rnn-seq2seq]
summary: "출력들이 서로 제약할 때, 독립적으로 예측하면 불가능한 구조가 나온다"
---

## 1. 왜 독립 예측으로는 부족한가

개체명 인식을 BIO 태그로 푼다고 하자. 토큰마다 독립적으로 softmax 를 취하면 `O I-PER I-PER` 처럼 **B 없이 I 로 시작하는 불가능한 시퀀스**가 나올 수 있다. 각 위치에서는 최적이지만 전체로는 무효다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">삼성</text><text x="270" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">전자</text><text x="370" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">이재용</text><text x="470" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">회장</text><text x="570" y="30" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">은</text>
<text x="100" y="66" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D">토큰별 argmax</text><rect x="130" y="48" width="80" height="28" rx="5" fill="#FFF" stroke="#3D4A8C" stroke-width="1.2"/><text x="170" y="67" text-anchor="middle" font-size="11" fill="#3D4A8C">B-ORG</text><rect x="230" y="48" width="80" height="28" rx="5" fill="#FFF" stroke="#1F8A4C" stroke-width="1.2"/><text x="270" y="67" text-anchor="middle" font-size="11" fill="#1F8A4C">I-ORG</text><rect x="330" y="48" width="80" height="28" rx="5" fill="#FFF" stroke="#D6455D" stroke-width="2.4"/><text x="370" y="67" text-anchor="middle" font-size="11" fill="#1F8A4C">I-PER</text><rect x="430" y="48" width="80" height="28" rx="5" fill="#FFF" stroke="#9AAAB8" stroke-width="1.2"/><text x="470" y="67" text-anchor="middle" font-size="11" fill="#9AAAB8">O</text><rect x="530" y="48" width="80" height="28" rx="5" fill="#FFF" stroke="#9AAAB8" stroke-width="1.2"/><text x="570" y="67" text-anchor="middle" font-size="11" fill="#9AAAB8">O</text>
<text x="370" y="100" text-anchor="middle" font-size="10.5" fill="#D6455D">I-ORG 다음에 I-PER — B 없이 새 개체가 시작: 불가능한 전이</text>
<text x="100" y="136" text-anchor="end" font-size="10.5" font-weight="700" fill="#166B3A">CRF (비터비)</text><rect x="130" y="118" width="80" height="28" rx="5" fill="#FFF" stroke="#3D4A8C" stroke-width="1.2"/><text x="170" y="137" text-anchor="middle" font-size="11" fill="#3D4A8C">B-ORG</text><rect x="230" y="118" width="80" height="28" rx="5" fill="#FFF" stroke="#1F8A4C" stroke-width="1.2"/><text x="270" y="137" text-anchor="middle" font-size="11" fill="#1F8A4C">I-ORG</text><rect x="330" y="118" width="80" height="28" rx="5" fill="#FFF" stroke="#3D4A8C" stroke-width="2.4"/><text x="370" y="137" text-anchor="middle" font-size="11" fill="#3D4A8C">B-PER</text><rect x="430" y="118" width="80" height="28" rx="5" fill="#FFF" stroke="#9AAAB8" stroke-width="1.2"/><text x="470" y="137" text-anchor="middle" font-size="11" fill="#9AAAB8">O</text><rect x="530" y="118" width="80" height="28" rx="5" fill="#FFF" stroke="#9AAAB8" stroke-width="1.2"/><text x="570" y="137" text-anchor="middle" font-size="11" fill="#9AAAB8">O</text>
<text x="370" y="172" text-anchor="middle" font-size="10.5" fill="#166B3A">전이 점수 φ(I-ORG → I-PER) = −∞ 이므로 이 경로는 애초에 선택되지 않음</text>
<text x="370" y="190" text-anchor="middle" font-size="10" fill="#5E6B78">위치별 점수는 I-PER 가 조금 높았어도, 시퀀스 전체 점수로는 B-PER 가 최선</text>
</svg>
<figcaption>독립 예측과 구조 예측의 차이. 위치마다 따로 가장 높은 태그를 고르면 "I-ORG 바로 다음 I-PER"처럼 문법상 있을 수 없는 시퀀스가 나올 수 있다. CRF 는 태그 간 전이 점수를 함께 두고 시퀀스 전체 점수가 최대인 경로를 찾으므로, 불가능한 전이를 포함한 경로는 위치별 점수가 높아도 선택되지 않는다.</figcaption>
</figure>

구조 예측이란 출력들 사이의 의존을 모델링해 **전체 구조에 대해 최적**인 답을 찾는 문제다. 언어에서는 흔하다 — 품사 열, 개체 경계, 구문 트리, 정렬, 모두 내부 제약을 갖는다.

## 2. HMM 에서 CRF 로

**HMM** 은 생성 모델이다. $P(x,y)=\prod P(y_t|y_{t-1})P(x_t|y_t)$ 를 모델링하며, 관측이 상태에만 의존한다는 강한 독립 가정을 둔다. 그래서 "대문자로 시작한다", "접미사가 -ing 이다" 같은 겹치는 자질을 넣기 어렵다.

**CRF(conditional random field)** 는 판별 모델로 $P(y|x)$ 를 직접 모델링한다.

$$P(y\mid x)=\frac{1}{Z(x)}\exp\left(\sum_t \psi(y_t,x,t)+\sum_t \phi(y_{t-1},y_t)\right)$$

- $\psi$: 위치별 방출 점수 — 여기에 어떤 자질이든 넣을 수 있다(현대에는 BiLSTM/BERT 출력)
- $\phi$: **전이 점수** — 불가능한 태그 전이에 큰 음수를 주어 구조 제약을 강제
- $Z(x)$: 전체 시퀀스에 대한 정규화

핵심 차이는 정규화 위치다. 위치별로 정규화하면(MEMM) **라벨 편향(label bias)** — 후속 선택지가 적은 상태가 부당하게 선호되는 문제 — 이 생긴다. CRF 는 시퀀스 전체에 대해 한 번 정규화해 이를 피한다. 정규화 범위 하나가 모델의 성질을 바꾼 사례다.

## 3. 동적 계획법

$Z(x)$ 는 지수 개의 시퀀스에 대한 합이지만, 마르코프 구조 덕에 동적 계획법으로 다항 시간에 계산된다.

- **전방 알고리즘**: $Z(x)$ 와 주변확률 계산 → 학습(기울기)에 필요
- **비터비 알고리즘**: 최고 점수 시퀀스 → 추론에 필요

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="180" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">서울</text><text x="370" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">대학교</text><text x="560" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">에</text><text x="100" y="72" text-anchor="end" font-size="11.5" font-weight="700" fill="#8A4B12">B</text><text x="100" y="124" text-anchor="end" font-size="11.5" font-weight="700" fill="#8A4B12">I</text><text x="100" y="176" text-anchor="end" font-size="11.5" font-weight="700" fill="#8A4B12">O</text>
<line x1="220" y1="68" x2="330" y2="68" stroke="#E1E7EC" stroke-width="1"/><line x1="220" y1="120" x2="330" y2="68" stroke="#E1E7EC" stroke-width="1"/><line x1="220" y1="172" x2="330" y2="68" stroke="#E1E7EC" stroke-width="1"/><line x1="220" y1="68" x2="330" y2="120" stroke="#1F8A4C" stroke-width="3"/><line x1="220" y1="120" x2="330" y2="120" stroke="#E1E7EC" stroke-width="1"/><line x1="220" y1="172" x2="330" y2="120" stroke="#FDF1F3" stroke-width="1"/><line x1="220" y1="68" x2="330" y2="172" stroke="#E1E7EC" stroke-width="1"/><line x1="220" y1="120" x2="330" y2="172" stroke="#E1E7EC" stroke-width="1"/><line x1="220" y1="172" x2="330" y2="172" stroke="#E1E7EC" stroke-width="1"/><line x1="410" y1="68" x2="520" y2="68" stroke="#E1E7EC" stroke-width="1"/><line x1="410" y1="120" x2="520" y2="68" stroke="#E1E7EC" stroke-width="1"/><line x1="410" y1="172" x2="520" y2="68" stroke="#E1E7EC" stroke-width="1"/><line x1="410" y1="68" x2="520" y2="120" stroke="#E1E7EC" stroke-width="1"/><line x1="410" y1="120" x2="520" y2="120" stroke="#E1E7EC" stroke-width="1"/><line x1="410" y1="172" x2="520" y2="120" stroke="#FDF1F3" stroke-width="1"/><line x1="410" y1="68" x2="520" y2="172" stroke="#E1E7EC" stroke-width="1"/><line x1="410" y1="120" x2="520" y2="172" stroke="#1F8A4C" stroke-width="3"/><line x1="410" y1="172" x2="520" y2="172" stroke="#E1E7EC" stroke-width="1"/>
<rect x="140" y="50" width="80" height="36" rx="5" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="180" y="65" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 2</text><text x="180" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">2.0</text><rect x="140" y="102" width="80" height="36" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-width="1"/><text x="180" y="117" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 1.8</text><text x="180" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">−∞</text><rect x="140" y="154" width="80" height="36" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-width="1"/><text x="180" y="169" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 0.5</text><text x="180" y="184" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">0.5</text><rect x="330" y="50" width="80" height="36" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-width="1"/><text x="370" y="65" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 0.3</text><text x="370" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">1.8</text><rect x="330" y="102" width="80" height="36" rx="5" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="370" y="117" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 1.5</text><text x="370" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">4.5</text><rect x="330" y="154" width="80" height="36" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-width="1"/><text x="370" y="169" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 1</text><text x="370" y="184" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">3.0</text><rect x="520" y="50" width="80" height="36" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-width="1"/><text x="560" y="65" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 0.4</text><text x="560" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">4.4</text><rect x="520" y="102" width="80" height="36" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-width="1"/><text x="560" y="117" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 0.6</text><text x="560" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">5.6</text><rect x="520" y="154" width="80" height="36" rx="5" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="560" y="169" text-anchor="middle" font-size="9.5" fill="#5E6B78">방출 1.6</text><text x="560" y="184" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">6.1</text>
<text x="340" y="222" text-anchor="middle" font-size="10.5" fill="#22303C">칸 = 그 태그로 끝나는 최고 누적 점수 · 최적 경로 B → I → O (총 6.1) · O→I 전이는 −9</text>
</svg>
<figcaption>비터비 손계산(점수는 예시). 각 칸에는 "여기까지 이 태그로 끝나는 경로 중 최고 점수"가 들어가며, 이전 열의 세 칸에서 전이 점수를 더한 최댓값에 현재 방출 점수를 더해 채운다. 마지막 열의 최댓값에서 어디서 왔는지를 거꾸로 따라가면 최적 태그 열이 나온다. 길이 T·태그 K 이면 가능한 경로는 Kᵀ 개로 지수적이지만, 계산은 T·K² 번이면 된다(문장 길이 50, 태그 9 개면 경로 9⁵⁰ 개 대 계산 4,050 번).</figcaption>
</figure>

복잡도는 $O(T\cdot K^2)$ ($K$ = 태그 수)다. 신경망 시대에도 BERT + CRF 조합이 개체명 인식에서 여전히 쓰이는 이유는, 트랜스포머가 토큰 표현은 잘 만들지만 **출력 구조의 하드 제약은 직접 다루지 않기** 때문이다. 실무에서는 CRF 층 없이 후처리 규칙으로 무효 시퀀스를 고치기도 한다 — 어느 쪽이든 제약을 명시적으로 다뤄야 한다는 점은 같다.

## 4. 의존 파싱

**의존 구문**은 단어 간 지배-의존 관계를 방향 간선으로 표현한다. 결과는 각 단어가 정확히 하나의 지배소를 갖는 **트리**여야 한다.

| 방식 | 접근 | 성질 |
|---|---|---|
| **전이 기반** | 스택·버퍼에 대한 행동을 순차 결정 | $O(n)$, 빠름, 탐욕적이면 오류 전파 |
| **그래프 기반** | 모든 간선에 점수를 매기고 최대 신장 트리 | $O(n^2)$~, 전역 최적, 비사영 구조 처리 |

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="140" width="80" height="30" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="80" y="160" text-anchor="middle" font-size="12" fill="#22303C">나는</text><rect x="160" y="140" width="80" height="30" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="200" y="160" text-anchor="middle" font-size="12" fill="#22303C">어제</text><rect x="280" y="140" width="80" height="30" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="320" y="160" text-anchor="middle" font-size="12" fill="#22303C">산</text><rect x="400" y="140" width="80" height="30" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="440" y="160" text-anchor="middle" font-size="12" fill="#22303C">책을</text><rect x="520" y="140" width="80" height="30" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="560" y="160" text-anchor="middle" font-size="12" fill="#22303C">읽었다</text>
<defs><marker id="ndp" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<path d="M560,138 Q320,-50.80000000000001 80,140" fill="none" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#ndp)"/><text x="320" y="39.599999999999994" text-anchor="middle" font-size="10" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">주어</text><path d="M320,138 Q260,54.8 200,140" fill="none" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#ndp)"/><text x="260" y="92.4" text-anchor="middle" font-size="10" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">부사</text><path d="M440,138 Q380,54.8 320,140" fill="none" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#ndp)"/><text x="380" y="92.4" text-anchor="middle" font-size="10" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">관형</text><path d="M560,138 Q500,54.8 440,140" fill="none" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#ndp)"/><text x="500" y="92.4" text-anchor="middle" font-size="10" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">목적어</text><line x1="560" y1="40" x2="560" y2="138" stroke="#3D4A8C" stroke-width="1.6" marker-end="url(#ndp)"/><text x="560" y="34" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">ROOT</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#5E6B78">화살표 = 지배소 → 의존소 · 모든 어절은 정확히 하나의 지배소를 갖는다 (트리)</text>
</svg>
<figcaption>어절 단위 의존 구조의 예. 서술어 "읽었다"가 루트이고, 주어·목적어·부사가 그에 의존하며, 관형절 "산"은 "책을"을 꾸민다. 그래프 기반 파서는 모든 어절 쌍에 점수를 매긴 뒤 "각 어절의 지배소는 하나, 사이클 없음"이라는 트리 조건을 만족하는 최대 점수 구조를 Chu-Liu-Edmonds 알고리즘으로 고른다.</figcaption>
</figure>

그래프 기반의 **Chu-Liu-Edmonds** 알고리즘은 최대 신장 수형도를 찾는다. 딥 바이아핀 파서(Dozat & Manning)는 각 단어 쌍의 점수를 바이아핀 변환으로 계산하고 이 알고리즘으로 트리를 뽑는다. 여기서도 구조는 **신경망 밖의 알고리즘**이 보장한다.

한국어 파싱은 어절 단위와 형태소 단위 중 무엇을 노드로 삼을지, 조사·어미를 어떻게 다룰지가 설계 쟁점이며, 어순이 비교적 자유로워 비사영 의존이 상대적으로 흔하다.

## 5. 지금은 어떻게 하는가

생성 LLM 시대에 구조 예측은 두 갈래로 나뉜다.

**여전히 전용 모델이 유리한 경우**: 대량 처리, 저지연, 비용 민감, 고정된 스키마. BERT + CRF 개체명 인식기는 수천 배 싸고 빠르며 종종 더 정확하다.

**LLM 이 유리한 경우**: 스키마가 자주 바뀌거나, 라벨 데이터가 거의 없거나, 개체 정의가 복잡한 자연어 설명을 요구할 때.

LLM 으로 구조화 출력을 얻을 때의 핵심 기법은 **제약 디코딩**이다. 문법(JSON 스키마, 정규식)을 유한 오토마타로 컴파일하고, 매 스텝에서 문법상 불가능한 토큰의 로짓을 $-\infty$ 로 만든다. 형식 오류가 원리적으로 사라진다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="24" font-size="11.5" font-weight="700" fill="#22303C">스키마: {"name": string, "age": integer}</text>
<text x="20" y="54" font-size="11" fill="#22303C">지금까지 생성:</text><text x="130" y="54" font-size="12" font-family="monospace" fill="#3D4A8C">{"name": "민수", "age": </text>
<text x="20" y="84" font-size="11" fill="#22303C">다음 토큰 후보 (모델 확률)</text>
<rect x="20" y="96" width="164" height="18" fill="#D6455D" opacity="0.25"/><text x="190" y="110" font-size="11" font-family="monospace" fill="#D6455D" text-decoration="line-through">"서른"</text><text x="244" y="110" font-size="10" fill="#5E6B78">41% → 마스크 (−∞)</text><rect x="20" y="118" width="132" height="18" fill="#1F8A4C" opacity="0.8"/><text x="158" y="132" font-size="11" font-family="monospace" fill="#166B3A" >30</text><text x="212" y="132" font-size="10" fill="#5E6B78">33% </text><rect x="20" y="140" width="48" height="18" fill="#D6455D" opacity="0.25"/><text x="74" y="154" font-size="11" font-family="monospace" fill="#D6455D" text-decoration="line-through">null</text><text x="128" y="154" font-size="10" fill="#5E6B78">12% → 마스크 (−∞)</text><rect x="20" y="162" width="32" height="18" fill="#1F8A4C" opacity="0.8"/><text x="58" y="176" font-size="11" font-family="monospace" fill="#166B3A" >3</text><text x="112" y="176" font-size="10" fill="#5E6B78">8% </text><rect x="20" y="184" width="24" height="18" fill="#D6455D" opacity="0.25"/><text x="50" y="198" font-size="11" font-family="monospace" fill="#D6455D" text-decoration="line-through">}</text><text x="104" y="198" font-size="10" fill="#5E6B78">6% → 마스크 (−∞)</text>
<g font-size="10.5" fill="#22303C"><text x="470" y="100" font-weight="700" fill="#166B3A">형식은 보장</text><text x="470" y="118">정수 자리에는 숫자만 허용</text><text x="470" y="150" font-weight="700" fill="#D6455D">내용은 보장 안 됨</text><text x="470" y="168">모델이 가장 원한 답("서른")은</text><text x="470" y="184">막히고, 남은 확률로 재분배</text></g>
</svg>
<figcaption>제약 디코딩의 한 스텝. 스키마를 상태 기계로 바꿔 두고, 현재 위치에서 문법상 올 수 없는 토큰(따옴표 문자열, null, 닫는 괄호)의 로짓을 −∞ 로 만든다. 그러면 출력이 스키마를 벗어날 수 없다. 다만 모델이 가장 선호한 답이 형식 때문에 막히면 남은 후보들 사이에서 고르게 되므로, 형식은 맞지만 품질이 떨어질 수 있다.</figcaption>
</figure>

주의할 점: 제약 디코딩은 **형식**을 보장하지 형식이 담을 **내용의 정확성**을 보장하지 않는다. 스키마에 맞는 그럴듯한 거짓이 나올 수 있으며, 오히려 강한 제약이 모델을 낮은 확률 경로로 밀어 품질을 떨어뜨린다는 관찰도 있다.

## 6. 평가

- 태깅: **개체 단위 F1**(정확한 경계 + 유형 일치)을 보라. 토큰 단위 정확도는 낙관적이다.
- 파싱: UAS(간선만) / LAS(간선 + 라벨)
- 부분 일치 처리, 중첩 개체(nested NER), 불연속 개체는 별도 정식화가 필요하다

특히 **경계 오류**가 실무에서 가장 흔한 실패다. "서울대학교 병원"을 하나로 볼지 둘로 볼지 같은 문제는 어노테이션 가이드라인의 문제이지 모델의 문제가 아닌 경우가 많다.

## 정리

- 출력 간 제약이 있으면 독립 예측은 **불가능한 구조**를 만든다.
- CRF 는 **시퀀스 전체에 대해 정규화**해 라벨 편향을 피하고, 전이 점수로 제약을 강제한다.
- 학습에는 전방 알고리즘, 추론에는 **비터비** — 구조는 신경망이 아니라 알고리즘이 보장한다.
- 의존 파싱의 전이 기반(빠름)과 그래프 기반(전역 최적)은 속도-정확도 절충이다.
- LLM 시대에도 대량·저지연·고정 스키마에서는 **전용 모델이 우세**하다.
- **제약 디코딩**은 형식을 보장하지만 내용의 정확성은 보장하지 않는다.
- 태깅 평가는 토큰 정확도가 아니라 **개체 단위 F1** 으로 하라.
- 비터비 예: 태그 3·길이 3 에서 최적 경로 B→I→O. 길이 50·태그 9 면 경로 $9^{50}$ 개를 **4,050 번 계산**으로 푼다.
- 제약 디코딩은 모델이 가장 원한 답을 막을 수 있다 — 형식이 맞아도 품질은 따로 점검하라.
