---
id: lm1-security
title: "보안 관리 — 방화벽·SELinux·SSH"
level: advanced
minutes: 28
tags: ["iptables", "firewalld", "SELinux", "SSH", "침입탐지"]
prereq: [lm1-service]
summary: "iptables 체인 구조와 SELinux 모드는 반드시 구분한다"
---

## 1. iptables

**테이블 × 체인 구조**

| 테이블 | 용도 | 주요 체인 |
|---|---|---|
| **filter**(기본) | 허용/차단 | **INPUT, FORWARD, OUTPUT** |
| **nat** | 주소 변환 | PREROUTING, POSTROUTING, OUTPUT |
| mangle | 패킷 변조(TOS 등) | 전체 |
| raw | 연결추적 제외 | PREROUTING, OUTPUT |

| 체인 | 대상 |
|---|---|
| **INPUT** | 이 호스트로 들어오는 패킷 |
| **OUTPUT** | 이 호스트에서 나가는 패킷 |
| **FORWARD** | **이 호스트를 거쳐 가는** 패킷(라우터 역할) |

```bash
iptables -L -n -v --line-numbers      # 조회
iptables -A INPUT -p tcp --dport 22 -j ACCEPT    # 추가(뒤에)
iptables -I INPUT 1 -s 10.0.0.5 -j DROP          # 삽입(앞에)
iptables -D INPUT 3                              # 삭제(번호)
iptables -P INPUT DROP                           # 기본 정책
iptables -F                                      # 전체 삭제
iptables-save > /etc/sysconfig/iptables          # 영구 저장
```

**타깃**: `ACCEPT`(허용) / **`DROP`**(조용히 버림) / **`REJECT`**(거부 응답) / `LOG` / `SNAT` / `DNAT` / `MASQUERADE`

> **규칙은 위에서부터 순서대로 평가**되고 **처음 매치되는 규칙이 적용**된다. 그래서 `-A`(append)로 허용 규칙을 추가했는데 앞에 DROP 이 있으면 무의미하다. 순서가 전부다.
>
> **DROP vs REJECT**: DROP 은 응답이 없어 공격자가 타임아웃까지 기다려야 하고(스캔 지연), REJECT 는 즉시 거부 응답을 보낸다. 외부는 DROP, 내부는 REJECT 가 일반적 관례다.
>
> **상태 추적(stateful)**이 실무의 핵심이다.
> ```bash
> iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT
> ```
> 이 규칙이 없으면 나가는 요청의 **응답 패킷이 막혀** 아무것도 동작하지 않는다. 규칙 맨 앞에 두는 것이 관례다.

**필수 순서 템플릿**

```
1. 루프백 허용 (-i lo -j ACCEPT)
2. ESTABLISHED,RELATED 허용
3. 필요한 서비스 포트 허용 (22, 80, 443 ...)
4. 기본 정책 DROP
```

> **원격 작업 시 주의**: 정책을 DROP 으로 바꾸기 **전에 반드시 22번 허용 규칙을 먼저** 넣어야 한다. 순서를 바꾸면 자기 자신이 잠긴다.

## 2. firewalld

zone 기반의 상위 도구(내부적으로 nftables/iptables 사용).

```bash
firewall-cmd --state
firewall-cmd --get-active-zones
firewall-cmd --list-all
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-port=8080/tcp
firewall-cmd --permanent --remove-service=ftp
firewall-cmd --reload                 # permanent 반영
firewall-cmd --add-port=9090/tcp      # 임시(재부팅 시 소멸)
```

**존(zone)**: `public`(기본), `trusted`, `internal`, `dmz`, `drop`, `block`, `work`, `home`

> **`--permanent` 를 붙이면 즉시 적용되지 않고, 붙이지 않으면 재부팅 시 사라진다.** 둘 다 원하면 `--permanent` 후 `--reload` 하거나 두 번 실행한다. 시험 단골이다.

## 3. SELinux

**세 가지 모드**

| 모드 | 동작 |
|---|---|
| **Enforcing** | 정책 위반을 **차단하고 로그** |
| **Permissive** | 차단하지 않고 **로그만** (디버깅용) |
| **Disabled** | 완전 비활성 |

```bash
getenforce / sestatus
setenforce 0|1              # 임시 (Permissive/Enforcing)
vi /etc/selinux/config      # 영구 (SELINUX=enforcing)
ls -Z / ps -Z               # 컨텍스트 확인
chcon -t httpd_sys_content_t /web/index.html    # 임시 변경
semanage fcontext -a -t httpd_sys_content_t "/web(/.*)?"
restorecon -Rv /web         # 기본 정책대로 복원
getsebool -a / setsebool -P httpd_can_network_connect on
```

**컨텍스트**: `user:role:type:level` — 실무에서 중요한 것은 **type** 이다.

> **가장 흔한 증상**: 웹 문서 루트를 기본 경로(`/var/www/html`) 밖으로 옮겼더니 403 이 뜬다. 퍼미션은 정상인데 SELinux 타입이 맞지 않아서다. `restorecon` 또는 `semanage fcontext` 로 해결한다.
>
> **`setenforce 0` 으로 문제가 사라지면 SELinux 원인**임을 확정할 수 있다. 다만 그 상태로 두지 말고 올바른 컨텍스트를 설정하는 것이 정석이다. 로그는 `/var/log/audit/audit.log`, 분석은 `sealert`/`ausearch` 로 한다.

**AppArmor**: 우분투 계열의 대안. 경로 기반이라 더 단순하다.

## 4. SSH 보안 강화

`/etc/ssh/sshd_config`

```
Port 2222                        # 기본 포트 변경(스캔 감소)
PermitRootLogin no               # root 직접 로그인 금지 ★
PasswordAuthentication no        # 키 인증만 허용 ★
PubkeyAuthentication yes
MaxAuthTries 3
AllowUsers kim lee               # 허용 사용자 화이트리스트
ClientAliveInterval 300
Protocol 2                       # v1 금지
```

**키 기반 인증 절차**

```bash
ssh-keygen -t ed25519            # (또는 -t rsa -b 4096)
ssh-copy-id user@host            # 또는 공개키를 ~/.ssh/authorized_keys 에 추가
chmod 700 ~/.ssh; chmod 600 ~/.ssh/authorized_keys
```

> **권한이 틀리면 키 인증이 조용히 실패**한다. `~/.ssh` 는 700, `authorized_keys` 는 600, 홈 디렉터리는 그룹/기타 쓰기 권한이 없어야 한다. SSH 는 보안상 느슨한 권한의 키를 무시한다 — 매우 흔한 함정이다.
>
> 설정 변경 후 **기존 세션을 유지한 채 새 터미널로 접속을 검증**하고 나서 원래 세션을 닫아야 한다.

**터널링**

```bash
ssh -L 8080:localhost:80 user@host    # 로컬 포워딩
ssh -R 9090:localhost:22 user@host    # 리모트 포워딩
ssh -D 1080 user@host                 # 동적(SOCKS 프록시)
```

## 5. 접근 제어와 침입 대응

**TCP Wrapper**: `/etc/hosts.allow`, `/etc/hosts.deny` — **allow 를 먼저** 확인한다.

```
# hosts.allow
sshd: 192.168.1.
# hosts.deny
ALL: ALL
```

**fail2ban**: 로그를 감시해 반복 실패 IP 를 자동 차단. `/etc/fail2ban/jail.local`

**PAM**: 인증 모듈 프레임워크. `/etc/pam.d/` — 암호 복잡도(`pam_pwquality`), 로그인 시도 제한(`pam_faillock`)

**무결성 검사**: `rpm -Va`, AIDE, Tripwire
**루트킷 탐지**: `chkrootkit`, `rkhunter`
**포트 스캔 확인**: `nmap -sS target`(자기 시스템 점검용)

**로그 확인 포인트**

```bash
lastb | head              # 로그인 실패 이력
grep "Failed password" /var/log/secure | wc -l
journalctl -u sshd | grep -i fail
ss -tulpn                 # 예상치 못한 리스닝 포트
find / -perm -4000 -type f 2>/dev/null    # setuid 파일
```

## 6. 보안 체크리스트

- [ ] 불필요한 서비스 중지 (`systemctl list-unit-files --state=enabled`)
- [ ] 방화벽 기본 정책 DROP + 필요한 포트만 허용
- [ ] SSH: root 로그인 금지, 키 인증, 포트 변경
- [ ] 정기 업데이트 (`yum update` / `apt upgrade`)
- [ ] 암호 정책 (`/etc/login.defs`, PAM)
- [ ] 불필요한 setuid 제거
- [ ] 로그 모니터링·백업 검증
- [ ] SELinux 는 **끄지 말고** 올바르게 설정

## 정리

- iptables: **filter(INPUT/OUTPUT/FORWARD)**, 규칙은 **위에서부터 첫 매치**.
- **ESTABLISHED,RELATED 허용을 맨 앞에** 두지 않으면 통신이 안 된다.
- DROP(무응답) vs REJECT(거부 응답). 정책 DROP **전에 SSH 허용**을 먼저.
- firewalld 는 **`--permanent` + `--reload`** 를 함께 기억한다.
- SELinux **Enforcing/Permissive/Disabled**. 403 문제는 **`restorecon`/`semanage fcontext`** 로.
- SSH: **PermitRootLogin no + 키 인증**, `~/.ssh` 700 / `authorized_keys` 600.
- hosts.allow 가 hosts.deny 보다 먼저 평가된다.
