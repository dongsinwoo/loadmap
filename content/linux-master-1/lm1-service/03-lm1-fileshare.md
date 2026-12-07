---
id: lm1-fileshare
title: "파일 공유·메일·DHCP 서비스"
level: advanced
minutes: 28
tags: ["Samba", "NFS", "FTP", "메일", "DHCP"]
prereq: [lm1-service]
summary: "설정 파일 경로와 공유 옵션을 정확히 쓰는 문제가 나온다"
---

## 1. NFS — 유닉스 계열 파일 공유

| 항목 | 값 |
|---|---|
| 설정 파일 | **`/etc/exports`** |
| 포트 | **2049**(NFSv4), v3 는 111(rpcbind) 추가 |
| 데몬 | `nfs-server`, `rpcbind` |

```
# /etc/exports
/share   192.168.1.0/24(rw,sync,no_root_squash)
/pub     *(ro,sync)
/home    192.168.1.10(rw,async,root_squash)
```

| 옵션 | 의미 |
|---|---|
| `rw` / `ro` | 읽기·쓰기 / 읽기 전용 |
| `sync` / `async` | 즉시 디스크 반영 / 지연(빠르지만 위험) |
| **`root_squash`** | **클라이언트 root 를 nobody 로 매핑(기본, 보안상 권장)** |
| `no_root_squash` | 클라이언트 root 를 서버 root 로 인정(위험) |
| `all_squash` | 모든 사용자를 익명으로 |
| `no_subtree_check` | 성능 향상 |

```bash
exportfs -ra                     # /etc/exports 재적용
exportfs -v                      # 현재 공유 목록
showmount -e 192.168.1.1         # 원격 공유 목록 확인
mount -t nfs 192.168.1.1:/share /mnt
# fstab:  192.168.1.1:/share  /mnt  nfs  defaults,_netdev  0 0
```

> `_netdev` 옵션은 **네트워크가 올라온 뒤 마운트**하라는 뜻이다. 없으면 부팅이 지연되거나 실패한다.

## 2. Samba — 윈도우 파일·프린터 공유

| 항목 | 값 |
|---|---|
| 설정 파일 | **`/etc/samba/smb.conf`** |
| 포트 | **445**(SMB), 137~139(NetBIOS) |
| 데몬 | `smbd`(파일 공유), `nmbd`(이름 서비스) |

```ini
[global]
    workgroup = WORKGROUP
    server string = Samba Server
    security = user               # user | share(구버전) | domain | ads
    hosts allow = 192.168.1.

[share]
    path = /srv/share
    browseable = yes              # 목록에 보이기
    writable = yes                # 쓰기 허용 (= read only = no)
    valid users = kim, @dev       # 접근 허용 사용자·그룹
    create mask = 0664
    directory mask = 0775
    guest ok = no
```

```bash
testparm                          # smb.conf 문법 검사
smbpasswd -a kim                  # 삼바 사용자 추가(리눅스 계정이 먼저 있어야 함)
pdbedit -L                        # 삼바 사용자 목록
smbclient -L //192.168.1.1 -U kim # 공유 목록 조회
mount -t cifs //192.168.1.1/share /mnt -o username=kim
```

> **리눅스 계정과 삼바 계정은 별개**다. `useradd` 로 리눅스 계정을 만든 뒤 `smbpasswd -a` 로 삼바 비밀번호를 따로 등록해야 한다 — 빈출 포인트다.

## 3. FTP (vsftpd)

| 항목 | 값 |
|---|---|
| 설정 파일 | **`/etc/vsftpd/vsftpd.conf`** (Debian: `/etc/vsftpd.conf`) |
| 포트 | **21(제어), 20(데이터, 능동 모드)** |
| 접근 제한 | `/etc/vsftpd/ftpusers`(**접속 거부 목록**), `user_list`(chroot_list 와 함께 사용) |

```
anonymous_enable=NO          # 익명 접속 차단
local_enable=YES             # 로컬 계정 허용
write_enable=YES             # 업로드 허용
chroot_local_user=YES        # 홈 디렉터리 밖으로 못 나가게
local_umask=022
pasv_enable=YES              # 수동 모드
pasv_min_port=30000
pasv_max_port=31000
```

**능동(Active) vs 수동(Passive) 모드**

| | 능동 | 수동 |
|---|---|---|
| 데이터 연결 | **서버(20번)가 클라이언트로 접속** | **클라이언트가 서버의 임의 포트로 접속** |
| 방화벽 | 클라이언트 방화벽에 막히기 쉬움 | **NAT·방화벽 환경에서 유리(기본 사용)** |

> **보안**: FTP 는 평문 전송이므로 **SFTP(SSH 기반, 22번)** 나 FTPS 를 권장한다. 서술형 단골이다.

## 4. 메일 서비스

```
발신자 → [MUA] → [MTA: SMTP 25] → 인터넷 → [MTA] → [MDA] → 메일함 → [MUA: POP3 110 / IMAP 143]
```

| 구성 | 의미 | 예 |
|---|---|---|
| **MUA** | 메일 사용자 에이전트(클라이언트) | Outlook, Thunderbird, mutt |
| **MTA** | 메일 전송 에이전트(서버 간 전달) | **sendmail, postfix**, exim |
| **MDA** | 메일 배달 에이전트(메일함에 저장) | procmail, dovecot-lda |
| MRA | 사용자가 가져가게 해 주는 서버 | dovecot(POP3/IMAP) |

| 프로토콜 | 포트 | 특징 |
|---|---|---|
| **SMTP** | **25** (submission 587, SMTPS 465) | **송신** |
| **POP3** | **110** (POP3S 995) | 서버에서 **내려받고 삭제**(기본) |
| **IMAP** | **143** (IMAPS 993) | **서버에 보관**하며 동기화 — 여러 기기에 유리 |

| 서버 | 설정 파일 |
|---|---|
| sendmail | `/etc/mail/sendmail.cf`(직접 편집 금지) ← `sendmail.mc` 를 `m4` 로 변환, `/etc/aliases`(변경 후 **`newaliases`**) |
| **postfix** | **`/etc/postfix/main.cf`**(`myhostname`, `mydomain`, `myorigin`, `inet_interfaces`, `mydestination`, `relayhost`), `master.cf` |
| dovecot | `/etc/dovecot/dovecot.conf` (`protocols = imap pop3 lmtp`) |

```bash
mailq / postqueue -p        # 대기 큐 확인
postfix check / postfix reload
newaliases                  # /etc/aliases 반영
tail -f /var/log/maillog
```

> **오픈 릴레이 금지**: 외부에서 외부로 보내는 중계를 허용하면 스팸 발송지가 된다. postfix 는 `mynetworks` 와 `smtpd_recipient_restrictions` 로 제한한다. 스팸 대응 기술로 **SPF·DKIM·DMARC** 를 함께 기억한다.

## 5. DHCP

| 항목 | 값 |
|---|---|
| 설정 파일 | **`/etc/dhcp/dhcpd.conf`** |
| 포트 | **67(서버) / 68(클라이언트)**, UDP |
| 임대 정보 | `/var/lib/dhcpd/dhcpd.leases` |

```
subnet 192.168.1.0 netmask 255.255.255.0 {
    range 192.168.1.100 192.168.1.200;
    option routers 192.168.1.1;
    option domain-name-servers 8.8.8.8, 8.8.4.4;
    option domain-name "example.com";
    default-lease-time 86400;
    max-lease-time 172800;
}

host printer {                       # 고정 IP 할당(예약)
    hardware ethernet 00:11:22:33:44:55;
    fixed-address 192.168.1.50;
}
```

**임대 절차(DORA)**: **Discover → Offer → Request → Acknowledge**

```bash
dhclient -r && dhclient eth0     # 임대 반납 후 재요청
```

## 6. 기타 서비스 요약

| 서비스 | 포트 | 설정 파일 |
|---|---|---|
| SSH | 22 | `/etc/ssh/sshd_config` |
| NTP (chrony) | 123 | `/etc/chrony.conf` (`chronyc sources`) |
| rsyslog | 514 | `/etc/rsyslog.conf` |
| LDAP | 389 / 636 | `/etc/openldap/` |
| Squid 프록시 | 3128 | `/etc/squid/squid.conf` |
| CUPS 인쇄 | 631 | `/etc/cups/cupsd.conf` |
| MySQL / MariaDB | 3306 | `/etc/my.cnf` |

## 정리

- NFS: **`/etc/exports`**, `exportfs -ra`, 포트 **2049**, **`root_squash`** 가 기본이자 안전.
- Samba: **`/etc/samba/smb.conf`**, 포트 **445**, 리눅스 계정 + **`smbpasswd -a`** 별도 등록, 검사 `testparm`.
- FTP: 제어 21·데이터 20, **수동 모드가 방화벽에 유리**, 평문이라 SFTP 권장, 차단 목록 `ftpusers`.
- 메일: **MUA-MTA-MDA**, SMTP 25 / POP3 110(내려받음) / IMAP 143(서버 보관), postfix 설정은 **`main.cf`**, 별칭 반영은 **`newaliases`**.
- DHCP: **`dhcpd.conf`**, 67/68, 절차는 **DORA**, 고정 할당은 `host` 블록 + MAC.
