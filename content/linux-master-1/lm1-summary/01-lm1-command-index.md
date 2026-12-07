---
id: lm1-command-index
title: "명령어 총정리 — 기능별 색인"
level: basic
minutes: 30
tags: ["명령어", "옵션", "암기", "총정리"]
prereq: []
summary: "시험 직전 한 시간에 훑는 명령어 사전"
---

> **사용법**: 오른쪽 설명을 가리고 명령을 떠올린다. 1급 1차는 "이 상황에 쓰는 명령은?", "이 옵션의 의미는?" 형태가 가장 많다.

## 1. 파일·디렉터리

| 명령 | 기능 | 자주 나오는 옵션 |
|---|---|---|
| `ls` | 목록 | `-l` 상세, `-a` 숨김, `-i` inode, `-h` 사람이 읽기 쉽게, `-R` 재귀, `-t` 시간순, `-S` 크기순 |
| `cp` | 복사 | `-r` 재귀, `-p` 속성 유지, `-a` 아카이브, `-i` 확인, `-u` 최신만 |
| `mv` | 이동·이름 변경 | `-i`, `-f`, `-n` |
| `rm` | 삭제 | `-r` 재귀, `-f` 강제, `-i` 확인 |
| `mkdir` / `rmdir` | 디렉터리 생성/삭제 | `mkdir -p` 상위까지 |
| `ln` | 링크 | **`-s` 심볼릭**(없으면 하드) |
| `find` | 검색 | `-name`, `-type f/d`, `-size +100M`, `-mtime +7`, `-perm -4000`, `-user`, `-exec ... \;`, `-delete` |
| `locate` / `updatedb` | DB 기반 빠른 검색 | DB 갱신 필요 |
| `which` / `whereis` / `type` | 명령 위치 | |
| `file` | 파일 종류 | |
| `stat` | 상세 메타데이터 | 접근/수정/변경 시각 |
| `touch` | 생성·시각 갱신 | `-t` 시각 지정 |
| `du` / `df` | 사용량 / 파일시스템 여유 | `du -sh`, `df -hT`, **`df -i`(inode)** |
| `tree` | 트리 출력 | |

## 2. 텍스트 처리

| 명령 | 기능 |
|---|---|
| `cat` / `tac` / `nl` | 출력 / 역순 / 줄 번호 |
| `more` / `less` | 페이지 단위 보기 |
| `head` / `tail` | 앞·뒤 (`-n`, **`tail -f`** 실시간) |
| `grep` | 검색 (`-i -v -n -c -l -r -w -E`) |
| `sed` | 치환·삭제 (`s/A/B/g`, `-i`, `-n 'Np'`, `/패턴/d`) |
| `awk` | 필드 처리 (`$1`, `NF`, `NR`, `-F`, `BEGIN/END`) |
| `cut` | 열 추출 (`-d -f -c`) |
| `sort` | 정렬 (`-n -r -k -u -t`) |
| `uniq` | **인접** 중복 처리 (`-c -d -u`) |
| `wc` | 개수 (`-l -w -c`) |
| `tr` | 문자 변환 (`-d -s`) |
| `diff` / `cmp` | 파일 비교 |
| `tee` | 화면+파일 동시 |
| `xargs` | 표준입력을 인자로 (`-I{}`) |
| `split` / `paste` / `join` | 분할 / 열 병합 / 키 결합 |

## 3. 압축·백업

| 명령 | 기능 |
|---|---|
| `tar` | 묶기 (`c`생성 `x`해제 `t`목록 `v`상세 `f`파일 `z`gzip `j`bzip2 `J`xz `p`권한) |
| `gzip`/`gunzip`, `bzip2`, `xz` | 단일 파일 압축 |
| `zip` / `unzip` | 윈도우 호환 |
| `rsync` | 증분 동기화 (`-avz --delete -e ssh -n`) |
| `dd` | 블록 복사 (`if= of= bs= count=`) |
| `dump` / `restore` | ext 레벨 백업 |
| `cpio` | find 와 조합 |

## 4. 사용자·권한

| 명령 | 기능 |
|---|---|
| `useradd` / `usermod` / `userdel` | 계정 생성·수정·삭제 (`-m` 홈 생성, `-s` 셸, `-G` 보조그룹, **`-aG`** 추가, `-L/-U` 잠금, `userdel -r` 홈까지) |
| `groupadd` / `groupmod` / `groupdel` / `gpasswd` | 그룹 관리 |
| `passwd` | 비밀번호 (`-l` 잠금, `-u` 해제, `-e` 즉시 만료, `-S` 상태) |
| `chage` | 만료 정책 (`-l` 조회, `-M` 최대일, `-E` 만료일) |
| `id` / `groups` / `whoami` | 신원 확인 |
| `who` / `w` / `users` | 현재 접속자 |
| `last` / `lastb` / `lastlog` | 접속 이력 / 실패 / 마지막 로그인 |
| `su` / `sudo` / `visudo` | 사용자 전환 / 권한 위임 |
| `chmod` / `chown` / `chgrp` / `umask` | 권한·소유권 |
| `getfacl` / `setfacl` | ACL |
| `chattr` / `lsattr` | 파일 속성(`+i`, `+a`) |
| `newgrp` | 기본 그룹 임시 전환 |

## 5. 프로세스·시스템

| 명령 | 기능 |
|---|---|
| `ps` | 프로세스 목록 (`-ef`, `aux`) |
| `pstree`, `pgrep`, `pidof` | 트리·검색 |
| `top` / `htop` | 실시간 모니터 |
| `kill` / `killall` / `pkill` | 시그널 전송 (`-9 -15 -1`) |
| `nice` / `renice` | 우선순위 (-20~19) |
| `jobs` / `fg` / `bg` / `nohup` | 작업 제어 |
| `free` / `vmstat` / `iostat` / `mpstat` / `sar` | 자원 통계 |
| `uptime` / `uname -a` / `hostname` | 시스템 정보 |
| `lsof` | 열린 파일 (`-i :80`, `+D`) |
| `dmesg` | 커널 메시지 |
| `systemctl` / `journalctl` | 서비스·로그 |
| `crontab` / `at` | 스케줄링 |
| `shutdown` / `reboot` / `halt` / `poweroff` | 종료 (`shutdown -h now`, `-r +10`) |
| `date` / `timedatectl` / `hwclock` | 시각 |
| `lscpu` / `lsblk` / `lspci` / `lsusb` / `dmidecode` | 하드웨어 정보 |

## 6. 디스크·파일시스템

| 명령 | 기능 |
|---|---|
| `fdisk` / `parted` / `gdisk` | 파티션 (`fdisk` 키: n d p t w q) |
| `mkfs.ext4` / `mkfs.xfs` / `mkswap` | 파일시스템 생성 |
| `mount` / `umount` | 마운트 (`-a`, `-o remount,rw`, `-t`) |
| `fsck` / `e2fsck` / `xfs_repair` | 점검·복구 |
| `tune2fs` / `dumpe2fs` | ext 속성 |
| `resize2fs` / `xfs_growfs` | 크기 조정 |
| `blkid` / `lsblk -f` | UUID·타입 |
| `pvcreate/vgcreate/lvcreate` | LVM 생성 |
| `pvs/vgs/lvs`, `*display` | LVM 조회 |
| `vgextend` / `lvextend` | LVM 확장 |
| `mdadm` | 소프트웨어 RAID |
| `quotacheck` / `quotaon` / `edquota` / `repquota` | 쿼터 |
| `swapon -s` / `swapoff` | 스왑 |

## 7. 네트워크

| 명령 | 기능 |
|---|---|
| `ip addr` / `ip link` / `ip route` / `ip neigh` | 주소·링크·경로·ARP (구: ifconfig, route, arp) |
| `ss -tulpn` / `netstat -tulpn` | 소켓·리스닝 포트 |
| `ping` / `traceroute` / `tracepath` / `mtr` | 도달성·경로 |
| `dig` / `nslookup` / `host` | DNS 질의 |
| `curl` / `wget` | HTTP 요청·다운로드 |
| `nmap` | 포트 스캔 |
| `tcpdump` | 패킷 캡처 |
| `nmcli` / `nmtui` | NetworkManager |
| `ethtool` | NIC 속도·듀플렉스 |
| `iptables` / `firewall-cmd` / `nft` | 방화벽 |
| `ssh` / `scp` / `sftp` / `ssh-keygen` / `ssh-copy-id` | 원격 접속 |
| `showmount -e` / `exportfs` | NFS |
| `smbclient` / `testparm` / `smbpasswd` | Samba |

## 8. 패키지·커널

| 명령 | 기능 |
|---|---|
| `rpm` | `-ivh` `-Uvh` `-e` `-qa` `-qi` **`-ql`** **`-qf`** `-qlp` `-V` |
| `yum` / `dnf` | `install remove update search info provides history clean` |
| `dpkg` | `-i -r -P -l` **`-L`** **`-S`** |
| `apt` | **`update`(목록) → `upgrade`(설치)**, `install remove purge autoremove search show` |
| `lsmod` / `modinfo` / `modprobe` / `rmmod` / `depmod` | 커널 모듈 |
| `sysctl` | 커널 파라미터 (`-a`, `-w`, **`-p`**) |
| `uname -r` | 커널 버전 |
| `ldd` / `ldconfig` | 라이브러리 |

## 9. 셸 문법 요약

| 표기 | 의미 |
|---|---|
| `>` `>>` `2>` `&>` `2>&1` | 리다이렉션 |
| `\|` `\|&` | 파이프 |
| `;` `&&` `\|\|` | 순차 / 성공 시 / 실패 시 |
| `&` | 백그라운드 |
| `$(cmd)` 또는 `` `cmd` `` | 명령 치환 |
| `$((expr))` | 산술 연산 |
| `'...'` / `"..."` / `\` | 강한 인용 / 약한 인용(변수 확장) / 이스케이프 |
| `$?` `$$` `$!` `$#` `$@` `$0` | 특수 변수 |
| `alias` / `unalias` / `history` / `!!` | 별칭·이력 |

## 정리

- 시험은 **명령 이름 + 옵션 한 글자**를 묻는다. 표를 왕복으로(기능→명령, 명령→기능) 훑는다.
- 특히 자주 나오는 대비: **`ln -s`**, **`-qf` vs `-ql`**, **`apt update` vs `upgrade`**, **`df -i`**, **`tail -f`**, **`sort \| uniq`**, **`usermod -aG`**, **`mount -a`**.
