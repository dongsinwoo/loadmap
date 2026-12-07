---
id: lm2-storage
title: "작업형: 디스크와 LVM 시나리오"
level: advanced
minutes: 28
tags: ["파티션", "LVM", "RAID", "작업식"]
prereq: [lm2-command]
summary: "새 디스크를 붙여 서비스에 쓰기까지 — 순서를 손으로 익힌다"
---

## 시나리오 1 — 새 디스크를 /data 로 마운트 (재부팅 유지)

```bash
# ① 디스크 인식 확인
lsblk
fdisk -l /dev/sdb

# ② 파티션 생성
fdisk /dev/sdb
  n → p → 1 → Enter → Enter → w      # 전체를 1개 주 파티션으로
  (GPT 라면 gdisk, 또는 parted 사용)
partprobe /dev/sdb                    # 커널에 파티션 테이블 재읽기

# ③ 파일시스템 생성
mkfs.ext4 /dev/sdb1                   # 또는 mkfs.xfs

# ④ 마운트 포인트 생성 및 임시 마운트
mkdir -p /data
mount /dev/sdb1 /data
df -hT | grep /data                   # 확인

# ⑤ 영구 마운트 — UUID 확인 후 fstab 등록
blkid /dev/sdb1
vi /etc/fstab
  UUID=xxxx-xxxx  /data  ext4  defaults  0  2

# ⑥ 검증 (필수)
umount /data
mount -a
df -hT | grep /data
```

> **`mount -a` 검증을 반드시 한다.** fstab 문법이 틀린 채 재부팅하면 **부팅이 실패**해 응급 모드로 들어간다. 실무 사고이자 실기 감점 포인트다.

**fstab 6필드**: 장치(UUID) / 마운트포인트 / 유형 / 옵션 / dump(0) / fsck 순서(루트 1, 나머지 2)

## 시나리오 2 — LVM 구성

```bash
# ① 물리 볼륨
pvcreate /dev/sdb1 /dev/sdc1
pvs

# ② 볼륨 그룹
vgcreate vg_data /dev/sdb1 /dev/sdc1
vgs

# ③ 논리 볼륨 (100GB)
lvcreate -L 100G -n lv_app vg_data
# 또는 남은 공간 전부: lvcreate -l 100%FREE -n lv_app vg_data
lvs

# ④ 파일시스템 + 마운트
mkfs.xfs /dev/vg_data/lv_app
mkdir /app
mount /dev/vg_data/lv_app /app

# ⑤ fstab 등록 (LVM 은 장치 경로가 안정적이라 그대로 써도 된다)
/dev/vg_data/lv_app  /app  xfs  defaults  0  2
```

> `-L`(대문자)는 **크기 단위**(100G), `-l`(소문자)는 **익스텐트 개수 또는 비율**(100%FREE)이다. 혼동이 잦다.

## 시나리오 3 — LVM 온라인 확장

```bash
# ① 새 디스크를 PV 로 만들어 VG 에 추가
pvcreate /dev/sdd1
vgextend vg_data /dev/sdd1
vgs                                   # VFree 증가 확인

# ② LV 확장 + 파일시스템 동시 확장
lvextend -L +50G -r /dev/vg_data/lv_app
#   또는
lvextend -l +100%FREE -r /dev/vg_data/lv_app

# ③ 확인
lvs
df -h /app
```

**`-r` 없이 했다면** 파일시스템을 따로 늘려야 한다.

```bash
resize2fs /dev/vg_data/lv_app      # ext4
xfs_growfs /app                    # XFS — 마운트 포인트를 인자로!
```

> **XFS 는 축소 불가.** ext4 축소는 가능하지만 **반드시 언마운트 → `resize2fs` 축소 → `lvreduce`** 순서여야 한다. 순서를 바꾸면 데이터가 파괴된다.

## 시나리오 4 — 스왑 추가

```bash
# 파일로 만드는 경우
dd if=/dev/zero of=/swapfile bs=1M count=2048
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
free -h

# fstab 등록
/swapfile  swap  swap  defaults  0  0

# 파티션/LV 로 만드는 경우
mkswap /dev/vg_data/lv_swap
swapon /dev/vg_data/lv_swap
```

`swapon -s` 또는 `cat /proc/swaps` 로 확인, `swapoff` 로 해제.

## 시나리오 5 — LVM 스냅샷 백업

```bash
# ① 스냅샷 생성 (변경분을 담을 공간만 할당)
lvcreate -s -L 10G -n snap_app /dev/vg_data/lv_app

# ② 스냅샷 마운트 후 백업
mkdir /mnt/snap
mount -o ro /dev/vg_data/snap_app /mnt/snap
tar cvfz /backup/app_$(date +%F).tar.gz /mnt/snap

# ③ 정리
umount /mnt/snap
lvremove -f /dev/vg_data/snap_app
```

> 스냅샷은 **CoW 방식**이라 원본 변경량이 스냅샷 크기를 넘으면 무효화된다. 백업이 끝나면 즉시 제거하는 것이 원칙이다.

## 시나리오 6 — 소프트웨어 RAID 5

```bash
# ① 생성 (디스크 3개)
mdadm --create /dev/md0 --level=5 --raid-devices=3 /dev/sd{b,c,d}1

# ② 상태 확인 (동기화 진행률)
cat /proc/mdstat
mdadm --detail /dev/md0

# ③ 설정 저장 (재부팅 후 자동 조립)
mdadm --detail --scan >> /etc/mdadm.conf
#   레드햇: /etc/mdadm.conf, 데비안: /etc/mdadm/mdadm.conf

# ④ 파일시스템 + 마운트
mkfs.ext4 /dev/md0
mount /dev/md0 /raid

# ⑤ 장애 처리
mdadm --manage /dev/md0 --fail /dev/sdb1     # 고장 표시
mdadm --manage /dev/md0 --remove /dev/sdb1   # 제거
mdadm --manage /dev/md0 --add /dev/sde1      # 교체 디스크 추가 → 자동 재구축
```

**용량 계산**: RAID 5 = $(n-1)\times$디스크, RAID 6 = $(n-2)\times$, RAID 1/10 = 50%

## 시나리오 7 — 디스크 쿼터

```bash
# ① fstab 옵션 추가 후 재마운트
/dev/sdb1  /home  ext4  defaults,usrquota,grpquota  0  2
mount -o remount /home

# ② 쿼터 DB 생성·활성화
quotacheck -avugm
quotaon -avug

# ③ 사용자 한도 설정
edquota -u kim
#   또는 비대화식
setquota -u kim 500M 600M 0 0 /home
#            soft hard  inode(soft hard)

# ④ 확인
quota -u kim
repquota -a
```

**soft** 는 유예기간 동안 초과 허용, **hard** 는 즉시 차단. 유예기간은 `edquota -t`.

## 자주 나오는 감점 포인트

| 항목 | 주의 |
|---|---|
| fstab 등록 | "재부팅 후 유지" 조건이면 **필수** |
| `mount -a` 검증 | 빠뜨리면 부팅 실패 위험 |
| UUID 사용 | 장치명은 바뀔 수 있다 |
| `lvextend -r` | 없으면 파일시스템은 그대로 |
| `xfs_growfs` 인자 | **마운트 포인트**(장치 아님) |
| XFS 축소 | **불가능** |
| RAID 설정 저장 | `mdadm.conf` 없으면 재부팅 후 조립 실패 |
| 쿼터 | fstab 옵션 → `quotacheck` → `quotaon` 순서 |

## 정리

- 새 디스크: **fdisk → mkfs → mount → fstab → `mount -a` 검증**.
- LVM: **pvcreate → vgcreate → lvcreate → mkfs → mount**, 확장은 **vgextend → `lvextend -r`**.
- `-L`=크기, `-l`=익스텐트/비율.
- `xfs_growfs` 는 **마운트 포인트**를 인자로 받고, **XFS 는 축소 불가**.
- 스냅샷은 CoW — 백업 후 즉시 제거.
- RAID 는 `mdadm --detail --scan >> mdadm.conf` 로 **설정을 저장**해야 재부팅 후 살아난다.
- 쿼터: **fstab 옵션 → quotacheck → quotaon → edquota/setquota**.
