---
id: lm1-kernel
title: "커널과 패키지 관리"
level: core
minutes: 24
tags: ["커널모듈", "커널컴파일", "rpm", "yum", "apt"]
prereq: [lm1-install]
summary: "rpm/yum 옵션과 커널 컴파일 순서만 잡으면 된다"
---

## 1. 커널 모듈 (LKM)

재부팅 없이 커널 기능을 동적으로 추가·제거한다.

```bash
lsmod                       # 적재된 모듈 목록 (= cat /proc/modules)
modinfo e1000               # 모듈 정보
insmod /path/mod.ko         # 의존성 처리 안 함
modprobe e1000              # 의존성 자동 처리 (권장)
modprobe -r e1000 / rmmod   # 제거
depmod -a                   # 의존성 정보 갱신 (modules.dep)
```

| 경로 | 용도 |
|---|---|
| `/lib/modules/$(uname -r)/` | 모듈 저장 |
| `/etc/modprobe.d/*.conf` | 옵션·블랙리스트 |
| `/etc/modules-load.d/` | 부팅 시 자동 적재 |

> **`insmod` vs `modprobe`**: insmod 는 파일 경로를 직접 받고 의존 모듈을 알아서 올리지 않는다. modprobe 는 `modules.dep` 를 참고해 의존성을 해결하고 모듈명만으로 동작한다. **실무·시험 모두 modprobe 가 정답**이다.
>
> **블랙리스트**: `/etc/modprobe.d/blacklist.conf` 에 `blacklist nouveau` 처럼 적어 특정 드라이버 적재를 막는다(NVIDIA 드라이버 설치 시 단골 작업).

## 2. 커널 파라미터 — sysctl

```bash
sysctl -a                        # 전체 조회
sysctl net.ipv4.ip_forward       # 개별 조회
sysctl -w net.ipv4.ip_forward=1  # 임시 변경
echo 1 > /proc/sys/net/ipv4/ip_forward   # 동일
sysctl -p                        # /etc/sysctl.conf 적용
```

**영구 적용**은 `/etc/sysctl.conf` 또는 `/etc/sysctl.d/*.conf` 에 기록한다.

자주 나오는 파라미터: `net.ipv4.ip_forward`(라우팅), `vm.swappiness`(스왑 성향), `fs.file-max`, `net.ipv4.tcp_syncookies`(SYN 플러딩 방어)

## 3. 커널 컴파일 — 순서 암기

```bash
① 소스 준비:  /usr/src/linux 에 압축 해제
② 설정:      make menuconfig   (또는 oldconfig, defconfig)
③ 정리:      make clean / make mrproper
④ 빌드:      make    (또는 make -j$(nproc))
⑤ 모듈 설치:  make modules_install
⑥ 커널 설치:  make install
⑦ 부트로더:   grub2-mkconfig -o /boot/grub2/grub.cfg
⑧ 재부팅 후 uname -r 확인
```

| 설정 명령 | 인터페이스 |
|---|---|
| `make config` | 질문 나열(비추천) |
| `make menuconfig` | **텍스트 메뉴(ncurses)** |
| `make xconfig` | Qt GUI |
| `make oldconfig` | 기존 `.config` 기준 신규 항목만 질문 |

- 설정 결과는 `.config` 파일에 저장
- `make mrproper` 는 `.config` 까지 삭제(주의), `make clean` 은 빌드 산출물만 제거
- 새 커널 설치 후에도 **기존 커널 엔트리를 남겨 두어야** 부팅 실패 시 복구할 수 있다

## 4. RPM (레드햇 계열)

```bash
rpm -ivh pkg.rpm       # 설치 (install, verbose, hash)
rpm -Uvh pkg.rpm       # 업그레이드(없으면 설치)
rpm -Fvh pkg.rpm       # freshen (설치된 것만 갱신)
rpm -e pkg             # 삭제
rpm -qa                # 전체 목록
rpm -qi pkg            # 정보
rpm -ql pkg            # 포함 파일 목록
rpm -qf /path/file     # 파일이 속한 패키지 (역추적)
rpm -qp pkg.rpm        # 미설치 패키지 파일 조회
rpm -V pkg             # 무결성 검증
rpm -ivh --nodeps      # 의존성 무시(위험)
```

**패키지 파일명**: `httpd-2.4.6-97.el7.x86_64.rpm` = 이름-버전-릴리스.배포판.아키텍처

> **`-i` vs `-U`**: `-U` 는 없으면 설치하고 있으면 업그레이드하므로 실무에서 더 안전하다. 단, **커널만은 `-i` 로 설치**해 기존 커널을 남긴다.
>
> **`-qf` 는 역추적**이다. "이 파일이 어느 패키지에서 왔나?"를 묻는 문항이 자주 나온다.

## 5. YUM / DNF

```bash
yum install httpd / remove / update
yum search keyword / info httpd
yum list installed / available
yum provides */bin/ls          # 명령이 속한 패키지 찾기
yum grouplist / groupinstall "Development Tools"
yum history / history undo N   # 되돌리기
yum clean all
yum repolist
```

저장소 설정: `/etc/yum.repos.d/*.repo`

```ini
[base]
name=CentOS Base
baseurl=http://mirror.../os/$basearch/
enabled=1
gpgcheck=1
gpgkey=file:///etc/pki/rpm-gpg/RPM-GPG-KEY
```

> **rpm 과 yum 의 결정적 차이는 의존성 처리**다. rpm 은 의존 패키지가 없으면 실패하고, yum/dnf 는 저장소에서 자동으로 함께 설치한다. DNF 는 YUM 의 차세대 버전으로 의존성 해결 알고리즘이 개선되었다.

## 6. DEB / APT (데비안 계열)

```bash
dpkg -i pkg.deb        # 설치(의존성 처리 안 함)
dpkg -r pkg / -P pkg   # 삭제 / 설정까지 완전 삭제
dpkg -l                # 목록
dpkg -L pkg            # 파일 목록
dpkg -S /path/file     # 역추적 (rpm -qf 대응)

apt update             # 저장소 목록 갱신
apt upgrade            # 패키지 업그레이드
apt install pkg / remove / purge
apt search / show
apt-get -f install     # 깨진 의존성 복구
```

저장소: `/etc/apt/sources.list`, `/etc/apt/sources.list.d/`

**대응표**

| 작업 | RPM 계열 | DEB 계열 |
|---|---|---|
| 저수준 설치 | `rpm -ivh` | `dpkg -i` |
| 고수준 설치 | `yum install` | `apt install` |
| 파일 역추적 | `rpm -qf` | `dpkg -S` |
| 파일 목록 | `rpm -ql` | `dpkg -L` |
| 목록 갱신 | (자동) | **`apt update` 필수** |

## 7. 소스 빌드

```bash
./configure --prefix=/usr/local
make
make install
```

`configure` 가 환경을 검사해 Makefile 을 생성한다. 제거가 어려우므로 `checkinstall` 로 패키지화하거나 `--prefix` 로 격리하는 것이 권장된다.

## 정리

- 모듈은 **`modprobe`**(의존성 자동), `insmod` 는 수동. 차단은 **blacklist**.
- 커널 파라미터는 `sysctl -w`(임시) / `/etc/sysctl.conf` + `sysctl -p`(영구).
- 커널 컴파일: **menuconfig → make → modules_install → install → 부트로더 갱신**. 기존 커널은 남긴다.
- rpm: **`-ivh` 설치, `-Uvh` 업그레이드, `-qf` 역추적, `-ql` 파일 목록**.
- **rpm/dpkg 는 의존성 미처리, yum·dnf/apt 는 자동 해결**.
- 데비안은 설치 전 **`apt update`** 로 목록을 갱신해야 한다.
