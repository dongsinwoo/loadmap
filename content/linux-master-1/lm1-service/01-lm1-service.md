---
id: lm1-service
title: "주요 서비스 운영 — DNS·웹·메일·파일공유"
level: advanced
minutes: 30
tags: ["BIND", "Apache", "Nginx", "Samba", "NFS", "DHCP"]
prereq: [lm1-network]
summary: "설정 파일 경로와 핵심 지시자를 서비스별로 정리한다"
---

## 1. DNS (BIND)

| 항목 | 경로 |
|---|---|
| 주 설정 | `/etc/named.conf` (데비안: `/etc/bind/named.conf`) |
| 영역 파일 | `/var/named/` |
| 데몬 | `named` |
| 포트 | **53** (UDP/TCP) |

**named.conf 핵심**

```
options {
    listen-on port 53 { any; };
    directory "/var/named";
    allow-query { any; };
    forwarders { 8.8.8.8; };
    recursion yes;
};
zone "example.com" IN {
    type master;              # master / slave / hint / forward
    file "example.com.zone";
    allow-transfer { 192.168.1.2; };
};
```

**레코드 타입 — 최빈출**

| 타입 | 의미 |
|---|---|
| **A** | 도메인 → IPv4 |
| **AAAA** | 도메인 → IPv6 |
| **CNAME** | 별칭 |
| **MX** | 메일 서버(**우선순위 숫자가 작을수록 우선**) |
| **NS** | 네임서버 |
| **PTR** | IP → 도메인(**역방향**) |
| **SOA** | 영역 권한 시작(**필수, 맨 앞**) |
| TXT | 텍스트(SPF·DKIM·소유권 검증) |
| SRV | 서비스 위치 |

**SOA 필드**: Serial(변경 시 **반드시 증가**), Refresh, Retry, Expire, Minimum(TTL)

> **Serial 을 올리지 않으면 슬레이브가 갱신하지 않는다** — 실무·실기 최다 실수. 관례는 `YYYYMMDDNN` 형식이다.

**검증**: `named-checkconf`, `named-checkzone example.com zone파일`, `rndc reload`

## 2. 웹 서버

### Apache

| 항목 | 레드햇 | 데비안 |
|---|---|---|
| 설정 | `/etc/httpd/conf/httpd.conf` | `/etc/apache2/apache2.conf` |
| 추가 설정 | `conf.d/*.conf` | `sites-available` + `sites-enabled`(심볼릭 링크) |
| 문서 루트 | `/var/www/html` | `/var/www/html` |
| 로그 | `/var/log/httpd/` | `/var/log/apache2/` |
| 데몬 | `httpd` | `apache2` |

```apache
ServerRoot "/etc/httpd"
Listen 80
DocumentRoot "/var/www/html"
DirectoryIndex index.html index.php
<Directory "/var/www/html">
    Options Indexes FollowSymLinks
    AllowOverride All            # .htaccess 허용
    Require all granted          # 2.4 문법 (2.2 는 Order/Allow)
</Directory>

<VirtualHost *:80>              # 가상 호스트
    ServerName www.a.com
    DocumentRoot /var/www/a
</VirtualHost>
```

> **`Options Indexes`** 는 index 파일이 없을 때 **디렉터리 목록을 노출**한다. 보안상 대부분 제거해야 하며 시험에도 자주 나온다.
>
> 문법 검사는 `apachectl configtest`(또는 `httpd -t`) — **재시작 전 반드시** 실행한다.

### Nginx

```nginx
server {
    listen 80;
    server_name www.example.com;
    root /usr/share/nginx/html;
    index index.html;
    location / { try_files $uri $uri/ =404; }
    location /api { proxy_pass http://127.0.0.1:8080; }
}
```

설정: `/etc/nginx/nginx.conf`, `conf.d/*.conf`. 검사는 `nginx -t`, 무중단 반영은 `nginx -s reload`.

| | Apache | Nginx |
|---|---|---|
| 구조 | 프로세스/스레드 | **이벤트 기반(비동기)** |
| 동시접속 | 많으면 메모리 부담 | **가볍고 강함** |
| 동적 처리 | 모듈 내장(mod_php) | 외부 FastCGI 위임 |
| 정적 파일 | 보통 | **빠름** |
| `.htaccess` | 지원 | **미지원** |

## 3. 메일

```
MUA(사용자) → MTA(발송/중계) → MDA(배달) → MUA
              Sendmail/Postfix   Dovecot/Procmail
```

| 프로토콜 | 포트 | 역할 |
|---|---|---|
| SMTP | 25 (465 SMTPS, 587 제출) | **발송·중계** |
| POP3 | 110 (995 보안) | 수신(다운로드 후 서버에서 삭제) |
| IMAP | 143 (993 보안) | 수신(**서버에 보관, 다중 기기 동기화**) |

Postfix 설정: `/etc/postfix/main.cf`(`myhostname`, `mydomain`, `inet_interfaces`, `mynetworks`, `relayhost`)

> **오픈 릴레이 금지**: `mynetworks` 를 넓게 열면 스팸 발송 경유지가 되어 IP 가 블랙리스트에 오른다. 인증된 사용자만 중계하도록 SASL 인증을 쓴다.

## 4. FTP

| 모드 | 데이터 연결 | 방화벽 |
|---|---|---|
| **능동(Active)** | 서버(20) → 클라이언트 | **클라이언트 방화벽에 막힘** |
| **수동(Passive)** | 클라이언트 → 서버(임의 고포트) | 서버가 포트 범위 개방 필요 |

vsftpd: `/etc/vsftpd/vsftpd.conf`

```
anonymous_enable=NO
local_enable=YES
write_enable=YES
chroot_local_user=YES        # 홈 디렉터리 밖으로 못 나가게
pasv_min_port=30000
pasv_max_port=31000
```

`/etc/vsftpd/ftpusers`, `user_list` 로 접근 제어. **평문 전송이므로 SFTP(SSH 기반)나 FTPS 권장**.

## 5. Samba (윈도우 파일 공유)

| 항목 | 값 |
|---|---|
| 설정 | `/etc/samba/smb.conf` |
| 데몬 | `smbd`(파일), `nmbd`(이름) |
| 포트 | 139, **445** |
| 사용자 | `smbpasswd -a user` (**리눅스 계정이 먼저 있어야 함**) |

```ini
[global]
    workgroup = WORKGROUP
    security = user
[share]
    path = /srv/share
    writable = yes
    valid users = @devs
```

검사: `testparm`. 접속: `smbclient -L //server -U user`, 마운트: `mount -t cifs //server/share /mnt -o username=user`

## 6. NFS (유닉스 파일 공유)

| 항목 | 값 |
|---|---|
| 설정 | `/etc/exports` |
| 포트 | 2049 (NFSv4), v3 는 rpcbind(111) 필요 |
| 데몬 | `nfs-server`, `rpcbind` |

```
/srv/data  192.168.1.0/24(rw,sync,no_root_squash)
```

| 옵션 | 의미 |
|---|---|
| `ro`/`rw` | 읽기전용/읽기쓰기 |
| `sync`/`async` | 동기 쓰기(안전)/비동기(빠름) |
| **`root_squash`** | 클라이언트 root 를 nobody 로 매핑(**기본, 보안**) |
| `no_root_squash` | root 권한 유지(**위험**) |
| `all_squash` | 모든 사용자를 nobody 로 |

적용: `exportfs -ra`, 확인: `showmount -e server`

> **`no_root_squash` 는 클라이언트 root 가 서버 파일을 마음대로 할 수 있게 하므로 매우 위험**하다. 시험에서 보안 취약 설정으로 자주 출제된다.

## 7. DHCP

설정: `/etc/dhcp/dhcpd.conf`, 데몬 `dhcpd`, 포트 **67(서버)/68(클라이언트)** UDP

```
subnet 192.168.1.0 netmask 255.255.255.0 {
    range 192.168.1.100 192.168.1.200;
    option routers 192.168.1.1;
    option domain-name-servers 8.8.8.8;
    default-lease-time 600;
    max-lease-time 7200;
}
host printer {
    hardware ethernet 00:11:22:33:44:55;
    fixed-address 192.168.1.50;      # 고정 할당
}
```

**할당 절차(DORA)**: Discover(브로드캐스트) → Offer → Request → **Ack**

임대 정보: `/var/lib/dhcpd/dhcpd.leases`

## 정리

- DNS: **SOA Serial 을 올려야 슬레이브가 갱신**. MX 는 숫자가 작을수록 우선, PTR 은 역방향.
- Apache: `Options Indexes` 는 **디렉터리 노출** 위험, 재시작 전 **`configtest`**.
- Nginx 는 **이벤트 기반**으로 동시접속에 강하고 `.htaccess` 를 지원하지 않는다.
- 메일: SMTP(발송) / POP3(다운로드) vs **IMAP(서버 보관·동기화)**. **오픈 릴레이 금지.**
- FTP 능동/수동 모드 차이와 방화벽 영향, 평문이므로 **SFTP 권장**.
- Samba 사용자는 **리눅스 계정 + smbpasswd** 두 단계.
- NFS 의 **`no_root_squash` 는 위험**, 기본은 `root_squash`.
- DHCP 는 **DORA** 4단계, 포트 67/68 UDP.
