---
id: ep-sw
title: "요구공학 · 개발 방법론"
level: core
minutes: 24
tags: ["요구공학", "SDLC", "폭포수", "프로토타입", "나선형", "CASE", "COMET"]
prereq: [ep-strategy]
summary: "프로토타입 모델과 CASE 는 단답으로 반복 출제된다"
---

## 1. 요구공학

**정의**: 시스템 요구사항 문서를 **생성하고 검증하고 관리**하기 위하여 수행되는 구조화된 활동의 집합.

- **개발 단계**: 요구사항 추출·분석·정의·검증 (누락 없는 수집, 명확한 도출)
- **관리 단계**: 요구사항 변경 관리 (어떻게 설계되고 어느 프로그램에 구현되었는지 추적)

**요구공학 프로세스 5단계**

```
① 요구사항 추출 — 문제를 이해하고 요구사항을 끌어낸다
② 요구사항 분석 — 추출된 요구를 구조화하고 대안을 결정
③ 요구사항 정의 — 시스템이 무엇을 해야 하는지 기술, 요구사항 명세서(SRS) 작성
④ 요구사항 검증 — 서로 다른 부분과의 일치 여부 확인
⑤ 요구사항 관리 — 최종 결정 및 베이스라인 관리, 추적·형상 관리
```

**요구사항의 유형**

| 유형 | 내용 |
|---|---|
| **기능 요구사항** | 목표 시스템이 가져야 하는 **기능과 속성** |
| **비기능 요구사항** | 시스템 전체의 **품질·특성** — 성능, 보안, 인터페이스, 안정성 |

**요구사항 분석 단계 절차**: ① 요구사항 분류 → ② **개념 모델링 생성 및 분석**(DFD, UML) → ③ 요구사항 할당(아키텍처 구성요소 식별) → ④ 요구사항 협상 → ⑤ **정형 분석**(수학적 기호로 표현).

## 2. CASE — 단답 출제

**CASE (Computer Aided Software Engineering)**: 소프트웨어 개발 과정에서 사용되는 **요구 분석, 설계, 구현, 검사, 디버깅 과정 전체 또는 일부를 컴퓨터와 전용 소프트웨어 도구를 사용하여 자동화**하는 것.

**장점**: 개발 기간 단축, 개발 비용 절감, 자동화 검사를 통한 **소프트웨어 품질 향상**, 문서·다이어그램 자동 생성, 재사용성 증대.

**분류**: 상위(Upper) CASE — 계획·분석·설계 / 하위(Lower) CASE — 구현·테스트 / 통합(Integrated) CASE — 전 단계.

## 3. SDLC 와 개발 프로세스 모델

**SDLC (Software Development Life-Cycle)**: 소프트웨어 개발의 **타당성 조사부터 개발·유지보수·폐기까지 전 과정을 하나의 주기**로 보고 효과적으로 수행하기 위한 모델 방법론.

| 모델 | 정의 (답안 문장) | 특징 |
|---|---|---|
| **폭포수(Waterfall)** | 분석·설계·개발·구현·시험·유지보수를 **순차적으로 접근**하는 프로세스 모델 | **표준화된 양식과 문서 중심**, 프로젝트 관리 강조. 되돌아가기 어렵고 위험이 뒤늦게 드러남 |
| **프로토타입(Prototype)** | **짧은 시간 내에 시제품을 개발**하여 사용자의 기본적인 요구사항을 미리 확인하고 **기술적 문제의 해결 가능성**을 미리 확인하도록 한 모델 | 폭포수의 단점 보완, 요구 불명확할 때 유리 |
| **나선형(Spiral)** | 주요 기능을 **사전 위험 분석**을 통해 반복 수행하여 점진적으로 구현. 순차 모델과 프로토타이핑의 반복적 특성을 **체계적으로 결합** | **위험 분석**이 핵심, 대규모·고위험 프로젝트 |
| 반복적(Iterative)/애자일 | 짧은 주기로 인도·피드백 | 변화 대응 |
| V 모델 | 폭포수 각 단계에 대응하는 테스트 단계를 짝지음 | 검증·확인 강조 |

> **2015·2023 반복 출제**: "사용자의 기본적인 요구사항에 따른 모형 시스템을 신속히 개발하여 제공한 후 의견을 바탕으로 개선하는 모델(폭포수의 단점 보완)" → **프로토타입 모델**

**나선형 모델의 4단계 반복**: 계획 → **위험 분석** → 개발·검증 → 고객 평가.

<figure><svg viewBox="0 0 560 240" class="fig" role="img" aria-label="V 모델" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="20" width="120" height="34" rx="7"/><text class="bt " x="70" y="42" text-anchor="middle">요구 분석</text><rect class="bx " x="60" y="80" width="120" height="34" rx="7"/><text class="bt " x="120" y="102" text-anchor="middle">시스템 설계</text><rect class="bx " x="110" y="140" width="120" height="34" rx="7"/><text class="bt " x="170" y="162" text-anchor="middle">상세 설계</text><rect class="bx hi" x="220" y="196" width="120" height="34" rx="7"/><text class="bt " x="280" y="218" text-anchor="middle">코딩</text><rect class="bx " x="430" y="20" width="120" height="34" rx="7"/><text class="bt " x="490" y="42" text-anchor="middle">인수 테스트</text><rect class="bx " x="380" y="80" width="120" height="34" rx="7"/><text class="bt " x="440" y="102" text-anchor="middle">시스템 테스트</text><rect class="bx " x="330" y="140" width="120" height="34" rx="7"/><text class="bt " x="390" y="162" text-anchor="middle">통합·단위 테스트</text><line class="ar " x1="70" y1="54" x2="100" y2="78" marker-end="url(#ah)"/><line class="ar " x1="120" y1="114" x2="150" y2="138" marker-end="url(#ah)"/><line class="ar " x1="170" y1="174" x2="230" y2="194" marker-end="url(#ah)"/><line class="ar " x1="330" y1="194" x2="380" y2="176" marker-end="url(#ah)"/><line class="ar " x1="410" y1="140" x2="430" y2="116" marker-end="url(#ah)"/><line class="ar " x1="460" y1="80" x2="480" y2="56" marker-end="url(#ah)"/><path class="ar nf dash" d="M130 37H428" marker-end="url(#ah)"/><path class="ar nf dash" d="M180 97H378" marker-end="url(#ah)"/><text x="280" y="30" text-anchor="middle" class="sm">각 단계를 짝지어 검증</text></svg><figcaption>V 모델(2016): 왼쪽 개발 단계마다 오른쪽에 짝이 되는 테스트 단계가 있다. 요구 분석 ↔ 인수 테스트, 시스템 설계 ↔ 시스템 테스트, 상세 설계 ↔ 통합 테스트, 코딩 ↔ 단위 테스트.</figcaption></figure>

## 4. 실시간 시스템 설계 방법론 — DARTS 계열

| 방법론 | 정의 |
|---|---|
| **DARTS** | Design Approach for Real-Time Systems. 기존 방법이 **다중 태스크 간 연계 표현이 어렵다는 한계**를 극복하기 위한 모델로, 다중 태스크를 사용하는 **실시간 시스템 설계**를 위해 만들어짐 |
| **ADARTS** | **Ada 언어** 중심으로 설계 가능하도록 한 것 |
| **CODARTS** | Concurrent DARTS. **객체지향 + 모듈화**가 가능하도록 발전시킨 것 |
| **COMET** | Concurrent Object Modeling and architectural design method. **반복적인 유스케이스 기반 및 객체지향 방법론**으로 **UML 기반** 소프트웨어 모델링 및 아키텍처 설계 방법론 |

> **2016 기출**: "하드웨어·소프트웨어 동시 진행 시 피드백이 불가능하여 많은 위험 요소를 내포하는데, 이러한 위험 요소를 회피하기 위해 고안된 모델은?" → **COMET**
> **2021 기출**: "DARTS, ADARTS 를 임베디드에 맞춰 발전시킨 것은?" → **CODARTS**

## 5. 객체지향 개념 (C++/Java 문항 대비)

| 개념 | 설명 |
|---|---|
| 캡슐화 | 데이터와 메서드를 하나로 묶고 내부를 은닉 |
| 상속 | 상위 클래스의 속성·메서드를 물려받음 |
| **오버라이딩** | **상속받아 함수를 재정의**해서 쓰는 것 (2017 기출 단답) |
| 오버로딩 | 같은 이름, 다른 매개변수의 함수를 여러 개 정의 |
| 다형성 | 같은 호출이 객체에 따라 다르게 동작 |
| 추상화 | 공통 속성을 뽑아 일반화 |

**상속·오버라이딩 출력 문제 (2016 기출)**

```java
Parent p = new Child();   // 참조 타입 Parent, 실제 객체 Child
System.out.println(p.x);  // 필드는 참조 타입 기준 → 100
p.method();               // 메서드는 실제 객체 기준 → "Child Method"
```

> **필드(변수)는 참조 타입을 따르고, 메서드는 실제 객체를 따른다.** 이 규칙 하나로 출력 문제를 전부 풀 수 있다.

## 6. 형상 관리와 품질

**형상 관리(SCM)**: 소프트웨어 변경 사항을 관리하는 활동 — 형상 식별 → 버전 제어 → **변경 제어** → 형상 감사 → 형상 기록. 도구는 Git, SVN.

**소프트웨어 품질 표준**

| 표준 | 내용 |
|---|---|
| ISO/IEC 9126 (25010) | 품질 특성 — 기능성·신뢰성·사용성·효율성·유지보수성·이식성 |
| **CMMI** | 조직의 프로세스 성숙도 5단계 (초기 → 관리 → 정의 → 정량적 관리 → 최적화) |
| SPICE (ISO 15504) | 프로세스 능력 평가 |
| **MISRA-C** | 자동차·안전 필수 시스템용 **C 코딩 표준** |
| ISO 26262 | 자동차 기능 안전(ASIL A~D) |
| IEC 61508 | 전기·전자 시스템 기능 안전(SIL 1~4) |

## 7. 일정 관리 — 간트 차트와 PERT/CPM (2025 기출)

<figure><svg viewBox="0 0 568 230" class="fig" role="img" aria-label="간트 차트" style="max-width:568px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="110" y="26" text-anchor="end" class="sm">주차</text><text x="147" y="26" text-anchor="middle" class="sm">1주</text><line class="w" x1="120" y1="34" x2="120" y2="176" style="opacity:.2"/><text x="201" y="26" text-anchor="middle" class="sm">2주</text><line class="w" x1="174" y1="34" x2="174" y2="176" style="opacity:.2"/><text x="255" y="26" text-anchor="middle" class="sm">3주</text><line class="w" x1="228" y1="34" x2="228" y2="176" style="opacity:.2"/><text x="309" y="26" text-anchor="middle" class="sm">4주</text><line class="w" x1="282" y1="34" x2="282" y2="176" style="opacity:.2"/><text x="363" y="26" text-anchor="middle" class="sm">5주</text><line class="w" x1="336" y1="34" x2="336" y2="176" style="opacity:.2"/><text x="417" y="26" text-anchor="middle" class="sm">6주</text><line class="w" x1="390" y1="34" x2="390" y2="176" style="opacity:.2"/><text x="471" y="26" text-anchor="middle" class="sm">7주</text><line class="w" x1="444" y1="34" x2="444" y2="176" style="opacity:.2"/><text x="525" y="26" text-anchor="middle" class="sm">8주</text><line class="w" x1="498" y1="34" x2="498" y2="176" style="opacity:.2"/><text x="110" y="61" text-anchor="end" class="b">요구 분석</text><rect class="bx ok" x="122" y="44" width="104" height="24" rx="5"/><text x="174" y="61" text-anchor="middle" class="sm">완료</text><text x="110" y="95" text-anchor="end" class="b">하드웨어 설계</text><rect class="bx ok" x="176" y="78" width="158" height="24" rx="5"/><text x="255" y="95" text-anchor="middle" class="sm">완료</text><text x="110" y="129" text-anchor="end" class="b">펌웨어 구현</text><rect class="bx hi" x="284" y="112" width="212" height="24" rx="5"/><text x="390" y="129" text-anchor="middle" class="sm">진행 60%</text><text x="110" y="163" text-anchor="end" class="b">시험 · 검증</text><rect class="bx " x="446" y="146" width="104" height="24" rx="5"/><text x="498" y="163" text-anchor="middle" class="sm">예정</text><line class="w hl dash" x1="368.4" y1="36" x2="368.4" y2="182"/><text x="368.4" y="196" text-anchor="middle" class="sm hlt b">오늘</text><text x="336" y="218" text-anchor="middle" class="sm">가로축 = 시간, 막대 = 작업 기간 · 진행 상황</text></svg><figcaption>간트 차트: 작업별 기간과 진행 상황을 시간축 위의 막대로 보여 준다.</figcaption></figure>

| 도구 | 표현 | 강점 |
|---|---|---|
| **간트 차트** | 시간축 + 작업별 막대 | 일정과 진행률을 한눈에 (2025: "작업별 기간과 진행 상황을 막대로") |
| **PERT** | 작업 = 노드/화살표 네트워크, 낙관·보통·비관 3점 추정 | 불확실한 기간 추정 |
| **CPM** | 네트워크 + 가장 긴 경로 | **임계 경로**(늦어지면 전체가 늦어지는 작업들) 파악 |

> 간트 차트는 작업 사이의 선후 관계를 잘 못 보여 준다. 선후 관계·임계 경로를 묻으면 PERT/CPM 이 답이다.

## 정리

- 요구공학 5단계: **추출 → 분석 → 정의(SRS) → 검증 → 관리**.
- **CASE = 개발 전 과정의 자동화 도구**, 장점은 기간·비용·품질.
- **폭포수(순차·문서 중심) / 프로토타입(시제품으로 요구 확인) / 나선형(위험 분석 반복)**.
- **DARTS(실시간 다중 태스크) → ADARTS(Ada) → CODARTS(객체지향+모듈화)**, **COMET(UML 기반 유스케이스 객체지향)**.
- **오버라이딩 = 상속 후 재정의**, 필드는 참조 타입·메서드는 실제 객체.
- 코딩 표준 **MISRA-C**, 성숙도 **CMMI**.
