---
id: lm1-package
title: "패키지 관리 총정리 — rpm·yum/dnf·deb·apt"
level: core
minutes: 24
tags: ["rpm", "yum", "dnf", "apt", "소스컴파일"]
prereq: [lm1-kernel]
summary: "옵션 한 글자 차이를 묻는다 — 표로 통째 암기"
---

## 1. 패키지 관리 체계

| 계열 | 저수준(단일 패키지) | 고수준(의존성 자동 해결) |
|---|---|---|
| **RedHat/CentOS/Fedora** | **`rpm`** | **`yum`** → **`dnf`** |
| **Debian/Ubuntu** | **`dpkg`** | **`apt` / `apt-get` / `aptitude`** |
| SUSE | rpm | zypper |
| Arch | pacman | pacman |
| 소스 | — | `configure && make && make install` |

> **저수준 도구는 의존성을 자동으로 해결하지 못한다.** `rpm -ivh` 로 설치하다 의존성 오류가 나면 yum/dnf 를 써야 한다 — 시험의 핵심 대비다.

## 2. rpm — 옵션 표

**패키지 이름 규칙**: `이름-버전-릴리스.아키텍처.rpm` (예: `httpd-2.4.6-97.el7.x86_64.rpm`)

| 기능 | 명령 |
|---|---|
| 설치 | **`rpm -ivh pkg.rpm`** (i=install, v=verbose, h=진행 표시) |
| 업그레이드 | **`rpm -Uvh pkg.rpm`** (없으면 설치) |
| 갱신만 | `rpm -Fvh pkg.rpm` (설치된 것만 업그레이드) |
| 삭제 | **`rpm -e 패키지명`** (파일명 아님) |
| 설치 목록 | `rpm -qa` |
| 특정 패키지 조회 | `rpm -q httpd` |
| 정보 | `rpm -qi httpd` |
| 포함 파일 목록 | **`rpm -ql httpd`** |
| **파일이 속한 패키지** | **`rpm -qf /etc/httpd/conf/httpd.conf`** |
| 설정 파일만 | `rpm -qc httpd` / 문서 `-qd` |
| 의존성 | `rpm -qR httpd` |
| 무결성 검증 | `rpm -V httpd` (변경된 파일 표시) |
| 미설치 파일 조회 | `rpm -qlp pkg.rpm` (**`p` 는 패키지 파일 대상**) |
| 강제 옵션 | `--nodeps`(의존성 무시) `--force` `--test`(모의 실행) |

> 기억법: **`-q` 조회 계열은 `-qa/-qi/-ql/-qf`**, 설치는 `-i`, 업그레이드는 `-U`, 삭제는 `-e`. **`-qf` 는 "이 파일 누가 깔았어?"**, `-ql` 은 "이 패키지가 깐 파일 뭐야?" — 방향이 반대다.

## 3. yum / dnf

```bash
yum install httpd            dnf install httpd
yum remove httpd             dnf remove httpd
yum update / update httpd    dnf upgrade
yum search keyword           dnf search keyword
yum info httpd               dnf info httpd
yum list installed           dnf list --installed
yum provides */httpd.conf    dnf provides           # 파일을 제공하는 패키지 찾기
yum grouplist / groupinstall "Development Tools"
yum history / history undo N                        # 이력 조회·되돌리기
yum clean all                                       # 캐시 정리
yum repolist                                        # 저장소 목록
yum localinstall pkg.rpm                            # 로컬 rpm 을 의존성 해결하며 설치
yum downgrade httpd
```

**저장소 설정**: `/etc/yum.repos.d/*.repo`

```ini
[base]
name=CentOS-$releasever - Base
baseurl=http://mirror.centos.org/centos/$releasever/os/$basearch/
enabled=1
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY-CentOS-7
```

> dnf 는 yum 의 차세대 버전으로 **의존성 해결 알고리즘(libsolv)과 성능이 개선**되었고 RHEL 8+ 기본이다. 명령 체계는 거의 호환된다.

## 4. dpkg / apt

| 기능 | dpkg | apt |
|---|---|---|
| 설치 | `dpkg -i pkg.deb` | `apt install pkg` |
| 삭제 | `dpkg -r pkg` (설정 유지) / `-P` (완전 삭제) | `apt remove` / `apt purge` |
| 목록 | `dpkg -l` | `apt list --installed` |
| 파일 목록 | **`dpkg -L pkg`** | — |
| 파일의 소속 패키지 | **`dpkg -S /경로`** | — |
| 정보 | `dpkg -s pkg` | `apt show pkg` |
| 갱신 | — | **`apt update`**(목록 갱신) → **`apt upgrade`**(설치) |
| 검색 | — | `apt search keyword` |
| 정리 | — | `apt autoremove`, `apt clean` |

- 저장소 목록: **`/etc/apt/sources.list`**, `/etc/apt/sources.list.d/*`
- `apt update` 는 **패키지 목록만 갱신**하고 설치는 하지 않는다 — yum 의 `update` 와 의미가 달라 자주 출제된다.

## 5. 소스 컴파일 설치

```bash
tar xvzf pkg-1.0.tar.gz && cd pkg-1.0
./configure --prefix=/usr/local/pkg      # 환경 검사 + Makefile 생성
make                                     # 컴파일
make install                             # 설치
make clean / make uninstall
```

| 단계 | 하는 일 |
|---|---|
| `./configure` | 시스템 환경·라이브러리 확인 후 **Makefile 생성**, `--prefix` 로 설치 경로 지정 |
| `make` | 소스 컴파일 |
| `make install` | 결과물을 지정 경로에 복사 |

> 소스 설치는 **패키지 관리자가 추적하지 못해 업데이트·삭제가 어렵다**는 단점이 있다. 그래서 가능하면 패키지를 쓰고, 최신 버전이나 커스텀 옵션이 필요할 때만 소스로 빌드한다.

**라이브러리 관련**: `ldd 실행파일`(의존 라이브러리 확인), `/etc/ld.so.conf` + **`ldconfig`**(라이브러리 캐시 갱신), `LD_LIBRARY_PATH`.

## 6. 커널 관리 되짚기

```bash
uname -r                       # 커널 버전
uname -a                       # 전체 정보
lsmod                          # 적재된 모듈 목록
modinfo <모듈>                 # 모듈 정보
insmod /path/mod.ko            # 의존성 처리 없이 적재
modprobe <모듈>                # 의존성까지 처리해 적재
modprobe -r <모듈>             # 제거
rmmod <모듈>                   # 제거(의존성 무시)
depmod -a                      # 모듈 의존성 정보 갱신
sysctl -a                      # 커널 파라미터 전체
sysctl -w net.ipv4.ip_forward=1    # 임시 변경
# 영구 변경: /etc/sysctl.conf 또는 /etc/sysctl.d/*.conf  → sysctl -p
```

- 모듈 위치: `/lib/modules/$(uname -r)/kernel/`
- 커널 파라미터 실시간 조회: `/proc/sys/` 아래 파일
- **커널 컴파일 순서**: `make mrproper` → `make menuconfig`(`.config` 생성) → `make` → `make modules_install` → `make install` → GRUB 갱신(`grub2-mkconfig -o /boot/grub2/grub.cfg`) → 재부팅

> **`insmod` vs `modprobe`**: modprobe 는 `/lib/modules/.../modules.dep` 를 참조해 **의존 모듈까지 자동 적재**한다. 이 차이가 자주 출제된다.

## 정리

- 저수준 **rpm·dpkg**(의존성 수동) / 고수준 **yum·dnf·apt**(자동 해결).
- rpm: `-ivh` 설치, `-Uvh` 업그레이드, `-e` 삭제, **`-ql`(패키지→파일)** vs **`-qf`(파일→패키지)**, 미설치 파일은 **`-qlp`**.
- yum 저장소는 `/etc/yum.repos.d/*.repo`, 파일 제공자 찾기는 `yum provides`.
- apt 는 **`update`(목록 갱신) → `upgrade`(설치)** 2단계, 저장소는 `/etc/apt/sources.list`.
- 소스 설치는 **`./configure --prefix` → `make` → `make install`**.
- 모듈은 **`modprobe`(의존성 자동)** 가 `insmod` 보다 안전, 커널 파라미터는 **`sysctl -p`** 로 영구 반영.
