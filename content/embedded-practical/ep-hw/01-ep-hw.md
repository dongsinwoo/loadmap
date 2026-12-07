---
id: ep-hw
title: "하드웨어 서술형 — 타이밍·주변장치 계산"
level: core
minutes: 28
tags: ["타이머", "보드레이트", "ADC", "논리회로", "계산"]
prereq: [ep-strategy]
summary: "공식을 외우는 게 아니라 유도할 수 있어야 한다"
---

## 1. 타이머 계산 — 최빈출

<figure><svg viewBox="0 0 570 114" class="fig" role="img" aria-label="타이머 구조" style="max-width:570px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="8" y="8" width="116" height="54" rx="7"/><text class="bt " x="66" y="32" text-anchor="middle">시스템 클럭</text><text class="bt sub" x="66" y="48" text-anchor="middle">16 MHz</text><line class="ar " x1="124" y1="35" x2="152" y2="35" marker-end="url(#ah)"/><rect class="bx " x="154" y="8" width="116" height="54" rx="7"/><text class="bt " x="212" y="32" text-anchor="middle">프리스케일러</text><text class="bt sub" x="212" y="48" text-anchor="middle">÷ 64</text><line class="ar " x1="270" y1="35" x2="298" y2="35" marker-end="url(#ah)"/><rect class="bx hi" x="300" y="8" width="116" height="54" rx="7"/><text class="bt " x="358" y="32" text-anchor="middle">카운터</text><text class="bt sub" x="358" y="48" text-anchor="middle">0 → 255 (8비트)</text><line class="ar " x1="416" y1="35" x2="444" y2="35" marker-end="url(#ah)"/><rect class="bx " x="446" y="8" width="116" height="54" rx="7"/><text class="bt " x="504" y="32" text-anchor="middle">오버플로</text><text class="bt sub" x="504" y="48" text-anchor="middle">인터럽트</text><text x="85" y="84" text-anchor="middle" class="sm">62.5 ns</text><text x="231" y="84" text-anchor="middle" class="sm">250 kHz = 4 µs/틱</text><text x="377" y="84" text-anchor="middle" class="sm">4 µs × 256</text><text x="523" y="84" text-anchor="middle" class="sm hlt">= 1.024 ms마다</text></svg><figcaption>예제 1 의 흐름. 클럭을 분주해 틱을 만들고, 카운터가 끝값에 닿을 때마다(오버플로·비교 일치) 인터럽트가 발생한다.</figcaption></figure>

$$f_{timer}=\frac{f_{clk}}{\text{분주비}},\qquad T_{tick}=\frac{1}{f_{timer}}$$

$$T_{overflow}=T_{tick}\times 2^{n}\quad(n\text{비트 타이머})$$

**예제 1**: 16MHz, 분주비 64, 8비트 타이머의 오버플로 주기?

```
f_timer = 16MHz / 64 = 250kHz
T_tick  = 1 / 250kHz = 4μs
T_ovf   = 4μs × 256 = 1024μs ≈ 1.024ms
```

**예제 2**: 16MHz, 분주비 256 으로 **10ms 주기 인터럽트**를 만들려면 비교값(CTC 모드)은?

```
f_timer = 16MHz / 256 = 62.5kHz
T_tick  = 16μs
필요 틱 = 10ms / 16μs = 625
OCR = 625 - 1 = 624      ← 0부터 세므로 1을 뺀다
```

> **`-1` 을 빼먹는 것이 최다 실수**다. 0 부터 시작해 비교값에 도달하면 매치가 발생하므로 실제 카운트 수는 `OCR+1` 이다.

**PWM 듀티**

$$\text{듀티}(\%)=\frac{OCR+1}{TOP+1}\times100$$

## 2. 보드레이트 (UART)

<figure><svg viewBox="0 0 560 166" class="fig" role="img" aria-label="UART 프레임" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><polyline class="w thick" points="20,40 70,40 70,76 114,76 114,40 158,40 158,76 202,76 202,40 246,40 246,76 290,76 290,40 334,40 334,76 378,76 378,40 422,40 422,76 466,76 466,40 510,40 550,40"/><text x="20" y="32" text-anchor="start" class="sm">Idle (High)</text><line class="w dash" x1="70" y1="34" x2="70" y2="110" style="opacity:.35"/><rect class="bx hi" x="72" y="88" width="40" height="24" rx="5"/><text x="92" y="105" text-anchor="middle" class="sm">Start</text><line class="w dash" x1="114" y1="34" x2="114" y2="110" style="opacity:.35"/><rect class="bx " x="116" y="88" width="40" height="24" rx="5"/><text x="136" y="105" text-anchor="middle" class="sm">D0</text><line class="w dash" x1="158" y1="34" x2="158" y2="110" style="opacity:.35"/><rect class="bx " x="160" y="88" width="40" height="24" rx="5"/><text x="180" y="105" text-anchor="middle" class="sm">D1</text><line class="w dash" x1="202" y1="34" x2="202" y2="110" style="opacity:.35"/><rect class="bx " x="204" y="88" width="40" height="24" rx="5"/><text x="224" y="105" text-anchor="middle" class="sm">D2</text><line class="w dash" x1="246" y1="34" x2="246" y2="110" style="opacity:.35"/><rect class="bx " x="248" y="88" width="40" height="24" rx="5"/><text x="268" y="105" text-anchor="middle" class="sm">D3</text><line class="w dash" x1="290" y1="34" x2="290" y2="110" style="opacity:.35"/><rect class="bx " x="292" y="88" width="40" height="24" rx="5"/><text x="312" y="105" text-anchor="middle" class="sm">D4</text><line class="w dash" x1="334" y1="34" x2="334" y2="110" style="opacity:.35"/><rect class="bx " x="336" y="88" width="40" height="24" rx="5"/><text x="356" y="105" text-anchor="middle" class="sm">D5</text><line class="w dash" x1="378" y1="34" x2="378" y2="110" style="opacity:.35"/><rect class="bx " x="380" y="88" width="40" height="24" rx="5"/><text x="400" y="105" text-anchor="middle" class="sm">D6</text><line class="w dash" x1="422" y1="34" x2="422" y2="110" style="opacity:.35"/><rect class="bx " x="424" y="88" width="40" height="24" rx="5"/><text x="444" y="105" text-anchor="middle" class="sm">D7</text><line class="w dash" x1="466" y1="34" x2="466" y2="110" style="opacity:.35"/><rect class="bx hi" x="468" y="88" width="40" height="24" rx="5"/><text x="488" y="105" text-anchor="middle" class="sm">Stop</text><line class="w dash" x1="510" y1="34" x2="510" y2="110" style="opacity:.35"/><text x="290" y="136" text-anchor="middle" class="sm">데이터 0x55 를 LSB(D0)부터 전송 · 8N1 = 시작 1 + 데이터 8 + 정지 1 = 10비트</text><text x="290" y="154" text-anchor="middle" class="sm hlt">1비트 시간 = 1 / 보레이트 → 9600 bps 면 약 104 µs, 한 문자 ≈ 1.04 ms</text></svg><figcaption>UART 프레임(8N1). 평소 High, 시작 비트(0)로 동기를 맞추고 LSB 부터 8비트, 정지 비트(1)로 끝난다. 그래서 1바이트 = 10비트 시간.</figcaption></figure>

$$UBRR=\frac{f_{osc}}{16\times \text{baud}}-1\qquad(\text{일반 모드})$$

$$UBRR=\frac{f_{osc}}{8\times \text{baud}}-1\qquad(\text{2배속 U2X})$$

**예제**: 16MHz, 9600bps →

$$UBRR=\frac{16{,}000{,}000}{16\times9600}-1=104.17-1\approx103$$

**오차율 계산**

$$\text{실제 baud}=\frac{16{,}000{,}000}{16\times(103+1)}=9615.4$$
$$\text{오차}=\frac{9615.4-9600}{9600}\times100=0.16\%$$

> **오차 2% 이내여야 통신이 안정적**이다. 그래서 11.0592MHz 같은 어중간한 크리스털을 쓴다 — 정수로 딱 떨어져 오차 0% 가 되기 때문이다. 이 이유를 묻는 서술형이 자주 나온다.

**전송 시간**: 8N1(시작1+데이터8+정지1=10비트) 기준

$$T_{byte}=\frac{10}{\text{baud}},\qquad 9600\text{bps} \to 1.042\text{ms/byte}$$

## 3. ADC 계산

$$\text{분해능}=\frac{V_{ref}}{2^n},\qquad \text{ADC 값}=\frac{V_{in}}{V_{ref}}\times(2^n-1)$$

**예제**: $V_{ref}=5V$, 10비트 ADC

```
분해능 = 5V / 1024 = 4.88mV
V_in = 2.5V → ADC = (2.5/5) × 1023 ≈ 512
```

**변환 시간**: ADC 클럭은 보통 50~200kHz 여야 최대 정밀도가 나온다. 단일 변환은 약 13 ADC 클럭.

$$f_{ADC}=\frac{16MHz}{128}=125kHz,\quad T_{conv}=\frac{13}{125kHz}=104\mu s$$

**SNR/유효비트**: $\text{SQNR}\approx6.02n+1.76$ dB → 10비트면 약 62dB.

## 4. 논리회로

**조합회로 설계 절차**: 진리표 → 카르노맵 → 간소화 → 게이트 구현

| 소자 | 기능 |
|---|---|
| 인코더 | $2^n$ → $n$ (우선순위 인코더가 실용적) |
| 디코더 | $n$ → $2^n$ (주소 디코딩) |
| 멀티플렉서 | $2^n$ 입력 중 1 선택 |
| 디멀티플렉서 | 1 → $2^n$ 분배 |
| 비교기, 가산기 | |

**순서회로**

| 플립플롭 | 특성 |
|---|---|
| SR | 금지 상태(1,1) 존재 |
| **D** | $Q_{next}=D$, 가장 널리 사용 |
| JK | 토글 기능(1,1)=반전 |
| T | 토글 전용 |

**타이밍 파라미터**

| 항목 | 의미 |
|---|---|
| **셋업 시간** | 클럭 에지 **전**에 입력이 안정해야 하는 시간 |
| **홀드 시간** | 클럭 에지 **후**에 유지해야 하는 시간 |
| 전파지연 | 입력 변화 → 출력 반영 |
| **메타스테이빌리티** | 셋업/홀드 위반 시 불확정 상태 |

> **비동기 신호를 받을 때는 플립플롭 2단(2-FF synchronizer)** 을 거쳐야 한다. 메타스테이빌리티가 후단으로 전파되는 것을 막는 표준 기법이며 서술형으로 자주 나온다.

**최대 동작 주파수**

$$T_{clk}\ \ge\ t_{cq}+t_{logic}+t_{setup}-t_{skew}$$

## 5. 주변장치 인터페이스 비교

| | UART | SPI | I2C |
|---|---|---|---|
| 선 수 | 2(TX/RX) | 4(MOSI/MISO/SCK/SS) | **2(SDA/SCL)** |
| 동기 | 비동기 | 동기 | 동기 |
| 속도 | 낮음(~1Mbps) | **높음(10Mbps+)** | 중간(100k/400k/3.4M) |
| 다중 장치 | 1:1 | SS 핀마다 | **주소로 구분(7/10비트)** |
| 전이중 | 가능 | **가능** | 불가(반이중) |
| 클럭 공유 | 없음(보드레이트 일치 필요) | 있음 | 있음 |
| 풀업 저항 | 불필요 | 불필요 | **필요(오픈 드레인)** |

> **선택 기준 서술**: 장치가 많고 선을 아껴야 하면 **I2C**(센서), 고속 전송이 필요하면 **SPI**(디스플레이·플래시), 장거리·PC 통신이면 **UART**(+RS-232/485).

## 6. 메모리와 주소 계산

$$\text{주소 비트 수}=\log_2(\text{용량})$$

**예제**: 1KB SRAM → $2^{10}$ → 주소선 10개
**예제**: 16비트 주소 버스 → $2^{16}=64$KB 접근 가능

**메모리 종류**

| 종류 | 휘발성 | 특징 |
|---|---|---|
| SRAM | 휘발성 | 빠름, 비쌈, 캐시 |
| DRAM | 휘발성 | **리프레시 필요**, 대용량 |
| ROM/PROM | 비휘발 | 1회 기록 |
| EEPROM | 비휘발 | **바이트 단위** 재기록 |
| **Flash** | 비휘발 | **블록 단위 소거**, 코드 저장 |

> **Flash 는 블록 단위로만 지울 수 있다** — 1바이트만 바꾸려 해도 블록 전체를 읽고·지우고·다시 써야 한다. 쓰기 횟수 제한(10만 회 수준)과 함께 서술형 단골이다.

## 7. 전력 계산

$$P=V\times I,\qquad E=P\times t$$

**배터리 수명**: $\text{수명(h)}=\frac{\text{배터리 용량(mAh)}}{\text{평균 소비전류(mA)}}$

**평균 전류(듀티 사이클)**

$$I_{avg}=I_{active}\times D+I_{sleep}\times(1-D)$$

**예제**: 활성 20mA(1초), 슬립 10μA(59초), 2000mAh 배터리

```
D = 1/60 = 0.0167
I_avg = 20 × 0.0167 + 0.01 × 0.983 = 0.334 + 0.0098 ≈ 0.344mA
수명 = 2000 / 0.344 ≈ 5814시간 ≈ 242일
```

> **저전력 설계의 핵심은 슬립 비율**이다. 활성 전류를 절반으로 줄이는 것보다 **깨어 있는 시간을 절반으로 줄이는 것**이 훨씬 효과적임을 이 계산이 보여준다.

## 정리

- 타이머: $f_{clk}/\text{분주비}$ → 틱 → $\times2^n$. **CTC 비교값은 $-1$**.
- UART: $UBRR=f_{osc}/(16\cdot baud)-1$, **오차 2% 이내**. 11.0592MHz 를 쓰는 이유.
- ADC: 분해능 $V_{ref}/2^n$, 값 $=(V_{in}/V_{ref})\times(2^n-1)$.
- **셋업/홀드 위반 → 메타스테이빌리티** → 비동기 입력은 **2단 FF 동기화**.
- UART/SPI/I2C 는 **선 수·속도·다중장치**로 비교한다. I2C 는 **풀업 필요**.
- **Flash 는 블록 단위 소거**, EEPROM 은 바이트 단위.
- 배터리 수명은 **듀티 사이클**이 지배한다.
