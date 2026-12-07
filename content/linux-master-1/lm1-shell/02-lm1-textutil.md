---
id: lm1-textutil
title: "텍스트 처리 3종 — grep·sed·awk 와 필터 명령"
level: core
minutes: 30
tags: ["grep", "sed", "awk", "정규표현식", "파이프"]
prereq: [lm1-shell]
summary: "1차·2차 모두에서 배점이 가장 확실한 실무 명령 묶음"
---

## 1. grep — 검색

```bash
grep [옵션] 패턴 파일
```

| 옵션 | 의미 |
|---|---|
| `-i` | 대소문자 무시 |
| `-v` | **일치하지 않는** 줄 (반전) |
| `-n` | 줄 번호 표시 |
| `-c` | 일치하는 **줄 수만** 출력 |
| `-l` | 일치하는 **파일 이름만** |
| `-r` / `-R` | 하위 디렉터리 재귀 |
| `-w` | 단어 단위 일치 |
| `-A n` / `-B n` / `-C n` | 뒤/앞/양쪽 n줄 함께 출력 |
| `-E` | 확장 정규표현식(= `egrep`) |
| `-F` | 고정 문자열(= `fgrep`, 정규식 해석 안 함) |
| `-o` | 일치한 부분만 출력 |
| `-q` | 출력 없이 종료 상태만 (스크립트용) |

```bash
grep -c "error" /var/log/messages          # 오류 줄 수
grep -v "^#" /etc/ssh/sshd_config | grep -v "^$"   # 주석·빈 줄 제거
grep -rn "TODO" /home/dev                  # 재귀 + 줄번호
ps -ef | grep -w httpd | grep -v grep      # 프로세스 검색 관용구
```

## 2. 정규표현식 — BRE vs ERE

| 메타 | 의미 | 비고 |
|---|---|---|
| `.` | 임의의 한 문자 | |
| `*` | 앞 문자 **0회 이상** | |
| `^` / `$` | 줄의 시작 / 끝 | |
| `[abc]` / `[^abc]` | 문자 클래스 / 부정 | |
| `[a-z]`, `[0-9]` | 범위 | |
| `\{n,m\}` | n~m회 반복 | BRE 는 역슬래시 필요 |
| `+`, `?`, `|`, `()` | 1회 이상, 0~1회, 또는, 그룹 | **ERE**(`grep -E`)에서 그대로, BRE 는 `\+ \? \| \(\)` |

**POSIX 문자 클래스**: `[[:alpha:]]`, `[[:digit:]]`, `[[:alnum:]]`, `[[:space:]]`, `[[:upper:]]`, `[[:punct:]]`

```bash
grep -E "^[0-9]{3}-[0-9]{4}$" file          # 전화번호 형태
grep -E "(error|fail|critical)" log         # 여러 패턴
grep "^$" file | wc -l                       # 빈 줄 개수
```

> **와일드카드(글로빙)와 정규표현식은 다르다.** 셸의 `*` 는 "임의의 문자열", 정규식의 `*` 는 "앞 문자의 0회 이상 반복"이다. `ls *.txt` 와 `grep ".*\.txt"` 를 대비해 기억한다. 시험 단골 함정이다.

## 3. sed — 스트림 편집

```bash
sed [옵션] '스크립트' 파일
```

| 표현 | 의미 |
|---|---|
| `s/A/B/` | 각 줄의 **첫 번째** A 를 B 로 |
| `s/A/B/g` | 줄 안의 **모든** A 를 B 로 |
| `s/A/B/gi` | 대소문자 무시 + 전체 |
| `3d` / `2,5d` | 3번째 줄 삭제 / 2~5줄 삭제 |
| `/패턴/d` | 패턴이 있는 줄 삭제 |
| `-n '5p'` | 5번째 줄만 출력(`-n` 은 자동 출력 억제) |
| `-i` | **파일을 직접 수정** (`-i.bak` 이면 백업 생성) |
| `-e` | 여러 스크립트 연결 |
| `2a\텍스트` / `2i\텍스트` | 2행 뒤에 추가 / 앞에 삽입 |
| `y/abc/xyz/` | 문자 치환(tr 유사) |

```bash
sed 's/enabled/disabled/g' config
sed -i.bak 's/^PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sed -n '10,20p' /var/log/messages           # 10~20행만
sed '/^#/d; /^$/d' file                     # 주석·빈 줄 제거
sed 's/[[:space:]]\+$//' file               # 줄 끝 공백 제거
```

> **`-i` 를 붙이지 않으면 원본은 바뀌지 않는다.** sed 는 기본적으로 결과를 화면에 출력할 뿐이다. 이 점이 문항으로 나온다.

## 4. awk — 필드 처리

```bash
awk '패턴 { 동작 }' 파일
```

| 변수 | 의미 |
|---|---|
| `$0` | 줄 전체 |
| `$1`, `$2` … | **첫 번째, 두 번째 필드** |
| `NF` | 현재 줄의 **필드 개수** (`$NF` 는 마지막 필드) |
| `NR` | 현재 **줄 번호** |
| `FS` / `OFS` | 입력/출력 필드 구분자 |
| `FILENAME` | 현재 파일명 |

```bash
awk '{print $1, $3}' file                    # 1·3번째 필드
awk -F: '{print $1, $7}' /etc/passwd         # 구분자를 : 로 → 계정명·셸
awk -F: '$3 >= 1000 {print $1}' /etc/passwd  # UID 1000 이상 일반 사용자
awk '{sum += $2} END {print sum}' data       # 2번 필드 합계
awk 'NR==5' file                             # 5번째 줄
awk 'length($0) > 80' file                   # 80자 초과 줄
df -h | awk '$5+0 > 80 {print $6, $5}'       # 사용률 80% 초과 파티션
awk 'BEGIN{FS=":"} {print NF}' /etc/passwd   # 필드 개수(=7)
```

**BEGIN / END 블록**: `BEGIN` 은 입력을 읽기 전 1회, `END` 는 전부 읽은 뒤 1회 실행된다. 합계·평균·헤더 출력에 쓴다.

## 5. 자주 쓰는 필터 명령

| 명령 | 용도 | 자주 나오는 옵션 |
|---|---|---|
| `cut` | 열 추출 | `-d` 구분자, `-f` 필드, `-c` 문자 위치 |
| `sort` | 정렬 | `-n` 숫자, `-r` 역순, `-k` 키 필드, `-u` 중복 제거, `-t` 구분자 |
| `uniq` | **인접한** 중복 처리 | `-c` 개수, `-d` 중복만, `-u` 유일한 것만 |
| `wc` | 개수 | `-l` 줄, `-w` 단어, `-c` 바이트 |
| `tr` | 문자 변환·삭제 | `-d` 삭제, `-s` 반복 압축 |
| `head` / `tail` | 앞/뒤 | `-n`, `tail -f` 실시간 |
| `paste` / `join` | 열 병합 / 키 결합 | |
| `tee` | 화면과 파일 동시 출력 | `-a` 추가 |
| `xargs` | 표준입력을 인자로 | `-n`, `-I{}`, `-0` |
| `find` | 파일 검색 | `-name`, `-type`, `-size`, `-mtime`, `-perm`, `-exec` |

> **`uniq` 는 인접한 중복만 제거**한다. 반드시 `sort | uniq` 순으로 쓰거나 `sort -u` 를 쓴다. 최빈출 함정이다.

```bash
cut -d: -f1,7 /etc/passwd
sort -t: -k3 -n /etc/passwd            # UID 숫자 정렬
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head   # 접속 IP 상위
find /var/log -name "*.log" -mtime +30 -exec rm -f {} \;
find / -perm -4000 -type f 2>/dev/null  # setuid 파일 탐색(보안 점검)
find . -name "*.txt" | xargs grep -l "error"
```

## 6. vi/vim 핵심 (2차에도 나온다)

| 모드 | 전환 |
|---|---|
| 명령 모드 | `Esc` |
| 입력 모드 | `i`(커서 앞) `a`(뒤) `o`(아래 새 줄) `I` `A` `O` |
| ex(콜론) 모드 | `:` |

| 조작 | 키 |
|---|---|
| 저장/종료 | `:w` `:q` `:wq` `:q!` `:wq!` `ZZ` |
| 삭제 | `x`(문자) `dd`(줄) `3dd`(3줄) `dw`(단어) `D`(줄 끝까지) |
| 복사/붙여넣기 | `yy` `3yy` `p`(뒤) `P`(앞) |
| 실행 취소/재실행 | `u` / `Ctrl+r` |
| 이동 | `0`(줄 처음) `$`(줄 끝) `gg`(첫 줄) `G`(마지막) `:n`(n행) `w`/`b`(단어) |
| 검색 | `/패턴` `?패턴` `n` `N` |
| 치환 | `:%s/A/B/g`, `:1,10s/A/B/g`, `:%s/A/B/gc`(확인) |
| 설정 | `:set nu`(줄번호) `:set nonu` `:set ic`(대소문자 무시) `:set list` |
| 기타 | `:!명령`(셸 실행) `:r 파일`(파일 읽어오기) `.`(직전 명령 반복) |

## 정리

- grep: **`-i -v -n -c -l -r -w -E -F`**, `grep -v` 는 반전, `-c` 는 줄 수.
- 정규식은 **BRE/ERE 구분** — `+ ? | ()` 는 ERE(`grep -E`)에서만 그대로 쓴다. 셸 와일드카드와 혼동 금지.
- sed: **`s/A/B/g`**, `-i` 없으면 원본 불변, `-n '5p'`, `/패턴/d`.
- awk: **`$1` 필드, `NF` 필드 수, `NR` 줄 번호, `-F` 구분자, BEGIN/END**.
- **`uniq` 는 인접 중복만** → 반드시 `sort` 먼저.
- `find ... -exec {} \;` 와 `xargs -I{}` 조합, `find / -perm -4000` 은 setuid 점검.
- vi: `dd/yy/p/u`, `:%s/A/B/g`, `:set nu`.
