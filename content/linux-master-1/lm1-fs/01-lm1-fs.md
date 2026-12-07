---
id: lm1-fs
title: "파일시스템과 디스크 — LVM·RAID·백업"
level: core
minutes: 28
tags: ["ext4", "xfs", "LVM", "RAID", "마운트"]
prereq: [lm1-user]
summary: "RAID 레벨별 용량 계산과 LVM 절차는 필수 암기"
---

## 1. 파일시스템 종류

| FS | 특징 |
|---|---|
| ext2 | 저널링 **없음** |
| ext3 | 저널링 추가 |
| **ext4** | 대용량(1EB), extent, 지연 할당 — 데비안 계열 기본 |
| **XFS** | 대용량·고성능, **축소 불가** — RHEL 7+ 기본 |
| Btrfs | CoW, 스냅샷, 내장 RAID |
| ZFS | 강력하나 라이선스 이슈 |
| swap | 스왑 전용 |
| **tmpfs** | 메모리 기반(`/dev/shm`, `/run`) |
| **NFS/CIFS** | 네트워크 파일시스템 |
| iso9660 | CD/DVD |

> **저널링**: 변경 사항을 먼저 저널에 기록한 뒤 실제 반영한다. 갑자기 전원이 나가도 저널만 재생하면 되므로 **fsck 시간이 극적으로 단축**된다. ext2 는 저널이 없어 대용량에서 복구가 매우 느리다.
>
> **XFS 는 축소(shrink)가 불가능**하다 — 시험과 실무 모두에서 중요한 함정. 늘리는 것만 가능하므로 파티션 설계를 신중히 해야 한다.

## 2. inode 와 링크

**inode 가 담는 것**: 파일 유형, 권한, 소유자, 크기, 타임스탬프(atime/mtime/ctime), **데이터 블록 위치**
**inode 가 담지 않는 것**: **파일 이름**(디렉터리 엔트리에 있다)

| | 하드 링크 | 심볼릭 링크 |
|---|---|---|
| inode | **원본과 동일** | 별도 |
| 파일시스템 넘기 | **불가** | 가능 |
| 디렉터리 대상 | **불가** | 가능 |
| 원본 삭제 시 | 데이터 유지(링크 수 감소) | **깨진 링크** |
| 명령 | `ln 원본 링크` | `ln -s 원본 링크` |

> **파일 삭제의 실체**: 디렉터리 엔트리를 지우고 inode 링크 수를 감소시킨다. **링크 수가 0 이 되고 그 파일을 연 프로세스도 없을 때** 실제로 공간이 반환된다. 그래서 로그 파일을 `rm` 해도 프로세스가 열고 있으면 디스크가 안 비는 현상이 생긴다 — `lsof | grep deleted` 로 확인하고 서비스를 재시작하거나 `truncate` 를 써야 한다. 이 문항이 실무형으로 자주 나온다.

**inode 고갈**: 용량은 남았는데 "No space left"가 뜨면 inode 부족이다. `df -i` 로 확인한다. 작은 파일이 대량으로 생성되는 메일 스풀·캐시 디렉터리에서 발생한다.

## 3. 마운트와 /etc/fstab

```bash
mount -t ext4 /dev/sdb1 /data
mount -o remount,rw /
umount /data          # "device is busy" → fuser -m /data 또는 lsof
df -h / df -i / du -sh
blkid                 # UUID 확인
lsblk
```

**/etc/fstab 6필드**

```
UUID=xxx  /data  ext4  defaults  0  2
   ①       ②     ③      ④       ⑤  ⑥
① 장치(UUID 권장) ② 마운트 포인트 ③ 파일시스템 유형
④ 옵션 ⑤ dump(백업 여부, 보통 0) ⑥ fsck 순서(루트=1, 나머지=2, 검사 안함=0)
```

**주요 옵션**: `defaults`(rw,suid,dev,exec,auto,nouser,async), `noexec`, `nosuid`, `nodev`(보안), `ro`, `noauto`, `usrquota`/`grpquota`, `noatime`(성능)

> **UUID 를 쓰는 이유**: `/dev/sdb` 같은 이름은 디스크 추가·순서 변경으로 바뀔 수 있다. fstab 에 잘못된 장치명이 있으면 **부팅이 실패**한다. 수정 후에는 반드시 `mount -a` 로 검증한 뒤 재부팅해야 한다 — 시험·실무 공통 주의사항.

## 4. LVM — 유연한 볼륨 관리

```
물리 디스크(PV) → 볼륨 그룹(VG) → 논리 볼륨(LV) → 파일시스템
```

**생성 절차**(순서 그대로 출제)

```bash
pvcreate /dev/sdb1 /dev/sdc1
vgcreate vg_data /dev/sdb1 /dev/sdc1
lvcreate -L 100G -n lv_home vg_data
mkfs.ext4 /dev/vg_data/lv_home
mount /dev/vg_data/lv_home /home
```

**확장**

```bash
vgextend vg_data /dev/sdd1        # VG 에 디스크 추가
lvextend -L +50G /dev/vg_data/lv_home
resize2fs /dev/vg_data/lv_home    # ext4 (온라인 확장 가능)
xfs_growfs /home                  # XFS (마운트 포인트 지정)
# 또는 lvextend -r 로 한 번에
```

**조회**: `pvs/vgs/lvs`(요약), `pvdisplay/vgdisplay/lvdisplay`(상세)

**스냅샷**: `lvcreate -s -L 10G -n snap /dev/vg_data/lv_home` — 백업 중 일관성 확보용. CoW 방식이라 변경량이 스냅샷 크기를 넘으면 무효화된다.

> **LVM 의 이득**: 물리 디스크 경계를 넘어 볼륨을 구성하고, **서비스 중단 없이 확장**할 수 있다. 다만 **축소는 위험**하다 — 반드시 파일시스템을 먼저 줄이고(`resize2fs` 후 `lvreduce`) XFS 는 아예 불가능하다.

## 5. RAID — 용량·내결함성 계산

| 레벨 | 최소 디스크 | 사용 가능 용량 | 내결함 | 특징 |
|---|---|---|---|---|
| **0** | 2 | $n\times$ | **0개** | 스트라이핑, 속도만 |
| **1** | 2 | $1\times$ (50%) | $n-1$개 | 미러링 |
| **5** | 3 | $(n-1)\times$ | **1개** | 분산 패리티 |
| **6** | 4 | $(n-2)\times$ | **2개** | 이중 패리티 |
| **10** | 4 | 50% | 그룹당 1개 | 1+0, 성능·안정 |

> **계산 문제 예**: 1TB 디스크 5개로 RAID 5 → 사용 가능 **4TB**, 1개 고장까지 견딤. RAID 6 이면 **3TB**, 2개까지.
>
> **RAID 는 백업이 아니다.** 실수로 삭제한 파일, 랜섬웨어, 논리적 손상은 RAID 가 막지 못한다. 또 RAID 5 는 대용량 디스크에서 재구축(rebuild) 중 두 번째 디스크가 고장 날 위험이 커서 RAID 6 이나 10 이 권장된다.

```bash
mdadm --create /dev/md0 --level=5 --raid-devices=3 /dev/sd{b,c,d}1
mdadm --detail /dev/md0
cat /proc/mdstat
```

## 6. 쿼터

```bash
# fstab 에 usrquota,grpquota 추가 → 재마운트
quotacheck -avugm
quotaon -avug
edquota -u kim          # soft/hard 한도 편집
setquota -u kim 100M 120M 0 0 /home
repquota -a             # 보고서
quota -u kim
```

**soft** 는 유예기간(grace) 동안 초과 허용, **hard** 는 즉시 차단.

## 7. 백업

| 명령 | 용도 |
|---|---|
| `tar cvfz backup.tar.gz /data` | 아카이브+압축 |
| `tar xvfz` / `tar tvfz` | 해제 / 목록 |
| **`rsync -avz --delete src/ dst/`** | 증분 동기화, 네트워크 |
| `dd if=/dev/sda of=/backup/disk.img bs=4M` | 블록 단위 이미지 |
| `dump` / `restore` | ext 계열 전용 |
| `cpio` | 아카이브 |

> **rsync 의 슬래시 함정**: `src/` (내용만) vs `src` (디렉터리째). 하나 차이로 결과가 완전히 달라진다. `--delete` 는 대상에만 있는 파일을 지우므로 **경로를 틀리면 대량 삭제**가 일어난다. 실행 전 `-n`(dry-run)으로 확인하는 습관이 필요하다.

**백업 전략**: 전체(full) / 차등(differential, 마지막 전체 이후 변경분) / 증분(incremental, 마지막 백업 이후 변경분). 복구 속도는 차등이 유리하고 백업 시간·용량은 증분이 유리하다.

## 정리

- ext4 vs **XFS(축소 불가)**. 저널링이 fsck 시간을 줄인다.
- inode 에는 **파일 이름이 없다**. 하드링크는 같은 inode, **파일시스템·디렉터리 불가**.
- 삭제해도 **열려 있는 파일은 공간이 반환되지 않는다** (`lsof | grep deleted`).
- fstab 은 **UUID** 사용, 수정 후 **`mount -a` 검증** 필수.
- LVM: **PV → VG → LV**, 확장은 `lvextend` + `resize2fs`/`xfs_growfs`.
- RAID 5 = $(n-1)$, 1개 내결함 / RAID 6 = $(n-2)$, 2개. **RAID 는 백업이 아니다.**
- rsync 의 **후행 슬래시**와 `--delete` 를 조심하고 `-n` 으로 먼저 확인한다.
