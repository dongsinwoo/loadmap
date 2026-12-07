---
id: nlp-information-extraction
title: "정보 추출과 구조화 출력 — 텍스트를 데이터로"
level: core
minutes: 34
tags: ["NER", "관계추출", "스키마", "함수호출", "문서AI"]
prereq: [nlp-structured-prediction, nlp-prompting-reasoning]
summary: "실무 NLP의 다수는 생성이 아니라 비정형 텍스트에서 정형 레코드를 만드는 일이다"
---

## 1. 과제의 지형

| 과제 | 출력 |
|---|---|
| 개체명 인식(NER) | 텍스트 스팬 + 유형 |
| 관계 추출(RE) | 개체 쌍 + 관계 유형 |
| 사건 추출 | 트리거 + 논항 역할 |
| 개체 연결(EL) | 스팬 → 지식베이스 id |
| 속성 추출 | 스키마 필드 채우기 |
| 문서 AI | 레이아웃·표를 포함한 구조 추출 |

이들의 공통점은 **출력이 스키마를 갖는다**는 것이며, 그래서 평가와 검증이 명확하다는 장점이 있다. 생성 과제와 달리 정답이 비교적 잘 정의된다.

## 2. 어려운 지점

- **경계 모호성**: "서울대학교 병원 응급실"을 어디까지 하나의 개체로 볼 것인가. 대부분의 오류가 유형이 아니라 **경계**에서 난다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">"서울대학교병원응급실에서" — 어디까지가 하나의 개체인가</text>
<rect x="20" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="42" y="59" text-anchor="middle" font-size="13" fill="#22303C">서</text><rect x="68" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="90" y="59" text-anchor="middle" font-size="13" fill="#22303C">울</text><rect x="116" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="138" y="59" text-anchor="middle" font-size="13" fill="#22303C">대</text><rect x="164" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="186" y="59" text-anchor="middle" font-size="13" fill="#22303C">학</text><rect x="212" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="234" y="59" text-anchor="middle" font-size="13" fill="#22303C">교</text><rect x="260" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="282" y="59" text-anchor="middle" font-size="13" fill="#22303C">병</text><rect x="308" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="330" y="59" text-anchor="middle" font-size="13" fill="#22303C">원</text><rect x="356" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="378" y="59" text-anchor="middle" font-size="13" fill="#22303C">응</text><rect x="404" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="426" y="59" text-anchor="middle" font-size="13" fill="#22303C">급</text><rect x="452" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="474" y="59" text-anchor="middle" font-size="13" fill="#22303C">실</text><rect x="500" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="522" y="59" text-anchor="middle" font-size="13" fill="#22303C">에</text><rect x="548" y="40" width="44" height="28" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="570" y="59" text-anchor="middle" font-size="13" fill="#22303C">서</text>
<rect x="20" y="88" width="188" height="22" rx="4" fill="#3D4A8C" opacity="0.2" stroke="#3D4A8C"/><text x="114" y="103" text-anchor="middle" font-size="10.5" fill="#3D4A8C">서울대학교</text><rect x="20" y="118" width="284" height="22" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="162" y="133" text-anchor="middle" font-size="10.5" fill="#1F8A4C">서울대학교병원</text><rect x="20" y="148" width="428" height="22" rx="4" fill="#B7791F" opacity="0.2" stroke="#B7791F"/><text x="234" y="163" text-anchor="middle" font-size="10.5" fill="#B7791F">서울대학교병원응급실</text><rect x="212" y="178" width="92" height="22" rx="4" fill="#8B3DBE" opacity="0.2" stroke="#8B3DBE"/><text x="258" y="193" text-anchor="middle" font-size="10.5" fill="#8B3DBE">병원만?</text>
<text x="340" y="218" text-anchor="middle" font-size="10.5" fill="#22303C">대부분의 오류는 유형이 아니라 경계에서 난다. 가이드라인이 모호하면 모델이 맞출 수 없다</text>
</svg>
<figcaption>개체 경계의 모호성. "서울대학교병원응급실"은 학교·병원·부서 중 어디까지를 한 스팬으로 볼지 가이드라인이 정해야 한다. 모델 오류의 상당수는 유형이 아니라 이 경계에서 나고, 라벨 정의가 흔들리면 상한이 거기서 멈춘다. 그래서 토큰 정확도보다 경계와 유형이 모두 맞는 개체 단위 엄격 F1 을 쓰고, 부분 일치를 따로 보고하면 경계 문제와 유형 문제를 분리할 수 있다.</figcaption>
</figure>


- **중첩·불연속 개체**: "폐 및 간 전이"에서 두 개체가 텍스트를 공유하거나 떨어져 있다. BIO 태깅으로 표현되지 않으므로 스팬 기반 정식화가 필요하다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">"폐 및 간 전이" — 두 개체가 텍스트를 공유하거나 떨어져 있다</text>
<rect x="40" y="44" width="80" height="32" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="80" y="65" text-anchor="middle" font-size="14" fill="#22303C">폐</text><rect x="130" y="44" width="80" height="32" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="170" y="65" text-anchor="middle" font-size="14" fill="#22303C">및</text><rect x="220" y="44" width="80" height="32" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="260" y="65" text-anchor="middle" font-size="14" fill="#22303C">간</text><rect x="310" y="44" width="80" height="32" rx="5" fill="#F4F7F9" stroke="#9AAAB8"/><text x="350" y="65" text-anchor="middle" font-size="14" fill="#22303C">전이</text>
<rect x="40" y="88" width="80" height="10" rx="2" fill="#3D4A8C"/><rect x="310" y="88" width="80" height="10" rx="2" fill="#3D4A8C"/>
<text x="80" y="114" text-anchor="middle" font-size="10.5" fill="#3D4A8C">폐 전이</text>
<rect x="220" y="128" width="80" height="10" rx="2" fill="#1F8A4C"/><rect x="310" y="128" width="80" height="10" rx="2" fill="#1F8A4C"/>
<text x="260" y="154" text-anchor="middle" font-size="10.5" fill="#166B3A">간 전이</text>
<g font-size="10.5"><text x="430" y="56" font-weight="700" fill="#D6455D">BIO 태깅</text><text x="430" y="74" fill="#22303C">토큰마다 태그 하나</text><text x="430" y="90" fill="#22303C">→ 겹침·불연속을 못 씀</text>
<text x="430" y="122" font-weight="700" fill="#166B3A">스팬 기반</text><text x="430" y="140" fill="#22303C">(시작, 끝, 유형) 목록</text><text x="430" y="156" fill="#22303C">겹침·공백 점프 허용</text>
<text x="430" y="188" fill="#5E6B78">관계·사건은 여러 문장에</text><text x="430" y="204" fill="#5E6B78">근거가 흩어지기도 한다</text></g>
</svg>
<figcaption>중첩·불연속 개체. "폐 및 간 전이"는 "폐 전이"와 "간 전이"가 "전이"를 공유하므로, 토큰마다 태그 하나만 다는 BIO 로는 표현이 안 된다. 시작·끝·유형 목록으로 스팬을 예측하면 겹침과 떨어진 조각을 허용한다. 문서 수준 관계는 근거가 여러 문장에 흩어지고, 참조("그 회사는")를 풀어야 레코드가 완성된다. 스키마가 이런 구조를 요구하면 토큰 분류가 아니라 스팬·그래프 정식화가 맞다.</figcaption>
</figure>


- **참조 해소**: "그 회사는"이 무엇을 가리키는지 풀어야 레코드가 완성된다.
- **문서 수준 관계**: 관계의 근거가 여러 문장에 흩어져 있다.
- **긴 꼬리 유형**: 자주 나오는 유형은 쉽고, 드문 유형은 데이터가 거의 없다.
- **라벨 정의의 불일치**: 상당수 오류가 모델이 아니라 가이드라인의 모호성에서 나온다.

## 3. 접근 선택

| 방법 | 적합 상황 |
|---|---|
| 규칙·정규식 | 형식이 고정된 필드(전화번호, 사번, 날짜) |
| **인코더 + 분류/CRF** | 라벨 데이터 있음, 대량·저지연, 고정 스키마 |
| 스팬 기반 모델 | 중첩·불연속 개체 |
| **LLM + 제약 디코딩** | 스키마가 자주 바뀜, 라벨 부족, 복잡한 정의 |
| 하이브리드 | LLM 으로 초기 라벨 생성 → 소형 모델 증류 |

**하이브리드가 실무의 최적점인 경우가 많다.** LLM 으로 수천 건을 라벨링하고 사람이 검수한 뒤 작은 인코더를 학습시키면, LLM 급 품질에 수백 배 싼 추론 비용을 얻는다. 대량 처리 시스템에서는 이 경로가 거의 항상 합리적이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nid" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="70" width="130" height="50" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="85" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">LLM 라벨링</text><text x="85" y="107" text-anchor="middle" font-size="10" fill="#8B3DBE">수천 건</text>
<path d="M150,95 H188" stroke="#5E6B78" marker-end="url(#nid)"/>
<rect x="190" y="70" width="130" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="255" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">사람 검수</text><text x="255" y="107" text-anchor="middle" font-size="10" fill="#8A4B12">가이드라인 고정</text>
<path d="M320,95 H358" stroke="#5E6B78" marker-end="url(#nid)"/>
<rect x="360" y="70" width="130" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="425" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">소형 인코더</text><text x="425" y="107" text-anchor="middle" font-size="10" fill="#3D4A8C">CRF / 스팬</text>
<path d="M490,95 H528" stroke="#5E6B78" marker-end="url(#nid)"/>
<rect x="530" y="58" width="140" height="74" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="600" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">대량 추론</text><text x="600" y="107" text-anchor="middle" font-size="10" fill="#166B3A">LLM 급 품질 · 비용 1/100</text>
<text x="20" y="160" font-size="10.5" fill="#22303C">형식이 고정된 필드(전화·사번·날짜)는 정규식이 100% 이고 즉시 검증된다</text>
<text x="20" y="180" font-size="10.5" fill="#22303C">스키마가 자주 바뀌고 라벨이 부족할 때만 LLM 직접 추출이 맞다</text>
<text x="20" y="200" font-size="10.5" fill="#8A4B12">문서 AI: 파싱·OCR·표 품질이 모델보다 먼저 상한을 정한다</text>
</svg>
<figcaption>대량 정보 추출의 실무 경로. LLM 으로 수천 건을 라벨링하고 사람이 검수한 뒤 작은 인코더를 학습시키면, LLM 급 품질에 추론 비용은 수백 배 싸진다. 전화번호·사번·날짜처럼 형식이 고정된 필드는 정규식이 정확하고 즉시 검증 가능하므로 모델이 필요 없다. 스키마가 자주 바뀌거나 라벨이 거의 없을 때 LLM + 제약 디코딩이 맞고, PDF·표·양식에서는 파서와 OCR 이 전체 성능의 상한을 먼저 정한다.</figcaption>
</figure>



규칙을 과소평가하지 않는 것도 중요하다. 형식이 고정된 필드는 정규식이 100% 정확하고 즉시 검증 가능하다. **모델이 필요한 곳에만 모델을 쓰는 것**이 좋은 설계다.

## 4. LLM 으로 구조화 출력 얻기

**스키마 설계 원칙**

- 필드마다 설명과 예시, 그리고 **없을 때의 값**(null 정책)을 명시
- 열거형은 후보를 나열하고 "해당 없음" 옵션을 반드시 포함 — 없으면 억지로 하나를 고른다
- **근거 스팬 필드**를 함께 요구하면 검증 가능성과 정확도가 함께 오른다("원문에서 이 값의 근거가 되는 구절을 그대로 인용

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nie" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="nier" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="nieg" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="20" y="40" width="200" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">원문</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#22303C">계약 금액은 1.2억 원이다</text>
<rect x="20" y="140" width="200" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">스키마 출력</text><text x="120" y="177" text-anchor="middle" font-size="10" fill="#3D4A8C">amount, evidence</text>
<path d="M220,75 H268" stroke="#5E6B78" marker-end="url(#nie)"/>
<rect x="270" y="20" width="180" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="360" y="42" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">통과</text><text x="360" y="57" text-anchor="middle" font-size="10" fill="#166B3A">evidence ⊂ 원문</text>
<rect x="270" y="85" width="180" height="50" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="360" y="107" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">환각 차단</text><text x="360" y="122" text-anchor="middle" font-size="10" fill="#D6455D">"3.5억" 은 원문에 없음</text>
<path d="M220,75 L268,45" stroke="#1F8A4C" fill="none" marker-end="url(#nieg)"/>
<path d="M220,75 L268,110" stroke="#D6455D" fill="none" marker-end="url(#nier)"/>
<g font-size="10.5" fill="#22303C"><text x="470" y="40">검증 계층</text><text x="470" y="62">1. 스키마·제약 디코딩</text><text x="470" y="80">2. 근거 스팬 ⊂ 원문</text><text x="470" y="98">3. 날짜·단위·참조 무결성</text><text x="470" y="116">4. 낮은 신뢰 → 사람 큐</text>
<text x="470" y="150" fill="#166B3A">부분 문자열 검사만으로</text><text x="470" y="166" fill="#166B3A">외재적 환각의 상당수를 싼값에</text>
<text x="470" y="192" fill="#8A4B12">열거형에는 "해당 없음"</text><text x="470" y="208" fill="#8A4B12">없으면 억지로 하나를 고른다</text></g>
</svg>
<figcaption>근거 스팬 필드의 값. 스키마에 "이 값의 근거가 되는 원문 구절"을 함께 요구하면, 그 구절이 실제로 원문에 있는지 부분 문자열로 검사하는 것만으로 지어낸 숫자의 상당수를 잡을 수 있다. 그 위에 제약 디코딩·도메인 규칙·사람 검토 큐가 층을 이룬다. 열거형에 "해당 없음"이 없으면 모델은 후보 중 하나를 억지로 고르므로, 없을 때의 값(null 정책)을 필드마다 명시해야 한다.</figcaption>
</figure>

")
- 중첩 깊이를 줄이고 평탄한 구조를 선호 — 깊은 중첩에서 오류가 는다

**검증 계층**

1. 스키마 검증(제약 디코딩 또는 파싱 후 검사)
2. **값 검증**: 근거 스팬이 실제 원문에 존재하는가(부분 문자열 검사만으로도 환각의 상당수를 잡는다)
3. 도메인 규칙(날짜 범위, 단위, 참조 무결성)
4. 신뢰도 낮은 건은 사람 검토 큐로

## 5. 문서 AI

실무 입력은 순수 텍스트가 아니라 PDF, 스캔 이미지, 표, 양식이다.

- **레이아웃이 의미를 담는다**: 표의 행·열 관계, 양식의 라벨-값 인접성. 텍스트만 뽑아 순서대로 이으면 이 정보가 파괴된다.
- **OCR 오류가 하류로 전파**된다. 도메인 사전 기반 후보정이 실효가 있다.
- **표 추출**이 특히 어렵다. 병합 셀, 다단 헤더, 페이지 분할 표.
- **다중모달 접근**: LayoutLM 계열은 텍스트 + 좌표 + 이미지를 함께 입력한다. 최근에는 VLM 에 페이지 이미지를 직접 넣는 방식도 실용화되었으나, 해상도와 토큰 비용이 제약이다.

**파싱 품질이 전체 성능의 상한**이라는 점을 기억할 필요가 있다. 모델 개선보다 파서 교체가 큰 차이를 내는 경우가 흔하다.

## 6. 평가

- **개체 단위 엄격 F1**: 경계와 유형이 모두 맞아야 정답. 토큰 단위 정확도는 낙관적이다.
- **부분 일치**를 따로 보고하면 경계 문제와 유형 문제를 분리할 수 있다.
- 관계 추출은 개체 오류가 전파되므로 **골드 개체 기준**과 **종단간** 성능을 함께 본다.
- 필드별 정확도를 따로 보라. 총점은 중요한 필드의 실패를 가린다.
- **비용·지연시간**을 지표에 포함하라. 문서 100만 건 처리에서 건당 비용은 설계를 바꾸는 변수다.

## 정리

- 정보 추출은 출력이 스키마를 가져 **평가와 검증이 명확**하다는 이점이 있다.
- 대부분의 오류는 유형이 아니라 **경계**와 **라벨 정의의 모호성**에서 발생한다.
- **LLM 라벨링 → 소형 모델 증류**가 대량 처리에서 거의 항상 합리적인 경로다.
- 스키마에 **근거 스팬 필드**를 넣고 원문 부분 문자열 검사를 하면 환각을 값싸게 잡는다.
- 열거형에는 반드시 **"해당 없음"** 을 넣어라 — 없으면 억지 선택이 나온다.
- 문서 AI 에서는 **파싱 품질이 전체 성능의 상한**이며, 레이아웃은 그 자체로 정보다.
- 평가는 개체 단위 엄격 F1 + 필드별 분해 + **비용**까지 포함해야 한다.
- "서울대학교병원응급실"은 가이드라인이 경계를 정하기 전에는 모델이 맞출 수 없다.
- 근거 스팬이 원문 부분 문자열인지 검사하는 것만으로 지어낸 숫자의 상당수를 싼값에 잡는다.
