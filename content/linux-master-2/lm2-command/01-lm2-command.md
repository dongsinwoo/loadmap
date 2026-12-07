---
id: lm2-command
title: "필수 명령어 암기 카드"
level: core
minutes: 30
tags: ["명령어", "옵션", "암기"]
prereq: [lm2-strategy]
summary: "옵션 단위로 손이 기억할 때까지 — 표를 가리고 재현하라"
---

> **사용법**: 오른쪽 열(설명)만 보고 왼쪽(명령)을 떠올려 손으로 쓴다. 옵션 하나까지 정확해야 점수가 된다.

## 1. 파일·디렉터리

| 명령 | 용도 |
|---|---|
| `ls -alh` | 숨김 포함 상세 목록, 사람이 읽는 크기 |
| `ls -lt` / `-lS` | 시간순 / 크기순 |
| `cp -rp src dst` | 재귀 복사, **속성 보존** |
| `cp -a` | 아카이브 모드(=`-dpR`) |
| `mv` | 이동·이름 변경 |
| `rm -rf` | 강제 재귀 삭제 |
| `ln -s target link` | **심볼릭** 링크 |
| `mkdir -p a/b/c` | 중간 경로까지 생성 |
| `find /path -name "*.log" -mtime +7 -delete` | 7일 지난 로그 삭제 |
| `find / -perm -4000 -type f` | **setuid 파일 검색** |
| `find /home -size +100M -exec ls -lh {} \;` | 100MB 초과 파일 |
| `find . -type f -newer ref.txt` | 기준 파일보다 최신 |
| `du -sh *` / `du -h --max-depth=1` | 디렉터리별 용량 |
| `df -hT` / `df -i` | 마운트별 용량 / **inode** |
| `stat file` | inode·타임스탬프 상세 |
| `file test` | 파일 유형 판별 |
| `which` / `whereis` / `locate` | 명령 경로 / 관련 파일 / DB 검색 |

**find 의 `-mtime` vs `-mmin`**: 일 단위 vs 분 단위. `+7`=7일보다 오래됨, `-7`=7일 이내.

## 2. 압축·아카이브

| 명령 | 용도 |
|---|---|
| `tar cvf a.tar dir` | 묶기 |
| **`tar cvfz a.tar.gz dir`** | gzip 압축 |
| `tar cvfj a.tar.bz2 dir` | bzip2 |
| `tar cvfJ a.tar.xz dir` | xz |
| `tar xvfz a.tar.gz` | 해제 |
| `tar xvfz a.tar.gz -C /dest` | 지정 경로에 해제 |
| `tar tvfz a.tar.gz` | **목록만 확인** |
| `gzip` / `gunzip` / `bzip2` / `xz` | 단일 파일 압축 |
| `zip -r a.zip dir` / `unzip` | zip |

**옵션 암기**: `c`(create) `x`(extract) `t`(list) `v`(verbose) `f`(file) `z`(gzip) `j`(bzip2) `J`(xz) `C`(디렉터리 지정) `p`(권한 보존)

## 3. 텍스트 처리

| 명령 | 용도 |
|---|---|
| `cat -n` / `tac` | 행번호 / 역순 |
| `head -n 20` / `tail -n 20` / `tail -f` | 앞/뒤/실시간 |
| `grep -i -v -n -c -r -w -E` | 대소무시/반전/행번호/개수/재귀/단어/확장정규식 |
| `grep -A3 -B3 pattern` | 매치 전후 3행 |
| `sed 's/a/b/g' file` | 전체 치환 |
| `sed -i.bak 's/a/b/g' file` | **원본 수정 + 백업** |
| `sed -n '10,20p'` | 10~20행 출력 |
| `sed '/^$/d'` | 빈 줄 삭제 |
| `awk -F: '{print $1,$3}'` | 구분자 지정 필드 출력 |
| `awk '$3>1000 {print $1}' /etc/passwd` | 조건 필터 |
| `awk '{sum+=$1} END{print sum}'` | 합계 |
| `cut -d: -f1,3` | 필드 추출 |
| `sort -n -r -k2 -u` | 숫자/역순/2번째 키/중복제거 |
| `uniq -c` / `-d` | 개수 세기 / 중복만 |
| `wc -l -w -c` | 행/단어/바이트 수 |
| `tr 'a-z' 'A-Z'` | 문자 변환 |
| `diff -u a b` / `patch` | 비교 / 적용 |

## 4. 프로세스·시스템

| 명령 | 용도 |
|---|---|
| `ps aux` / `ps -ef` | 전체 프로세스 |
| `ps -ef \| grep httpd` | 특정 프로세스 |
| `pgrep -u kim` / `pkill -u kim` | 검색 / 종료 |
| `top -u kim` / `htop` | 실시간 |
| `kill -15 PID` / `kill -9 PID` | 정상 / 강제 종료 |
| `kill -HUP PID` | **설정 재읽기** |
| `killall httpd` | 이름으로 종료 |
| `nice -n 10 cmd` / `renice -n 5 -p PID` | 우선순위 |
| `nohup cmd &` | 로그아웃 후 유지 |
| `jobs` / `fg %1` / `bg %1` | 작업 제어 |
| `lsof -i :80` / `lsof -p PID` | 포트/프로세스의 열린 파일 |
| `free -h` / `vmstat 1` / `iostat -x 1` | 메모리 / 종합 / 디스크 |
| `uptime` / `w` / `who` / `last` | 부하 / 접속자 / 로그인 이력 |
| `uname -a` / `-r` | 시스템 / **커널 버전** |
| `hostnamectl` / `timedatectl` | 호스트명 / 시간 |

## 5. 사용자·권한

| 명령 | 용도 |
|---|---|
| `useradd -m -s /bin/bash -G wheel kim` | 홈 생성, 셸·보조그룹 지정 |
| `usermod -aG docker kim` | **보조그룹 추가(-a 필수)** |
| `usermod -L` / `-U` | 잠금 / 해제 |
| `userdel -r kim` | 홈까지 삭제 |
| `passwd kim` / `passwd -l` | 암호 설정 / 잠금 |
| `chage -M 90 -W 7 kim` | 최대 사용일 / 경고일 |
| `chage -l kim` | 만료 정보 조회 |
| `groupadd devs` / `gpasswd -a kim devs` | 그룹 생성 / 추가 |
| `chmod 4755` / `2775` / `1777` | setuid / setgid / 스티키 |
| `chmod -R g+w dir` | 재귀 권한 |
| `chown -R kim:devs dir` | 소유자·그룹 변경 |
| `umask 022` | 기본 마스크 |
| `setfacl -m u:kim:rw file` / `getfacl` | ACL 설정 / 조회 |
| `su -` / `sudo -i` / `visudo` | 전환 / 권한 상승 / sudoers 편집 |

## 6. 디스크·파일시스템

| 명령 | 용도 |
|---|---|
| `fdisk /dev/sdb` / `gdisk`(GPT) | 파티션 |
| `parted -l` | 파티션 조회 |
| `mkfs.ext4 /dev/sdb1` / `mkfs.xfs` | 파일시스템 생성 |
| `mkswap` / `swapon` / `swapoff` | 스왑 |
| `mount -t ext4 /dev/sdb1 /data` | 마운트 |
| `mount -o remount,rw /` | 재마운트 |
| `umount /data` | 해제 |
| `blkid` / `lsblk -f` | **UUID 확인** |
| `fsck -y /dev/sdb1` | 검사·복구(**언마운트 상태에서**) |
| `tune2fs -l` | ext 정보 |
| `e2label` / `xfs_admin -L` | 레이블 |
| `resize2fs` / `xfs_growfs` | 파일시스템 확장 |

**LVM**

| 명령 | 용도 |
|---|---|
| `pvcreate /dev/sdb1` | PV 생성 |
| `vgcreate vg0 /dev/sdb1` | VG 생성 |
| `vgextend vg0 /dev/sdc1` | VG 확장 |
| `lvcreate -L 100G -n lv0 vg0` | LV 생성 |
| `lvextend -L +50G -r /dev/vg0/lv0` | **확장 + 파일시스템 동시(-r)** |
| `pvs` / `vgs` / `lvs` | 요약 조회 |
| `lvcreate -s -L 10G -n snap /dev/vg0/lv0` | 스냅샷 |

**RAID**: `mdadm --create /dev/md0 --level=5 --raid-devices=3 /dev/sd{b,c,d}1`, `mdadm --detail /dev/md0`, `cat /proc/mdstat`

## 7. 네트워크

| 명령 | 용도 |
|---|---|
| `ip addr show` / `ip a` | IP 확인 |
| `ip addr add 192.168.1.10/24 dev eth0` | IP 설정(임시) |
| `ip link set eth0 up/down` | 인터페이스 활성화 |
| `ip route show` / `ip route add default via 192.168.1.1` | 라우팅 |
| `ss -tulpn` | **리스닝 포트·프로세스** |
| `ping -c 4` / `traceroute` / `mtr` | 도달성 / 경로 |
| `dig @8.8.8.8 example.com MX` / `nslookup` / `host` | DNS 조회 |
| `nc -zv host 80` / `telnet host 80` | 포트 확인 |
| `curl -I` / `wget` | HTTP |
| `tcpdump -i eth0 -nn port 80` | 패킷 캡처 |
| `nmcli con show` / `nmcli con up eth0` | NetworkManager |
| `ethtool eth0` | 링크 속도·듀플렉스 |

## 8. 패키지·서비스

| 명령 | 용도 |
|---|---|
| `rpm -ivh` / `-Uvh` / `-e` / `-qa` / `-ql` / `-qf` | RPM |
| `yum install/remove/update/search/provides` | YUM |
| `dnf history undo N` | 되돌리기 |
| `dpkg -i` / `-l` / `-L` / `-S` | DEB |
| `apt update && apt upgrade` / `apt install` | APT |
| `systemctl start/stop/restart/reload` | 서비스 제어 |
| `systemctl enable --now sshd` | **활성화 + 즉시 시작** |
| `systemctl status` / `is-active` / `is-enabled` | 상태 |
| `systemctl list-unit-files --state=enabled` | 자동시작 목록 |
| `journalctl -u sshd -f` / `-b` / `--since` | 로그 |

## 9. 자주 틀리는 옵션 대조

| 혼동 | 구분 |
|---|---|
| `tar -z` / `-j` / `-J` | gzip / bzip2 / xz |
| `rpm -i` / `-U` | 신규 설치 / 업그레이드(**커널은 -i**) |
| `usermod -G` / `-aG` | 대체 / **추가** |
| `chmod` 4/2/1 | setuid / setgid / 스티키 |
| `kill -15` / `-9` / `-1` | TERM / KILL / **HUP(재읽기)** |
| `find -mtime` / `-mmin` | 일 / 분 |
| `grep -v` / `-i` | 반전 / 대소무시 |
| `ln` / `ln -s` | 하드 / 심볼릭 |
| `mount -o ro` / `rw` | 읽기전용 / 읽기쓰기 |
| `systemctl enable` / `start` | 부팅 시 / 지금 |

## 정리

- 옵션은 **의미로 외운다**: c=create, x=extract, t=list, v=verbose, f=file.
- **`-aG`, `--permanent`, `enable --now`, `-r`(lvextend)** 처럼 한 글자가 정답을 가른다.
- `find` 의 `-perm -4000`, `-mtime +7 -delete` 는 그대로 나온다.
- LVM 은 **pv → vg → lv → mkfs → mount**, 확장은 `lvextend -r`.
- 네트워크는 신 명령(`ip`, `ss`) 중심으로 답한다.
- 이 표를 **가리고 재현**할 수 있으면 단답 영역은 확보된다.
