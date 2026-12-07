---
id: lm1-container
title: "컨테이너·가상화 심화"
level: advanced
minutes: 24
tags: ["Docker", "Kubernetes", "KVM", "cgroup", "클러스터"]
prereq: [lm1-cloud]
summary: "최신 출제 경향 — 개념 비교와 대표 명령 위주로 나온다"
---

## 1. 가상화 분류

| 분류 | 설명 | 예 |
|---|---|---|
| **전가상화(Full)** | 게스트 OS 수정 없이 하드웨어를 완전히 에뮬레이션 | **KVM**, VMware ESXi |
| **반가상화(Para)** | 게스트 OS 를 수정해 하이퍼바이저와 협력 → 성능 향상 | **Xen** (PV 모드) |
| **하이퍼바이저 Type 1** | 하드웨어 위에서 직접 동작(베어메탈) | KVM, Xen, ESXi, Hyper-V |
| **하이퍼바이저 Type 2** | 호스트 OS 위에서 동작 | VirtualBox, VMware Workstation |
| **컨테이너** | **커널을 공유**하고 프로세스를 격리 | Docker, LXC, podman |
| 에뮬레이션 | 다른 아키텍처를 소프트웨어로 흉내 | QEMU |

**컨테이너 vs 가상 머신 — 비교 서술 최빈출**

| | 가상 머신 | 컨테이너 |
|---|---|---|
| 격리 단위 | **게스트 OS 전체** | **프로세스** |
| 커널 | 각자 보유 | **호스트 커널 공유** |
| 부팅 시간 | 수십 초~분 | **수 초 이내** |
| 자원 오버헤드 | 큼 | **작음** |
| 이미지 크기 | GB | MB |
| 격리 강도 | **강함(하이퍼바이저)** | 상대적으로 약함(커널 공유) |
| 다른 OS 실행 | 가능(윈도우 게스트 등) | **불가(같은 커널 계열만)** |

> 컨테이너의 기반 기술은 **네임스페이스(namespace, 보이는 것을 격리)** 와 **cgroup(자원 사용량을 제한)** 이다. 이 두 단어를 답안에 반드시 쓴다.

**네임스페이스 종류**: PID(프로세스), NET(네트워크), MNT(파일시스템), UTS(호스트명), IPC, USER, cgroup.
**cgroup 으로 제한하는 것**: CPU, 메모리, 디스크 I/O, 네트워크 대역폭, 장치 접근.

## 2. KVM 실무

```bash
# 지원 여부 확인 (결과가 0 이 아니어야 함)
egrep -c '(vmx|svm)' /proc/cpuinfo
lsmod | grep kvm

virsh list --all                       # VM 목록
virsh start|shutdown|destroy vm1       # 시작·정상 종료·강제 종료
virsh console vm1
virsh dominfo vm1
virsh autostart vm1                    # 부팅 시 자동 시작
virt-install --name vm1 --ram 2048 --disk path=/var/lib/libvirt/images/vm1.qcow2,size=20 \
             --vcpus 2 --os-variant rhel8 --network bridge=br0 --cdrom /iso/rhel8.iso
qemu-img create -f qcow2 disk.qcow2 20G
qemu-img info disk.qcow2
```

- 관리 데몬은 **libvirtd**, 설정은 `/etc/libvirt/`, 이미지는 `/var/lib/libvirt/images/`
- 디스크 형식: **qcow2**(스냅샷·씬 프로비저닝 지원) vs raw(성능 우수)

## 3. Docker 기본 명령

```bash
docker pull nginx:1.25
docker images                              # 이미지 목록
docker run -d --name web -p 8080:80 -v /host:/data nginx
        # -d 백그라운드, -p 호스트포트:컨테이너포트, -v 볼륨, -e 환경변수, --rm 종료 시 삭제
docker ps / docker ps -a                   # 실행 중 / 전체
docker stop|start|restart web
docker rm web / docker rmi nginx           # 컨테이너 / 이미지 삭제
docker exec -it web /bin/bash              # 컨테이너 안으로 진입
docker logs -f web
docker inspect web
docker build -t myapp:1.0 .
docker network ls / docker volume ls
docker system prune -a                     # 미사용 자원 정리
```

**Dockerfile 지시어**

| 지시어 | 의미 |
|---|---|
| `FROM` | 베이스 이미지 |
| `RUN` | **빌드 시점** 명령 실행(이미지 레이어 생성) |
| `COPY` / `ADD` | 파일 복사 (ADD 는 URL·압축 해제 지원) |
| `WORKDIR` | 작업 디렉터리 |
| `ENV` | 환경 변수 |
| `EXPOSE` | 사용 포트 문서화 |
| **`CMD`** | **컨테이너 실행 시** 기본 명령(덮어쓰기 가능) |
| **`ENTRYPOINT`** | 실행 시 고정 명령 |
| `VOLUME` | 마운트 지점 선언 |

> **`RUN` 은 빌드 때, `CMD` 는 실행 때** 동작한다. 또 이미지는 **레이어의 중첩**이므로 자주 바뀌는 명령을 뒤쪽에 두면 캐시 효율이 좋아진다.

**컨테이너는 상태를 저장하지 않는다**: 컨테이너를 지우면 내부 변경은 사라지므로 데이터는 **볼륨(`-v`)** 이나 바인드 마운트로 외부에 둔다.

**docker-compose**: 여러 컨테이너를 `docker-compose.yml` 로 선언하고 `docker compose up -d` 로 일괄 실행한다.

## 4. 쿠버네티스 개념

| 용어 | 의미 |
|---|---|
| **Pod** | **컨테이너 배포의 최소 단위**(1개 이상의 컨테이너 묶음) |
| **Node** | 파드가 실행되는 워커 서버 |
| **Deployment** | 파드의 **복제본 수·롤링 업데이트** 관리 |
| **Service** | 파드 집합에 대한 **고정 접근 지점·로드밸런싱** |
| ReplicaSet | 지정한 수의 파드 유지 |
| ConfigMap / Secret | 설정값 / 민감 정보 주입 |
| Namespace | 논리적 분리 |
| Ingress | 외부 HTTP 라우팅 |
| **kubelet / kube-apiserver / etcd / scheduler** | 노드 에이전트 / API 관문 / 상태 저장소 / 배치 결정 |

```bash
kubectl get pods|nodes|svc|deploy -n <namespace>
kubectl apply -f app.yaml
kubectl describe pod <name>
kubectl logs -f <pod>
kubectl exec -it <pod> -- /bin/bash
kubectl scale deploy/web --replicas=3
kubectl rollout status|undo deploy/web
```

> 쿠버네티스의 핵심은 **선언적 구성**이다. 원하는 상태를 YAML 로 선언하면 컨트롤러가 현재 상태를 그 상태로 계속 맞춘다(reconciliation).

## 5. 클러스터와 고가용성

| 유형 | 목적 |
|---|---|
| **고가용성(HA) 클러스터** | 장애 시 **페일오버**로 서비스 지속 (Pacemaker + Corosync, Keepalived) |
| **부하 분산(LB) 클러스터** | 트래픽 분산 (LVS, HAProxy, Nginx) |
| **고성능(HPC) 클러스터** | 병렬 연산 (Beowulf, MPI) |

| 용어 | 의미 |
|---|---|
| **페일오버** | 장애 노드의 역할을 대기 노드가 인계 |
| **VIP** | 서비스용 가상 IP, 활성 노드가 보유 |
| **스플릿 브레인** | 노드 간 통신 단절로 **양쪽이 서로 주 노드라고 판단**하는 상태 → **펜싱(fencing)/STONITH** 로 방지 |
| 쿼럼(quorum) | 과반수 확보로 정당성 판단 |
| **RTO / RPO** | 복구 목표 **시간** / 복구 목표 **시점(허용 데이터 손실량)** |

**로드밸런싱 알고리즘**: 라운드 로빈, 가중 라운드 로빈, 최소 연결(least connection), 해시(IP 기반 고정).

## 6. 클라우드 서비스 모델

| 모델 | 제공 범위 | 예 |
|---|---|---|
| **IaaS** | 서버·스토리지·네트워크 인프라 | EC2, GCE |
| **PaaS** | 실행 플랫폼·런타임 | Heroku, App Engine |
| **SaaS** | 완성된 소프트웨어 | Gmail, Office 365 |

배포 모델: 퍼블릭 / 프라이빗 / **하이브리드** / 멀티 클라우드.
관련 개념: **IaC**(Terraform, Ansible — 인프라를 코드로), **오토스케일링**, **CI/CD**, **마이크로서비스**.

**Ansible**: 에이전트가 필요 없고 SSH 로 동작하는 구성 관리 도구. 인벤토리(`/etc/ansible/hosts`) + 플레이북(YAML) + 멱등성이 특징이다.

## 정리

- 컨테이너는 **커널 공유 + 네임스페이스(격리) + cgroup(자원 제한)**, VM 은 게스트 OS 전체를 가상화.
- KVM 은 **전가상화·Type 1**, 관리 도구는 **virsh / virt-install**, 이미지 형식 **qcow2**.
- Docker: `run -d -p -v`, `exec -it`, `build -t`. **RUN(빌드) vs CMD(실행)**, 데이터는 **볼륨**에.
- 쿠버네티스: **Pod(최소 단위) · Deployment(복제·롤링) · Service(접근점)**, 선언적 구성.
- HA 클러스터의 **스플릿 브레인은 펜싱으로 방지**, 지표는 **RTO/RPO**.
- 클라우드 **IaaS / PaaS / SaaS**, 자동화는 **IaC(Ansible·Terraform)**.
