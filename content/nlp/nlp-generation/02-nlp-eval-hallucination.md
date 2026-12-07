---
id: nlp-eval-hallucination
title: "생성 평가와 환각 — 무엇을 어떻게 재는가"
level: advanced
minutes: 36
tags: ["BLEU", "BERTScore", "LLM심판", "환각", "캘리브레이션"]
prereq: [nlp-decoding]
summary: "정답이 하나가 아닌 출력을 채점하는 문제, 그리고 그럴듯한 거짓의 구조"
---

## 1. 평가가 어려운 이유

분류는 정답이 하나지만 생성은 **좋은 답이 무수히 많다**. 같은 내용을 다른 표현으로 쓸 수 있고, 요약은 무엇을 남길지에 정답이 없다. 그래서 생성 평가는 근본적으로 근사다.

## 2. n-그램 겹침 지표

**BLEU**: 참조와의 n-그램 정밀도의 기하평균 × 짧은 문장 페널티. 기계번역에서 오래 표준이었다.

**ROUGE**: 재현율 중심. 요약에서 사용.

한계가 잘 알려져 있다.

- **어휘 변이에 무자비**: 완벽한 의역이 0 점을 받을 수 있다
- **문법성·사실성 무감각**: 단어만 겹치면 점수가 나온다
- **참조 의존**: 참조가 하나면 정당한 다른 답이 벌점을 받는다
- **문장 단위 상관 낮음**: 코퍼스 수준에서는 그런대로 쓸 만하지만 문장 하나를 판단하기엔 부적합

그럼에도 살아남은 이유는 싸고 재현 가능하며 방향성 확인에는 쓸 만하기 때문이다. **개발 중 회귀 감지용으로는 유효하고, 최종 품질 판단용으로는 부족하다**는 것이 적절한 위치다. 번역에서는 chrF, COMET 처럼 더 나은 지표로 이동하는 추세다.

<figure>
<svg width="680" viewBox="0 0 680 228" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">참조: 오늘 서울의 최고 기온은 28도였다</text>
<rect x="20" y="32" width="34" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="37" y="48" text-anchor="middle" font-size="10.5" fill="#166B3A">오늘</text><rect x="58" y="32" width="46" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="81" y="48" text-anchor="middle" font-size="10.5" fill="#166B3A">서울의</text><rect x="108" y="32" width="34" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="125" y="48" text-anchor="middle" font-size="10.5" fill="#166B3A">최고</text><rect x="146" y="32" width="46" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="169" y="48" text-anchor="middle" font-size="10.5" fill="#166B3A">기온은</text><rect x="196" y="32" width="70" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="231" y="48" text-anchor="middle" font-size="10.5" fill="#166B3A">28도였다</text>
<text x="20" y="82" font-size="11.5" font-weight="700" fill="#D6455D">후보 A (사실 오류) · 유니그램 겹침 4/5</text>
<rect x="20" y="92" width="34" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="37" y="108" text-anchor="middle" font-size="10.5" fill="#166B3A">오늘</text><rect x="58" y="92" width="46" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="81" y="108" text-anchor="middle" font-size="10.5" fill="#166B3A">서울의</text><rect x="108" y="92" width="34" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="125" y="108" text-anchor="middle" font-size="10.5" fill="#166B3A">최고</text><rect x="146" y="92" width="46" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="169" y="108" text-anchor="middle" font-size="10.5" fill="#166B3A">기온은</text><rect x="196" y="92" width="70" height="24" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="231" y="108" text-anchor="middle" font-size="10.5" fill="#22303C">32도였다</text>
<text x="20" y="142" font-size="11.5" font-weight="700" fill="#166B3A">후보 B (완벽한 의역) · 유니그램 겹침 2/5</text>
<rect x="20" y="152" width="46" height="24" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="43" y="168" text-anchor="middle" font-size="10.5" fill="#22303C">서울은</text><rect x="70" y="152" width="34" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="87" y="168" text-anchor="middle" font-size="10.5" fill="#166B3A">오늘</text><rect x="108" y="152" width="28" height="24" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="122" y="168" text-anchor="middle" font-size="10.5" fill="#22303C">낮</text><rect x="140" y="152" width="34" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="157" y="168" text-anchor="middle" font-size="10.5" fill="#166B3A">최고</text><rect x="178" y="152" width="58" height="24" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="207" y="168" text-anchor="middle" font-size="10.5" fill="#22303C">28℃를</text><rect x="240" y="152" width="58" height="24" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="269" y="168" text-anchor="middle" font-size="10.5" fill="#22303C">기록했다</text>
<g font-size="10.5"><text x="20" y="202" fill="#D6455D">A 는 숫자만 틀렸는데 BLEU 가 높다</text><text x="20" y="218" fill="#166B3A">B 는 뜻이 같은데 겹치는 조각이 적다</text>
<text x="430" y="202" fill="#22303C">초록 = 참조와 같은 토큰</text><text x="430" y="218" fill="#5E6B78">BLEU 는 의미를 보지 않고 조각만 센다</text></g>
</svg>
<figcaption>BLEU 가 놓치는 것. 참조와 단어가 많이 겹치면 점수가 오르므로, 숫자 하나만 바꾼 사실 오류(후보 A)가 완벽한 의역(후보 B)보다 높은 점수를 받는다. 문법성·사실성은 아예 안 들어가고, 참조가 하나면 정당한 다른 답이 벌점을 받는다. 그래서 BLEU/ROUGE 는 개발 중 회귀 감지에는 싸게 쓸 수 있지만, 문장 하나의 품질 판단에는 부적합하다.</figcaption>
</figure>



## 3. 모델 기반 지표

- **BERTScore**: 토큰 임베딩의 최적 매칭 유사도. 의역을 인정하지만 이방성·모델 의존 문제가 있다.
- **BLEURT, COMET**: 사람 평가 점수로 회귀 학습한 지표. 상관이 훨씬 높다.
- **LLM 심판(LLM-as-judge)**: 강한 모델에게 채점을 시킨다. 유연하고 기준을 자연어로 지정할 수 있어 널리 쓰인다.

LLM 심판의 알려진 편향을 아는 것이 중요하다.

| 편향 | 내용 | 완화 |
|---|---|---|
| 위치 편향 | 먼저 제시된 답을 선호 | 순서를 바꿔 두 번 평가 |
| 장황함 편향 | 긴 답을 선호 | 길이 통제, 기준 명시 |
| 자기 선호 | 자기 계열 모델 출력 선호 | 여러 심판 사용 |
| 형식 편향 | 목록·굵은 글씨 등 형식에 반응 | 루브릭 고정 |

**루브릭을 구체적으로 주고, 근거를 먼저 쓰게 하고, 쌍 비교를 순서 바꿔 두 번 하는 것**이 실무 기본이다. 그리고 심판 자체를 사람 평가 표본으로 **검증**해야 한다 — 심판의 신뢰도를 확인하지 않은 채 심판 점수를 보고하는 것은 근거 없는 주장이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nj1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="nj1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="nj1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="170" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">같은 두 답, 순서만 바꿈</text>
<text x="510" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">심판의 선택</text>
<rect x="20" y="40" width="140" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="90" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">답 A</text><text x="90" y="72" text-anchor="middle" font-size="10" fill="#3D4A8C">짧고 정확</text><rect x="180" y="40" width="140" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="250" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">답 B</text><text x="250" y="72" text-anchor="middle" font-size="10" fill="#22303C">길고 장황</text>
<path d="M320,60 H398" stroke="#D6455D" stroke-width="1.8" marker-end="url(#nj1r)"/>
<rect x="400" y="40" width="250" height="40" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="525" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">A 승 (먼저 본 쪽)</text>
<rect x="20" y="120" width="140" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">답 B</text><text x="90" y="152" text-anchor="middle" font-size="10" fill="#22303C">길고 장황</text><rect x="180" y="120" width="140" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="250" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">답 A</text><text x="250" y="152" text-anchor="middle" font-size="10" fill="#3D4A8C">짧고 정확</text>
<path d="M320,140 H398" stroke="#D6455D" stroke-width="1.8" marker-end="url(#nj1r)"/>
<rect x="400" y="120" width="250" height="40" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="525" y="144" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">B 승 (또 먼저 본 쪽)</text>
<text x="340" y="196" text-anchor="middle" font-size="11" fill="#D6455D">품질이 아니라 위치가 이겼다 — 순서를 바꿔 두 번 평가해야 하는 이유</text>
<text x="340" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">장황함 편향은 같은 시험에서 긴 답 B 를 올리기도 한다. 둘을 분리하려면 길이 통제가 필요하다</text>
</svg>
<figcaption>LLM 심판의 위치 편향. 같은 답 A·B 를 앞뒤만 바꿔 넣으면, 품질이 아니라 "먼저 제시된 쪽"이 이기는 패턴이 자주 나온다. 그래서 쌍 비교는 순서를 뒤집어 두 번 하고, 의견이 갈리면 무승부 또는 세 번째 심판으로 처리한다. 장황함 편향·자기 선호는 별개 축이라 길이 통제와 여러 심판이 함께 필요하다. 그리고 심판 점수 자체도 사람 표본으로 검증해야 한다.</figcaption>
</figure>

## 4. 환각의 분류

**환각(hallucination)** 은 하나의 현상이 아니다.

| 유형 | 정의 | 예 |
|---|---|---|
| **내재적(intrinsic)** | 주어진 입력과 모순 | 요약이 원문과 다른 수치를 말함 |
| **외재적(extrinsic)** | 입력으로 검증 불가한 내용 추가 | 없는 논문·판례 인용 |
| 사실 오류 | 세계 지식과 불일치 | 잘못된 연도 |
| 충실성 오류 | 근거 문서와 불일치 | RAG 에서 문서에 없는 내용 생성 |

구분이 중요한 이유는 **대응이 다르기 때문**이다. 충실성 오류는 근거 문서와의 대조(NLI 기반 검증, 문장별 인용 강제)로 잡을 수 있지만, 사실 오류는 외부 지식원이 필요하다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="205" y="22" text-anchor="middle" font-size="11" fill="#5E6B78">입력(근거) 기준</text>
<text x="515" y="22" text-anchor="middle" font-size="11" fill="#5E6B78">세계 지식 기준</text>
<text x="20" y="78" font-size="11" font-weight="700" fill="#5E6B78">모순</text>
<rect x="70" y="40" width="270" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="205" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">내재적 환각</text><text x="205" y="87" text-anchor="middle" font-size="10" fill="#D6455D">요약이 원문 수치를 바꿈</text>
<rect x="370" y="40" width="280" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="510" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">사실 오류</text><text x="510" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">잘못된 연도·인물</text>
<text x="20" y="168" font-size="11" font-weight="700" fill="#5E6B78">추가</text>
<text x="20" y="182" font-size="10.5" fill="#5E6B78">검증불가</text>
<rect x="70" y="130" width="270" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="205" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">충실성 오류</text><text x="205" y="177" text-anchor="middle" font-size="10" fill="#8A4B12">RAG 문서에 없는 내용</text>
<rect x="370" y="130" width="280" height="70" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="510" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">외재적 환각</text><text x="510" y="177" text-anchor="middle" font-size="10" fill="#8B3DBE">없는 논문·판례 인용</text>
<text x="340" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">왼쪽 열은 근거 대조(NLI·인용), 오른쪽 열은 외부 지식원이 필요하다</text>
</svg>
<figcaption>환각은 한 현상이 아니다. 입력을 거스르면 내재적, 입력으로 확인할 수 없는 내용을 보태면 외재적이다. 세계 지식과 어긋나면 사실 오류, 근거 문서와 어긋나면 충실성 오류다. 충실성·내재적은 문장마다 인용을 강제하고 NLI 로 함의를 검사해 잡을 수 있지만, 사실 오류와 외재적은 검색·도구·지식베이스 같은 외부 검증이 없으면 모델 안에서 닫히지 않는다.</figcaption>
</figure>



## 5. 왜 발생하는가

- **학습 목적**: 다음 토큰 예측은 "그럴듯함"을 최대화하지 "참"을 요구하지 않는다. 모르는 것에 대해 침묵할 유인이 목적함수에 없다.
- **RLHF 의 부작용**: 사람 평가자는 자신 있게 말하는 답을 선호하는 경향이 있어, 확신 있는 어조가 강화될 수 있다.
- **지식 경계 인식 부족**: 모델이 "무엇을 모르는지" 표현하도록 학습되지 않았다.
- **긴 꼬리**: 드문 개체·사건은 학습 데이터에 거의 없어 그럴듯한 보간이 일어난다.
- **문맥 무시**: 파라미터에 저장된 지식이 제공된 문맥을 압도하는 경우(지식 충돌).

## 6. 완화

**생성 단계**
- 검색 증강(RAG)으로 근거 제공 — 다음 장에서 상세히 다룬다
- 문장마다 인용을 강제하고 인용 없는 문장을 걸러냄
- 낮은 온도, 제약 디코딩

**사후 검증**
- **자기 일관성 검사**: 같은 질문을 여러 번 물어 답이 흔들리면 신뢰도를 낮춘다(SelfCheckGPT)
- NLI 모델로 생성문이 근거 문서에 함의되는지 검사
- 외부 도구로 검증(계산기, 코드 실행, 검색)

**캘리브레이션**
- 로그 확률 기반 신뢰도는 **RLHF 이후 캘리브레이션이 나빠지는** 경향이 보고되었다
- 언어적 확신도("확실하지 않습니다")를 학습시키는 접근
- 임계 이하에서 **거부(abstain)** 하는 옵션을 시스템에 두는 것이 실무적으로 가장 확실하다

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="80" y1="190" x2="560" y2="190" stroke="#9AAAB8"/><line x1="80" y1="40" x2="80" y2="190" stroke="#9AAAB8"/>
<line x1="80" y1="190" x2="560" y2="40" stroke="#C9D3DD" stroke-dasharray="4 3"/>
<polyline points="128,182 200,159 272,136 344,113 416,90 488,67 536,52" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<polyline points="128,178 200,163 272,147 344,131 416,114 488,98 536,87" fill="none" stroke="#D6455D" stroke-width="2.6"/>
<circle cx="128" cy="182" r="4" fill="#1F8A4C"/><circle cx="200" cy="159" r="4" fill="#1F8A4C"/><circle cx="272" cy="136" r="4" fill="#1F8A4C"/><circle cx="344" cy="113" r="4" fill="#1F8A4C"/><circle cx="416" cy="90" r="4" fill="#1F8A4C"/><circle cx="488" cy="67" r="4" fill="#1F8A4C"/><circle cx="536" cy="52" r="4" fill="#1F8A4C"/>
<circle cx="128" cy="178" r="4" fill="#D6455D"/><circle cx="200" cy="163" r="4" fill="#D6455D"/><circle cx="272" cy="147" r="4" fill="#D6455D"/><circle cx="344" cy="131" r="4" fill="#D6455D"/><circle cx="416" cy="114" r="4" fill="#D6455D"/><circle cx="488" cy="98" r="4" fill="#D6455D"/><circle cx="536" cy="87" r="4" fill="#D6455D"/>
<text x="426" y="75" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">SFT 직후: 대각선 근처</text>
<text x="344" y="148" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">RLHF 이후: 과신 (신뢰 &gt; 정확)</text>
<text x="74" y="194" text-anchor="end" font-size="10" fill="#5E6B78">0</text><text x="80" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="74" y="119" text-anchor="end" font-size="10" fill="#5E6B78">0.5</text><text x="320" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">0.5</text><text x="74" y="44" text-anchor="end" font-size="10" fill="#5E6B78">1</text><text x="560" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">1</text>
<text x="320" y="218" text-anchor="middle" font-size="10.5" fill="#5E6B78">가로: 모델이 말한 신뢰도 · 세로: 실제 정답률 (개념도)</text>
</svg>
<figcaption>로그 확률 캘리브레이션이 RLHF 이후 나빠지는 경향. 점선은 완벽한 보정(말한 신뢰도와 실제 정답률이 같음)이다. 사람 평가자는 자신 있는 어조를 선호하므로, 보상 최적화가 "맞는지"보다 "확신 있게 말하기"를 강화할 수 있다. 그래서 생성 확률만으로 거절 임계를 정하면 과신한다. 언어적 확신도를 학습시키거나, 임계 이하에서 거부하는 옵션을 시스템에 두는 편이 실무적으로 더 확실하다.</figcaption>
</figure>



## 7. 평가 설계 원칙

- **자기 도메인 평가셋을 직접 만들어라.** 공개 벤치마크는 오염 가능성이 있고 도메인과 다르다.
- **오류를 유형별로 분류하라.** 총점 하나는 개선 방향을 알려 주지 않는다.
- **사람 평가를 최소한 표본으로라도 하라.** 자동 지표는 사람 평가와의 상관을 확인한 뒤에만 신뢰한다.
- **비용·지연시간을 함께 기록하라.** 품질만 보면 배포 불가능한 선택을 하게 된다.
- **회귀 테스트**를 만들어라. 프롬프트·모델 변경 시 이전에 맞던 것이 깨지는지 확인한다.

## 정리

- 생성은 정답이 여럿이라 평가가 근본적으로 근사다. **BLEU/ROUGE 는 회귀 감지용이지 품질 판단용이 아니다.**
- **LLM 심판**은 유연하지만 위치·장황함·자기 선호 편향이 있으며, 사람 표본으로 **검증한 뒤** 써야 한다.
- 환각은 **내재적/외재적, 사실성/충실성**으로 나뉘며 대응이 다르다.
- 원인은 목적함수(그럴듯함 ≠ 참), RLHF 의 확신 편향, 지식 경계 인식 부족, 긴 꼬리다.
- 완화는 **근거 제공(RAG) + 사후 검증(NLI, 자기 일관성) + 거부 옵션**의 조합이다.
- RLHF 이후 **로그 확률 캘리브레이션이 나빠지는** 경향이 보고되었다.
- 자기 도메인 평가셋, 오류 유형 분류, 사람 평가 표본, 회귀 테스트가 평가 설계의 기본이다.
- 사실만 틀린 문장은 유니그램이 많이 겹쳐 BLEU 가 높고, 완벽한 의역은 겹침이 적어 점수가 낮다.
- 같은 두 답을 앞뒤로만 바꿔도 승자가 바뀌면 위치 편향이다 — 순서를 뒤집어 두 번 평가하라.
