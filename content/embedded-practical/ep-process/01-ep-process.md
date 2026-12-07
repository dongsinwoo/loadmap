---
id: ep-process
title: "프로세스 · 스케줄링 · 교착상태"
level: core
minutes: 30
tags: ["PCB", "문맥교환", "스케줄링", "HRN", "교착상태", "임계영역"]
prereq: [ep-os]
summary: "PCB·문맥교환·스케줄링 기법·교착 4조건 — 단답과 서술이 모두 나온다"
---

## 1. 프로세스와 스레드

**프로세스**: 실행 중인 프로그램. **스레드**: 세미 프로세스 혹은 **경량 프로세스**라 불리며, 하나의 프로세스 안에 다수를 구성하고 **자원을 공유**하는 방법.

| | 프로세스 | 스레드 |
|---|---|---|
| 주소 공간 | 분리 | **공유**(코드·데이터·힙·파일 디스크립터) |
| 고유 자원 | 전부 | **스택·레지스터·PC** |
| 문맥 교환 비용 | 큼 (**MMU·TLB 플러시**) | 작음 |
| 통신 | IPC 필요 | 전역 변수로 직접 |
| 안정성 | 격리됨 | 하나가 죽으면 프로세스 전체 |

> **리눅스에서는 프로세스와 스레드를 구분 없이 '태스크(Task)'** 라고 하며, **Task Manager 가 태스크의 생성·삭제·문맥 교환을 담당**한다. (2016 기출 서술)

## 2. PCB 와 문맥 교환 — 최빈출 단답

<figure><svg viewBox="0 0 540 210" class="fig" role="img" aria-label="프로세스 상태 전이" style="max-width:540px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="80" width="80" height="40" rx="7"/><text class="bt " x="50" y="97" text-anchor="middle">생성</text><text class="bt sub" x="50" y="113" text-anchor="middle">New</text><rect class="bx hi" x="150" y="80" width="90" height="40" rx="7"/><text class="bt " x="195" y="97" text-anchor="middle">준비</text><text class="bt sub" x="195" y="113" text-anchor="middle">Ready</text><rect class="bx ok" x="310" y="80" width="90" height="40" rx="7"/><text class="bt " x="355" y="97" text-anchor="middle">실행</text><text class="bt sub" x="355" y="113" text-anchor="middle">Running</text><rect class="bx " x="450" y="80" width="80" height="40" rx="7"/><text class="bt " x="490" y="97" text-anchor="middle">종료</text><text class="bt sub" x="490" y="113" text-anchor="middle">Exit</text><rect class="bx " x="230" y="160" width="90" height="40" rx="7"/><text class="bt " x="275" y="177" text-anchor="middle">대기</text><text class="bt sub" x="275" y="193" text-anchor="middle">Waiting</text><line class="ar " x1="90" y1="100" x2="148" y2="100" marker-end="url(#ah)"/><path class="ar nf " d="M240 92H308" marker-end="url(#ah)"/><text x="274" y="86" text-anchor="middle" class="sm">디스패치</text><path class="ar nf " d="M308 110H242" marker-end="url(#ah)"/><text x="274" y="128" text-anchor="middle" class="sm">타임아웃</text><line class="ar " x1="400" y1="100" x2="448" y2="100" marker-end="url(#ah)"/><path class="ar nf " d="M355 120V180H322" marker-end="url(#ah)"/><text x="372" y="168" text-anchor="start" class="sm">I/O 요청</text><path class="ar nf " d="M230 180H195V122" marker-end="url(#ah)"/><text x="130" y="168" text-anchor="start" class="sm">I/O 완료</text><text x="270" y="30" text-anchor="middle" class="sm hlt">Ready ↔ Running 전환 때 PCB를 저장·복원 = 문맥 교환</text></svg><figcaption>프로세스 상태 전이. 준비 → 실행(디스패치), 실행 → 준비(타임아웃·선점), 실행 → 대기(I/O 요청), 대기 → 준비(I/O 완료). 상태가 바뀔 때마다 PCB(리눅스: task_struct)에 저장·복원하는 것이 문맥 교환이다.</figcaption></figure>

**PCB (Process Control Block)**: 운영체제가 **프로세스를 제어하기 위해 정보를 저장해 놓는 곳**으로, **프로세스의 상태 정보를 저장하는 구조체**.

PCB 에 저장되는 것: 프로세스 ID(PID), 프로세스 상태, **PC(프로그램 카운터)**, 레지스터 값, 스케줄링 정보(우선순위), 메모리 관리 정보(페이지 테이블 포인터), 입출력 상태, 계정 정보.

**문맥 교환 (Context Switching)**: CPU 가 **이전 프로세스 상태를 PCB 에 보관**하고, **다른 프로세스의 정보를 PCB 에서 읽어 레지스터에 적재**하는 과정.

> **PSW (Program Status Word)**: 문맥 교환이나 인터럽트 분기 시 저장되는, **CPU 의 모든 상태 정보를 저장하는 집합**.

**프로세스 상태 전이**

```
   생성(New)
      ↓ 승인
   [준비 Ready] ──디스패치──▶ [실행 Running]
        ▲   ▲                    │  │
        │   └──── 선점 ──────────┘  │ I/O·이벤트 대기
        │                            ▼
        └──── 완료 ────────── [대기 Blocked]
                                     ↓ 종료(Terminated)
```

> **대기(Blocked) → 실행(Running) 전이는 없다.** 대기가 풀린 프로세스는 반드시 **준비 큐**를 거쳐 스케줄러의 선택을 기다린다. 함정 문항으로 자주 나온다.

**디스패처(Dispatcher)**: 프로세스 스케줄러에 포함된 요소로 **분배기**라고도 하며, **Ready 큐에서 준비된 프로세스를 꺼내 CPU 에 적재**하는 역할. (= 단기 스케줄러)

| 스케줄러 | 역할 |
|---|---|
| 장기(작업) | 어떤 작업을 준비 큐에 넣을지 결정 (다중 프로그래밍 정도 조절) |
| 중기 | 스왑 인/아웃으로 메모리 부하 조절 |
| **단기(디스패처)** | 준비 큐에서 CPU 에 올릴 프로세스 선택 |

## 3. CPU 스케줄링 기법

**비선점(Non-preemptive)**: 실행 중인 프로세스를 강제로 뺏지 않는다 — FCFS, SJF, HRN, 우선순위(비선점).
**선점(Preemptive)**: 더 급한 프로세스가 CPU 를 뺏는다 — RR, SRT, 다단계 큐, RM/EDF.

| 기법 | 설명 |
|---|---|
| **FCFS** | 도착 순서대로. 긴 작업이 앞에 오면 **호위 효과(convoy)** |
| **SJF** | 실행 시간이 짧은 작업 우선. 평균 대기시간 최소이지만 **긴 작업이 기아(Starvation)** |
| **HRN** | SJF 의 기아 문제를 해결하기 위해 **aging 기법으로 우선순위를 높여 주는** 기법 |
| SRT | SJF 의 선점 버전 (남은 시간이 더 짧은 것이 오면 선점) |
| **RR** | 타임 슬라이스만큼 돌아가며 실행. 시분할 시스템 |
| 다단계 큐 | 우선순위별 큐 분리, 피드백 큐는 큐 간 이동 허용 |
| **갱(Gang) 스케줄링** | 멀티 프로세스 스케줄링 기법 중 **스레드 집합별로 프로세스 집합에서 스케줄링**을 수행 |
| **RM (비율 단조)** | 실시간 기법. 시간당 CPU 사용률을 계산해 완료 가능 여부를 확인. **수행 주기가 가장 짧은 프로세스에 가장 높은 우선순위** |
| EDF | 실시간 기법. **마감이 임박한 순**으로 동적 우선순위 |

**HRN 우선순위 계산식**

$$\text{우선순위}=\frac{\text{대기 시간}+\text{서비스 시간}}{\text{서비스 시간}}$$

값이 **클수록 우선**. 대기 시간이 길어질수록 값이 커져 기아가 방지된다.

**계산 예제**: 대기 10, 서비스 5 → $(10+5)/5=3.0$ / 대기 8, 서비스 2 → $(8+2)/2=5.0$ → **두 번째가 먼저**.

## 4. 임계 영역과 상호 배제

| 용어 | 정의 |
|---|---|
| **임계 영역(Critical Section)** | 둘 이상의 프로세스/스레드가 **동시에 접근해서는 안 되는 공유 자원** 영역 |
| **상호 배제(Mutual Exclusion)** | 한 순간에 **하나의 프로세스만 공유 자원에 접근**하도록 하는 방법 |

**임계 영역 해결의 3가지 조건 (단답 출제)**

```
① 상호 배제 (Mutual Exclusion) — 한 번에 하나만 진입
② 진행 (Progress)           — 임계 영역이 비어 있으면 진입 희망자 중에서 선택되어야 함
③ 한계 대기 (Bounded Waiting) — 무한정 기다리지 않도록 대기 횟수에 한계가 있어야 함
```

## 5. 교착 상태 (Deadlock)

**정의**: 하나 또는 둘 이상의 프로세스가 더 이상 진행할 수 없는 **어떤 특정 사건을 무한히 기다리고 있는 상태**.

**발생 조건 4가지 — 모두 만족해야 발생**

| 조건 | 설명 |
|---|---|
| **상호 배제** | 프로세스들이 자원을 **배타적으로 점유**하여 한 번에 한 프로세스만 사용 가능 |
| **점유와 대기** | 자원을 보유한 채로 다른 자원을 추가로 기다림 |
| **비선점** | 다른 프로세스의 자원을 **강제로 빼앗을 수 없음** |
| **환형(순환) 대기** | 프로세스들이 원형으로 서로의 자원을 기다림 |

**해결 방법 4가지**

| 방법 | 내용 |
|---|---|
| **예방(Prevention)** | 4조건 중 하나를 원천적으로 제거 (자원 일괄 할당, **락 획득 순서 통일**) |
| **회피(Avoidance)** | 안전 상태를 유지하도록 할당 — **은행원 알고리즘(Banker's Algorithm)** |
| **탐지(Detection)** | 자원 할당 그래프로 주기적으로 검사 |
| **복구(Recovery)** | 프로세스 강제 종료, 자원 선점, 롤백 |

> 실무·서술 정답: **순환 대기 제거가 가장 현실적** — 항상 A→B 순으로만 락을 잡으면 사이클이 생기지 않는다.

## 6. 우선순위 역전

```
① 저우선순위 L 이 뮤텍스 획득
② 고우선순위 H 가 같은 뮤텍스 요청 → 블록
③ 중간 우선순위 M 이 준비 상태가 되어 L 을 선점
④ 결과: H 가 M 보다도 오래 대기 ← 우선순위 역전
```

**우선순위 상속 프로토콜(PIP)**: 자원을 이용하는 프로세스의 우선순위를 **대기 중인 프로세스의 가장 높은 우선순위와 동급 또는 그 이상으로 상승**시켜 빠르게 자원을 반납하게 하고, 반납 후 **원래 우선순위로 환원**하는 기법.

**우선순위 상한 프로토콜(PCP)**: 락마다 상한을 미리 정해 두고 **획득 즉시** 그 값으로 상승 → 데드락까지 방지, 블로킹은 최대 1회.

## 7. 시스템 콜과 프로세스 생성

<figure><svg viewBox="0 0 540 200" class="fig" role="img" aria-label="fork exec exit wait" style="max-width:540px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="10" y="20" width="120" height="44" rx="7"/><text class="bt " x="70" y="47" text-anchor="middle">부모 프로세스</text><line class="ar " x1="130" y1="42" x2="178" y2="42" marker-end="url(#ah)"/><text x="154" y="34" text-anchor="middle" class="b">fork()</text><rect class="bx " x="180" y="6" width="150" height="30" rx="7"/><text class="bt " x="255" y="26" text-anchor="middle">부모: 반환값 = 자식 PID</text><rect class="bx ok" x="180" y="46" width="150" height="30" rx="7"/><text class="bt " x="255" y="66" text-anchor="middle">자식: 반환값 = 0</text><line class="ar " x1="330" y1="61" x2="378" y2="61" marker-end="url(#ah)"/><text x="354" y="53" text-anchor="middle" class="b">exec()</text><rect class="bx " x="380" y="46" width="150" height="30" rx="7"/><text class="bt " x="455" y="66" text-anchor="middle">다른 프로그램으로 교체</text><line class="ar " x1="455" y1="76" x2="455" y2="118" marker-end="url(#ah)"/><text x="462" y="100" text-anchor="start" class="b">exit()</text><rect class="bx " x="380" y="120" width="150" height="30" rx="7"/><text class="bt " x="455" y="140" text-anchor="middle">종료 → 좀비 상태</text><path class="ar nf " d="M380 135H72V66" marker-end="url(#ah)"/><text x="225" y="128" text-anchor="middle" class="sm">부모가 wait()로 회수</text><text x="270" y="185" text-anchor="middle" class="sm hlt">생성 fork · 대체 exec · 종료 exit · 회수 wait</text></svg><figcaption>fork() 는 부모를 복제해 자식을 만든다(부모에겐 자식 PID, 자식에겐 0 반환). 자식은 exec() 로 다른 프로그램이 되고, exit() 로 끝나면 부모가 wait() 로 회수한다. 회수되지 않으면 좀비.</figcaption></figure>

| 시스템 콜 | 역할 |
|---|---|
| `fork()` | 프로세스 **생성**(자식은 부모의 복사본, 자식은 0 반환) |
| `exec()` | 현재 프로세스 이미지를 새 프로그램으로 **교체** |
| `wait()` | 자식 종료 대기 |
| `exit()` | 프로세스 **종료** |
| `getpid()` | 자기 PID 조회 |

> 2019 기출: "시스템 콜 서비스 중 생성, 삭제 등을 수행하는 것?" → **`fork()`, `exit()`**

**좀비 프로세스**: 자식이 종료했지만 부모가 `wait()` 로 수거하지 않아 PCB 만 남은 상태. **고아 프로세스**: 부모가 먼저 종료되어 init(PID 1)이 입양한 프로세스.

## 8. 리눅스 프로세스 관련 명령

| 명령 | 용도 |
|---|---|
| `ps`, `top` | 프로세스 목록·자원 사용 확인 |
| `kill -9 PID` | 시그널 전송(강제 종료) |
| `nice`, `renice` | 우선순위 조정 |
| `&`, `jobs`, `fg`, `bg` | 백그라운드 실행 관리 |

**시그널**: 프로세스에 비동기적으로 사건을 알리는 소프트웨어 인터럽트. `SIGINT`(Ctrl-C), `SIGKILL`(강제 종료, 잡을 수 없음), `SIGTERM`, `SIGSEGV`, `SIGALRM`.

```c
struct sigaction act_new, act_old;
act_new.sa_handler = sigint_handler;    // (A) 시그널 핸들러 지정
sigemptyset(&act_new.sa_mask);
sigaction(SIGINT, &act_new, &act_old);  // (B) 시그널 등록
```

> 2015~2023 빈칸 문제로 출제된 코드다. **`sa_handler` 에 핸들러 함수명, 등록 함수는 `sigaction()`**.

## 정리

- **PCB = 프로세스 상태 정보를 저장하는 구조체**, **문맥교환 = 상태를 PCB 에 보관하고 다른 프로세스 정보를 적재**.
- **디스패처 = Ready 큐에서 꺼내 CPU 에 적재**(단기 스케줄러).
- **HRN = SJF 의 기아를 aging 으로 해결**, 계산식 (대기+서비스)/서비스.
- **갱 스케줄링 = 스레드 집합 단위**, **RM = 주기가 짧을수록 높은 우선순위**.
- 임계영역 3조건: **상호배제·진행·한계대기**.
- 교착 4조건: **상호배제·점유와 대기·비선점·환형 대기**, 해결은 예방/회피(은행원)/탐지/복구.
- **우선순위 상속** = 자원 보유자의 우선순위를 대기자 수준으로 일시 상승 후 환원.
- `fork()`/`exit()`, 시그널 등록은 **`sigaction()`**.
