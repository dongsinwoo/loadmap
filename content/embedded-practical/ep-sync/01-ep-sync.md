---
id: ep-sync
title: "동기화 · 커널 프로그래밍 API"
level: core
minutes: 28
tags: ["세마포어", "뮤텍스", "스핀락", "pthread", "시스템콜", "완료변수"]
prereq: [ep-process]
summary: "함수 이름을 손으로 쓸 수 있어야 한다 — 빈칸 문제의 본진"
---

## 1. 세마포어 vs 뮤텍스 — 3개년 출제

<figure><svg viewBox="0 0 560 210" class="fig" role="img" aria-label="동기화 도구 비교" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="10" y="10" width="170" height="190" rx="7"/><text class="bt " x="95" y="70" text-anchor="middle">뮤텍스 (Mutex)</text><text class="bt sub" x="95" y="86" text-anchor="middle"></text><text class="bt sub" x="95" y="102" text-anchor="middle">열쇠 1개</text><text class="bt sub" x="95" y="118" text-anchor="middle">잠근 스레드만 해제</text><text class="bt sub" x="95" y="134" text-anchor="middle">(소유권 있음)</text><text class="bt sub" x="95" y="150" text-anchor="middle">대기 시 Sleep</text><rect class="bx " x="195" y="10" width="170" height="190" rx="7"/><text class="bt " x="280" y="62" text-anchor="middle">세마포어 (Semaphore)</text><text class="bt sub" x="280" y="78" text-anchor="middle"></text><text class="bt sub" x="280" y="94" text-anchor="middle">정수 카운터 N</text><text class="bt sub" x="280" y="110" text-anchor="middle">P(wait): -1, 0이면 대기</text><text class="bt sub" x="280" y="126" text-anchor="middle">V(signal): +1</text><text class="bt sub" x="280" y="142" text-anchor="middle">소유권 없음</text><text class="bt sub" x="280" y="158" text-anchor="middle">(다른 스레드도 V 가능)</text><rect class="bx ok" x="380" y="10" width="170" height="190" rx="7"/><text class="bt " x="465" y="62" text-anchor="middle">스핀락 (Spinlock)</text><text class="bt sub" x="465" y="78" text-anchor="middle"></text><text class="bt sub" x="465" y="94" text-anchor="middle">Busy-waiting</text><text class="bt sub" x="465" y="110" text-anchor="middle">루프 돌며 확인</text><text class="bt sub" x="465" y="126" text-anchor="middle">문맥 교환 없음</text><text class="bt sub" x="465" y="142" text-anchor="middle">짧은 대기에 유리</text><text class="bt sub" x="465" y="158" text-anchor="middle">잡은 채 Sleep 금지</text></svg><figcaption>세 동기화 기법 한눈에. 뮤텍스와 세마포어는 기다리는 동안 <b>잠들고</b>(Sleep → 문맥 교환 발생), 스핀락은 잠들지 않고 계속 확인한다(<b>Busy-waiting</b>).</figcaption></figure>

**세마포어(Semaphore)**: 자원을 경쟁적으로 사용하는 다중 프로세스에서의 **상호 배제 및 동기화 기술**로, **정수 값을 변수로서 초기화하고 두 개의 연산(P, V)으로만 접근 가능한 특수한 변수**를 이용해 상호 배제를 구현한 것.

| 연산 | 의미 |
|---|---|
| **P 연산 (wait)** | 값을 **감소**시키고, 0 미만이면 **대기** — "진입 시도" |
| **V 연산 (signal)** | 값을 **증가**시키고 대기 중인 프로세스를 깨움 — "반환" |

**차이 서술 (2015·2016·2023 출제)**

> **세마포어는 소유할 수 없으며, 뮤텍스는 소유할 수 있고 소유주가 그에 대한 책임을 가진다.**
> 즉 뮤텍스는 **락을 건 태스크만 해제**할 수 있고, 세마포어는 커널이 관리하는 카운터이므로 **획득하지 않은 태스크도 V 연산으로 증가**시킬 수 있다.

| | 뮤텍스 | 세마포어 |
|---|---|---|
| 값 | 0/1 (이진) | 0~N (카운팅 가능) |
| **소유권** | **있음** | 없음 |
| 목적 | **상호 배제** | 자원 개수 관리·**시그널링** |
| 우선순위 상속 | 지원 | 미지원 |
| ISR→태스크 신호 | 부적합 | **적합** |

**2025 기출 — 스핀락 괄호 고르기**

> 스핀락은 ( **Busy-waiting** ) 형태로 동작한다. 자원이 풀릴 때까지 루프를 돌며 확인하므로 Context Switching 이 ( **발생하지 않고** ), 대기 시간이 짧으면 Mutex 보다 오버헤드가 ( **작다** ).

- 반대로 오래 기다리면 CPU 를 헛돌며 낭비하므로, 스핀락은 **아주 짧은 임계 구역**과 **잠들 수 없는 인터럽트 문맥**에 쓴다.
- 스핀락을 잡은 채로 잠드는 함수(kmalloc(GFP_KERNEL), copy_to_user 등)를 부르면 안 된다 — 2018 기출 `CONFIG_DEBUG_SPINLOCK_SLEEP` 이 바로 이것을 검사하는 옵션이다.

## 2. 동기화 기법 총정리

| 기법 | 대기 방식 | 사용 문맥 | 용도 |
|---|---|---|---|
| **스핀락** | **바쁜 대기(busy wait)** — 진입 가능할 때까지 루프를 돌며 재시도 | 인터럽트 문맥 가능 | **짧은 임계구역** |
| 뮤텍스 | 잠자기(블록) | 프로세스 문맥만 | 긴 임계구역 |
| 세마포어 | 잠자기 | 프로세스 문맥만 | 자원 개수 제한 |
| **완료 변수(completion)** | 잠자기 | 프로세스 | **작업 종료 대기** |
| 원자 연산 | 없음 | 어디서나 | 단일 변수 증감 |
| RCU | 읽기는 무대기 | — | 읽기 위주 |

**완료 변수 동작 (2023 기출 서술)**

> 어떤 완료 변수에 대하여 **대기하기를 원하는 태스크들은 `wait_for_completion()` 을 호출**한다. 이후 **이벤트가 도착하면 `complete()` 을 호출하여 대기 중인 모든 태스크를 깨운다.**

**인터럽트 문맥에서 mutex 를 쓸 수 없는 이유**: 뮤텍스는 획득 실패 시 잠들 수 있는데, 인터럽트 문맥은 스케줄링될 수 없으므로 시스템이 멈춘다. → **스핀락 계열만 사용**.

## 3. POSIX 스레드(pthread) API — 빈칸 문제 최빈출

```c
#include <pthread.h>

pthread_mutex_t mutex_lock;

void *t_function(void *data)
{
    pthread_mutex_lock(&mutex_lock);      // (C) 획득
    /* critical section */
    pthread_mutex_unlock(&mutex_lock);    // 반환
    return NULL;
}

int main(void)
{
    pthread_t p_thread;
    int a, status;

    pthread_mutex_init(&mutex_lock, NULL);                   // (A) 뮤텍스 초기화
    pthread_create(&p_thread, NULL, t_function, (void *)&a);  // 스레드 생성
    pthread_join(p_thread, (void **)&status);                // (B) 종료 대기
    pthread_mutex_destroy(&mutex_lock);
    return 0;
}
```

| 함수 | 인자 / 역할 |
|---|---|
| `pthread_create(thread, attr, start_routine, arg)` | **thread**: 식별자, **attr**: 특성, **start_routine**: 실행 함수, **arg**: 전달 인자 |
| `pthread_join(th, thread_return)` | 스레드 종료를 기다리고 반환값 수거 |
| `pthread_exit(retval)` | 스레드 자신 종료 |
| `pthread_detach(th)` | 스레드를 분리해 **종료 즉시 스스로 자원 해제**하게 함 |
| `pthread_mutex_init / lock / unlock / destroy` | 뮤텍스 생성·획득·반환·종료 |

> 2018 기출: "POSIX 계열의 thread 생성 함수는?" → **`pthread_create()`** (헤더 `<pthread.h>`, 종료 대기는 `pthread_join()`)

**POSIX 세마포어** (`<semaphore.h>`)

| 함수 | 역할 |
|---|---|
| `sem_init(sem, pshared, value)` | 생성. **pshared=0 이면 스레드 간에만 공유**, value 는 초기값 |
| `sem_wait(sem)` | **획득(P)** — 값 감소, 0이면 대기 |
| `sem_post(sem)` | **반환(V)** — 값 증가 |
| `sem_destroy(sem)` | 자원 해제 |

**커널 스핀락** (`<spinlock.h>`)

| 함수 | 역할 |
|---|---|
| `DEFINE_SPINLOCK(sl)` | 스핀락 생성 |
| `spin_lock_irqsave(sl, flags)` | **인터럽트 상태 저장 후 비활성화**하고 획득 |
| `spin_lock_irq(sl)` | 인터럽트 비활성화 후 획득 |
| `spin_unlock_irqrestore(sl, flags)` | 인터럽트 상태 **복원** 및 해제 |
| `spin_unlock_irq(sl)` | 인터럽트 활성화 및 해제 |

> ISR 과 공유하는 락에 일반 `spin_lock` 만 쓰면 **자기 자신을 기다리는 데드락**이 된다. 반드시 `irqsave` 버전을 쓴다.

## 4. 시스템 콜

<figure><svg viewBox="0 0 640 72" class="fig" role="img" aria-label="시스템 콜 흐름" style="max-width:640px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="8" y="8" width="112" height="56" rx="7"/><text class="bt " x="64" y="33" text-anchor="middle">사용자 프로그램</text><text class="bt sub" x="64" y="49" text-anchor="middle">open()</text><line class="ar " x1="120" y1="36" x2="134" y2="36" marker-end="url(#ah)"/><rect class="bx " x="136" y="8" width="112" height="56" rx="7"/><text class="bt " x="192" y="33" text-anchor="middle">glibc 래퍼</text><text class="bt sub" x="192" y="49" text-anchor="middle">(번호 → 레지스터)</text><line class="ar " x1="248" y1="36" x2="262" y2="36" marker-end="url(#ah)"/><rect class="bx " x="264" y="8" width="112" height="56" rx="7"/><text class="bt " x="320" y="33" text-anchor="middle">SWI/SVC 트랩</text><text class="bt sub" x="320" y="49" text-anchor="middle">사용자→커널 모드</text><line class="ar " x1="376" y1="36" x2="390" y2="36" marker-end="url(#ah)"/><rect class="bx hi" x="392" y="8" width="112" height="56" rx="7"/><text class="bt " x="448" y="33" text-anchor="middle">sys_call_table</text><text class="bt sub" x="448" y="49" text-anchor="middle">[번호] → 함수 주소</text><line class="ar " x1="504" y1="36" x2="518" y2="36" marker-end="url(#ah)"/><rect class="bx " x="520" y="8" width="112" height="56" rx="7"/><text class="bt " x="576" y="33" text-anchor="middle">sys_open()</text><text class="bt sub" x="576" y="49" text-anchor="middle">실행 후 복귀</text></svg><figcaption>시스템 콜 흐름. 사용자 프로그램 → libc 래퍼 → 소프트웨어 인터럽트(ARM: SWI/SVC)로 커널 모드 진입 → 번호로 <b>시스템 콜 테이블(sys_call_table)</b>(2025)에서 함수 주소를 찾아 sys_xxx() 실행.</figcaption></figure>

**정의**: 운영체제가 제공하는 서비스에 대한 **프로그래밍 인터페이스**. 보통 고급 언어로 만들어지며, 직접 호출하기보다 라이브러리(고급 API)를 통해 접근한다.

**시스템 콜 동작 절차**

```
① 유저 프로세스가 라이브러리 함수(fork() 등)를 호출
② 라이브러리가 시스템 콜 번호를 eax 레지스터에 저장하고 0x80 인터럽트 발생
③ 인터럽트 벡터 테이블에서 0x80 을 찾아 시스템 콜 핸들러 주소를 얻음
④ 시스템 콜 테이블에서 번호에 해당하는 함수(sys_fork())를 실행
⑤ 처리 후 사용자 모드로 복귀
```

**시스템 콜 추가 절차 (5단계)**

```
① 시스템 호출 번호 할당
   arch/<ARCH>/include/asm/unistd_32.h  →  #define __NR_newsyscall XXX
② 시스템 호출 테이블 등록
   arch/<ARCH>/kernel/syscall_table_32.S →  .long sys_newsyscall
③ 시스템 콜 헤더 파일 수정
   include/linux/syscalls.h             →  asmlinkage long newsyscall(int i);
④ 시스템 호출 함수 작성 (kernel/ 아래에 구현)
⑤ Makefile 수정 후 커널 전체 리빌드
```

> 2021 기출: `sys_kmemcpy` 함수 호출 형태를 묻는 문제 → `kmemcpy(void *des, void *src, int size)` 처럼 **목적지 → 원본 → 크기** 순서다. `memcpy` 계열은 항상 `dest` 가 먼저다.

## 5. 커널 ↔ 사용자 공간 데이터 전달

| 함수 | 방향 |
|---|---|
| `get_user(x, addr)` | 사용자 → 커널 (단일 값) |
| `put_user(x, addr)` | 커널 → 사용자 (단일 값) |
| **`copy_from_user(to, from, size)`** | **사용자 → 커널** |
| **`copy_to_user(to, from, size)`** | **커널 → 사용자** |

`memcpy` 를 쓰면 안 되는 이유: 사용자 포인터는 유효성을 신뢰할 수 없어 **검증과 페이지 폴트 처리**가 필요하다.

## 6. IPC (프로세스 간 통신)

| 기법 | 특징 |
|---|---|
| **파이프** | 단방향, 부모-자식 등 **혈연 관계** 프로세스 간 |
| **명명 파이프(FIFO)** | 파일 이름을 가져 **무관한 프로세스 간**에도 가능 |
| **메시지 큐** | 구조화된 메시지 단위, 커널이 관리, 타입별 수신 가능 |
| **공유 메모리** | **가장 빠름**(복사 없음), 단 **동기화를 직접** 해야 함 |
| 세마포어 | 데이터가 아닌 **동기화** 수단 |
| 소켓 | 네트워크 포함 범용, 오버헤드 큼 |
| 시그널 | 단순 사건 통지 |

**멀티플렉싱(Multiplexing)**: 프로세스 간 1:1 통신을 지원하는 IPC 방식의 비효율을 개선하여 **다수의 프로세스가 자원(소켓·파일·채널)을 공유**하는 입출력 동기화 기법. (`select`, `poll`, `epoll`)

> **선택 근거 서술**: 대용량 데이터는 **공유 메모리 + 세마포어**, 명령·이벤트 전달은 **메시지 큐**, 단순 스트림은 **파이프**, 원격이면 **소켓**.

## 정리

- **세마포어 = 정수 변수 + P/V 연산, 소유권 없음**. **뮤텍스 = 소유권 있음**(잠근 자만 해제, 우선순위 상속 가능).
- 스핀락 = **바쁜 대기**, ISR 과 공유 시 **`spin_lock_irqsave`**.
- **완료 변수**: `wait_for_completion()` 으로 대기, `complete()` 로 깨움.
- pthread: `create / join / exit / detach`, 뮤텍스 `init / lock / unlock / destroy`.
- POSIX 세마포어: `sem_init / sem_wait(P) / sem_post(V) / sem_destroy`.
- 시스템 콜: 번호 할당 → 테이블 등록 → 헤더 수정 → 함수 작성 → **커널 리빌드**.
- **`copy_from_user`(사용자→커널) / `copy_to_user`(커널→사용자)**.
- IPC: **공유 메모리가 가장 빠르지만 동기화는 직접**, 다중 입출력은 **멀티플렉싱**.
