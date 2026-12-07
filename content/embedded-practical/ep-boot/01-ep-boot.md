---
id: ep-boot
title: "스타트업 코드 · 부팅 · ELF"
level: core
minutes: 30
tags: ["스타트업", "부트로더", "MBR", "ELF", "initrd", "MTD"]
prereq: [ep-strategy]
summary: "순서 나열형이 그대로 출제되는 챕터 — 번호까지 외운다"
---

## 1. 스타트업 코드 — 7단계 암기 (2015·2020 기출)

**정의**: MCU 에 **전원이 인가되었을 때 처음 실행되는 코드**로, 칩 초기화·데이터 메모리 및 코드 메모리 배치 등 MCU 의 시작 과정을 실행하는 코드. **Boot code, bootstrap, BIOS** 라고도 한다.

```
① Power-On Self-Test 수행 (POST)
② 인터럽트 벡터 테이블 셋업
③ 모든 인터럽트 실행 차단
④ 장치 초기화 (GPIO, SDRAM, Clock, Watch-dog 등)
⑤ 메모리 영역 초기화 (Stack, BSS 영역 등)
⑥ 부트로더를 SDRAM 으로 복사
⑦ 부트로더 실행으로 점프
```

> 순서를 뒤섞어 주고 나열시키는 형태로 나온다. **"POST → 벡터 테이블 → 인터럽트 차단 → 장치 → 메모리 → 복사 → 점프"** 로 리듬을 만들어 외운다.

**C 런타임 관점의 메모리 초기화 과정**

```
① 메모리 제어기 초기화
② ROM 의 Data(RO, RW)를 RAM 에 복사        ← .data 섹션
③ ZI(Zero Init) 영역 생성 후 0으로 초기화   ← .bss 섹션
④ Stack 영역 생성
⑤ Heap 영역 생성
⑥ main() 함수 호출
```

> **왜 .bss 는 ROM 을 차지하지 않는가?** 초기값이 모두 0 이므로 값을 저장할 필요 없이 시작 코드가 0 으로 채우면 된다. 반면 .data 는 초기값을 ROM 에 두었다가 RAM 으로 복사한다. 이 대비가 서술형으로 나온다.

<figure><svg viewBox="0 0 360 278" class="fig" role="img" aria-label="스타트업 코드 순서" style="max-width:360px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="8" width="340" height="32" rx="7"/><text class="bt " x="180" y="29" text-anchor="middle">인터럽트 벡터 테이블 설정</text><line class="ar " x1="180" y1="40" x2="180" y2="52" marker-end="url(#ah)"/><rect class="bx " x="10" y="54" width="340" height="32" rx="7"/><text class="bt " x="180" y="75" text-anchor="middle">모든 인터럽트 차단</text><line class="ar " x1="180" y1="86" x2="180" y2="98" marker-end="url(#ah)"/><rect class="bx " x="10" y="100" width="340" height="32" rx="7"/><text class="bt " x="180" y="121" text-anchor="middle">클럭·워치독·SDRAM 컨트롤러·GPIO 초기화</text><line class="ar " x1="180" y1="132" x2="180" y2="144" marker-end="url(#ah)"/><rect class="bx " x="10" y="146" width="340" height="32" rx="7"/><text class="bt " x="180" y="167" text-anchor="middle">스택 설정, BSS 0으로 초기화, Data 복사</text><line class="ar " x1="180" y1="178" x2="180" y2="190" marker-end="url(#ah)"/><rect class="bx hi" x="10" y="192" width="340" height="32" rx="7"/><text class="bt " x="180" y="213" text-anchor="middle">부트로더를 SDRAM으로 복사</text><line class="ar " x1="180" y1="224" x2="180" y2="236" marker-end="url(#ah)"/><rect class="bx hi" x="10" y="238" width="340" height="32" rx="7"/><text class="bt " x="180" y="259" text-anchor="middle">부트로더(또는 C main)로 점프</text></svg><figcaption>스타트업 코드가 하는 일을 흐름으로 본 것. 목표는 "C 코드가 돌 수 있는 환경"(스택, .data 복사, .bss 0 초기화)을 만드는 것이다. 2024 기출은 정의 문장("어셈블리로 작성, 상위 언어 프로그램이 실행될 수 있게 초기화")으로 물었다.</figcaption></figure>

## 2. OS 부팅 과정 (7단계)

<figure><svg viewBox="0 0 706 70" class="fig" role="img" aria-label="임베디드 리눅스 부팅" style="max-width:706px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="8" y="8" width="100" height="54" rx="7"/><text class="bt " x="58" y="32" text-anchor="middle">전원 ON</text><text class="bt sub" x="58" y="48" text-anchor="middle">(리셋 벡터)</text><line class="ar " x1="108" y1="35" x2="124" y2="35" marker-end="url(#ah)"/><rect class="bx hi" x="126" y="8" width="100" height="54" rx="7"/><text class="bt " x="176" y="32" text-anchor="middle">스타트업 코드</text><text class="bt sub" x="176" y="48" text-anchor="middle">(어셈블리)</text><line class="ar " x1="226" y1="35" x2="242" y2="35" marker-end="url(#ah)"/><rect class="bx " x="244" y="8" width="100" height="54" rx="7"/><text class="bt " x="294" y="32" text-anchor="middle">부트로더</text><text class="bt sub" x="294" y="48" text-anchor="middle">(U-Boot 등)</text><line class="ar " x1="344" y1="35" x2="360" y2="35" marker-end="url(#ah)"/><rect class="bx " x="362" y="8" width="100" height="54" rx="7"/><text class="bt " x="412" y="32" text-anchor="middle">커널</text><text class="bt sub" x="412" y="48" text-anchor="middle">압축 해제·초기화</text><line class="ar " x1="462" y1="35" x2="478" y2="35" marker-end="url(#ah)"/><rect class="bx " x="480" y="8" width="100" height="54" rx="7"/><text class="bt " x="530" y="32" text-anchor="middle">루트 FS</text><text class="bt sub" x="530" y="48" text-anchor="middle">마운트</text><line class="ar " x1="580" y1="35" x2="596" y2="35" marker-end="url(#ah)"/><rect class="bx " x="598" y="8" width="100" height="54" rx="7"/><text class="bt " x="648" y="32" text-anchor="middle">init</text><text class="bt sub" x="648" y="48" text-anchor="middle">(PID 1)</text></svg><figcaption>임베디드 리눅스 부팅 전체 흐름. 리셋 벡터 → 스타트업 코드 → 부트로더가 커널을 RAM 에 올림 → 커널 초기화 → 루트 FS 마운트 → init(PID 1).</figcaption></figure>

```
① 전원 인가 → Reset Vector 값이 PC 에 적재되며 부팅 시작
   (ROM/Flash 의 첫 주소, 그 자리에 스타트업 코드가 있다)
② 스타트업 코드가 POST 수행 및 초기화
③ 부트 디스크의 MBR 을 찾아 부트로더를 RAM 으로 로딩
   (부트 디스크는 첫 섹터 마지막 2바이트가 0x55, 0xAA)
④ 부트로더 실행
⑤ 커널을 로딩하고 커널 압축 해제
⑥ 커널 실행 및 파일 시스템 구성
⑦ init 프로세스(OS 프로세스) 구동
```

**MBR (Master Boot Record)**: 플래시나 하드디스크의 **첫 번째 데이터 저장 공간**으로 **파티션 정보와 부트로더 정보**가 담겨 있는 곳. (2023 기출 단답)

**BIOS**: 전원을 켜면 맨 처음 컴퓨터의 제어를 맡아 가장 기본적인 기능을 처리하는 프로그램(롬바이오스). 소프트웨어 계층 중 가장 낮은 계층. 구성 루틴은 **스타트업 루틴, 서비스 처리 루틴, 하드웨어 인터럽트 처리**.

## 3. 리눅스 커널 초기화 과정

```
① SVC 모드 전환 및 인터럽트 중지
② 메모리 관련 초기화 — 페이지 테이블, MMU, Cache 설정 / 스택·BSS 초기화
③ 커널 서비스 초기화 — init/main.c 의 start_kernel() 호출
   (배너 출력, 트랩 초기화, 인터럽트 초기화 → 완료 후 인터럽트 Enable)
④ 시그널 및 IPC 초기화 — 슬랩 캐시 생성, 세마포어·메시지 큐·공유 메모리 초기화
⑤ 입출력 장치 초기화 — 버스, 소켓, 장치 드라이버
⑥ RAMDISK 로딩 및 파일 시스템 마운팅 — 루트/디바이스 파일 시스템
⑦ init 프로세스 실행
```

> 2020·2021 기출: "안드로이드/리눅스 커널 소스 트리에서 main 함수(시작 코드)가 있는 디렉터리는?" → **init** (`init/main.c`)

## 4. 초기 RAM Disk (initrd)

**정의**: OS 부팅에 필요한 **최소 구성요소를 속도가 빠른 RAM 에 적재**하여 사용하기 위한 방식. BIOS 가 IDE 장치만 인식하여 SCSI 장치를 부트 디스크로 쓸 수 없었던 문제 등을 해결한다.

**수행 과정**

```
① 부트로더가 커널과 초기 RAM Disk 이미지를 로드
② 커널이 메모리에 RAM Disk 를 만들고 initrd 이미지 압축 해제
③ RAM Disk 를 루트 파일 시스템으로 마운트
④ 추가 드라이버 로드 또는 구동 스크립트 실행
⑤ 실제 디스크를 루트 파일 시스템으로 마운트하고 initrd 제거
```

**initrd 이미지 제작 명령 순서**

```bash
dd if=/dev/zero of=ramdisk_image.img count=4096 bs=1024   # 4MB 빈 파일 생성
mkfs -t ext2 ramdisk_image.img                            # ext2 로 포맷
mount -t ext2 -o loop ramdisk_image.img /RAM_DISK         # loop 디바이스로 마운트
# 필요한 파일 복사
umount /RAM_DISK
# bootloader 로 전송
```

> **loop device** = 파일을 블록 디바이스처럼 다루게 해 주는 가상 블록 디바이스.

## 5. ELF 포맷과 Binutils

<figure><svg viewBox="0 0 350 236" class="fig" role="img" aria-label="ELF 구조" style="max-width:350px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="10" y="8" width="330" height="28" rx="7"/><text class="bt " x="175" y="27" text-anchor="middle">ELF Header (매직넘버 7F 45 4C 46)</text><rect class="bx " x="10" y="40" width="330" height="28" rx="7"/><text class="bt " x="175" y="59" text-anchor="middle">Program Header Table (로더용: 세그먼트)</text><rect class="bx " x="10" y="72" width="330" height="28" rx="7"/><text class="bt " x="175" y="91" text-anchor="middle">.text (코드)</text><rect class="bx " x="10" y="104" width="330" height="28" rx="7"/><text class="bt " x="175" y="123" text-anchor="middle">.rodata (상수)</text><rect class="bx " x="10" y="136" width="330" height="28" rx="7"/><text class="bt " x="175" y="155" text-anchor="middle">.data (초기화된 전역)</text><rect class="bx " x="10" y="168" width="330" height="28" rx="7"/><text class="bt " x="175" y="187" text-anchor="middle">.bss (0 초기화 전역, 파일 공간 없음)</text><rect class="bx " x="10" y="200" width="330" height="28" rx="7"/><text class="bt " x="175" y="219" text-anchor="middle">Section Header Table (링커용)</text></svg><figcaption>ELF 구조. 로더는 Program Header(세그먼트)를, 링커는 Section Header(섹션)를 본다. .bss 는 파일에 공간을 차지하지 않는다. ELF 정보를 보는 도구는 <b>readelf</b>(2025).</figcaption></figure>

**ELF (Executable and Linkable Format)**: **실행 파일, 오브젝트 파일, 공유 라이브러리, 코어 덤프**의 구조를 정의하는 표준 형식.

| 구성 | 역할 |
|---|---|
| **ELF Header** | 전체 파일 구조 정보를 담은 로드맵 |
| **Program Header Table** | 실행을 위해 메모리에 재배치되기 위한 정보 (**세그먼트** 단위) |
| **Section Header Table** | 섹션 정보 — **링킹 시 활용** |

**섹션(Section)**

| 섹션 | 내용 |
|---|---|
| `.text` | 코드 영역 (읽기 전용) |
| `.data` | **초기화된** 전역/정적 변수 |
| `.rodata` | 읽기 전용 상수 |
| `.bss` | **초기화되지 않은** 전역/정적 변수 (0 으로 초기화) |

> **세그먼트 = 섹션들의 집합**. 데이터 용도에 따른 논리적 구분 단위다.

**Binutils — 바이너리 관련 GNU 유틸리티 패키지**

| 도구 | 기능 |
|---|---|
| `ld` | GNU 링커 |
| `as` | GNU 어셈블러 |
| `ar` | 라이브러리(아카이브) 생성·수정 |
| `nm` | 오브젝트 파일의 **심볼 출력** |
| `objdump` | 오브젝트 파일 정보 출력(역어셈블) |
| **`readelf`** | **ELF 파일의 내부 구조와 내용을 읽고 표시** |
| `objcopy` | 오브젝트 파일 형식 변환 (ELF → bin/hex) |
| `strip` | 심볼 정보 제거 (바이너리 크기 축소) |
| `strings` | 파일 내 문자열 표시 |

> 2016·2020 기출 반복: "ELF 파일의 내부 구조와 내용을 읽고 표시해 주는 리눅스 명령어" → **readelf**

**ARM 교차 개발 툴 이름 규칙**: `arm-linux-gcc`(C 컴파일러), `arm-linux-ld`(링커), `arm-linux-as`(어셈블러), `arm-linux-ar`(라이브러리), `arm-linux-nm`, `arm-linux-objcopy`, `arm-linux-strip`, `arm-linux-strings`.

## 6. 메모리 리매핑

**정의**: ARM SoC 에서 전원이 인가되면 물리 주소 **0x00번지에 ROM/Flash 를 할당**하고, **초기화 이후 RAM 을 0x00번지에 할당하도록 메모리 구조를 변경하는 기법**.

> **이유**: 리셋 벡터를 읽으려면 처음엔 0번지가 ROM 이어야 하지만, **예외 처리·인터럽트 벡터를 런타임에 바꾸려면** 0번지가 RAM 이어야 한다. 이 한 문장이 서술형 정답이다.

**메모리 시스템 설계 과정**

```
① RAM, ROM, I/O Device 의 필요 조건·크기·칩 수 결정
② 메모리 맵 작성
③ 어드레스 디코딩 로직 작성
④ 칩 셀렉트(Chip Select) 로직 설계
⑤ 메모리 테이블 작성 및 버스 접속 설계
```

## 7. 플래시 메모리와 MTD

**MTD (Memory Technology Device)**: **플래시 메모리를 블록 디바이스처럼 사용하기 위한 I/O 기술**로, 하드웨어 장치와 **VFS 사이에 표준 인터페이스**를 제공한다. 플래시 메모리 장치에서 **여러 개의 파티션을 나눌 수 있게** 한다. (DoC — Disk on Chip 지원을 위해 개발)

> 2016·2021 기출 반복 단답. "플래시를 블록 디바이스처럼 사용하기 위한 것" → **MTD**

**플래시의 특성**: 읽기는 바이트 단위지만 **쓰기 전에 블록 단위 소거**가 필요하고, 소거 횟수에 수명 제한이 있다. 그래서 **웨어 레벨링(wear leveling)** 과 플래시 전용 파일 시스템(JFFS2, YAFFS)이 필요하다.

## 정리

- **스타트업 코드 7단계**: POST → 벡터테이블 → 인터럽트 차단 → 장치 초기화 → 메모리 초기화 → 부트로더 복사 → 점프.
- **부팅 7단계**: 리셋벡터 → 스타트업/POST → **MBR** 에서 부트로더 로딩 → 부트로더 → 커널 압축 해제 → 파일시스템 → init.
- **MBR = 첫 저장 공간, 파티션 + 부트로더 정보**, 시그니처 0x55AA.
- **initrd** = 부팅 최소 구성을 RAM 에 적재. dd → mkfs → mount → 복사 → umount.
- ELF = Header + **Program Header(세그먼트)** + **Section Header(링킹)**, `.text/.data/.rodata/.bss`.
- **readelf**(ELF 내용), `nm`(심볼), `objcopy`(변환), `strip`(심볼 제거).
- **메모리 리매핑** = 초기화 후 RAM 을 0번지로 → 인터럽트 벡터를 런타임에 변경하기 위해.
- **MTD = 플래시를 블록 디바이스처럼**, 하드웨어와 VFS 사이 표준 인터페이스.
