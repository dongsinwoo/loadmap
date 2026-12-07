---
id: nlp-retrieval-basics
title: "검색 — BM25에서 밀집 검색과 ANN까지"
level: advanced
minutes: 36
tags: ["BM25", "DPR", "ANN", "HNSW", "리랭킹"]
prereq: [nlp-representation-eval]
summary: "어휘 일치와 의미 일치는 서로 다른 실패를 하며, 그래서 대개 함께 쓴다"
---

## 1. 희소 검색

**BM25** 는 수십 년간 표준이었고 지금도 강력한 기준선이다.

$$\text{score}(q,d)=\sum_{t\in q} \text{IDF}(t)\cdot\frac{f(t,d)\,(k_1+1)}{f(t,d)+k_1\left(1-b+b\frac{|d|}{\text{avgdl}}\right)}$$

세 요소가 각각 이유를 갖는다.

- **IDF**: 흔한 단어는 변별력이 없다
- **빈도 포화**($k_1$): 같은 단어가 10번 나온다고 10배 관련 있지는 않다 — 로그에 가까운 포화

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="185" x2="500" y2="185" stroke="#9AAAB8"/><line x1="70" y1="40" x2="70" y2="185" stroke="#9AAAB8"/>
<polyline points="70,185 91,150 112,116 133,81 154,47" fill="none" stroke="#D6455D" stroke-width="2" stroke-dasharray="5 4"/>
<polyline points="70,185 91,150 112,138 133,131 154,127 175,124 196,122 217,120 238,119 259,118 280,117 301,117 322,116 343,115 364,115 385,115 406,114 427,114 448,114 469,114 490,113" fill="none" stroke="#1F8A4C" stroke-width="2.6"/>
<text x="175" y="52" font-size="11" font-weight="700" fill="#D6455D">선형 빈도 (포화 없음)</text>
<text x="301" y="133" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">BM25 k₁=1.2 · 10회=1.96 (1회의 2.0배)</text>
<text x="70" y="202" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="175" y="202" text-anchor="middle" font-size="10" fill="#5E6B78">5</text><text x="280" y="202" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="385" y="202" text-anchor="middle" font-size="10" fill="#5E6B78">15</text><text x="490" y="202" text-anchor="middle" font-size="10" fill="#5E6B78">20</text>
<text x="64" y="189" text-anchor="end" font-size="10" fill="#5E6B78">0</text><text x="64" y="154" text-anchor="end" font-size="10" fill="#5E6B78">1</text><text x="64" y="120" text-anchor="end" font-size="10" fill="#5E6B78">2</text><text x="64" y="85" text-anchor="end" font-size="10" fill="#5E6B78">3</text>
<text x="285" y="218" text-anchor="middle" font-size="10.5" fill="#5E6B78">단어 빈도 f(t,d) → · 세로: 빈도 항 (길이 정규화 전)</text>
<g font-size="10.5" fill="#22303C"><text x="515" y="70">같은 단어가 10번</text><text x="515" y="86">나온다고 10배</text><text x="515" y="102">관련 있지는 않다</text><text x="515" y="132" fill="#166B3A">IDF 는 "흔한 단어</text><text x="515" y="148" fill="#166B3A">감점", b 는 "긴 문서</text><text x="515" y="164" fill="#166B3A">이득"을 막는다</text></g>
</svg>
<figcaption>BM25 빈도 항의 포화(실제 식, k₁=1.2). 빈도가 커질수록 점수 증가폭이 줄어, 10번 등장해도 선형의 약 20% 만 기여한다. IDF 는 흔한 단어의 변별력을 낮추고, 길이 정규화 b 는 긴 문서가 단어를 더 많이 담는다는 이유만으로 이기는 것을 막는다. 학습이 필요 없고 고유명사·코드·희귀어에 강한 이유이자, "심근경색"으로 "heart attack" 을 못 찾는 어휘 불일치의 대가와 함께 가는 성질이다.</figcaption>
</figure>


- **길이 정규화**($b$): 긴 문서가 단순히 길다는 이유로 유리해지는 것을 막는다

강점은 명확하다. 학습이 필요 없고, 어떤 도메인에서도 즉시 동작하며, **정확한 용어·고유명사·코드·희귀어에 강하다.** 약점도 명확하다. **어휘 불일치** — "심근경색"으로 검색하면 "heart attack" 문서를 못 찾는다.

## 2. 밀집 검색

**DPR** 계열은 질의와 문서를 같은 벡터 공간에 넣고 내적으로 순위를 매긴다. 어휘가 달라도 의미가 같으면 가까워진다.

학습의 핵심은 **음성 표본**이다.

- 무작위 음성만 쓰면 너무 쉬워 학습 신호가 약하다
- **하드 네거티브**(BM25 상위지만 정답이 아닌 문서)가 결정적이다
- **배치 내 음성**: 배치의 다른 문서를 음성으로 재사용해 효율을 높인다
- 잘못된 음성(실제로는 정답인데 라벨이 없는 문서)이 학습을 해치므로 필터링이 필요하다

구조 선택도 중요하다.

| 구조 | 방식 | 비용 | 정확도 |
|---|---|---|---|
| **바이 인코더** | 질의·문서 독립 인코딩 후 내적 | 문서 사전 색인 가능, 빠름 | 보통 |
| **크로스 인코더** | 질의+문서를 함께 인코딩 | 쌍마다 순전파 — 느림 | 높음 |
| ColBERT(늦은 상호작용) | 토큰별 벡터 + MaxSim | 중간 | 중간~높음 |

그래서 표준 파이프라인은 **바이 인코더로 수백 개 후보 → 크로스 인코더로 상위 재정렬**이다. 정확도가 필요한 곳에만 비싼 계산을 쓰는 전형적 설계다.

<figure>
<svg width="680" viewBox="0 0 680 248" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nb1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="160" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">바이 인코더</text>
<rect x="20" y="40" width="100" height="36" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="70" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">질의</text><text x="70" y="70" text-anchor="middle" font-size="10" fill="#3D4A8C">한 번</text><rect x="20" y="110" width="100" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="70" y="125" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">문서 1</text><text x="70" y="140" text-anchor="middle" font-size="10" fill="#22303C">사전 색인</text><rect x="20" y="156" width="100" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="70" y="171" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">문서 2</text><text x="70" y="186" text-anchor="middle" font-size="10" fill="#22303C">사전 색인</text><rect x="20" y="202" width="100" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="70" y="217" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">문서 N</text><text x="70" y="232" text-anchor="middle" font-size="10" fill="#22303C">사전 색인</text>
<rect x="160" y="40" width="70" height="36" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="195" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">q 벡터</text><rect x="160" y="133" width="70" height="36" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="195" y="148" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">d 벡터</text><text x="195" y="163" text-anchor="middle" font-size="10" fill="#8A4B12">내적</text>
<path d="M120,58 H158" stroke="#5E6B78" marker-end="url(#nb1)"/>
<path d="M120,128 H158" stroke="#5E6B78" marker-end="url(#nb1)"/>
<text x="250" y="58" font-size="10.5" fill="#22303C">dot(q, d)</text>
<text x="250" y="150" font-size="10.5" fill="#5E6B78">문서는 미리 임베딩</text>
<text x="250" y="166" font-size="10.5" fill="#5E6B78">질의 한 번 + ANN</text>
<line x1="340" y1="20" x2="340" y2="220" stroke="#E1E7EC"/>
<text x="520" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">크로스 인코더</text>
<rect x="370" y="70" width="150" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="445" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">[CLS] 질의 [SEP] 문서</text><text x="445" y="107" text-anchor="middle" font-size="10" fill="#166B3A">함께 인코딩</text>
<rect x="550" y="78" width="110" height="36" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="605" y="100" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">관련 점수</text>
<path d="M520,95 H548" stroke="#5E6B78" marker-end="url(#nb1)"/>
<text x="445" y="150" font-size="10.5" fill="#22303C">토큰끼리 어텐션 → 정확</text>
<text x="445" y="168" font-size="10.5" fill="#D6455D">쌍마다 순전파 → 색인 불가</text>
<text x="445" y="196" font-size="10.5" fill="#8A4B12">표준: 바이로 수백 개 → 크로스로 재정렬</text>
<text x="445" y="214" font-size="10.5" fill="#5E6B78">ColBERT 는 토큰 벡터 + MaxSim 으로 중간</text>
</svg>
<figcaption>바이 인코더와 크로스 인코더. 바이는 질의와 문서를 따로 인코딩해 내적으로 비교하므로 문서를 미리 색인할 수 있고 ANN 으로 수억 건을 검색한다. 크로스는 둘을 한 시퀀스로 넣어 토큰끼리 어텐션하므로 정확하지만 쌍마다 순전파가 필요해 색인이 불가능하다. 그래서 실무는 바이로 후보를 좁힌 뒤 크로스로 상위만 재정렬한다. ColBERT 는 토큰별 벡터를 저장해 늦은 상호작용을 색인 가능하게 만든 중간 지점이다.</figcaption>
</figure>



## 3. 하이브리드

BM25 와 밀집 검색은 **다른 방식으로 실패한다.**

| | 강점 | 약점 |
|---|---|---|
| BM25 | 정확 용어, 고유명사, 희귀어, 도메인 무관 | 어휘 불일치, 동의어 |
| 밀집 | 의미 일치, 의역 | 학습 도메인 밖 취약, 정확 매칭 약함, 숫자·식별자 |

실패가 상보적이므로 결합하면 각각보다 낫다. **RRF(reciprocal rank fusion)** 가 널리 쓰이는데, 점수 스케일이 다른 시스템을 순위만으로 합칠 수 있어 실용적이다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="80" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">BM25 순위</text>
<text x="230" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">밀집 순위</text>
<text x="500" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">RRF 합산 (k=60)</text>
<rect x="30" y="40" width="100" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="80" y="58" text-anchor="middle" font-size="11" fill="#3D4A8C">1위 · A</text>
<rect x="180" y="40" width="100" height="26" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="230" y="58" text-anchor="middle" font-size="11" fill="#166B3A">1위 · B</text><rect x="30" y="72" width="100" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="80" y="90" text-anchor="middle" font-size="11" fill="#3D4A8C">2위 · C</text>
<rect x="180" y="72" width="100" height="26" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="230" y="90" text-anchor="middle" font-size="11" fill="#166B3A">2위 · E</text><rect x="30" y="104" width="100" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="80" y="122" text-anchor="middle" font-size="11" fill="#3D4A8C">3위 · E</text>
<rect x="180" y="104" width="100" height="26" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="230" y="122" text-anchor="middle" font-size="11" fill="#166B3A">3위 · D</text><rect x="30" y="136" width="100" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="80" y="154" text-anchor="middle" font-size="11" fill="#3D4A8C">4위 · B</text>
<rect x="180" y="136" width="100" height="26" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="230" y="154" text-anchor="middle" font-size="11" fill="#166B3A">4위 · A</text><rect x="30" y="168" width="100" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="80" y="186" text-anchor="middle" font-size="11" fill="#3D4A8C">5위 · D</text>
<rect x="180" y="168" width="100" height="26" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="230" y="186" text-anchor="middle" font-size="11" fill="#166B3A">5위 · C</text>
<rect x="360" y="40" width="290" height="26" rx="5" fill="#FBF7EE" stroke="#B7791F"/><text x="376" y="58" font-size="11" font-weight="700" fill="#22303C">A</text><text x="430" y="58" font-size="10.5" fill="#5E6B78">BM25 1위 + 밀집 4위</text><text x="630" y="58" text-anchor="end" font-size="11" font-weight="700" fill="#8A4B12">0.0320</text><rect x="360" y="72" width="290" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="376" y="90" font-size="11" font-weight="700" fill="#22303C">B</text><text x="430" y="90" font-size="10.5" fill="#5E6B78">BM25 4위 + 밀집 1위</text><text x="630" y="90" text-anchor="end" font-size="11" font-weight="700" fill="#8A4B12">0.0320</text><rect x="360" y="104" width="290" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="376" y="122" font-size="11" font-weight="700" fill="#22303C">E</text><text x="430" y="122" font-size="10.5" fill="#5E6B78">BM25 3위 + 밀집 2위</text><text x="630" y="122" text-anchor="end" font-size="11" font-weight="700" fill="#8A4B12">0.0320</text><rect x="360" y="136" width="290" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="376" y="154" font-size="11" font-weight="700" fill="#22303C">C</text><text x="430" y="154" font-size="10.5" fill="#5E6B78">BM25 2위 + 밀집 5위</text><text x="630" y="154" text-anchor="end" font-size="11" font-weight="700" fill="#8A4B12">0.0315</text><rect x="360" y="168" width="290" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="376" y="186" font-size="11" font-weight="700" fill="#22303C">D</text><text x="430" y="186" font-size="10.5" fill="#5E6B78">BM25 5위 + 밀집 3위</text><text x="630" y="186" text-anchor="end" font-size="11" font-weight="700" fill="#8A4B12">0.0313</text>
<text x="340" y="218" text-anchor="middle" font-size="10.5" fill="#5E6B78">점수 스케일이 달라도 순위만으로 합친다 · 1/(60+rank) 를 검색기마다 더함</text>
</svg>
<figcaption>RRF 로 BM25 와 밀집 검색을 합친 결과(실제 계산, k=60). 두 시스템의 원점수는 스케일이 달라 그냥 더하면 한쪽이 지배한다. 순위만 쓰면 점수 보정이 필요 없다. 예시는 밀집 1위 B 가 BM25 4위여도, BM25 1위 A(밀집 5위)와 비슷한 몫을 받아 상위에서 섞인다. 실패가 상보적일 때 — 고유명사는 BM25, 의역은 밀집 — 이 단순 합이 각각보다 나은 경우가 많다.</figcaption>
</figure>



$$\text{RRF}(d)=\sum_{s}\frac{1}{k+\text{rank}_s(d)}$$

**SPLADE** 같은 학습형 희소 검색은 두 세계를 잇는다. 신경망이 어휘 공간에 가중치를 예측해 확장하므로, 역색인의 효율과 의미 확장의 이점을 함께 얻는다.

## 4. ANN 색인

문서가 수억 개면 완전 탐색이 불가능하다. **ANN(approximate nearest neighbor)** 은 약간의 정확도를 내주고 속도를 얻는다.

| 방식 | 원리 | 특징 |
|---|---|---|
| **HNSW** | 계층적 근접 이웃 그래프 탐색 | 빠르고 정확, 메모리 큼, 삭제 까다로움 |
| **IVF** | 클러스터로 분할 후 일부만 탐색 | 메모리 효율, 클러스터 경계 손실 |
| **PQ(곱 양자화)** | 벡터를 부분공간별 코드북으로 압축 | 메모리 대폭 절감, 정확도 손실 |
| IVF-PQ | 둘의 결합 | 대규모 표준 |

**핵심 절충은 재현율-지연시간-메모리**다. HNSW 의 `ef_search` 나 IVF 의 `nprobe` 를 키우면 재현율이 오르고 느려진다. **반드시 자기 데이터에서 재현율@k 를 측정해 설정을 정해야 한다.** 기본값이 도메인에 맞을 이유가 없다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nh1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="20" y="18" font-size="11" font-weight="700" fill="#22303C">HNSW — 위층은 성긴 점프, 아래층은 촘촘한 이웃</text>
<text x="16" y="54" font-size="10.5" fill="#5E6B78">층 2 성김</text><line x1="90" y1="50" x2="276.66666666666663" y2="50" stroke="#C9D3DD"/><line x1="276.66666666666663" y1="50" x2="463.3333333333333" y2="50" stroke="#C9D3DD"/><line x1="463.3333333333333" y1="50" x2="650" y2="50" stroke="#C9D3DD"/><circle cx="90" cy="50" r="5" fill="#9AAAB8"/><circle cx="276.66666666666663" cy="50" r="5" fill="#1F8A4C"/><circle cx="463.3333333333333" cy="50" r="5" fill="#9AAAB8"/><circle cx="650" cy="50" r="5" fill="#9AAAB8"/><text x="16" y="114" font-size="10.5" fill="#5E6B78">층 1</text><line x1="90" y1="110" x2="183.33333333333331" y2="110" stroke="#C9D3DD"/><line x1="183.33333333333331" y1="110" x2="276.66666666666663" y2="110" stroke="#C9D3DD"/><line x1="276.66666666666663" y1="110" x2="370" y2="110" stroke="#C9D3DD"/><line x1="370" y1="110" x2="463.3333333333333" y2="110" stroke="#C9D3DD"/><line x1="463.3333333333333" y1="110" x2="556.6666666666666" y2="110" stroke="#C9D3DD"/><line x1="556.6666666666666" y1="110" x2="650" y2="110" stroke="#C9D3DD"/><line x1="183.33333333333331" y1="110" x2="463.3333333333333" y2="110" stroke="#C9D3DD"/><line x1="276.66666666666663" y1="110" x2="556.6666666666666" y2="110" stroke="#C9D3DD"/><circle cx="90" cy="110" r="5" fill="#9AAAB8"/><circle cx="183.33333333333331" cy="110" r="5" fill="#9AAAB8"/><circle cx="276.66666666666663" cy="110" r="5" fill="#1F8A4C"/><circle cx="370" cy="110" r="5" fill="#9AAAB8"/><circle cx="463.3333333333333" cy="110" r="5" fill="#9AAAB8"/><circle cx="556.6666666666666" cy="110" r="5" fill="#9AAAB8"/><circle cx="650" cy="110" r="5" fill="#9AAAB8"/><text x="16" y="180" font-size="10.5" fill="#5E6B78">층 0 전체</text><line x1="90" y1="176" x2="140.9090909090909" y2="176" stroke="#C9D3DD"/><line x1="140.9090909090909" y1="176" x2="191.8181818181818" y2="176" stroke="#C9D3DD"/><line x1="191.8181818181818" y1="176" x2="242.72727272727272" y2="176" stroke="#C9D3DD"/><line x1="242.72727272727272" y1="176" x2="293.6363636363636" y2="176" stroke="#C9D3DD"/><line x1="293.6363636363636" y1="176" x2="344.5454545454545" y2="176" stroke="#C9D3DD"/><line x1="344.5454545454545" y1="176" x2="395.45454545454544" y2="176" stroke="#C9D3DD"/><line x1="395.45454545454544" y1="176" x2="446.3636363636364" y2="176" stroke="#C9D3DD"/><line x1="446.3636363636364" y1="176" x2="497.27272727272725" y2="176" stroke="#C9D3DD"/><line x1="497.27272727272725" y1="176" x2="548.1818181818181" y2="176" stroke="#C9D3DD"/><line x1="548.1818181818181" y1="176" x2="599.090909090909" y2="176" stroke="#C9D3DD"/><line x1="599.090909090909" y1="176" x2="650" y2="176" stroke="#C9D3DD"/><line x1="140.9090909090909" y1="176" x2="293.6363636363636" y2="176" stroke="#C9D3DD"/><line x1="293.6363636363636" y1="176" x2="497.27272727272725" y2="176" stroke="#C9D3DD"/><line x1="191.8181818181818" y1="176" x2="395.45454545454544" y2="176" stroke="#C9D3DD"/><line x1="395.45454545454544" y1="176" x2="599.090909090909" y2="176" stroke="#C9D3DD"/><circle cx="90" cy="176" r="5" fill="#9AAAB8"/><circle cx="140.9090909090909" cy="176" r="5" fill="#9AAAB8"/><circle cx="191.8181818181818" cy="176" r="5" fill="#9AAAB8"/><circle cx="242.72727272727272" cy="176" r="5" fill="#9AAAB8"/><circle cx="293.6363636363636" cy="176" r="5" fill="#1F8A4C"/><circle cx="344.5454545454545" cy="176" r="5" fill="#9AAAB8"/><circle cx="395.45454545454544" cy="176" r="5" fill="#9AAAB8"/><circle cx="446.3636363636364" cy="176" r="5" fill="#9AAAB8"/><circle cx="497.27272727272725" cy="176" r="5" fill="#9AAAB8"/><circle cx="548.1818181818181" cy="176" r="5" fill="#9AAAB8"/><circle cx="599.090909090909" cy="176" r="5" fill="#9AAAB8"/><circle cx="650" cy="176" r="5" fill="#9AAAB8"/>
<path d="M90,50 L276,110 L276.7,176" fill="none" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#nh1)"/>
<text x="100" y="44" font-size="10" fill="#166B3A">입장</text><text x="288" y="174" font-size="10" fill="#166B3A">질의 근방</text>
<text x="340" y="226" text-anchor="middle" font-size="10.5" fill="#5E6B78">ef_search 를 키우면 각 층에서 더 많은 이웃을 보아 재현율↑ 지연시간↑</text>
</svg>
<figcaption>HNSW 탐색의 골격. 위층은 점이 적어 멀리 점프하고, 아래층으로 내려가며 국소 이웃을 촘촘히 본다. 완전 탐색 대신 그래프를 따라가므로 약간의 재현율을 내주고 속도를 얻는다. ef_search(또는 IVF 의 nprobe)를 키우면 더 많은 후보를 살펴 재현율이 오르고 느려진다. 이 절충은 데이터·임베딩마다 다르므로 자기 집합에서 재현율@k 를 재서 정해야 하고, 임베딩 모델을 바꾸면 그래프 전체를 다시 만들어야 한다.</figcaption>
</figure>



실무 주의점:
- 내적과 코사인은 다르다. 코사인을 쓰려면 **저장 전 L2 정규화**를 해야 하고, 색인 거리 함수와 일치시켜야 한다.
- 필터링(메타데이터 조건)과 ANN 을 결합하면 재현율이 크게 떨어질 수 있다. 사전 필터링·사후 필터링의 선택이 중요하다.
- 임베딩 모델을 바꾸면 **전체 재색인**이 필요하다. 운영 비용에 반영해야 한다.

## 5. 청킹

문서를 어떻게 자르는가가 검색 품질을 좌우한다.

- **너무 작으면**: 문맥이 잘려 의미가 소실되고, 대명사·참조가 끊긴다
- **너무 크면**: 관련 없는 내용이 섞여 임베딩이 희석되고, 생성 시 문맥을 낭비한다
- **겹침**: 경계에서 잘리는 정보를 완충
- **구조 인식**: 문단·절·표 단위로 자르는 것이 고정 길이보다 대개 낫다
- **문맥 보강**: 청크에 문서 제목·절 제목·요약을 덧붙이면 독립성이 개선된다

**부모-자식 전략**: 작은 청크로 검색하고 생성에는 그 부모(더 큰 단위)를 넘긴다. 검색 정밀도와 생성 문맥을 분리해 최적화하는 방식으로 실무에서 효과가 좋다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nc1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">문서 하나</text>
<rect x="20" y="36" width="640" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/>
<rect x="28" y="44" width="144" height="28" rx="4" fill="#3D4A8C" opacity="0.2" stroke="#3D4A8C"/><text x="100" y="63" text-anchor="middle" font-size="10.5" fill="#3D4A8C">검색 청크 1</text><rect x="188" y="44" width="144" height="28" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="260" y="63" text-anchor="middle" font-size="10.5" fill="#1F8A4C">검색 청크 2</text><rect x="348" y="44" width="144" height="28" rx="4" fill="#B7791F" opacity="0.2" stroke="#B7791F"/><text x="420" y="63" text-anchor="middle" font-size="10.5" fill="#B7791F">검색 청크 3</text><rect x="508" y="44" width="144" height="28" rx="4" fill="#8B3DBE" opacity="0.2" stroke="#8B3DBE"/><text x="580" y="63" text-anchor="middle" font-size="10.5" fill="#8B3DBE">검색 청크 4</text>
<text x="20" y="106" font-size="11" fill="#5E6B78">겹침 구간이 경계에서 잘리는 문장을 완충</text>
<path d="M260,80 L260,128" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#nc1)"/>
<rect x="170" y="132" width="180" height="36" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="260" y="147" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">히트: 청크 2</text><text x="260" y="162" text-anchor="middle" font-size="10" fill="#166B3A">짧고 정밀</text>
<path d="M350,150 H398" stroke="#5E6B78" marker-end="url(#nc1)"/>
<rect x="400" y="124" width="250" height="52" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="525" y="147" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">생성에 넘기는 부모</text><text x="525" y="162" text-anchor="middle" font-size="10" fill="#8A4B12">절·문단 전체 — 대명사·표 문맥 유지</text>
<text x="340" y="204" text-anchor="middle" font-size="11" fill="#22303C">검색은 작은 단위로 정밀하게, 생성은 큰 단위로 문맥을 준다</text>
<text x="340" y="220" text-anchor="middle" font-size="10.5" fill="#5E6B78">너무 작으면 의미 소실, 너무 크면 임베딩이 희석되고 문맥 창을 낭비</text>
</svg>
<figcaption>부모-자식 청킹. 작은 조각으로 검색하면 관련 문장이 상위 k 에 들기 쉽지만, 그 조각만 생성기에 넣으면 대명사와 표의 헤더가 잘려 있다. 히트 난 작은 청크의 부모(절·문단)를 넘기면 검색 정밀도와 생성 문맥을 따로 고를 수 있다. 고정 길이보다 문단·절·표 단위로 자르고, 청크에 문서 제목·절 제목을 붙이면 조각이 홀로도 해석 가능해진다.</figcaption>
</figure>



## 6. 평가

- **재현율@k**: 정답 문서가 상위 $k$ 에 들어오는 비율. RAG 에서는 이것이 상한을 정한다 — 검색이 못 가져오면 생성은 어쩔 수 없다.
- **nDCG@k**: 순위 위치를 반영한 지표
- **MRR**: 첫 정답의 역순위

평가셋 구축이 실무의 관문이다. 실제 사용자 질의를 모으고, 각 질의에 대해 관련 문서를 표시하는 작업이 필요하다. **LLM 으로 문서에서 질의를 합성**해 초기 평가셋을 만드는 것이 현실적 출발점이지만, 합성 질의는 실제 사용자 질의보다 쉽고 문서 어휘를 그대로 쓰는 경향이 있어 성능을 과대평가한다는 점을 알고 써야 한다.

## 정리

- BM25 의 세 요소(IDF, **빈도 포화**, 길이 정규화)는 각각 명확한 근거를 갖는 강력한 기준선이다.
- 밀집 검색의 성패는 **하드 네거티브**에 달려 있으며, 잘못된 음성 필터링이 필요하다.
- **바이 인코더 후보 생성 → 크로스 인코더 재정렬**이 표준 파이프라인이다.
- BM25 와 밀집은 **다른 방식으로 실패**하므로 하이브리드(RRF)가 대개 낫다.
- ANN 은 **재현율-지연시간-메모리** 절충이며, 자기 데이터에서 설정을 측정해 정해야 한다.
- **청킹**이 품질을 좌우하고, 부모-자식 전략이 검색 정밀도와 생성 문맥을 분리한다.
- 검색 재현율이 RAG 성능의 **상한**이다. 합성 평가셋은 성능을 과대평가한다.
- BM25 빈도 항은 $k_1=1.2$ 에서 10회 등장이 1회 등장의 약 2배에 그친다 — 선형이 아니다.
- RRF($k=60$)는 원점수 스케일과 무관하게 순위를 합친다. 검색은 작은 청크, 생성은 부모 단위가 실무의 분리다.
