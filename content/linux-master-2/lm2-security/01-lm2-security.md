---
id: lm2-security
title: "작업형: 보안 설정 시나리오"
level: advanced
minutes: 26
tags: ["iptables", "firewalld", "SSH", "SELinux", "작업식"]
prereq: [lm2-netsvc]
summary: "방화벽 규칙 작성과 SSH 강화는 매 회차 나온다"
---

## 시나리오 1 — iptables 기본 방화벽 구성

**요구**: SSH(22), HTTP(80), HTTPS(443)만 허용하고 나머지 인바운드는 차단하시오.

```bash
# ① 기존 규칙 초기화
iptables -F
iptables -X

# ② 루프백 허용 (필수)
iptables -A INPUT -i lo -j ACCEPT

# ③ 기존 연결 응답 허용 (필수 — 없으면 아무것도 안 됨)
iptables -A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT

# ④ 서비스 포트 허용
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT

# ⑤ 기본 정책 (반드시 마지막에!)
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT

# ⑥ 영구 저장
service iptables save
#  또는 iptables-save > /etc/sysconfig/iptables

# ⑦ 확인
iptables -L -n -v --line-numbers
```

> **순서가 전부다.**
> - ② ③ 을 빠뜨리면 통신이 전혀 안 된다.
> - ⑤를 먼저 하면 **원격 세션이 즉시 끊긴다.**
> - 규칙은 **위에서부터 첫 매치**로 적용된다.

**특정 IP 만 SSH 허용**

```bash
iptables -A INPUT -p tcp --dport 22 -s 192.168.1.0/24 -j ACCEPT
iptables -A INPUT -p tcp --dport 22 -j DROP
```

**규칙 삽입·삭제**

```bash
iptables -I INPUT 1 -s 10.0.0.5 -j DROP    # 맨 앞에 삽입
iptables -D INPUT 3                        # 3번 규칙 삭제
```

## 시나리오 2 — NAT / 포트 포워딩

```bash
# 커널 라우팅 활성화 (영구)
echo "net.ipv4.ip_forward = 1" >> /etc/sysctl.conf
sysctl -p

# 마스커레이딩 (내부 → 외부)
iptables -t nat -A POSTROUTING -s 192.168.1.0/24 -o eth0 -j MASQUERADE

# 포트 포워딩 (외부 8080 → 내부 서버 80)
iptables -t nat -A PREROUTING -p tcp --dport 8080 -j DNAT \
  --to-destination 192.168.1.100:80
iptables -A FORWARD -p tcp -d 192.168.1.100 --dport 80 -j ACCEPT
```

**firewalld 버전**

```bash
firewall-cmd --permanent --add-masquerade
firewall-cmd --permanent --add-forward-port=port=8080:proto=tcp:toport=80:toaddr=192.168.1.100
firewall-cmd --reload
```

## 시나리오 3 — firewalld 존과 리치 룰

```bash
# 인터페이스를 존에 할당
firewall-cmd --permanent --zone=internal --change-interface=eth1

# 특정 네트워크만 MySQL 허용
firewall-cmd --permanent --add-rich-rule='rule family="ipv4" \
  source address="192.168.1.0/24" port port="3306" protocol="tcp" accept'

# 특정 IP 차단
firewall-cmd --permanent --add-rich-rule='rule family="ipv4" \
  source address="10.0.0.5" reject'

# 접속 로그 남기기
firewall-cmd --permanent --add-rich-rule='rule service name="ssh" \
  log prefix="SSH-" level="info" accept'

firewall-cmd --reload
firewall-cmd --list-all --zone=internal
```

## 시나리오 4 — SSH 강화 (최빈출)

**요구**: root 로그인을 막고, 키 인증만 허용하며, 포트를 2222 로 바꾸시오.

```bash
# ① 사전 준비: 일반 계정 + 키 등록 (순서 중요!)
useradd -m admin
usermod -aG wheel admin
su - admin
mkdir -p ~/.ssh && chmod 700 ~/.ssh
vi ~/.ssh/authorized_keys        # 공개키 붙여넣기
chmod 600 ~/.ssh/authorized_keys

# ② 설정 변경
vi /etc/ssh/sshd_config
```
```
Port 2222
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
AllowUsers admin
```
```bash
# ③ SELinux 포트 등록 (포트 변경 시 필수!)
semanage port -a -t ssh_port_t -p tcp 2222

# ④ 방화벽
firewall-cmd --permanent --add-port=2222/tcp
firewall-cmd --permanent --remove-service=ssh
firewall-cmd --reload

# ⑤ 문법 검사 후 재시작
sshd -t
systemctl restart sshd

# ⑥ 기존 세션 유지한 채 새 터미널로 검증
ssh -p 2222 admin@server
```

> **작업 순서의 원칙**: 키 등록 → 방화벽·SELinux 개방 → 설정 변경 → **기존 세션을 닫지 말고** 새 창으로 검증. 순서를 바꾸면 자기 자신이 접속 불가가 된다.
>
> **SELinux 포트 등록 누락**이 포트 변경 시 가장 흔한 실패 원인이다.

## 시나리오 5 — TCP Wrapper 접근 제어

```bash
# /etc/hosts.deny
ALL: ALL

# /etc/hosts.allow
sshd: 192.168.1.
vsftpd: 192.168.1.0/255.255.255.0
```

> **hosts.allow 가 먼저 평가**된다. 둘 다 매치되지 않으면 허용이다. 최근 배포판은 libwrap 지원이 줄어 firewalld 사용이 권장된다.

## 시나리오 6 — SELinux 문제 해결

```bash
# ① 원인 확인
getenforce
setenforce 0            # 문제가 사라지면 SELinux 원인 확정
setenforce 1            # 다시 켠다 (끈 채로 두지 않는다)

# ② 로그 분석
ausearch -m avc -ts recent
sealert -a /var/log/audit/audit.log
grep denied /var/log/audit/audit.log

# ③ 해결 — 파일 컨텍스트
semanage fcontext -a -t httpd_sys_content_t "/data/web(/.*)?"
restorecon -Rv /data/web

# ④ 해결 — 불린 값
getsebool -a | grep httpd
setsebool -P httpd_can_network_connect on

# ⑤ 해결 — 포트
semanage port -a -t http_port_t -p tcp 8080
semanage port -l | grep http
```

**자주 쓰는 불린**

| 불린 | 용도 |
|---|---|
| `httpd_can_network_connect` | 웹서버가 외부로 연결(프록시·DB) |
| `httpd_enable_homedirs` | 사용자 홈 디렉터리 서비스 |
| `samba_export_all_rw` | Samba 임의 경로 공유 |
| `ftp_home_dir` | FTP 홈 접근 |
| `nfs_export_all_rw` | NFS 공유 |

## 시나리오 7 — 침입 대응 점검

```bash
# 로그인 실패 상위 IP
lastb | awk '{print $3}' | sort | uniq -c | sort -rn | head

grep "Failed password" /var/log/secure \
  | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn | head

# 예상치 못한 리스닝 포트
ss -tulpn

# setuid 파일 점검
find / -perm -4000 -type f 2>/dev/null

# 최근 변경된 파일
find /etc -mtime -1 -type f

# 패키지 무결성
rpm -Va | grep '^..5'      # 체크섬 변경 파일

# fail2ban 으로 자동 차단
yum install -y fail2ban
vi /etc/fail2ban/jail.local
```
```ini
[sshd]
enabled = true
maxretry = 3
bantime = 3600
findtime = 600
```
```bash
systemctl enable --now fail2ban
fail2ban-client status sshd
```

## 감점 포인트 정리

| 실수 | 정답 |
|---|---|
| ESTABLISHED 규칙 누락 | 맨 앞에 추가 |
| 정책 DROP 을 먼저 | **SSH 허용을 먼저** |
| iptables 저장 누락 | `service iptables save` |
| SSH 포트 변경 시 SELinux | **`semanage port -a`** |
| 키 등록 전 암호 인증 차단 | 순서 역전 = 접속 불가 |
| `--permanent` 누락 | 재부팅 시 소멸 |
| `setenforce 0` 으로 방치 | 올바른 컨텍스트 설정 |

## 정리

- iptables 순서: **루프백 → ESTABLISHED → 서비스 포트 → 정책 DROP → 저장**.
- NAT 는 `ip_forward=1` + **MASQUERADE**(SNAT) / **DNAT**(포워딩).
- SSH 강화 순서: **키 등록 → 방화벽·SELinux → 설정 → 검증(새 세션)**.
- 포트 변경 시 **`semanage port -a -t ssh_port_t -p tcp 2222`** 필수.
- SELinux 는 `setenforce 0` 으로 **원인 확인만** 하고, **fcontext/boolean/port** 로 해결.
- 침입 점검: `lastb`, `ss -tulpn`, `find -perm -4000`, `rpm -Va`, fail2ban.
