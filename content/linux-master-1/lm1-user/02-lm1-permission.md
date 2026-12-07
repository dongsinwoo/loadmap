---
id: lm1-permission
title: "퍼미션 계산 훈련 — umask·특수권한·ACL"
level: core
minutes: 26
tags: ["퍼미션", "umask", "setuid", "ACL", "계산"]
prereq: [lm1-user]
summary: "숫자 하나 틀리면 오답 — 계산 규칙을 손에 익힌다"
---

## 1. 퍼미션 읽기

```
-rwxr-xr--  1 root wheel  4096 Jan  1 10:00 script.sh
│└┬┘└┬┘└┬┘
│ │  │  └── other : r--  (4)
│ │  └───── group : r-x  (5)
│ └──────── owner : rwx  (7)
└────────── 파일 종류
```

| 첫 문자 | 종류 |
|---|---|
| `-` | 일반 파일 |
| `d` | 디렉터리 |
| `l` | 심볼릭 링크 |
| `b` / `c` | 블록 / 문자 장치 |
| `p` | 명명 파이프(FIFO) |
| `s` | 소켓 |

$$r=4,\quad w=2,\quad x=1$$

| 숫자 | 기호 | 숫자 | 기호 |
|---|---|---|---|
| 7 | rwx | 3 | -wx |
| 6 | rw- | 2 | -w- |
| 5 | r-x | 1 | --x |
| 4 | r-- | 0 | --- |

**디렉터리에서의 의미가 다르다 — 서술 단골**

| 권한 | 파일 | 디렉터리 |
|---|---|---|
| `r` | 내용 읽기 | **목록 조회(ls)** |
| `w` | 내용 수정 | **파일 생성·삭제·이름 변경** |
| `x` | 실행 | **진입(cd)·내부 접근** |

> 디렉터리에 `r` 만 있고 `x` 가 없으면 이름은 보이지만 내용을 볼 수 없다. 반대로 `x` 만 있으면 목록은 못 보지만 이름을 정확히 알면 접근할 수 있다.
> **파일 삭제 권한은 파일이 아니라 그 파일이 든 디렉터리의 `w` 가 결정한다.** 최빈출 개념이다.

## 2. chmod

```bash
chmod 755 file            # 숫자(절대) 모드
chmod u+x,go-w file       # 기호(상대) 모드
chmod -R 644 dir          # 재귀
chmod a=r file            # 전체를 r-- 로 지정
chmod --reference=A B     # A 와 같은 권한으로
```

기호: 대상 `u`(소유자) `g`(그룹) `o`(기타) `a`(전체), 연산 `+` `-` `=`

```bash
chown user:group file     # 소유자·그룹 변경 (root 만 가능)
chown :group file         # 그룹만
chgrp group file
chown -R user dir
```

## 3. umask 계산 — 계산 문제 필수

$$\text{파일 기본값}=666,\qquad \text{디렉터리 기본값}=777$$
$$\text{최종 권한}=\text{기본값}-\text{umask}\ (\text{비트 마스킹})$$

| umask | 파일 | 디렉터리 |
|---|---|---|
| 022 | 666-022 = **644** | 777-022 = **755** |
| 002 | **664** | **775** |
| 077 | **600** | **700** |
| 027 | **640** | **750** |
| 0000 | **666** | **777** |

> **파일에 실행 권한(x)이 기본으로 붙지 않는 이유**: 새로 만든 파일을 실수로 실행하는 것을 막기 위해 기본값이 777 이 아니라 **666** 이다. 그래서 umask 가 022 여도 파일은 755 가 아니라 **644** 다. 이 함정이 매 회차 출제된다.

**주의**: 단순 뺄셈이 아니라 비트 AND-NOT 이다. umask 가 `023` 이면 파일은 `666 & ~023` = `644` (6-0=6, 6-2=4, 6-3=3 → 하지만 실행 비트는 원래 없으므로 `rw-r--r--` 가 아니라 `rw-r--r--`… 정확히는 664 에서 w 만 빠져 **644**). 헷갈리면 **각 자리를 이진수 3비트로 펼쳐** 계산한다.

```
umask 023, 파일: 110 110 110  (666)
        마스크:  000 010 011  (023)
        결과:    110 100 100  → 644
```

```bash
umask            # 조회
umask 022        # 임시 설정
# 영구 설정: /etc/profile, ~/.bashrc
```

일반적으로 root 는 **022**, 일반 사용자는 UPG 정책에서 **002** 를 쓴다.

## 4. 특수 권한 — setuid·setgid·sticky

| 권한 | 숫자 | 표기 | 의미 |
|---|---|---|---|
| **setuid** | 4000 | 소유자 x 자리에 **s** | 실행 시 **파일 소유자 권한**으로 동작 |
| **setgid** | 2000 | 그룹 x 자리에 **s** | 실행 시 그룹 권한으로 동작 / **디렉터리면 생성되는 파일이 그 디렉터리의 그룹을 상속** |
| **sticky bit** | 1000 | other x 자리에 **t** | 디렉터리에서 **자기 파일만 삭제 가능** |

```bash
chmod 4755 /usr/bin/passwd     # -rwsr-xr-x
chmod 2775 /home/team          # drwxrwsr-x  (그룹 협업 디렉터리)
chmod 1777 /tmp                # drwxrwxrwt  (공용 임시 디렉터리)
chmod u+s / g+s / +t 파일
find / -perm -4000 -type f     # setuid 파일 점검
```

> **대표 예**: `/usr/bin/passwd` 는 일반 사용자가 실행해도 `/etc/shadow`(root 소유, 600)를 갱신해야 하므로 **setuid** 가 걸려 있다. `/tmp` 는 모두가 쓰지만 남의 파일을 지우면 안 되므로 **sticky bit** 가 걸려 있다. 이 두 예시를 답안에 그대로 쓴다.
>
> 실행 권한(x)이 없는데 특수 비트가 붙으면 **대문자 S/T** 로 표시된다(`rwSr--r--`) — 설정 오류를 나타내는 신호다.

## 5. ACL — 세밀한 권한

```bash
getfacl file
setfacl -m u:kim:rw file          # 사용자 kim 에게 rw
setfacl -m g:dev:rx dir           # 그룹에 rx
setfacl -m d:u:kim:rwx dir        # 기본(default) ACL — 이후 생성 파일에 상속
setfacl -x u:kim file             # 특정 항목 삭제
setfacl -b file                   # 전체 ACL 삭제
setfacl -R -m u:kim:rx dir        # 재귀
```

- ACL 이 설정된 파일은 `ls -l` 에서 권한 끝에 **`+`** 가 붙는다(`-rw-rw-r--+`).
- **mask** 는 ACL 로 부여할 수 있는 권한의 상한이다. `chmod g+w` 등이 mask 를 바꿔 실효 권한이 달라질 수 있다.
- 파일시스템이 `acl` 옵션으로 마운트되어 있어야 한다(ext4·xfs 는 기본 지원).

## 6. 파일 속성 (chattr)

```bash
chattr +i file      # immutable — root 도 수정·삭제·이름 변경 불가
chattr +a file      # append only — 추가만 가능(로그 보호)
chattr -i file
lsattr file
```

> `chattr +i` 가 걸린 파일은 root 도 삭제할 수 없다. "root 인데 삭제가 안 된다"는 상황의 정답이다.

## 7. 링크

| | 하드 링크 | 심볼릭(소프트) 링크 |
|---|---|---|
| 생성 | `ln 원본 링크` | **`ln -s 원본 링크`** |
| 실체 | **같은 inode** | 경로를 담은 별도 파일(다른 inode) |
| 파일시스템 경계 | **넘을 수 없음** | 넘을 수 있음 |
| 디렉터리 | **불가** | 가능 |
| 원본 삭제 시 | 데이터 유지(링크 수만 감소) | **깨진 링크** |
| 표기 | 일반 파일과 동일 | `l` + `->` |

```bash
ls -i file          # inode 번호 확인
ls -l               # 두 번째 열이 하드 링크 수
```

## 8. 계정 관련 파일 되짚기

| 파일 | 필드 |
|---|---|
| `/etc/passwd` | `계정:x:UID:GID:설명:홈:셸` (7필드) |
| `/etc/shadow` | `계정:암호화된 비밀번호:최종변경일:최소:최대:경고:비활성:만료:예약` (9필드) |
| `/etc/group` | `그룹명:x:GID:멤버목록` |
| `/etc/gshadow` | 그룹 비밀번호·관리자 |
| `/etc/login.defs` | UID/GID 범위, 패스워드 정책 기본값 |
| `/etc/skel/` | 계정 생성 시 홈으로 복사되는 템플릿 |
| `/etc/default/useradd` | useradd 기본값 |

- 로그인 차단: 셸을 **`/sbin/nologin`** 또는 `/bin/false` 로 지정
- 계정 잠금: `usermod -L`(shadow 앞에 `!`), 해제 `usermod -U`, `passwd -l/-u`
- 만료 정책: `chage -M 90 -m 1 -W 7 user`, 조회 `chage -l user`

## 정리

- `r=4 w=2 x=1`, 디렉터리에서 **`x` 는 진입, `w` 는 생성·삭제**. **삭제 권한은 상위 디렉터리의 `w`**.
- **umask: 파일은 666, 디렉터리는 777 기준** → 022 면 644 / 755.
- **setuid(4000, `passwd`) · setgid(2000, 그룹 상속) · sticky(1000, `/tmp`)**.
- ACL 은 `setfacl -m u:이름:권한`, `ls -l` 에 **`+`** 표시, 기본 ACL 은 `d:`.
- **`chattr +i`** 는 root 도 못 지운다.
- 하드 링크는 **같은 inode·파일시스템 내부·디렉터리 불가**, 심볼릭은 반대.
