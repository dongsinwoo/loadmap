---
id: ep-asm
title: "ARM 어셈블리 — 빈칸 채우기 · 코드 추적"
level: core
minutes: 35
tags: ["ARM", "어셈블리", "LDR/STR", "STMFD", "CPSR", "메모리 맵 I/O"]
prereq: [ep-arch]
summary: "2019·2021·2024·2025 매년 1~2문항 — 명령어 15개와 빈칸 찾는 법이면 풀린다"
---

> **출제 현황**: 2019 LED 빈칸 → 2021 워치독 빈칸 → 2024 LED·워치독 **재출제** → 2025 STMFD 스택, post-index 루프 추적. 코드는 짧고 패턴은 몇 개뿐이다. 이 챕터의 코드 세 개(LED·워치독·배열 합)를 손으로 따라 쓰면 된다.

## 1. 레지스터와 CPSR

<figure><svg viewBox="0 0 630 248" class="fig" role="img" aria-label="ARM 레지스터와 CPSR" style="max-width:630px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="110" y="18" text-anchor="middle" class="b">범용 레지스터 (32비트 × 16)</text><rect class="bx ok" x="20" y="30" width="90" height="26" rx="5"/><text x="65" y="48" text-anchor="middle" class="b">r0 – r3</text><text x="120" y="48" text-anchor="start" class="sm">인자 · 반환값</text><rect class="bx " x="20" y="60" width="90" height="26" rx="5"/><text x="65" y="78" text-anchor="middle" class="b">r4 – r10</text><text x="120" y="78" text-anchor="start" class="sm">범용 (값 보존)</text><rect class="bx " x="20" y="90" width="90" height="26" rx="5"/><text x="65" y="108" text-anchor="middle" class="b">r11 (fp)</text><text x="120" y="108" text-anchor="start" class="sm">프레임 포인터</text><rect class="bx " x="20" y="120" width="90" height="26" rx="5"/><text x="65" y="138" text-anchor="middle" class="b">r12 (ip)</text><text x="120" y="138" text-anchor="start" class="sm">임시</text><rect class="bx hi" x="20" y="150" width="90" height="26" rx="5"/><text x="65" y="168" text-anchor="middle" class="b">r13 (sp)</text><text x="120" y="168" text-anchor="start" class="sm">스택 포인터</text><rect class="bx hi" x="20" y="180" width="90" height="26" rx="5"/><text x="65" y="198" text-anchor="middle" class="b">r14 (lr)</text><text x="120" y="198" text-anchor="start" class="sm">복귀 주소 (BL이 저장)</text><rect class="bx hi" x="20" y="210" width="90" height="26" rx="5"/><text x="65" y="228" text-anchor="middle" class="b">r15 (pc)</text><text x="120" y="228" text-anchor="start" class="sm">다음 인출 주소</text><text x="440" y="18" text-anchor="middle" class="b">CPSR (현재 상태 레지스터)</text><rect class="bx hi" x="300" y="34" width="42" height="30" rx="5"/><text x="321" y="54" text-anchor="middle" class="b">N</text><text x="321" y="80" text-anchor="middle" class="sm">음수</text><rect class="bx hi" x="346" y="34" width="42" height="30" rx="5"/><text x="367" y="54" text-anchor="middle" class="b">Z</text><text x="367" y="80" text-anchor="middle" class="sm">결과 0</text><rect class="bx hi" x="392" y="34" width="42" height="30" rx="5"/><text x="413" y="54" text-anchor="middle" class="b">C</text><text x="413" y="80" text-anchor="middle" class="sm">자리올림</text><rect class="bx hi" x="438" y="34" width="42" height="30" rx="5"/><text x="459" y="54" text-anchor="middle" class="b">V</text><text x="459" y="80" text-anchor="middle" class="sm">오버플로</text><rect class="bx used" x="488" y="34" width="26" height="30" rx="5"/><text x="501" y="54" text-anchor="middle" class="">…</text><rect class="bx " x="518" y="34" width="22" height="30" rx="5"/><text x="529" y="54" text-anchor="middle" class="b">I</text><rect class="bx " x="544" y="34" width="22" height="30" rx="5"/><text x="555" y="54" text-anchor="middle" class="b">F</text><rect class="bx " x="570" y="34" width="50" height="30" rx="5"/><text x="595" y="54" text-anchor="middle" class="sm">M[4:0]</text><text x="529" y="80" text-anchor="middle" class="sm">IRQ</text><text x="555" y="80" text-anchor="middle" class="sm">FIQ</text><text x="542" y="96" text-anchor="middle" class="sm">(1=차단)</text><text x="595" y="80" text-anchor="middle" class="sm">모드</text><text x="300" y="124" text-anchor="start" class="sm mono">SUBS r1, r1, #1 → 결과가 0이면 Z = 1</text><text x="300" y="144" text-anchor="start" class="sm mono">BNE LOOP → Z = 0 일 때만 분기 (≠ 0)</text><text x="300" y="164" text-anchor="start" class="sm mono">BEQ → Z = 1 일 때 분기 (= 0)</text><text x="300" y="196" text-anchor="start" class="sm">모드 7개: User · FIQ · IRQ · SVC</text><text x="300" y="214" text-anchor="start" class="sm">· Abort · Undefined · System</text></svg><figcaption>ARM(32비트)의 레지스터 16개와 상태 레지스터 CPSR. 빈칸 문제에서는 sp·lr·pc 의 역할과 Z 플래그가 핵심이다.</figcaption></figure>

| 레지스터 | 별칭 | 역할 |
|---|---|---|
| r0 ~ r3 | a1 ~ a4 | 함수 **인자**와 **반환값**(r0). 호출하면 값이 바뀔 수 있음 |
| r4 ~ r10 | v1 ~ v7 | 범용. 호출된 함수가 **보존**해야 함 |
| r11 | **fp** | 프레임 포인터 |
| r13 | **sp** | 스택 포인터 |
| r14 | **lr** | 링크 레지스터 — `BL` 이 복귀 주소를 여기에 저장 |
| r15 | **pc** | 프로그램 카운터 |
| CPSR | | N(음수)·Z(0)·C(자리올림)·V(오버플로) 플래그, I/F(인터럽트 차단), 모드 비트 |

**동작 모드 7가지**: User, FIQ, IRQ, Supervisor(SVC), Abort, Undefined, System. 리셋 직후는 SVC 모드, 시스템 콜(SWI/SVC 명령)도 SVC 모드로 들어간다. User 를 뺀 나머지는 특권 모드다.

> **함수 호출 규약(AAPCS)**: 인자 4개까지는 r0~r3, 반환값은 r0, 그 이상은 스택. 그래서 `mov r3, r0` 는 "첫 번째 인자(배열 주소)를 r3 에 옮겨 둔다"는 뜻이다(2025 코드 첫 줄).

## 2. 꼭 알아야 할 명령어 15개

| 명령 | 의미 | 예 → 결과 |
|---|---|---|
| `MOV` | 값 대입 | `MOV r2, #0xFF` → r2 = 0xFF |
| `MVN` | **비트 반전**해서 대입 (Move Not) | `MVN r3, r2` → r3 = ~r2 |
| `ADD` / `SUB` | 더하기 / 빼기 | `ADD r0, r0, r2` → r0 += r2 |
| `SUBS` | 빼고 **플래그 갱신**(S 접미사) | `SUBS r1, r1, #1` → 결과 0 이면 Z = 1 |
| `CMP` | 빼기만 하고 플래그만 갱신 | `CMP r0, #10` |
| `ORR` | 비트 OR — **특정 비트 켜기** | `ORR r4, r3, #0x100` → bit 8 = 1 |
| `AND` | 비트 AND — 특정 비트만 남기기 | `AND r0, r0, #0x0F` |
| `BIC` | 비트 클리어 — **특정 비트 끄기** | `BIC r0, r0, #0x80` → bit 7 = 0 |
| `EOR` | 비트 XOR — 특정 비트 반전 | `EOR r0, r0, #1` |
| `LDR` | 메모리 → 레지스터 (**읽기**) | `LDR r2, [r3]` |
| `STR` | 레지스터 → 메모리 (**쓰기**) | `STR r1, [r0]` |
| `LDR =` | 큰 상수를 넣는 의사 명령 | `LDR r0, =0xEA200000` |
| `B` / `BL` | 분기 / 분기하며 lr 에 복귀 주소 저장 | `BL func` |
| `BNE` / `BEQ` | Z = 0 이면 / Z = 1 이면 분기 | `BNE LOOP` |
| `STMFD` / `LDMFD` | 여러 레지스터 PUSH / POP | `STMFD sp!, {fp, lr}` |

**조건 접미사**: EQ(같음, Z=1), NE(다름, Z=0), GT·GE·LT·LE(부호 있는 비교), HI·LS(부호 없는 비교). ARM 은 거의 모든 명령에 조건을 붙일 수 있다 — `ADDEQ r0, r0, #1` 은 Z = 1 일 때만 더한다.

**배럴 시프터**: 두 번째 피연산자를 시프트해서 쓸 수 있다. `ADD r0, r1, r2, LSL #2` → r0 = r1 + r2×4 (배열 인덱스 → 바이트 주소).

> **왜 `LDR r0, =0xEA200000` 인가?** ARM 명령어는 32비트 안에 즉시값을 "8비트 값을 짝수 번 회전한 형태"로만 담을 수 있다. 0x30000000 은 0x03 을 회전하면 되므로 MOV 가 되지만, 0xEA200000 은 의미 있는 비트가 8비트 범위를 넘어 MOV 로 표현할 수 없다. 그래서 어셈블러가 상수를 메모리(리터럴 풀)에 두고 읽어 오는 `LDR =` 의사 명령을 쓴다.

## 3. LDR/STR 주소 지정 — 오프셋 · pre-index · post-index

<figure><svg viewBox="0 0 646 206" class="fig" role="img" aria-label="LDR 주소 지정 방식" style="max-width:646px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="320" y="18" text-anchor="middle" class="b">r3 = 0x1000 일 때</text><text x="110" y="46" text-anchor="middle" class="mono b">LDR r2, [r3, #4]</text><text x="110" y="64" text-anchor="middle" class="sm">오프셋</text><rect class="bx " x="10" y="76" width="200" height="40" rx="7"/><text class="bt " x="110" y="93" text-anchor="middle">읽는 주소</text><text class="bt sub" x="110" y="109" text-anchor="middle">0x1004</text><rect class="bx " x="10" y="126" width="200" height="40" rx="7"/><text class="bt " x="110" y="143" text-anchor="middle">실행 후 r3</text><text class="bt sub" x="110" y="159" text-anchor="middle">0x1000 (그대로)</text><text x="322" y="46" text-anchor="middle" class="mono b">LDR r2, [r3, #4]!</text><text x="322" y="64" text-anchor="middle" class="sm">pre-index</text><rect class="bx " x="222" y="76" width="200" height="40" rx="7"/><text class="bt " x="322" y="93" text-anchor="middle">읽는 주소</text><text class="bt sub" x="322" y="109" text-anchor="middle">0x1004</text><rect class="bx " x="222" y="126" width="200" height="40" rx="7"/><text class="bt " x="322" y="143" text-anchor="middle">실행 후 r3</text><text class="bt sub" x="322" y="159" text-anchor="middle">0x1004 (먼저 더함)</text><text x="534" y="46" text-anchor="middle" class="mono b">LDR r2, [r3], #4</text><text x="534" y="64" text-anchor="middle" class="sm">post-index</text><rect class="bx hi" x="434" y="76" width="200" height="40" rx="7"/><text class="bt " x="534" y="93" text-anchor="middle">읽는 주소</text><text class="bt sub" x="534" y="109" text-anchor="middle">0x1000</text><rect class="bx hi" x="434" y="126" width="200" height="40" rx="7"/><text class="bt " x="534" y="143" text-anchor="middle">실행 후 r3</text><text class="bt sub" x="534" y="159" text-anchor="middle">0x1004 (읽은 뒤 더함)</text><text x="320" y="194" text-anchor="middle" class="sm hlt">post-index 를 루프에 쓰면 "읽고 다음 칸으로" 가 한 명령 → 배열 순회에 쓰인다</text></svg><figcaption>같은 #4 라도 대괄호 위치와 ! 에 따라 읽는 주소와 r3 의 최종값이 달라진다.</figcaption></figure>

| 형식 | 읽는 주소 | 베이스 레지스터 갱신 |
|---|---|---|
| `[r3]` | r3 | 안 함 |
| `[r3, #4]` | r3 + 4 | 안 함 |
| `[r3, #4]!` (pre-index) | r3 + 4 | **먼저** r3 += 4 |
| `[r3], #4` (post-index) | r3 | 읽은 **뒤** r3 += 4 |
| `[r0, #0x2000]` | r0 + 0x2000 | 안 함 — 2019·2024 LED 코드 |

`!` 는 "계산한 주소를 베이스 레지스터에 다시 써라(write-back)" 라는 뜻이다. STMFD `sp!` 의 `!` 도 같은 의미.

## 4. 메모리 맵 I/O 기본 3줄 — 워치독 끄기 (2021·2024)

주변장치 레지스터는 메모리 주소에 매핑되어 있으므로 **"주소를 레지스터에 → 값을 레지스터에 → STR"** 세 줄이면 제어할 수 있다.

```asm
    LDR  r0, =0xEA200000   ; ① 워치독 제어 레지스터 주소
    MOV  r1, #0            ; ② 끄는 값 0  (2024 빈칸)
    STR  r1, [r0]          ; ③ 주소에 저장 → 워치독 OFF  (2021 빈칸: 이 줄의 r1)
```

> 2021 은 ① 과 ③ 의 r1 을, 2024 는 ② 를 비웠다. 빈칸이 어디든 세 줄의 **역할**만 알면 채워진다. 부팅 초기에 스타트업 코드가 워치독부터 끄는 이유는, 초기화가 끝나기 전에 워치독이 만료되어 리셋되는 것을 막기 위해서다.

C 로 쓰면 같은 일이다.

```c
#define WDT_CON (*(volatile unsigned int *)0xEA200000)
WDT_CON = 0;   /* volatile: 컴파일러가 이 쓰기를 최적화로 지우지 못하게 */
```

## 5. LED 코드 해부 (2019·2024 동일 출제)

LED 8개가 0x30002000 에 매핑되어 있고, **bit 8 이 1 이어야 출력이 활성화**된다.

```asm
    MOV  r0, #0x30000000   ; 베이스 주소
    MOV  r1, #0x000F0000   ; 지연 카운터
    MOV  r2, #0xFF         ; ← 빈칸: LED 값 카운터 초기화
LOOP:
    MVN  r3, r2            ; r3 = ~r2 → 0xFF 이면 하위 8비트 0x00, 0xFE 이면 0x01 ...
    ORR  r4, r3, #0x100    ; bit 8(활성화) 켜기
    STR  r4, [r0, #0x2000] ; 0x30000000 + 0x2000 = 0x30002000 에 출력
DELAY:
    SUBS r1, r1, #0x01     ; 지연 루프: r1 이 0 이 될 때까지
    BNE  DELAY
    MOV  r1, #0x000F0000   ; 지연 카운터 다시 채우기
    SUBS r2, r2, #0x01     ; LED 카운터 1 감소
    BNE  LOOP              ; 0 이 아니면 반복
```

**빈칸 찾는 요령**: 루프 안에서 **읽히기만 하고 값을 받은 적이 없는 레지스터**를 찾는다. r0·r1 은 위에서 초기화됐고, r3·r4 는 루프 안에서 값을 받는다. r2 만 `MVN r3, r2` 에서 처음 읽히므로 빈칸은 r2 의 초기화다. 초기값은 문제 조건에서 정한다 — "0x00 부터 0xFE 까지 증가하며 출력, 반전 연산 사용" → 반전 전 값은 0xFF 부터 감소 → `MOV r2, #0xFF`.

| 회차 | r2 | ~r2 하위 8비트 (LED) | STR 값의 하위 9비트 |
|---|---|---|---|
| 1 | 0xFF | 0x00 | 0x100 |
| 2 | 0xFE | 0x01 | 0x101 |
| … | … | … | … |
| 255 | 0x01 | 0xFE | 0x1FE |
| — | 0x00 | 루프 종료 (BNE 통과) | |

> MVN 은 32비트 전체를 뒤집으므로 r3 의 상위 비트는 1 로 채워진다. 실제 LED 레지스터는 하위 9비트만 보므로 문제에서는 하위 비트만 따진다.

## 6. 스택 — STMFD / LDMFD (2025)

<figure><svg viewBox="0 0 520 218" class="fig" role="img" aria-label="ARM 스택" style="max-width:520px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="130" y="18" text-anchor="middle" class="b">실행 전</text><text x="370" y="18" text-anchor="middle" class="b">STMFD sp!, {fp, lr} 실행 후</text><rect class="bx " x="70" y="40" width="120" height="30" rx="7"/><text class="bt " x="130" y="60" text-anchor="middle">(사용 중)</text><rect class="bx " x="70" y="70" width="120" height="30" rx="7"/><text class="bt " x="130" y="90" text-anchor="middle">(사용 중)</text><rect class="bx " x="70" y="100" width="120" height="30" rx="7"/><text class="bt " x="130" y="120" text-anchor="middle"></text><rect class="bx " x="70" y="130" width="120" height="30" rx="7"/><text class="bt " x="130" y="150" text-anchor="middle"></text><text x="196" y="75" text-anchor="start" class="b">← sp</text><rect class="bx " x="310" y="40" width="120" height="30" rx="7"/><text class="bt " x="370" y="60" text-anchor="middle">(사용 중)</text><rect class="bx " x="310" y="70" width="120" height="30" rx="7"/><text class="bt " x="370" y="90" text-anchor="middle">(사용 중)</text><rect class="bx hi" x="310" y="100" width="120" height="30" rx="7"/><text class="bt " x="370" y="120" text-anchor="middle">lr</text><rect class="bx hi" x="310" y="130" width="120" height="30" rx="7"/><text class="bt " x="370" y="150" text-anchor="middle">fp</text><text x="436" y="135" text-anchor="start" class="b">← sp (-8)</text><text x="30" y="34" text-anchor="middle" class="sm">높은 주소</text><text x="30" y="186" text-anchor="middle" class="sm">낮은 주소</text><line class="ar " x1="30" y1="44" x2="30" y2="170" marker-end="url(#ah)"/><text x="260" y="208" text-anchor="middle" class="sm">Full Descending: 주소가 줄어드는 쪽으로 쌓고, sp는 마지막 데이터를 가리킴</text></svg><figcaption>STMFD sp!, {fp, lr}: 레지스터 2개 × 4바이트 = sp 가 <b>8바이트 감소</b>. 번호가 큰 레지스터(lr)가 높은 주소에 놓인다.</figcaption></figure>

- **FD = Full Descending**: 주소가 **줄어드는 쪽**으로 쌓고(Descending), sp 는 **마지막으로 넣은 데이터**를 가리킨다(Full). ARM 리눅스의 표준 스택이다.
- 레지스터 n 개를 PUSH 하면 sp 가 **4n 바이트 감소**. 2025 정답: **8바이트 감소**.
- 스택 종류 4가지: FD(Full Descending) · FA(Full Ascending) · ED(Empty Descending) · EA(Empty Ascending). Empty 는 sp 가 "다음에 넣을 빈 칸"을 가리킨다.
- 같은 명령의 다른 이름: `STMFD` = `STMDB`(Decrement Before), `LDMFD` = `LDMIA`(Increment After). 최신 문법은 `PUSH {fp, lr}` / `POP {fp, pc}`.

함수 앞뒤의 전형적인 모양:

```asm
func:
    STMFD sp!, {fp, lr}    ; 진입: fp 와 복귀 주소 저장 (sp -= 8)
    ...                    ; 본문 (안에서 다른 함수를 BL 로 불러 lr 이 덮여도 안전)
    LDMFD sp!, {fp, pc}    ; 복귀: 저장해 둔 lr 값을 pc 로 꺼내 바로 돌아감 (sp += 8)
```

> lr 을 저장하는 이유: 함수 안에서 또 `BL` 을 하면 lr 이 새 복귀 주소로 덮인다. 그래서 진입할 때 스택에 보관하고, 나올 때 **pc 로 바로 꺼내** 복귀한다.

## 7. 루프 추적 — post-index 배열 합 (2025)

```asm
    mov  r3, r0            ; r3 = 배열 시작 주소 (첫 번째 인자)
    mov  r0, #0            ; r0 = 합계 0
    mov  r1, #64           ; r1 = 반복 카운터 64
Loop:
    ldr  r2, [r3], #4      ; r2 = *r3, 그다음 r3 += 4  (post-index)
    add  r0, r0, r2        ; 합계 += r2
    subs r1, r1, #1        ; 카운터 -1, 0 이 되면 Z = 1
    bne  Loop              ; Z = 0 이면 반복
```

1. 반복 횟수: r1 이 64 → 0 이 될 때까지 → **64회**.
2. 한 번에 읽는 양: `ldr` 은 32비트(워드) = 4바이트, 포인터도 4씩 증가.
3. 총 바이트 수: 64 × 4 = **256바이트**.
4. 하는 일: int 배열 64개의 합을 r0(반환값)에 구하는 함수. C 로 쓰면 아래와 같다.

```c
int sum(int *p) { int s = 0; for (int i = 64; i != 0; i--) s += *p++; return s; }
```

| 읽기 명령 | 크기 | 쓰기 명령 |
|---|---|---|
| `LDR` | 32비트(4바이트) | `STR` |
| `LDRH` / `LDRSH` | 16비트 (부호 없음/있음) | `STRH` |
| `LDRB` / `LDRSB` | 8비트 (부호 없음/있음) | `STRB` |

> 루프 문제는 **카운터 초기값 · 감소량 · 종료 조건 · 한 번에 이동하는 바이트 수** 네 가지만 찾으면 끝난다. `ldrb` 였다면 64바이트, `ldr ... #8` 이었다면 포인터만 8씩 이동한다는 것에 주의.

## 8. 답안 작성 체크리스트

- 명령어는 **대소문자 구분 없이** 채점되지만, 레지스터·즉시값 표기(`#`, `0x`)는 정확히 쓴다. `MOV r2, #0xFF` 처럼.
- 빈칸이 "명령어 한 줄"이면 **연산자 + 피연산자 전부**를 쓴다. `r2` 만 쓰면 부분점수도 어렵다.
- 증가/감소, 바이트/횟수처럼 **단위를 묻는 문제는 단위까지** 쓴다 — "8바이트 감소", "64회, 256바이트".
- 모르면 코드의 **역할을 한국어로** 적는다("r2 를 LED 초기값 0xFF 로 설정"). 의도가 맞으면 부분점수 여지가 있다.

## 정리

- 레지스터: **r13 = sp, r14 = lr(BL 이 복귀 주소 저장), r15 = pc**, 인자·반환은 r0~r3.
- `MVN` = 반전 대입, `ORR` = 비트 켜기, `BIC` = 비트 끄기, `SUBS` = 빼고 플래그 갱신 → `BNE` 와 짝.
- 메모리 맵 I/O 3줄: **`LDR r0, =주소` → `MOV r1, #값` → `STR r1, [r0]`** (워치독 2021·2024).
- LED 빈칸은 루프에서 처음 읽히는 레지스터의 초기화: **`MOV r2, #0xFF`** (2019·2024).
- `STMFD sp!, {fp, lr}` → **sp 8바이트 감소**, 복귀는 `LDMFD sp!, {fp, pc}` (2025).
- `ldr r2, [r3], #4` 는 읽고 나서 r3 += 4 → 64회 × 4 = **256바이트** (2025).
