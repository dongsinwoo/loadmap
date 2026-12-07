---
id: lm1-dns-web
title: "DNS(BIND)와 웹 서버 심화"
level: advanced
minutes: 30
tags: ["DNS", "BIND", "Apache", "Nginx", "존파일"]
prereq: [lm1-service]
summary: "레코드 종류와 지시자 이름을 정확히 쓰는 것이 점수다"
---

## 1. DNS 동작 원리

```
클라이언트 → 로컬(캐싱) 네임서버 → 루트(.) → TLD(.com) → 책임 네임서버 → 응답
```

| 용어 | 의미 |
|---|---|
| **재귀 질의(Recursive)** | 클라이언트가 네임서버에 "답을 찾아서 달라" |
| **반복 질의(Iterative)** | 네임서버끼리 "다음에 물어볼 곳"을 주고받음 |
| **권한(Authoritative) 서버** | 해당 도메인의 정보를 실제로 보유 |
| **캐싱 전용 서버** | 자기 존은 없고 결과를 캐시해 응답 |
| **마스터 / 슬레이브** | 존 원본 보유 / **존 전송(AXFR)** 으로 복제 |
| **포워더** | 자기가 풀지 않고 상위 서버로 전달 |
| **정방향 조회** | 도메인 → IP |
| **역방향 조회** | IP → 도메인 (**`in-addr.arpa`**, IP 를 역순으로) |

## 2. BIND 설정 파일

| 파일 | 역할 |
|---|---|
| **`/etc/named.conf`** | 주 설정(옵션, 존 선언) |
| `/var/named/` | 존 파일 위치(RHEL 기본 디렉터리) |
| `/etc/resolv.conf` | **클라이언트**가 사용할 네임서버(`nameserver`, `search`, `domain`) |
| `/etc/hosts` | 로컬 정적 매핑(DNS 보다 우선, `nsswitch.conf` 순서 기준) |
| `/etc/nsswitch.conf` | `hosts: files dns` — 조회 순서 |

```
// /etc/named.conf
options {
    listen-on port 53 { any; };
    directory "/var/named";
    allow-query { any; };            // 질의 허용 대상
    recursion yes;                   // 재귀 허용(공개 서버는 no 권장)
    forwarders { 8.8.8.8; };
};

zone "example.com" IN {
    type master;                     // master | slave | hint | forward
    file "example.com.zone";
    allow-transfer { 192.168.1.2; }; // 존 전송 허용 대상(슬레이브)
};

zone "1.168.192.in-addr.arpa" IN {
    type master;
    file "192.168.1.rev";
};
```

## 3. 존 파일과 레코드 — 최빈출

```dns
$TTL 86400
@   IN  SOA  ns1.example.com. admin.example.com. (
            2024010101  ; Serial   — 변경할 때마다 증가시켜야 슬레이브가 갱신
            3600        ; Refresh  — 슬레이브가 확인하는 주기
            1800        ; Retry    — 확인 실패 시 재시도 간격
            604800      ; Expire   — 갱신 실패 지속 시 존 폐기
            86400 )     ; Minimum/Negative TTL
    IN  NS   ns1.example.com.
    IN  MX   10 mail.example.com.
ns1     IN  A     192.168.1.1
www     IN  A     192.168.1.10
mail    IN  A     192.168.1.20
ftp     IN  CNAME www
*       IN  A     192.168.1.10
```

| 레코드 | 의미 |
|---|---|
| **SOA** | 존의 시작·권한 정보(시리얼·주기) |
| **NS** | 네임서버 지정 |
| **A** | 호스트명 → **IPv4** |
| **AAAA** | 호스트명 → **IPv6** |
| **MX** | 메일 서버 (**숫자가 작을수록 우선순위 높음**) |
| **CNAME** | 별칭(정식 이름으로 연결) |
| **PTR** | **IP → 도메인(역방향)** |
| TXT | 임의 텍스트(SPF·도메인 인증) |
| SRV | 서비스 위치 |

> **자주 틀리는 두 가지**: ① 존 파일에서 **도메인 끝에 점(.)** 을 빠뜨리면 존 이름이 뒤에 붙어 `www.example.com.example.com` 이 된다. ② 존을 수정하면 반드시 **Serial 을 증가**시켜야 슬레이브가 변경을 인식한다.

**역방향 존 파일**

```dns
$TTL 86400
@   IN  SOA ns1.example.com. admin.example.com. ( 2024010101 3600 1800 604800 86400 )
    IN  NS  ns1.example.com.
10  IN  PTR www.example.com.        ; 192.168.1.10 → www
```

**검증·조회 명령**

```bash
named-checkconf                       # named.conf 문법 검사
named-checkzone example.com /var/named/example.com.zone
rndc reload                           # 설정 재적용
dig @192.168.1.1 www.example.com A    # 특정 서버에 질의
dig example.com MX +short
dig -x 192.168.1.10                   # 역방향 조회
nslookup / host www.example.com
```

## 4. Apache HTTP Server

| 항목 | RHEL 계열 | Debian 계열 |
|---|---|---|
| 주 설정 | **`/etc/httpd/conf/httpd.conf`** | `/etc/apache2/apache2.conf` |
| 추가 설정 | `/etc/httpd/conf.d/*.conf` | `sites-available/` + `sites-enabled/` |
| 기본 문서 | `/var/www/html` | `/var/www/html` |
| 로그 | `/var/log/httpd/{access,error}_log` | `/var/log/apache2/` |
| 서비스명 | `httpd` | `apache2` |

**핵심 지시자**

```apache
ServerRoot "/etc/httpd"
Listen 80
ServerName www.example.com:80
DocumentRoot "/var/www/html"
DirectoryIndex index.html index.php
ServerAdmin admin@example.com
Timeout 60
KeepAlive On
MaxKeepAliveRequests 100
ErrorLog "logs/error_log"
CustomLog "logs/access_log" combined
LoadModule rewrite_module modules/mod_rewrite.so

<Directory "/var/www/html">
    Options Indexes FollowSymLinks     # Indexes = 디렉터리 목록 표시
    AllowOverride All                  # .htaccess 허용 범위
    Require all granted                # 2.4 접근 제어 (2.2 는 Order/Allow/Deny)
</Directory>

<VirtualHost *:80>                     # 이름 기반 가상 호스트
    ServerName shop.example.com
    DocumentRoot /var/www/shop
</VirtualHost>
```

| 지시자 | 의미 |
|---|---|
| **DocumentRoot** | 웹 문서 루트 디렉터리 |
| **DirectoryIndex** | 기본 문서 파일명 |
| **Listen** | 수신 포트 |
| **ServerName** | 서버 이름(가상 호스트 식별) |
| **Options Indexes** | 인덱스 파일이 없을 때 **디렉터리 목록 노출** — 보안상 보통 제거 |
| **AllowOverride** | `.htaccess` 로 덮어쓸 수 있는 범위 |
| MaxClients / MaxRequestWorkers | 동시 처리 수 |

```bash
apachectl configtest / httpd -t        # 설정 문법 검사
apachectl graceful                     # 무중단 재시작
httpd -M                               # 적재된 모듈 목록
systemctl restart httpd
```

> **가상 호스트 3종**: 이름 기반(하나의 IP·포트에 여러 도메인 — 가장 일반적), IP 기반, 포트 기반. **HTTPS 에서 이름 기반을 쓰려면 SNI 가 필요**하다.

## 5. Nginx

| 항목 | 값 |
|---|---|
| 주 설정 | `/etc/nginx/nginx.conf`, `conf.d/*.conf` |
| 구조 | 이벤트 기반 **비동기** — 동시 접속에 강함 |
| Apache 와 차이 | Apache 는 프로세스/스레드 기반(모듈 동적 로드), Nginx 는 **이벤트 루프**(정적 파일·리버스 프록시에 유리) |

```nginx
server {
    listen 80;
    server_name www.example.com;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
    location /api/ {
        proxy_pass http://127.0.0.1:8080/;      # 리버스 프록시
        proxy_set_header Host $host;
    }
}
```

```bash
nginx -t          # 설정 검사
nginx -s reload   # 재적용
```

## 6. HTTPS 와 인증서

```bash
openssl genrsa -out server.key 2048                 # 개인키
openssl req -new -key server.key -out server.csr    # CSR 생성
openssl x509 -req -days 365 -in server.csr -signkey server.key -out server.crt   # 자체 서명
openssl x509 -in server.crt -text -noout            # 인증서 내용 확인
```

Apache SSL 설정(`/etc/httpd/conf.d/ssl.conf`): `SSLEngine on`, `SSLCertificateFile`, `SSLCertificateKeyFile`, 포트 **443**.

- **HTTP 상태 코드**: 200 OK, 301 영구 이동, 302 임시, **403 Forbidden(권한)**, **404 Not Found**, 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable.
- 403 이 뜨면 **퍼미션·SELinux 컨텍스트·Require 설정**을 순서대로 확인한다.

## 정리

- DNS: **재귀/반복 질의**, 마스터-슬레이브는 **존 전송(AXFR)**, 역방향은 **in-addr.arpa + PTR**.
- 레코드 **A(IPv4)·AAAA(IPv6)·MX(작을수록 우선)·CNAME(별칭)·PTR(역방향)·NS·SOA**.
- 존 수정 시 **Serial 증가**, 도메인 뒤 **점(.)** 주의, 검사 `named-checkzone`.
- Apache: **DocumentRoot·DirectoryIndex·Listen·ServerName·Options·AllowOverride**, 검사 `httpd -t`.
- 가상 호스트는 **이름 기반**이 표준, HTTPS 는 SNI 필요.
- Nginx 는 **이벤트 기반**, `proxy_pass` 로 리버스 프록시.
- 403 → 권한·SELinux, 404 → 경로, 502 → 백엔드 다운.
