---
id: lm1-network
title: "네트워크 기초와 설정"
level: core
minutes: 28
tags: ["TCP/IP", "서브넷", "라우팅", "네트워크명령"]
prereq: [lm1-intro]
summary: "서브넷 계산과 진단 명령은 3과목 최다 출제 구간"
---

## 1. OSI 7계층과 TCP/IP

| OSI | TCP/IP | 프로토콜 | 장비 |
|---|---|---|---|
| 7 응용 | 응용 | HTTP, FTP, SSH, DNS, SMTP | |
| 6 표현 | | SSL/TLS(엄밀히는 걸침) | |
| 5 세션 | | | |
| **4 전송** | 전송 | **TCP, UDP** | L4 스위치 |
| **3 네트워크** | 인터넷 | **IP, ICMP, ARP** | **라우터, L3 스위치** |
| **2 데이터링크** | 네트워크 접근 | Ethernet, PPP | **스위치, 브리지** |
| 1 물리 | | | 허브, 리피터 |

**TCP vs UDP**

| | TCP | UDP |
|---|---|---|
| 연결 | **연결형(3-way)** | 비연결형 |
| 신뢰성 | 재전송·순서 보장 | 없음 |
| 속도 | 느림 | **빠름** |
| 헤더 | 20바이트 이상 | 8바이트 |
| 용도 | HTTP, SSH, FTP | DNS, DHCP, TFTP, 스트리밍, VoIP |

**3-way 핸드셰이크**: SYN → SYN+ACK → ACK
**4-way 종료**: FIN → ACK → FIN → ACK

## 2. 주요 포트 — 암기 필수

| 포트 | 서비스 | | 포트 | 서비스 |
|---|---|---|---|---|
| 20/21 | FTP(데이터/제어) | | 110 | POP3 |
| **22** | **SSH/SCP/SFTP** | | 123 | NTP(UDP) |
| 23 | Telnet | | 143 | IMAP |
| 25 | SMTP | | 161 | SNMP(UDP) |
| **53** | **DNS**(UDP/TCP) | | 389 | LDAP |
| 67/68 | DHCP(UDP) | | **443** | **HTTPS** |
| 69 | TFTP(UDP) | | 465/587 | SMTPS/제출 |
| **80** | **HTTP** | | 514 | syslog |
| | | | 993/995 | IMAPS/POP3S |
| | | | 3306 / 5432 | MySQL / PostgreSQL |

**0~1023 = 잘 알려진 포트(root 권한 필요)**, 1024~49151 = 등록 포트, 49152~ = 동적 포트. `/etc/services` 에 정의.

> **DNS 가 UDP 와 TCP 를 모두 쓰는 이유**: 일반 질의는 빠른 UDP(53), 응답이 512바이트를 넘거나 **영역 전송(zone transfer)** 은 TCP 를 쓴다. 자주 출제된다.

## 3. IP 주소와 서브넷 — 계산 문제 필수

| 클래스 | 범위 | 기본 마스크 | 사설 IP |
|---|---|---|---|
| A | 1~126 | /8 (255.0.0.0) | 10.0.0.0/8 |
| B | 128~191 | /16 (255.255.0.0) | 172.16~31.0.0/12 |
| C | 192~223 | /24 (255.255.255.0) | 192.168.0.0/16 |
| D | 224~239 | 멀티캐스트 | |
| E | 240~255 | 연구용 | |

127.x.x.x = 루프백, 169.254.x.x = APIPA(링크로컬)

**서브넷 계산**

$$\text{호스트 수}=2^{(32-\text{prefix})}-2\quad(\text{네트워크·브로드캐스트 제외})$$

| 프리픽스 | 마스크 | 사용 가능 호스트 |
|---|---|---|
| /24 | 255.255.255.0 | 254 |
| /25 | 255.255.255.128 | 126 |
| /26 | 255.255.255.192 | **62** |
| /27 | 255.255.255.224 | 30 |
| /28 | 255.255.255.240 | 14 |
| /30 | 255.255.255.252 | 2 (라우터 간 연결) |

> **예제**: `192.168.1.100/26` 의 네트워크 주소는?
> /26 → 블록 크기 64 → 구간은 0~63, 64~127, 128~191, 192~255.
> 100 은 64~127 구간이므로 **네트워크 192.168.1.64**, **브로드캐스트 192.168.1.127**, 사용 범위 .65~.126.
>
> **요령**: $256-\text{마스크 마지막 옥텟}$ = 블록 크기. /26 이면 $256-192=64$.

## 4. 네트워크 설정 파일

**레드햇 계열**

```
/etc/sysconfig/network-scripts/ifcfg-eth0
    DEVICE=eth0
    BOOTPROTO=static|dhcp
    IPADDR=192.168.1.10
    NETMASK=255.255.255.0  (또는 PREFIX=24)
    GATEWAY=192.168.1.1
    DNS1=8.8.8.8
    ONBOOT=yes
```

**데비안/우분투(netplan)**

```
/etc/netplan/*.yaml → netplan apply
```

**공통**

| 파일 | 용도 |
|---|---|
| `/etc/hostname` | 호스트명 |
| `/etc/hosts` | 정적 이름 해석(**DNS 보다 우선**) |
| `/etc/resolv.conf` | DNS 서버(nameserver) |
| `/etc/nsswitch.conf` | 이름 해석 순서(`hosts: files dns`) |
| `/etc/services` | 포트-서비스 매핑 |

## 5. 진단 명령 — 신구 대조

| 구(net-tools) | 신(iproute2) | 용도 |
|---|---|---|
| `ifconfig` | **`ip addr`** | IP 확인·설정 |
| `route -n` | **`ip route`** | 라우팅 테이블 |
| `arp -a` | `ip neigh` | ARP 캐시 |
| `netstat -tulpn` | **`ss -tulpn`** | 소켓·포트 |
| `netstat -rn` | `ip route` | |

```bash
ping -c 4 8.8.8.8              # 도달성(ICMP)
traceroute / tracepath host    # 경로 추적
mtr host                       # ping+traceroute 결합
nslookup / dig / host          # DNS 조회
dig @8.8.8.8 example.com MX
telnet host 80 / nc -zv host 80  # 포트 열림 확인
curl -I https://example.com
tcpdump -i eth0 port 80        # 패킷 캡처
ethtool eth0                   # 링크 속도·듀플렉스
nmcli device status            # NetworkManager
```

**ss 옵션**: `-t`(TCP) `-u`(UDP) `-l`(LISTEN) `-p`(프로세스) `-n`(숫자) `-a`(전체)

## 6. 네트워크 문제 진단 순서

```
① ip addr        — IP 가 할당되었나?
② ping 게이트웨이 — L2/L3 로컬 통신되나?
③ ip route       — 기본 게이트웨이가 있나?
④ ping 8.8.8.8   — 외부 IP 도달되나?
⑤ dig google.com — DNS 는 되나?  (④는 되는데 ⑤가 안 되면 DNS 문제)
⑥ ss -tulpn      — 서비스가 포트를 열고 있나?
⑦ 방화벽 확인    — firewall-cmd --list-all / iptables -L
```

> **"IP 는 되는데 도메인이 안 된다" → DNS 문제**(`/etc/resolv.conf` 확인). **"로컬은 되는데 외부가 안 된다" → 게이트웨이·라우팅 문제.** 이 두 패턴이 시험과 실무 모두에서 가장 흔하다.

## 7. 기타 개념

**ARP**: IP → MAC 주소 변환(L2). `arp -a`, `ip neigh`
**NAT**: 사설 IP ↔ 공인 IP 변환. 포트포워딩(DNAT), 마스커레이딩(SNAT)
**ICMP**: ping·traceroute 가 쓰는 제어 프로토콜. 보안상 차단된 서버는 ping 이 안 되어도 정상일 수 있다
**본딩(bonding)/티밍**: NIC 여러 개를 묶어 대역폭·이중화 확보
**VLAN**: 물리 스위치를 논리적으로 분할(802.1Q)
**MTU**: 기본 1500바이트. 점보 프레임은 9000

## 정리

- TCP=연결형·신뢰성(3-way), UDP=비연결·고속. **DNS 는 UDP/TCP 둘 다 사용.**
- 포트: **22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 25 SMTP, 3306 MySQL**.
- 호스트 수 $=2^{32-p}-2$, 블록 크기 $=256-$마스크 옥텟.
- `/etc/hosts` 는 **DNS 보다 우선**, 순서는 `/etc/nsswitch.conf` 가 결정.
- 신 명령 **`ip addr` / `ip route` / `ss -tulpn`** 로 갈아타는 추세.
- 진단은 **IP → 게이트웨이 → 라우팅 → 외부 IP → DNS → 포트 → 방화벽** 순서.
