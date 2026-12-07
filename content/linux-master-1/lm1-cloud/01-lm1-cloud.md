---
id: lm1-cloud
title: "가상화와 클라우드 — KVM·컨테이너·클러스터"
level: advanced
minutes: 26
tags: ["KVM", "Docker", "쿠버네티스", "클러스터"]
prereq: [lm1-kernel]
summary: "가상머신과 컨테이너의 구조적 차이가 핵심 출제 포인트"
---

## 1. 가상화 분류

| 방식 | 설명 | 예 |
|---|---|---|
| **전가상화(Full)** | 게스트 OS 수정 불필요, 하드웨어 완전 에뮬레이션 | KVM, VMware ESXi |
| **반가상화(Para)** | 게스트가 가상화를 인지, 성능 유리 | Xen(PV), virtio 드라이버 |
| **하드웨어 지원** | CPU 확장 사용 | Intel **VT-x**, AMD-V |
| **컨테이너** | 커널 공유, OS 수준 격리 | Docker, LXC, podman |

| 하이퍼바이저 | 위치 | 예 |
|---|---|---|
| **Type 1(베어메탈)** | 하드웨어 위 직접 | KVM, Xen, ESXi, Hyper-V |
| Type 2(호스트형) | OS 위 | VirtualBox, VMware Workstation |

> **KVM 은 리눅스 커널 모듈**(`kvm.ko`, `kvm_intel.ko`)이라 리눅스 자체가 하이퍼바이저가 된다. 그래서 Type 1 으로 분류되지만 일반 리눅스 기능도 그대로 쓸 수 있다. 지원 여부는 `grep -E 'vmx|svm' /proc/cpuinfo` 로 확인한다.

## 2. KVM 실무

```bash
# 구성 요소: KVM(커널) + QEMU(에뮬레이션) + libvirt(관리 API)
virsh list --all
virsh start|shutdown|destroy vm1     # destroy 는 강제 종료(전원 차단)
virsh console vm1
virt-install --name vm1 --memory 2048 --vcpus 2 \
             --disk size=20 --cdrom /iso/centos.iso
virsh dumpxml vm1                    # 설정 확인
virt-manager                         # GUI
```

**저장 형식**: `qcow2`(씬 프로비저닝·스냅샷 지원, 권장) vs `raw`(성능 우수, 용량 선점)

**virtio**: 반가상화 드라이버. 디스크·네트워크에 쓰면 에뮬레이션 오버헤드를 크게 줄인다. **성능 문제의 1순위 점검 항목**이다.

## 3. 컨테이너 — VM 과의 차이

```
[ VM ]                        [ 컨테이너 ]
앱 / 라이브러리                 앱 / 라이브러리
게스트 OS (수 GB)      ←없음→
하이퍼바이저                   컨테이너 런타임
호스트 OS                      호스트 OS (커널 공유)
하드웨어                       하드웨어
```

| | 가상머신 | 컨테이너 |
|---|---|---|
| 격리 수준 | **하드웨어 수준(강함)** | 프로세스 수준 |
| 게스트 OS | 필요 | **불필요(커널 공유)** |
| 크기 | GB | **MB** |
| 부팅 | 수십 초~분 | **초 이하** |
| 오버헤드 | 있음 | **거의 없음** |
| 다른 OS 커널 | **가능**(리눅스 위 윈도우) | 불가 |
| 보안 경계 | 강함 | 상대적으로 약함 |

> **핵심 트레이드오프**: 컨테이너는 **커널을 공유**하므로 가볍고 빠르지만, 커널 취약점이 뚫리면 격리가 무너진다. 멀티테넌트처럼 신뢰 경계가 중요한 환경은 VM 또는 gVisor·Kata 같은 샌드박스 런타임을 쓴다.

**컨테이너를 떠받치는 리눅스 커널 기능**

| 기능 | 역할 |
|---|---|
| **namespace** | **격리**(PID, NET, MNT, UTS, IPC, USER, CGROUP) |
| **cgroups** | **자원 제한**(CPU, 메모리, I/O) |
| union FS | 계층형 이미지(overlayfs) |
| capabilities | 세분화된 권한 |
| seccomp | 시스템 콜 필터 |

> **namespace = 격리, cgroups = 자원 제한.** 이 구분이 시험에 자주 나온다. 둘 다 리눅스 커널 기능이므로 "도커가 새로 만든 기술"이 아니라 **기존 커널 기능을 사용하기 쉽게 포장한 것**이다.

## 4. Docker 기본

```bash
docker pull nginx:1.25
docker images
docker run -d --name web -p 8080:80 -v /data:/usr/share/nginx/html nginx
docker ps -a
docker exec -it web bash
docker logs -f web
docker stop|start|rm web
docker rmi nginx
docker build -t myapp:1.0 .
docker-compose up -d
```

**Dockerfile**

```dockerfile
FROM ubuntu:22.04
RUN apt-get update && apt-get install -y nginx
COPY ./app /var/www/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**이미지 vs 컨테이너**: 이미지는 **읽기 전용 템플릿**, 컨테이너는 그 위에 쓰기 계층을 얹은 **실행 인스턴스**다. 컨테이너를 지우면 쓰기 계층이 사라지므로 **데이터는 볼륨(`-v`)으로 외부에 보존**해야 한다.

**podman**: 데몬 없이(daemonless) 동작하고 루트리스 실행을 지원하는 레드햇 계열 대안. 명령이 docker 와 거의 호환된다.

## 5. 오케스트레이션 — 쿠버네티스

| 개념 | 설명 |
|---|---|
| **Pod** | **배포 최소 단위**(컨테이너 1개 이상, 네트워크·볼륨 공유) |
| ReplicaSet | Pod 복제 수 유지 |
| **Deployment** | 롤링 업데이트·롤백 관리 |
| **Service** | 고정 접근점(ClusterIP/NodePort/LoadBalancer) |
| Ingress | L7 라우팅 |
| ConfigMap / Secret | 설정 / 민감 정보 |
| Namespace | 논리적 분리 |
| PV / PVC | 영구 스토리지 |

**구조**: 컨트롤 플레인(API 서버, etcd, 스케줄러, 컨트롤러 매니저) + 워커 노드(kubelet, kube-proxy, 컨테이너 런타임)

> **Pod 이 컨테이너가 아니라 최소 단위**인 이유: 사이드카 패턴(로그 수집기, 프록시)처럼 밀접하게 협력하는 컨테이너들이 같은 네트워크 네임스페이스와 볼륨을 공유해야 하기 때문이다. 자주 출제되는 개념이다.

## 6. 고가용성 클러스터

| 유형 | 목적 |
|---|---|
| **HA(고가용성)** | 장애 시 자동 절체(failover) |
| **로드밸런싱** | 부하 분산 |
| **HPC** | 고성능 병렬 연산(Beowulf) |

**구성 요소**: Pacemaker(자원 관리), Corosync(클러스터 통신), **VIP**(가상 IP 이동), 공유 스토리지(SAN/GFS2)

**LVS(Linux Virtual Server)**: L4 로드밸런서. 커널 내장(IPVS). 스케줄링 알고리즘 — RR, WRR, LC(최소 연결), WLC.
**Keepalived**: VRRP 로 VIP 를 이중화.

> **스플릿 브레인(split-brain)**: 노드 간 통신이 끊겨 양쪽 모두 자신이 주 노드라고 판단하는 상황. 공유 스토리지에 동시에 쓰면 데이터가 파손된다. **쿼럼(과반수)** 과 **펜싱/STONITH**(문제 노드 강제 차단)로 방지한다.

## 7. 클라우드 개념

| 모델 | 제공 범위 | 예 |
|---|---|---|
| **IaaS** | 가상 인프라 | EC2, GCE |
| **PaaS** | 실행 플랫폼 | Heroku, App Engine |
| **SaaS** | 완성 서비스 | Gmail, Salesforce |

배포 형태: 퍼블릭 / 프라이빗 / **하이브리드** / 멀티클라우드

**IaC(Infrastructure as Code)**: Terraform(프로비저닝), Ansible(구성 관리·에이전트 불필요, SSH 기반), Puppet/Chef.

## 정리

- **Type 1(KVM·Xen·ESXi)** vs Type 2(VirtualBox). KVM 은 **커널 모듈**.
- 성능 문제는 **virtio 드라이버** 적용 여부를 먼저 확인.
- 컨테이너는 **커널을 공유**해 가볍지만 격리가 VM 보다 약하다.
- **namespace = 격리, cgroups = 자원 제한** — 도커의 기반은 커널 기능이다.
- 이미지는 읽기 전용 템플릿, 데이터는 **볼륨으로 외부 보존**.
- 쿠버네티스의 배포 최소 단위는 컨테이너가 아니라 **Pod**.
- HA 클러스터는 **쿼럼 + 펜싱**으로 스플릿 브레인을 막는다.
- IaaS / PaaS / SaaS 구분과 IaC 도구(Terraform, Ansible).
