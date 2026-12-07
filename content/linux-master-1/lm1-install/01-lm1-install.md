---
id: lm1-install
title: "설치와 부팅 — 파티션·GRUB·systemd"
level: core
minutes: 26
tags: ["파티션", "GRUB2", "systemd", "부팅순서"]
prereq: [lm1-intro]
summary: "부팅 순서와 systemd 타깃은 매 회차 나온다"
---

## 1. 파티션과 디스크 장치명

| 방식 | 최대 크기 | 파티션 수 | 특징 |
|---|---|---|---|
| **MBR** | 2TB | 주 4개(또는 주3+확장1) | 레거시 BIOS |
| **GPT** | 사실상 무제한(9.4ZB) | 128개 이상 | UEFI, 백업 헤더 |

**장치명 규칙**

```
/dev/sda1     SATA/SCSI/USB 첫 디스크의 1번 파티션
/dev/nvme0n1p1  NVMe 0번 컨트롤러 1번 네임스페이스 1번 파티션
/dev/vda      가상화(virtio)
```

MBR 에서 `1~4`=주/확장, `5` 이상=논리 파티션.

**권장 분할**

| 파티션 | 용도 |
|---|---|
| `/boot` (또는 `/boot/efi`) | 커널·부트로더. UEFI 는 FAT32 필수 |
| `/` | 루트 |
| `swap` | 물리 RAM 의 1~2배(최근엔 하이버네이션 필요 시 RAM 크기 이상) |
| `/home` | 사용자 데이터 분리 → 재설치 시 보존 |
| `/var` | 로그 폭주로 루트가 차는 것 방지 |

## 2. 부팅 순서 — 최빈출

```
① 전원 → BIOS/UEFI (POST, 부팅 장치 선택)
② MBR(446B 부트코드) 또는 EFI 시스템 파티션의 부트로더
③ GRUB2 → 커널(vmlinuz) + initramfs 적재
④ 커널 초기화 → 루트 파일시스템 마운트
⑤ /sbin/init = systemd (PID 1) 실행
⑥ 기본 타깃(default.target)의 유닛들 시작
⑦ 로그인 프롬프트
```

**initramfs 의 역할**: 루트 파일시스템이 LVM·RAID·암호화 위에 있으면 커널이 바로 마운트할 수 없다. 필요한 모듈을 담은 임시 루트를 메모리에 올려 진짜 루트를 마운트한다. `dracut`(레드햇), `mkinitramfs`(데비안)로 재생성한다.

## 3. GRUB2

| 항목 | 경로 |
|---|---|
| 설정(직접 수정 금지) | `/boot/grub2/grub.cfg` (데비안: `/boot/grub/grub.cfg`) |
| **사용자 설정** | `/etc/default/grub` |
| 스크립트 조각 | `/etc/grub.d/` |
| 설정 재생성 | `grub2-mkconfig -o /boot/grub2/grub.cfg` |
| | (데비안: `update-grub`) |

**주요 지시자**

```bash
GRUB_TIMEOUT=5              # 메뉴 대기 시간
GRUB_DEFAULT=0              # 기본 엔트리
GRUB_CMDLINE_LINUX="quiet"  # 커널 파라미터
```

> **root 암호 분실 복구**(단골 실기 문제): GRUB 메뉴에서 `e` → linux 행 끝에 `rd.break` 또는 `init=/bin/bash` 추가 → `Ctrl+X` 부팅 → `mount -o remount,rw /sysroot` → `chroot /sysroot` → `passwd` → SELinux 사용 시 `touch /.autorelabel`.

## 4. systemd — 런레벨을 대체한 타깃

| SysV 런레벨 | systemd 타깃 | 의미 |
|---|---|---|
| 0 | `poweroff.target` | 종료 |
| 1 | `rescue.target` | 단일 사용자 |
| 3 | **`multi-user.target`** | 텍스트 다중 사용자 |
| 5 | **`graphical.target`** | GUI |
| 6 | `reboot.target` | 재부팅 |

```bash
systemctl get-default              # 기본 타깃 확인
systemctl set-default multi-user.target
systemctl isolate graphical.target # 즉시 전환
```

**유닛 관리**

```bash
systemctl start|stop|restart|reload sshd
systemctl enable|disable sshd      # 부팅 시 자동시작
systemctl status sshd
systemctl list-units --type=service
systemctl list-unit-files --state=enabled
systemctl mask sshd                # enable 조차 못하게 완전 차단
```

**유닛 파일 위치**

| 경로 | 우선순위 |
|---|---|
| `/etc/systemd/system/` | **최우선**(관리자 정의) |
| `/run/systemd/system/` | 런타임 |
| `/usr/lib/systemd/system/` | 패키지 제공 |

수정 후 반드시 `systemctl daemon-reload`.

**유닛 타입**: `.service`, `.target`, `.socket`, `.mount`, `.timer`(cron 대체), `.path`

> **systemd 장점 문항**: 병렬 부팅으로 속도 향상, 소켓 활성화(on-demand), 의존성 자동 해결, `journald` 통합 로깅, cgroup 기반 프로세스 추적. `systemd-analyze blame` 으로 부팅 지연 원인을 찾는다.

## 5. 로그 — journalctl

```bash
journalctl -u sshd              # 특정 유닛
journalctl -b                   # 이번 부팅
journalctl -f                   # 실시간 추적
journalctl --since "1 hour ago"
journalctl -p err               # 우선순위 이상
journalctl --disk-usage
```

기본은 **휘발성**(`/run/log/journal`). 영구 보존하려면 `/var/log/journal` 디렉터리를 만들거나 `Storage=persistent` 설정.

## 6. 설치 관련 기타

- **부트 모드 확인**: `/sys/firmware/efi` 존재 → UEFI
- **킥스타트(Kickstart)**: 레드햇 계열 무인 설치. `/root/anaconda-ks.cfg` 참조
- **프리시드(Preseed)**: 데비안 계열 무인 설치
- **PXE 부팅**: 네트워크로 설치 이미지 배포(DHCP + TFTP)

## 정리

- MBR(2TB, 주 4개) vs **GPT**(대용량, UEFI).
- 부팅: BIOS/UEFI → 부트로더 → **GRUB2** → 커널+**initramfs** → **systemd(PID 1)** → 타깃.
- GRUB 은 `/etc/default/grub` 를 고치고 **`grub2-mkconfig`/`update-grub`** 으로 재생성.
- 런레벨 3 = `multi-user.target`, 5 = `graphical.target`.
- 유닛 우선순위는 **`/etc/systemd/system` 이 최상위**, 수정 후 `daemon-reload`.
- 로그는 **`journalctl`**, 기본은 휘발성이라 영구 보존은 별도 설정.
