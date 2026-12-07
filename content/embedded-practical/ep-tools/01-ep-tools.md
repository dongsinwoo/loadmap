---
id: ep-tools
title: "개발도구 · 컴파일 · 링커/로더"
level: core
minutes: 28
tags: ["컴파일", "링커", "로더", "gcc", "gdb", "JTAG", "Makefile"]
prereq: [ep-strategy]
summary: "컴파일 과정 빈칸과 링커·로더 기능은 확정 출제 구간"
---

## 1. 번역 프로그램의 정의 — 단답 그대로

| 용어 | 정의 |
|---|---|
| **컴파일러** | **고급 언어로 쓰인 원시 프로그램**을 그와 의미적으로 동등하게 컴퓨터에서 즉시 실행될 수 있는 형태의 **목적 프로그램으로 바꾸어 주는 번역 프로그램** |
| **크로스 컴파일러** | 원시 프로그램을 **컴파일러가 실행되는 환경과 다른 환경에 맞게** 기계어로 번역하는 컴파일러 |
| **어셈블러** | 어셈블리어를 기계어로 변환 |
| 인터프리터 | 한 줄씩 해석·실행 (목적 프로그램을 만들지 않음) |
| **링커** | 목적 모듈/프로그램 또는 라이브러리를 결합하여 **실행 가능한 적재 모듈을 생성**하는 프로그램. **외부 심볼의 주소를 결정하여 참조 링크를 치환** |
| **로더** | 외부 기억장치에 저장된 실행 가능한 적재 모듈을 **주기억장치로 옮기기 위해 메모리 할당·연결·재배치·적재를 담당**하는 서비스 프로그램 |

## 2. 컴파일 과정 — 빈칸 최빈출

<figure><svg viewBox="0 0 658 68" class="fig" role="img" aria-label="컴파일 과정" style="max-width:658px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="8" y="8" width="92" height="52" rx="7"/><text class="bt " x="54" y="31" text-anchor="middle">소스</text><text class="bt sub" x="54" y="47" text-anchor="middle">.c</text><line class="ar " x1="100" y1="34" x2="116" y2="34" marker-end="url(#ah)"/><rect class="bx " x="118" y="8" width="92" height="52" rx="7"/><text class="bt " x="164" y="31" text-anchor="middle">전처리기</text><text class="bt sub" x="164" y="47" text-anchor="middle">(cpp) → .i</text><line class="ar " x1="210" y1="34" x2="226" y2="34" marker-end="url(#ah)"/><rect class="bx " x="228" y="8" width="92" height="52" rx="7"/><text class="bt " x="274" y="31" text-anchor="middle">컴파일러</text><text class="bt sub" x="274" y="47" text-anchor="middle">(cc1) → .s</text><line class="ar " x1="320" y1="34" x2="336" y2="34" marker-end="url(#ah)"/><rect class="bx " x="338" y="8" width="92" height="52" rx="7"/><text class="bt " x="384" y="31" text-anchor="middle">어셈블러</text><text class="bt sub" x="384" y="47" text-anchor="middle">(as) → .o</text><line class="ar " x1="430" y1="34" x2="446" y2="34" marker-end="url(#ah)"/><rect class="bx hi" x="448" y="8" width="92" height="52" rx="7"/><text class="bt " x="494" y="31" text-anchor="middle">링커</text><text class="bt sub" x="494" y="47" text-anchor="middle">(ld)</text><line class="ar " x1="540" y1="34" x2="556" y2="34" marker-end="url(#ah)"/><rect class="bx " x="558" y="8" width="92" height="52" rx="7"/><text class="bt " x="604" y="31" text-anchor="middle">실행 파일</text><text class="bt sub" x="604" y="47" text-anchor="middle">(ELF)</text></svg><figcaption>컴파일 4단계와 산출물. "원시 프로그램 → 컴파일러 → 어셈블러 → ( ) → 실행 프로그램" 빈칸은 <b>링커</b>(2021·2023·2024).</figcaption></figure>

$$\text{원시 프로그램} \to \text{전처리(Preprocessor)} \to \text{컴파일러} \to \text{어셈블러} \to \boxed{\text{링커/로더}} \to \text{실행(목적) 프로그램}$$

| 단계 | 하는 일 | 산출물 |
|---|---|---|
| **전처리** | 주석 제거, **헤더 파일 병합**, 매크로 치환 | `.i` |
| **컴파일러** | 오류 처리, 코드 최적화, **어셈블리어로 변환** | `.s` |
| **어셈블러** | 어셈블리어를 **기계어 코드로 변환** | `.o` (오브젝트) |
| **링커** | 기계어 코드를 하나로 묶고 필요 정보 재배치 | 실행 파일 |

> **2021·2023 기출**: "원시 프로그램 → 컴파일러 → 어셈블러 → **( A )** → 실행 프로그램" → **링커**
> 고급 언어를 기계어로 바꾸는 과정을 **컴파일**, 어셈블리어를 기계어로 바꾸는 과정을 **어셈블**이라 한다.

## 3. gcc 컴파일 옵션

| 옵션 | 의미 |
|---|---|
| `-o` | 출력(output) 파일 지정 |
| `-c` | 링크하지 않고 **오브젝트 파일(.o)만 생성** |
| `-I` (대문자 아이) | **include 헤더 파일 디렉터리** 지정 |
| `-l` (소문자 엘) | 필요한 **라이브러리** 지정 (`-lm` → libm) |
| `-L` | 라이브러리 **디렉터리** 지정 |
| `-D` | 심볼 정의 — **`#define` 과 같은 기능** |
| `-g` | **디버깅 정보 포함** (gdb 사용 시 필수) |
| `-Wall` | 모든 경고 출력 |
| `-O` | 최적화 단계 지정 |

**최적화 옵션 (단답 출제)**

| 옵션 | 내용 |
|---|---|
| **-O0** | 기본값. **최적화를 수행하지 않음** |
| **-O1** | **코드 크기와 실행 시간만** 최적화 |
| **-O2** | **메모리 공간과 속도를 희생하지 않는 범위** 내의 모든 최적화 수행 |
| **-O3** | -O2 에 더해 **인라인 함수와 레지스터** 최적화 수행 |
| -Os | 코드 크기 우선 (임베디드에서 자주 사용) |

> 최적화를 켜면 드러나는 대표 버그가 **`volatile` 누락**이다. 디버그 빌드(-O0)에서는 되고 릴리즈(-O2)에서만 실패한다.

## 4. 링킹 방식 — 비교 서술

<figure><svg viewBox="0 0 540 180" class="fig" role="img" aria-label="정적 링킹과 동적 링킹" style="max-width:540px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="130" y="18" text-anchor="middle" class="b">정적 링킹 (.a)</text><text x="410" y="18" text-anchor="middle" class="b">동적 링킹 (.so)</text><rect class="bx " x="30" y="34" width="200" height="120" rx="7"/><text class="bt " x="130" y="99" text-anchor="middle"></text><rect class="bx " x="45" y="50" width="170" height="34" rx="7"/><text class="bt " x="130" y="72" text-anchor="middle">main.o 코드</text><rect class="bx hi" x="45" y="100" width="170" height="34" rx="7"/><text class="bt " x="130" y="122" text-anchor="middle">libc.a 코드 복사본</text><text x="130" y="172" text-anchor="middle" class="sm">빌드 때 복사 → 파일이 크고 독립적</text><rect class="bx " x="310" y="34" width="200" height="60" rx="7"/><text class="bt " x="410" y="61" text-anchor="middle">실행 파일</text><text class="bt sub" x="410" y="77" text-anchor="middle">(main 코드 + 참조만)</text><rect class="bx hi" x="310" y="120" width="200" height="34" rx="7"/><text class="bt " x="410" y="142" text-anchor="middle">libc.so (메모리에 한 번)</text><path class="ar nf dash" d="M410 94V118" marker-end="url(#ah)"/><text x="420" y="108" text-anchor="start" class="sm">실행할 때 연결</text><text x="410" y="172" text-anchor="middle" class="sm">여러 프로그램이 공유, 파일 작음</text></svg><figcaption>정적 링킹은 빌드할 때 라이브러리 코드를 실행 파일에 복사하고, 동적 링킹은 실행할 때 공유 라이브러리(.so)와 연결한다(2015·2022·2025).</figcaption></figure>

| 방식 | 정의 |
|---|---|
| **정적 링킹(Static)** | 실행 가능한 목적 파일을 만들 때 프로그램에서 사용하는 **모든 라이브러리 모듈을 복사**하는 방식 |
| **동적 링킹(Dynamic)** | 모든 모듈을 복사하지 않고 **해당 모듈의 주소만 가지고 있다가**, 런타임에 실행 파일과 라이브러리가 메모리에 위치될 때 그 주소로 가서 필요한 것을 가져오는 방식 |

| | 정적 | 동적 |
|---|---|---|
| 실행 파일 크기 | 큼 | **작음** |
| 메모리 | 프로세스마다 사본 | **공유(.so/.dll)** |
| 실행 속도 | 빠름 | 로딩 오버헤드 |
| 라이브러리 갱신 | **재빌드 필요** | 교체만 하면 됨 |
| 배포 | 의존성 없음 | 라이브러리 필요 |

> **2015·2022 기출**: "프로그램을 실행하는 중에 다른 목적 프로그램이 필요해졌을 때 그 프로그램과 연결하는 것 / 필요할 때만 라이브러리를 메모리에 올리는 방법" → **동적 링킹**

## 5. 로더의 4가지 기능과 종류

**기능 (순서까지 외운다)**

```
① 할당(Allocation) — 목적 프로그램이 적재될 주기억장치 공간 할당
② 연결(Linking)    — 다른 목적 프로그램이나 라이브러리 루틴과의 링크
③ 재배치(Relocation) — 상대 주소를 실제 적재 위치의 절대 주소로 치환
④ 적재(Loading)    — 실제 프로그램과 데이터를 주기억장소에 적재
```

**종류**

| 로더 | 특징 |
|---|---|
| 컴파일 즉시 로더(Compile and Go) | 컴파일러가 로더 역할까지 수행. 실행마다 컴파일 필요 |
| **절대 로더(Absolute Loader)** | **프로그래머가 지정한 주소에 적재**하는 기능만 가짐 (단순 적재) |
| **직접 연결 로더(Direct Linking Loader)** | 일반적인 로더. **할당·연결·재배치·적재 기능 모두 수행** |
| 동적 적재 로더(Dynamic Loading Loader) | 실행 시 **필요한 일부분만** 적재 |

## 6. Makefile

```make
<Target>: <Dependencies>
<TAB><Recipe>
```

- **Target**: 빌드 대상(생성할 파일명) / **Dependencies**: 의존 대상 / **Recipe**: 생성 명령, **반드시 Tab 들여쓰기**
- **매크로(변수) 사용 기호는 `$`** — `$(CC)`, `$(OBJS)` (2016 기출 단답)
- 내장 매크로: **`$@` = 타겟 이름**, **`$^` = 전체 의존 파일**, **`$<` = 첫 번째 의존 파일**

```make
CC      = arm-linux-gcc
CFLAGS  = -Wall -O2 -I./include
OBJS    = main.o driver.o

app: $(OBJS)
	$(CC) $(CFLAGS) -o $@ $^      # $@=app, $^=main.o driver.o

%.o: %.c
	$(CC) $(CFLAGS) -c -o $@ $<

clean:
	rm -f *.o app
```

> `make` 는 **타임스탬프를 비교해 변경된 파일만 다시 빌드**한다. 이것이 빌드 자동화의 핵심 원리다.

## 7. 호스트 환경과 타겟 환경의 도구

| 환경 | 소프트웨어 도구 | 테스트 도구 |
|---|---|---|
| **호스트** | **크로스 컴파일러**, System Library(컴파일·링킹에 필요한 S/W), **Utility(Binutils)** — 바이너리 압축·전송·관리 | **터미널**(타겟에 명령 입력, 결과 확인) |
| **타겟** | **JTAG S/W**(실행 코드 퓨징), **ISP**(보드에 올린 상태로 프로그램 수정) | **오실로스코프**(칩 동작 상태를 신호로 확인), 로직 애널라이저 |

## 8. 디버깅 도구

**교차 디버거의 주요 동작 3가지**

| 동작 | 내용 |
|---|---|
| **실행 제어** | **브레이크포인트/와치포인트**를 설정해 실행을 중단하고 데이터를 액세스하여 값 검증 |
| **상태 제어** | 시스템·프로세스 상태를 관찰하며 제어. **레지스터와 주기억장치 값을 읽거나 변경** |
| **실행 분석** | 소프트웨어를 실행하여 **실시간 추적** 및 메모리 참조 내역 분석 |

| 도구 | 설명 |
|---|---|
| **ICE (In-Circuit Emulator)** | **디버깅을 위한 인터페이스 장치**. 호스트와 패러럴 포트·이더넷·USB 로 연결 |
| **gdb** | GNU Debugger. **컴파일 시 `-g` 옵션을 붙여야** 사용 가능 |
| **JTAG** | 임베디드 하드웨어 **디버깅 인터페이스** 표준. 온칩 디버깅, 플래시 퓨징 |
| **Boundary Scan** | JTAG 에서 사용하는 기술로 **IC 의 불량 여부 판별 및 개발 시 디버깅 용도**로 사용 |
| **BDM (Background Debug Mode)** | 직접 디버깅이 어려운 임베디드 환경에서 외부로 정보를 제공하는 포트를 통해 디버깅을 제공하는 표준 인터페이스 |

> **2017 기출**: "임베디드 하드웨어 디버깅 인터페이스" → **JTAG**
> **2023 기출**: "JTAG 에서 사용하는 기술로 IC 의 불량 여부를 판별 및 디버깅 용도로 사용하는 것" → **Boundary Scan**

**gdb 기본 명령**: `break`(중단점), `run`, `next`/`step`, `continue`, `print`, `backtrace`(호출 스택), `info registers`, `x/16xb addr`(메모리 덤프).

<figure><svg viewBox="0 0 580 248" class="fig" role="img" aria-label="JTAG 바운더리 스캔" style="max-width:580px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx" x="110" y="30" width="320" height="160" rx="8"/><text x="396" y="146" text-anchor="end" class="b">IC (칩)</text><line class="w" x1="153" y1="44" x2="153" y2="16"/><rect class="cell" x="146" y="8" width="14" height="10"/><line class="w" x1="153" y1="176" x2="153" y2="204"/><rect class="cell" x="146" y="202" width="14" height="10"/><rect class="bx hi" x="140" y="44" width="26" height="22" rx="5"/><rect class="bx hi" x="140" y="154" width="26" height="22" rx="5"/><line class="w" x1="208" y1="44" x2="208" y2="16"/><rect class="cell" x="201" y="8" width="14" height="10"/><line class="w" x1="208" y1="176" x2="208" y2="204"/><rect class="cell" x="201" y="202" width="14" height="10"/><rect class="bx hi" x="195" y="44" width="26" height="22" rx="5"/><rect class="bx hi" x="195" y="154" width="26" height="22" rx="5"/><line class="w" x1="263" y1="44" x2="263" y2="16"/><rect class="cell" x="256" y="8" width="14" height="10"/><line class="w" x1="263" y1="176" x2="263" y2="204"/><rect class="cell" x="256" y="202" width="14" height="10"/><rect class="bx hi" x="250" y="44" width="26" height="22" rx="5"/><rect class="bx hi" x="250" y="154" width="26" height="22" rx="5"/><line class="w" x1="318" y1="44" x2="318" y2="16"/><rect class="cell" x="311" y="8" width="14" height="10"/><line class="w" x1="318" y1="176" x2="318" y2="204"/><rect class="cell" x="311" y="202" width="14" height="10"/><rect class="bx hi" x="305" y="44" width="26" height="22" rx="5"/><rect class="bx hi" x="305" y="154" width="26" height="22" rx="5"/><line class="w" x1="373" y1="44" x2="373" y2="16"/><rect class="cell" x="366" y="8" width="14" height="10"/><line class="w" x1="373" y1="176" x2="373" y2="204"/><rect class="cell" x="366" y="202" width="14" height="10"/><rect class="bx hi" x="360" y="44" width="26" height="22" rx="5"/><rect class="bx hi" x="360" y="154" width="26" height="22" rx="5"/><line class="ar hl" x1="166" y1="55" x2="194" y2="55" marker-end="url(#ah)"/><line class="ar hl" x1="195" y1="165" x2="167" y2="165" marker-end="url(#ah)"/><line class="ar hl" x1="221" y1="55" x2="249" y2="55" marker-end="url(#ah)"/><line class="ar hl" x1="250" y1="165" x2="222" y2="165" marker-end="url(#ah)"/><line class="ar hl" x1="276" y1="55" x2="304" y2="55" marker-end="url(#ah)"/><line class="ar hl" x1="305" y1="165" x2="277" y2="165" marker-end="url(#ah)"/><line class="ar hl" x1="331" y1="55" x2="359" y2="55" marker-end="url(#ah)"/><line class="ar hl" x1="360" y1="165" x2="332" y2="165" marker-end="url(#ah)"/><polyline class="w hl" points="386,55 404,55 404,165 388,165" marker-end="url(#ah)"/><line class="ar hl" x1="20" y1="55" x2="139" y2="55" marker-end="url(#ah)"/><text x="20" y="46" text-anchor="start" class="b">TDI</text><line class="ar hl" x1="140" y1="165" x2="22" y2="165" marker-end="url(#ah)"/><text x="20" y="184" text-anchor="start" class="b">TDO</text><rect class="bx " x="195" y="88" width="150" height="44" rx="7"/><text class="bt " x="270" y="115" text-anchor="middle">코어 로직</text><rect class="bx ok" x="460" y="80" width="110" height="60" rx="7"/><text class="bt " x="515" y="115" text-anchor="middle">TAP 컨트롤러</text><polyline class="w " points="430,110 458,110"/><text x="515" y="162" text-anchor="middle" class="sm">TCK (클럭)</text><text x="515" y="178" text-anchor="middle" class="sm">TMS (모드 선택)</text><text x="270" y="236" text-anchor="middle" class="sm">핀마다 붙은 스캔 셀(■)을 직렬로 이어 TDI → TDO 로 밀어 넣고 읽는다</text></svg><figcaption>JTAG(IEEE 1149.1) 바운더리 스캔(2017·2023). 신호선은 <b>TDI · TDO · TCK · TMS</b>(+TRST). 칩 핀마다 스캔 셀을 두고 직렬로 이어 핀 값을 읽고 써서, 보드를 뜯지 않고 납땜 불량·IC 불량을 찾는다.</figcaption></figure>

## 9. 커널·시스템 디버깅 도구

| 도구 | 용도 |
|---|---|
| `printk` + `dmesg` | 커널 메시지 출력·확인 (**커널에서의 printf 는 `printk`**) |
| `strace` / `ltrace` | 시스템 콜 / 라이브러리 호출 추적 |
| `objdump -d` | 역어셈블로 컴파일 결과 확인 |
| `readelf -a` | ELF 구조·심볼 확인 |
| `nm` | 심볼 목록 |
| `oops` 메시지 | 커널 오류 시 호출 스택·레지스터 덤프 |

## 정리

- **컴파일러/크로스 컴파일러/링커/로더** 정의 문장을 그대로 쓸 수 있어야 한다.
- 컴파일 과정: 전처리 → 컴파일러 → 어셈블러 → **링커** → 실행 파일.
- gcc: `-c`(오브젝트), **`-g`(디버깅)**, `-I/-l/-L`, `-D`(define), **-O0~-O3** 의미.
- **정적 링킹 = 모두 복사, 동적 링킹 = 주소만 갖고 런타임에 연결**.
- 로더 4기능: **할당·연결·재배치·적재**. 절대 로더는 지정 주소 적재만.
- Makefile: Target/Dependencies/Recipe(Tab), 매크로 기호 **`$`**, `$@`·`$^`·`$<`.
- **ICE(에뮬레이터) / gdb(-g 필요) / JTAG(디버깅 인터페이스) / Boundary Scan(IC 불량 판별)**.
