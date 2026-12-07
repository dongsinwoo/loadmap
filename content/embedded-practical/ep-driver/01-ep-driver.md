---
id: ep-driver
title: "디바이스 드라이버 작성 — 등록 절차와 커널 API"
level: advanced
minutes: 34
tags: ["디바이스드라이버", "동기화", "커널모듈", "인터럽트"]
prereq: [ep-c]
summary: "드라이버 등록 절차와 동기화 기법 비교는 반드시 나온다"
---

## 1. 디바이스 드라이버 분류

| 종류 | 접근 단위 | 버퍼 | 예 |
|---|---|---|---|
| **문자(character)** | 바이트 스트림 | 없음(직접) | 시리얼, 터미널, 센서 |
| **블록(block)** | 고정 크기 블록 | 버퍼 캐시 | 디스크, SSD |
| **네트워크** | 패킷 | 큐 | 이더넷, WiFi |

문자·블록 장치는 `/dev` 에 파일로 노출되지만 **네트워크 장치는 파일로 표현되지 않는다**(소켓 API 로 접근). 자주 나오는 구분이다.

**주 번호/부 번호**: 주 번호(major)는 드라이버를, 부 번호(minor)는 그 드라이버가 관리하는 개별 장치를 식별한다. `ls -l /dev` 로 확인.

## 2. 문자 디바이스 드라이버 작성 절차

<figure><svg viewBox="0 0 400 324" class="fig" role="img" aria-label="디바이스 드라이버 개발 흐름" style="max-width:400px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="8" width="380" height="32" rx="7"/><text class="bt " x="200" y="29" text-anchor="middle">드라이버 소스 작성 (module_init / module_exit)</text><line class="ar " x1="200" y1="40" x2="200" y2="52" marker-end="url(#ah)"/><rect class="bx " x="10" y="54" width="380" height="32" rx="7"/><text class="bt " x="200" y="75" text-anchor="middle">크로스 컴파일 → .ko 커널 모듈</text><line class="ar " x1="200" y1="86" x2="200" y2="98" marker-end="url(#ah)"/><rect class="bx hi" x="10" y="100" width="380" height="32" rx="7"/><text class="bt " x="200" y="121" text-anchor="middle">insmod (또는 modprobe) → module_init 실행</text><line class="ar " x1="200" y1="132" x2="200" y2="144" marker-end="url(#ah)"/><rect class="bx " x="10" y="146" width="380" height="32" rx="7"/><text class="bt " x="200" y="167" text-anchor="middle">lsmod 로 확인</text><line class="ar " x1="200" y1="178" x2="200" y2="190" marker-end="url(#ah)"/><rect class="bx hi" x="10" y="192" width="380" height="32" rx="7"/><text class="bt " x="200" y="213" text-anchor="middle">mknod /dev/led c 240 0 → 디바이스 파일 생성</text><line class="ar " x1="200" y1="224" x2="200" y2="236" marker-end="url(#ah)"/><rect class="bx " x="10" y="238" width="380" height="32" rx="7"/><text class="bt " x="200" y="259" text-anchor="middle">앱: open() · read() · write() · ioctl()</text><line class="ar " x1="200" y1="270" x2="200" y2="282" marker-end="url(#ah)"/><rect class="bx " x="10" y="284" width="380" height="32" rx="7"/><text class="bt " x="200" y="305" text-anchor="middle">rmmod → module_exit 실행</text></svg><figcaption>드라이버 개발 흐름. insmod 가 module_init 함수를, rmmod 가 module_exit 함수를 부른다. 응용이 접근할 디바이스 파일은 <b>mknod</b> 로 만든다(2024).</figcaption></figure>

```
① file_operations 구조체 정의 (open/read/write/release/ioctl)
② module_init 함수에서 장치 번호 할당
     register_chrdev() 또는 alloc_chrdev_region()
③ cdev 초기화 및 등록 (cdev_init, cdev_add)
④ 장치 파일 생성 (class_create, device_create → udev 자동 생성)
⑤ module_exit 에서 역순으로 해제
     device_destroy → class_destroy → cdev_del → unregister_chrdev_region
```

```c
static struct file_operations fops = {
    .owner   = THIS_MODULE,
    .open    = my_open,
    .read    = my_read,
    .write   = my_write,
    .release = my_release,
    .unlocked_ioctl = my_ioctl,
};
```

> **해제는 반드시 등록의 역순**이다. 순서가 틀리면 커널 패닉이나 자원 누수가 발생한다. 서술형에서 순서를 묻는 경우가 많다.

**커널 ↔ 사용자 공간 데이터 이동**

```c
copy_to_user(user_buf, kernel_buf, count);     // 커널 → 사용자
copy_from_user(kernel_buf, user_buf, count);   // 사용자 → 커널
```

> **직접 포인터 접근이 금지되는 이유**: 사용자 포인터는 유효하지 않을 수 있고(잘못된 주소·스왑아웃), 검증 없이 접근하면 **커널 패닉이나 보안 취약점**이 된다. `copy_*_user` 는 주소 유효성 검사와 페이지 폴트 처리를 함께 수행한다. 최빈출 서술 주제다.

**모듈 명령**: `insmod`(의존성 미처리) / **`modprobe`**(의존성 자동) / `rmmod` / `lsmod` / `modinfo` / `dmesg`(printk 출력 확인)

## 3. 인터럽트 처리 구조

```c
request_irq(irq, handler, IRQF_SHARED, "mydev", dev_id);
free_irq(irq, dev_id);
```

**상단부(top half) / 하단부(bottom half) 분리**

| | 상단부(ISR) | 하단부 |
|---|---|---|
| 실행 시점 | 즉시 | 나중에 |
| 인터럽트 | 해당 IRQ 비활성 | 활성 |
| 잠자기(sleep) | **불가** | tasklet 불가 / workqueue 가능 |
| 역할 | 최소 작업 + 하단부 예약 | 시간 걸리는 처리 |

**하단부 메커니즘**

| 방식 | 컨텍스트 | 잠자기 |
|---|---|---|
| **softirq** | 인터럽트 | 불가 |
| **tasklet** | 인터럽트(softirq 기반) | 불가 |
| **workqueue** | **프로세스** | **가능** |
| threaded IRQ | 커널 스레드 | 가능 |

> **ISR 을 짧게 유지해야 하는 이유**: ISR 실행 중에는 같은(또는 더 낮은 우선순위) 인터럽트가 차단되어 **다른 인터럽트의 지연(latency)이 커지고 최악의 경우 놓친다**. 그래서 ISR 은 하드웨어 확인·플래그 설정·버퍼 저장만 하고 나머지는 하단부로 넘긴다. 이 서술이 매우 자주 나온다.
>
> **ISR 안에서 금지되는 것**: `sleep`, `mutex_lock`, `copy_to_user`, `kmalloc(GFP_KERNEL)`, 긴 루프 — 모두 **잠들 수 있는(blocking) 연산**이기 때문이다.

## 4. 동기화 기법 비교 — 최빈출

| 기법 | 대기 방식 | 컨텍스트 | 소유권 | 용도 |
|---|---|---|---|---|
| **스핀락** | **바쁜 대기** | 인터럽트 가능 | 없음 | **짧은 임계구역**, ISR |
| **뮤텍스** | 잠자기(블록) | 프로세스만 | **있음** | 긴 임계구역 |
| **세마포어** | 잠자기 | 프로세스만 | 없음 | 자원 개수 제한 |
| 완료(completion) | 잠자기 | 프로세스 | — | 작업 종료 대기 |
| **RCU** | 무대기(읽기) | — | — | 읽기 압도적 우세 |
| 원자 연산 | 없음 | 어디서나 | — | 단일 변수 증감 |

**뮤텍스 vs 세마포어 — 서술 포인트**

| | 뮤텍스 | 세마포어(카운팅) |
|---|---|---|
| 값 | 0/1 | 0~N |
| **소유권** | **잠근 스레드만 해제 가능** | 누구나 해제 가능 |
| 목적 | **상호배제** | 자원 개수 관리·**시그널링** |
| 우선순위 상속 | 지원(RT 커널) | 미지원 |

> 이진 세마포어와 뮤텍스는 겉보기 비슷하지만 **소유권**이 결정적 차이다. 소유권이 있어야 **우선순위 상속**으로 우선순위 역전을 해결할 수 있다. ISR 에서 태스크로 신호를 보내는 용도는 소유권이 없는 **세마포어**가 맞다.

**스핀락을 ISR 과 공유할 때**

```c
spin_lock_irqsave(&lock, flags);      // 인터럽트 저장 후 비활성
/* 임계구역 */
spin_unlock_irqrestore(&lock, flags);
```

> 일반 `spin_lock` 만 쓰면, 락을 잡은 상태에서 ISR 이 같은 락을 요구할 때 **자기 자신을 기다리는 데드락**이 된다. 반드시 `irqsave` 버전을 써야 한다 — 실무·시험 공통 함정이다.

**스핀락에서 잠들면 안 되는 이유**: 락을 쥔 채 스케줄아웃되면 다른 CPU 들이 무한정 바쁜 대기하며 시스템이 멈춘다.

## 5. 데드락 4조건과 대책

| 조건 | 설명 | 제거 방법 |
|---|---|---|
| 상호배제 | 자원을 배타적으로 점유 | (제거 어려움) |
| 점유와 대기 | 가진 채로 더 요구 | 한 번에 모두 요청 |
| **비선점** | 강제로 뺏을 수 없음 | 타임아웃, 롤백 |
| **순환 대기** | 원형 대기 사슬 | **락 획득 순서 통일** ★ |

> **실무 표준 해법은 락 순서 규칙**이다. 항상 A→B 순으로만 잠그면 순환이 생길 수 없다. 답안에 이 문장을 반드시 포함한다.

## 6. 메모리 매핑과 I/O

| 방식 | 설명 |
|---|---|
| **메모리 맵 I/O(MMIO)** | 장치 레지스터를 메모리 주소 공간에 매핑. ARM·대부분의 MCU |
| **포트 맵 I/O(PMIO)** | 별도 I/O 주소 공간과 전용 명령(`in`/`out`). x86 |

```c
void __iomem *base = ioremap(phys_addr, size);
val = readl(base + REG_OFFSET);
writel(val, base + REG_OFFSET);
iounmap(base);
```

> **`readl`/`writel` 을 쓰는 이유**: 단순 포인터 접근은 컴파일러 최적화나 CPU 의 명령어 재정렬로 순서가 뒤바뀔 수 있다. 이 함수들은 **메모리 배리어를 포함**해 접근 순서를 보장한다.

**DMA**

- CPU 개입 없이 장치↔메모리 직접 전송 → CPU 부하 감소, 처리량 증가
- **캐시 일관성 문제**: DMA 는 캐시를 우회하므로 CPU 캐시와 실제 메모리가 불일치할 수 있다 → 전송 전후로 캐시 flush/invalidate 필요(`dma_sync_single_for_cpu/device`)
- 물리적으로 연속된 메모리 필요(`dma_alloc_coherent`)

## 7. 커널 vs 사용자 공간

| | 커널 공간 | 사용자 공간 |
|---|---|---|
| 권한 | 특권 모드 | 제한 모드 |
| 주소 공간 | 단일 | 프로세스별 분리 |
| 오류 영향 | **커널 패닉** | 프로세스만 종료 |
| 부동소수 | 제한적 | 자유 |
| 스택 | 작음(4~8KB) | 큼(수 MB) |

> **커널 스택이 작다**는 점이 중요하다. 큰 지역 배열을 선언하면 스택 오버플로로 시스템이 죽는다. 커널 코드에서는 `kmalloc` 을 쓰거나 정적 버퍼를 쓴다.

**시스템 콜 흐름**: 사용자 → 라이브러리 래퍼 → 트랩(soft interrupt) → 커널 모드 전환 → 시스템 콜 테이블 → 핸들러 → 복귀

## 8. 기출 직결 — 드라이버 등록 절차와 함수 이름

**디바이스 드라이버 정의**: 시스템의 하드웨어를 응용 프로그램에서 사용할 수 있도록 제공하는 라이브러리이자 **하드웨어 디바이스를 제어하는 코드**로, 하드웨어와 이를 사용하는 프로그램 사이의 중간 다리 역할을 한다. (2015·2019 기출 단답)

**작성 절차 5단계 (교재/기출 표현 그대로)**

```
① 디바이스 드라이버 이름과 주 번호(Major Number) 결정
② 코어 함수 구현
③ 커널 연계 래퍼 작성
   — file_operations(fops) 구조체의 인터페이스 함수 구현
     open(), release(), read(), write(), ioctl()
   — file_operations 구조체에 인터페이스 함수 등록
④ 커널에 등록 — register_XXXdev() 로 등록하고 insmod 로 적재
⑤ 장치 파일 생성 — mknod 명령으로 디바이스 파일 생성
```

**최소 골격 (빈칸 문제로 자주 나온다)**

```c
#define DEVICE_NAME "MyTestDrv"
int result;

static const struct file_operations fops = {
    .owner   = THIS_MODULE,
    .open    = myDrv_open,
    .release = myDrv_release
};

static int myDrv_init(void)
{
    result = register_chrdev(0, DEVICE_NAME, &fops);   // 0 = 주번호 자동 할당
    printk("device number %d is registered", result);
    return 0;
}

static void myDrv_exit(void)
{
    unregister_chrdev(result, DEVICE_NAME);
}

module_init(myDrv_init);      // 모듈 적재 시 호출
module_exit(myDrv_exit);      // 모듈 해제 시 호출
```

> **2018·2019·2022 반복 출제**: "**register_chrdev() 함수로 커널에 등록하고 request_region() 으로 커널 메모리를 할당받는 리눅스 커널 함수는?**" → **`module_init()`**
>
> `insmod` = 모듈을 커널에 **로드(적재)**, `rmmod` = 해제, `mknod` = **장치 파일 생성**, `printk` = 커널에서의 printf.

**데이터 전송 전용 API — 방향을 헷갈리지 않는다**

| 함수 | 방향 |
|---|---|
| `get_user(x, addr)` | 사용자 → 커널 (단일 값) |
| `put_user(x, addr)` | 커널 → 사용자 (단일 값) |
| `copy_from_user(to, from, size)` | **사용자 → 커널** |
| `copy_to_user(to, from, size)` | **커널 → 사용자** |

> 기억법: **from_user 는 받아오는 것, to_user 는 내보내는 것.** `to` 가 항상 첫 번째 인자다.

**인터럽트 등록 함수 — 인자 4개를 외운다**

```c
int request_irq(unsigned int irq,
                irqreturn_t (*handler)(int, void *, struct pt_regs *),
                unsigned long flags,
                const char *dev_name, void *dev_id);
```

| 인자 | 의미 |
|---|---|
| `irq` | 요청 인터럽트 번호 |
| `handler` | 인터럽트를 처리할 **함수 포인터** |
| `flags` | 인터럽트 관리 옵션 비트 마스크 |
| `dev_name`, `dev_id` | 인터럽트 소유자 정보 문자열과 포인터 |

**flags 종류**: `IRQF_DISABLED`(인터럽트 발생 비활성화), `IRQF_SAMPLE_RANDOM`(난수 발생 엔트로피에 기여), `IRQF_TIMER`(타이머용), **`IRQF_SHARED`**(인터럽트 공유 — 참여하는 **모든 핸들러가 이 옵션을 선택**해야 함).

**해제**: `void free_irq(unsigned int irq, void *dev_id)` — 등록 시의 `dev_id` 를 그대로 넘긴다.

**활성화/비활성화**

| 범위 | 비활성화 | 활성화 |
|---|---|---|
| 모든 인터럽트 | `local_irq_save(flags)`, `local_irq_disable()` | `local_irq_restore(flags)`, `local_irq_enable()` |
| 특정 인터럽트 | `disable_irq(irq)` | `enable_irq(irq)` |

> 2018 기출 빈칸: `retval = ( A )(INT, &interrupt_service_rt, SA_INTERRUPT, "Button_IN", NULL);` → **`request_irq`**

**커널 타이머**: 사용자가 정의한 함수에 사용자가 정의한 매개변수를 넘겨 **사용자가 정의한 시간에 실행하도록 커널에 지시하는 자료 구조체**. 클럭 틱 단위로 함수 실행을 미래의 특정 시간으로 지연시킬 수 있다.

| 함수 | 역할 |
|---|---|
| `init_timer()` | 커널 타이머 구조체 초기화 |
| `add_timer()` | 수행될 함수 등록(타이머 시작) |
| `del_timer()` | 등록된 타이머 제거 |

## 9. Makefile — 드라이버 빌드

```make
<Target>: <Dependencies>
<TAB><Recipe>
```

- **Target**: 최종 생성 파일명 / **Dependencies**: 의존 대상 / **Recipe**: 생성 명령 — **반드시 Tab 들여쓰기**
- 매크로(변수)를 사용할 때는 **`$`** 기호를 쓴다 (`$(CC)`, `$(OBJS)`) — 2016 기출 단답
- 내장 매크로: **`$@`** = 타겟 이름(타겟 오브젝트 파일), **`$^`** = 전체 의존 파일 목록, **`$<`** = 첫 번째 의존 파일

**드라이버 빌드용 컴파일 옵션**

| 옵션 | 의미 |
|---|---|
| `-D` | `#define` 과 같이 선언 정의 |
| `-D__KERNEL__` | 커널의 변수와 함수를 사용한다는 정의 |
| `-DMODULE` | **모듈 형태로 로드되어 사용**한다는 정의 |
| `-W` / `-Wall` | 경고 출력 / 모든 경고 출력 |
| `-I` | include 헤더 디렉터리 지정 |

## 10. 커널 디버깅 옵션 (2018 기출)

| 커널 config | 의미 |
|---|---|
| `CONFIG_DEBUG_KERNEL` | Kernel Debugging — 커널 디버깅 옵션 활성화 |
| `CONFIG_DEBUG_PREEMPT` | Debug preemptible kernel — 선점이 안전하지 않은 경로에서 경고 출력 |
| `CONFIG_DEBUG_KALLSYMS` | Load all symbols for debugging — 빌드 시 커널 심볼 정보 포함 |
| `CONFIG_DEBUG_SPINLOCK_SLEEP` | Sleep inside spinlock checking — **락을 쥔 채 sleep 시도**를 검사 |

## 11. 심볼 공개 — EXPORT_SYMBOL (2025 기출)

커널(또는 모듈) 안의 함수는 **공개(export)하지 않으면 다른 모듈이 호출할 수 없다**. 모듈은 나중에 따로 적재되는 코드라서, 커널이 공개 심볼 표에 올려 둔 함수만 찾아 연결할 수 있기 때문이다.

| 공개 방식 | 호출할 수 있는 쪽 |
|---|---|
| 공개 안 함 | 같은 커널 이미지(또는 같은 모듈) 내부만 |
| `EXPORT_SYMBOL(func)` | **모든** 모듈 |
| `EXPORT_SYMBOL_GPL(func)` | **`MODULE_LICENSE("GPL")` 계열 모듈만** |

<figure><svg viewBox="0 0 470 210" class="fig" role="img" aria-label="EXPORT_SYMBOL 호출 관계" style="max-width:470px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="10" width="200" height="190" rx="7"/><text class="bt " x="110" y="110" text-anchor="middle"></text><text x="110" y="32" text-anchor="middle" class="b">[Kernel]</text><text x="25" y="58" text-anchor="start" class="mono">func1()  ← export 안 함</text><text x="25" y="80" text-anchor="start" class="mono ok">func2()  EXPORT_SYMBOL</text><text x="25" y="102" text-anchor="start" class="mono warn">func3()  EXPORT_SYMBOL_GPL</text><text x="25" y="135" text-anchor="start" class="sm">① func1 ② func2 ③ func3 호출</text><text x="25" y="158" text-anchor="start" class="sm bad">④ func4 호출 (모듈 함수)</text><rect class="bx " x="260" y="10" width="200" height="190" rx="7"/><text class="bt " x="360" y="110" text-anchor="middle"></text><text x="360" y="32" text-anchor="middle" class="b">[Non-GPL 모듈]</text><text x="275" y="58" text-anchor="start" class="mono">func4()  ← export 안 함</text><text x="275" y="100" text-anchor="start" class="sm bad">⑤ func1 호출</text><text x="275" y="122" text-anchor="start" class="sm ok">⑥ func2 호출</text><text x="275" y="144" text-anchor="start" class="sm bad">⑦ func3 호출</text></svg><figcaption>2025 기출 그림. 커널 내부끼리(①②③)는 자유롭게 호출 가능. ④ 커널 → 모듈의 func4: 모듈이 공개하지 않았으므로 오류. ⑤ 모듈 → func1: 공개되지 않음, 오류. ⑥ func2: EXPORT_SYMBOL 이라 가능. ⑦ func3: GPL 전용인데 Non-GPL 모듈이라 오류. 정답 <b>④, ⑤, ⑦</b>.</figcaption></figure>

- 공개된 심볼 목록은 `/proc/kallsyms`(전체 심볼)와 빌드 산출물 `Module.symvers` 에서 볼 수 있다.
- 라이선스를 선언하지 않은 모듈은 커널을 "tainted" 로 표시하고, GPL 전용 심볼을 쓸 수 없다. 모듈에 `MODULE_LICENSE("GPL");` 을 넣는 이유다.
- 모듈 A 가 공개한 함수를 모듈 B 가 쓰면 **A 를 먼저 적재**해야 한다. `modprobe` 는 이 의존 관계(depmod 가 만든 modules.dep)를 보고 순서대로 올린다.

## 정리

- 장치는 **문자·블록·네트워크**, 네트워크는 `/dev` 파일로 표현되지 않는다.
- 드라이버는 `file_operations` 등록 → cdev → 장치 파일, **해제는 역순**.
- 사용자 메모리는 반드시 **`copy_to_user`/`copy_from_user`** 로 접근.
- ISR 은 **짧게** — 인터럽트 지연 때문. 나머지는 **tasklet/workqueue**(workqueue 만 잠들 수 있음).
- 스핀락(바쁜 대기·ISR 가능) vs 뮤텍스(잠자기·**소유권**·우선순위 상속).
- ISR 과 공유하는 스핀락은 **`spin_lock_irqsave`**.
- 데드락은 **락 획득 순서 통일**로 순환 대기를 제거한다.
- MMIO 는 **`readl`/`writel`**(배리어 포함), DMA 는 **캐시 일관성** 처리 필요.
- 등록 5단계: 이름·주번호 → 코어 함수 → **fops 래퍼** → `register_chrdev` + **`module_init()`** → **`mknod`**.
- **`copy_from_user`(사용자→커널) / `copy_to_user`(커널→사용자)**, `to` 가 첫 인자.
- **`request_irq(irq, handler, flags, name, dev_id)`**, 공유는 **`IRQF_SHARED`**, 해제는 `free_irq`.
- 커널 타이머 `init_timer → add_timer → del_timer`.
- Makefile 매크로 기호는 **`$`**, recipe 는 **Tab**, `-D__KERNEL__`·`-DMODULE`.
- 심볼 공개: 안 함(내부만) · **`EXPORT_SYMBOL`(모든 모듈)** · **`EXPORT_SYMBOL_GPL`(GPL 모듈만)** — 2025 ④⑤⑦.
