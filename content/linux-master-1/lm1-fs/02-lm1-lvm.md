---
id: lm1-lvm
title: "LVM·RAID·쿼터·백업 실무"
level: advanced
minutes: 28
tags: ["LVM", "RAID", "quota", "backup", "fstab"]
prereq: [lm1-fs]
summary: "명령 순서와 RAID 용량 계산이 그대로 문제가 된다"
---

## 1. 디스크 작업의 전체 순서

```
① 장치 확인      lsblk, fdisk -l
② 파티션 생성    fdisk /dev/sdb  (또는 parted, gdisk)
③ 파일시스템 생성 mkfs.ext4 /dev/sdb1
④ 마운트 지점 생성 mkdir /data
⑤ 마운트         mount /dev/sdb1 /data
⑥ 영구 등록      /etc/fstab 에 추가 → mount -a 로 검증
```

**fdisk 대화형 키**: `m`(도움말) `p`(파티션 목록) `n`(새로 생성) `d`(삭제) `t`(타입 변경) `l`(타입 목록) `w`(저장 후 종료) `q`(저장 없이 종료)

주요 파티션 타입 코드: `83` 리눅스, `82` 스왑, **`8e` LVM**, `fd` 리눅스 RAID 자동 감지

| 도구 | 특징 |
|---|---|
| `fdisk` | MBR 중심(2TB 이하), 대화형 |
| `parted` / `gdisk` | **GPT 지원(2TB 초과)**, 비대화형 가능 |
| `partprobe` | 커널에 파티션 테이블 변경 알림 |

**MBR vs GPT**: MBR 은 최대 **2TB**, 주 파티션 4개(확장 파티션으로 논리 파티션 확장), GPT 는 **2TB 초과** 지원에 파티션 128개, 백업 헤더 보유. UEFI 는 GPT 를 사용한다.

## 2. 파일시스템 생성과 점검

```bash
mkfs.ext4 /dev/sdb1            # = mkfs -t ext4
mkfs.xfs  /dev/sdb1
mkswap /dev/sdb2 && swapon /dev/sdb2
blkid                          # UUID·타입 확인
fsck -y /dev/sdb1              # 점검·복구 (반드시 언마운트 후)
e2fsck -f /dev/sdb1            # ext 계열 강제 점검
tune2fs -l /dev/sdb1           # ext 슈퍼블록 정보
tune2fs -c 30 -i 30d /dev/sdb1 # 점검 주기 설정
xfs_repair /dev/sdb1           # xfs 복구
resize2fs /dev/sdb1            # ext 크기 조정
xfs_growfs /data               # xfs 확장(축소 불가)
df -hT / du -sh * / lsblk -f
```

| 파일시스템 | 특징 |
|---|---|
| **ext4** | 저널링, 최대 파일 16TB, 축소 **가능** |
| **XFS** | 대용량·고성능, **축소 불가**(확장만), RHEL 7+ 기본 |
| Btrfs | 스냅샷·압축·CoW |
| swap | 가상 메모리 |
| tmpfs | 메모리 기반(재부팅 시 소멸) |
| **VFAT/NTFS** | 윈도우 호환 |

## 3. /etc/fstab — 6필드 (최빈출)

```
UUID=xxxx-xxxx   /data   ext4   defaults   0   2
   ①             ②      ③        ④       ⑤   ⑥
```

| 필드 | 의미 |
|---|---|
| ① 장치 | 장치명 또는 **UUID·LABEL**(장치명은 순서가 바뀔 수 있어 UUID 권장) |
| ② 마운트 지점 | 디렉터리 |
| ③ 파일시스템 | ext4, xfs, swap, nfs … |
| ④ 옵션 | `defaults`, `noatime`, `ro`, `noexec`, `nosuid`, `usrquota`, `_netdev` |
| ⑤ dump | 백업 대상 여부 (0 = 안 함) |
| ⑥ fsck 순서 | **0=검사 안 함, 1=루트, 2=나머지** |

> **fstab 을 잘못 쓰면 부팅이 실패**한다. 반드시 `mount -a` 로 검증하고, 위험한 항목에는 `nofail` 을 붙인다. 마운트 옵션 `noexec,nosuid,nodev` 는 `/tmp` 같은 공용 영역의 보안 강화 항목으로 출제된다.

```bash
mount -a                    # fstab 전체 반영(검증)
mount -o remount,rw /       # 재마운트
umount /data                # 사용 중이면 실패
lsof +D /data / fuser -cu /data   # 누가 쓰는지 확인
umount -l /data             # lazy unmount
```

## 4. LVM — 명령 순서를 통째로 외운다

```
물리 디스크 → PV(물리 볼륨) → VG(볼륨 그룹) → LV(논리 볼륨) → 파일시스템
```

| 계층 | 생성 | 조회 | 확장 | 삭제 |
|---|---|---|---|---|
| PV | `pvcreate /dev/sdb1` | `pvs`, `pvdisplay`, `pvscan` | — | `pvremove` |
| VG | `vgcreate vg01 /dev/sdb1` | `vgs`, `vgdisplay` | **`vgextend vg01 /dev/sdc1`** | `vgremove` |
| LV | `lvcreate -L 10G -n lv01 vg01` | `lvs`, `lvdisplay` | **`lvextend -L +5G /dev/vg01/lv01`** | `lvremove` |

**전체 시나리오**

```bash
pvcreate /dev/sdb1 /dev/sdc1
vgcreate vg_data /dev/sdb1 /dev/sdc1
lvcreate -L 20G -n lv_www vg_data          # 크기 지정
lvcreate -l 100%FREE -n lv_rest vg_data    # 남은 공간 전부(-l 은 PE 개수/비율)
mkfs.ext4 /dev/vg_data/lv_www
mkdir /www && mount /dev/vg_data/lv_www /www

# 온라인 확장 (핵심 2단계)
lvextend -L +10G /dev/vg_data/lv_www
resize2fs /dev/vg_data/lv_www        # ext4
# xfs 라면:  xfs_growfs /www
lvextend -r -L +10G /dev/vg_data/lv_www   # -r 은 파일시스템까지 한 번에
```

> **LV 를 늘린 뒤 파일시스템도 늘려야 한다**는 2단계가 핵심이다. 하나만 하면 용량이 늘지 않는다. **XFS 는 축소할 수 없다**는 점도 함께 출제된다.
>
> **PE(Physical Extent)** 는 LVM 의 할당 최소 단위(기본 4MB)다. `-l` 옵션은 PE 개수나 비율, `-L` 은 바이트 단위 크기를 지정한다.

**스냅샷**

```bash
lvcreate -L 2G -s -n snap_www /dev/vg_data/lv_www   # 스냅샷 생성
mount /dev/vg_data/snap_www /mnt/snap                # 백업용 마운트
```

## 5. RAID — 용량·내결함성 계산

| 레벨 | 최소 디스크 | 사용 가능 용량 | 내결함성 | 특징 |
|---|---|---|---|---|
| **0 (스트라이핑)** | 2 | **N × 용량 (100%)** | **없음** | 성능 최고, 하나만 고장 나도 전부 손실 |
| **1 (미러링)** | 2 | **N/2 (50%)** | **N/2개까지** | 읽기 성능 향상, 용량 절반 |
| **5 (패리티 분산)** | 3 | **(N-1) × 용량** | **1개** | 쓰기 시 패리티 계산 부담 |
| **6 (이중 패리티)** | 4 | **(N-2) × 용량** | **2개** | 대용량에 적합 |
| **10 (1+0)** | 4 | **N/2** | 그룹당 1개 | 성능 + 안정성 |
| Linear/JBOD | 2 | N | 없음 | 단순 연결 |

**계산 예제**: 1TB 디스크 5개로 RAID 5 를 구성하면 사용 가능 용량은?
$$(5-1)\times1\text{TB}=\boxed{4\text{TB}},\ \text{디스크 1개 고장까지 견딤}$$

**계산 예제**: 2TB 디스크 6개로 RAID 6 → $(6-2)\times2=8$TB, 2개 고장까지 허용.
**계산 예제**: 1TB 4개로 RAID 10 → $4/2\times1=2$TB.

```bash
mdadm --create /dev/md0 --level=5 --raid-devices=3 /dev/sd{b,c,d}1
mdadm --detail /dev/md0
cat /proc/mdstat                  # 상태·복구 진행률
mdadm --manage /dev/md0 --fail /dev/sdb1 --remove /dev/sdb1
mdadm --manage /dev/md0 --add /dev/sde1
mdadm --detail --scan >> /etc/mdadm.conf
```

> **RAID 는 백업이 아니다.** 디스크 고장에는 대비하지만 실수로 지운 파일이나 랜섬웨어에는 무력하다 — 서술형 단골 문장이다.

## 6. 디스크 쿼터

```bash
# 1) fstab 옵션에 usrquota,grpquota 추가 후 재마운트
mount -o remount /home
# 2) 쿼터 DB 생성
quotacheck -cugm /home
# 3) 활성화
quotaon /home
# 4) 사용자 한도 설정 (편집기 실행)
edquota -u kim
setquota -u kim 500000 600000 0 0 /home   # 소프트/하드 블록, 아이노드
# 5) 확인
quota -u kim / repquota -a
```

- **소프트 한도**는 유예 기간(grace period) 동안 초과 허용, **하드 한도**는 즉시 차단.
- 유예 기간 설정은 `edquota -t`.

## 7. 백업과 압축

| 명령 | 용도 |
|---|---|
| `tar cvzf backup.tar.gz /data` | 묶기 + gzip 압축 (`c`생성 `x`해제 `t`목록 `v`상세 `f`파일 `z`gzip `j`bzip2 `J`xz `p`권한 유지) |
| `tar xvzf backup.tar.gz -C /restore` | 지정 위치로 해제 |
| `dump` / `restore` | ext 파일시스템 레벨 백업(증분 0~9) |
| **`rsync -avz --delete src/ dst/`** | 변경분만 전송, 원격 동기화 |
| `dd if=/dev/sda of=/backup/disk.img bs=4M` | 블록 단위 이미지 |
| `cpio` | find 와 조합한 백업 |
| `scp`, `sftp` | 원격 복사 |

**rsync 옵션**: `-a`(아카이브: 권한·시간·링크 보존) `-v` `-z`(압축) `-n`(dry-run) `--delete`(원본에 없는 것 삭제) `-e ssh`

> **경로 끝 슬래시 주의**: `rsync -a /src/ /dst/` 는 src **내용물**을 복사하고, `/src` (슬래시 없음)는 **src 디렉터리 자체**를 dst 아래에 만든다.

**백업 방식**: 전체(full) → 차등(differential, 마지막 전체 이후 변경분 누적) → 증분(incremental, 마지막 백업 이후 변경분만). 복구 속도는 전체 > 차등 > 증분, 백업 시간·용량은 반대다.

## 정리

- 디스크 작업 순서: **파티션 → mkfs → mkdir → mount → fstab**, 검증은 `mount -a`.
- fstab 6필드, 6번째는 **fsck 순서(0/1/2)**, 장치는 **UUID** 권장.
- LVM: **`pvcreate → vgcreate → lvcreate → mkfs → mount`**, 확장은 **`lvextend` + `resize2fs`(또는 `xfs_growfs`)** 2단계.
- **XFS 는 축소 불가**, LVM 스냅샷은 `lvcreate -s`.
- RAID 용량: 0=N, 1=N/2, **5=(N-1)**, **6=(N-2)**, 10=N/2. RAID 는 백업이 아니다.
- 쿼터: fstab `usrquota` → `quotacheck` → `quotaon` → `edquota`.
- `tar cvzf` / `tar xvzf`, 증분 동기화는 **`rsync -avz --delete`**(슬래시 주의).
