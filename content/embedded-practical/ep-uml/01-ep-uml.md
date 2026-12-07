---
id: ep-uml
title: "UML · 설계 문서"
level: core
minutes: 24
tags: ["UML", "유스케이스", "시퀀스", "럼바우", "ERD"]
prereq: [ep-sw]
summary: "유스케이스 다이어그램은 4개년 출제 — 정의 문장을 통째로 외운다"
---

## 1. UML 개요

**정의**: **객체 지향 분석/설계용 모델링 언어**로, 객체 지향 방법론별로 제안된 모델링 언어를 **통합하고 표준화**한 언어.

**구성 요소 3가지**

| 요소 | 설명 |
|---|---|
| **사물(Things)** | 추상적인 개념으로 주제를 나타내는 요소 |
| **관계(Relationships)** | 사물의 의미를 확장하고 명확히 하는 요소 |
| **다이어그램(Diagrams)** | 사물과 관계를 모아 그림으로 표현한 형태 |

## 2. 다이어그램 종류

<figure><svg viewBox="0 0 560 250" class="fig" role="img" aria-label="UML 분류" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="180" y="10" width="200" height="34" rx="7"/><text class="bt " x="280" y="32" text-anchor="middle">UML 다이어그램</text><rect class="bx " x="20" y="70" width="240" height="34" rx="7"/><text class="bt " x="140" y="92" text-anchor="middle">구조(정적) 다이어그램</text><rect class="bx ok" x="300" y="70" width="240" height="34" rx="7"/><text class="bt " x="420" y="92" text-anchor="middle">행위(동적) 다이어그램</text><line class="ar " x1="260" y1="44" x2="150" y2="68" marker-end="url(#ah)"/><line class="ar " x1="300" y1="44" x2="410" y2="68" marker-end="url(#ah)"/><text x="30" y="130" text-anchor="start" class="sm">클래스 · 객체 · 컴포넌트</text><text x="30" y="150" text-anchor="start" class="sm">배치(Deployment) · 패키지</text><text x="30" y="170" text-anchor="start" class="sm">복합 구조</text><text x="310" y="130" text-anchor="start" class="sm hlt">유스케이스 (사용자 관점 기능)</text><text x="310" y="150" text-anchor="start" class="sm">시퀀스 · 커뮤니케이션</text><text x="310" y="170" text-anchor="start" class="sm hlt">상태 (객체 상태 변화)</text><text x="310" y="190" text-anchor="start" class="sm">활동 · 타이밍 · 상호작용 개요</text><text x="280" y="235" text-anchor="middle" class="sm">유스케이스/상태 다이어그램이 기출에 가장 많이 나옴</text></svg><figcaption>UML 다이어그램 분류. 구조(정적): 클래스·객체·컴포넌트·배치·패키지·복합구조. 행위(동적): 유스케이스·시퀀스·커뮤니케이션·상태·활동·타이밍·상호작용 개요.</figcaption></figure>

**구조(정적) 다이어그램**: 클래스, 객체, 컴포넌트, 배치(Deployment), 패키지, 복합 구조
**행위(동적) 다이어그램**: **유스케이스**, **시퀀스**, **상태 머신**, 활동(Activity), 커뮤니케이션, 타이밍

| 다이어그램 | 정의 (그대로 답안에 쓴다) |
|---|---|
| **유스케이스 다이어그램** | 시스템이 제공하고 있는 **기능 및 그와 관련된 외부 요소를 사용자의 관점에서 표현**하는 다이어그램. 구성 요소는 **액터(Actor), 유스케이스(Use Case), 시스템** |
| **클래스 다이어그램** | 클래스들 간의 관계를 도식화. 상단에 클래스 이름, 중간에 **속성(Attributes)**, 하단에 **오퍼레이션(Operations)** |
| **시퀀스 다이어그램** | **객체 간 상호작용을 메시지 흐름**으로 표현 |
| **상태 머신 다이어그램** | 특정 상태를 지니며 이벤트와 같은 액션에 의해 상태가 변경되는 **객체의 상태와 상태의 변화**를 도식화 |
| 커뮤니케이션 다이어그램 | 객체 간 주요 흐름 등 관계를 표현 |
| 활동 다이어그램 | 처리 흐름(워크플로)을 표현 |

> **2019 기출**: "UML 다이어그램 종류 3가지?" → **클래스, 유스케이스, 상태 머신 다이어그램**
> **2020·2022·2023 기출**: "사용자 관점에서 시스템이 수행하는 기능을 처리 흐름대로 표현한 것" → **유스케이스 다이어그램**

**유스케이스 구성**

- **액터(Actor)**: 시스템과 상호작용하는 사람 또는 사물, 사용자가 시스템에 대해 수행하는 역할 (예: 학생, 교수)
- **유스케이스**: 시스템이 제공해야 하는 서비스 (예: 수강신청을 한다)
- 관계: `<<include>>`(항상 포함), `<<extend>>`(선택적 확장), 일반화

**클래스 다이어그램의 접근 제어 기호**: **`+` Public, `-` Private, `#` Protected** (`~` Package)

**상태 머신 구성**: **Initial State**(초기 상태) → **State**(활동 실행 또는 이벤트 대기 상태) → **Transition**(상태 천이) → **Final State**(마지막 상태).

<figure><svg viewBox="0 0 570 175" class="fig" role="img" aria-label="전자레인지 상태 다이어그램" style="max-width:570px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><circle class="dot" cx="16" cy="95" r="8"/><line class="ar " x1="24" y1="95" x2="38" y2="95" marker-end="url(#ah)"/><rect class="bx " x="40" y="75" width="92" height="40" rx="7"/><text class="bt " x="86" y="100" text-anchor="middle">음식 넣기</text><rect class="bx " x="178" y="75" width="92" height="40" rx="7"/><text class="bt " x="224" y="100" text-anchor="middle">타이머 설정</text><rect class="bx " x="322" y="75" width="96" height="40" rx="7"/><text class="bt " x="370" y="100" text-anchor="middle">음식 꺼내기</text><rect class="bx " x="468" y="75" width="80" height="40" rx="7"/><text class="bt " x="508" y="100" text-anchor="middle">대기</text><rect class="bx hi" x="178" y="8" width="92" height="36" rx="7"/><text class="bt " x="224" y="31" text-anchor="middle">온도 설정</text><line class="ar " x1="132" y1="95" x2="176" y2="95" marker-end="url(#ah)"/><text x="154" y="88" text-anchor="middle" class="sm">문 닫힘</text><line class="ar " x1="270" y1="95" x2="320" y2="95" marker-end="url(#ah)"/><text x="295" y="88" text-anchor="middle" class="sm">문 열림</text><line class="ar " x1="418" y1="95" x2="466" y2="95" marker-end="url(#ah)"/><text x="442" y="88" text-anchor="middle" class="sm">문 닫힘</text><line class="ar " x1="224" y1="75" x2="224" y2="46" marker-end="url(#ah)"/><path class="ar nf " d="M270 26H370V73" marker-end="url(#ah)"/><text x="322" y="20" text-anchor="middle" class="sm">타이머 종료</text><line class="ar " x1="508" y1="115" x2="508" y2="144" marker-end="url(#ah)"/><circle class="g" cx="508" cy="156" r="10"/><path class="w" d="M501 149l14 14M515 149l-14 14"/></svg><figcaption>상태 다이어그램 예(기출 그림 형태): ● 시작, 둥근 사각형 = 상태, 화살표 = 이벤트에 따른 전이, ◉ 종료.</figcaption></figure>

## 3. UML 관계 6가지 — 표로 외운다

<figure><svg viewBox="0 0 640 200" class="fig" role="img" aria-label="UML 관계 표기" style="max-width:640px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="20" y="35" text-anchor="start" class="b">연관</text><polyline class="w " points="150,30 290,30"/><path class="w" d="M290 23L304 30L290 37"/><text x="330" y="35" text-anchor="start" class="sm">서로 관련 (실선 + 화살표)</text><text x="20" y="75" text-anchor="start" class="b">집합 (Aggregation)</text><polyline class="w " points="150,70 290,70"/><polygon class="g" points="290,70 300,64 310,70 300,76"/><text x="330" y="75" text-anchor="start" class="sm">빈 마름모: 전체-부분, 부분이 따로 존재 가능</text><text x="20" y="115" text-anchor="start" class="b">합성 (Composition)</text><polyline class="w " points="150,110 290,110"/><polygon class="dot" points="290,110 300,104 310,110 300,116"/><text x="330" y="115" text-anchor="start" class="sm">채운 마름모: 전체가 없어지면 부분도 없어짐</text><text x="20" y="155" text-anchor="start" class="b">일반화 (상속)</text><polyline class="w " points="150,150 290,150"/><polygon class="g" points="290,142 306,150 290,158"/><text x="330" y="155" text-anchor="start" class="sm">빈 삼각형: is-a 관계</text><text x="20" y="188" text-anchor="start" class="sm hlt">마름모는 "전체" 쪽에 붙는다 (Directory ◇— File)</text></svg><figcaption>관계 표기. 빈 마름모 = 집합(Aggregation, 부분이 독립적으로 존재), 채운 마름모 = 합성(Composition, 전체와 생명주기를 같이함), 빈 삼각형 실선 = 일반화(상속), 빈 삼각형 점선 = 실체화, 점선 화살표 = 의존.</figcaption></figure>

| 관계 | 표기 | 의미 |
|---|---|---|
| **의존(Dependency)** | 점선 화살표 | 필요에 따라 서로 영향을 주는 관계. Use 관계, Client/Server 관계 |
| **일반화(Generalization)** | 속 빈 삼각형 | 하나가 다른 것보다 **일반적/구체적**인지 표현 (상속). 일반=부모, 구체=자식 |
| **실체화(Realization)** | 점선 + 속 빈 삼각형 | 한 객체가 다른 객체에 오퍼레이션을 수행하도록 지정. **인터페이스/추상 클래스 구현** |
| **연관(Association)** | 실선 | 2개 이상의 사물이 서로 관련된 상태 |
| **포함(Composition)** | **속이 채워진 마름모** | **생명주기를 공유**하는 관계, 필수 구성 요소. **전체가 소멸하면 부분도 소멸** |
| **집합(Aggregation)** | **속 빈 마름모** | 하나가 다른 것에 포함된 관계. **전체가 소멸해도 부분은 사용 가능** |

> **2021 기출**: "UML 의 관계 중 **생명주기를 공유**하는 관계, 필수 구성 요소를 표현하는 것으로 부분에서 전체로 **속이 채워진 마름모**를 연결하여 표현하는 것" → **포함 관계(Composition)**
> **2018 기출**: "Class Diagram 의 연관 관계 유형을 쓰시오" → **집합(Aggregation)** 등

**UML 확장 메커니즘 3가지**

| 유형 | 설명 |
|---|---|
| **Stereo Type** | `<< >>` 기호 사용. 기존 UML 요소를 **다른 목적으로 확장**해 사용 (예: `<<interface>>`) |
| **Tagged Value** | 구성요소 명세서에 **새로운 정보를 추가** 생성 |
| **Constraint** | **새로운 규칙을 추가**하고 기존 요소의 의미를 수정 |

<figure><svg viewBox="0 0 310 125" class="fig" role="img" aria-label="클래스 다이어그램: Directory 와 File" style="max-width:310px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="40" y="40" width="110" height="40" rx="7"/><text class="bt " x="95" y="65" text-anchor="middle">Directory</text><path class="w" d="M22 60H12V18H80V40"/><polygon class="g" points="40,60 31,55 22,60 31,65"/><polygon class="g" points="150,60 159,55 168,60 159,65"/><polyline class="w " points="168,60 222,94"/><rect class="bx " x="222" y="80" width="76" height="34" rx="7"/><text class="bt " x="260" y="102" text-anchor="middle">File</text><text x="200" y="108" text-anchor="end" class="sm">0..*</text></svg><figcaption>2018·2025 기출 그림. Directory 쪽에 <b>빈 마름모</b> → <b>집합(Aggregation)</b> 관계. 디렉터리는 파일·하위 디렉터리를 "가지지만", 파일은 디렉터리 없이도 존재할 수 있다.</figcaption></figure>

## 4. 럼바우(Rumbaugh) 객체 모델링 — 3가지

| 모델링 | 표기 도구 |
|---|---|
| **객체(Object) 모델링** | **객체 다이어그램** — 정보 모델링이라고도 함 |
| **동적(Dynamic) 모델링** | **상태 다이어그램(상태도)** — 시간 흐름에 따른 객체 변화 |
| **기능(Functional) 모델링** | **자료 흐름도(DFD)** — 프로세스 간 자료 흐름 |

> 2018 기출: "럼바우의 객체 모델링 종류 3가지" → **객체, 동적, 기능**

## 5. ERD (개체-관계 다이어그램)

| 구성 요소 | 기호 | 설명 |
|---|---|---|
| **개체(Entity)** | **직사각형** | 유형·무형의 정보를 가진 독립적 실체 |
| **속성(Attribute)** | **타원** | 개체 또는 관계의 기본 성질 (예: 과목코드) |
| **관계(Relationship)** | **마름모** | 개체와 개체 간의 연관성 |

관계 차수: 1:1, 1:N, N:M.

## 6. 화면 설계서와 문서화

**화면 설계서**: 웹페이지 및 앱의 윤곽을 2차원으로 보여 주는 기술서(와이어프레임·스토리보드).

**작성 시 고려사항 5가지 (사용성 원칙)**

| 항목 | 의미 |
|---|---|
| **학습성** | 짧은 시간 안에 바로 사용할 수 있게 설계 |
| **기억 용이성** | 한번 기억한 기능을 오래 기억하도록 의미 부여 |
| **효율성** | 빠른 절차로 기능이 수행되도록 |
| **에러율** | 실수하지 않도록, 실수해도 복구 가능하도록 |
| **만족도** | 사용자 만족감 |

## 정리

- **UML = 객체지향 분석/설계 모델링 언어의 표준**, 구성은 **사물·관계·다이어그램**.
- **유스케이스 = 사용자 관점의 기능 표현**(액터·유스케이스·시스템), **시퀀스 = 메시지 흐름**, **상태 머신 = 상태와 천이**.
- 관계 6종: 의존·일반화·실체화·연관·**포함(채운 마름모, 생명주기 공유)**·**집합(빈 마름모)**.
- 확장 메커니즘: **Stereo Type / Tagged Value / Constraint**.
- 럼바우: **객체(객체도)·동적(상태도)·기능(DFD)**.
- ERD: **개체=사각형, 속성=타원, 관계=마름모**.
- 접근 제어 기호 **+ public, - private, # protected**.
