---
id: lm2-config
title: "설정 파일 경로와 핵심 지시자"
level: core
minutes: 28
tags: ["설정파일", "경로암기", "지시자"]
prereq: [lm2-command]
summary: "경로 철자 하나가 점수다 — /etc 이하를 지도처럼 외운다"
---

> 단답형에서 "○○ 설정 파일의 경로를 쓰시오"는 매 회차 출제된다. **철자와 디렉터리 구조까지 정확히** 써야 한다.

## 1. 시스템 기본

| 파일 | 내용 | 핵심 항목 |
|---|---|---|
| `/etc/passwd` | 계정 기본(7필드) | 셸을 `/sbin/nologin` 으로 로그인 차단 |
| `/etc/shadow` | 암호·만료(9필드) | 최대사용일(5), 만료일(8) |
| `/etc/group`, `/etc/gshadow` | 그룹 | |
| `/etc/login.defs` | 계정 정책 기본값 | `PASS_MAX_DAYS`, `UID_MIN` |
| `/etc/default/useradd` | useradd 기본값 | `SHELL`, `HOME` |
| `/etc/skel/` | 홈 디렉터리 템플릿 | |
| `/etc/sudoers` | sudo 권한 | **`visudo` 로만 편집** |
| `/etc/fstab` | 마운트 정보(6필드) | UUID, 옵션, dump, fsck 순서 |
| `/etc/hostname` | 호스트명 | |
| `/etc/hosts` | 정적 이름 해석 | **DNS 보다 우선** |
| `/etc/resolv.conf` | DNS 서버 | `nameserver 8.8.8.8` |
| `/etc/nsswitch.conf` | 해석 순서 | `hosts: files dns` |
| `/etc/services` | 포트-서비스 | |
| `/etc/crontab` | 시스템 cron(**6필드**) | |
| `/etc/sysctl.conf` | 커널 파라미터 | `net.ipv4.ip_forward=1` |
| `/etc/rsyslog.conf` | 로그 규칙 | `authpriv.* /var/log/secure` |
| `/etc/logrotate.conf` | 로그 순환 | `daily`, `rotate 7`, `compress` |
| `/etc/modprobe.d/*.conf` | 모듈 옵션·블랙리스트 | `blacklist nouveau` |
| `/etc/selinux/config` | SELinux 모드 | `SELINUX=enforcing` |
| `/etc/default/grub` | 부트로더 설정 | `GRUB_TIMEOUT`, `GRUB_CMDLINE_LINUX` |

## 2. SSH

**`/etc/ssh/sshd_config`** (서버) / `/etc/ssh/ssh_config` (클라이언트)

| 지시자 | 값 | 목적 |
|---|---|---|
| `Port` | 2222 | 기본 포트 변경 |
| **`PermitRootLogin`** | **no** | root 직접 로그인 차단 |
| **`PasswordAuthentication`** | **no** | 키 인증만 |
| `PubkeyAuthentication` | yes | |
| `MaxAuthTries` | 3 | 시도 제한 |
| `AllowUsers` / `DenyUsers` | kim lee | 화이트/블랙리스트 |
| `AllowGroups` | sshusers | |
| `ClientAliveInterval` | 300 | 유휴 세션 관리 |
| `X11Forwarding` | no | |

**키 파일**: `~/.ssh/id_rsa`(개인, 600), `~/.ssh/id_rsa.pub`(공개), **`~/.ssh/authorized_keys`**(600), `~/.ssh` 디렉터리는 **700**

적용: `systemctl restart sshd`

## 3. 웹 서버

| | Apache(레드햇) | Apache(데비안) | Nginx |
|---|---|---|---|
| 주 설정 | `/etc/httpd/conf/httpd.conf` | `/etc/apache2/apache2.conf` | `/etc/nginx/nginx.conf` |
| 추가 | `/etc/httpd/conf.d/*.conf` | `sites-available/` → `sites-enabled/` | `/etc/nginx/conf.d/*.conf` |
| 문서 루트 | `/var/www/html` | `/var/www/html` | `/usr/share/nginx/html` |
| 로그 | `/var/log/httpd/` | `/var/log/apache2/` | `/var/log/nginx/` |
| 문법 검사 | `apachectl configtest` | `apache2ctl -t` | **`nginx -t`** |

**Apache 핵심 지시자**: `ServerRoot`, `Listen`, `DocumentRoot`, `DirectoryIndex`, `ServerName`, `Options`(Indexes 제거), `AllowOverride`(.htaccess), `Require all granted`, `<VirtualHost *:80>`

## 4. DNS (BIND)

| 파일 | 내용 |
|---|---|
| **`/etc/named.conf`** | 주 설정(데비안: `/etc/bind/named.conf`) |
| `/var/named/*.zone` | 영역 파일 |
| `/etc/named.rfc1912.zones` | 기본 영역 정의 |

**named.conf**: `options { listen-on / allow-query / forwarders / recursion }`, `zone "도메인" { type master|slave; file "..."; allow-transfer {...}; }`

**영역 파일**: `$TTL`, **SOA(Serial·Refresh·Retry·Expire·Minimum)**, NS, A, MX, CNAME, PTR

검사: `named-checkconf`, `named-checkzone 도메인 파일`

## 5. 파일 공유

| 서비스 | 설정 파일 | 핵심 |
|---|---|---|
| **Samba** | `/etc/samba/smb.conf` | `[global] workgroup, security=user` / `[공유] path, writable, valid users` |
| | | 사용자: **`smbpasswd -a`** (리눅스 계정 선행) |
| | | 검사: `testparm` |
| **NFS** | **`/etc/exports`** | `/srv/data 192.168.1.0/24(rw,sync,root_squash)` |
| | | 적용: `exportfs -ra`, 확인: `showmount -e` |
| **vsftpd** | `/etc/vsftpd/vsftpd.conf` | `anonymous_enable=NO`, `chroot_local_user=YES`, `pasv_min_port` |
| | `/etc/vsftpd/ftpusers` | 접속 거부 사용자 |

## 6. 메일·DHCP

| 서비스 | 설정 파일 | 핵심 지시자 |
|---|---|---|
| Postfix | `/etc/postfix/main.cf` | `myhostname`, `mydomain`, `inet_interfaces`, **`mynetworks`**(오픈릴레이 주의), `relayhost` |
| Sendmail | `/etc/mail/sendmail.mc` → `.cf` | |
| Dovecot | `/etc/dovecot/dovecot.conf` | `protocols = imap pop3` |
| **DHCP** | **`/etc/dhcp/dhcpd.conf`** | `subnet ... { range; option routers; option domain-name-servers; }` |
| | `/var/lib/dhcpd/dhcpd.leases` | 임대 기록 |

## 7. 보안

| 대상 | 파일/경로 |
|---|---|
| iptables 저장 | `/etc/sysconfig/iptables` (`iptables-save`) |
| firewalld 존 | `/etc/firewalld/zones/` |
| TCP Wrapper | **`/etc/hosts.allow`**, `/etc/hosts.deny` (**allow 우선**) |
| PAM | `/etc/pam.d/` (`system-auth`, `password-auth`) |
| fail2ban | `/etc/fail2ban/jail.local` |
| SELinux | `/etc/selinux/config`, 로그 `/var/log/audit/audit.log` |

## 8. 로그 경로

| 로그 | 내용 | 조회 명령 |
|---|---|---|
| `/var/log/messages`(`syslog`) | 일반 | `tail -f` |
| **`/var/log/secure`**(`auth.log`) | 인증·sudo | `grep "Failed password"` |
| `/var/log/cron` | cron | |
| `/var/log/maillog` | 메일 | |
| `/var/log/boot.log` | 부팅 | |
| **`/var/log/wtmp`** | 로그인 이력(바이너리) | **`last`** |
| **`/var/log/btmp`** | 로그인 실패(바이너리) | **`lastb`** |
| `/var/run/utmp` | 현재 접속(바이너리) | `who`, `w` |
| systemd journal | 통합 | **`journalctl`** |

## 9. 배포판별 경로 차이 — 함정

| 항목 | 레드햇 | 데비안 |
|---|---|---|
| 웹 설정 | `/etc/httpd/` | `/etc/apache2/` |
| 웹 데몬 | `httpd` | `apache2` |
| 인증 로그 | `/var/log/secure` | `/var/log/auth.log` |
| 시스템 로그 | `/var/log/messages` | `/var/log/syslog` |
| 네트워크 | `/etc/sysconfig/network-scripts/` | `/etc/netplan/` |
| 방화벽 | firewalld | ufw |
| DNS 설정 | `/etc/named.conf` | `/etc/bind/named.conf` |

> 문제에 배포판이 명시되면 그에 맞춰 답한다. 명시가 없으면 **레드햇 계열 기준**으로 쓰는 것이 무난하며, 둘 다 병기하면 더 안전하다.

## 정리

- SSH: **`/etc/ssh/sshd_config`** + `PermitRootLogin no`, 키는 **`~/.ssh/authorized_keys`(600)**.
- 웹: 레드햇 `/etc/httpd/conf/httpd.conf`, 검사 `apachectl configtest` / Nginx `nginx -t`.
- DNS: **`/etc/named.conf`**, 영역은 `/var/named/`, **SOA Serial 증가**.
- 공유: Samba `/etc/samba/smb.conf`, **NFS `/etc/exports`**(`exportfs -ra`).
- DHCP: **`/etc/dhcp/dhcpd.conf`**.
- 로그: **`/var/log/secure`**(인증), wtmp/btmp 는 **`last`/`lastb`**.
- 배포판별 경로 차이(httpd vs apache2, secure vs auth.log)를 구분한다.
