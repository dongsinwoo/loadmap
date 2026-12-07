---
id: ep-os
title: "커널 구조 · 리눅스 디렉터리 · 파일 시스템"
level: core
minutes: 32
tags: ["커널", "리눅스디렉터리", "proc", "VFS", "YAFFS", "파일시스템"]
prereq: [ep-strategy]
summary: "리눅스 디렉터리와 커널 소스 트리는 매년 나온다 — 통째로 외운다"
---

## 1. 커널 — 정의와 종류

**정의**: 운영체제 중 **항상 메모리에 올라가 있는 핵심 부분**으로, **프로세스 관리, 메모리 관리, 파일 시스템 관리, 네트워크 관리, 디바이스 드라이버 관리**를 수행한다.

> 이 정의 그대로가 2015·2017·2020·2021년 단답으로 출제되었다. **"프로세스 관리, 메모리 관리, 파일시스템 관리, 네트워크 관리, 디바이스 드라이버 관리하는 것은?" → 커널**

**커널의 기능 5가지 (서술형)**

| 기능 | 내용 |
|---|---|
| 프로세스 관리 | 태스크 생성, 상태 천이, 스케줄링, 시그널 처리, IPC |
| 메모리 관리 | 물리↔가상 주소 매핑, 페이지 교체, 메모리 할당 |
| 파일 시스템 관리 | 다양한 파일 시스템 추상화, 파일 생성·접근 제어 |
| 네트워크 관리 | 소켓, TCP/IP 등 프로토콜 서비스 |
| 디바이스 드라이버 관리 | 디스크·터미널 등 주변기기 제어 |

**커널의 종류 — 비교 서술 최빈출**

| 종류 | 정의 | 장점 | 단점 |
|---|---|---|---|
| **모놀리식(단일형) 커널** | 입출력·네트워크·장치 지원 등 **OS 의 일반적인 기능을 커널과 동일한 메모리 공간에 적재·실행**하는 커널 | 컴포넌트 간 통신이 효율적, 성능 우수 | 드라이버 추가·삭제 시 **커널 재빌드** 필요, **하나가 죽으면 전체 시스템이 죽음** |
| **마이크로 커널** | **핵심 기능만 커널에 포함**하고 시스템 콜·주변장치 관리는 **서버(응용 계층)** 로 제공 | 기능 추가 쉬움, 견고하고 실시간성·보안 우수 | 서버 형태이므로 **통신 오버헤드**로 성능 저하 |
| 혼합형 커널 | 마이크로 커널에 단일 커널의 장점을 혼합, 성능에 필요한 서비스를 커널에 포함 | 절충 | 복잡 |

> 2016·2023 기출: "운영체제의 일반적인 기능을 커널과 동일한 메모리 공간에 적재·실행하는 커널은?" → **모놀리식 커널**

**하이퍼바이저(Hypervisor)**: 게스트 OS 들과 하드웨어 사이의 **가상화 층**으로, 다수의 OS 사이에서 **리소스 사용량을 스케줄링**하는 전용 VMM(Virtual Machine Manager).

**시스템 콜 인터페이스**: 리눅스 계층 구조에서 **커널과 사용자 애플리케이션 사이에 위치**하는, 운영체제가 제공하는 인터페이스. (2016 기출 → **System Call Interface**)

<figure><svg viewBox="0 0 360 226" class="fig" role="img" aria-label="리눅스 계층 구조" style="max-width:360px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="8" width="340" height="34" rx="7"/><text class="bt " x="180" y="30" text-anchor="middle">User Application</text><rect class="bx " x="10" y="52" width="340" height="34" rx="7"/><text class="bt " x="180" y="74" text-anchor="middle">Library &amp; Shell (glibc, bash)</text><rect class="bx hi" x="10" y="96" width="340" height="34" rx="7"/><text class="bt " x="180" y="118" text-anchor="middle">System Call Interface</text><rect class="bx " x="10" y="140" width="340" height="34" rx="7"/><text class="bt " x="180" y="162" text-anchor="middle">Kernel (프로세스·메모리·FS·네트워크·드라이버)</text><rect class="bx " x="10" y="184" width="340" height="34" rx="7"/><text class="bt " x="180" y="206" text-anchor="middle">Hardware</text></svg><figcaption>리눅스 계층 구조(2016·2024): 커널과 응용 사이의 인터페이스가 <b>시스템 콜 인터페이스</b>.</figcaption></figure>

<figure><svg viewBox="0 0 540 230" class="fig" role="img" aria-label="모놀리식과 마이크로 커널" style="max-width:540px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="130" y="18" text-anchor="middle" class="b">모놀리식 커널</text><text x="410" y="18" text-anchor="middle" class="b">마이크로 커널</text><rect class="bx " x="30" y="30" width="200" height="40" rx="7"/><text class="bt " x="130" y="55" text-anchor="middle">응용 프로그램</text><rect class="bx hi" x="30" y="80" width="200" height="120" rx="7"/><text class="bt " x="130" y="113" text-anchor="middle">커널 공간 (하나의 덩어리)</text><text class="bt sub" x="130" y="129" text-anchor="middle"></text><text class="bt sub" x="130" y="145" text-anchor="middle">스케줄러 · 메모리 관리</text><text class="bt sub" x="130" y="161" text-anchor="middle">파일 시스템 · 네트워크</text><text class="bt sub" x="130" y="177" text-anchor="middle">디바이스 드라이버</text><rect class="bx " x="310" y="30" width="60" height="60" rx="7"/><text class="bt " x="340" y="65" text-anchor="middle">앱</text><rect class="bx " x="375" y="30" width="60" height="60" rx="7"/><text class="bt " x="405" y="57" text-anchor="middle">FS</text><text class="bt sub" x="405" y="73" text-anchor="middle">서버</text><rect class="bx " x="440" y="30" width="70" height="60" rx="7"/><text class="bt " x="475" y="57" text-anchor="middle">드라이버</text><text class="bt sub" x="475" y="73" text-anchor="middle">서버</text><text x="410" y="108" text-anchor="middle" class="sm">↑ 사용자 공간 (IPC로 통신) ↓</text><rect class="bx hi" x="310" y="120" width="200" height="80" rx="7"/><text class="bt " x="410" y="149" text-anchor="middle">커널 공간 (최소)</text><text class="bt sub" x="410" y="165" text-anchor="middle">IPC · 스케줄링</text><text class="bt sub" x="410" y="181" text-anchor="middle">기본 메모리 관리</text><text x="130" y="220" text-anchor="middle" class="sm">빠름, 하나 죽으면 전체 위험 → 리눅스</text><text x="410" y="220" text-anchor="middle" class="sm">안정적, IPC 비용 → QNX·Minix</text></svg><figcaption>모놀리식 커널은 OS 기능 전부를 커널 공간 하나에 올려 빠르다(리눅스, 2016·2023). 마이크로 커널은 최소 기능만 남기고 나머지를 사용자 공간 서버로 빼서 안정적이지만 IPC 비용이 든다.</figcaption></figure>

## 2. 커널 소스 트리 — 디렉터리별 기능 (2022 기출)

| 디렉터리 | 기능 |
|---|---|
| **kernel** | 리눅스 커널의 제어 및 디버깅 관련 설정 (**프로세스 관리**) |
| **mm** | 물리·가상 **메모리 관리** 옵션 |
| **fs** | 가상 파일 시스템 및 각종 **파일 시스템** 설정 |
| **net** | **네트워크** 프로토콜 옵션 |
| **drivers** | **디바이스 드라이버** 제어 |
| ipc | System V IPC (공유 메모리, 세마포어, 메시지 큐) |
| init | **부팅 시 호출되는 초기화** 관련 (`main.c` 가 여기 있다) |
| arch | CPU 아키텍처별 종속적인 설정 |
| block | 블록 디바이스 제어 |
| crypto | 암호 처리 공통 기능 |
| sound | 사운드 카드·드라이버 |
| include | 커널 컴파일 시 사용되는 헤더 파일 |

> 2022 기출 매칭형: 프로세스 관리 → **/kernel**, 파일 시스템 → **/fs**, 네트워크 → **/net**, 디바이스 드라이버 → **/drivers**

## 3. 리눅스 디렉터리 구조 — 4개년 반복 출제

| 디렉터리 | 저장 내용 |
|---|---|
| `/` | 최상위(루트) |
| `/bin` | **일반 사용자용 기본 명령어** (mv, cp, rm) |
| `/boot` | 부팅에 필요한 커널·파일 |
| `/dev` | **장치 파일** |
| `/etc` | 시스템 **전체 환경설정** 파일 (`/etc/passwd`, `/etc/inittab`) |
| `/home` | 사용자 홈 디렉터리 |
| `/lib` | 프로그램에 필요한 라이브러리 |
| `/lost+found` | fsck 등 파일 시스템 검사·복구 후 생성되는 훼손 파일 |
| `/media` | CD-ROM·USB 등 탈부착 장치 마운트 |
| `/mnt` | 일시적인 수동 마운트 |
| `/opt` | 추가 응용 프로그램 패키지 |
| `/proc` | **실행 중인 프로세스** 정보 (램 파일 시스템) |
| `/root` | 관리자 홈 디렉터리 |
| **`/sbin`** | **시스템 관리자용 명령어** — **fdisk, reboot, ifconfig** |
| `/tmp` | 임시 파일 |
| `/usr` | 일반 사용자들이 주로 사용, 응용 프로그램 설치 |
| **`/var`** | 시스템 운용 중 **생성되었다가 삭제되는 데이터를 임시 저장** (로그, 스풀) |
| `/sys` | 디바이스 관리를 위한 가상 파일 시스템 |

> **2017·2023: "reboot, fdisk 가 있는 폴더" → `/sbin`**
> **2019·2022: "시스템 운용 중 생성/삭제되는 데이터를 저장" → `/var`**

<figure><svg viewBox="0 0 540 155" class="fig" role="img" aria-label="chmod 744" style="max-width:540px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="20" y="30" width="150" height="40" rx="7"/><text class="bt " x="95" y="55" text-anchor="middle">소유자 u</text><rect class="bx hi" x="20" y="80" width="150" height="40" rx="7"/><text class="bt " x="95" y="105" text-anchor="middle">rwx</text><text x="95" y="140" text-anchor="middle" class="sm">7 = 4(r)+2(w)+1(x)</text><rect class="bx " x="190" y="30" width="150" height="40" rx="7"/><text class="bt " x="265" y="55" text-anchor="middle">그룹 g</text><rect class="bx " x="190" y="80" width="150" height="40" rx="7"/><text class="bt " x="265" y="105" text-anchor="middle">r--</text><text x="265" y="140" text-anchor="middle" class="sm">4 = 4(r)</text><rect class="bx " x="360" y="30" width="150" height="40" rx="7"/><text class="bt " x="435" y="55" text-anchor="middle">기타 o</text><rect class="bx " x="360" y="80" width="150" height="40" rx="7"/><text class="bt " x="435" y="105" text-anchor="middle">r--</text><text x="435" y="140" text-anchor="middle" class="sm">4 = 4(r)</text><text x="270" y="18" text-anchor="middle" class="b">chmod 744 → ls -l 표시: -rwxr--r--</text></svg><figcaption>chmod 744 → 소유자 rwx(4+2+1), 그룹 r--(4), 기타 r--(4) → <b>rwxr--r--</b> (2022·2025 출제).</figcaption></figure>

**파일 권한 표기 (2022 기출)**: 744 → **`rwxr--r--`**

$$4=r,\ 2=w,\ 1=x \Rightarrow 7=rwx,\ 6=rw-,\ 5=r\text{-}x,\ 4=r\text{--}$$

`chmod 755 file`, `chown user:group file`, 기본 마스크는 `umask`.

## 4. /proc 파일 시스템

**정의**: 리눅스 시스템의 정보를 **파일처럼 참조 가능하게 한 램(RAM) 파일 시스템**으로, 응용 프로그램과 셸 유틸리티가 접근해 시스템 정보를 얻는다.

| 경로 | 내용 |
|---|---|
| `/proc/[PID]` | 구동 중인 프로세스 정보 |
| `/proc/sys/` | 운영체제·커널 정보(런타임 튜닝) |
| `/proc/cpuinfo` | CPU 메타 정보 |
| `/proc/meminfo` | 메모리 상태 |
| `/proc/dma` | 사용 중인 DMA 채널 |
| `/proc/devices` | 로드된 디바이스 드라이버 |
| `/proc/filesystems` | 커널이 인식하는 파일 시스템 |
| `/proc/iomem`, `/proc/ioports` | 사용 중인 메모리 번지 / 입출력 포트 번지 |
| `/proc/interrupts` | 인터럽트 할당 정보 |
| `/proc/modules` | 커널에 로드된 모듈 |
| `/proc/loadavg` | 평균 부하율 |
| `/proc/version` | 커널 버전 |
| `/proc/kallsyms` | 커널이 공개한 심볼 |
| `/proc/kcore` | 커널 코어 덤프 |

**/sys 파일 시스템**: 리눅스 2.6 커널에 도입되어 proc·devfs·devpty 를 통합한 파일 시스템. `/sys/devices`(인식된 모든 장치), `/sys/class`(유사 장치 묶음), `/sys/block`(블록 장치), `/sys/bus`(버스 정보).

## 5. 가상 파일 시스템 (VFS)

**정의**: 파일 시스템마다 상이한 제어 함수를 통합하기 위해 **사용자 공간과 커널 공간 사이에 가상 계층을 두어 파일 시스템 접근을 추상화**한 방법.

```
응용 프로그램 → 시스템 콜 → [ VFS ] → ext4 / JFFS2 / YAFFS / NFS → 블록 계층 → MTD → 플래시
```

VFS 의 4대 객체: **superblock**(파일 시스템 전체 정보), **inode**(파일 메타데이터), **dentry**(디렉터리 엔트리), **file**(열린 파일).

## 6. 플래시 파일 시스템 — 비교 서술 빈출

<figure><svg viewBox="0 0 380 242" class="fig" role="img" aria-label="MTD 스택" style="max-width:380px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx " x="10" y="8" width="360" height="34" rx="7"/><text class="bt " x="190" y="30" text-anchor="middle">응용 프로그램</text><line class="ar " x1="190" y1="42" x2="190" y2="54" marker-end="url(#ah)"/><rect class="bx " x="10" y="56" width="360" height="34" rx="7"/><text class="bt " x="190" y="78" text-anchor="middle">VFS</text><line class="ar " x1="190" y1="90" x2="190" y2="102" marker-end="url(#ah)"/><rect class="bx hi" x="10" y="104" width="360" height="34" rx="7"/><text class="bt " x="190" y="126" text-anchor="middle">JFFS2 · YAFFS2 · UBIFS (플래시 전용 FS)</text><line class="ar " x1="190" y1="138" x2="190" y2="150" marker-end="url(#ah)"/><rect class="bx ok" x="10" y="152" width="360" height="34" rx="7"/><text class="bt " x="190" y="174" text-anchor="middle">MTD 계층 (파티션 나누기, 블록·문자 장치로 노출)</text><line class="ar " x1="190" y1="186" x2="190" y2="198" marker-end="url(#ah)"/><rect class="bx " x="10" y="200" width="360" height="34" rx="7"/><text class="bt " x="190" y="222" text-anchor="middle">NAND / NOR 플래시 칩</text></svg><figcaption>플래시 저장 계층. 응용 → VFS → 플래시 FS(JFFS2·YAFFS2·UBIFS) → <b>MTD</b>(2024: 플래시를 블록 장치처럼 쓰고 파티션을 나누게 해 주는 계층) → NAND/NOR 칩.</figcaption></figure>

| 파일 시스템 | 특징 |
|---|---|
| **JFFS** | 가장 초기의 플래시 파일 시스템. **순환 로그 기반**, 초기에는 **NOR** 플래시 대상. 꼬리(T)에 기록하고 자유 공간이 줄면 **가비지 컬렉션** 수행 |
| **JFFS2** | JFFS 의 **수명 단축과 큰 자료구조를 최소화**. 디스크 연산을 로그에 기록하고 읽기는 최신부터 검색. GC 는 dirty 목록에서 99%, clean 목록에서 1% 시간 사용. **전체 스캔 필요**와 GC 문제는 여전히 존재 |
| **YAFFS** | **NAND 플래시 전용** 파일 시스템. 소거 연산이 소자 수명을 단축시키는 특성을 고려해 **메모리 상에 메타 정보를 유지**. LFS(Log-structured) 방식이라 **마운트 시간이 김**(모든 헤더를 메모리에 로드) |
| **Btrfs** | 리눅스 기반 최신 파일 시스템. 실시간 오류 정정·**스냅샷**으로 장애 복원성이 좋고 압축·SSD 최적화 제공. 단점은 스냅샷 저장 공간 추가 사용과 단편화로 인한 성능 저하 |
| ext2/3/4 | 범용 리눅스 파일 시스템. ext3 부터 **저널링** 지원 |

> 2022 기출: "플래시 메모리를 위해 개발된 임베디드 리눅스 파일 시스템으로 **낸드 메모리에 적합한 것**" → **YAFFS**
> 2020 기출: "리눅스 기반 최신 파일 시스템, 데이터 관리·안정성 강화, 시놀로지 등에서 사용" → **Btrfs**

**저널링 파일 시스템**: 변경 사항을 저널(로그)에 먼저 기록한 뒤 실제로 반영해, 갑작스러운 전원 차단에도 **일관성을 빠르게 복구**한다. 임베디드에서 전원이 예고 없이 끊기는 환경에 중요하다.

**관련 단답**

- **MTD (Memory Technology Device)**: 플래시를 **블록 디바이스처럼 사용**하기 위한 I/O 기술, 파티션 분할 가능
- **HSM (Hierarchical Storage Management)**: 고가격·고속 스토리지와 저가격·저속 스토리지를 **계층 배치**하여 데이터 가치·용도에 따라 **자동으로 이동**시키는 저장 기술
- **분산 파일 시스템**: 분산 네트워크 환경에서 여러 컴퓨터에 저장된 데이터를 **하나의 파일 시스템으로 묶는** 것
- **SSD**: 초고속·저전력의 DRAM 및 NAND Flash 를 이용한 대용량 그린 스토리지

**보충 — 플래시의 물리 특성과 UBIFS**

- 플래시는 **덮어쓰기가 안 된다**: 쓰기 전에 블록 단위로 지워야 하고, 블록마다 지울 수 있는 횟수가 정해져 있다.
- 그래서 플래시 FS 는 **Wear Leveling**(지우기를 모든 블록에 고르게 분산), **배드 블록 관리**, **ECC** 를 한다.
- **UBIFS**: UBI(볼륨 관리 계층) 위에서 동작하는 대용량 NAND 용 파일 시스템. JFFS2 의 "마운트 시 전체 스캔" 문제를 인덱스를 플래시에 저장해 해결했다. 요즘 NAND 에서는 JFFS2·YAFFS2 대신 UBIFS 가 기본 선택이다.
- NOR 는 바이트 단위 랜덤 읽기가 빨라 코드를 그 자리에서 실행(**XIP**)할 수 있어 부트 코드용, NAND 는 대용량·저가라 데이터 저장용이다.

## 7. 커널 보안

**SELinux (Security Enhanced Linux)**, **AppArmor** — 리눅스 커널의 대표적 **강제 접근 제어(MAC)** 보안 모듈. (2019 기출: "리눅스 커널 보안 유형 기술 2가지" → SELinux, AppArmor)

## 정리

- **커널 = 프로세스·메모리·파일시스템·네트워크·디바이스 드라이버 관리** (정의 문장 그대로).
- **모놀리식 = 같은 메모리 공간에 전부**(효율적이나 재빌드·전체 다운), **마이크로 = 핵심만 + 서버**(견고하나 통신 오버헤드).
- 커널 소스 트리: kernel·mm·**fs**·**net**·**drivers**·ipc·init·arch.
- 리눅스 디렉터리: **/sbin(관리자 명령, fdisk·reboot)**, **/var(생성·삭제되는 임시 데이터)**, /proc(프로세스 정보 램 FS), /etc(설정).
- 권한 744 = **rwxr--r--**.
- **VFS = 파일 시스템 접근 추상화 계층**, 그 아래 **MTD** 가 플래시를 블록처럼 보이게 한다.
- **YAFFS = NAND 전용, 메타 정보 메모리 유지**, JFFS2 = 로그 기반 개선판, Btrfs = 스냅샷.
