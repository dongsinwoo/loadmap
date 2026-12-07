---
id: lm1-file-index
title: "설정 파일·경로·포트 총정리와 빈출 함정"
level: basic
minutes: 26
tags: ["설정파일", "경로", "포트", "함정", "총정리"]
prereq: []
summary: "'이 설정은 어느 파일인가' 유형을 한 번에 정리한다"
---

## 1. 디렉터리 구조 (FHS)

| 경로 | 용도 |
|---|---|
| `/bin`, `/usr/bin` | 일반 사용자 명령 |
| **`/sbin`, `/usr/sbin`** | **관리자 명령**(fdisk, reboot, ifconfig) |
| `/boot` | 커널·initramfs·GRUB |
| `/dev` | 장치 파일 |
| **`/etc`** | **환경 설정 파일** |
| `/home` | 사용자 홈 |
| `/lib`, `/lib64` | 공유 라이브러리·커널 모듈 |
| `/media`, `/mnt` | 이동식 매체 / 임시 마운트 |
| `/opt` | 추가 패키지 |
| **`/proc`** | **프로세스·커널 정보(가상)** |
| `/root` | 관리자 홈 |
| `/run` | 런타임 데이터(PID 파일) |
| `/srv` | 서비스 데이터 |
| **`/sys`** | 장치·커널 객체(가상) |
| `/tmp` | 임시 파일(sticky bit) |
| `/usr` | 응용 프로그램·문서 |
| **`/var`** | **로그·스풀·가변 데이터** |
| `/lost+found` | fsck 복구 파일 |

## 2. 설정 파일 색인 — "어느 파일인가" 유형

| 목적 | 파일 |
|---|---|
| 계정 정보 | `/etc/passwd` (7필드) |
| 암호화된 비밀번호·만료 | `/etc/shadow` (9필드) |
| 그룹 | `/etc/group`, `/etc/gshadow` |
| 계정 정책 기본값 | `/etc/login.defs`, `/etc/default/useradd` |
| 홈 템플릿 | `/etc/skel/` |
| sudo 권한 | **`/etc/sudoers`** (편집은 `visudo`) |
| 마운트 정보(영구) | **`/etc/fstab`** |
| 현재 마운트 상태 | `/etc/mtab`, `/proc/mounts` |
| 호스트명 | `/etc/hostname` |
| 정적 IP-이름 매핑 | `/etc/hosts` |
| **네임서버 지정** | **`/etc/resolv.conf`** |
| 이름 조회 순서 | `/etc/nsswitch.conf` |
| 포트-서비스 목록 | `/etc/services` |
| 런레벨(구) | `/etc/inittab` |
| 전역 셸 환경 | `/etc/profile`, `/etc/bashrc` |
| 개인 셸 환경 | `~/.bash_profile`(로그인), `~/.bashrc`(비로그인) |
| 로그인 메시지 | `/etc/motd`(로그인 후), `/etc/issue`(로그인 전) |
| 커널 파라미터 | `/etc/sysctl.conf`, `/etc/sysctl.d/` |
| 모듈 설정 | `/etc/modprobe.d/` |
| GRUB2 | `/etc/default/grub` → `grub2-mkconfig -o /boot/grub2/grub.cfg` |
| 로그 수집 | `/etc/rsyslog.conf` |
| 로그 순환 | `/etc/logrotate.conf`, `/etc/logrotate.d/` |
| 크론 | `/etc/crontab`, `/etc/cron.d/`, `/var/spool/cron/`, `cron.allow/deny` |
| SSH 서버 | **`/etc/ssh/sshd_config`** (클라이언트는 `ssh_config`) |
| TCP Wrapper | `/etc/hosts.allow`, `/etc/hosts.deny` |
| PAM | `/etc/pam.d/`, `/etc/security/limits.conf` |
| SELinux | `/etc/selinux/config` |
| 방화벽(iptables 저장) | `/etc/sysconfig/iptables` |
| yum 저장소 | `/etc/yum.repos.d/*.repo` |
| apt 저장소 | `/etc/apt/sources.list` |
| Apache | `/etc/httpd/conf/httpd.conf` (Debian `/etc/apache2/apache2.conf`) |
| Nginx | `/etc/nginx/nginx.conf` |
| BIND | **`/etc/named.conf`**, 존 파일 `/var/named/` |
| DHCP | `/etc/dhcp/dhcpd.conf`, 임대 `/var/lib/dhcpd/dhcpd.leases` |
| Samba | **`/etc/samba/smb.conf`** |
| NFS | **`/etc/exports`** |
| vsftpd | `/etc/vsftpd/vsftpd.conf`, 거부 목록 `ftpusers` |
| Postfix | `/etc/postfix/main.cf`, 별칭 `/etc/aliases` |
| NTP(chrony) | `/etc/chrony.conf` |
| MySQL | `/etc/my.cnf` |

## 3. 로그 파일 색인

| 파일 | 내용 |
|---|---|
| `/var/log/messages` / `syslog` | 일반 시스템 |
| **`/var/log/secure`** / `auth.log` | **인증·su·sudo·ssh** |
| `/var/log/boot.log` | 부팅 |
| `/var/log/cron` | 크론 |
| `/var/log/maillog` | 메일 |
| `/var/log/dmesg` | 커널 부팅 |
| `/var/log/wtmp` → `last` | 로그인 이력 |
| `/var/log/btmp` → `lastb` | 로그인 실패 |
| `/var/log/lastlog` → `lastlog` | 마지막 로그인 |
| `/var/run/utmp` → `who`, `w` | 현재 접속 |
| `/var/log/httpd/` | 웹 접근·오류 |
| `journalctl` | systemd 통합 저널 |

## 4. /proc 주요 파일

| 경로 | 내용 |
|---|---|
| `/proc/cpuinfo` | CPU 정보 |
| `/proc/meminfo` | 메모리 |
| `/proc/version` | 커널 버전 |
| `/proc/partitions` | 파티션 |
| `/proc/mounts` | 마운트 상태 |
| `/proc/interrupts` | 인터럽트 |
| `/proc/modules` | 적재 모듈 |
| `/proc/loadavg` | 부하 |
| `/proc/uptime` | 가동 시간 |
| `/proc/sys/net/ipv4/ip_forward` | 라우팅 활성화 |
| `/proc/<PID>/` | 개별 프로세스 정보 |

## 5. 포트 번호 총정리

| 포트 | 서비스 | 포트 | 서비스 |
|---|---|---|---|
| 20/21 | FTP | 161/162 | SNMP |
| 22 | SSH/SFTP/SCP | 389 | LDAP |
| 23 | Telnet | 443 | HTTPS |
| 25 | SMTP | 445 | SMB(Samba) |
| 53 | DNS | 465/587 | SMTPS / Submission |
| 67/68 | DHCP | 514 | syslog |
| 69 | TFTP | 631 | CUPS |
| 80 | HTTP | 993/995 | IMAPS / POP3S |
| 110 | POP3 | 2049 | NFS |
| 111 | RPC | 3128 | Squid |
| 123 | NTP | 3306 | MySQL |
| 143 | IMAP | 5432 | PostgreSQL |

## 6. 빈출 함정 20선 — 오답 노트

| # | 함정 | 정답 |
|---|---|---|
| 1 | `cmd 2>&1 > file` | 에러는 화면, 출력만 파일. 올바른 표기는 **`cmd > file 2>&1`** |
| 2 | umask 022 일 때 파일 권한 | **644**(파일 기본이 666), 디렉터리는 755 |
| 3 | 파일 삭제 권한 | 파일이 아니라 **상위 디렉터리의 `w`** |
| 4 | `uniq` | **인접한** 중복만 제거 → `sort` 먼저 |
| 5 | 하드 링크 | **디렉터리 불가, 파일시스템 경계 넘지 못함** |
| 6 | `rpm -ql` vs `-qf` | 패키지→파일 / **파일→패키지** |
| 7 | `apt update` | 목록 갱신일 뿐 **설치는 `upgrade`** |
| 8 | `insmod` vs `modprobe` | modprobe 가 **의존성 자동 처리** |
| 9 | `firewall-cmd --permanent` | 즉시 적용 안 됨 → **`--reload`** 필요 |
| 10 | iptables 규칙 순서 | 위에서부터 **첫 일치**가 적용, `-A` 뒤 / `-I` 앞 |
| 11 | 좀비 프로세스 | `kill` 로 안 죽는다 → **부모 프로세스 종료** |
| 12 | `D` 상태 프로세스 | 인터럽트 불가 I/O 대기 — `kill -9` 도 즉시 안 먹는다 |
| 13 | 용량 남는데 파일 생성 실패 | **inode 고갈** → `df -i` |
| 14 | 파일 지웠는데 용량 그대로 | 프로세스가 열고 있음 → **`lsof \| grep deleted`** 후 서비스 재시작 |
| 15 | XFS 축소 | **불가**(확장만 가능) |
| 16 | LVM 확장 | `lvextend` **후 `resize2fs`/`xfs_growfs`** 까지 해야 함 |
| 17 | 존 파일 수정 | **Serial 증가** 안 하면 슬레이브 미반영, 도메인 뒤 **점(.)** 주의 |
| 18 | SSH 키 인증 실패 | `~/.ssh` **700**, `authorized_keys` **600** |
| 19 | 웹 403 인데 퍼미션 정상 | **SELinux 컨텍스트** → `restorecon` |
| 20 | `disable` vs `mask` | mask 는 **수동 시작도 차단** |

## 7. 과목별 배점과 시험 운영

| 과목 | 문항 수 | 과락 기준 |
|---|---|---|
| 1과목 리눅스 실무의 이해 | 20 | 8문항 미만 시 과락 |
| 2과목 리눅스 시스템 관리 | 40 | 16문항 미만 시 과락 |
| 3과목 네트워크 및 서비스의 활용 | 40 | 16문항 미만 시 과락 |
| **합계** | **100문항 / 100분** | **60점 이상 + 과목별 40% 이상** |

> **전략**: 2·3과목이 80점을 차지하므로 **시스템 관리와 네트워크·서비스에 학습 시간의 70%** 를 배분한다. 1문항 1분이므로 모르는 문제는 표시만 하고 넘어가 **끝까지 다 보는 것**이 우선이다.

## 정리

- 설정 파일은 **"기능 → 경로"** 로 외운다. 최빈출은 `/etc/fstab`, `/etc/resolv.conf`, `/etc/sshd_config`, `/etc/exports`, `smb.conf`, `named.conf`.
- 로그는 **`/var/log/secure`(인증)**, `messages`(일반), `last`/`lastb`.
- 포트 20여 개는 통암기 대상이다.
- **함정 20선**은 시험 전날 다시 본다.
