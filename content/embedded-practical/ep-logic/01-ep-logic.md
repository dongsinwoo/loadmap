---
id: ep-logic
title: "논리회로 · 카르노맵 · 플립플롭"
level: core
minutes: 30
tags: ["조합논리", "순차논리", "카르노맵", "플립플롭", "가산기"]
prereq: [ep-strategy]
summary: "회로 판별·간소화·작도 — 배점 크고 정답이 명확한 영역"
---

## 1. 조합 논리 회로 vs 순차 논리 회로 — 정의 문장 암기

| 구분 | 정의 | 기억 능력 | 대표 소자 |
|---|---|---|---|
| **조합 논리 회로** | 회로의 출력 값이 **입력 값에 의해서만** 정해지는 회로 | 없음 (no state) | AND, OR, NAND, NOR, XOR, XNOR, **가산기/감산기**, 디코더, 인코더, MUX |
| **순차 논리 회로** | 회로의 출력 값이 **입력 값과 내부 상태**에 따라 정해지는 회로 | 있음 | **래치, 플립플롭, 카운터**, 시프트 레지스터 |

> 2015년 기출 그대로: "회로의 출력 값이 입력 값에 의해서만 정해지는 회로를 ( )라고 하며, 기억능력이 없는 no state 회로라고 한다." → **조합논리회로**

## 2. 기본 게이트와 진리표 판별

| 게이트 | 식 | 출력이 1이 되는 조건 |
|---|---|---|
| AND | $Y=AB$ | 모두 1 |
| OR | $Y=A+B$ | 하나라도 1 |
| NAND | $Y=\overline{AB}$ | 모두 1일 때만 0 |
| NOR | $Y=\overline{A+B}$ | 모두 0일 때만 1 |
| **XOR** | $Y=A\oplus B$ | **서로 다를 때** |
| **XNOR** | $Y=\overline{A\oplus B}$ | **서로 같을 때** (일치 회로) |

**진리표를 주고 회로를 묻는 문제 풀이법**

1. 출력이 1인 행을 모두 찾는다 → 최소항(minterm)
2. 패턴을 본다: 입력이 같을 때만 1 → **XNOR**, 다를 때만 1 → **XOR**
3. 출력이 입력 하나의 반대면 → $Y=\overline{A}$ (NOT)

> 2016 기출: 진리표를 주고 "어떤 논리 회로인가?" → $Y=A'$ (NOT)
> 2017 기출: 회로도를 주고 → **XNOR**

**NAND·NOR 는 범용(universal) 게이트**: NAND 만으로 NOT(입력 묶기), AND(NAND+NOT), OR(드모르간)을 모두 만들 수 있다.

**드모르간 정리** — 서술·간소화 모두에 쓰인다.

$$\overline{A\cdot B}=\overline{A}+\overline{B},\qquad \overline{A+B}=\overline{A}\cdot\overline{B}$$

<figure><svg viewBox="0 0 340 170" class="fig" role="img" aria-label="2017년 2번 회로: AND 두 개와 OR 하나, 입력 반전" style="max-width:340px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><polyline class="w " points="22,30 160,30"/><circle class="dot" cx="35" cy="30" r="3.2"/><polyline class="w " points="35,30 35,100 62,100"/><path class="g" d="M60 86l28 14l-28 14z"/><circle class="g" cx="92" cy="100" r="4"/><polyline class="w " points="96,100 130,100 130,120 160,120"/><polyline class="w " points="22,140 72,140"/><circle class="dot" cx="48" cy="140" r="3.2"/><polyline class="w " points="48,140 48,50 160,50"/><path class="g" d="M70 126l28 14l-28 14z"/><circle class="g" cx="102" cy="140" r="4"/><polyline class="w " points="106,140 160,140"/><path class="g" d="M150 20h25a20 20 0 0 1 0 40h-25z"/><path class="g" d="M150 110h25a20 20 0 0 1 0 40h-25z"/><polyline class="w " points="195,40 215,40 215,65 250,65"/><polyline class="w " points="195,130 215,130 215,85 250,85"/><path class="g" d="M240 55q14 20 0 40q32 0 50-20q-18-20-50-20z"/><polyline class="w " points="290,75 322,75"/><text x="8" y="35" text-anchor="start" class="">A</text><text x="8" y="145" text-anchor="start" class="">B</text><text x="326" y="80" text-anchor="start" class="">Y</text></svg><figcaption>2017 기출 회로. 위 AND 는 A·B, 아래 AND 는 입력 앞에 NOT 이 붙어 A′·B′. OR 로 합치면 Y = AB + A′B′ — 두 입력이 같을 때 1 이므로 <b>XNOR(일치 회로)</b>.</figcaption></figure>

## 3. 카르노맵(K-map) 간소화 — 반드시 손으로 연습

<figure><svg viewBox="0 0 420 250" class="fig" role="img" aria-label="카르노맵 묶음" style="max-width:420px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="60" y="26" text-anchor="middle" class="sm">WX＼YZ</text><text x="113" y="42" text-anchor="middle" class="b">00</text><text x="159" y="42" text-anchor="middle" class="b">01</text><text x="205" y="42" text-anchor="middle" class="b">11</text><text x="251" y="42" text-anchor="middle" class="b">10</text><text x="76" y="80" text-anchor="end" class="b">00</text><text x="76" y="126" text-anchor="end" class="b">01</text><text x="76" y="172" text-anchor="end" class="b">11</text><text x="76" y="218" text-anchor="end" class="b">10</text><rect class="cell" x="90" y="52" width="46" height="46"/><text x="113" y="81" text-anchor="middle" class="zero">0</text><rect class="cell" x="136" y="52" width="46" height="46"/><text x="159" y="81" text-anchor="middle" class="one">1</text><rect class="cell" x="182" y="52" width="46" height="46"/><text x="205" y="81" text-anchor="middle" class="one">1</text><rect class="cell" x="228" y="52" width="46" height="46"/><text x="251" y="81" text-anchor="middle" class="zero">0</text><rect class="cell" x="90" y="98" width="46" height="46"/><text x="113" y="127" text-anchor="middle" class="one">1</text><rect class="cell" x="136" y="98" width="46" height="46"/><text x="159" y="127" text-anchor="middle" class="one">1</text><rect class="cell" x="182" y="98" width="46" height="46"/><text x="205" y="127" text-anchor="middle" class="zero">0</text><rect class="cell" x="228" y="98" width="46" height="46"/><text x="251" y="127" text-anchor="middle" class="zero">0</text><rect class="cell" x="90" y="144" width="46" height="46"/><text x="113" y="173" text-anchor="middle" class="one">1</text><rect class="cell" x="136" y="144" width="46" height="46"/><text x="159" y="173" text-anchor="middle" class="one">1</text><rect class="cell" x="182" y="144" width="46" height="46"/><text x="205" y="173" text-anchor="middle" class="one">1</text><rect class="cell" x="228" y="144" width="46" height="46"/><text x="251" y="173" text-anchor="middle" class="one">1</text><rect class="cell" x="90" y="190" width="46" height="46"/><text x="113" y="219" text-anchor="middle" class="zero">0</text><rect class="cell" x="136" y="190" width="46" height="46"/><text x="159" y="219" text-anchor="middle" class="one">1</text><rect class="cell" x="182" y="190" width="46" height="46"/><text x="205" y="219" text-anchor="middle" class="one">1</text><rect class="cell" x="228" y="190" width="46" height="46"/><text x="251" y="219" text-anchor="middle" class="zero">0</text><rect class="grp g1" x="94" y="148" width="176" height="38" rx="14"/><rect class="grp g2" x="98" y="106" width="76" height="76" rx="14"/><path class="grp g3" d="M146 50V88q0 6 6 6H212q6 0 6-6V50"/><path class="grp g3" d="M146 238V200q0-6 6-6H212q6 0 6 6V238"/><text x="294" y="172" text-anchor="start" class="g1t">WX</text><text x="294" y="128" text-anchor="start" class="g2t">XY'</text><text x="294" y="70" text-anchor="start" class="g3t">X'Z (위·아래 연결)</text></svg><figcaption>2022 기출 F(W,X,Y,Z) = Σ(1,3,4,5,9,11,12,13,14,15). 파랑 = WX(행 전체), 보라 = XY′, 초록 = X′Z(맵의 위·아래 끝은 이어져 있다) → <b>F = WX + XY′ + X′Z</b>. 묶음 안에서 값이 바뀌지 않는 변수만 남긴다.</figcaption></figure>

**정의**: 논리 대수에서 **논리식을 도법(그림)에 의해 간소화하는 방법**. 1인 칸(minterm)을 묶어서 표현한다.

**규칙**

1. 인접 칸의 배열은 **그레이 코드 순서**(00, 01, **11, 10**) — 3번째와 4번째가 뒤바뀐다는 점이 핵심
2. 묶음 크기는 $1, 2, 4, 8, 16$ — **2의 거듭제곱**만 가능
3. 묶음이 클수록 좋다. 중복해서 묶어도 된다. 상하·좌우 **끝은 서로 인접**(원통형)
4. 묶음 크기가 2배가 될 때마다 **변수 하나가 소거**된다

$$\text{4변수에서 8칸 묶음} \Rightarrow \text{변수 3개 소거, 1개 남음}$$

**예제 (2022년 기출)**: $WXYZ$ 에서 최소항 $\{1,3,4,5,9,11,12,13,14,15\}$ 를 간소화하라.

```
     YZ→   00   01   11   10
 WX↓
 00        0    1    1    0      (m0,m1,m3,m2)
 01        1    1    0    0      (m4,m5,m7,m6)
 11        1    1    1    1      (m12,m13,m15,m14)
 10        0    1    1    0      (m8,m9,m11,m10)
```

묶음:
- $W X$ (11 행 전체 4칸) → **WX**
- $X\overline{Y}$ (01·11 행의 00,01 열) → **XY'**
- $\overline{X}Z$ (00·10 행의 01,11 열) → **X'Z**

$$\therefore\ F = WX + X\overline{Y} + \overline{X}Z$$

> 답만 쓰지 말고 **맵을 그려서 묶음을 표시**하면 부분점수가 확실하다.

## 4. 가산기 — 작도 문제 최빈출

<figure><svg viewBox="0 0 340 175" class="fig" role="img" aria-label="반가산기: XOR 게이트로 합, AND 게이트로 자리올림" style="max-width:340px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><polyline class="w " points="22,40 135,40"/><circle class="dot" cx="70" cy="40" r="3.2"/><polyline class="w " points="70,40 70,120 140,120"/><polyline class="w " points="22,70 135,70"/><circle class="dot" cx="95" cy="70" r="3.2"/><polyline class="w " points="95,70 95,150 140,150"/><path class="g" d="M125 30q14 20 0 40q32 0 50-20q-18-20-50-20z"/><path class="g nf" d="M118 30q14 20 0 40"/><path class="g" d="M130 110h25a20 20 0 0 1 0 40h-25z"/><polyline class="w " points="175,50 235,50"/><polyline class="w " points="175,130 235,130"/><text x="6" y="45" text-anchor="start" class="">A</text><text x="6" y="75" text-anchor="start" class="">B</text><text x="242" y="55" text-anchor="start" class="">S (합)</text><text x="242" y="135" text-anchor="start" class="">C (자리올림)</text><text x="150" y="22" text-anchor="middle" class="sm">XOR</text><text x="152" y="170" text-anchor="middle" class="sm">AND</text></svg><figcaption>반가산기: 합 S = A⊕B (XOR), 자리올림 C = A·B (AND). 2015·2018 작도 문제는 이 두 게이트만 그리면 된다.</figcaption></figure>

**반가산기(Half Adder)**: 두 비트를 더한다. XOR 1개 + AND 1개.

$$S=A\oplus B,\qquad C=A\cdot B$$

```
 A ──┬───────┐
     │      XOR ──── S (합)
 B ──┼───┬───┘
     │   │
     └───┴── AND ──── C (자리올림)
```

**전가산기(Full Adder)**: 아래 자리 올림 $C_{in}$ 까지 더한다. 반가산기 2개 + OR 1개.

$$S=A\oplus B\oplus C_{in},\qquad C_{out}=AB+C_{in}(A\oplus B)$$

| A | B | Cin | S | Cout |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 0 | 1 |
| 1 | 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 | 1 |

> **리플 캐리 가산기**: 전가산기를 직렬 연결. 자리올림 전파 지연이 비트 수에 비례($O(n)$)하는 것이 단점 → **캐리 예측(Carry Look-Ahead)** 가산기로 개선.

**감산기**: $A-B = A + \overline{B} + 1$ (2의 보수 덧셈). 전가산기에 XOR 로 보수를 취해 가산/감산 겸용 회로를 만든다.

**2025 기출 — NAND 만으로 그린 반가산기**: 게이트 모양만 바꿔 같은 회로를 다시 물었다. NAND 는 **만능 게이트**라 어떤 회로든 NAND 만으로 만들 수 있다.

<figure><svg viewBox="0 0 390 200" class="fig" role="img" aria-label="NAND 게이트 다섯 개로 만든 회로" style="max-width:390px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><polyline class="w " points="22,25 200,25"/><circle class="dot" cx="50" cy="25" r="3.2"/><polyline class="w " points="50,25 50,65 100,65"/><polyline class="w " points="22,135 200,135"/><circle class="dot" cx="65" cy="135" r="3.2"/><polyline class="w " points="65,135 65,85 100,85"/><polyline class="w " points="143,75 165,75"/><circle class="dot" cx="165" cy="75" r="3.2"/><polyline class="w " points="165,75 165,45 200,45"/><polyline class="w " points="165,75 165,115 200,115"/><circle class="dot" cx="165" cy="115" r="3.2"/><polyline class="w " points="165,115 165,160 300,160"/><circle class="dot" cx="280" cy="160" r="3.2"/><polyline class="w " points="280,160 280,180 300,180"/><polyline class="w " points="243,35 265,35 265,70 300,70"/><polyline class="w " points="243,125 265,125 265,90 300,90"/><path class="g" d="M90 55h25a20 20 0 0 1 0 40h-25z"/><circle class="g" cx="139" cy="75" r="4"/><path class="g" d="M190 5h25a20 20 0 0 1 0 40h-25z"/><circle class="g" cx="239" cy="25" r="4"/><path class="g" d="M190 95h25a20 20 0 0 1 0 40h-25z"/><circle class="g" cx="239" cy="115" r="4"/><path class="g" d="M290 60h25a20 20 0 0 1 0 40h-25z"/><circle class="g" cx="339" cy="80" r="4"/><path class="g" d="M290 150h25a20 20 0 0 1 0 40h-25z"/><circle class="g" cx="339" cy="170" r="4"/><polyline class="w " points="343,80 370,80"/><polyline class="w " points="343,170 370,170"/><text x="8" y="30" text-anchor="start" class="">A</text><text x="8" y="140" text-anchor="start" class="">B</text><text x="374" y="85" text-anchor="start" class="">S</text><text x="374" y="175" text-anchor="start" class="">C</text></svg><figcaption>2025 기출 그림. 앞쪽 NAND 4개가 XOR 을 만들어 S 를, 첫 NAND 의 출력(AB)′ 을 NAND 인버터로 한 번 더 뒤집어 C = AB 를 만든다.</figcaption></figure>

> 판별 요령: **입력 2개·출력 2개 → 반가산기, 입력 3개(Cin 포함)·출력 2개 → 전가산기**로 먼저 가정하고, 진리표 한 줄(A = B = 1 → S = 0, C = 1)만 대입해 확인한다.

## 5. 플립플롭 4종 — 정의 문장 그대로 외운다

| 종류 | 동작 | 시험 포인트 |
|---|---|---|
| **RS** | S=1 셋, R=1 리셋 | **S=R=1 은 금지(부정) 상태** |
| **JK** | RS 의 금지 입력을 **토글**로 정의 | J=K=1 → 반전 |
| **D** | 입력 값을 그대로 저장 | **RS 에서 R과 S를 묶고 한쪽에 NOT 게이트 추가** = D FF |
| **T** | T=0 유지, T=1 **토글** | **JK 의 J,K를 묶어 입력으로 받는 구조** |

> 2015 기출: "JK F/F 의 출력 값을 묶어 입력으로 받는 구조로 1이 입력되면 출력 값 반전" → **T 플립플롭**
> 2018 기출: "RS 플립플롭에서 R과 S를 묶고 NOT 게이트를 추가한 플립플롭" → **D 플립플롭**

**래치 vs 플립플롭**: 래치는 **레벨 트리거**(enable 이 유지되는 동안 통과), 플립플롭은 **에지 트리거**(클럭 에지에서만 값을 잡는다).

**타이밍 파라미터**

| 항목 | 의미 |
|---|---|
| **셋업 시간** | 클럭 에지 **이전**에 입력이 안정되어 있어야 하는 시간 |
| **홀드 시간** | 클럭 에지 **이후**에 입력을 유지해야 하는 시간 |
| 전파 지연 $t_{cq}$ | 클럭 에지 → 출력 반영까지 |
| **메타스테이빌리티** | 셋업/홀드 위반 시 출력이 불확정 상태에 머무는 현상 |

$$T_{clk}\ \ge\ t_{cq}+t_{logic}+t_{setup}-t_{skew}$$

> **비동기 입력은 플립플롭 2단(2-FF 동기화기)** 을 거쳐 받는다. 메타스테이빌리티가 후단 논리로 전파되는 것을 막는 표준 기법이다.

<figure><svg viewBox="0 0 520 150" class="fig" role="img" aria-label="플립플롭 변환" style="max-width:520px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="20" width="150" height="110" rx="7"/><text class="bt " x="85" y="56" text-anchor="middle">RS → D</text><text class="bt sub" x="85" y="72" text-anchor="middle">R과 S를 묶고</text><text class="bt sub" x="85" y="88" text-anchor="middle">한쪽에 NOT</text><text class="bt sub" x="85" y="104" text-anchor="middle">(S=D, R=D')</text><rect class="bx hi" x="185" y="20" width="150" height="110" rx="7"/><text class="bt " x="260" y="56" text-anchor="middle">JK → T</text><text class="bt sub" x="260" y="72" text-anchor="middle">J와 K를 묶음</text><text class="bt sub" x="260" y="88" text-anchor="middle">T=1이면 반전</text><text class="bt sub" x="260" y="104" text-anchor="middle">T=0이면 유지</text><rect class="bx " x="360" y="20" width="150" height="110" rx="7"/><text class="bt " x="435" y="56" text-anchor="middle">D 플립플롭</text><text class="bt sub" x="435" y="72" text-anchor="middle">입력을 그대로 저장</text><text class="bt sub" x="435" y="88" text-anchor="middle">(Q⁺ = D)</text><text class="bt sub" x="435" y="104" text-anchor="middle">금지 상태 없음</text></svg><figcaption>변환형 단골 두 개: RS 의 두 입력을 하나로 묶고 한쪽에 NOT → <b>D</b> (2018), JK 의 두 입력을 묶음 → <b>T</b> (2015).</figcaption></figure>

## 6. 카운터와 시프트 레지스터

| 구분 | 특징 |
|---|---|
| **비동기(리플) 카운터** | 앞단 출력이 뒷단 클럭 → 지연 누적, 글리치 발생. 구조 단순 |
| **동기 카운터** | 모든 FF 이 같은 클럭 → 고속에 적합 |
| 시프트 레지스터 | 직렬↔병렬 변환, SISO/SIPO/PISO/PIPO |

$n$개의 플립플롭으로 $2^n$ 진 카운터를 만든다. 10진 카운터는 최소 4개(16 > 10).

## 7. 프로그래머블 논리 소자

| 소자 | 정의 |
|---|---|
| **PLD/CPLD** | AND/OR 게이트 같은 **조합 논리 회로의 집합**과 프로그래머블 인터페이스로 다양한 조합 로직 설계가 가능한 반도체 소자 |
| **FPGA** | **프로그래머블 논리 요소(LUT, 플립플롭)** 와 프로그래밍 가능한 내부 배선이 포함된 반도체 소자 |
| ASIC | 특정 용도로 고정 제작. 대량 생산 시 단가·성능 유리, 수정 불가 |

## 8. 전압·전류 회로 계산 (2020·2023 기출 "probe 전압")

**옴의 법칙** $V=IR$, **분압 법칙**:

$$V_{out}=V_{in}\times\frac{R_2}{R_1+R_2}$$

**예제**: 9V, $R_1=2k\Omega$, $R_2=1k\Omega$ 직렬에서 $R_2$ 양단 전압은?

$$V=9\times\frac{1k}{2k+1k}=3\text{V}$$

- 직렬 합성 $R=R_1+R_2$, 병렬 합성 $R=\dfrac{R_1R_2}{R_1+R_2}$
- 다이오드 전압 강하 약 0.7V, LED 약 2V 를 빼고 계산하는 문제도 나온다.

### 다이오드가 있는 probe 회로 — 기출의 실제 형태

2020·2023 기출 회로는 단순 분압이 아니라 **다이오드 클램프**다.

<figure><svg viewBox="0 0 400 262" class="fig" role="img" aria-label="다이오드 3개가 서로 다른 전압 전원에 연결된 회로" style="max-width:400px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="300" y="18" text-anchor="middle" class="">+10V (V1)</text><polyline class="w " points="300,24 300,50"/><path class="w" d="M300 50l8 4l-16 8l16 8l-16 8l16 8l-16 8l8 4"/><text x="318" y="80" text-anchor="start" class="">R1 10kΩ</text><polyline class="w " points="300,98 300,232"/><circle class="dot hl" cx="300" cy="232" r="5"/><text x="300" y="254" text-anchor="middle" class="hlt">Probe1</text><circle class="dot" cx="300" cy="130" r="3.2"/><polyline class="w " points="300,130 220,130"/><path class="g" d="M220 121L200 130L220 139z"/><line class="w" x1="200" y1="121" x2="200" y2="139"/><polyline class="w " points="200,130 160,130"/><line class="w thick" x1="160" y1="117" x2="160" y2="143"/><line class="w thick" x1="150" y1="124" x2="150" y2="136"/><polyline class="w " points="150,130 60,130"/><text x="155" y="112" text-anchor="middle" class="sm">V2 10V</text><text x="210" y="116" text-anchor="middle" class="sm">S1</text><circle class="dot" cx="300" cy="175" r="3.2"/><polyline class="w " points="300,175 220,175"/><path class="g" d="M220 166L200 175L220 184z"/><line class="w" x1="200" y1="166" x2="200" y2="184"/><polyline class="w " points="200,175 160,175"/><line class="w thick" x1="160" y1="162" x2="160" y2="188"/><line class="w thick" x1="150" y1="169" x2="150" y2="181"/><polyline class="w " points="150,175 60,175"/><text x="155" y="157" text-anchor="middle" class="sm">V3 5V</text><text x="210" y="161" text-anchor="middle" class="sm">S2</text><circle class="dot" cx="300" cy="220" r="3.2"/><polyline class="w " points="300,220 220,220"/><path class="g" d="M220 211L200 220L220 229z"/><line class="w" x1="200" y1="211" x2="200" y2="229"/><polyline class="w " points="200,220 160,220"/><line class="w thick" x1="160" y1="207" x2="160" y2="233"/><line class="w thick" x1="150" y1="214" x2="150" y2="226"/><polyline class="w " points="150,220 60,220"/><text x="155" y="202" text-anchor="middle" class="sm">V4 3V</text><text x="210" y="206" text-anchor="middle" class="sm">S3</text><polyline class="w " points="60,130 60,236"/><line class="w" x1="48" y1="236" x2="72" y2="236"/><line class="w" x1="53" y1="241" x2="67" y2="241"/><line class="w" x1="57" y1="246" x2="63" y2="246"/></svg><figcaption>2020·2023 기출 회로. 정답은 Probe1 = <b>3V</b>.</figcaption></figure>

1. 이상적인 다이오드는 **애노드(삼각형 쪽) 전압 > 캐소드(막대 쪽) 전압**이면 도통하고, 도통하면 양 끝 전압이 같아진다.
2. Probe 노드는 +10V 에서 R1 을 통해 위로 끌려 올라가려 한다.
3. 노드에서 각 전원 쪽으로 다이오드가 걸려 있으므로, 노드 전압이 **가장 낮은 전원(3V)** 을 넘는 순간 그 다이오드가 먼저 켜져 전류가 빠져나간다.
4. 그래서 노드는 **3V 에 고정**되고, 나머지 다이오드는 역방향이 되어 꺼진다.

> **함정**: 가장 큰 전원(10V)을 답으로 쓰지 않는다. "전류가 빠져나갈 수 있는 경로 중 가장 낮은 전압"이 답이다. 실제 실리콘 다이오드라면 순방향 전압 0.7V 를 더해 약 3.7V.

## 정리

- **조합 = 입력만으로 출력 결정(무기억)**, **순차 = 입력 + 내부 상태(기억)**. 정의 문장을 그대로 쓴다.
- 카르노맵: 그레이 코드 순서(00·01·**11·10**), 2의 거듭제곱 묶음, 묶음 2배마다 변수 1개 소거.
- **반가산기 = XOR + AND**, 전가산기 $S=A\oplus B\oplus C_{in}$.
- **T FF = JK 묶음**, **D FF = RS + NOT**, RS 는 (1,1) 금지.
- 셋업/홀드 위반 → **메타스테이빌리티** → 비동기 입력은 **2단 FF**.
- CPLD 는 조합 논리 집합, **FPGA 는 LUT + 플립플롭 + 배선**.
- 분압 $V_{out}=V_{in}R_2/(R_1+R_2)$.
