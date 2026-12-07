---
id: lm1-monitor
title: "성능 모니터링·로그·작업 스케줄링"
level: core
minutes: 28
tags: ["top", "vmstat", "rsyslog", "logrotate", "cron"]
prereq: [lm1-process]
summary: "명령의 '어느 열을 봐야 하는가'까지 묻는다"
---

## 1. 프로세스 조회

```bash
ps -ef              # System V 스타일 (UID PID PPID C STIME TTY TIME CMD)
ps aux              # BSD 스타일 (USER PID %CPU %MEM VSZ RSS TTY STAT START TIME COMMAND)
ps -ef --forest     # 부모-자식 트리
pstree -p           # 트리 + PID
pgrep -u root sshd  # 조건으로 PID 찾기
pidof httpd
```

**`ps aux` 의 STAT 열 — 상태 문자**

| 문자 | 의미 |
|---|---|
| **R** | 실행 중 또는 실행 대기 |
| **S** | 인터럽트 가능한 슬립(대부분의 대기) |
| **D** | **인터럽트 불가능한 슬립(주로 I/O 대기)** — `kill` 도 안 듣는다 |
| **T** | 정지(Ctrl+Z) |
| **Z** | **좀비**(종료했지만 부모가 수거하지 않음) |
| 부가 | `s` 세션 리더, `+` 포그라운드, `<` 높은 우선순위, `N` 낮은 우선순위, `l` 멀티스레드 |

> **좀비 프로세스**는 이미 죽었으므로 `kill` 로 없앨 수 없다. **부모 프로세스를 종료하면 init(systemd)이 입양해 수거**한다. 이 서술이 정답이다.

## 2. 시그널과 종료

```bash
kill -l                 # 시그널 목록
kill -9 1234            # SIGKILL
killall -9 httpd        # 이름으로
pkill -u kim            # 조건으로
```

| 번호 | 이름 | 의미 |
|---|---|---|
| 1 | **SIGHUP** | 터미널 종료·**설정 재읽기**(데몬 관례) |
| 2 | **SIGINT** | Ctrl+C |
| 9 | **SIGKILL** | **강제 종료(무시·차단 불가)** |
| 15 | **SIGTERM** | 기본값, 정상 종료 요청 |
| 18/19 | SIGCONT / SIGSTOP | 재개 / 정지 |
| 20 | SIGTSTP | Ctrl+Z |

> **`kill -15` 를 먼저, 안 되면 `-9`**. SIGTERM 은 프로그램이 정리 작업을 하고 끝낼 기회를 주지만 SIGKILL 은 즉시 죽여 데이터 손상 위험이 있다.

## 3. 우선순위 — nice / renice

$$\text{NI 범위: } -20 \text{(가장 높은 우선순위)} \sim +19 \text{(가장 낮음)},\quad \text{기본값 } 0$$

```bash
nice -n 10 command          # 새 프로세스를 낮은 우선순위로 실행
renice -n -5 -p 1234        # 실행 중 프로세스 조정
renice -n 5 -u kim          # 사용자 단위
```

> **음수 값(우선순위 상향)은 root 만 설정할 수 있다.** 일반 사용자는 nice 값을 올릴(우선순위를 낮출) 수만 있다.

## 4. 포그라운드·백그라운드

```bash
command &        # 백그라운드 실행
Ctrl+Z           # 현재 작업 일시 정지
jobs -l          # 작업 목록
bg %1            # 백그라운드에서 재개
fg %1            # 포그라운드로
nohup cmd &      # 로그아웃해도 계속 (출력은 nohup.out)
disown -h %1     # 셸에서 분리
screen / tmux    # 세션 유지
```

## 5. 자원 모니터링 — 어떤 명령으로 무엇을 보는가

| 명령 | 보는 것 |
|---|---|
| `top` / `htop` | 실시간 CPU·메모리·프로세스 (`P` CPU정렬, `M` 메모리정렬, `k` 종료, `1` CPU별) |
| `uptime` | 부팅 후 경과 시간과 **load average(1·5·15분)** |
| `vmstat 1` | CPU·메모리·스왑·I/O 종합 (`si`/`so` 가 크면 **스왑 발생**) |
| `iostat -x 1` | 디스크 I/O (**%util 100% 이면 병목**) |
| `mpstat -P ALL` | CPU 코어별 사용률 |
| `sar` | 과거 이력 통계(sysstat 패키지) |
| `free -h` | 메모리 (**available** 을 봐야 한다) |
| `df -h` / `du -sh` | 디스크 사용량 / 디렉터리 용량 |
| `lsof` | 열린 파일·소켓 (`lsof -i :80`, `lsof -u kim`) |
| `ss -tulpn` | 리스닝 포트와 프로세스 |
| `netstat -i` | 인터페이스 통계 |
| `dmesg` | 커널 링 버퍼 |

**load average 해석**: 코어 수로 나눈 값이 1을 넘으면 대기가 발생하는 중이다. 4코어에서 load 4.0 이면 포화 상태.

**`free` 읽기**: 리눅스는 남는 메모리를 **버퍼·캐시**로 쓰므로 `free` 열이 작은 것은 정상이다. 실제 여유는 **`available`** 열로 판단한다 — 서술형 단골이다.

**증상 → 원인 진단 표**

| 증상 | 확인 명령 | 흔한 원인 |
|---|---|---|
| 시스템 느림 | `top`, `uptime` | CPU 과부하, load 상승 |
| 메모리 부족 | `free -h`, `vmstat`(si/so) | 스왑 과다, 메모리 누수 |
| 디스크 가득 | `df -h`, `du -sh /*` | 로그 폭증, 코어 덤프 |
| inode 고갈 | **`df -i`** | 작은 파일 과다 — 용량은 남는데 생성 실패 |
| 디스크 느림 | `iostat -x` | %util·await 상승 |
| 삭제했는데 용량 안 줄어듦 | `lsof \| grep deleted` | 프로세스가 파일을 붙잡고 있음 → 서비스 재시작 |

## 6. 로그 관리

| 파일 | 내용 |
|---|---|
| `/var/log/messages` (RHEL) / `syslog` (Debian) | 일반 시스템 로그 |
| **`/var/log/secure`** (RHEL) / `auth.log` (Debian) | **인증·접속 기록** |
| `/var/log/boot.log` | 부팅 메시지 |
| `/var/log/cron` | cron 실행 기록 |
| `/var/log/dmesg` | 커널 부팅 메시지 |
| `/var/log/maillog` | 메일 |
| `/var/log/wtmp` | 로그인 이력 → **`last`** |
| `/var/log/btmp` | 로그인 실패 → **`lastb`** |
| `/var/log/lastlog` | 마지막 로그인 → `lastlog` |
| `/var/run/utmp` | 현재 로그인 → `who`, `w` |

**rsyslog 설정** (`/etc/rsyslog.conf`)

```
facility.priority        action
authpriv.*               /var/log/secure
*.info;mail.none         /var/log/messages
*.emerg                  :omusrmsg:*
cron.*                   /var/log/cron
*.*                      @@192.168.1.100:514     # 원격 전송(@@=TCP, @=UDP)
```

- **facility**: auth, authpriv, cron, daemon, kern, mail, user, local0~7
- **priority(낮을수록 심각)**: `emerg(0) alert(1) crit(2) err(3) warning(4) notice(5) info(6) debug(7)`
- 지정한 우선순위는 **그 이상(더 심각한 것 포함)** 을 의미한다. `.=info` 는 해당 레벨만, `.!info` 는 제외.

**logrotate** (`/etc/logrotate.conf`, `/etc/logrotate.d/*`)

```
/var/log/myapp/*.log {
    daily              # 주기: daily weekly monthly
    rotate 7           # 보관 세대 수
    compress           # gzip 압축
    delaycompress      # 한 세대 뒤에 압축
    missingok          # 파일이 없어도 오류 아님
    notifempty         # 비어 있으면 건너뜀
    create 0640 root adm
    sharedscripts
    postrotate
        systemctl reload rsyslog
    endscript
}
```

## 7. cron 과 at

**crontab 필드 5개**

```
분(0-59) 시(0-23) 일(1-31) 월(1-12) 요일(0-7, 0·7=일요일)  명령
```

| 표기 | 의미 |
|---|---|
| `*` | 매번 |
| `*/5` | 5마다 |
| `1,15` | 1과 15 |
| `1-5` | 1부터 5까지 |
| `@reboot`, `@daily`, `@hourly` | 특수 표기 |

```
30 3 * * *      /backup.sh            # 매일 03:30
0 */2 * * *     /check.sh             # 2시간마다 정각
0 9 * * 1-5     /report.sh            # 평일 09:00
*/10 * * * *    /monitor.sh           # 10분마다
0 0 1 * *       /monthly.sh           # 매월 1일 자정
```

```bash
crontab -e / -l / -r / -u kim -l     # 편집·조회·삭제(주의)
```

| 경로 | 용도 |
|---|---|
| `/var/spool/cron/<사용자>` | 사용자별 crontab 저장 위치 |
| `/etc/crontab` | 시스템 crontab — **사용자 필드가 하나 더 있다(6번째)** |
| `/etc/cron.d/` | 패키지가 추가하는 작업 |
| `/etc/cron.{hourly,daily,weekly,monthly}/` | 스크립트를 넣기만 하면 실행 |
| **`/etc/cron.allow` / `cron.deny`** | 사용 허가·거부 목록 (allow 가 있으면 allow 우선) |

**at — 1회성 예약**

```bash
at 22:00 tomorrow      # 대화형 입력 후 Ctrl+D
at now + 30 minutes -f script.sh
atq        # 대기 목록
atrm 3     # 취소
# /etc/at.allow, /etc/at.deny
```

> **cron 이 안 도는 흔한 원인**: 스크립트에 실행 권한이 없다, **PATH 가 달라 명령을 못 찾는다**(절대 경로로 쓸 것), 환경 변수가 없다, `%` 문자를 이스케이프하지 않았다. 서술형으로 자주 나온다.

## 정리

- `ps aux` STAT: **R·S·D(I/O 대기)·T·Z(좀비)**. 좀비는 **부모를 종료**해 정리.
- 시그널 **1 HUP(재읽기)·2 INT·9 KILL·15 TERM**, 15 먼저 9 나중.
- nice **-20~19**, 음수는 root 만.
- `free` 는 **available** 을 본다, 용량은 남는데 생성 실패면 **`df -i`**(inode).
- 인증 로그는 **`/var/log/secure`**, 로그인 이력 `last`(wtmp) / 실패 `lastb`(btmp).
- rsyslog **facility.priority → action**, 원격은 `@@`(TCP)/`@`(UDP).
- crontab **분 시 일 월 요일**, `/etc/crontab` 은 **사용자 필드 추가**, 허가는 `cron.allow/deny`.
