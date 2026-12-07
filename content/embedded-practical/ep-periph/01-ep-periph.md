---
id: ep-periph
title: "GPIO · I2C/SPI · 센서 프로그래밍"
level: core
minutes: 26
tags: ["GPIO", "I2C", "SPI", "UART", "SCON", "ADC"]
prereq: [ep-strategy]
summary: "레지스터 이름과 신호선 이름이 곧 답이다"
---

## 1. GPIO

**정의**: IC 칩의 핀을 **입력과 출력 또는 특정 기능 수행이 모두 가능하도록 설계된 방식**으로, 개발자가 해당 핀의 용도를 다양하게 변경하여 활용할 수 있는 확장 기술.

**GPIO 제어 레지스터 (PXA 계열 명칭 — 기출 출제 범위)**

| 레지스터 | 이름 | 기능 |
|---|---|---|
| **GPDR** | GPIO Direction Register | 해당 핀의 방향을 **입력/출력으로 설정** |
| **GPLR** | GPIO Level Register | 핀의 전압이 Low 인지 High 인지 **검출(Read Only)** |
| **GPSR** | GPIO Set Register | 출력으로 사용할 때 **High(1)로 설정**. 0 을 쓴 비트는 이전 상태 유지 |
| **GPCR** | GPIO Clear Register | 출력으로 사용할 때 **Low(0)로 설정**. 0 을 쓴 비트는 이전 상태 유지 |
| **GPER** | GPIO Rising-Edge Register | **상승 에지** 검출 허가 (Low→High 시 검출 비트 1) |
| **GFER** | GPIO Falling-Edge Register | **하강 에지** 검출 허가 (High→Low 시 검출 비트 1) |
| **GEDR** | GPIO Edge Detect Status Register | GPER/GFER 설정에 따라 **천이 발생 여부를 표시** |
| **GAFR** | GPIO Alternate Function Register | 다수의 기능을 가진 핀을 **다른 특정 기능으로 변경** |

> **Set/Clear 레지스터가 따로 있는 이유**: 읽기-수정-쓰기(read-modify-write) 없이 원하는 비트만 원자적으로 바꿀 수 있어, 인터럽트 중에도 안전하고 빠르다. 서술형 가점 포인트다.

**C 로 GPIO 제어하기**

```c
#define GPIO_BASE   0x40020000
#define GPDR   (*(volatile uint32_t *)(GPIO_BASE + 0x00))
#define GPSR   (*(volatile uint32_t *)(GPIO_BASE + 0x08))
#define GPCR   (*(volatile uint32_t *)(GPIO_BASE + 0x0C))

GPDR |=  (1U << 5);      // 5번 핀 출력으로
GPSR  =  (1U << 5);      // 5번 핀 High
GPCR  =  (1U << 5);      // 5번 핀 Low
```

> 2019 기출: "0x8000020 번지의 8bit LED 를 0x00~0xFF 까지 순차 점등, 9번째 비트가 1이면 Enable" 형태의 ARM 어셈블리/C 작성 문제. 아래 어셈블리 골격을 외워 두면 부분점수를 받는다.

```armasm
        LDR   r0, =0x08000020     @ LED 레지스터 주소
        MOV   r1, #0              @ 카운터 = 0
loop:
        ORR   r2, r1, #0x100      @ 9번째 비트(bit8) = 1 → Enable
        STR   r2, [r0]            @ 레지스터에 출력
        ADD   r1, r1, #1
        CMP   r1, #0x100          @ 0xFF 까지
        BNE   loop
```

<figure><svg viewBox="0 0 420 170" class="fig" role="img" aria-label="풀업 저항 회로" style="max-width:420px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="70" y="18" text-anchor="middle" class="">Vcc</text><polyline class="w " points="70,24 70,40"/><path class="w" d="M70 40l8 4l-16 8l16 8l-16 8l16 8l-16 8l8 4"/><text x="88" y="70" text-anchor="start" class="sm">풀업 저항</text><polyline class="w " points="70,88 70,110"/><circle class="dot" cx="70" cy="110" r="3.2"/><polyline class="w " points="20,110 160,110"/><text x="165" y="114" text-anchor="start" class="sm hlt">MCU 입력 핀 → 평소 HIGH</text><polyline class="w " points="70,110 70,125"/><path class="w" d="M70 125l18-10"/><text x="96" y="128" text-anchor="start" class="sm">스위치</text><polyline class="w " points="70,138 70,150"/><line class="w" x1="58" y1="150" x2="82" y2="150"/><line class="w" x1="63" y1="155" x2="77" y2="155"/><line class="w" x1="67" y1="160" x2="73" y2="160"/><text x="165" y="145" text-anchor="start" class="sm">스위치를 누르면 GND와 연결 → LOW</text></svg><figcaption>풀업 저항(2024 기출): 입력 핀과 +Vcc 사이에 달아 평소 HIGH 로 유지한다. 아무 데도 연결되지 않은 핀(플로팅)은 값이 흔들리기 때문. GND 쪽에 달면 풀다운. I2C 같은 오픈 드레인 버스는 풀업이 필수다.</figcaption></figure>

## 2. I2C — 2선

<figure><svg viewBox="0 0 640 170" class="fig" role="img" aria-label="I2C 버스" style="max-width:640px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><line class="w thick" x1="20" y1="40" x2="520" y2="40"/><line class="w thick" x1="20" y1="70" x2="520" y2="70"/><text x="525" y="44" text-anchor="start" class="sm">SDA (데이터)</text><text x="525" y="74" text-anchor="start" class="sm">SCL (클럭)</text><rect class="bx hi" x="40" y="110" width="110" height="46" rx="7"/><text class="bt " x="95" y="130" text-anchor="middle">마스터</text><text class="bt sub" x="95" y="146" text-anchor="middle">(MCU)</text><polyline class="w " points="80,40 80,110"/><polyline class="w " points="110,70 110,110"/><circle class="dot" cx="80" cy="40" r="3.2"/><circle class="dot" cx="110" cy="70" r="3.2"/><rect class="bx " x="200" y="110" width="110" height="46" rx="7"/><text class="bt " x="255" y="130" text-anchor="middle">슬레이브</text><text class="bt sub" x="255" y="146" text-anchor="middle">주소 0x48</text><polyline class="w " points="240,40 240,110"/><polyline class="w " points="270,70 270,110"/><circle class="dot" cx="240" cy="40" r="3.2"/><circle class="dot" cx="270" cy="70" r="3.2"/><rect class="bx " x="360" y="110" width="110" height="46" rx="7"/><text class="bt " x="415" y="130" text-anchor="middle">슬레이브</text><text class="bt sub" x="415" y="146" text-anchor="middle">주소 0x68</text><polyline class="w " points="400,40 400,110"/><polyline class="w " points="430,70 430,110"/><circle class="dot" cx="400" cy="40" r="3.2"/><circle class="dot" cx="430" cy="70" r="3.2"/></svg><figcaption>I2C: 두 선(SDA 데이터, SCL 클럭)에 여러 장치를 매달고 7비트 주소로 구분한다. 동기식·반이중.</figcaption></figure>

**정의**: Inter-Integrated Circuit. **두 가닥의 신호선만으로 연결하여 동작하는 양방향 직렬 버스 규격**. 필립스가 저비용으로 많은 장치를 연결할 목적으로 개발.

| 신호선 | 이름 | 역할 |
|---|---|---|
| **SCL** | Serial Clock Line | 마스터와 슬레이브 간 **클럭을 맞춰** 데이터를 송수신하게 하는 **단방향** 신호선 |
| **SDA** | Serial Data Line | 전달하고자 하는 **데이터**를 전송하는 **양방향** 신호선 |

- 마스터(MCU) ↔ 슬레이브(주변장치), **7비트(또는 10비트) 주소로 슬레이브 구분**
- **오픈 드레인**이므로 **풀업 저항 필수**
- 반이중(half-duplex), 표준 100kbps / 고속 400kbps / 초고속 3.4Mbps
- 통신 절차: START → 슬레이브 주소 + R/W → ACK → 데이터 → ACK → STOP

## 3. SPI — 4선

<figure><svg viewBox="0 0 560 190" class="fig" role="img" aria-label="SPI 4선" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="20" y="20" width="120" height="150" rx="7"/><text class="bt " x="80" y="100" text-anchor="middle">마스터</text><rect class="bx " x="420" y="20" width="120" height="150" rx="7"/><text class="bt " x="480" y="100" text-anchor="middle">슬레이브</text><line class="ar " x1="140" y1="45" x2="418" y2="45" marker-end="url(#ah)"/><text x="280" y="39" text-anchor="middle" class="sm">SCLK (클럭)</text><line class="ar " x1="140" y1="80" x2="418" y2="80" marker-end="url(#ah)"/><text x="280" y="74" text-anchor="middle" class="sm">MOSI (마스터→슬레이브)</text><line class="ar " x1="420" y1="115" x2="142" y2="115" marker-end="url(#ah)"/><text x="280" y="109" text-anchor="middle" class="sm">MISO (슬레이브→마스터)</text><line class="ar " x1="140" y1="150" x2="418" y2="150" marker-end="url(#ah)"/><text x="280" y="144" text-anchor="middle" class="sm">CS / SS (칩 선택, Low 활성)</text></svg><figcaption>SPI 4선(2025 기출): SCLK · MOSI · MISO · CS(SS). 데이터 선이 방향별로 따로 있어 전이중이고, 슬레이브마다 CS 선이 하나씩 필요하다.</figcaption></figure>

**정의**: Serial Peripheral Interface. **네 가닥의 신호선으로 동작하는 양방향 직렬 버스 규격**. 모토롤라가 개발했으며 **전이중(Full Duplex)** 동기 통신이 가능하다.

| 신호선 | 역할 |
|---|---|
| **SCLK** | 동기용 클럭 (마스터 → 슬레이브, 단방향) |
| **MOSI** | Master Output Slave Input — 마스터가 SCLK 에 맞춰 출력 |
| **MISO** | Master Input Slave Output — 마스터가 입력받음 |
| **SS(CS)** | Slave Select — 슬레이브를 활성화. **슬레이브마다 1개 필요** |

**I2C vs SPI vs UART 비교표 — 서술형에 그대로 쓴다**

| | UART | SPI | I2C |
|---|---|---|---|
| 선 수 | 2 (TX/RX) | **4** (MOSI/MISO/SCK/SS) | **2** (SDA/SCL) |
| 동기 여부 | 비동기 | 동기 | 동기 |
| 속도 | 낮음(~1Mbps) | **높음(10Mbps+)** | 중간 |
| 다중 장치 | 1:1 | SS 핀마다 추가 | **주소로 구분** |
| 전이중 | 가능 | **가능** | 불가(반이중) |
| 풀업 저항 | 불필요 | 불필요 | **필요(오픈 드레인)** |

> **선택 근거 서술**: 장치가 많고 배선을 아껴야 하면 **I2C**(센서), 고속 전송이면 **SPI**(디스플레이·플래시), 장거리·PC 연결이면 **UART**(+RS-232/485).

## 4. UART 와 8051 SCON 레지스터

**UART 프레임**: 시작 비트 1 + 데이터 8 + (패리티) + 정지 1 → 8N1 이면 **1바이트당 10비트**.

$$UBRR=\frac{f_{osc}}{16\times \text{baud}}-1$$

**8051 시리얼 포트 — SCON(Serial port Control Register)** 비트 구성

| 비트 | 의미 |
|---|---|
| SM0, SM1 | **동작 모드 설정** 비트 |
| SM2 | 모드 1·2·3 에서 인터럽트 발생 시점 설정 |
| REN | **수신 Enable** 비트 |
| TB8 | 송신할 **9번째 비트** |
| RB8 | 수신한 **9번째 비트** |
| TI | 1문자 송신 완료(송신부 empty)되면 1로 세트 |
| RI | 1문자 수신 완료(수신 준비)되면 1로 세트 |

> TI/RI 는 **소프트웨어가 직접 클리어**해야 한다. 이를 빠뜨리면 인터럽트가 반복 발생한다.

## 5. ADC 와 센서 프로그래밍

$$\text{분해능}=\frac{V_{ref}}{2^n},\qquad \text{ADC 값}=\frac{V_{in}}{V_{ref}}\times(2^n-1)$$

**예제**: $V_{ref}=5$V, 10비트 → 분해능 $5/1024=4.88$mV. $V_{in}=2.5$V → 약 512.

**센서 측정값을 읽는 과정 (절차 나열형)**

```
① 센서 관련 초기 선언 (핀·레지스터 정의)
② ADC 초기화 및 분주비 설정
③ 송수신 모드 설정 (동기/비동기, 데이터 사이즈)
④ 송수신 속도 설정
⑤ 센서 값 읽기 (변환 완료 대기 후 값 추출)
⑥ 수신 데이터 처리 및 종료
```

**샘플링 정리(나이퀴스트)**: $f_s \ge 2f_{max}$ 를 만족해야 원신호를 복원할 수 있고, 위반하면 **에일리어싱**이 발생한다. 그래서 ADC 앞단에 **안티 에일리어싱 저역통과 필터**를 둔다.

## 6. PWM 과 타이머

$$\text{듀티}(\%)=\frac{t_{on}}{T}\times100,\qquad V_{avg}=V_{cc}\times D$$

- 모터 속도·LED 밝기는 **듀티비**로 제어한다(주파수가 아니다)
- 주파수는 가청 소음·리플에 영향을 주므로 보통 고정
- 타이머 오버플로 주기: $T=\dfrac{\text{분주비}}{f_{clk}}\times 2^n$, CTC 비교값은 **필요 틱 수 $-1$**

## 7. 워치독 타이머

**정의**: 프로그램 및 프로세스가 멈췄을 때(무한루프·행) **강제로 시스템을 리셋시키는 기능**.

```c
wdt_enable(WDTO_2S);
while (1) {
    do_work();
    wdt_reset();     // 정상 동작 중임을 알림(kick)
}
```

> 여러 태스크가 각자 kick 하면 한 태스크가 죽어도 리셋이 걸리지 않는다. **모든 태스크의 생존 플래그를 확인한 뒤 한 곳에서만 kick** 하는 것이 올바른 설계다.

## 정리

- GPIO 레지스터 8종: **GPDR(방향)·GPLR(레벨)·GPSR(세트)·GPCR(클리어)·GPER/GFER(에지)·GEDR(검출상태)·GAFR(대체기능)**.
- **I2C = SCL/SDA 2선, 주소로 구분, 풀업 필요**. **SPI = SCLK/MOSI/MISO/SS 4선, 전이중**.
- 8051 **SCON**: SM0·SM1(모드), REN(수신허가), TB8/RB8(9번째 비트), TI/RI(완료 플래그).
- ADC 분해능 $V_{ref}/2^n$, 센서 읽기 6단계 절차.
- PWM 은 **듀티비**로 제어, 나이퀴스트 $f_s\ge 2f_{max}$.
- **워치독 = 멈춘 시스템 강제 리셋**, kick 은 한 곳에서.
