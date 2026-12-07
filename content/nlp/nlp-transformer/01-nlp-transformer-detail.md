---
id: nlp-transformer-detail
title: "트랜스포머 해부 — 각 부품이 왜 거기 있는가"
level: advanced
minutes: 36
tags: ["셀프어텐션", "위치인코딩", "RoPE", "LayerNorm", "잔차"]
prereq: [dl-transformer, nlp-rnn-seq2seq]
summary: "위치 인코딩, 정규화 배치, FFN 비율 — 사소해 보이는 선택들이 성능과 확장성을 결정한다"
---

## 1. 블록의 구성

$$
\begin{aligned}
h &= x + \text{Attn}(\text{LN}(x))\\
y &= h + \text{FFN}(\text{LN}(h))
\end{aligned}
$$

두 개의 하위층, 각각 잔차 연결과 정규화. 여기에 위치 정보 주입이 더해진다. 각 요소가 담당하는 역할이 다르다.

- **어텐션**: 토큰 **사이**의 정보 이동(혼합)
- **FFN**: 토큰 **내부**의 정보 변환. 파라미터의 약 2/3 를 차지하며, 지식 저장소 역할을 한다는 연구가 있다(키-값 메모리로 해석)
- **잔차 스트림**: 층들이 읽고 쓰는 공용 통신 채널. 해석가능성 연구는 이를 "잔차 스트림에 정보를 쓰고 읽는다"는 비유로 다룬다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="34" font-size="11" font-weight="700" fill="#22303C">표준 (FFN 4d, GELU)</text><rect x="20" y="40" width="147" height="26" fill="#3D4A8C" opacity="0.85"/><text x="93.5" y="57" text-anchor="middle" font-size="10.5" fill="#FFF">어텐션 67M (33%)</text><rect x="167" y="40" width="293" height="26" fill="#1F8A4C" opacity="0.85"/><text x="313.5" y="57" text-anchor="middle" font-size="10.5" fill="#FFF">FFN 134M (67%)</text><text x="20" y="90" font-size="11" font-weight="700" fill="#22303C">SwiGLU (FFN 8/3·d, 행렬 3개)</text><rect x="20" y="96" width="147" height="26" fill="#3D4A8C" opacity="0.85"/><text x="93.5" y="113" text-anchor="middle" font-size="10.5" fill="#FFF">어텐션 67M (33%)</text><rect x="167" y="96" width="293" height="26" fill="#1F8A4C" opacity="0.85"/><text x="313.5" y="113" text-anchor="middle" font-size="10.5" fill="#FFF">FFN 134M (67%)</text>
<g font-size="10.5" fill="#22303C"><text x="480" y="44">d = 4096 한 블록</text><text x="480" y="64">어텐션: Q,K,V,O = 4d²</text><text x="480" y="84">FFN: d→4d→d = 8d²</text><text x="480" y="104">SwiGLU: 3 · d · (8/3)d ≈ 8d²</text><text x="480" y="132" fill="#5E6B78">확장비를 8/3 로 줄여</text><text x="480" y="148" fill="#5E6B78">총량을 맞춘다</text></g>
</svg>
<figcaption>트랜스포머 블록 하나의 파라미터 배분(임베딩·정규화 제외, 실제 계산). 토큰 사이 정보를 섞는 어텐션보다 각 토큰을 변환하는 FFN 이 두 배 많은 파라미터를 갖는다. SwiGLU 는 게이트용 행렬이 하나 더 필요해서, 중간 차원을 4d 대신 약 2.67d 로 줄여 같은 예산을 유지한다.</figcaption>
</figure>

FFN 의 확장 비율이 보통 4배인 것은 경험적 선택이지만, **GLU 계열**(SwiGLU 등)을 쓸 때는 파라미터 수를 맞추기 위해 $\frac{8}{3}$ 배 정도로 줄인다. 게이팅이 추가 행렬을 요구하기 때문이다.

## 2. Pre-LN vs Post-LN

원 논문은 **Post-LN**($\text{LN}(x+\text{Sublayer}(x))$)이었으나 현대 모델은 거의 **Pre-LN** 을 쓴다.

| | Post-LN | Pre-LN |
|---|---|---|
| 잔차 경로 | 정규화가 개입 | **깨끗한 항등 경로** |
| 학습 초기 | 불안정, 워밍업 필수 | 안정적 |
| 최종 성능 | 잘 학습되면 약간 유리하다는 보고 | 안정성 우위 |

Pre-LN 은 잔차 경로에 정규화가 없어 기울기가 층을 관통해 흐른다. 깊은 모델(수십~수백 층)에서 학습을 성립시킨 실질적 요인이며, ResNet 의 사전 활성화와 정확히 같은 논리다.

**RMSNorm** 은 LayerNorm 에서 평균 빼기를 생략하고 RMS 로만 나눈다. 성능 손실 없이 연산이 줄어 대형 모델의 기본값이 되었다. **재중심화가 아니라 재스케일링이 정규화의 본질적 기여**였다는 실증적 발견이다.

## 3. 위치 정보

어텐션은 순열 등변이므로 위치를 넣지 않으면 문장이 단어 가방이 된다.

| 방식 | 형태 | 성질 |
|---|---|---|
| 정현파 절대 | 입력에 더함 | 외삽 의도했으나 실제로는 약함 |
| 학습형 절대 | 입력에 더함 | 학습 길이 밖 불가 |
| 상대 위치 편향 | 어텐션 점수에 더함 | 평행이동 자연스러움 |
| **RoPE** | Q·K 를 위치각만큼 **회전** | 사실상 표준 |
| **ALiBi** | 거리에 비례한 선형 페널티 | 단순, 길이 외삽 강함 |

**RoPE(rotary position embedding)** 의 아이디어는 우아하다. 위치 $m$ 의 쿼리와 위치 $n$ 의 키를 각각 회전시키면 내적이 **상대 위치 $m-n$ 에만 의존**하게 된다.

$$\langle R_m q, R_n k\rangle = \langle q, R_{n-m}k\rangle$$

절대 위치로 구현하되 효과는 상대 위치다. 구현이 간단하고(요소별 회전) 캐시와 잘 맞아 널리 채택되었다.

**문맥 확장**과 직결된다. 학습 길이를 넘으면 성능이 급락하는데, 회전 주파수를 조정해 늘릴 수 있다. **위치 보간**(주파수를 균일하게 축소)과 **NTK-aware/YaRN**(고주파는 덜, 저주파는 더 조정)이 표준 기법이며, 소량의 긴 문맥 파인튜닝과 함께 쓴다. 문맥 창을 늘렸다는 모델이 실제로 그 길이에서 잘 동작하는지는 별도 검증이 필요하다.

## 4. 어텐션의 변형

**MHA → MQA → GQA**: 추론 시 병목은 KV 캐시의 메모리 대역폭이다.

- **MQA(multi-query)**: 모든 헤드가 K, V 를 공유 → 캐시가 헤드 수만큼 줄지만 품질 저하
- **GQA(grouped-query)**: 헤드를 그룹으로 묶어 그룹당 K, V 공유 → 절충안, 현재 표준

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="120" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">MHA</text><rect x="20" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="45" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="70" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="95" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="120" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="145" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="170" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="195" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="20" y="84" width="20" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="30" y1="54" x2="30" y2="84" stroke="#C9D3DD"/><rect x="45" y="84" width="20" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="55" y1="54" x2="55" y2="84" stroke="#C9D3DD"/><rect x="70" y="84" width="20" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="80" y1="54" x2="80" y2="84" stroke="#C9D3DD"/><rect x="95" y="84" width="20" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="105" y1="54" x2="105" y2="84" stroke="#C9D3DD"/><rect x="120" y="84" width="20" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="130" y1="54" x2="130" y2="84" stroke="#C9D3DD"/><rect x="145" y="84" width="20" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="155" y1="54" x2="155" y2="84" stroke="#C9D3DD"/><rect x="170" y="84" width="20" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="180" y1="54" x2="180" y2="84" stroke="#C9D3DD"/><rect x="195" y="84" width="20" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="205" y1="54" x2="205" y2="84" stroke="#C9D3DD"/><text x="120" y="126" text-anchor="middle" font-size="10.5" fill="#22303C">헤드 32 개 중 8 개만 그림</text><text x="120" y="150" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">KV 헤드 32 개</text><rect x="20" y="164" width="200" height="18" fill="#D6455D" opacity="0.8"/><text x="120" y="200" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">KV 캐시 4.3 GB</text><text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">GQA (8 그룹)</text><rect x="240" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="265" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="290" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="315" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="340" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="365" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="390" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="415" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="240" y="84" width="95" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="250" y1="54" x2="287.5" y2="84" stroke="#C9D3DD"/><line x1="275" y1="54" x2="287.5" y2="84" stroke="#C9D3DD"/><line x1="300" y1="54" x2="287.5" y2="84" stroke="#C9D3DD"/><line x1="325" y1="54" x2="287.5" y2="84" stroke="#C9D3DD"/><rect x="340" y="84" width="95" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="350" y1="54" x2="387.5" y2="84" stroke="#C9D3DD"/><line x1="375" y1="54" x2="387.5" y2="84" stroke="#C9D3DD"/><line x1="400" y1="54" x2="387.5" y2="84" stroke="#C9D3DD"/><line x1="425" y1="54" x2="387.5" y2="84" stroke="#C9D3DD"/><text x="340" y="126" text-anchor="middle" font-size="10.5" fill="#22303C">헤드 32 개 중 8 개만 그림</text><text x="340" y="150" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">KV 헤드 8 개</text><rect x="240" y="164" width="50" height="18" fill="#D6455D" opacity="0.8"/><text x="340" y="200" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">KV 캐시 1.1 GB</text><text x="560" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">MQA</text><rect x="460" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="485" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="510" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="535" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="560" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="585" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="610" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="635" y="34" width="20" height="20" rx="3" fill="#3D4A8C" opacity="0.8"/><rect x="460" y="84" width="195" height="20" rx="3" fill="#B7791F" opacity="0.8"/><line x1="470" y1="54" x2="557.5" y2="84" stroke="#C9D3DD"/><line x1="495" y1="54" x2="557.5" y2="84" stroke="#C9D3DD"/><line x1="520" y1="54" x2="557.5" y2="84" stroke="#C9D3DD"/><line x1="545" y1="54" x2="557.5" y2="84" stroke="#C9D3DD"/><line x1="570" y1="54" x2="557.5" y2="84" stroke="#C9D3DD"/><line x1="595" y1="54" x2="557.5" y2="84" stroke="#C9D3DD"/><line x1="620" y1="54" x2="557.5" y2="84" stroke="#C9D3DD"/><line x1="645" y1="54" x2="557.5" y2="84" stroke="#C9D3DD"/><text x="560" y="126" text-anchor="middle" font-size="10.5" fill="#22303C">헤드 32 개 중 8 개만 그림</text><text x="560" y="150" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">KV 헤드 1 개</text><rect x="460" y="164" width="6" height="18" fill="#D6455D" opacity="0.8"/><text x="560" y="200" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">KV 캐시 0.13 GB</text>
<g font-size="10.5"><rect x="20" y="214" width="12" height="12" fill="#3D4A8C"/><text x="36" y="224" fill="#22303C">쿼리 헤드</text><rect x="110" y="214" width="12" height="12" fill="#B7791F"/><text x="126" y="224" fill="#22303C">K·V 헤드</text><text x="660" y="224" text-anchor="end" fill="#5E6B78">32층 · 헤드 차원 128 · 8K 토큰 · fp16 · 시퀀스 1개</text></g>
</svg>
<figcaption>쿼리 헤드가 K·V 를 얼마나 공유하느냐에 따른 KV 캐시 크기(실제 계산). 디코딩 중에는 매 토큰마다 이 캐시 전체를 메모리에서 읽어야 하므로, 캐시 크기가 곧 속도와 동시 처리 가능한 사용자 수를 정한다. GQA 는 쿼리 헤드 4 개가 K·V 한 벌을 나눠 써 캐시를 1/4 로 줄이면서, 전부 공유하는 MQA 보다 품질 손실이 작다.</figcaption>
</figure>

이 변형들은 학습 성능이 아니라 **추론 비용**을 위한 설계다. 아키텍처 결정이 배포 제약에서 나오는 대표적 사례다.

**FlashAttention** 은 근사가 아니다. 타일링과 재계산으로 GPU 고대역폭 메모리 접근을 줄여 **동일한 결과를 더 빠르게, 더 적은 메모리로** 낸다. 어텐션이 계산 한계가 아니라 **메모리 대역폭 한계**였다는 관찰에서 나온 최적화이며, 긴 문맥 학습을 실용화했다.

## 5. 왜 잘 작동하는가

- **경로 길이 $O(1)$**: 임의의 두 토큰이 한 층에서 직접 연결
- **완전 병렬**: 시퀀스 방향 순차 의존 없음 → 대규모 학습 가능
- **내용 기반 라우팅**: 위치가 아니라 내용으로 어디를 볼지 정한다
- **유도 헤드(induction head)**: 이전에 나온 패턴 "A B ... A" 를 보고 "B" 를 예측하는 회로가 학습 중 창발한다. 인컨텍스트 학습 능력의 상당 부분이 이 메커니즘과 연관된다는 해석가능성 연구가 있으며, 학습 곡선의 특정 시점에 능력이 급격히 나타나는 현상과도 맞물린다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nih" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="nih2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<rect x="30" y="80" width="90" height="34" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="75" y="102" text-anchor="middle" font-size="12" fill="#22303C">Mr</text><rect x="135" y="80" width="90" height="34" rx="6" fill="#F4F7F9" stroke="#C9D3DD"/><text x="180" y="102" text-anchor="middle" font-size="12" fill="#22303C">Dursley</text><rect x="240" y="80" width="90" height="34" rx="6" fill="#F4F7F9" stroke="#C9D3DD"/><text x="285" y="102" text-anchor="middle" font-size="12" fill="#22303C">was</text><rect x="345" y="80" width="90" height="34" rx="6" fill="#F4F7F9" stroke="#C9D3DD"/><text x="390" y="102" text-anchor="middle" font-size="12" fill="#22303C">…</text><rect x="450" y="80" width="90" height="34" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="495" y="102" text-anchor="middle" font-size="12" fill="#22303C">Mr</text><rect x="555" y="80" width="90" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="600" y="102" text-anchor="middle" font-size="12" fill="#22303C">?</text>
<path d="M180,80 Q127,50 85,78" fill="none" stroke="#B7791F" stroke-width="1.8" marker-end="url(#nih2)"/><text x="128" y="44" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8A4B12">① 이전 토큰 헤드</text><text x="128" y="60" text-anchor="middle" font-size="10" fill="#8A4B12">"Dursley 앞에는 Mr 가 있었다"</text>
<path d="M600,114 Q415,180 185,116" fill="none" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#nih)"/><text x="405" y="186" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">② 유도 헤드: "지금 토큰(Mr) 바로 뒤에 왔던 것"을 찾아 복사 → Dursley</text>
</svg>
<figcaption>유도 헤드 회로. 첫 번째 헤드가 각 위치에 "내 앞 토큰이 무엇이었는지"를 기록해 두면, 두 번째 헤드는 현재 토큰과 같은 토큰을 앞에서 찾되 "그 뒤에 왔던 위치"에 주의를 주어 그 토큰을 다음 예측으로 복사한다. 처음 보는 이름이라도 문맥 안에서 한 번 나온 패턴을 이어 쓰는 능력 — 인컨텍스트 학습의 가장 단순한 형태 — 이 이렇게 두 층의 협력으로 구현된다.</figcaption>
</figure>

대가는 명확하다. $O(T^2)$ 계산·메모리, 그리고 학습 길이 밖으로의 외삽 취약성.

## 6. 실무 점검

- **어텐션 싱크**: 첫 토큰(주로 BOS)이 비정상적으로 큰 어텐션을 받는다. 모델이 "볼 곳이 없을 때" 버리는 자리로 쓰는 것으로 해석된다. 스트리밍 추론에서 이 토큰을 캐시에서 지우면 성능이 무너지므로 반드시 남겨야 한다(StreamingLLM).
- **마스킹 버그**: 인과 마스크는 반드시 **softmax 이전**에 $-\infty$ 로 넣어야 한다. 이후에 0 을 곱하면 정규화가 깨진다. 패딩 마스크 누락도 흔하다.
- **수치 안정성**: fp16 에서 어텐션 로짓이 발산할 수 있다. bf16 이 지수 범위가 넓어 안전하다.
- **위치 임베딩 확장**: 문맥 창을 늘릴 때 RoPE 스케일링 설정과 실제 성능을 **긴 문맥 과제로 직접 검증**해야 한다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="60" y1="150" x2="560" y2="150" stroke="#9AAAB8"/>
<rect x="70" y="38" width="36" height="112" fill="#D6455D" opacity="0.8"/><text x="88" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">BOS</text><rect x="118" y="143" width="36" height="7" fill="#3D4A8C" opacity="0.8"/><text x="136" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">2</text><rect x="166" y="145" width="36" height="5" fill="#3D4A8C" opacity="0.8"/><text x="184" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">3</text><rect x="214" y="141" width="36" height="9" fill="#3D4A8C" opacity="0.8"/><text x="232" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">4</text><rect x="262" y="146" width="36" height="4" fill="#3D4A8C" opacity="0.8"/><text x="280" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">5</text><rect x="310" y="143" width="36" height="7" fill="#3D4A8C" opacity="0.8"/><text x="328" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">6</text><rect x="358" y="145" width="36" height="5" fill="#3D4A8C" opacity="0.8"/><text x="376" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">7</text><rect x="406" y="139" width="36" height="11" fill="#3D4A8C" opacity="0.8"/><text x="424" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">8</text><rect x="454" y="143" width="36" height="7" fill="#3D4A8C" opacity="0.8"/><text x="472" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">9</text><rect x="502" y="137" width="36" height="13" fill="#3D4A8C" opacity="0.8"/><text x="520" y="166" text-anchor="middle" font-size="10" fill="#5E6B78">10</text>
<text x="88" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">0.62</text>
<g font-size="10.5" fill="#22303C"><text x="580" y="50">의미 없는 첫 토큰이</text><text x="580" y="66">주의의 절반 이상을</text><text x="580" y="82">흡수 ("버리는 곳")</text><text x="580" y="112" fill="#D6455D">스트리밍에서 캐시에서</text><text x="580" y="128" fill="#D6455D">지우면 출력 붕괴</text></g>
<text x="310" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">깊은 층의 한 헤드가 마지막 토큰에서 앞 위치들에 준 어텐션 가중치 (예시)</text>
</svg>
<figcaption>어텐션 싱크. 소프트맥스는 가중치 합을 반드시 1 로 만들기 때문에, 어떤 헤드가 "지금은 볼 것이 없다"고 판단해도 어딘가에 주의를 줘야 한다. 학습된 모델은 항상 보이는 첫 토큰을 그 버리는 자리로 쓰는 경향이 있다. 긴 대화를 위해 오래된 KV 캐시를 지울 때 이 첫 토큰까지 지우면 분포가 깨지므로, StreamingLLM 은 처음 몇 토큰을 항상 남겨 둔다.</figcaption>
</figure>

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">점수 [2, 1, 3] — 세 번째는 미래 토큰이라 가려야 함</text>
<text x="20" y="56" font-size="11" font-weight="700" fill="#1F8A4C">✓ softmax 이전에 −∞</text><rect x="20" y="92" width="70" height="58" fill="#1F8A4C" opacity="0.75"/><text x="55" y="86" text-anchor="middle" font-size="11" fill="#22303C">0.73</text><text x="55" y="168" text-anchor="middle" font-size="10" fill="#5E6B78">위치 1</text><rect x="110" y="128" width="70" height="22" fill="#1F8A4C" opacity="0.75"/><text x="145" y="122" text-anchor="middle" font-size="11" fill="#22303C">0.27</text><text x="145" y="168" text-anchor="middle" font-size="10" fill="#5E6B78">위치 2</text><rect x="200" y="150" width="70" height="0" fill="#1F8A4C" opacity="0.75"/><text x="235" y="144" text-anchor="middle" font-size="11" fill="#22303C">0.00</text><text x="235" y="168" text-anchor="middle" font-size="10" fill="#5E6B78">위치 3</text><text x="150" y="190" text-anchor="middle" font-size="11" font-weight="700" fill="#1F8A4C">합 = 1.00</text><text x="360" y="56" font-size="11" font-weight="700" fill="#D6455D">✗ softmax 이후 0 곱하기</text><rect x="360" y="130" width="70" height="20" fill="#D6455D" opacity="0.75"/><text x="395" y="124" text-anchor="middle" font-size="11" fill="#22303C">0.24</text><text x="395" y="168" text-anchor="middle" font-size="10" fill="#5E6B78">위치 1</text><rect x="450" y="143" width="70" height="7" fill="#D6455D" opacity="0.75"/><text x="485" y="137" text-anchor="middle" font-size="11" fill="#22303C">0.09</text><text x="485" y="168" text-anchor="middle" font-size="10" fill="#5E6B78">위치 2</text><rect x="540" y="150" width="70" height="0" fill="#D6455D" opacity="0.75"/><text x="575" y="144" text-anchor="middle" font-size="11" fill="#22303C">0.00</text><text x="575" y="168" text-anchor="middle" font-size="10" fill="#5E6B78">위치 3</text><text x="490" y="190" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">합 = 0.33</text>
</svg>
<figcaption>인과 마스크를 넣는 위치에 따른 차이(실제 계산). 소프트맥스 전에 미래 위치를 −∞ 로 두면 남은 위치끼리 확률이 정규화되어 합이 1 이 된다. 소프트맥스 후에 0 을 곱하면 미래 토큰이 이미 분모에 들어간 뒤라 남은 가중치의 합이 0.33 밖에 안 되고, 그 크기는 미래 토큰의 점수에 따라 달라진다 — 미래 정보가 크기를 통해 새어 들어온다.</figcaption>
</figure>

## 정리

- 어텐션은 토큰 **사이**를, FFN 은 토큰 **내부**를 다루며, FFN 이 파라미터 대부분과 지식 저장을 맡는다.
- **Pre-LN** 은 깨끗한 항등 경로로 깊은 모델의 학습을 가능케 했고, **RMSNorm** 은 재중심화가 불필요함을 보였다.
- **RoPE** 는 회전으로 상대 위치 효과를 얻으며, 문맥 확장은 주파수 조정(위치 보간, YaRN)으로 한다.
- **GQA** 는 학습이 아니라 **추론 KV 캐시 비용**을 위한 설계다.
- **FlashAttention** 은 근사가 아니라 메모리 접근 최적화다 — 어텐션은 대역폭 한계 연산이었다.
- **유도 헤드**의 창발이 인컨텍스트 학습과 연관된다는 해석이 있다.
- 어텐션 싱크, softmax 이전 마스킹, bf16 은 실무에서 반복되는 세 가지 함정이다.
- 32층·8K 토큰 기준 KV 캐시: MHA 4.3GB → GQA(8) 1.1GB → MQA 0.13GB.
- 마스크를 softmax 뒤에 0 곱하기로 넣으면 남은 가중치 합이 1 이 아니게 되고(예: 0.33) **미래 정보가 크기로 샌다**.
