---
id: ep-porting
title: "커널 포팅 · 부트로더 · 교차개발환경"
level: core
minutes: 28
tags: ["커널포팅", "부트로더", "크로스컴파일", "BSP", "make"]
prereq: [ep-boot]
summary: "크로스 컴파일러는 9개년 중 5개년 출제 — 최다 빈출 주제"
---

## 1. 교차(크로스) 개발 환경 — 최빈출

<figure><svg viewBox="0 0 580 236" class="fig" role="img" aria-label="교차 개발 환경" style="max-width:580px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="10" y="20" width="170" height="196" rx="7"/><text class="bt " x="95" y="83" text-anchor="middle">호스트 (PC, x86)</text><text class="bt sub" x="95" y="99" text-anchor="middle"></text><text class="bt sub" x="95" y="115" text-anchor="middle">에디터 · 크로스 컴파일러</text><text class="bt sub" x="95" y="131" text-anchor="middle">(arm-linux-gcc)</text><text class="bt sub" x="95" y="147" text-anchor="middle">TFTP · NFS 서버</text><text class="bt sub" x="95" y="163" text-anchor="middle">gdb</text><rect class="bx " x="400" y="20" width="170" height="196" rx="7"/><text class="bt " x="485" y="83" text-anchor="middle">타깃 보드 (ARM)</text><text class="bt sub" x="485" y="99" text-anchor="middle"></text><text class="bt sub" x="485" y="115" text-anchor="middle">부트로더 (U-Boot)</text><text class="bt sub" x="485" y="131" text-anchor="middle">커널 · 루트 FS</text><text class="bt sub" x="485" y="147" text-anchor="middle">gdbserver</text><text class="bt sub" x="485" y="163" text-anchor="middle">작은 RAM · 플래시</text><line class="ar" x1="182" y1="52" x2="398" y2="52" marker-end="url(#ah)" marker-start="url(#ah)"/><text x="290" y="45" text-anchor="middle" class="sm">시리얼(UART) — 콘솔</text><line class="ar" x1="182" y1="98" x2="398" y2="98" marker-end="url(#ah)" marker-start="url(#ah)"/><text x="290" y="91" text-anchor="middle" class="sm">이더넷 — TFTP · NFS</text><line class="ar" x1="182" y1="144" x2="398" y2="144" marker-end="url(#ah)" marker-start="url(#ah)"/><text x="290" y="137" text-anchor="middle" class="sm">JTAG — 디버깅·플래시 기록</text><line class="ar" x1="182" y1="190" x2="398" y2="190" marker-end="url(#ah)" marker-start="url(#ah)"/><text x="290" y="183" text-anchor="middle" class="sm">USB — 다운로드</text></svg><figcaption>호스트에서 크로스 컴파일해 타깃으로 보낸다. 시리얼은 콘솔, 이더넷은 TFTP(이미지 전송)·NFS(루트 FS), JTAG 은 디버깅과 플래시 기록에 쓴다.</figcaption></figure>

**크로스 컴파일러 정의 (그대로 외운다)**

> 원시 프로그램의 **번역이 이루어지는 컴퓨터와 번역된 기계어가 이용되는 컴퓨터가 서로 다른 기종**일 때 사용하는 컴파일러. = 컴파일러가 **실행되는 플랫폼이 아닌 다른 플랫폼에서 실행 가능한 코드**를 생성하는 컴파일러.

> 2016·2017·2020·2021·2023 출제. 표현이 매년 조금씩 달라도 답은 **크로스 컴파일러**(교차 컴파일러) 하나다. "개발 환경과 실행 환경이 상이한 것"을 물으면 **교차 개발 환경**.

**교차 개발 환경이 필요한 이유 (서술형 3가지)**

```
① 개발 초기의 타깃 하드웨어에는 아무런 프로그램도 설치되어 있지 않다.
② 타깃 시스템의 하드웨어 구성이 컴파일을 수행하기에 적합하지 않다.
③ 타깃은 대부분 소형·특수 목적 시스템이라 자원 제약이 크다
   (모니터·키보드조차 없는 경우가 대부분이다).
```

**교차 개발 환경의 구성 요소**

| 요소 | 내용 |
|---|---|
| **Host 컴퓨터** | 개발을 수행하는 PC. 소프트웨어 개발 도구(**Cross Compiler, System Library, Utility/Binutils**)와 테스트 도구(**Terminal**) |
| **타겟 보드** | 실제로 프로그램이 설치·실행되는 보드. 하드웨어 개발 도구(**JTAG S/W, ISP**)와 테스트 도구(**오실로스코프**) |
| **Tool Chain** | 개발에 공통으로 필요한 도구 집합 — Compiler(크로스 컴파일러) + Library(GNU C library) + Utility(Binutils) |
| **BSP** | Board Support Package — 보드 포팅·설정 도구 |

**BSP (Board Support Package)**: 임베디드 시스템에서 **타겟 보드에 포팅될 소프트웨어와 이를 개발하는 데 필요한 패키지**.

| BSP 구성 | 설명 |
|---|---|
| 부트로더 | 초기화 및 커널 적재 |
| **OAL** | OEM Adaptation Layer — 하드웨어와 소프트웨어를 연결해 주는 **HAL(Hardware Abstraction Layer)** 계층 |
| 디바이스 드라이버 | 주변 장치 초기화 및 제어 |
| Configuration | 환경변수·레지스터 초기 설정 파일 |

**ISP (In-System Programming)**: EEPROM·Flash 메모리가 장착된 **보드에 올린 상태 그대로 프로그램을 수정**하는 방식.

## 2. 부트로더

**정의**: 커널 또는 OS 를 메모리에 올리는 과정에서 **하드웨어를 초기화하고, 커널을 압축 해제한 후 메모리에 적재하며, 제어를 OS 에 넘기는** 프로그램.

**종류 (단답 출제)**

| 부트로더 | 용도 |
|---|---|
| **LILO, GRUB** | 리눅스용, 주로 대형 서버·PC |
| **U-Boot** | 주로 **ARM** 임베디드 보드 |
| **BLOB** | Intel Xscale Core 기반 CPU |
| **Eboot** | Windows CE 환경 |

**부트로더의 기능**

```
① 하드웨어 초기화 — CPU 속도, 메모리 타이밍, 인터럽트, UART, GPIO
② Flash Device 초기화
③ 네트워크 디바이스 초기화
④ Root File System 이미지 적재
⑤ 커널을 메모리에 적재하고 실행 주소를 커널 시작 주소로 점프
⑥ 부트 옵션 설정을 위한 사용자 인터페이스 제공
```

**부트로더를 제품에 탑재하는 방법**

- 롬 라이터로 ROM(EEPROM)에 기록 후 부착
- **ICE 장비**로 플래시에 탑재 (**JTAG 포트로 퓨징**)
- JTAG 동글 이용
- **Ethernet + TFTP** 로 포팅 — 단, **부트로더가 이미 탑재되어 있어야 가능**

## 3. 커널 포팅

**정의**: 커널을 **특정 타겟 보드의 하드웨어 환경 및 응용에 맞게 수정하는 과정**. (= 임베디드 시스템의 컨트롤러 보드에 리눅스 커널을 올리기 위해 수정하는 과정)

**커널 포팅 6단계**

```
① 커널 소스 풀기      — 오리지널 커널 다운로드 후 압축 해제
② 커널 패치          — CPU 아키텍처용 core 패치 + 개발 보드용 board 패치
③ 커널 Configuration — 타겟 보드 구성요소/기능 옵션 선택
                       (make menuconfig / make xconfig)
④ 커널 컴파일        — make 로 빌드, make zImage 로 압축 이미지 생성
⑤ tftp 전송          — tftp 로 zImage 전송 (JTAG·직렬 통신도 가능)
⑥ 플래시 퓨징        — 보드 RAM 의 커널 이미지를 Flash 에 기록
```

**커널 빌드 명령 순서 (단답·순서형)**

| 명령 | 역할 |
|---|---|
| `make mrproper` | 커널 구성요소 간 **의존관계 설정 제거**(설정 파일까지 초기화) |
| `make config` / `menuconfig` | 커널 구성 |
| `make dep` | 선택한 구성 간 **의존 관계 확인** |
| `make clean` | 오브젝트 파일·임시 생성 파일 제거 |
| `make bzImage` / `zImage` | 실행 가능한 **커널 이미지 빌드** |
| `make modules` | 모듈로 선택한 항목 빌드 |
| `make install` / `modules_install` | 커널 이미지·모듈을 지정 위치에 설치 |

**커널 설정 파일**: `Kconfig`(설정 항목 정의) → `.config`(현재 설정 결과) → `defconfig`(보드별 기본 설정). `make <board>_defconfig` 로 기본 설정을 불러온 뒤 `menuconfig` 로 수정한다.

<figure><svg viewBox="0 0 430 372" class="fig" role="img" aria-label="커널 설정 파일 흐름 빈칸" style="max-width:430px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="14" y="10" width="180" height="52" rx="7"/><text class="bt " x="104" y="33" text-anchor="middle">(1) ________</text><text class="bt sub" x="104" y="49" text-anchor="middle">설정 항목·기본값·의존관계 정의</text><rect class="bx hi" x="236" y="10" width="180" height="52" rx="7"/><text class="bt " x="326" y="33" text-anchor="middle">(2) ________</text><text class="bt sub" x="326" y="49" text-anchor="middle">대상 보드의 기본 선택값 저장</text><rect class="bx " x="115" y="92" width="200" height="44" rx="7"/><text class="bt " x="215" y="111" text-anchor="middle">make &lt;보드명&gt;_defconfig</text><text class="bt sub" x="215" y="127" text-anchor="middle">기본 설정으로 초기화</text><rect class="bx hi" x="115" y="164" width="200" height="50" rx="7"/><text class="bt " x="215" y="186" text-anchor="middle">(3) ________</text><text class="bt sub" x="215" y="202" text-anchor="middle">현재 선택된 커널 설정값 저장</text><rect class="bx " x="115" y="244" width="200" height="44" rx="7"/><text class="bt " x="215" y="263" text-anchor="middle">make menuconfig</text><text class="bt sub" x="215" y="279" text-anchor="middle">필요한 설정 수정 후 저장</text><rect class="bx " x="115" y="318" width="200" height="44" rx="7"/><text class="bt " x="215" y="337" text-anchor="middle">make</text><text class="bt sub" x="215" y="353" text-anchor="middle">설정값을 반영해 커널 빌드</text><line class="ar " x1="104" y1="62" x2="165" y2="90" marker-end="url(#ah)"/><line class="ar " x1="326" y1="62" x2="265" y2="90" marker-end="url(#ah)"/><line class="ar " x1="215" y1="136" x2="215" y2="162" marker-end="url(#ah)"/><line class="ar " x1="215" y1="214" x2="215" y2="242" marker-end="url(#ah)"/><line class="ar " x1="215" y1="288" x2="215" y2="316" marker-end="url(#ah)"/><path class="ar nf dash" d="M14 62V266H113" marker-end="url(#ah)"/><text x="20" y="200" text-anchor="start" class="sm">설정 항목 참조</text><path class="ar nf dash" d="M315 266H395V189H317" marker-end="url(#ah)"/><text x="400" y="230" text-anchor="start" class="sm">저장</text></svg><figcaption>2019 기출 그림. 정답: (1) <b>Kconfig</b> — 설정 항목·기본값·의존 관계 정의, (2) <b>보드명_defconfig</b> — 대상 보드의 기본 선택값, (3) <b>.config</b> — 현재 선택된 설정값(빌드가 읽는 파일).</figcaption></figure>

## 4. TFTP — 임베디드 전송의 표준

**TFTP (Trivial File Transfer Protocol)**: FTP 와 마찬가지로 파일을 전송하지만 **더 단순한 방식**이며 **UDP 를 이용**한다. 임베디드 개발 시 **호스트와 타깃 보드 사이에 이미지를 전송**할 때 사용한다.

| | FTP | TFTP |
|---|---|---|
| 전송 계층 | TCP(20/21) | **UDP(69)** |
| 인증 | 있음 | **없음** |
| 기능 | 디렉터리 조작 등 다양 | 읽기/쓰기만 |
| 용도 | 일반 파일 전송 | **부트 이미지·펌웨어 전송** |

> 2017 기출: "간이 파일 전송 규약" → **tftp**

## 5. 안드로이드 빌드 파일 (2019 기출)

| 파일 | 위치 | 역할 |
|---|---|---|
| **Android.mk** | `/jni` 폴더 | 빌드 시스템의 **소스 파일 및 공유 라이브러리를 설명**, 여러 소스를 하나의 모듈로 빌드 |
| **Application.mk** | `/jni` 폴더 | **프로젝트 전체 설정** 지정 (ABI, 플랫폼 등) |

안드로이드 UI 관련 단답: **레이아웃(Layout)** — XML 에서 View 를 원하는 대로 배치되도록 지정하는 것. (뷰 = 화면 구성 요소, 위젯 = 컨트롤 역할)

## 6. 리눅스 런레벨과 시스템 초기화

**`/etc/inittab`** — 리눅스에서 **run level 을 설정하는 파일**.

| 런레벨 | 의미 |
|---|---|
| 0 | halt (시스템 종료) |
| 1 | **Single user mode** (복구 모드, 관리자 셸) |
| 2 | 네트워크 없는 다중 사용자 텍스트 모드 |
| 3 | **Full multiuser mode** (텍스트 유저 모드) |
| 4 | unused (임의 정의) |
| 5 | X11 — **그래픽 유저 모드** |
| 6 | reboot |

## 7. 임베디드 리눅스 유틸리티

- **busybox**: UNIX 의 유틸리티 명령들을 **하나의 실행 파일로 통합**한 애플리케이션. 임베디드에서 용량을 절약하며 다양한 명령 실행을 지원한다.
- **shell**: UNIX/Linux 의 대화형 인터페이스로 커널과 사용자 사이에서 명령어나 프로그램을 실행하는 **해석기**. (C shell 프롬프트 기호는 **%**, Bourne 계열은 `$`, root 는 `#`)
- **udev**: 실제로 존재하는 장치에 대한 파일만 포함하는 **동적 장치 디렉터리**를 제공하는 디바이스 드라이버 접근 인터페이스.

## 정리

- **크로스 컴파일러 = 번역하는 기계와 실행하는 기계가 다를 때 쓰는 컴파일러** — 최다 빈출.
- 교차 개발이 필요한 이유 3가지(프로그램 없음 / 컴파일 부적합 / 자원 제약)를 문장으로 준비.
- 툴체인 = 컴파일러 + 라이브러리 + 유틸리티, **BSP = 부트로더 + OAL(HAL) + 드라이버 + 설정**.
- 부트로더: **U-Boot(ARM)**, LILO/GRUB(PC), Eboot(WinCE), BLOB(Xscale).
- 커널 포팅 6단계 / 빌드 명령 `mrproper → config → dep → clean → bzImage → modules → install`.
- **TFTP = UDP 기반 간이 전송**, 이미지 전송의 표준.
- `/etc/inittab` 런레벨: **1=단일 사용자, 3=텍스트 다중, 5=그래픽, 6=재부팅**.
