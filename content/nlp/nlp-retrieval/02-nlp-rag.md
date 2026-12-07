---
id: nlp-rag
title: "RAG 시스템 설계 — 어디서 무너지는가"
level: advanced
minutes: 36
tags: ["RAG", "질의변환", "인용", "지식충돌", "실패분석"]
prereq: [nlp-retrieval-basics, nlp-prompting-reasoning]
summary: "검색과 생성을 붙이는 것은 쉽고, 신뢰할 만하게 만드는 것은 어렵다"
---

## 1. 왜 RAG 인가

파라미터 안의 지식에는 구조적 한계가 있다.

- **갱신 불가**: 학습 시점 이후를 모른다
- **출처 없음**: 왜 그렇게 답했는지 확인할 수 없다
- **긴 꼬리 취약**: 드문 사실은 그럴듯하게 지어낸다
- **접근 제어 불가**: 사용자별 권한에 따라 아는 것을 달리할 수 없다

RAG 는 이 넷을 모두 다룬다. 지식을 외부에 두면 갱신·인용·권한 제어가 가능해지고, 검색된 근거가 긴 꼬리를 메운다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="30" width="155" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="97.5" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">갱신 불가</text><text x="97.5" y="70" text-anchor="middle" font-size="10" fill="#D6455D">학습 이후를 모름</text><rect x="20" y="130" width="155" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="97.5" y="159" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">색인만 바꾸면 됨</text><path d="M97,86 V128" stroke="#1F8A4C" stroke-width="1.6"/><rect x="185" y="30" width="155" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="262.5" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">출처 없음</text><text x="262.5" y="70" text-anchor="middle" font-size="10" fill="#D6455D">왜 그 답인지 모름</text><rect x="185" y="130" width="155" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="262.5" y="159" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">청크를 인용함</text><path d="M262,86 V128" stroke="#1F8A4C" stroke-width="1.6"/><rect x="350" y="30" width="155" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="427.5" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">긴 꼬리 취약</text><text x="427.5" y="70" text-anchor="middle" font-size="10" fill="#D6455D">드문 사실은 지어냄</text><rect x="350" y="130" width="155" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="427.5" y="159" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">근거가 메움</text><path d="M427,86 V128" stroke="#1F8A4C" stroke-width="1.6"/><rect x="515" y="30" width="155" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="592.5" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">접근 제어 불가</text><text x="592.5" y="70" text-anchor="middle" font-size="10" fill="#D6455D">사용자별 지식 분리 불가</text><rect x="515" y="130" width="155" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="592.5" y="159" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">검색 단계 필터</text><path d="M592,86 V128" stroke="#1F8A4C" stroke-width="1.6"/>
<text x="340" y="208" text-anchor="middle" font-size="11" fill="#22303C">파라미터 안의 지식은 네 한계가 구조적이다. RAG 는 지식을 밖으로 꺼낸다</text>
</svg>
<figcaption>파라미터 지식의 네 한계와 RAG 가 다루는 방식. 가중치에 넣은 사실은 재학습 없이 고칠 수 없고, 출처가 없으며, 드문 사실은 그럴듯하게 보간되고, 사용자 권한에 따라 아는 것을 달리할 수 없다. 문서를 밖에 두면 색인 갱신·인용·권한 필터·긴 꼬리 근거가 모두 가능해진다. 검색과 생성을 붙이는 것은 쉽고, 이 넷을 신뢰할 만하게 지키는 것이 시스템 설계의 본론이다.</figcaption>
</figure>



## 2. 최소 구성과 그 너머

기본형은 단순하다: 질의 임베딩 → 검색 → 프롬프트에 삽입 → 생성.

실제 시스템에 추가되는 요소들:

**질의 측**
- **질의 재작성**: 대화 문맥을 반영해 독립적 질의로 변환("그거 얼마야?" → "제품 X 의 가격은?"). 다중 턴에서 필수다.
- **질의 확장/분해**: 복합 질문을 여러 하위 질의로 나눠 각각 검색
- **HyDE**: 가상의 답변을 생성해 그것으로 검색. 질의-문서 어휘 격차를 줄인다.
- **라우팅**: 질의 유형에 따라 다른 인덱스·도구로 보내기

**검색 측**
- 하이브리드 검색 + 재정렬
- 메타데이터 필터링(날짜, 권한, 문서 유형)
- 중복 제거·다양성(MMR)

**생성 측**
- 근거 인용 강제
- 문맥 내 문서 순서(중간 소실 고려 — 중요한 것을 앞뒤에)
- 근거가 부족하면 **모른다고 답하기**

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nrp" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="40" width="140" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="90" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">질의 재작성</text><text x="90" y="77" text-anchor="middle" font-size="10" fill="#8A4B12">대화 → 독립 질의</text><rect x="175" y="40" width="140" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="245" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">검색</text><text x="245" y="77" text-anchor="middle" font-size="10" fill="#3D4A8C">하이브리드+필터</text><rect x="330" y="40" width="140" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="400" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">재정렬</text><text x="400" y="77" text-anchor="middle" font-size="10" fill="#3D4A8C">크로스 인코더</text><rect x="485" y="40" width="140" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="555" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">생성</text><text x="555" y="77" text-anchor="middle" font-size="10" fill="#166B3A">인용 강제</text>
<path d="M160,65 H175" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#nrp)"/><path d="M315,65 H330" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#nrp)"/><path d="M470,65 H485" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#nrp)"/>
<rect x="20" y="130" width="190" height="50" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="115" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">질의 확장 / HyDE / 라우팅</text><text x="115" y="167" text-anchor="middle" font-size="10" fill="#8B3DBE">복합 질문·어휘 격차</text>
<rect x="245" y="130" width="190" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="340" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">중복 제거 · MMR</text><text x="340" y="167" text-anchor="middle" font-size="10" fill="#22303C">다양성</text>
<rect x="470" y="130" width="190" height="50" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="565" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">NLI · 인용 없는 문장 제거</text><text x="565" y="167" text-anchor="middle" font-size="10" fill="#D6455D">충실성 검증</text>
<path d="M90,90 V128" stroke="#9AAAB8"/><path d="M340,90 V128" stroke="#9AAAB8"/><path d="M555,90 V128" stroke="#9AAAB8"/>
<text x="340" y="210" text-anchor="middle" font-size="10.5" fill="#22303C">기본형(임베딩→검색→삽입→생성)에 실무가 얹는 층</text>
<text x="340" y="226" text-anchor="middle" font-size="10.5" fill="#5E6B78">중요한 근거는 프롬프트 앞뒤에 — 중간 소실을 피한다</text>
</svg>
<figcaption>실무 RAG 파이프라인. 최소 구성은 질의 임베딩·검색·프롬프트 삽입·생성이지만, 다중 턴이면 질의를 독립 문장으로 재작성해야 하고, 복합 질문은 분해하거나 HyDE 로 가상 답을 만들어 검색한다. 하이브리드 검색과 재정렬이 후보를 고르고, 생성은 문장마다 인용을 강제하며, 근거가 부족하면 모른다고 답하게 한다. 검증 층은 생성문이 근거에 함의되는지 검사해 인용 없는 주장을 걸러낸다.</figcaption>
</figure>



**검증 측**
- 생성문이 근거에 함의되는지 NLI 검사
- 인용 없는 주장 표시 또는 제거

## 3. 실패 모드 분류

RAG 디버깅의 첫 단계는 **어디서 실패했는지 분리**하는 것이다.

| 단계 | 실패 | 진단 | 대응 |
|---|---|---|---|
| 색인 | 문서가 아예 없음/파싱 실패 | 원문 검색 | 파이프라인 점검, 표·PDF 파서 |
| 청킹 | 정답이 경계에서 잘림 | 정답 청크 확인 | 겹침, 구조 인식 청킹 |
| 검색 | 정답 청크가 상위 k 밖 | **재현율@k** 측정 | 하이브리드, 재정렬, 질의 재작성 |
| 재정렬 | 정답이 있는데 아래로 밀림 | 순위 확인 | 크로스 인코더 교체 |
| 생성 | 근거가 있는데 틀리게 답함 | 근거 주고 재실행 | 프롬프트, 모델, 문맥 순서 |
| 충실성 | 근거에 없는 내용 생성 | NLI 검증 | 인용 강제, 온도 하향 |

**재현율@k 를 먼저 재라.** 검색이 못 가져오는 것을 생성이 만들어낼 수는 없으므로, 이것이 시스템 성능의 상한이다. 생성 프롬프트를 몇 시간 만지기 전에 이 숫자부터 확인하는 것이 순서다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="30" y="18" width="620" height="28" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="42" y="36" font-size="11" font-weight="700" fill="#D6455D">1. 색인</text><text x="638" y="36" text-anchor="end" font-size="10.5" fill="#22303C">문서 없음 / 파싱 실패</text><rect x="50" y="50" width="580" height="28" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="62" y="68" font-size="11" font-weight="700" fill="#D6455D">2. 청킹</text><text x="618" y="68" text-anchor="end" font-size="10.5" fill="#22303C">정답이 경계에서 잘림</text><rect x="70" y="82" width="540" height="28" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="82" y="100" font-size="11" font-weight="700" fill="#D6455D">3. 검색</text><text x="598" y="100" text-anchor="end" font-size="10.5" fill="#22303C">정답 청크가 상위 k 밖</text><rect x="90" y="114" width="500" height="28" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="102" y="132" font-size="11" font-weight="700" fill="#B7791F">4. 재정렬</text><text x="578" y="132" text-anchor="end" font-size="10.5" fill="#22303C">있는데 아래로 밀림</text><rect x="110" y="146" width="460" height="28" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="122" y="164" font-size="11" font-weight="700" fill="#B7791F">5. 생성</text><text x="558" y="164" text-anchor="end" font-size="10.5" fill="#22303C">근거가 있는데 틀림</text><rect x="130" y="178" width="420" height="28" rx="6" fill="#F3E9FB" stroke="#8B3DBE"/><text x="142" y="196" font-size="11" font-weight="700" fill="#8B3DBE">6. 충실성</text><text x="538" y="196" text-anchor="end" font-size="10.5" fill="#22303C">근거에 없는 내용</text>
<text x="340" y="222" text-anchor="middle" font-size="11" fill="#D6455D">검색 재현율@k 가 시스템 상한 — 못 가져온 것을 생성이 만들 수는 없다</text>
</svg>
<figcaption>RAG 실패를 단계로 나눈 깔때기. 색인에 문서가 없거나 표가 깨지면 그 아래는 손쓸 수 없고, 청킹이 정답을 자르면 검색이 찾을 조각이 없다. 재현율@k 를 먼저 재는 이유가 여기 있다 — 생성 프롬프트를 몇 시간 만지기 전에, 정답 청크가 상위 k 에 들어오는지를 숫자로 봐야 한다. 근거가 있는데 틀리면 프롬프트·모델·문맥 순서(중간 소실)의 문제이고, 근거에 없는 문장이 나오면 인용 강제와 NLI 검증의 문제다.</figcaption>
</figure>



## 4. 지식 충돌

검색된 문서와 모델의 파라미터 지식이 다를 때 무엇을 따르는가. 연구 결과는 엇갈리지만 대체로:

- 모델은 자신의 사전 지식이 강한 주제일수록 문맥을 무시하는 경향이 있다
- 문맥이 구체적이고 일관될수록 문맥을 따른다
- 문서끼리 모순되면 예측이 불안정해진다

실무 대응:
- 프롬프트에서 **문맥 우선 원칙을 명시**하고, 문맥에 없으면 모른다고 답하도록 지시
- 오래된 문서를 색인에서 제거(문서 신선도 관리)
- 모순되는 문서가 검색되면 **모순 자체를 보고**하게 하는 것이 은폐보다 낫다

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ncf" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="ncfr" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="ncfg" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="20" y="50" width="150" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="95" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">파라미터 지식</text><text x="95" y="87" text-anchor="middle" font-size="10" fill="#22303C">2021: 수도는 A</text>
<rect x="20" y="130" width="150" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="95" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">검색된 문맥</text><text x="95" y="167" text-anchor="middle" font-size="10" fill="#8A4B12">2024: 수도는 B</text>
<rect x="250" y="90" width="160" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="330" y="112" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">생성 모델</text><text x="330" y="127" text-anchor="middle" font-size="10" fill="#3D4A8C">둘 다 보임</text>
<path d="M170,75 L248,104" stroke="#9AAAB8" fill="none" marker-end="url(#ncf)"/>
<path d="M170,155 L248,126" stroke="#B7791F" stroke-width="1.8" fill="none" marker-end="url(#ncf)"/>
<rect x="480" y="40" width="175" height="50" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="567.5" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">사전 지식이 강하면</text><text x="567.5" y="77" text-anchor="middle" font-size="10" fill="#D6455D">문맥을 무시 → A</text>
<rect x="480" y="110" width="175" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="567.5" y="132" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">문맥이 구체·일관되면</text><text x="567.5" y="147" text-anchor="middle" font-size="10" fill="#166B3A">문맥을 따름 → B</text>
<rect x="480" y="170" width="175" height="36" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="567.5" y="185" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">문서끼리 모순</text><text x="567.5" y="200" text-anchor="middle" font-size="10" fill="#8B3DBE">출력이 흔들림</text>
<path d="M410,115 L478,65" stroke="#D6455D" fill="none"/><path d="M410,115 L478,135" stroke="#1F8A4C" fill="none"/><path d="M410,115 L478,188" stroke="#8B3DBE" fill="none"/>
<text x="20" y="210" font-size="10.5" fill="#22303C">대응: 문맥 우선을 명시 · 없으면 모른다 · 모순은 은폐하지 말고 보고</text>
</svg>
<figcaption>지식 충돌. 모델은 사전 지식이 강한 주제일수록 제공된 문맥을 무시하는 경향이 있고, 문맥이 구체적이고 서로 일치할수록 문맥을 따른다. 문서끼리 모순되면 예측이 불안정해진다. 실무에서는 프롬프트에 문맥 우선 원칙을 명시하고, 문맥에 없으면 모른다고 답하게 하며, 오래된 문서는 색인에서 빼고, 모순이 검색되면 모순 자체를 보고하게 하는 편이 은폐보다 낫다.</figcaption>
</figure>



## 5. 무엇을 언제 쓸 것인가

| 상황 | 선택 |
|---|---|
| 자주 바뀌는 사실, 출처 필요 | RAG |
| 형식·어조·응답 스타일 | 파인튜닝 |
| 문서 하나 전체의 종합적 이해 | 긴 문맥 직접 투입 |
| 대량 문서에서 특정 사실 | RAG |
| 절차·워크플로 실행 | 에이전트 + 도구 |

**긴 문맥 vs RAG** 논쟁은 양자택일이 아니다. 긴 문맥 모델이 등장해도 RAG 는 비용(문맥이 길수록 비쌈), 권한 제어, 출처 제시, 갱신 용이성에서 이점이 있다. 실제로는 **RAG 로 좁힌 뒤 긴 문맥에 넣는** 조합이 흔하다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="185" x2="570" y2="185" stroke="#9AAAB8"/><line x1="70" y1="40" x2="70" y2="185" stroke="#9AAAB8"/>
<polyline points="70,52 145,72 245,105 320,124 395,113 495,78 570,55" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<circle cx="70" cy="52" r="5" fill="#1F8A4C"/><circle cx="145" cy="72" r="5" fill="#B7791F"/><circle cx="245" cy="105" r="5" fill="#B7791F"/><circle cx="320" cy="124" r="5" fill="#D6455D"/><circle cx="395" cy="113" r="5" fill="#B7791F"/><circle cx="495" cy="78" r="5" fill="#B7791F"/><circle cx="570" cy="55" r="5" fill="#1F8A4C"/>
<text x="70" y="42" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">앞</text>
<text x="570" y="45" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">뒤</text>
<text x="320" y="144" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">중간 소실</text>
<text x="64" y="189" text-anchor="end" font-size="10" fill="#5E6B78">0</text><text x="64" y="117" text-anchor="end" font-size="10" fill="#5E6B78">0.5</text><text x="64" y="44" text-anchor="end" font-size="10" fill="#5E6B78">1</text>
<text x="320" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">근거가 놓인 위치 → · 세로: 그 근거를 쓰는 정확도 (개념도)</text>
<text x="320" y="218" text-anchor="middle" font-size="10.5" fill="#22303C">중요한 청크는 프롬프트 앞뒤에 두고, 중간을 채우지 말 것</text>
</svg>
<figcaption>긴 문맥의 중간 소실. 같은 근거라도 프롬프트 앞이나 끝에 있으면 쓰이고, 한가운데에 묻히면 무시되는 경향이 있다. RAG 에서 재정렬 점수가 높은 청크를 앞뒤에 배치하고 중복·저관련 문서를 중간에 쌓지 않는 이유가 이것이다. 긴 문맥 모델이 나와도 비용·권한·출처·갱신 때문에 RAG 는 남고, 실제로는 RAG 로 좁힌 뒤 긴 문맥에 넣는 조합이 흔하다.</figcaption>
</figure>



## 6. 운영

- **평가 자동화**: 검색 재현율, 답변 정확도, 충실성, 인용 정확도를 각각 추적. 하나의 총점으로 뭉치면 어디가 나빠졌는지 알 수 없다.
- **골든셋**: 실제 질의 기반 평가셋을 만들고 변경 시마다 회귀 검사
- **로깅**: 질의, 검색 결과와 점수, 최종 프롬프트, 응답을 모두 남긴다. 이것이 없으면 사후 분석이 불가능하다.
- **피드백 수집**: 사용자 평가를 검색 학습 데이터로 환류
- **문서 갱신**: 증분 색인, 삭제 처리(ANN 색인에서 삭제는 까다롭다), 임베딩 모델 교체 시 재색인 계획
- **보안**: 문서 권한을 검색 단계에서 필터링해야 한다. 생성 후 필터링은 이미 유출이다. 검색된 문서에 포함된 **프롬프트 주입**도 실질적 위협이다.

## 정리

- RAG 는 갱신·출처·긴 꼬리·권한 제어라는 파라미터 지식의 네 한계를 다룬다.
- 실무 시스템에는 **질의 재작성·하이브리드 검색·재정렬·인용 강제·충실성 검증**이 더해진다.
- 디버깅은 **단계별 분리**로 한다. 그중 **재현율@k** 가 성능의 상한이므로 먼저 측정하라.
- **지식 충돌** 시 문맥 우선 원칙을 명시하고, 모순은 은폐하지 말고 보고하게 하라.
- 긴 문맥과 RAG 는 배타적이지 않다 — 비용·권한·출처 때문에 RAG 는 남는다.
- 검색·정확도·충실성·인용을 **따로 추적**하고, 전체 로그 없이는 사후 분석이 불가능하다.
- 권한 필터링은 반드시 **검색 단계**에서, 검색된 문서의 프롬프트 주입도 위협으로 다뤄야 한다.
- 실패는 색인→청킹→검색→재정렬→생성→충실성 순으로 위를 못 고치면 아래가 무의미하다.
- 같은 근거라도 프롬프트 **중간**에 있으면 무시되는 경향이 있다. 중요한 청크는 앞뒤에 두어라.
