---
id: ep-network
title: "네트워크·IPC 서술형"
level: advanced
minutes: 26
tags: ["소켓", "TCP/UDP", "IPC", "프로토콜"]
prereq: [ep-c]
summary: "소켓 절차 순서와 IPC 선택 근거를 문장으로 쓸 수 있어야 한다"
---

## 1. TCP 소켓 통신 절차 — 순서 암기

<figure><svg viewBox="0 0 380 305" class="fig" role="img" aria-label="TCP 소켓 흐름" style="max-width:380px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="90" y="22" text-anchor="middle" class="b">서버</text><text x="290" y="22" text-anchor="middle" class="b">클라이언트</text><line class="w dash" x1="190" y1="8" x2="190" y2="300"/><rect class="bx " x="30" y="40" width="120" height="30" rx="7"/><text class="bt " x="90" y="60" text-anchor="middle">socket()</text><line class="ar " x1="90" y1="70" x2="90" y2="83" marker-end="url(#ah)"/><rect class="bx hi" x="30" y="85" width="120" height="30" rx="7"/><text class="bt " x="90" y="105" text-anchor="middle">bind()</text><line class="ar " x1="90" y1="115" x2="90" y2="128" marker-end="url(#ah)"/><rect class="bx hi" x="30" y="130" width="120" height="30" rx="7"/><text class="bt " x="90" y="150" text-anchor="middle">listen()</text><line class="ar " x1="90" y1="160" x2="90" y2="173" marker-end="url(#ah)"/><rect class="bx hi" x="30" y="175" width="120" height="30" rx="7"/><text class="bt " x="90" y="195" text-anchor="middle">accept()</text><line class="ar " x1="90" y1="205" x2="90" y2="218" marker-end="url(#ah)"/><rect class="bx " x="30" y="220" width="120" height="30" rx="7"/><text class="bt " x="90" y="240" text-anchor="middle">read()/write()</text><line class="ar " x1="90" y1="250" x2="90" y2="263" marker-end="url(#ah)"/><rect class="bx " x="30" y="265" width="120" height="30" rx="7"/><text class="bt " x="90" y="285" text-anchor="middle">close()</text><rect class="bx " x="230" y="85" width="120" height="30" rx="7"/><text class="bt " x="290" y="105" text-anchor="middle">socket()</text><rect class="bx hi" x="230" y="175" width="120" height="30" rx="7"/><text class="bt " x="290" y="195" text-anchor="middle">connect()</text><rect class="bx " x="230" y="220" width="120" height="30" rx="7"/><text class="bt " x="290" y="240" text-anchor="middle">read()/write()</text><rect class="bx " x="230" y="265" width="120" height="30" rx="7"/><text class="bt " x="290" y="285" text-anchor="middle">close()</text><line class="ar " x1="290" y1="115" x2="290" y2="173" marker-end="url(#ah)"/><line class="ar " x1="290" y1="205" x2="290" y2="218" marker-end="url(#ah)"/><line class="ar " x1="290" y1="250" x2="290" y2="263" marker-end="url(#ah)"/><line class="ar " x1="230" y1="190" x2="152" y2="190" marker-end="url(#ah)"/><text x="190" y="184" text-anchor="middle" class="sm">3-way</text><line class="ar" x1="153" y1="235" x2="227" y2="235" marker-end="url(#ah)" marker-start="url(#ah)"/></svg><figcaption>TCP 소켓 흐름. 서버만 bind → listen → accept 를 거치고, 클라이언트는 connect 로 연결을 요청한다. connect ↔ accept 사이에서 3-Way Handshake 가 일어난다.</figcaption></figure>

**서버**

```
socket()  → bind()  → listen()  → accept()  → read/write()  → close()
소켓생성   주소할당   대기큐생성   연결수락      데이터        종료
```

**클라이언트**

```
socket()  → connect()  → read/write()  → close()
```

**UDP** (연결 없음)

```
서버:     socket() → bind() → recvfrom() / sendto() → close()
클라이언트: socket() → sendto() / recvfrom() → close()
```

> **UDP 에는 `listen`·`accept`·`connect` 가 없다**(단, UDP 에서도 `connect` 를 호출해 목적지를 고정할 수는 있다). 이 차이가 서술형·순서형으로 자주 나온다.

**3-way 핸드셰이크**: SYN → SYN+ACK → ACK
**4-way 종료**: FIN → ACK → FIN → ACK (**TIME_WAIT** 상태 존재)

> **TIME_WAIT 이 필요한 이유**: 마지막 ACK 가 유실되면 상대가 FIN 을 재전송하는데, 소켓이 즉시 닫히면 응답할 수 없다. 또 이전 연결의 지연 패킷이 새 연결에 섞이는 것을 막는다. 서버 재시작 시 "Address already in use" 가 뜨는 원인이며, `SO_REUSEADDR` 옵션으로 해결한다 — 실무형 단골이다.

## 2. TCP vs UDP 비교

| 항목 | TCP | UDP |
|---|---|---|
| 연결 | 연결형(핸드셰이크) | 비연결형 |
| 신뢰성 | **재전송·순서 보장·중복 제거** | 없음 |
| 흐름 제어 | 슬라이딩 윈도우 | 없음 |
| 혼잡 제어 | 있음 | 없음 |
| 헤더 | 20바이트+ | **8바이트** |
| 속도·지연 | 느림 | **빠름** |
| 브로드캐스트 | 불가 | **가능** |
| 용도 | HTTP, SSH, 파일 전송 | DNS, DHCP, 스트리밍, 센서 데이터 |

> **임베디드에서 UDP 를 선호하는 경우**: 센서 데이터처럼 **최신 값이 중요하고 과거 값은 무의미**할 때. TCP 는 재전송하느라 오래된 데이터를 붙들고 지연을 키운다. 또 헤더가 작고 연결 상태를 유지하지 않아 메모리가 적게 든다.

**3-Way / 4-Way Handshake (2025 기출)**

<figure><svg viewBox="0 0 520 300" class="fig" role="img" aria-label="TCP 3-Way / 4-Way Handshake" style="max-width:520px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="80" y="20" text-anchor="middle" class="b">클라이언트</text><text x="440" y="20" text-anchor="middle" class="b">서버</text><line class="w" x1="80" y1="28" x2="80" y2="290"/><line class="w" x1="440" y1="28" x2="440" y2="290"/><line class="ar " x1="80" y1="45" x2="438" y2="75" marker-end="url(#ah)"/><text x="260" y="50" text-anchor="middle" class="sm">SYN  seq = x</text><line class="ar " x1="440" y1="90" x2="82" y2="120" marker-end="url(#ah)"/><text x="260" y="96" text-anchor="middle" class="sm hlt">SYN+ACK  seq = y, ack = x+1</text><line class="ar " x1="80" y1="135" x2="438" y2="160" marker-end="url(#ah)"/><text x="260" y="140" text-anchor="middle" class="sm hlt">ACK  ack = y+1</text><text x="260" y="180" text-anchor="middle" class="sm">— 연결 수립(3-Way) / 해제는 4-Way —</text><line class="ar " x1="80" y1="195" x2="438" y2="210" marker-end="url(#ah)"/><text x="260" y="197" text-anchor="middle" class="sm">FIN</text><line class="ar " x1="440" y1="220" x2="82" y2="235" marker-end="url(#ah)"/><text x="260" y="222" text-anchor="middle" class="sm">ACK</text><line class="ar " x1="440" y1="248" x2="82" y2="263" marker-end="url(#ah)"/><text x="260" y="250" text-anchor="middle" class="sm">FIN</text><line class="ar " x1="80" y1="272" x2="438" y2="287" marker-end="url(#ah)"/><text x="260" y="275" text-anchor="middle" class="sm">ACK</text></svg><figcaption>연결: SYN → SYN+ACK → ACK. 응답의 ack 번호는 <b>받은 seq + 1</b>. 해제: FIN → ACK → FIN → ACK (양쪽이 각자 FIN 을 보내므로 4단계).</figcaption></figure>

> 2025 기출 빈칸: "받은 시퀀스 번호에 ( **1** ) 을 더해 응답 … 연결 해제 시에는 ( **4-Way** ) Handshake". seq 는 내가 보내는 바이트의 번호, ack 는 "다음에 받을 번호" 라서 +1 이다.

## 3. 임베디드 통신 프로토콜

| 프로토콜 | 계층 | 특징 |
|---|---|---|
| **MQTT** | 응용(TCP) | **발행/구독**, 브로커 경유, 저대역폭·QoS 0/1/2 |
| CoAP | 응용(UDP) | REST 유사, 초경량, 관측(observe) |
| HTTP/REST | 응용(TCP) | 범용, 오버헤드 큼 |
| **Modbus** | 응용 | 산업 표준, RTU(시리얼)/TCP |
| **CAN** | 링크/물리 | **차량용**, 다중 마스터, 우선순위 중재, 차동 신호 |
| LoRaWAN | 물리/MAC | 장거리·저전력·저속 |
| Zigbee/BLE | | 근거리 저전력 |

**CAN 의 핵심 특징 (서술 포인트)**

- **차동 신호(CAN_H/CAN_L)** → 잡음에 강함(차량 환경)
- **비파괴 중재(CSMA/CR)**: ID 가 작을수록 우선순위 높음. 충돌 시 낮은 우선순위가 물러나고 **높은 우선순위 프레임은 손상 없이 전송을 계속**한다
- 메시지 기반(주소가 아니라 **ID 로 식별**) → 노드 추가가 쉬움
- 오류 검출·자동 재전송, 버스 오프 상태

**MQTT QoS**

| QoS | 보장 | 방식 |
|---|---|---|
| 0 | 최대 1회(at most once) | 그냥 보냄 |
| 1 | 최소 1회(at least once) | PUBACK, **중복 가능** |
| 2 | 정확히 1회(exactly once) | 4단계 핸드셰이크, 느림 |

## 4. IPC 기법 비교 — 최빈출

| 기법 | 방향 | 관계 | 속도 | 특징 |
|---|---|---|---|---|
| **파이프** | 단방향 | 부모-자식 | 중간 | 가장 단순 |
| **named 파이프(FIFO)** | 단방향 | **무관한 프로세스** | 중간 | 파일시스템에 존재 |
| **메시지 큐** | 양방향 | 무관 | 중간 | **타입별 선택 수신**, 경계 보존 |
| **공유 메모리** | 양방향 | 무관 | **가장 빠름** | **동기화 별도 필요** |
| **세마포어** | — | — | — | 동기화 전용 |
| 시그널 | 단방향 | — | 빠름 | 정보량 극히 적음 |
| 소켓 | 양방향 | **네트워크 가능** | 느림 | 유일하게 원격 지원 |

> **공유 메모리가 가장 빠른 이유**: 다른 기법들은 커널을 거쳐 **복사가 2회**(사용자→커널→사용자) 일어나지만, 공유 메모리는 **같은 물리 메모리를 두 프로세스의 주소 공간에 매핑**해 복사가 없다. 대신 **동시 접근 제어를 직접 해야 하므로 세마포어와 짝을 이뤄 사용**한다. 이 서술이 그대로 정답이다.

**선택 기준 문장**

```
- 부모-자식 간 단순 전달 → 파이프
- 무관한 프로세스 간 간단한 전달 → FIFO
- 메시지 경계와 우선순위가 필요 → 메시지 큐
- 대용량·고속 데이터 공유 → 공유 메모리 + 세마포어
- 다른 장비와 통신 → 소켓
```

## 5. 소켓 옵션과 실무 이슈

| 옵션 | 용도 |
|---|---|
| `SO_REUSEADDR` | TIME_WAIT 상태 포트 재사용 |
| `SO_KEEPALIVE` | 연결 생존 확인 |
| `TCP_NODELAY` | **Nagle 알고리즘 비활성**(지연 감소) |
| `SO_RCVTIMEO/SNDTIMEO` | 타임아웃 |
| `SO_RCVBUF/SNDBUF` | 버퍼 크기 |

> **Nagle 알고리즘**: 작은 패킷을 모아서 보내 대역폭을 아끼지만 **지연이 커진다**. 실시간 제어나 대화형 통신에서는 `TCP_NODELAY` 로 끈다. "작은 데이터를 자주 보내는데 응답이 느리다"는 증상의 원인으로 자주 출제된다.

**부분 수신 문제**: TCP 는 **스트림**이라 `read()` 가 요청한 크기보다 적게 반환할 수 있다. 반드시 **루프를 돌며 필요한 만큼 모아야** 한다.

```c
int recv_all(int fd, void *buf, int len) {
    int total = 0;
    while (total < len) {
        int n = recv(fd, (char*)buf + total, len - total, 0);
        if (n <= 0) return n;      // 오류 또는 연결 종료
        total += n;
    }
    return total;
}
```

> **TCP 는 메시지 경계를 보존하지 않는다.** 두 번 보낸 데이터가 한 번에 읽히거나 그 반대일 수 있다. 그래서 **길이 헤더나 구분자로 경계를 직접 정의**해야 한다. UDP 는 데이터그램 단위라 경계가 보존된다 — 이 대비가 서술형으로 자주 나온다.

## 6. 다중 접속 처리

| 방식 | 특징 |
|---|---|
| 프로세스/스레드 per 연결 | 단순, 접속 수 증가 시 자원 부담 |
| **select/poll** | 다중 감시, 감시 대상 수에 비례해 성능 저하 |
| **epoll**(리눅스) / kqueue | 이벤트 기반, **대규모 접속에 효율적** |
| 비동기 I/O | 콜백 기반 |

> select 는 매 호출마다 전체 디스크립터 집합을 커널로 복사·순회하므로 $O(n)$ 이다. epoll 은 관심 목록을 커널에 등록해 두고 **준비된 것만** 돌려주어 $O(1)$ 에 가깝다.

## 7. 바이트 순서와 데이터 표현

```c
htons() / htonl()   // host → network (빅엔디안)
ntohs() / ntohl()   // network → host
```

> **네트워크 바이트 순서는 빅엔디안**이다. x86·ARM 은 대개 리틀엔디안이므로 변환이 필요하다. 이를 빠뜨리면 포트 번호나 길이 필드가 엉뚱한 값이 되어 **한쪽 아키텍처에서만 동작하는 버그**가 된다.

**구조체 직접 전송의 위험**: 패딩·정렬·엔디안이 플랫폼마다 달라 이식성이 없다. **직렬화(serialization)** 를 명시적으로 구현하거나 `#pragma pack` 을 쓰되 엔디안 변환을 반드시 함께 처리한다.

## 정리

- TCP 서버: **socket → bind → listen → accept → read/write → close**. UDP 는 listen/accept 없음.
- **TIME_WAIT** 은 마지막 ACK 유실 대비 + 지연 패킷 격리. `SO_REUSEADDR` 로 우회.
- 센서 데이터처럼 최신 값이 중요하면 **UDP** 가 유리하다.
- CAN 은 **차동 신호 + ID 기반 비파괴 중재**.
- **공유 메모리가 가장 빠른 이유는 커널 경유 복사가 없기 때문**, 대신 세마포어로 동기화.
- **TCP 는 메시지 경계가 없다** → 길이 헤더/구분자 + 루프 수신.
- 작은 데이터의 지연 문제는 **Nagle**(`TCP_NODELAY`).
- 네트워크 바이트 순서는 **빅엔디안**, `htons/htonl` 필수.
