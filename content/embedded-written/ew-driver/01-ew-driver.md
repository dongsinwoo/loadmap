---
id: ew-driver-basic
title: "디바이스 드라이버 개발"
level: core
minutes: 26
tags: ["드라이버", "커널모듈", "ioctl", "동기화"]
prereq: [ew-porting]
summary: "하드웨어를 파일처럼 다루게 해 주는 번역기"
---

## 1. 드라이버가 왜 필요한가

응용 프로그램이 LED 를 켠다고 하자. 직접 하드웨어 주소에 값을 쓰면 될까?

**안 된다.** 응용 프로그램은 하드웨어에 직접 손대지 못하게 막혀 있다(안 그러면 아무 프로그램이나 시스템을 망가뜨릴 수 있다).

> **드라이버 = 응용 프로그램과 하드웨어 사이의 번역기.**
> 응용은 `write()` 라는 익숙한 함수만 쓰고, 드라이버가 그것을 "이 주소에 이 값을 써라"로 바꿔 준다.

**리눅스의 철학**: 장치도 파일처럼 다룬다.

```c
int fd = open("/dev/mydev", O_RDWR);
write(fd, buf, len);      // LED 켜기
read(fd, buf, len);       // 센서 읽기
close(fd);
```

## 2. 드라이버 3종류

| 종류 | 특징 | 예 |
|---|---|---|
| **문자(character)** | 바이트 단위로 순차 접근 | 시리얼, 센서, LED |
| **블록(block)** | 고정 크기 블록 단위, 버퍼 사용 | SSD, SD카드 |
| **네트워크** | 패킷 단위 | 이더넷, WiFi |

> **네트워크 장치만 `/dev` 에 파일로 안 보인다.** `ls /dev` 해도 eth0 이 없다. 소켓 API 로 접근하기 때문이다. 자주 나오는 문제다.

**주 번호와 부 번호**

```
crw-rw---- 1 root root 4, 64 Jan 1 00:00 /dev/ttyS0
                       ↑  ↑
                    주번호 부번호
```

- **주 번호(major)** = **어떤 드라이버**가 담당하는지
- **부 번호(minor)** = 그 드라이버가 관리하는 **몇 번째 장치**인지

맨 앞 `c` 는 문자 장치, `b` 면 블록 장치다.

## 3. 커널 모듈 만들기

드라이버는 보통 **모듈**로 만든다. 커널을 다시 컴파일하지 않고 필요할 때 붙였다 뗄 수 있다.

```c
#include <linux/module.h>
#include <linux/init.h>

static int __init my_init(void) {
    printk(KERN_INFO "모듈 시작\n");
    return 0;                 // 0을 반환해야 성공
}

static void __exit my_exit(void) {
    printk(KERN_INFO "모듈 종료\n");
}

module_init(my_init);
module_exit(my_exit);
MODULE_LICENSE("GPL");        // 없으면 커널이 오염 경고
MODULE_AUTHOR("name");
```

| 명령 | 하는 일 |
|---|---|
| `insmod mod.ko` | 적재(의존성 처리 안 함) |
| **`modprobe mod`** | 적재(**의존 모듈 자동**) |
| `rmmod mod` | 제거 |
| `lsmod` | 목록 |
| `modinfo mod.ko` | 정보 |
| **`dmesg`** | **printk 출력 확인** |

> 커널에는 `printf` 가 없다. **`printk`** 를 쓰고 결과는 `dmesg` 로 본다. `KERN_INFO`, `KERN_ERR` 같은 로그 레벨을 붙인다.

## 4. 문자 드라이버 만드는 순서

```
① file_operations 구조체 작성 (open/read/write/release/ioctl)
② 장치 번호 등록 (register_chrdev 또는 alloc_chrdev_region)
③ cdev 등록 (cdev_init, cdev_add)
④ 장치 파일 생성 (class_create, device_create)
⑤ 종료 시 위의 역순으로 해제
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

> **해제는 반드시 등록의 역순**이다. 나중에 만든 것부터 지운다. 순서를 뒤집으면 아직 쓰고 있는 자원을 먼저 없애 커널이 죽을 수 있다.

## 5. 사용자 공간과 데이터 주고받기

```c
copy_to_user(user_buf, kernel_buf, size);     // 커널 → 사용자
copy_from_user(kernel_buf, user_buf, size);   // 사용자 → 커널
```

**왜 그냥 포인터로 복사하면 안 되나?**

응용 프로그램이 넘긴 주소가 **진짜 유효한지 알 수 없다.** 일부러 이상한 주소를 넘길 수도 있고, 메모리가 스왑되어 실제로는 없을 수도 있다. 커널이 검증 없이 그 주소를 건드리면 **시스템 전체가 죽는다**.

> `copy_to_user` 는 주소가 올바른지 검사하고, 페이지가 없으면 가져오는 처리까지 해 준다. **반환값은 "복사하지 못한 바이트 수"** 라서 0 이면 성공이다.

## 6. ioctl — 읽기·쓰기로 안 되는 것들

`read`/`write` 로는 "데이터를 주고받는" 것만 된다. 그런데 **"속도를 9600 으로 바꿔줘"** 같은 명령은 어떻게 할까?

```c
long my_ioctl(struct file *f, unsigned int cmd, unsigned long arg) {
    switch (cmd) {
        case MY_LED_ON:  led_on();  break;
        case MY_SET_SPEED: speed = arg; break;
        default: return -EINVAL;
    }
    return 0;
}
```

응용에서는:

```c
ioctl(fd, MY_LED_ON);
ioctl(fd, MY_SET_SPEED, 9600);
```

> **ioctl 은 "기타 명령" 창구**다. 데이터 전송이 아닌 제어·설정에 쓴다.

## 7. 인터럽트 처리 — 짧게, 나머지는 나중에

```c
request_irq(irq_num, my_handler, IRQF_SHARED, "mydev", dev);
free_irq(irq_num, dev);
```

**ISR(인터럽트 서비스 루틴)은 최대한 짧아야 한다.**

왜? ISR 이 도는 동안 **다른 인터럽트가 기다린다.** 오래 걸리면 다른 장치의 신호를 놓친다.

그래서 일을 둘로 나눈다.

| | 상단부(ISR) | 하단부 |
|---|---|---|
| 언제 | 즉시 | 나중에 여유 있을 때 |
| 하는 일 | 하드웨어 확인, 플래그만 설정 | 실제 데이터 처리 |
| 잠들 수 있나 | **불가** | workqueue 만 가능 |

**하단부 종류**

| 방식 | 잠들기 |
|---|---|
| tasklet | **불가**(인터럽트 문맥) |
| **workqueue** | **가능**(프로세스 문맥) |

> **ISR 안에서 절대 하면 안 되는 것**: `sleep`, `mutex_lock`, `copy_to_user`, 오래 걸리는 반복문. 전부 **잠들 수 있는 동작**이라서다. 인터럽트 문맥에서는 잠들면 깨워 줄 사람이 없다.

## 8. 동기화 — 여러 명이 한 자원을 쓸 때

| 기법 | 대기 방식 | ISR 에서 | 특징 |
|---|---|---|---|
| **스핀락** | **계속 확인하며 대기**(바쁜 대기) | 사용 가능 | **짧은 구간**에만 |
| **뮤텍스** | **잠들었다 깨어남** | **사용 불가** | 긴 구간, 소유권 있음 |
| **세마포어** | 잠듦 | 불가 | 자원 개수 관리 |
| 원자 연산 | 대기 없음 | 가능 | 단순 증감 |

**스핀락 vs 뮤텍스 쉽게**

- 스핀락 = **화장실 문 앞에서 계속 손잡이 돌려보며 기다리기**. 금방 나올 거면 이게 빠르다
- 뮤텍스 = **번호표 뽑고 앉아서 기다리기**. 오래 걸릴 거면 이게 낫다

> 스핀락은 기다리는 동안 CPU 를 계속 쓰므로 **짧을 때만** 유리하다. 그리고 **잠들면 절대 안 된다** — 락을 쥔 채 잠들면 다른 CPU 들이 영원히 돌고 있게 된다.

**ISR 과 공유할 때는 `spin_lock_irqsave`**

```c
spin_lock_irqsave(&lock, flags);
/* 짧은 작업 */
spin_unlock_irqrestore(&lock, flags);
```

일반 `spin_lock` 만 쓰면, 락을 잡은 상태에서 인터럽트가 발생해 같은 락을 요구하면 **자기가 자기를 기다리는 상태(데드락)** 가 된다.

## 9. 드라이버 개발 시 주의사항

| 항목 | 이유 |
|---|---|
| 커널 **스택이 작다**(4~8KB) | 큰 지역 배열 금지 → `kmalloc` 사용 |
| 부동소수점 사용 제한 | FPU 문맥 저장이 안 됨 |
| 오류 시 **시스템 전체가 죽음** | 응용은 프로세스만 죽지만 커널은 패닉 |
| `printk` 남발 금지 | 느리고 로그가 넘침 |
| 자원 해제 철저 | 모듈 언로드 시 누수 = 재부팅해야 회수 |

## 정리

- 드라이버는 **응용과 하드웨어 사이의 번역기**. 리눅스는 장치도 파일처럼 다룬다.
- 문자·블록·네트워크 중 **네트워크만 `/dev` 파일이 없다**.
- **주 번호 = 드라이버, 부 번호 = 몇 번째 장치**.
- 커널에서는 `printf` 대신 **`printk`**, 확인은 **`dmesg`**.
- 등록은 순서대로, **해제는 반드시 역순**.
- 사용자 메모리는 반드시 **`copy_to_user`/`copy_from_user`** — 주소 검증 때문.
- **ioctl 은 읽기·쓰기로 안 되는 제어 명령 창구**.
- ISR 은 짧게, 나머지는 **tasklet/workqueue**(workqueue 만 잠들 수 있음).
- **스핀락=짧게·ISR 가능, 뮤텍스=길게·잠듦**. ISR 공유는 `spin_lock_irqsave`.
