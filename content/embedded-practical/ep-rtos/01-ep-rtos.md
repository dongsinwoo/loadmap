---
id: ep-rtos
title: "RTOS·스케줄링 계산형"
level: advanced
minutes: 30
tags: ["RM", "EDF", "우선순위역전", "응답시간분석"]
prereq: [ep-strategy]
summary: "이용률 계산과 응답시간 분석은 배점이 크고 정답이 명확하다"
---

## 1. 실시간 시스템의 정의

| 구분 | 마감 위반 시 | 예 |
|---|---|---|
| **경성(Hard)** | **시스템 실패** | 에어백, 엔진 제어, 원자로 |
| 강성(Firm) | 결과 무가치(피해는 없음) | 영상 프레임 |
| **연성(Soft)** | 품질 저하 | 스트리밍, UI |

> **실시간 = 빠름이 아니다.** **정해진 시간 안에 반드시 끝난다는 예측 가능성(determinism)** 이 핵심이다. 평균 응답이 빨라도 최악의 경우가 보장되지 않으면 실시간이 아니다. 이 문장이 서술형 정답이다.

**RTOS 의 핵심 요구사항**: 결정적 응답 시간, 선점형 우선순위 스케줄링, **제한된 인터럽트 지연**, 우선순위 역전 대책.

## 2. 스케줄링 알고리즘

| 알고리즘 | 우선순위 | 특징 |
|---|---|---|
| **RM(Rate Monotonic)** | **정적** — 주기 짧을수록 높음 | 구현 단순, 예측 쉬움 |
| **EDF(Earliest Deadline First)** | **동적** — 마감 임박할수록 높음 | **이용률 100%까지** |
| DM(Deadline Monotonic) | 정적 — 마감 짧을수록 | 마감 ≠ 주기일 때 |
| LLF(Least Laxity First) | 동적 — 여유 적을수록 | 문맥전환 과다 |
| 라운드로빈 | 없음 | 공평성, 실시간 부적합 |

## 3. 이용률 기반 스케줄 가능성 — 계산 필수

$$U=\sum_{i=1}^{n}\frac{C_i}{T_i}\qquad(C=\text{실행시간},\ T=\text{주기})$$

**RM 의 Liu & Layland 조건 (충분조건)**

$$U\le n\left(2^{1/n}-1\right)$$

| $n$ | 상한 |
|---|---|
| 1 | 1.000 |
| 2 | 0.828 |
| 3 | **0.780** |
| 4 | 0.757 |
| 5 | 0.743 |
| $\infty$ | **0.693** ($\ln 2$) |

**EDF 조건 (필요충분조건)**

$$U\le 1$$

> **RM 조건은 충분조건일 뿐**이다. 상한을 넘어도 스케줄 가능한 경우가 있으며, 그때는 **응답시간 분석**으로 정확히 판정해야 한다. 이 구분을 묻는 문항이 매년 나온다.

**예제 1**: (C,T) = (1,4), (2,8), (2,16)

```
U = 1/4 + 2/8 + 2/16 = 0.25 + 0.25 + 0.125 = 0.625
RM 상한(n=3) = 0.780  →  0.625 ≤ 0.780 이므로 RM 스케줄 가능
EDF 는 U ≤ 1 이므로 당연히 가능
```

**예제 2**: (C,T) = (2,5), (2,7), (2,10)

```
U = 0.4 + 0.286 + 0.2 = 0.886
RM 상한 0.780 초과 → RM 판정 불가 (응답시간 분석 필요)
EDF 는 0.886 ≤ 1 이므로 스케줄 가능
```

## 4. 응답시간 분석 (RTA) — 정확한 판정

$$R_i^{(k+1)}=C_i+\sum_{j\in hp(i)}\left\lceil\frac{R_i^{(k)}}{T_j}\right\rceil C_j$$

$R_i^{(0)}=C_i$ 에서 시작해 수렴할 때까지 반복하고, **$R_i\le D_i$ 이면 스케줄 가능**하다.

**예제**: $\tau_1$(C=2,T=5), $\tau_2$(C=2,T=7), $\tau_3$(C=2,T=10), 마감=주기, RM 우선순위

$\tau_3$ 의 응답시간:

```
R⁰ = 2
R¹ = 2 + ⌈2/5⌉×2 + ⌈2/7⌉×2 = 2 + 2 + 2 = 6
R² = 2 + ⌈6/5⌉×2 + ⌈6/7⌉×2 = 2 + 4 + 2 = 8
R³ = 2 + ⌈8/5⌉×2 + ⌈8/7⌉×2 = 2 + 4 + 4 = 10
R⁴ = 2 + ⌈10/5⌉×2 + ⌈10/7⌉×2 = 2 + 4 + 4 = 10  ← 수렴

R₃ = 10 ≤ D₃ = 10 → 스케줄 가능
```

> **천장 함수 $\lceil\cdot\rceil$ 를 빠뜨리면 틀린다.** 고우선순위 작업이 "몇 번 끼어드는가"를 세는 것이므로 올림이다. 계산 과정을 표로 정리해 답안에 쓰면 부분점수가 확실하다.

## 5. 우선순위 역전 — 서술 최빈출

<figure><svg viewBox="0 0 534 258" class="fig" role="img" aria-label="우선순위 역전" style="max-width:534px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="62" y="66" text-anchor="end" class="b">H (높음)</text><line class="w dash" x1="74" y1="61" x2="514" y2="61" style="opacity:.35"/><text x="62" y="116" text-anchor="end" class="b">M (중간)</text><line class="w dash" x1="74" y1="111" x2="514" y2="111" style="opacity:.35"/><text x="62" y="166" text-anchor="end" class="b">L (낮음)</text><line class="w dash" x1="74" y1="161" x2="514" y2="161" style="opacity:.35"/><rect class="bx hi" x="75" y="146" width="78" height="30" rx="5"/><text x="114" y="166" text-anchor="middle" class="sm">lock 획득</text><rect class="bx ok" x="155" y="46" width="38" height="30" rx="5"/><text x="174" y="66" text-anchor="middle" class="sm">도착</text><rect class="bx hi" x="195" y="146" width="38" height="30" rx="5"/><text x="214" y="166" text-anchor="middle" class="sm"></text><rect class="bx used" x="195" y="46" width="198" height="30" rx="5"/><text x="294" y="66" text-anchor="middle" class="sm">lock 대기 (블록)</text><rect class="bx " x="235" y="96" width="118" height="30" rx="5"/><text x="294" y="116" text-anchor="middle" class="sm">M 실행 — H보다 먼저!</text><rect class="bx hi" x="355" y="146" width="38" height="30" rx="5"/><text x="374" y="166" text-anchor="middle" class="sm">unlock</text><rect class="bx ok" x="395" y="46" width="98" height="30" rx="5"/><text x="444" y="66" text-anchor="middle" class="sm">H 실행</text><path class="w hl thick nf" d="M234 30v-6h120v6"/><text x="294" y="18" text-anchor="middle" class="sm hlt b">우선순위 역전 구간</text><line class="ar" x1="74" y1="190" x2="514" y2="190" marker-end="url(#ah)"/><text x="514" y="206" text-anchor="end" class="sm">시간</text><text x="74" y="228" text-anchor="start" class="sm">해결 ① 우선순위 상속: lock을 쥔 L이 기다리는 H의 우선순위를 잠시 물려받아 M이 끼어들지 못함</text><text x="74" y="246" text-anchor="start" class="sm">해결 ② 우선순위 상한(ceiling): lock을 잡는 순간 그 lock을 쓰는 태스크 중 최고 우선순위로 올림</text></svg><figcaption>우선순위 역전 타임라인. L 이 lock 을 쥔 채 선점당하면, lock 과 상관없는 M 이 H 보다 먼저 실행된다. 화성 탐사선 Pathfinder 의 반복 리셋 원인으로 유명하다.</figcaption></figure>

**상황**

```
① 저우선순위 L 이 뮤텍스 획득
② 고우선순위 H 가 깨어나 같은 뮤텍스 요청 → 블록
③ 중간 우선순위 M 이 준비 상태가 되어 L 을 선점
④ 결과: H 가 M 보다도 오래 대기  ← 우선순위 역전
```

> **화성 탐사선 패스파인더(1997)** 사고가 이 문제로 발생했다. 워치독이 계속 리셋을 걸었고, 원격으로 우선순위 상속을 활성화해 해결했다. 서술형에서 사례로 언급하면 좋다.

**해결책**

| 기법 | 방식 |
|---|---|
| **우선순위 상속(PIP)** | 락을 쥔 L 의 우선순위를 대기 중인 H 수준으로 **일시 상승** |
| **우선순위 상한(PCP)** | 락마다 상한을 정해 획득 시 그 값으로 즉시 상승 |
| 무경합 설계 | 공유 자원 제거, 메시지 전달 사용 |

| | PIP | PCP |
|---|---|---|
| 상승 시점 | 실제 경합 발생 시 | **락 획득 즉시** |
| 데드락 | 방지 못함 | **방지 가능** |
| 구현 | 단순 | 복잡(상한 사전 계산) |
| 블로킹 횟수 | 여러 번 가능 | **최대 1회** |

## 6. 컨텍스트 스위칭

**저장 대상**: PC(프로그램 카운터), 스택 포인터, 범용 레지스터, 상태 레지스터(PSR), (FPU 사용 시) FPU 레지스터

$$\text{오버헤드}=\text{저장}+\text{복원}+\text{캐시/TLB 미스}$$

| | 프로세스 | 스레드 |
|---|---|---|
| 주소 공간 | 분리 | **공유** |
| 전환 비용 | 큼(**MMU·TLB 플러시**) | 작음 |
| 통신 | IPC 필요 | 전역 변수 |
| 안정성 | 격리됨 | 하나가 죽으면 전체 |

> **프로세스 전환이 비싼 이유**는 페이지 테이블 교체와 그로 인한 **TLB·캐시 무효화** 때문이다. 스레드는 주소 공간을 공유하므로 이 비용이 없다.

## 7. 태스크 상태

```
        생성
         ↓
      [준비] ⇄ [실행]
         ↑        ↓
      [대기/블록] ← (자원 요청, 지연)
         ↓
        종료
```

- **실행 → 준비**: 선점, 타임슬라이스 소진
- **실행 → 대기**: 세마포어 대기, `delay()`, I/O
- **대기 → 준비**: 자원 획득, 시간 만료

## 8. RTOS 서비스와 IPC

| 서비스 | 용도 | 주의 |
|---|---|---|
| 태스크 관리 | 생성·삭제·우선순위 변경 | |
| **세마포어** | 동기화·자원 관리 | 카운팅/이진 |
| **뮤텍스** | 상호배제 | **우선순위 상속 지원** |
| **메시지 큐** | 데이터 전달 | 복사 오버헤드 |
| 이벤트 플래그 | 다중 조건 대기 | |
| 메일박스 | 1개 메시지 | |
| 타이머 | 주기·원샷 | 콜백은 짧게 |

**ISR 에서 RTOS API 호출**: 반드시 **`FromISR` 접미사 버전**을 사용한다(FreeRTOS 의 `xSemaphoreGiveFromISR` 등). 일반 버전은 블로킹할 수 있어 인터럽트 컨텍스트에서 시스템을 멈춘다.

## 9. 워치독 타이머

```c
// 주기적으로 리셋(kick)하지 않으면 시스템 재부팅
wdt_enable(WDTO_2S);
while (1) {
    do_work();
    wdt_reset();          // 정상 동작 중임을 알림
}
```

> **워치독은 무한루프·데드락·폭주를 감지하는 최후의 방어선**이다. 주의: 여러 태스크가 각각 kick 하면 한 태스크가 죽어도 워치독이 리셋되지 않는다 → **모든 태스크의 생존 플래그를 확인한 뒤 한 곳에서만 kick** 하는 것이 올바른 설계다. 서술형 가점 포인트다.

## 정리

- 실시간은 **빠름이 아니라 예측 가능성(최악 실행시간 보장)**.
- $U=\sum C_i/T_i$. **RM 상한 $n(2^{1/n}-1)$ 은 충분조건**(3개=0.780), **EDF 는 $U\le1$ 필요충분**.
- 상한 초과 시 **응답시간 분석** $R=C+\sum\lceil R/T_j\rceil C_j$ 로 정확 판정(천장 함수 주의).
- **우선순위 역전** = L 이 락 보유 + M 이 L 선점 → H 가 M 보다 늦어짐. 해결은 **PIP/PCP**.
- 프로세스 전환이 비싼 이유는 **TLB·캐시 무효화**.
- ISR 에서는 **`FromISR`** API 를 쓴다.
- 워치독은 **한 곳에서만 kick**, 모든 태스크 생존 확인 후.
