---
id: ep-arch
title: "CPU 구조 · 캐시 · 인터럽트 · DMA"
level: core
minutes: 32
tags: ["RISC", "파이프라인", "캐시", "인터리빙", "DMA", "전원관리"]
prereq: [ep-strategy]
summary: "하드웨어 영역 단답 용어의 절반이 여기서 나온다"
---

## 1. 명령어 집합 구조

| 구조 | 정의 (답안 문장) |
|---|---|
| **CISC** | 필요한 모든 명령어 셋을 갖추도록 설계된 프로세서로, 단순한 명령부터 복잡한 명령까지 하나의 명령 집합으로 실행할 수 있도록 **여러 개의 명령어가 정의된 구조** |
| **RISC** | 복잡한 명령어 대신 **단순 명령어의 조합**으로 프로세서 속도 향상에 중점을 둔 구조. **파이프라이닝(병렬 처리) 적용이 용이** |
| **EPIC** | CISC 에 RISC 의 파이프라이닝을 적용해 **단일 클럭에 1개 이상의 명령어 수행**이 가능하도록 한 구조 |

| 비교 | CISC | RISC |
|---|---|---|
| 명령어 길이 | 가변 | **고정** |
| 명령어 수 | 많음 | 적음 |
| 주소 지정 방식 | 많음 | 적음 |
| 메모리 접근 | 명령어에서 직접 | **load/store 만** |
| 레지스터 수 | 적음 | 많음 |
| 파이프라인 | 어려움 | **쉬움** |

## 2. 명령어 사이클 — 빈칸 문제

$$\text{인출(Fetch)} \to \boxed{\text{해독(Decode)}} \to \text{실행(Execution)} \to \text{저장(Write Back)}$$

- **인출**: PC 가 가리키는 주소의 명령어를 IR 로 가져온다
- **해독**: 명령어를 해석해 제어 신호 생성
- **실행**: ALU 연산 / 메모리 접근
- **저장**: 결과를 레지스터·메모리에 기록

**주요 레지스터**: PC(다음 명령 주소), IR(현재 명령), MAR(메모리 주소), MBR(메모리 버퍼), AC(누산기), **PSW**(Program Status Word — CPU 의 모든 상태 정보를 저장하는 집합, 문맥교환·인터럽트 시 저장된다).

## 3. 파이프라인과 해저드

<figure><svg viewBox="0 0 550 230" class="fig" role="img" aria-label="5단 파이프라인" style="max-width:550px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="80" y="30" text-anchor="end" class="sm">클럭</text><text x="118" y="30" text-anchor="middle" class="sm">1</text><text x="174" y="30" text-anchor="middle" class="sm">2</text><text x="230" y="30" text-anchor="middle" class="sm">3</text><text x="286" y="30" text-anchor="middle" class="sm">4</text><text x="342" y="30" text-anchor="middle" class="sm">5</text><text x="398" y="30" text-anchor="middle" class="sm">6</text><text x="454" y="30" text-anchor="middle" class="sm">7</text><text x="510" y="30" text-anchor="middle" class="sm">8</text><text x="80" y="63" text-anchor="end" class="b">명령 1</text><rect class="bx " x="92" y="44" width="52" height="28" rx="5"/><text x="118" y="63" text-anchor="middle" class="">IF</text><rect class="bx " x="148" y="44" width="52" height="28" rx="5"/><text x="174" y="63" text-anchor="middle" class="">ID</text><rect class="bx hi" x="204" y="44" width="52" height="28" rx="5"/><text x="230" y="63" text-anchor="middle" class="">EX</text><rect class="bx " x="260" y="44" width="52" height="28" rx="5"/><text x="286" y="63" text-anchor="middle" class="">MEM</text><rect class="bx " x="316" y="44" width="52" height="28" rx="5"/><text x="342" y="63" text-anchor="middle" class="">WB</text><text x="80" y="99" text-anchor="end" class="b">명령 2</text><rect class="bx " x="148" y="80" width="52" height="28" rx="5"/><text x="174" y="99" text-anchor="middle" class="">IF</text><rect class="bx " x="204" y="80" width="52" height="28" rx="5"/><text x="230" y="99" text-anchor="middle" class="">ID</text><rect class="bx hi" x="260" y="80" width="52" height="28" rx="5"/><text x="286" y="99" text-anchor="middle" class="">EX</text><rect class="bx " x="316" y="80" width="52" height="28" rx="5"/><text x="342" y="99" text-anchor="middle" class="">MEM</text><rect class="bx " x="372" y="80" width="52" height="28" rx="5"/><text x="398" y="99" text-anchor="middle" class="">WB</text><text x="80" y="135" text-anchor="end" class="b">명령 3</text><rect class="bx " x="204" y="116" width="52" height="28" rx="5"/><text x="230" y="135" text-anchor="middle" class="">IF</text><rect class="bx " x="260" y="116" width="52" height="28" rx="5"/><text x="286" y="135" text-anchor="middle" class="">ID</text><rect class="bx hi" x="316" y="116" width="52" height="28" rx="5"/><text x="342" y="135" text-anchor="middle" class="">EX</text><rect class="bx " x="372" y="116" width="52" height="28" rx="5"/><text x="398" y="135" text-anchor="middle" class="">MEM</text><rect class="bx " x="428" y="116" width="52" height="28" rx="5"/><text x="454" y="135" text-anchor="middle" class="">WB</text><text x="80" y="171" text-anchor="end" class="b">명령 4</text><rect class="bx " x="260" y="152" width="52" height="28" rx="5"/><text x="286" y="171" text-anchor="middle" class="">IF</text><rect class="bx " x="316" y="152" width="52" height="28" rx="5"/><text x="342" y="171" text-anchor="middle" class="">ID</text><rect class="bx hi" x="372" y="152" width="52" height="28" rx="5"/><text x="398" y="171" text-anchor="middle" class="">EX</text><rect class="bx " x="428" y="152" width="52" height="28" rx="5"/><text x="454" y="171" text-anchor="middle" class="">MEM</text><rect class="bx " x="484" y="152" width="52" height="28" rx="5"/><text x="510" y="171" text-anchor="middle" class="">WB</text><line class="w dash" x1="314" y1="38" x2="314" y2="188"/><text x="320" y="192" text-anchor="start" class="sm hlt">5클럭부터 매 클럭 명령 1개 완료</text><text x="314" y="218" text-anchor="middle" class="sm">명령 4개 = 8클럭 (파이프라인 없으면 4 × 5 = 20클럭)</text></svg><figcaption>5단 파이프라인: IF 인출 · ID 해독 · EX 실행 · MEM 메모리 접근 · WB 결과 저장. 단계를 겹쳐 처리량을 늘리지만, 앞 명령의 결과를 기다리거나(데이터 해저드) 분기 방향을 모르면(제어 해저드) 빈 클럭(버블)이 생긴다.</figcaption></figure>

$n$단 파이프라인의 이상적 속도 향상은 $n$배지만 해저드로 줄어든다.

| 해저드 | 원인 | 대책 |
|---|---|---|
| 구조적 | 자원 충돌(메모리 포트 등) | 자원 복제, 하버드 구조 |
| **데이터** | 앞 명령 결과를 뒤 명령이 필요 | **포워딩**, 스톨, 명령 재배치 |
| **제어(분기)** | 분기 결과를 모름 | **분기 예측**, 지연 분기 |

> **인터록(Interlock)**: 해저드를 감지하여 피할 수 있도록 조치하는 메커니즘으로, 아무 일도 하지 않는 명령어인 **nop** 을 해저드의 원인/결과가 되는 명령어 사이에 추가하여 파이프라이닝을 수행할 수 있게 하는 방식. (용어 단답으로 출제)

**하버드 vs 폰노이만**: 하버드는 명령/데이터 버스를 분리해 동시 접근이 가능하고, 폰노이만은 하나의 버스를 공유해 **병목(폰노이만 병목)** 이 생긴다.

## 4. 캐시 메모리

<figure><svg viewBox="0 0 520 200" class="fig" role="img" aria-label="메모리 계층" style="max-width:520px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="200" y="10" width="140" height="38" rx="7"/><text class="bt " x="270" y="34" text-anchor="middle">레지스터</text><rect class="bx " x="155" y="56" width="230" height="38" rx="7"/><text class="bt " x="270" y="80" text-anchor="middle">L1/L2/L3 캐시 (SRAM)</text><rect class="bx " x="110" y="102" width="320" height="38" rx="7"/><text class="bt " x="270" y="126" text-anchor="middle">주기억장치 (DRAM)</text><rect class="bx " x="65" y="148" width="410" height="38" rx="7"/><text class="bt " x="270" y="172" text-anchor="middle">보조기억장치 (Flash/SSD/HDD)</text><text x="10" y="30" text-anchor="start" class="sm">빠름·비쌈·작음</text><text x="10" y="180" text-anchor="start" class="sm">느림·쌈·큼</text><line class="ar " x1="20" y1="40" x2="20" y2="165" marker-end="url(#ah)"/></svg><figcaption>메모리 계층: 위로 갈수록 빠르고 비싸고 작다. 캐시 = SRAM, 주기억 = DRAM, 저장장치 = 플래시. 적중률 = 적중 ÷ 전체 접근 (2017·2024 동일 출제: 1350 ÷ 2000 = <b>67.5%</b>).</figcaption></figure>

**정의**: CPU 에 읽어 들인 데이터로 채워지는 버퍼 형태의 고속 기억장치로, CPU 에 비해 느린 주변 장치(메인 메모리, 디스크)의 동작에 의한 성능 저하를 개선하기 위해 데이터를 임시 저장하는 고속 메모리.

**지역성**: 시간적 지역성(한 번 쓴 것을 또 쓴다 — 반복문 변수), 공간적 지역성(옆에 있는 것을 쓴다 — 배열 순회).

**적중률(Hit Ratio)**

$$H=\frac{\text{적중 횟수}}{\text{총 접근 횟수}},\qquad T_{avg}=H\cdot T_{cache}+(1-H)\cdot T_{mem}$$

> 2017 기출: 2000회 접근 중 1350회 적중 → $1350/2000=$ **0.675**

**사상(mapping) 방식**: 직접 사상(단순·충돌 많음), 연관 사상(유연·비쌈), **집합 연관 사상**(절충, 실제로 가장 많이 사용).

**쓰기 정책**

| 정책 | 동작 |
|---|---|
| **Write Through** | 캐시와 메모리에 **동시에** 쓴다. 일관성 유지 쉬움, 느림 |
| **Write Back** | 캐시에만 쓰고 교체될 때 메모리에 기록. 빠름, **DMA 와 불일치 주의** |

**교체 알고리즘**: FIFO, LRU(가장 오래 미사용), LFU(사용 빈도 최소), **NUR**(Not Used Recently — **참조 비트와 변형(Modify) 비트 2개로 미사용 페이지를 교체**), 최적(OPT, 이론값).

**캐시 일관성(Cache Coherence)**

| 기법 | 설명 |
|---|---|
| **Snoopy 프로토콜** | 각 CPU 의 캐시를 **버스 감시**하여 불일치 시 갱신(Write Update) 또는 무효화(Write Invalidate). 상태를 **M·E·S·I**(Modify, Exclusive, Shared, Invalid)로 관리 |
| **Directory 알고리즘** | 캐시 복사본 정보를 주 메모리에 **디렉터리 중앙 관리기**로 통합 관리 |

**TLB(Translation Lookaside Buffer)**: 페이지 테이블 접근에 따른 지연 문제를 해결하기 위한 **주소 변환 버퍼**로, 가장 최근에 사용된 페이지 테이블 항목을 유지한다. (2021 기출: "캐시 속도 문제를 해결하기 위한 방안" → TLB)

## 5. 메모리 인터리빙

**정의**: **단위 시간당 접근되는 메모리의 수를 증가**시켜 메모리의 대역폭(Bandwidth)을 높이는 기법. **RAS**(Row Address Strobe/Specification)와 **CAS**(Column Address Strobe/Specification)로 메모리 모듈을 관리한다.

| 종류 | 구분 |
|---|---|
| **상위 인터리빙** | 칩 선택에 사용하는 비트가 **상위 비트**에 있는 경우 |
| **하위 인터리빙** | 칩 선택 비트가 **하위 비트**에 있는 경우 — 연속 주소가 서로 다른 뱅크로 분산되어 병렬 접근에 유리 |

## 6. 인터럽트 처리 방식 — 최빈출

<figure><svg viewBox="0 0 380 268" class="fig" role="img" aria-label="인터럽트 처리 순서" style="max-width:380px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="8" width="360" height="36" rx="7"/><text class="bt " x="190" y="31" text-anchor="middle">① 인터럽트 요청 (IRQ)</text><line class="ar " x1="190" y1="44" x2="190" y2="60" marker-end="url(#ah)"/><rect class="bx " x="10" y="62" width="360" height="36" rx="7"/><text class="bt " x="190" y="85" text-anchor="middle">② 현재 상태 저장 (PC·레지스터·PSW → 스택)</text><line class="ar " x1="190" y1="98" x2="190" y2="114" marker-end="url(#ah)"/><rect class="bx " x="10" y="116" width="360" height="36" rx="7"/><text class="bt " x="190" y="139" text-anchor="middle">③ 인터럽트 벡터 참조 → 핸들러(ISR) 호출</text><line class="ar " x1="190" y1="152" x2="190" y2="168" marker-end="url(#ah)"/><rect class="bx hi" x="10" y="170" width="360" height="36" rx="7"/><text class="bt " x="190" y="193" text-anchor="middle">④ 핸들러가 해당 처리 수행</text><line class="ar " x1="190" y1="206" x2="190" y2="222" marker-end="url(#ah)"/><rect class="bx " x="10" y="224" width="360" height="36" rx="7"/><text class="bt " x="190" y="247" text-anchor="middle">⑤ 상태 복원 후 원래 주소로 복귀</text></svg><figcaption>인터럽트 처리 5단계. 상태 저장 → 벡터 참조 → ISR 실행 → 복원·복귀 순서를 묻는 나열형으로 나온다.</figcaption></figure>

**정의**: CPU 외부의 하드웨어적 요구에 의해 정상적인 프로그램의 실행 순서를 변경하여 더 시급한 작업을 먼저 수행한 후 다시 원래 프로그램으로 복귀하는 것.

| 방식 | 설명 |
|---|---|
| 다중 인터럽트선 | 장치마다 INTR/INTA 를 따로 연결해 제어 |
| **데이지 체인(Daisy Chain)** | **모든 I/O 제어기가 단일 INTR 선을 공유**하고, **연결 순서에 따라 우선순위**를 부여 (하드웨어 방식) |
| **소프트웨어 폴링** | INTR, TEST I/O 를 공유하고 TEST I/O 선으로 인터럽트 발생 제어기를 순차 조사 (소프트웨어 방식) |

> 기출 문장: "…소프트웨어적인 (**폴링 방식**)과 하드웨어적인 (**데이지 체인**)이 있다."

**인터럽트 처리 순서** (2022 기출 나열형)

```
① 인터럽트 발생 장치가 CPU 에 인터럽트 요청
② 현재 수행 중인 프로그램의 상태(PC, PSW)를 저장
③ 인터럽트 벡터 테이블에서 핸들러 주소를 찾아 인터럽트 핸들러 호출
④ 인터럽트 핸들러가 해당 기능을 수행
⑤ 저장했던 상태를 복원하여 원래 주소로 복귀
```

**인터럽트 vs 트랩(예외)**: 인터럽트는 외부의 **비동기적** 사건, **트랩(Trap)** 은 현재 수행 중인 태스크와 관련해 발생하는 **동기적** 인터럽트로 소프트웨어적 사건이며 **예외 처리**라고 한다.

<figure><svg viewBox="0 0 560 150" class="fig" role="img" aria-label="데이지 체인" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="10" y="40" width="80" height="60" rx="7"/><text class="bt " x="50" y="75" text-anchor="middle">CPU</text><rect class="bx " x="150" y="40" width="100" height="60" rx="7"/><text class="bt " x="200" y="67" text-anchor="middle">장치 1</text><text class="bt sub" x="200" y="83" text-anchor="middle">(우선순위 높음)</text><rect class="bx " x="300" y="40" width="100" height="60" rx="7"/><text class="bt " x="350" y="75" text-anchor="middle">장치 2</text><rect class="bx " x="450" y="40" width="100" height="60" rx="7"/><text class="bt " x="500" y="67" text-anchor="middle">장치 3</text><text class="bt sub" x="500" y="83" text-anchor="middle">(낮음)</text><line class="ar " x1="90" y1="60" x2="148" y2="60" marker-end="url(#ah)"/><line class="ar " x1="250" y1="60" x2="298" y2="60" marker-end="url(#ah)"/><line class="ar " x1="400" y1="60" x2="448" y2="60" marker-end="url(#ah)"/><text x="118" y="52" text-anchor="middle" class="sm">INTA</text><line class="w" x1="50" y1="130" x2="500" y2="130"/><polyline class="w " points="200,100 200,130"/><polyline class="w " points="350,100 350,130"/><polyline class="w " points="500,100 500,130"/><path class="ar nf " d="M50 130V102" marker-end="url(#ah)"/><text x="270" y="146" text-anchor="middle" class="sm">하나의 INT 요청선을 공유</text><text x="280" y="25" text-anchor="middle" class="sm">응답(INTA)이 직렬로 전달 → CPU에 가까운 장치가 먼저</text></svg><figcaption>데이지 체인(2015·2018·2024): 모든 장치가 INT 요청선 하나를 공유하고, CPU 의 응답(INTA)이 장치를 <b>직렬로</b> 거쳐 전달된다. CPU 에 가까운 장치가 먼저 응답을 가로채므로 우선순위가 높다 — 하드웨어 방식. 소프트웨어 방식은 폴링.</figcaption></figure>

## 7. 입출력 방식과 DMA

<figure><svg viewBox="0 0 520 190" class="fig" role="img" aria-label="DMA 동작" style="max-width:520px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="20" width="110" height="50" rx="7"/><text class="bt " x="65" y="50" text-anchor="middle">CPU</text><rect class="bx hi" x="200" y="20" width="120" height="50" rx="7"/><text class="bt " x="260" y="50" text-anchor="middle">DMA 컨트롤러</text><rect class="bx " x="10" y="120" width="110" height="50" rx="7"/><text class="bt " x="65" y="150" text-anchor="middle">메모리</text><rect class="bx " x="390" y="120" width="120" height="50" rx="7"/><text class="bt " x="450" y="150" text-anchor="middle">I/O 장치</text><line class="w thick" x1="60" y1="95" x2="460" y2="95"/><text x="250" y="112" text-anchor="middle" class="sm">시스템 버스</text><polyline class="w " points="65,70 65,95"/><polyline class="w " points="65,95 65,120"/><polyline class="w " points="260,70 260,95"/><polyline class="w " points="450,95 450,120"/><path class="ar nf " d="M120 35H198" marker-end="url(#ah)"/><text x="160" y="28" text-anchor="middle" class="sm">① 전송 명령</text><path class="ar nf dash" d="M198 55H120" marker-end="url(#ah)"/><text x="160" y="68" text-anchor="middle" class="sm">③ 완료 인터럽트</text><path class="ar nf hl" d="M440 110 Q 260 150 80 112" marker-end="url(#ah)"/><text x="260" y="150" text-anchor="middle" class="sm hlt">② 메모리 ↔ I/O 직접 전송 (CPU는 다른 일)</text></svg><figcaption>DMA: CPU 는 ① 시작 주소·길이만 알려 주고 다른 일을 한다. ② DMA 컨트롤러가 버스를 빌려 메모리와 I/O 사이를 직접 옮기고 ③ 끝나면 인터럽트로 알린다. 버스를 빌리는 방식은 사이클 스틸링(한 사이클씩)과 버스트(한꺼번에).</figcaption></figure>

| 방식 | 설명 |
|---|---|
| **Programmed I/O** | CPU 가 일정 간격으로 I/O 장치의 송수신 데이터 유무를 확인(폴링) |
| **Interrupt Driven I/O** | I/O 장치가 인터럽트를 요구하면 CPU 가 처리 |
| **DMA** | **CPU 의 직접적인 개입 없이** I/O 장치와 기억장치 사이의 데이터 전송을 담당하는 제어기 |

**DMA 동작 모드**

- **Cycle Stealing**: DMA 제어기와 CPU 가 버스를 공유하면서 **CPU 가 버스를 사용하지 않는 사이클에만** 접근
- **Burst Mode**: DMA 제어기가 **버스를 점유**하여 I/O 처리를 수행하고 완료되면 점유 해제

**DMA 처리 과정** (서술형)

```
① CPU 가 DMA 제어기에 명령 전달 (I/O 장치 주소, 연산, 기억장치 주소, 전송 워드 수)
② DMA 제어기가 CPU 에 버스 요청 (BUS REQ)
③ CPU 가 버스 허가 (BUS GRANT)
④ DMA 가 데이터를 읽어 기억장치 주소에 저장
⑤ 남은 데이터가 있으면 ②~④ 반복
⑥ 전송 완료 후 CPU 에 인터럽트(INTR) 전송
```

> 캐시가 있는 시스템에서는 DMA 수신 버퍼를 읽기 전 **캐시 무효화(invalidate)**, 송신 전 **캐시 clean(flush)** 이 필요하다. Write Back 캐시와 DMA 의 불일치가 원인이다.

## 8. 전원 관리 — 단답 3종

| 용어 | 정의 |
|---|---|
| **APM** (Advanced Power Management) | 인텔과 마이크로소프트가 전력 소모를 줄이기 위해 만든 **BIOS 와 응용 프로그램 간 인터페이스**. BIOS 의존적이며 하드웨어 I/O 만 부하로 판단하는 한계 |
| **ACPI** (Advanced Configuration and Power Interface) | **OS 를 통해 전원 관리를 구현**하여 BIOS 의존성을 최소화한 규격. 하드웨어 감지·장치 구성·전원 관리 인터페이스를 정의 |
| **DVFS** (Dynamic Voltage and Frequency Scaling) | **동적 주파수/전압 스케일링**으로 CPU·주변기기의 클럭과 전압을 부하에 따라 조절해 전력 소모를 줄이는 기술 |

**전력 사용 모드**: 최대 절전 모드(RAM 데이터를 비휘발성 저장소에 복사하고 모든 전력 차단), 일시 중단 모드(RAM 을 제외한 전원 차단, **메모리 리프레시 전력만 공급**).

## 9. 메모리 소자 특성 (단답 빈출)

<figure><svg viewBox="0 0 540 190" class="fig" role="img" aria-label="DRAM과 SRAM 셀" style="max-width:540px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="130" y="18" text-anchor="middle" class="b">DRAM 셀 (1T1C)</text><text x="400" y="18" text-anchor="middle" class="b">SRAM 셀 (6T)</text><polyline class="w " points="64,60 120,60"/><text x="60" y="64" text-anchor="end" class="sm">비트선</text><rect class="g" x="110" y="70" width="40" height="30" rx="4"/><text x="130" y="90" text-anchor="middle" class="sm">Tr</text><polyline class="w " points="130,60 130,70"/><polyline class="w " points="130,100 130,120"/><line class="w thick" x1="110" y1="120" x2="150" y2="120"/><line class="w thick" x1="110" y1="128" x2="150" y2="128"/><text x="160" y="128" text-anchor="start" class="sm">커패시터</text><polyline class="w " points="130,128 130,145"/><line class="w" x1="118" y1="145" x2="142" y2="145"/><line class="w" x1="123" y1="150" x2="137" y2="150"/><line class="w" x1="127" y1="155" x2="133" y2="155"/><path class="ar nf hl" d="M150 135Q175 150 190 168" marker-end="url(#ah)"/><text x="195" y="175" text-anchor="start" class="sm hlt">누설 → 리프레시 필요</text><rect class="bx ok" x="320" y="40" width="160" height="80" rx="7"/><text class="bt " x="400" y="69" text-anchor="middle">플립플롭 래치</text><text class="bt sub" x="400" y="85" text-anchor="middle">(트랜지스터 6개)</text><text class="bt sub" x="400" y="101" text-anchor="middle">전원만 있으면 유지</text><text x="400" y="150" text-anchor="middle" class="sm">리프레시 X · 빠름 · 비쌈 · 캐시용</text></svg><figcaption>DRAM 은 커패시터 전하로 저장 → 누설 전류 때문에 주기적인 <b>리프레시</b>가 필요(2020·2023). SRAM 은 플립플롭(트랜지스터 6개) → 리프레시 불필요, 빠르지만 비싸고 집적도가 낮다(2019·2022).</figcaption></figure>

| 소자 | 핵심 |
|---|---|
| **DRAM** | 커패시터에 전하 저장 → **누설전류로 전하가 소실**되므로 주기적 **Refresh** 필요. 집적도 높고 저렴 |
| **SRAM** | 플립플롭 구성 → 전원이 공급되는 한 유지, **리프레시 불필요**, 빠르지만 밀도 낮고 비쌈 |
| ROM / PROM / EPROM / **EEPROM** | 비휘발성. EEPROM 은 **바이트 단위** 전기적 재기록 |
| **Flash** | 비휘발성, **블록 단위 소거**, 쓰기 수명 제한 |
| **SSD** | 초고속·저전력의 DRAM 및 NAND Flash 를 이용한 대용량 그린 스토리지 |

> 2020·2023 기출 반복: "DRAM 의 특정 셀 내용이 leakage 로 인해 데이터를 잃지 않도록 해 주는 것" → **Refresh**

## 정리

- CISC/RISC/**EPIC** 정의 문장, 명령 사이클 **인출→해독→실행→저장**.
- 해저드 3종과 **인터록(nop 삽입)**.
- 캐시: 적중률 계산, **Write Through/Back**, **NUR(참조+변형 비트)**, **Snoopy(MESI)/Directory**, **TLB**.
- **메모리 인터리빙 = 단위 시간당 접근 메모리 수 증가**, RAS/CAS, 상위/하위.
- 인터럽트: **데이지 체인(단일 INTR 공유, 연결 순서로 우선순위)** vs 소프트웨어 폴링.
- **DMA = CPU 개입 없는 전송**, Cycle Stealing / Burst Mode, 6단계 과정.
- 전원 관리 **APM(BIOS) / ACPI(OS) / DVFS(전압·주파수)**.
- **DRAM = Refresh 필요**, SRAM = 불필요.
