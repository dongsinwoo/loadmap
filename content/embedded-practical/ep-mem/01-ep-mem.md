---
id: ep-mem
title: "메모리 관리 · 주소 계산"
level: core
minutes: 30
tags: ["페이징", "세그멘테이션", "워킹셋", "스레싱", "버디", "슬랩", "계산"]
prereq: [ep-os]
summary: "페이지 개수·주소 계산은 매년 나오고 정답이 명확하다"
---

## 1. 주소 지정 방식과 물리 주소 계산

| 방식 | 유효 주소 |
|---|---|
| 즉치(Immediate) | 오퍼랜드 자체가 데이터 |
| 직접(Direct) | 오퍼랜드가 곧 주소 |
| 간접(Indirect) | 오퍼랜드가 가리키는 곳에 주소가 있음 |
| 레지스터 | 레지스터에 데이터 |
| **상대(Relative)** | **PC(또는 다음 명령 주소) + 오퍼랜드** |
| 인덱스 | 인덱스 레지스터 + 오퍼랜드 |
| 베이스 | 베이스 레지스터 + 변위 |

**2023 기출**: 상대 주소 지정 방식에서 JMP 명령이 **450번지**에 있고 오퍼랜드가 **21**이면 실제 물리 주소는?

$$450+21=\boxed{471\text{번지}}$$

> 상대 주소는 **기준 주소 + 변위**다. 문제에서 기준이 현재 명령 주소인지 다음 명령 주소인지 명시되면 그대로 따른다.

<figure><svg viewBox="0 0 520 140" class="fig" role="img" aria-label="상대 주소 지정" style="max-width:520px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="10" y="40" width="120" height="50" rx="7"/><text class="bt " x="70" y="62" text-anchor="middle">450번지</text><text class="bt sub" x="70" y="78" text-anchor="middle">JUMP 21</text><rect class="bx " x="160" y="40" width="120" height="50" rx="7"/><text class="bt " x="220" y="62" text-anchor="middle">451번지</text><text class="bt sub" x="220" y="78" text-anchor="middle">(다음 명령)</text><rect class="bx ok" x="380" y="40" width="120" height="50" rx="7"/><text class="bt " x="440" y="62" text-anchor="middle">472번지</text><text class="bt sub" x="440" y="78" text-anchor="middle">분기 목적지</text><line class="ar " x1="130" y1="65" x2="158" y2="65" marker-end="url(#ah)"/><text x="145" y="30" text-anchor="middle" class="sm">인출 후</text><text x="220" y="112" text-anchor="middle" class="b">PC = 451</text><path class="ar nf " d="M280 65H378" marker-end="url(#ah)"/><text x="330" y="56" text-anchor="middle" class="b">+21</text><text x="260" y="132" text-anchor="middle" class="sm">유효 주소 = PC(451) + 오퍼랜드(21) = 472</text></svg><figcaption>"명령어를 인출하면 PC 는 다음 명령(451번지)을 가리킨다"는 조건이 있는 경우의 계산.</figcaption></figure>

> **복원본 차이 주의 (2023)**: 같은 문제가 복원본에 따라 **471**(450 + 21) 과 **472**(PC = 451, 451 + 21) 두 가지로 돈다. 지문에 "PC" 나 "다음 명령" 이 나오면 472, 현재 명령 주소 기준이면 471. 답안에 **기준 주소를 함께 적으면**(예: "PC(451) + 21 = 472번지") 어느 쪽이든 의도를 보여 줄 수 있다.

## 2. 엔디안 — 매년 나오는 계산

<figure><svg viewBox="0 0 470 190" class="fig" role="img" aria-label="빅 엔디안과 리틀 엔디안" style="max-width:470px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="10" y="22" text-anchor="start" class="b">값 0xA46B 를 1000번지부터 저장</text><text x="10" y="60" text-anchor="start" class="b">빅 엔디안</text><text x="10" y="78" text-anchor="start" class="sm">(MSB가 낮은 주소)</text><rect class="bx hi" x="140" y="42" width="86" height="40" rx="7"/><text class="bt " x="183" y="67" text-anchor="middle">0xA4</text><text x="183" y="98" text-anchor="middle" class="sm">1000번지</text><rect class="bx " x="230" y="42" width="86" height="40" rx="7"/><text class="bt " x="273" y="67" text-anchor="middle">0x6B</text><text x="273" y="98" text-anchor="middle" class="sm">1001번지</text><text x="10" y="140" text-anchor="start" class="b">리틀 엔디안</text><text x="10" y="158" text-anchor="start" class="sm">(LSB가 낮은 주소)</text><rect class="bx " x="140" y="122" width="86" height="40" rx="7"/><text class="bt " x="183" y="147" text-anchor="middle">0x6B</text><text x="183" y="178" text-anchor="middle" class="sm">1000번지</text><rect class="bx hi" x="230" y="122" width="86" height="40" rx="7"/><text class="bt " x="273" y="147" text-anchor="middle">0xA4</text><text x="273" y="178" text-anchor="middle" class="sm">1001번지</text><text x="340" y="68" text-anchor="start" class="sm">사람이 쓰는 순서</text><text x="340" y="84" text-anchor="start" class="sm">그대로 = 네트워크</text><text x="340" y="100" text-anchor="start" class="sm">바이트 순서</text><text x="340" y="148" text-anchor="start" class="sm">x86, 대부분 ARM</text></svg><figcaption>0xA46B 저장(2023). 빅 엔디안은 큰 자리(MSB) 바이트를 <b>낮은 주소</b>에 — 사람이 쓰는 순서 그대로이며 네트워크 바이트 순서다. 리틀 엔디안은 반대(x86, 대부분의 ARM).</figcaption></figure>

| 방식 | 저장 순서 |
|---|---|
| **빅 엔디안** | **상위 바이트(MSB)를 낮은 주소에** — 사람이 읽는 순서 |
| **리틀 엔디안** | 하위 바이트(LSB)를 낮은 주소에 — x86, ARM 기본 |

**2023 기출**: `0xA46B` 를 빅 엔디안으로 1000번지부터 8비트 버스에 저장하면?

```
1000번지 : 0xA4      ← 상위 바이트
1001번지 : 0x6B      ← 하위 바이트
```

**2016 기출**: `0x1234` 를 100번지에 빅 엔디안으로 저장 → 100: `0x12`, 101: `0x34`.

**리틀 엔디안이면 순서가 반대**: 1000: `0x6B`, 1001: `0xA4`.

**판별 코드**

```c
int is_little_endian(void) {
    uint16_t v = 0x0001;
    return *(uint8_t *)&v == 0x01;   // 하위 바이트가 앞이면 리틀 엔디안
}
```

## 3. 메모리 용량·주소선 계산

$$\text{주소선 수}=\log_2(\text{주소 개수}),\qquad \text{총 비트 수}=\text{워드 수}\times\text{워드 폭}$$

**2022 기출**: 워드 폭 8bit, 용량 64Kbit 일 때 저장 가능한 워드 수는 2의 몇 제곱인가?

$$\frac{64\text{Kbit}}{8\text{bit}}=8\text{K워드}=8192=2^{13}\ \Rightarrow\ \boxed{2^{13}}$$

**추가 예제**: 1KB SRAM → $2^{10}$ → 주소선 10개. 16비트 주소 버스 → $2^{16}=64$KB 접근 가능.

## 4. 페이지 개수 계산 — 2회 출제

$$\text{페이지 수}=\frac{\text{전체 영역 크기}}{\text{페이지 크기}}$$

**2017·2023 기출**: I/O 할당 영역이 **2048 word**, 1 page 가 **128 word** 일 때 페이지 수는?

$$\frac{2048}{128}=\boxed{16\ \text{page}}$$

주소 범위(0xF000~0xF7FF)로 주어져도 같다: $0xF7FF-0xF000+1=0x800=2048$ word.

**주소 분해**: 페이지 크기가 $2^k$ 이면 **하위 $k$비트가 페이지 오프셋**, 나머지 상위 비트가 **페이지 번호**다.

## 5. 페이징 vs 세그멘테이션 — 비교 단답

<figure><svg viewBox="0 0 560 230" class="fig" role="img" aria-label="페이징 주소 변환" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="10" y="20" width="150" height="40" rx="7"/><text class="bt " x="85" y="37" text-anchor="middle">논리 주소</text><text class="bt sub" x="85" y="53" text-anchor="middle">[페이지 번호 | 오프셋]</text><line class="ar " x1="160" y1="40" x2="208" y2="40" marker-end="url(#ah)"/><rect class="bx ok" x="210" y="10" width="120" height="60" rx="7"/><text class="bt " x="270" y="37" text-anchor="middle">TLB</text><text class="bt sub" x="270" y="53" text-anchor="middle">(최근 변환 캐시)</text><line class="ar " x1="330" y1="30" x2="418" y2="30" marker-end="url(#ah)"/><text x="374" y="22" text-anchor="middle" class="sm">히트</text><line class="ar " x1="270" y1="70" x2="270" y2="118" marker-end="url(#ah)"/><text x="278" y="98" text-anchor="start" class="sm">미스</text><rect class="bx " x="210" y="120" width="120" height="60" rx="7"/><text class="bt " x="270" y="147" text-anchor="middle">페이지 테이블</text><text class="bt sub" x="270" y="163" text-anchor="middle">(메모리에 있음)</text><path class="ar nf " d="M330 150H374V48H418" marker-end="url(#ah)"/><rect class="bx ok" x="420" y="10" width="130" height="60" rx="7"/><text class="bt " x="485" y="37" text-anchor="middle">물리 주소</text><text class="bt sub" x="485" y="53" text-anchor="middle">[프레임 번호 | 오프셋]</text><text x="280" y="210" text-anchor="middle" class="sm">MMU가 이 변환을 하드웨어로 수행. 페이지 테이블에 없으면 Page Fault</text></svg><figcaption>MMU 의 주소 변환: TLB(최근 변환 캐시)에 있으면 바로 물리 주소, 없으면 메모리의 페이지 테이블을 한 번 더 읽는다. 테이블에도 없으면 페이지 부재(Page Fault).</figcaption></figure>

| | 페이징 | 세그멘테이션 |
|---|---|---|
| 분할 단위 | **고정 길이**(페이지) | **가변 길이**(논리 단위: 코드·데이터·스택) |
| 단편화 | **내부 단편화** | **외부 단편화** |
| 사용자 관점 | 보이지 않음 | 논리적 구조 반영 |
| 주소 | (페이지 번호, 오프셋) | (세그먼트 번호, 오프셋) |

> 2017·2021 기출: "가상 기억 장치 공간 할당에서 각각 **고정 길이와 가변 길이**를 수행하는 것은?" → **페이징, 세그멘테이션**

**내부 단편화**: 할당 단위가 고정이라 마지막 페이지에 남는 낭비. **외부 단편화**: 빈 공간의 총합은 충분한데 연속된 큰 공간이 없어 할당하지 못하는 현상. 외부 단편화 해결은 **압축(compaction)** 또는 **통합(coalescing)**.

**MMU (Memory Management Unit)**: **가상 주소를 물리 주소로 변환**하고 **메모리 보호** 기능을 제공하는 하드웨어. (2017 기출 단답)

**TLB**: 페이지 테이블 접근 지연을 줄이는 **주소 변환 캐시**.

## 6. 배치 전략 — 적합 알고리즘 계산

<figure><svg viewBox="0 0 560 185" class="fig" role="img" aria-label="메모리 배치 전략" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="20" y="20" text-anchor="start" class="b">15KB 요청 (2019년 표)</text><rect class="bx " x="20" y="34" width="62" height="50" rx="7"/><text class="bt " x="51" y="64" text-anchor="middle">A 10KB</text><rect class="bx used" x="86" y="34" width="66" height="50" rx="7"/><text class="bt " x="119" y="56" text-anchor="middle">B 15KB</text><text class="bt sub" x="119" y="72" text-anchor="middle">사용 중</text><rect class="bx hi" x="156" y="34" width="110.00000000000001" height="50" rx="7"/><text class="bt " x="211" y="64" text-anchor="middle">C 25KB</text><rect class="bx used" x="270" y="34" width="132" height="50" rx="7"/><text class="bt " x="336" y="56" text-anchor="middle">D 30KB</text><text class="bt sub" x="336" y="72" text-anchor="middle">사용 중</text><rect class="bx ok" x="406" y="34" width="79.2" height="50" rx="7"/><text class="bt " x="445.6" y="64" text-anchor="middle">E 18KB</text><text x="20" y="112" text-anchor="start" class="sm">최초 적합(First fit): 처음 맞는 칸 → C(25KB)</text><text x="20" y="132" text-anchor="start" class="sm hlt">최적 적합(Best fit): 남는 공간이 가장 작은 칸 → E(18KB), 3KB 남음</text><text x="20" y="152" text-anchor="start" class="sm">최악 적합(Worst fit): 가장 큰 빈칸 → C(25KB)</text><text x="20" y="172" text-anchor="start" class="sm">A(10KB)는 15KB보다 작아서 처음부터 후보가 아님</text></svg><figcaption>2016·2019 기출형. "사용 중" 칸은 후보가 아니다. 빈 칸 중 요청보다 크거나 같은 것만 비교해 최초(First)·가장 딱 맞는(Best)·가장 큰(Worst) 칸을 고른다.</figcaption></figure>

| 전략 | 규칙 |
|---|---|
| **First Fit** | 조건을 만족하는 **가장 먼저 발견되는** 공간에 할당 |
| **Best Fit** | 할당 후 **남는 공간이 가장 적은** 곳에 할당 |
| **Worst Fit** | 남는 공간이 **가장 크게** 남는 곳에 할당 |

**2016·2019 기출**: 15KB 를 **Best Fit** 으로 할당하면?

| 영역 | 크기 | 상태 |
|---|---|---|
| A | 15KB | 할당됨 |
| B | 10KB | 미할당 |
| C | 25KB | 할당됨 |
| D | 30KB | 미할당 |
| E | 40KB | 할당됨 |
| **F** | **20KB** | **미할당** |
| G | 5KB | 할당됨 |

미할당 중 15KB 이상: B(10 ✗), D(30 → 15 남음), **F(20 → 5 남음)** → 남는 공간이 최소인 **F** 가 정답.
(First Fit 이면 D, Worst Fit 이면 D)

## 7. 페이지 교체와 성능 지표

<figure><svg viewBox="0 0 420 210" class="fig" role="img" aria-label="스래싱" style="max-width:420px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><line class="w" x1="50" y1="170" x2="390" y2="170"/><line class="w" x1="50" y1="170" x2="50" y2="20"/><path class="w hl thick nf" d="M55 165Q150 120 200 45Q235 30 255 70Q285 140 380 160"/><text x="220" y="195" text-anchor="middle" class="sm">다중 프로그래밍 정도 (동시 실행 프로세스 수)</text><text x="56" y="16" text-anchor="start" class="sm">CPU 이용률</text><text x="300" y="95" text-anchor="start" class="sm hlt">스래싱 구간</text><text x="205" y="34" text-anchor="middle" class="sm">최적점</text><text x="220" y="205" text-anchor="middle" class=""></text></svg><figcaption>동시에 실행하는 프로세스를 늘리면 처음엔 CPU 이용률이 오르다가, 각자의 <b>워킹 셋</b>(데닝)을 메모리에 못 두는 순간 페이지 부재가 폭증해 교체만 하는 <b>스래싱</b>에 빠진다(2016·2018·2020·2023·2024).</figcaption></figure>

| 알고리즘 | 규칙 |
|---|---|
| FIFO | 가장 먼저 들어온 페이지 교체. **벨레이디의 모순** 발생 |
| **LRU** | 가장 오래 참조되지 않은 페이지 교체 |
| LFU | 참조 횟수가 가장 적은 페이지 교체 |
| **NUR** | **참조 비트 + 변형(Modify) 비트** 2개로 미사용 페이지 교체 |
| OPT | 앞으로 가장 오래 사용되지 않을 페이지(이론적 최적) |

**워킹 세트(Working Set)**: **데닝(Denning)이 제안**한 프로그램의 움직임에 관한 모델로, 프로세스를 효과적으로 실행하기 위해 **주기억장치에 유지되어야 하는(자주 사용하는) 페이지의 집합**. (2016·2018·2023 반복 출제)

**스레싱(Thrashing)**: 페이지 부재가 빈번하게 발생하여 CPU 가 프로세스 수행보다 **페이지 교체에 더 많은 시간을 소요**하는 비정상적인 현상으로 시스템이 느려진다.

> **워킹 세트와 스레싱의 관계**: 각 프로세스의 워킹 세트를 메모리에 유지할 수 없을 만큼 다중 프로그래밍 정도가 높아지면 스레싱이 발생한다. 대책은 **다중 프로그래밍 정도 축소, 워킹 세트 기반 할당, 페이지 부재 빈도(PFF) 조절**이다.

**지역성(Locality)**: 시간 지역성(최근 참조한 것을 또 참조) + 공간 지역성(인접 주소를 참조). 워킹 세트 이론의 근거다.

## 8. 커널 메모리 할당자

| 용어 | 정의 |
|---|---|
| **Buddy Allocator** | 물리 메모리에 **외부 단편화가 발생하는 것을 최소화**하기 위한 메모리 관리 기법. 2의 거듭제곱 크기로 쪼개고 합친다 |
| **Slab Allocator** | 버디 할당자에서 발생하는 **내부 단편화 단점을 보완**하는 할당 방식. 자주 쓰는 객체를 캐시로 관리 |
| `kmalloc()` | 커널 공간의 동적 메모리 할당 함수로 **연속적인 물리/논리 메모리 공간**을 할당 |
| `vmalloc()` | 가상 주소상으로만 연속인 큰 영역 할당 |

**메모리 ZONE (2022 기출)**

| ZONE | 설명 |
|---|---|
| **ZONE_DMA** | DMA 접근을 위한 **연속된 메모리 공간** (~16MB 영역) |
| **ZONE_NORMAL** | 페이지 프레임 자료구조와 **커널 실행 파일이 적재**되는 영역, **물리 메모리와 1:1 매핑** → 가장 빨리 할당 가능 |
| **ZONE_HIGHMEM** | 물리 주소가 커널 가상 공간을 넘는 영역을 **임시 매핑**하여 사용 |

## 9. 사용자 프로그램 메모리 영역

| 영역 | 저장 대상 | 특징 |
|---|---|---|
| 텍스트(코드) | 명령어 | 읽기 전용, Flash/ROM |
| 데이터(.data) | **초기화된** 전역·정적 | ROM → RAM 복사 |
| **BSS** | **초기화 안 된** 전역·정적 | **0으로 초기화**, ROM 미점유 |
| 힙 | `malloc` | 위로 성장, **단편화 위험** |
| 스택 | 지역변수·복귀주소 | 아래로 성장, 오버플로 위험 |

> **임베디드에서 `malloc` 을 피하는 이유**: 단편화로 장시간 구동 시 할당 실패, 할당 시간 예측 불가(실시간성 위배), 힙-스택 충돌. **정적 할당이나 메모리 풀**을 쓰는 것이 원칙이다.

## 정리

- 상대 주소 = **명령 주소 + 오퍼랜드** (450+21=471).
- **빅 엔디안 = 상위 바이트를 낮은 주소에**. 0xA46B → 1000:A4, 1001:6B.
- 페이지 수 = 전체/페이지 크기 (2048/128 = **16 page**), 64Kbit ÷ 8bit = $2^{13}$ 워드.
- **페이징 = 고정 길이(내부 단편화), 세그멘테이션 = 가변 길이(외부 단편화)**, 변환은 **MMU**.
- Best Fit = **남는 공간 최소**, Worst Fit = 최대, First Fit = 최초.
- **워킹 세트(데닝) = 주기억장치에 유지할 페이지 집합**, **스레싱 = 페이지 교체에 시간을 다 쓰는 현상**.
- **버디(외부 단편화 최소화) → 슬랩(내부 단편화 보완)**, `kmalloc` 은 연속 공간.
- **ZONE_NORMAL = 물리 메모리와 1:1 매핑, 커널 적재 영역**.
