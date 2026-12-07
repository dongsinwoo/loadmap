---
id: lm2-useradmin
title: "작업형: 사용자·권한 시나리오"
level: advanced
minutes: 26
tags: ["계정관리", "권한", "ACL", "작업식"]
prereq: [lm2-command]
summary: "일괄 생성, 공유 디렉터리, ACL — 실기 단골 3종"
---

## 시나리오 1 — 계정 일괄 생성

**요구**: users.txt 파일의 `아이디:비밀번호` 목록으로 계정을 만들고, 첫 로그인 시 비밀번호를 변경하게 하시오.

```bash
#!/bin/bash
while IFS=: read -r user pass; do
    useradd -m -s /bin/bash "$user"           # -m: 홈 생성
    echo "$pass" | passwd --stdin "$user"     # 레드햇
    # 데비안: echo "$user:$pass" | chpasswd
    chage -d 0 "$user"                        # 첫 로그인 시 변경 강제
done < users.txt
```

| 옵션 | 의미 |
|---|---|
| `-m` | 홈 디렉터리 생성(`/etc/skel` 복사) |
| `-d /path` | 홈 경로 지정 |
| `-s /bin/bash` | 로그인 셸 |
| `-g group` | **주 그룹** |
| `-G g1,g2` | 보조 그룹 |
| `-e 2026-12-31` | 계정 만료일 |
| `-u 1500` | UID 지정 |

**확인**: `id user`, `getent passwd user`, `ls -ld /home/user`

## 시나리오 2 — 계정 정책 적용

**요구**: 모든 신규 계정의 암호를 90일마다 변경하고, 만료 7일 전 경고하시오.

```bash
# 전역 기본값
vi /etc/login.defs
  PASS_MAX_DAYS 90
  PASS_MIN_DAYS 1
  PASS_WARN_AGE 7

# 기존 사용자 개별 적용
chage -M 90 -m 1 -W 7 kim
chage -l kim                   # 확인
```

| 옵션 | 의미 |
|---|---|
| `-M` | 최대 사용일 |
| `-m` | 최소 사용일 |
| `-W` | 만료 전 경고일 |
| `-E` | 계정 만료일 |
| `-I` | 만료 후 비활성 일수 |
| `-d 0` | 다음 로그인 시 변경 강제 |

**암호 복잡도**: `/etc/security/pwquality.conf` (`minlen`, `dcredit`, `ucredit`, `ocredit`) 또는 PAM 의 `pam_pwquality`.

## 시나리오 3 — 계정 잠금·차단

| 목적 | 명령 |
|---|---|
| 암호 잠금(로그인 차단) | `usermod -L kim` 또는 `passwd -l kim` |
| 해제 | `usermod -U kim` / `passwd -u kim` |
| **셸 차단**(서비스 계정) | `usermod -s /sbin/nologin kim` |
| 계정 만료 | `usermod -e 2026-01-01 kim` |
| 삭제(홈 포함) | `userdel -r kim` |

> **잠금과 셸 차단은 다르다.** `-L` 은 암호 앞에 `!` 를 붙여 암호 인증을 막지만 **SSH 키 인증은 여전히 통과**한다. 완전히 막으려면 셸을 `/sbin/nologin` 으로 바꾸거나 계정을 만료시켜야 한다 — 실기 서술형에 자주 나온다.

## 시나리오 4 — 팀 공유 디렉터리 (최빈출)

**요구**: `/project` 를 devs 그룹이 공유하되, 누가 파일을 만들어도 그룹이 devs 로 유지되고, 자기 파일만 삭제할 수 있게 하시오.

```bash
# ① 그룹 생성 및 사용자 추가
groupadd devs
usermod -aG devs kim
usermod -aG devs lee

# ② 디렉터리 생성 및 소유권
mkdir /project
chown root:devs /project

# ③ 권한: setgid(2) + 스티키(1) + rwx rwx ---
chmod 3770 /project
#      ↑ 2(setgid) + 1(sticky) = 3

# ④ 확인
ls -ld /project
#  drwxrws--T  root devs
```

| 비트 | 효과 |
|---|---|
| **setgid(2)** | 생성 파일의 그룹이 devs 로 **자동 상속** |
| **스티키(1)** | **자기 파일만 삭제** 가능 |
| 770 | 그룹 외 접근 차단 |

> `chmod 2770` 만 하면 다른 팀원이 남의 파일을 지울 수 있다. **"자기 것만 삭제"** 조건이 있으면 스티키까지 붙여 **3770** 이다.

## 시나리오 5 — ACL 로 개별 권한 부여

**요구**: `/project` 에 devs 그룹이 아닌 외부 사용자 park 에게 **읽기만** 허용하시오.

```bash
# ① 파일시스템에 acl 옵션 (대부분 기본 활성)
mount -o remount,acl /home

# ② ACL 설정
setfacl -m u:park:rx /project
setfacl -m d:u:park:rx /project      # d: = 기본(default) → 하위 생성물 상속

# ③ 확인
getfacl /project
ls -ld /project                       # 권한 끝에 + 표시
```

| 명령 | 용도 |
|---|---|
| `setfacl -m u:user:rw file` | 사용자 추가 |
| `setfacl -m g:grp:r file` | 그룹 추가 |
| `setfacl -m d:u:user:rwx dir` | **기본 ACL(상속)** |
| `setfacl -x u:user file` | 특정 항목 제거 |
| `setfacl -b file` | 전체 제거 |
| `setfacl -R -m ...` | 재귀 적용 |

> **mask 주의**: ACL 의 유효 권한 상한이다. `chmod g+w` 를 하면 mask 가 바뀌어 ACL 항목의 실제 권한이 달라질 수 있다. `getfacl` 출력의 `#effective:` 표시를 확인한다.

## 시나리오 6 — sudo 권한 위임

**요구**: 운영팀(ops)이 암호 없이 httpd 서비스만 재시작할 수 있게 하시오.

```bash
visudo -f /etc/sudoers.d/ops
```

```
%ops  ALL=(root)  NOPASSWD: /usr/bin/systemctl restart httpd, \
                            /usr/bin/systemctl status httpd
```

- `%` 는 그룹을 뜻한다
- 명령은 **절대 경로**로 지정한다
- `/etc/sudoers.d/` 에 파일을 두면 관리가 쉽다
- 반드시 **`visudo`** 로 편집(문법 오류 시 sudo 전체가 마비된다)

**확인**: `sudo -l -U user`

## 시나리오 7 — 접속 이력 감사

```bash
last                       # 로그인 성공 이력 (wtmp)
lastb | head -20           # 로그인 실패 (btmp)
lastlog                    # 계정별 마지막 로그인
who / w                    # 현재 접속자
grep "Failed password" /var/log/secure | awk '{print $11}' | sort | uniq -c | sort -rn
```

> wtmp·btmp 는 **바이너리**라 `cat` 으로 볼 수 없다. 전용 명령을 써야 한다.

## 감점 포인트 정리

| 실수 | 정답 |
|---|---|
| `usermod -G` | **`-aG`** |
| 공유 디렉터리 `chmod 2770` | 삭제 제한 필요하면 **3770** |
| ACL 상속 누락 | **`d:`** 접두사 |
| sudoers 직접 편집 | **`visudo`** |
| 홈 미생성 | `useradd **-m**` |
| 암호 설정 누락 | `passwd --stdin` / `chpasswd` |

## 정리

- 일괄 생성은 **`while IFS=: read`** + `useradd -m` + `passwd --stdin`(또는 `chpasswd`).
- 정책은 `/etc/login.defs`(전역) + **`chage -M -W`**(개별).
- **잠금(`-L`)은 키 인증을 막지 못한다** — 셸을 `/sbin/nologin` 으로.
- 공유 디렉터리: **`chmod 3770`**(setgid+스티키) + `chown :group`.
- 개별 권한은 **ACL**, 상속은 **`d:`**, 확인은 `getfacl` 과 `+` 표시.
- sudo 위임은 **`visudo` + 절대 경로 + `/etc/sudoers.d/`**.
