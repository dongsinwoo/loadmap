---
id: lm2-script
title: "작업형: 셸 스크립트와 cron 등록"
level: advanced
minutes: 26
tags: ["셸스크립트", "cron", "자동화", "작업식"]
prereq: [lm2-command]
summary: "요구사항 → 스크립트 → cron 등록, 세 단계를 한 세트로 답한다"
---

> 작업식 스크립트 문항의 답안 골격
> ```
> ① 스크립트 작성 (셔뱅 + 로직)
> ② chmod +x 실행 권한
> ③ 수동 실행 테스트
> ④ crontab 등록
> ⑤ 로그 확인
> ```

## 시나리오 1 — 일일 백업 (최빈출)

**요구**: 매일 새벽 3시에 `/data` 를 압축 백업하고, 7일 지난 백업은 삭제하시오.

```bash
#!/bin/bash
# /usr/local/bin/daily_backup.sh
set -euo pipefail

SRC="/data"
DST="/backup"
DATE=$(date +%Y%m%d)
LOG="/var/log/backup.log"

echo "[$(date '+%F %T')] 백업 시작" >> "$LOG"

if tar czf "${DST}/data_${DATE}.tar.gz" "$SRC" 2>> "$LOG"; then
    echo "[$(date '+%F %T')] 백업 성공: data_${DATE}.tar.gz" >> "$LOG"
else
    echo "[$(date '+%F %T')] 백업 실패" >> "$LOG"
    exit 1
fi

# 7일 지난 백업 삭제
find "$DST" -name "data_*.tar.gz" -mtime +7 -delete
echo "[$(date '+%F %T')] 완료" >> "$LOG"
```

```bash
chmod +x /usr/local/bin/daily_backup.sh
/usr/local/bin/daily_backup.sh          # 수동 테스트

crontab -e
0 3 * * * /usr/local/bin/daily_backup.sh
```

> **cron 함정**: PATH 가 제한적이므로 **명령을 절대 경로**로 쓰거나 스크립트 상단에 `PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin` 을 선언한다. `date` 포맷의 `%` 는 crontab 안에서 개행으로 해석되므로 **`\%`** 로 이스케이프해야 한다(스크립트 안에서는 문제없다).

## 시나리오 2 — 디스크 사용량 감시 및 경고

**요구**: 사용률이 90% 를 넘는 파티션이 있으면 로그를 남기고 관리자에게 메일을 보내시오.

```bash
#!/bin/bash
THRESHOLD=90
LOG="/var/log/disk_check.log"
ADMIN="admin@example.com"

df -hP | awk 'NR>1 {gsub("%","",$5); print $5, $6}' | \
while read -r usage mount; do
    if [ "$usage" -ge "$THRESHOLD" ]; then
        MSG="[경고] ${mount} 사용률 ${usage}%"
        echo "[$(date '+%F %T')] $MSG" >> "$LOG"
        echo "$MSG" | mail -s "디스크 경고: $(hostname)" "$ADMIN"
    fi
done
```

```bash
# 10분마다 실행
*/10 * * * * /usr/local/bin/disk_check.sh
```

> `df -hP` 의 `-P` 는 POSIX 출력 형식으로, 장치명이 길어도 **한 줄로 유지**해 awk 필드가 밀리지 않게 한다. 이 옵션 없이 작성하면 간헐적으로 오작동한다.

## 시나리오 3 — 로그 정리·아카이브

```bash
#!/bin/bash
LOGDIR="/var/log/myapp"
ARCHIVE="/var/log/myapp/archive"
mkdir -p "$ARCHIVE"

# 1일 이상 지난 로그를 압축해 아카이브로
find "$LOGDIR" -maxdepth 1 -name "*.log" -mtime +1 -type f | while read -r f; do
    gzip -c "$f" > "${ARCHIVE}/$(basename "$f").$(date +%F).gz" && : > "$f"
done

# 30일 이상 지난 아카이브 삭제
find "$ARCHIVE" -name "*.gz" -mtime +30 -delete
```

> **`: > "$f"`** 는 파일을 지우지 않고 **내용만 비운다**. 프로세스가 열고 있는 로그 파일을 `rm` 하면 디스크 공간이 반환되지 않으므로 이 방법을 쓴다. `truncate -s 0 "$f"` 도 같은 역할이다.
>
> 실제로는 **logrotate** 를 쓰는 것이 표준이다.

## 시나리오 4 — 계정 일괄 생성

```bash
#!/bin/bash
FILE="${1:-users.txt}"

[ -f "$FILE" ] || { echo "파일 없음: $FILE" >&2; exit 1; }

while IFS=: read -r user pass group; do
    [ -z "$user" ] && continue
    if id "$user" &>/dev/null; then
        echo "이미 존재: $user"; continue
    fi
    getent group "$group" >/dev/null || groupadd "$group"
    useradd -m -s /bin/bash -G "$group" "$user"
    echo "$pass" | passwd --stdin "$user"       # 데비안: chpasswd
    chage -d 0 "$user"                          # 첫 로그인 시 변경
    echo "생성 완료: $user"
done < "$FILE"
```

## 시나리오 5 — 서비스 감시 및 자동 재시작

```bash
#!/bin/bash
SERVICE="httpd"
if ! systemctl is-active --quiet "$SERVICE"; then
    echo "[$(date '+%F %T')] $SERVICE 다운 감지, 재시작" >> /var/log/svc_watch.log
    systemctl restart "$SERVICE"
    sleep 5
    if systemctl is-active --quiet "$SERVICE"; then
        echo "복구 성공" >> /var/log/svc_watch.log
    else
        echo "복구 실패 — 수동 확인 필요" | mail -s "장애: $SERVICE" admin@example.com
    fi
fi
```

```
*/5 * * * * /usr/local/bin/svc_watch.sh
```

> 실무에서는 systemd 의 `Restart=on-failure` 와 `RestartSec=5` 를 유닛 파일에 넣는 것이 더 정석이다.

## 시나리오 6 — cron 관리

```bash
crontab -e            # 편집
crontab -l            # 조회
crontab -r            # 전체 삭제 (주의: 확인 없이 삭제)
crontab -u kim -l     # 다른 사용자
```

**등록 위치별 형식**

| 위치 | 형식 |
|---|---|
| `crontab -e` (사용자) | `분 시 일 월 요일 명령` (**5필드**) |
| `/etc/crontab`, `/etc/cron.d/` | `분 시 일 월 요일 **사용자** 명령` (**6필드**) |
| `/etc/cron.daily/` 등 | 스크립트 파일만 배치(실행 권한 필요) |

**권한 제어**: `/etc/cron.allow`(있으면 여기 등재된 사용자만), `/etc/cron.deny`

**시간 표현**

```
0 3 * * *          매일 03:00
*/10 * * * *       10분마다
0 */6 * * *        6시간마다
30 9 * * 1-5       평일 09:30
0 0 1 * *          매월 1일 자정
0 2 * * 0          매주 일요일 02:00
```

**systemd timer 대안**

```ini
# /etc/systemd/system/backup.timer
[Timer]
OnCalendar=daily
Persistent=true      # 놓친 실행을 부팅 후 보충
```
```bash
systemctl enable --now backup.timer
systemctl list-timers
```

## 시나리오 7 — 디버깅

```bash
bash -x script.sh              # 실행 추적
sh -n script.sh                # 문법만 검사
set -x / set +x                # 스크립트 내부 구간 추적
```

**cron 이 실행되지 않을 때 점검**

```
① crontab -l 로 등록 확인
② 스크립트에 실행 권한(chmod +x) 있는가
③ 절대 경로로 작성했는가
④ /var/log/cron 에 실행 기록이 있는가
⑤ 스크립트 안의 명령이 절대 경로인가 (PATH 문제)
⑥ 출력·오류를 로그로 리다이렉션했는가
⑦ 실행 사용자의 권한으로 가능한 작업인가
```

## 정리

- 답안은 **스크립트 → `chmod +x` → 수동 테스트 → crontab 등록** 을 한 세트로.
- cron 은 **PATH 가 제한적** — 절대 경로 사용, `%` 는 `\%` 로 이스케이프.
- 사용자 crontab 은 **5필드**, `/etc/crontab` 은 **사용자 포함 6필드**.
- `df -hP` 의 `-P`, `find -mtime +7 -delete`, `: > file`(내용만 비우기)은 자주 쓰인다.
- 안전 옵션 **`set -euo pipefail`** 과 로그 리다이렉션을 습관화한다.
- 디버깅은 **`bash -x`**, cron 실패는 **권한·절대경로·`/var/log/cron`** 순으로 점검.
