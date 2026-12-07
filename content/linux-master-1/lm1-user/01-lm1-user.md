---
id: lm1-user
title: "사용자와 권한 관리"
level: core
minutes: 26
tags: ["퍼미션", "setuid", "umask", "ACL", "sudo"]
prereq: [lm1-shell]
summary: "특수 권한과 umask 계산은 계산 문제로 반드시 나온다"
---

## 1. 계정 관련 파일

| 파일 | 내용 | 권한 |
|---|---|---|
| `/etc/passwd` | 계정 기본 정보 | 644 (누구나 읽기) |
| `/etc/shadow` | **암호화된 암호**·만료 | **000 또는 400** (root만) |
| `/etc/group` | 그룹 정보 | 644 |
| `/etc/gshadow` | 그룹 암호 | 400 |
| `/etc/skel/` | 새 계정 홈 디렉터리 템플릿 | |
| `/etc/login.defs` | UID/GID 범위, 암호 정책 기본값 | |
| `/etc/default/useradd` | useradd 기본값 | |

**passwd 필드 7개**

```
user:x:1000:1000:주석:/home/user:/bin/bash
 ①   ②  ③   ④    ⑤      ⑥         ⑦
① 사용자명 ② 암호(x=shadow 사용) ③ UID ④ GID
⑤ GECOS(설명) ⑥ 홈 디렉터리 ⑦ 로그인 셸
```

**shadow 필드 9개**: 사용자명 : 암호해시 : 최종변경일 : 최소사용일 : **최대사용일** : 경고일 : 비활성일 : **만료일** : 예약

> **UID 규칙**: 0=root, 1~999(레드햇 7+)=시스템 계정, 1000~=일반 사용자. **UID 0 인 계정은 모두 root 권한**을 갖는다 — 보안 점검에서 UID 0 중복 확인이 단골 항목이다.
>
> **로그인 차단**: 셸을 `/sbin/nologin` 또는 `/bin/false` 로 지정. `usermod -L`(잠금)은 암호 앞에 `!` 를 붙이는 것이고, 셸 변경과는 다른 조치다.

## 2. 계정 관리 명령

```bash
useradd -m -d /home/kim -s /bin/bash -g users -G wheel -e 2026-12-31 kim
#        홈생성  홈경로      셸        주그룹  보조그룹   만료일
passwd kim
usermod -aG docker kim     # -a 없이 -G 만 쓰면 기존 보조그룹이 날아간다(중요)
usermod -L kim / -U kim    # 잠금 / 해제
userdel -r kim             # -r 은 홈·메일까지 삭제
chage -l kim               # 암호 만료 정보 조회
chage -M 90 -W 7 kim       # 최대 90일, 만료 7일 전 경고
groupadd/groupmod/groupdel
gpasswd -a kim devs        # 그룹에 사용자 추가
id / groups / who / w / last / lastlog
```

> **`usermod -G` 함정**: `-a`(append) 없이 쓰면 지정하지 않은 기존 보조그룹에서 **제거**된다. 실무 사고 1순위이자 시험 단골이다.

## 3. 퍼미션

```
-rwxr-xr--  1 user group
①②③④
① 파일 유형: - 일반, d 디렉터리, l 링크, b 블록, c 문자, s 소켓, p 파이프
② 소유자(u) ③ 그룹(g) ④ 기타(o)
```

| 권한 | 파일 | **디렉터리** |
|---|---|---|
| r (4) | 내용 읽기 | **목록 조회(ls)** |
| w (2) | 내용 수정 | **파일 생성·삭제** |
| x (1) | 실행 | **진입(cd)·내부 접근** |

> **디렉터리 권한 해석이 자주 틀린다.** 디렉터리에 `w` 가 있으면 **그 안의 파일을 소유하지 않아도 삭제할 수 있다**. 파일 삭제 권한은 파일이 아니라 **디렉터리**가 결정한다. `/tmp` 에 스티키 비트를 붙이는 이유가 바로 이것이다.
>
> `x` 없이 `r` 만 있으면 파일명은 볼 수 있지만 상세 정보(`ls -l`)나 내용 접근은 안 된다.

```bash
chmod 755 file / chmod u+x,go-w file / chmod -R
chown user:group file / chgrp group file
```

## 4. umask 계산 — 계산 문제 단골

$$\text{기본값}: \text{파일 } 666,\quad \text{디렉터리 } 777$$

$$\text{실제 권한} = \text{기본값} - \text{umask}\ (\text{정확히는 AND NOT})$$

| umask | 파일 | 디렉터리 |
|---|---|---|
| 022 | 644 | 755 |
| 002 | 664 | 775 |
| 077 | 600 | 700 |
| 027 | 640 | 750 |

> **파일에 실행 권한이 기본으로 붙지 않는 이유**는 기본값이 777 이 아니라 **666** 이기 때문이다. 이 질문이 자주 나온다.

## 5. 특수 권한 — 최빈출

| 비트 | 8진수 | 표시 | 의미 |
|---|---|---|---|
| **setuid** | 4000 | `rws` (소유자 x 자리) | 실행 시 **파일 소유자 권한**으로 동작 |
| **setgid** | 2000 | `rws` (그룹 x 자리) | 실행 시 그룹 권한 / **디렉터리면 생성 파일이 그 그룹 상속** |
| **스티키** | 1000 | `rwt` (기타 x 자리) | **디렉터리에서 소유자만 삭제 가능** |

```bash
chmod 4755 file    # setuid
chmod 2775 dir     # setgid (공유 디렉터리)
chmod 1777 /tmp    # 스티키
```

**대문자 S/T**: 해당 자리에 실행 권한(x)이 없으면 소문자 대신 **대문자**로 표시된다(`rwS`). 설정은 되었지만 실행 권한이 없어 무의미한 상태다.

**대표 예**

- `/usr/bin/passwd` → **setuid root**. 일반 사용자가 root 소유의 `/etc/shadow` 를 수정할 수 있는 이유
- `/tmp` → **스티키 비트(1777)**. 누구나 쓸 수 있지만 남의 파일은 못 지운다
- 팀 공유 디렉터리 → **setgid**. 누가 만들어도 그룹이 통일된다

> **보안 점검**: `find / -perm -4000 -type f` 로 setuid 파일 목록을 확인한다. 불필요한 setuid 는 권한 상승 공격의 통로가 된다.

## 6. ACL — 세밀한 권한

전통 퍼미션은 소유자/그룹/기타 세 부류뿐이라, "특정 사용자 한 명에게만 추가 권한"을 줄 수 없다.

```bash
setfacl -m u:kim:rw file       # 사용자 kim 에게 rw
setfacl -m g:devs:r file       # 그룹에게 r
setfacl -m d:u:kim:rwx dir     # 기본(default) ACL — 하위 생성물에 상속
setfacl -x u:kim file          # 제거
setfacl -b file                # 전체 제거
getfacl file
```

ACL 이 설정된 파일은 `ls -l` 에서 권한 끝에 **`+`** 가 표시된다.

**mask**: ACL 의 최대 허용 권한 상한. `chmod g+w` 등이 mask 를 바꿔 유효 권한이 달라질 수 있다.

## 7. sudo

```bash
visudo                         # /etc/sudoers 는 반드시 visudo 로 편집(문법 검사)
```

```
kim  ALL=(ALL)  ALL                        # 모든 명령
%wheel ALL=(ALL) NOPASSWD: ALL             # wheel 그룹, 암호 없이
dev  ALL=(root) /usr/bin/systemctl restart httpd
     ①    ②        ③
① 호스트 ② 실행 가능 사용자 ③ 허용 명령
```

`/etc/sudoers.d/` 에 파일을 두는 방식이 관리상 권장된다. sudo 사용 이력은 `/var/log/secure`(레드햇) 또는 `/var/log/auth.log`(데비안)에 남는다.

> **su vs sudo**: `su` 는 대상 계정의 암호가 필요하고 세션 자체가 바뀐다. `sudo` 는 **자기 암호**로 지정된 명령만 실행하며 로그가 남는다. root 암호를 공유하지 않아도 되므로 보안상 우수하다. `su -` 는 대상 계정의 환경까지 로드한다(`su` 와 다름).

## 정리

- `/etc/passwd`(7필드, 644) / `/etc/shadow`(암호·만료, **400 이하**).
- **UID 0 = root 권한** — 중복 계정 점검 필수.
- **`usermod -aG`** — `-a` 를 빠뜨리면 기존 보조그룹이 삭제된다.
- 디렉터리에서 **w = 파일 생성·삭제**, **x = 진입**. 파일 삭제 권한은 디렉터리가 결정.
- umask: 파일 **666**, 디렉터리 **777** 에서 뺀다.
- **setuid(4000)** = 소유자 권한 실행(passwd), **setgid(2000)** = 그룹 상속, **스티키(1000)** = 소유자만 삭제(/tmp).
- 세밀한 권한은 **ACL**(`ls -l` 에 `+` 표시), 권한 위임은 **sudo(visudo)**.
