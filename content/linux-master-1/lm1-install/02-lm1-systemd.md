---
id: lm1-systemd
title: "systemd 심화 — 유닛·타깃·journalctl"
level: core
minutes: 28
tags: ["systemd", "unit", "target", "journalctl", "부팅"]
prereq: [lm1-install]
summary: "1급 1차에서 부팅·서비스 관리 문항은 대부분 systemd 에서 나온다"
---

## 1. systemd 가 SysV init 을 대체한 이유

| 항목 | SysV init | systemd |
|---|---|---|
| 시작 방식 | 스크립트 **순차 실행** | **의존성 기반 병렬 실행** |
| 서비스 정의 | `/etc/rc.d/init.d/` 셸 스크립트 | `.service` **유닛 파일**(선언형) |
| 상태 관리 | PID 파일 추측 | **cgroup 으로 프로세스 추적** |
| 로그 | 텍스트 파일 | **바이너리 저널(journald)** |
| 온디맨드 | 없음 | 소켓·D-Bus·경로 활성화 |
| PID 1 | init | systemd |

> **핵심 서술**: systemd 는 유닛 간 의존성을 선언해 두고 **병렬로 부팅**하므로 부팅 시간이 짧고, 서비스의 모든 자식 프로세스를 **cgroup 으로 묶어 추적**하므로 정지·재시작이 확실하다.

## 2. 유닛(Unit) 종류 — 확장자를 묻는다

| 확장자 | 역할 |
|---|---|
| **`.service`** | 데몬·서비스 |
| **`.target`** | 유닛 묶음 (런레벨 대체) |
| `.socket` | 소켓 활성화 (요청이 오면 서비스 기동) |
| `.mount` / `.automount` | 마운트 지점 (`/etc/fstab` 에서 자동 생성) |
| `.timer` | cron 대체 스케줄 |
| `.device` | 커널이 인식한 장치 |
| `.path` | 파일·디렉터리 변화 감시 |
| `.swap` | 스왑 영역 |
| `.slice` | cgroup 자원 그룹 |
| `.scope` | 외부에서 생성된 프로세스 그룹 |

**유닛 파일 위치와 우선순위 (아래가 우선)**

```
/usr/lib/systemd/system/   ← 패키지가 설치한 원본 (건드리지 않는다)
/run/systemd/system/       ← 런타임 생성
/etc/systemd/system/       ← 관리자 정의·오버라이드 (가장 우선)
```

> 원본을 고치지 말고 `systemctl edit <서비스>` 로 `/etc/systemd/system/<서비스>.d/override.conf` 를 만드는 것이 정석이다. 수정 후에는 반드시 **`systemctl daemon-reload`**.

## 3. 유닛 파일 구조

```ini
[Unit]
Description=My Web Application
After=network.target            # 이 유닛 뒤에 시작(순서만)
Requires=postgresql.service     # 강한 의존(실패 시 함께 실패)
Wants=redis.service             # 약한 의존(실패해도 계속)

[Service]
Type=simple                     # simple | forking | oneshot | notify | dbus | idle
ExecStart=/usr/bin/myapp --port 8080
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure              # no | always | on-failure | on-abnormal
RestartSec=5
User=myapp
WorkingDirectory=/opt/myapp
Environment="ENV=production"
EnvironmentFile=/etc/myapp.conf

[Install]
WantedBy=multi-user.target      # enable 시 어느 타깃에 연결할지
```

| 섹션 | 역할 |
|---|---|
| `[Unit]` | 설명, 의존 관계(`After`, `Before`, `Requires`, `Wants`, `Conflicts`) |
| `[Service]` | 실행 방법(`Type`, `ExecStart`, `Restart`, `User`) |
| `[Install]` | **`systemctl enable`** 시 심볼릭 링크가 걸릴 위치(`WantedBy`) |

> **`Requires` vs `Wants`**: Requires 는 의존 유닛이 실패하면 자신도 정지, Wants 는 실패해도 계속 진행한다. **`After` 는 순서만 정할 뿐 의존성이 아니다** — 이 구분이 시험에 나온다.
>
> **`Type=simple` vs `forking`**: simple 은 ExecStart 프로세스가 그대로 메인 프로세스, forking 은 데몬이 자식을 만들고 부모가 종료하는 전통적 방식(이때 `PIDFile=` 이 필요).

## 4. systemctl 명령 총정리

```bash
systemctl start|stop|restart|reload sshd        # 즉시 제어
systemctl reload-or-restart sshd
systemctl enable|disable sshd                   # 부팅 시 자동 시작 설정/해제
systemctl enable --now sshd                     # 등록 + 즉시 시작
systemctl status sshd                           # 상태 + 최근 로그
systemctl is-active|is-enabled|is-failed sshd
systemctl mask sshd                             # /dev/null 링크 — 수동으로도 시작 불가
systemctl unmask sshd
systemctl list-units --type=service             # 로드된 유닛
systemctl list-unit-files --state=enabled       # 설치된 유닛 파일
systemctl --failed                              # 실패한 유닛만
systemctl daemon-reload                         # 유닛 파일 변경 반영
systemctl list-dependencies multi-user.target
systemctl show sshd -p Restart                  # 속성 조회
```

> **`disable` 과 `mask` 의 차이**: disable 은 자동 시작만 해제(수동 start 는 가능), **mask 는 유닛을 `/dev/null` 로 링크해 수동으로도 시작할 수 없게** 한다.

## 5. 타깃 — 런레벨 대응표 (최빈출)

| 런레벨 | 타깃 | 의미 |
|---|---|---|
| 0 | `poweroff.target` | 종료 |
| 1 | `rescue.target` | 단일 사용자(복구) |
| 2, 3, 4 | **`multi-user.target`** | 텍스트 다중 사용자 |
| 5 | **`graphical.target`** | GUI |
| 6 | `reboot.target` | 재부팅 |
| emergency | `emergency.target` | 최소 복구 셸 |

```bash
systemctl get-default                     # 기본 타깃 조회
systemctl set-default multi-user.target   # 기본 타깃 변경
systemctl isolate graphical.target        # 지금 타깃 전환(runlevel 5 와 동일)
systemctl rescue | emergency | reboot | poweroff
runlevel                                  # 이전/현재 런레벨 (호환 명령)
```

**부팅 성능 분석**

```bash
systemd-analyze                # 전체 부팅 시간
systemd-analyze blame          # 유닛별 소요 시간 내림차순
systemd-analyze critical-chain # 임계 경로
```

## 6. journalctl — 로그 조회

```bash
journalctl                       # 전체
journalctl -u sshd               # 특정 유닛
journalctl -f                    # 실시간(tail -f)
journalctl -b                    # 이번 부팅분, -b -1 은 직전 부팅
journalctl -p err                # 우선순위 err 이상 (emerg0 alert1 crit2 err3 warning4 notice5 info6 debug7)
journalctl --since "2024-01-01" --until "1 hour ago"
journalctl -n 50 --no-pager
journalctl -k                    # 커널 메시지(dmesg 상당)
journalctl --disk-usage
journalctl --vacuum-size=200M    # 오래된 로그 정리
```

> **저널은 기본적으로 휘발성**이다(`/run/log/journal`). 재부팅 후에도 남기려면 `/etc/systemd/journald.conf` 에서 `Storage=persistent` 로 바꾸고 `/var/log/journal` 디렉터리를 만든다. 이 항목이 자주 출제된다.

## 7. systemd timer — cron 대체

```ini
# /etc/systemd/system/backup.timer
[Unit]
Description=Nightly backup

[Timer]
OnCalendar=*-*-* 03:00:00     # 매일 03시
Persistent=true               # 꺼져 있던 동안 놓친 실행을 부팅 후 수행
Unit=backup.service

[Install]
WantedBy=timers.target
```

```bash
systemctl enable --now backup.timer
systemctl list-timers --all
```

| | cron | systemd timer |
|---|---|---|
| 정의 | crontab 한 줄 | `.timer` + `.service` 두 파일 |
| 놓친 작업 | 무시 | **`Persistent=true` 로 보충 실행** |
| 로그 | 메일·별도 설정 | **journalctl 로 통합** |
| 의존성 | 없음 | 유닛 의존성 사용 가능 |

## 8. 기타 systemd 도구

| 명령 | 용도 |
|---|---|
| `hostnamectl` | 호스트명 조회·변경 (`set-hostname`) |
| `timedatectl` | 시간대·NTP (`set-timezone Asia/Seoul`, `set-ntp true`) |
| `localectl` | 로케일·키맵 |
| `loginctl` | 로그인 세션 관리 |
| `systemd-resolve` / `resolvectl` | DNS 확인 |
| `systemd-cgls`, `systemd-cgtop` | cgroup 트리·자원 사용량 |

## 정리

- systemd 는 **의존성 기반 병렬 부팅 + cgroup 추적 + 저널 로그**가 특징이다.
- 유닛 확장자: **`.service`, `.target`, `.socket`, `.timer`, `.mount`, `.path`**.
- 관리자 수정은 `/etc/systemd/system/` 에, 수정 후 **`daemon-reload`**.
- `[Unit]` 의존 / `[Service]` 실행 / `[Install]` **WantedBy**. `Requires`(강함) vs `Wants`(약함) vs `After`(순서만).
- **`disable`(자동 시작만 해제) vs `mask`(수동 시작도 차단)**.
- 런레벨 3 = **multi-user.target**, 5 = **graphical.target**, `set-default`/`isolate`.
- `journalctl -u/-f/-b/-p/-k`, 영구 저장은 **`Storage=persistent`**.
- timer 는 **`Persistent=true`** 로 놓친 작업을 보충한다.
