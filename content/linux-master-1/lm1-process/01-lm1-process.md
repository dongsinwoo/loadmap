---
id: lm1-process
title: "프로세스와 자원 관리"
level: core
minutes: 26
tags: ["프로세스", "시그널", "nice", "cron", "로그"]
prereq: [lm1-shell]
summary: "시그널 번호와 cron 필드는 그대로 암기 대상이다"
---

## 1. 프로세스 기본

**생성**: `fork()`(자신 복제) → `exec()`(새 프로그램으로 대체). 부모는 `wait()` 로 자식 종료를 수거한다.

| 상태 | 표시 | 의미 |
|---|---|---|
| 실행/준비 | R | running/runnable |
| 대기 | S | 인터럽트 가능 sleep |
| 무중단 대기 | **D** | I/O 대기, **kill 안 됨** |
| 중지 | T | stopped (Ctrl+Z) |
| **좀비** | **Z** | 종료됐으나 부모가 회수 안 함 |

> **좀비 vs 고아**
> - **좀비(Z)**: 자식이 끝났는데 부모가 `wait()` 를 안 함 → PCB 만 남아 프로세스 테이블을 점유. **좀비 자체는 kill 할 수 없고 부모를 처리해야 한다.**
> - **고아**: 부모가 먼저 죽음 → **init/systemd(PID 1)가 입양**해 정상 회수된다. 고아는 문제가 아니다.
>
> 이 구분이 매 회차 나온다.

**주요 명령**

```bash
ps aux / ps -ef / ps -ef --forest
top / htop          # 실시간
pstree
pgrep -u user name / pkill
jobs / fg %1 / bg %1
nohup cmd &         # 로그아웃 후에도 유지
```

`ps aux` 의 STAT 열: `R S D T Z` + 부가 문자(`s`=세션 리더, `l`=멀티스레드, `+`=포그라운드, `<`=높은 우선순위, `N`=낮은 우선순위)

## 2. 시그널 — 번호 암기 필수

| 번호 | 이름 | 의미 | 무시 가능 |
|---|---|---|---|
| 1 | **SIGHUP** | 터미널 종료 / **설정 재읽기** | O |
| 2 | **SIGINT** | Ctrl+C | O |
| 3 | SIGQUIT | Ctrl+\ (코어 덤프) | O |
| 9 | **SIGKILL** | **강제 종료** | **X** |
| 15 | **SIGTERM** | 정상 종료 요청(**기본값**) | O |
| 18 | SIGCONT | 재개 | |
| 19 | SIGSTOP | 중지 | **X** |
| 20 | SIGTSTP | Ctrl+Z | O |

```bash
kill -15 PID    # = kill PID (기본)
kill -9 PID     # 최후의 수단
killall httpd
pkill -u kim
kill -l          # 시그널 목록
```

> **왜 -9 를 먼저 쓰면 안 되나**: SIGKILL 은 프로세스가 가로챌 수 없어 **정리 작업 없이 즉사**한다. 임시 파일·락 파일이 남고, DB 라면 데이터가 손상될 수 있다. 반드시 **SIGTERM(15) → 대기 → SIGKILL(9)** 순서로 시도해야 한다.
>
> **SIGHUP(1)** 은 데몬에게 **설정 파일 재읽기**를 시키는 관례로 쓰인다(`kill -HUP $(pidof nginx)`).
>
> **D 상태는 kill 이 안 통한다** — 커널 I/O 대기 중이라 시그널을 받을 수 없다. NFS 장애나 디스크 고장 시 나타나며 원인을 해결해야 한다.

## 3. 우선순위 — nice/renice

$$\text{NI 범위}: -20\ (\text{최고 우선순위}) \sim +19\ (\text{최저})$$

```bash
nice -n 10 cmd          # 낮은 우선순위로 시작
renice -n -5 -p 1234    # 실행 중 변경
```

> **일반 사용자는 nice 값을 올릴(우선순위 낮출) 수만 있고, 낮출(높일) 수는 없다.** root 만 음수 값을 줄 수 있다. 시험 단골 함정이다.

PR(우선순위)은 커널이 계산하는 실제 값이고 NI 는 사용자가 주는 조정치다.

## 4. cron 과 at

**crontab 5필드**

```
분(0-59) 시(0-23) 일(1-31) 월(1-12) 요일(0-7, 0·7=일요일)
```

| 표기 | 의미 |
|---|---|
| `*` | 모든 값 |
| `*/5` | 5 단위마다 |
| `1,15` | 1일과 15일 |
| `1-5` | 범위 |

```
0 3 * * *        매일 03:00
*/10 * * * *     10분마다
0 2 * * 0        매주 일요일 02:00
0 0 1 * *        매월 1일 자정
30 9 * * 1-5     평일 09:30
```

```bash
crontab -e / -l / -r      # -r 은 전체 삭제(주의!)
crontab -u kim -l         # 다른 사용자
```

**관련 파일**

| 경로 | 용도 |
|---|---|
| `/var/spool/cron/사용자명` | 사용자 crontab |
| `/etc/crontab` | 시스템(**사용자 필드 추가**) |
| `/etc/cron.d/` | 패키지용 |
| `/etc/cron.{hourly,daily,weekly,monthly}/` | 스크립트 배치 |
| `/etc/cron.allow` / `cron.deny` | 사용 권한 |

> **`/etc/crontab` 은 6필드**다(시간 5개 + **실행 사용자** + 명령). 사용자 crontab 과 형식이 다르다는 점이 자주 출제된다.
>
> **cron 이 안 도는 흔한 이유**: cron 환경은 PATH 가 매우 제한적이다. 반드시 **절대 경로**를 쓰고, 출력이 메일로 가지 않게 `>> /var/log/x.log 2>&1` 를 붙인다. `%` 는 개행으로 해석되므로 `\%` 로 이스케이프해야 한다(date 포맷에서 자주 걸린다).

**at**: 1회성 예약. `at 15:00 tomorrow`, `atq`, `atrm`
**anacron**: 시스템이 꺼져 있어 놓친 작업을 부팅 후 실행(노트북·데스크톱용)

## 5. 로그

| 로그 | 내용 |
|---|---|
| `/var/log/messages` (`syslog`) | 일반 시스템 |
| `/var/log/secure` (`auth.log`) | **인증·sudo** |
| `/var/log/boot.log` | 부팅 |
| `/var/log/cron` | cron 실행 |
| `/var/log/maillog` | 메일 |
| `/var/log/dmesg` | 커널 링 버퍼 |
| `/var/log/wtmp` | 로그인 이력 → **`last`** |
| `/var/log/btmp` | 로그인 실패 → **`lastb`** |
| `/var/run/utmp` | 현재 접속 → **`who`, `w`** |

> wtmp·btmp·utmp 는 **바이너리 파일**이라 `cat` 으로 볼 수 없다. 전용 명령(`last`, `lastb`, `who`)을 써야 한다 — 자주 출제된다.

**rsyslog**: `/etc/rsyslog.conf`

```
설비(facility).우선순위(priority)    대상
authpriv.*                          /var/log/secure
*.info;mail.none                    /var/log/messages
*.emerg                             :omusrmsg:*
```

우선순위: `emerg(0) > alert > crit > err > warning > notice > info > debug(7)`

**logrotate**: `/etc/logrotate.conf`, `/etc/logrotate.d/` — 로그 자동 순환·압축·삭제. 이것이 없으면 디스크가 가득 찬다.

## 6. 성능 모니터링

| 명령 | 확인 대상 |
|---|---|
| `top`, `htop` | 종합 실시간 |
| `vmstat 1` | CPU·메모리·I/O 종합 |
| `iostat -x 1` | 디스크 I/O (**%util, await**) |
| `sar` | 과거 이력(sysstat) |
| `free -h` | 메모리 |
| `uptime` | **로드 평균**(1/5/15분) |
| `lsof` | 열린 파일 |
| `netstat -tulpn` / `ss -tulpn` | 네트워크 소켓 |

> **로드 평균 해석**: 실행 중 + 실행 대기 + **D 상태(I/O 대기)** 프로세스의 평균 수다. CPU 코어 수와 비교해야 의미가 있다 — 4코어에서 4.0 이면 포화. **리눅스는 I/O 대기도 포함**하므로 CPU 가 한가해도 로드가 높을 수 있다(디스크 병목).
>
> **free 의 buff/cache 는 쓸 수 있는 메모리**다. `available` 열을 봐야 한다. "메모리가 부족하다"는 오판이 여기서 자주 나온다.

## 정리

- **좀비(Z)**=부모가 회수 안 함 / **고아**=init 이 입양(문제 없음). 좀비는 부모를 처리해야 한다.
- 시그널: **1 HUP(설정 재읽기), 2 INT, 9 KILL(무시 불가), 15 TERM(기본)**.
- **15 → 대기 → 9** 순서로. **D 상태는 kill 이 통하지 않는다.**
- nice: $-20\sim+19$, **일반 사용자는 값을 올릴 수만** 있다.
- cron 5필드(분 시 일 월 요일), **`/etc/crontab` 은 사용자 필드 포함 6필드**.
- cron 은 **절대 경로**를 쓰고 출력을 리다이렉션한다.
- wtmp/btmp/utmp 는 **바이너리** → `last`/`lastb`/`who`.
- 로드 평균은 **I/O 대기 포함**, free 는 **available** 을 봐야 한다.
