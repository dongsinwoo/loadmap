---
id: lm2-netsvc
title: "작업형: 네트워크와 서비스 구성"
level: advanced
minutes: 28
tags: ["IP설정", "DNS", "웹", "Samba", "NFS", "작업식"]
prereq: [lm2-config]
summary: "설정 → 적용 → 방화벽 → 검증, 이 네 단계를 항상 붙여서 답한다"
---

> **모든 서비스 구성 문항의 공통 골격**
> ```
> ① 설정 파일 편집
> ② 문법 검사
> ③ 서비스 재시작 + enable
> ④ 방화벽 개방 (--permanent + --reload)
> ⑤ 동작 확인
> ```
> ④를 빠뜨려 "설정은 맞는데 접속이 안 되는" 상황이 실기 최다 감점 지점이다.

## 시나리오 1 — 고정 IP 설정

**레드햇 계열**

```bash
vi /etc/sysconfig/network-scripts/ifcfg-eth0
```
```
DEVICE=eth0
BOOTPROTO=static
ONBOOT=yes
IPADDR=192.168.1.10
PREFIX=24
GATEWAY=192.168.1.1
DNS1=8.8.8.8
```
```bash
nmcli con reload && nmcli con up eth0
#  또는 systemctl restart NetworkManager
ip addr show eth0 ; ip route ; ping -c2 8.8.8.8
```

**nmcli 로 직접**

```bash
nmcli con mod eth0 ipv4.addresses 192.168.1.10/24 \
  ipv4.gateway 192.168.1.1 ipv4.dns 8.8.8.8 ipv4.method manual
nmcli con up eth0
```

**우분투(netplan)**: `/etc/netplan/*.yaml` 편집 후 `netplan apply`

## 시나리오 2 — DNS 서버(BIND) 구성

```bash
# ① 설치
yum install -y bind bind-utils

# ② /etc/named.conf
options {
    listen-on port 53 { any; };
    directory "/var/named";
    allow-query { any; };
};
zone "example.com" IN {
    type master;
    file "example.com.zone";
};

# ③ /var/named/example.com.zone
$TTL 86400
@   IN  SOA  ns1.example.com. admin.example.com. (
        2026080501  ; Serial  ← 수정할 때마다 증가!
        3600        ; Refresh
        1800        ; Retry
        604800      ; Expire
        86400 )     ; Minimum
    IN  NS   ns1.example.com.
    IN  MX  10 mail.example.com.
ns1 IN  A    192.168.1.10
www IN  A    192.168.1.20
mail IN A    192.168.1.30
ftp IN  CNAME www

# ④ 문법 검사
named-checkconf
named-checkzone example.com /var/named/example.com.zone

# ⑤ 기동 + 방화벽
systemctl enable --now named
firewall-cmd --permanent --add-service=dns
firewall-cmd --reload

# ⑥ 확인
dig @192.168.1.10 www.example.com
```

> **체크리스트**: 도메인 끝의 **점(`.`)**, **SOA Serial 증가**, 파일 소유자(`chown named:named`), SELinux 컨텍스트.

## 시나리오 3 — 웹 서버 + 가상 호스트

```bash
yum install -y httpd

# 가상 호스트
vi /etc/httpd/conf.d/vhost.conf
```
```apache
<VirtualHost *:80>
    ServerName www.example.com
    DocumentRoot /var/www/example
    ErrorLog logs/example_error.log
    CustomLog logs/example_access.log combined
</VirtualHost>
<Directory "/var/www/example">
    Options -Indexes FollowSymLinks
    AllowOverride None
    Require all granted
</Directory>
```
```bash
mkdir -p /var/www/example
echo "hello" > /var/www/example/index.html
chown -R apache:apache /var/www/example
restorecon -Rv /var/www/example          # SELinux 컨텍스트

apachectl configtest                     # ★ 문법 검사
systemctl enable --now httpd
firewall-cmd --permanent --add-service=http --add-service=https
firewall-cmd --reload
curl -H "Host: www.example.com" http://localhost
```

> **문서 루트를 기본 경로 밖에 두면 SELinux 로 403** 이 난다. `semanage fcontext -a -t httpd_sys_content_t "/data/web(/.*)?"` 후 `restorecon -Rv` 로 해결한다.

## 시나리오 4 — Samba 공유

```bash
yum install -y samba samba-client

vi /etc/samba/smb.conf
```
```ini
[global]
    workgroup = WORKGROUP
    security = user
[share]
    path = /srv/share
    writable = yes
    valid users = @devs
    create mask = 0664
    directory mask = 2775
```
```bash
mkdir -p /srv/share
chown root:devs /srv/share
chmod 2770 /srv/share
setsebool -P samba_export_all_rw on       # SELinux
# 또는 semanage fcontext -a -t samba_share_t "/srv/share(/.*)?" ; restorecon -Rv

useradd -s /sbin/nologin kim              # 리눅스 계정 먼저
smbpasswd -a kim                          # Samba 암호 별도 등록

testparm                                  # ★ 문법 검사
systemctl enable --now smb nmb
firewall-cmd --permanent --add-service=samba
firewall-cmd --reload

smbclient -L //localhost -U kim           # 확인
```

## 시나리오 5 — NFS 공유

**서버**

```bash
yum install -y nfs-utils
mkdir -p /srv/data

vi /etc/exports
```
```
/srv/data  192.168.1.0/24(rw,sync,root_squash,no_subtree_check)
```
```bash
exportfs -ra
systemctl enable --now nfs-server
firewall-cmd --permanent --add-service=nfs --add-service=rpc-bind --add-service=mountd
firewall-cmd --reload
exportfs -v
```

**클라이언트**

```bash
showmount -e 192.168.1.10
mount -t nfs 192.168.1.10:/srv/data /mnt/data

# 영구 마운트
vi /etc/fstab
192.168.1.10:/srv/data  /mnt/data  nfs  defaults,_netdev  0 0
mount -a
```

> **`_netdev` 옵션**: 네트워크가 준비된 뒤 마운트하게 한다. 빠뜨리면 부팅 시 마운트에 실패하거나 부팅이 지연된다.
>
> **`no_root_squash` 는 쓰지 않는다** — 클라이언트 root 가 서버 파일을 장악할 수 있다.

## 시나리오 6 — DHCP 서버

```bash
yum install -y dhcp-server
vi /etc/dhcp/dhcpd.conf
```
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
    fixed-address 192.168.1.50;
}
```
```bash
systemctl enable --now dhcpd
tail -f /var/lib/dhcpd/dhcpd.leases
```

## 시나리오 7 — 웹/DB 포트만 개방

```bash
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-port=3306/tcp
firewall-cmd --permanent --add-rich-rule='rule family="ipv4" \
  source address="192.168.1.0/24" port port="3306" protocol="tcp" accept'
firewall-cmd --reload
firewall-cmd --list-all
```

## 서비스 구성 실패 시 진단 순서

```
① systemctl status 서비스     — 기동은 했나?
② journalctl -u 서비스 -n 50  — 오류 메시지
③ 문법 검사 명령              — configtest / named-checkconf / testparm
④ ss -tulpn | grep 포트       — 포트를 열고 있나?
⑤ firewall-cmd --list-all     — 방화벽이 막고 있나?
⑥ getenforce / audit.log      — SELinux 인가? (setenforce 0 으로 확인)
⑦ 로그 파일 확인              — /var/log/서비스/
```

## 정리

- 서비스 구성은 항상 **설정 → 문법검사 → enable --now → 방화벽 → 검증** 5단계.
- **방화벽 개방 누락**이 최다 감점. `--permanent` + `--reload` 를 세트로.
- DNS 는 **SOA Serial 증가**와 도메인 끝 **점(.)** 을 확인.
- 웹 문서 루트를 옮기면 **SELinux 컨텍스트**(`restorecon`, `semanage fcontext`).
- Samba 는 **리눅스 계정 + `smbpasswd -a`** 두 단계.
- NFS 는 `exportfs -ra`, 클라이언트 fstab 에 **`_netdev`**, `no_root_squash` 금지.
- 장애 진단은 **status → journalctl → 문법검사 → 포트 → 방화벽 → SELinux** 순서.
