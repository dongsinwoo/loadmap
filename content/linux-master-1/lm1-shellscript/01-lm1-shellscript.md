---
id: lm1-shellscript
title: "셸 스크립트 — 자동화의 기본기"
level: core
minutes: 26
tags: ["bash스크립트", "조건문", "반복문", "함수"]
prereq: [lm1-shell]
summary: "2차 실기에서도 그대로 나오는 문법 — 손으로 쓸 수 있어야 한다"
---

## 1. 기본 형식

```bash
#!/bin/bash
# 주석
echo "Hello"
exit 0
```

**셔뱅(`#!`)** 은 반드시 첫 줄 첫 칸부터. 실행 권한 `chmod +x script.sh` 필수.

**실행 방식**

| 방식 | 서브셸 | 변수 영향 |
|---|---|---|
| `./script.sh` | 새 셸 | 부모에 영향 없음 |
| `bash script.sh` | 새 셸 | 없음 |
| **`source script.sh`** 또는 **`. script.sh`** | **현재 셸** | **현재 셸에 반영** |

> 환경 변수를 설정하는 스크립트는 반드시 `source` 로 실행해야 한다. `./`로 실행하면 자식 셸에서만 적용되고 끝난다 — 자주 나오는 함정이다.

## 2. 변수와 인자

```bash
NAME="linux"          # = 앞뒤 공백 금지
echo ${NAME}
readonly PI=3.14
```

| 특수 변수 | 의미 |
|---|---|
| `$0` | 스크립트 이름 |
| `$1`~`$9`, `${10}` | 위치 인자 |
| `$#` | 인자 개수 |
| `$@` | 전체 인자(개별 단어) |
| `$*` | 전체 인자(하나의 문자열) |
| `$?` | **직전 명령 종료 상태**(0=성공) |
| `$$` | 현재 PID |
| `$!` | 마지막 백그라운드 PID |

**"$@" vs "$*"**: 따옴표 안에서 `"$@"` 는 각 인자를 개별 단어로 보존하고, `"$*"` 는 전부 합쳐 하나로 만든다. 공백이 포함된 파일명을 다룰 때 결정적이다.

**연산**

```bash
a=$((3 + 5))          # 산술 확장(권장)
b=`expr 3 + 5`        # 구식, 공백 필수
let c=3+5
echo "scale=2; 10/3" | bc    # 실수 연산은 bc
```

> 셸은 **정수만** 다룬다. 실수 계산이 필요하면 `bc` 나 `awk` 를 써야 한다.

## 3. 조건문

```bash
if [ 조건 ]; then
    ...
elif [ 조건 ]; then
    ...
else
    ...
fi
```

**비교 연산자 — 문자열과 숫자가 다르다**

| 숫자 | 문자열 | 의미 |
|---|---|---|
| `-eq` | `=` 또는 `==` | 같다 |
| `-ne` | `!=` | 다르다 |
| `-gt` `-lt` | `>` `<`(`[[ ]]` 안에서) | 크다/작다 |
| `-ge` `-le` | | 이상/이하 |

> **숫자 비교에 `>` 를 쓰면 리다이렉션으로 해석**되어 파일이 생성된다. `[ $a > $b ]` 는 문법 오류가 아니라 **조용히 잘못 동작**하므로 특히 위험하다.

**파일 테스트**

| 옵션 | 참인 조건 |
|---|---|
| `-e` | 존재 |
| `-f` | 일반 파일 |
| `-d` | 디렉터리 |
| `-r` `-w` `-x` | 읽기/쓰기/실행 가능 |
| `-s` | 크기가 0 보다 큼 |
| `-L` | 심볼릭 링크 |
| `-nt` `-ot` | 더 최신/오래됨 |

**`[ ]` vs `[[ ]]`**

```bash
[ "$a" = "b" ]              # POSIX, 변수는 반드시 따옴표
[[ $a == b* ]]              # bash 확장: 패턴 매칭, && || 사용 가능, 따옴표 덜 민감
```

> **`[ ]` 안에서 변수를 따옴표로 감싸지 않으면** 변수가 비었을 때 `[ = "b" ]` 가 되어 문법 오류가 난다. 스크립트 버그 1순위다.

**case**

```bash
case $1 in
    start)  echo "start" ;;
    stop|halt) echo "stop" ;;
    *)      echo "usage: $0 {start|stop}" ;;
esac
```

## 4. 반복문

```bash
for i in 1 2 3; do echo $i; done
for i in {1..10}; do ...; done
for i in $(seq 1 10); do ...; done
for ((i=0; i<10; i++)); do ...; done
for f in /etc/*.conf; do echo "$f"; done

while [ 조건 ]; do ...; done
while read line; do echo "$line"; done < file

until [ 조건 ]; do ...; done      # 조건이 참이 될 때까지
```

`break`(탈출), `continue`(다음 반복)

> **파일을 한 줄씩 읽을 때**는 `while read line; do ... done < file` 이 정석이다. `for line in $(cat file)` 은 공백에서 단어가 잘려 잘못 동작한다 — 실무 단골 실수다.

## 5. 함수

```bash
function greet() {
    local name=$1        # local 없으면 전역
    echo "Hello, $name"
    return 0             # 0~255 정수만
}
greet "linux"
result=$(greet "linux")  # 출력을 값으로 받기
```

> **`return` 은 종료 상태(0~255)만** 반환한다. 문자열이나 큰 수를 넘기려면 `echo` 로 출력하고 명령 치환 `$(...)` 으로 받아야 한다.

## 6. 실전 패턴

**안전 옵션**

```bash
set -e          # 오류 발생 시 즉시 종료
set -u          # 미정의 변수 사용 시 오류
set -o pipefail # 파이프 중간 실패도 감지
set -euo pipefail   # 셋 다
```

**인자 검사**

```bash
if [ $# -lt 1 ]; then
    echo "Usage: $0 <filename>" >&2
    exit 1
fi
```

**임시 파일과 정리**

```bash
TMP=$(mktemp)
trap 'rm -f "$TMP"' EXIT INT TERM
```

`trap` 은 시그널을 받았을 때 실행할 명령을 등록한다. 중간에 종료되어도 임시 파일이 남지 않게 한다.

**로그 남기기**

```bash
LOG=/var/log/myscript.log
exec >> "$LOG" 2>&1        # 이후 모든 출력을 로그로
echo "[$(date '+%F %T')] 시작"
```

## 7. 자주 나오는 실전 스크립트

**백업 + 날짜**

```bash
#!/bin/bash
SRC=/data
DST=/backup
DATE=$(date +%Y%m%d)
tar czf "$DST/backup_$DATE.tar.gz" "$SRC" || { echo "실패" >&2; exit 1; }
find "$DST" -name "backup_*.tar.gz" -mtime +7 -delete   # 7일 지난 백업 삭제
```

**디스크 사용량 감시**

```bash
THRESHOLD=90
df -h | awk 'NR>1 {gsub("%","",$5); if ($5 > '"$THRESHOLD"') print $6, $5"%"}'
```

**계정 일괄 생성**

```bash
while IFS=: read -r user pass; do
    useradd -m "$user"
    echo "$pass" | passwd --stdin "$user"
done < users.txt
```

**디버깅**: `bash -x script.sh` 또는 스크립트 안에 `set -x` — 실행되는 각 줄을 출력한다.

## 정리

- 셔뱅 첫 줄, 실행 권한, 환경 설정 스크립트는 **`source`** 로 실행.
- **숫자 비교는 `-eq -gt -lt`**, 문자열은 `=` `!=`. `>` 를 쓰면 리다이렉션이 된다.
- `[ ]` 안 변수는 **반드시 따옴표**로 감싼다.
- 파일 읽기는 **`while read ... done < file`**, `for $(cat)` 는 쓰지 않는다.
- 함수의 `return` 은 **0~255 종료 상태**만 — 값은 `echo` + `$( )`.
- **`set -euo pipefail`** 과 **`trap ... EXIT`** 가 실전 스크립트의 기본 골격.
- 디버깅은 **`bash -x`**.
