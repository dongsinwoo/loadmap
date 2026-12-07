---
id: lm1-hardening
title: "방화벽·SELinux·접근통제 심화"
level: advanced
minutes: 28
tags: ["iptables", "firewalld", "SELinux", "SSH", "TCP Wrapper"]
prereq: [lm1-security]
summary: "체인·존·컨텍스트 — 이름을 정확히 구분해야 한다"
---

## 1. iptables 구조 — 테이블과 체인

| 테이블 | 용도 | 주요 체인 |
|---|---|---|
| **filter** | **패킷 필터링(기본)** | **INPUT, OUTPUT, FORWARD** |
| **nat** | 주소 변환 | **PREROUTING(DNAT), POSTROUTING(SNAT/MASQUERADE), OUTPUT** |
| mangle | 패킷 헤더 변경(TOS·TTL) | 전 체인 |
| raw | 연결 추적 예외 | PREROUTING, OUTPUT |

| 체인 | 적용 시점 |
|---|---|
| **INPUT** | **나에게 들어오는** 패킷 |
| **OUTPUT** | 내가 **내보내는** 패킷 |
| **FORWARD** | 나를 **거쳐 지나가는** 패킷(라우터 역할) |
| PREROUTING | 라우팅 결정 **전** |
| POSTROUTING | 라우팅 결정 **후** |

**정책(타깃)**: `ACCEPT`(허용) `DROP`(조용히 버림) `REJECT`(거부 응답 전송) `LOG`(기록만 하고 다음 규칙으로)

> **DROP vs REJECT**: DROP 은 응답이 없어 공격자가 타임아웃을 기다리게 하고(스캔 지연), REJECT 는 즉시 거부를 알려 정상 사용자 경험이 낫다. 대외 노출 구간은 보통 DROP.

```bash
iptables -L -n -v --line-numbers           # 규칙 조회
iptables -A INPUT -p tcp --dport 22 -j ACCEPT      # 뒤에 추가(Append)
iptables -I INPUT 1 -s 10.0.0.5 -j DROP            # 맨 앞에 삽입(Insert)
iptables -D INPUT 3                                 # 3번 규칙 삭제
iptables -P INPUT DROP                              # 기본 정책
iptables -F                                         # 전체 규칙 삭제(플러시)
iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE   # 공유기 방식 NAT
iptables -t nat -A PREROUTING -p tcp --dport 80 -j DNAT --to 192.168.1.10:80
iptables-save > /etc/sysconfig/iptables             # 영구 저장
iptables-restore < /etc/sysconfig/iptables
```

**상태 추적(stateful)**

```bash
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -m conntrack --ctstate NEW -p tcp --dport 80 -j ACCEPT
```

> **규칙은 위에서부터 순서대로 평가되고 처음 일치하는 규칙이 적용된다.** 그래서 `-A`(뒤에 추가)와 `-I`(앞에 삽입)의 차이가 결과를 바꾼다. 또한 기본 정책을 DROP 으로 바꾸기 전에 **SSH 허용 규칙을 먼저 넣지 않으면 접속이 끊긴다** — 실무·시험 공통 함정이다.

## 2. firewalld — 존(zone) 기반

| 존 | 신뢰 수준 |
|---|---|
| `drop` | 들어오는 모든 패킷 폐기 |
| `block` | 거부 응답 |
| **`public`** | **기본값**, 선택한 서비스만 허용 |
| `home`, `work`, `internal` | 내부망 신뢰 |
| `dmz`, `external` | 외부 노출(external 은 마스커레이딩) |
| `trusted` | 전부 허용 |

```bash
firewall-cmd --state
firewall-cmd --get-active-zones
firewall-cmd --list-all                       # 현재 존 설정 전체
firewall-cmd --add-service=http --permanent   # 서비스 허용(영구)
firewall-cmd --add-port=8080/tcp --permanent
firewall-cmd --remove-service=ftp --permanent
firewall-cmd --add-rich-rule='rule family=ipv4 source address=10.0.0.0/8 accept' --permanent
firewall-cmd --add-masquerade --permanent
firewall-cmd --reload                         # 영구 설정 반영
firewall-cmd --runtime-to-permanent
```

> **`--permanent` 를 붙이면 즉시 적용되지 않는다.** 반드시 `--reload` 해야 하고, 반대로 `--permanent` 없이 넣은 규칙은 재부팅 시 사라진다. 이 조합이 매 회차 나온다.

**nftables**: iptables 의 후속으로 RHEL 8+ 의 firewalld 백엔드다. `nft list ruleset` 으로 조회한다.

## 3. SELinux

| 모드 | 동작 |
|---|---|
| **Enforcing** | 정책 위반을 **차단하고 로그** |
| **Permissive** | **차단하지 않고 로그만** (문제 진단용) |
| Disabled | 완전 비활성 |

```bash
getenforce                       # 현재 모드
sestatus                         # 상세 상태
setenforce 0|1                   # 0=Permissive, 1=Enforcing (재부팅 시 원복)
# 영구 변경: /etc/selinux/config 의 SELINUX= 항목
ls -Z /var/www/html              # 파일 컨텍스트 확인
ps -Z                            # 프로세스 컨텍스트
chcon -t httpd_sys_content_t /web/index.html     # 임시 컨텍스트 변경
restorecon -Rv /var/www/html                     # 기본 정책대로 복원(권장)
semanage fcontext -a -t httpd_sys_content_t "/web(/.*)?"   # 규칙 영구 등록
getsebool -a | grep httpd
setsebool -P httpd_can_network_connect on        # 불리언 영구 설정
ausearch -m avc -ts recent                       # 거부(AVC) 로그 확인
sealert -a /var/log/audit/audit.log
```

**컨텍스트 표기**: `user:role:type:level` — 실무에서 중요한 것은 **type(예: `httpd_sys_content_t`)** 이다.

> **전형적인 문제 상황**: 웹 문서를 `/var/www/html` 이 아닌 곳에 두었더니 퍼미션은 맞는데 403 이 뜬다 → **SELinux 컨텍스트 불일치**. 해결은 `semanage fcontext` 로 규칙을 넣고 `restorecon` 으로 적용. `chcon` 은 재라벨링 시 사라지는 임시 조치다.

## 4. SSH 보안 강화

```
# /etc/ssh/sshd_config
Port 2222                        # 기본 포트 변경
PermitRootLogin no               # root 직접 로그인 금지
PasswordAuthentication no        # 키 인증만 허용
PubkeyAuthentication yes
AllowUsers kim lee               # 허용 사용자 화이트리스트
MaxAuthTries 3
ClientAliveInterval 300
Protocol 2
```

```bash
ssh-keygen -t rsa -b 4096        # 키 쌍 생성(~/.ssh/id_rsa, id_rsa.pub)
ssh-copy-id user@host            # 공개키를 서버 ~/.ssh/authorized_keys 에 등록
ssh -p 2222 user@host
scp file user@host:/path         # 원격 복사
sftp user@host
ssh -L 8080:localhost:80 user@host   # 로컬 포트 포워딩(터널)
systemctl restart sshd
```

**권한 요구사항**: `~/.ssh` 는 **700**, `authorized_keys` 는 **600** 이어야 키 인증이 동작한다. 이보다 느슨하면 sshd 가 거부한다 — 빈출 함정이다.

## 5. TCP Wrapper 와 접근 제어

| 파일 | 역할 |
|---|---|
| `/etc/hosts.allow` | **허용** 목록 (먼저 검사) |
| `/etc/hosts.deny` | 거부 목록 |

```
# /etc/hosts.allow
sshd : 192.168.1.
# /etc/hosts.deny
ALL : ALL
```

> 판정 순서는 **hosts.allow → hosts.deny → (둘 다 없으면 허용)** 이다.

**PAM (Pluggable Authentication Module)**: 인증을 모듈화한 체계. `/etc/pam.d/*` 에 서비스별 설정이 있고, 타입은 **auth(인증) · account(계정 유효성) · password(비밀번호 변경) · session(세션)**, 제어 플래그는 `required` · `requisite` · `sufficient` · `optional`. 비밀번호 복잡도는 `pam_pwquality`, 로그인 제한은 `pam_limits`(`/etc/security/limits.conf`)로 설정한다.

**su 와 sudo**

```bash
su -              # 환경까지 전환(로그인 셸)
sudo -l           # 내 sudo 권한 확인
visudo            # /etc/sudoers 안전 편집(문법 검사 포함)
```

```
# /etc/sudoers
kim  ALL=(ALL)  ALL
%wheel ALL=(ALL) NOPASSWD: ALL
dev  ALL=(root) /usr/bin/systemctl restart httpd
```

> `su` 는 root 비밀번호를 알아야 하지만 **sudo 는 자기 비밀번호로 지정된 명령만** 수행하며 **`/var/log/secure` 에 감사 기록**이 남는다. 이 차이가 서술형 정답이다.

## 6. 보안 점검·침입 대응

| 도구 | 용도 |
|---|---|
| `nmap` | 포트 스캔(자기 서버 점검) |
| `tcpdump`, `wireshark` | 패킷 분석 |
| **`fail2ban`** | 로그를 감시해 반복 실패 IP 자동 차단 |
| **AIDE, Tripwire** | 파일 무결성 검사(변조 탐지) |
| `chkrootkit`, `rkhunter` | 루트킷 탐지 |
| `lynis` | 시스템 보안 감사 |
| **IDS / IPS** | 탐지(snort) / 탐지+차단 |
| `last`, `lastb`, `w` | 접속 이력·실패 기록 |
| `find / -perm -4000` | setuid 파일 점검 |

**침해 대응 순서**: 격리(네트워크 분리) → 증거 보전(로그·메모리 덤프) → 분석(변조 파일·계정) → 복구(백업 복원·패치) → 재발 방지(계정·키 교체, 정책 강화).

**보안 체크리스트**: 불필요한 서비스 중지 → 최신 패치 → root 원격 로그인 차단 → 키 기반 인증 → 방화벽 최소 개방 → SELinux Enforcing 유지 → 로그 원격 보관 → 정기 백업·무결성 검사.

## 정리

- iptables **filter(INPUT/OUTPUT/FORWARD) · nat(PRE/POSTROUTING)**, 규칙은 **위에서부터 첫 일치**, `-A` 뒤 / `-I` 앞.
- **DROP(무응답) vs REJECT(거부 응답)**, 저장은 `iptables-save`.
- firewalld 는 **존 기반**, `--permanent` 는 **`--reload`** 해야 반영.
- SELinux **Enforcing/Permissive/Disabled**, 문제 진단은 Permissive, 컨텍스트는 **`restorecon`·`semanage fcontext`**, 불리언은 **`setsebool -P`**.
- SSH: **PermitRootLogin no + 키 인증**, `~/.ssh` 700 / `authorized_keys` 600.
- TCP Wrapper 판정 순서 **allow → deny**, sudo 는 **자기 비밀번호 + 감사 로그**.
