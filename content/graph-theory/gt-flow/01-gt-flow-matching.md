---
id: gt-flow-matching
title: "네트워크 플로우와 매칭"
level: advanced
minutes: 38
tags: ["최대유량", "최소컷", "이분매칭", "쾨니그"]
prereq: [gt-shortest-path]
summary: "최대유량-최소컷 정리 하나가 놀랍도록 많은 문제를 푼다"
---

> 유량 문제는 "파이프에 물을 얼마나 흘릴 수 있는가"로 보이지만, 실제 위력은 **겉보기에 무관한 문제들을 유량으로 환원**할 수 있다는 데 있다. 매칭·프로젝트 선택·이미지 분할이 전부 같은 알고리즘으로 풀린다.

## 문제 정의

방향 그래프의 각 간선에 **용량** $c(u,v)\ge0$ 이 붙어 있고, 물이 나오는 **소스(source)** $s$ 와 빠져나가는 **싱크(sink)** $t$ 가 지정되어 있다. 수도관 망에서 얼마나 많은 물을 보낼 수 있는지를 묻는 것이다.

**유량(flow)** $f$ 는 각 간선에 실제로 흐르는 양이며 두 조건을 만족한다.

$$0\le f(u,v)\le c(u,v) \qquad \text{(용량 제약)}$$
$$\sum_{u}f(u,v)=\sum_{w}f(v,w) \quad \forall v\ne s,t \qquad \text{(유량 보존)}$$

**유량 보존**이란 소스와 싱크를 뺀 모든 지점에서 들어온 만큼 나가야 한다는 뜻이다. 중간에서 물이 새거나 솟아나지 않는다는 조건이다.

**목표**: $|f|=\sum_v f(s,v)$ 최대화.

## 최대유량-최소컷 정리

$$\boxed{\max|f| = \min\text{cut}}$$

**컷(cut)**: 소스 쪽 $S$ 와 싱크 쪽 $T$ 로 정점을 가른 뒤, $S$ 에서 $T$ 로 건너가는 간선들의 용량을 모두 더한 값이다. 그 간선들을 전부 잘라 내면 물이 아예 못 가므로, 어떤 컷이든 "여기가 최대 병목일 수 있다"는 상한이 된다.

> **직관**: 병목이 곧 한계다. 어떤 컷도 유량의 상한이므로 $\max f\le\min\text{cut}$ (약쌍대성)이고, 등호가 성립한다는 것이 정리의 내용(강쌍대성)이다.

이것은 **LP 쌍대성의 특수한 경우**다. 최대유량 문제의 LP 쌍대가 최소컷 문제이며, 앞서 최적화 이론에서 본 강쌍대성이 여기서 조합적 형태로 나타난다.

## 알고리즘

### 포드-풀커슨 / 에드몬드-카프

**잔여 그래프**에서 증가 경로(augmenting path)를 찾아 유량을 늘린다.

$$c_f(u,v)=c(u,v)-f(u,v), \qquad \text{역방향 간선 } c_f(v,u)=f(u,v)$$

**잔여 그래프(residual graph)** 란 "아직 더 흘릴 수 있는 여지"만 남겨 놓은 그래프다. 용량 10 에 6 이 흐르고 있으면 앞으로 4 만 더 갈 수 있으므로 잔여 용량이 4 다. **증가 경로**란 그 여지를 따라 $s$ 에서 $t$ 까지 이어지는 길이며, 그런 길이 있는 한 유량을 더 늘릴 수 있다.

**역방향 간선이 핵심**이다. 이미 6 이 흐르고 있다면 반대 방향으로 6 만큼 "되돌릴" 여지가 있다는 뜻인데, 이것이 앞서 잘못 보낸 물길을 취소하고 다시 배분할 여지를 준다. 탐욕적으로 아무 길이나 골라도 최적에 도달할 수 있는 이유가 이 취소 기능이다.

| 알고리즘 | 경로 선택 | 복잡도 |
|---|---|---|
| 포드-풀커슨 | 아무 경로 (DFS) | $O(m\cdot\|f\|)$ — 무리수 용량이면 종료 안 할 수도 |
| **에드몬드-카프** | **BFS (최단 경로)** | $O(nm^2)$ |
| **디닉(Dinic)** | BFS 로 거리 층을 매긴 **레벨 그래프**를 만들어 한 층씩만 전진하도록 제한한 뒤, 그 안에서 더는 길이 없을 때까지 한꺼번에 흘리는(**블로킹 유량**) 방식. 경로를 하나씩 찾는 대신 한 라운드에 여러 개를 처리한다 | $O(n^2m)$, **이분그래프에서 $O(m\sqrt n)$** |
| Push-Relabel | 국소적 밀어내기 | $O(n^3)$ |

**실무에서는 디닉**을 쓴다. 이론 복잡도보다 훨씬 빠르게 동작하며, 단위 용량 그래프에서는 특히 효율적이다.

### 최소컷 복원

최대유량을 구한 뒤 **잔여 그래프에서 $s$ 로부터 아직 도달 가능한 정점들을 모으면 그것이 $S$** 다. 더 갈 수 없다는 것은 경계의 간선들이 전부 꽉 찼다는 뜻이므로, 그 $S\to T$ 간선들이 곧 최소컷이자 실제 병목 지점이다. 유량 값뿐 아니라 **어디가 병목인지**까지 알려 준다는 점이 실무에서 중요하다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<marker id="gtfs" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="gtft" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker>
<circle cx="80" cy="90" r="18" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.8"/><text x="80" y="94" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">s</text>
<circle cx="250" cy="50" r="16" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.5"/>
<circle cx="250" cy="130" r="16" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.5"/>
<circle cx="420" cy="90" r="18" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.8"/><text x="420" y="94" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">t</text>
<line x1="98" y1="84" x2="234" y2="54" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#gtfs)"/>
<line x1="98" y1="96" x2="234" y2="126" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#gtfs)"/>
<line x1="266" y1="54" x2="402" y2="84" stroke="#D6455D" stroke-width="2.6" marker-end="url(#gtft)"/>
<line x1="266" y1="126" x2="402" y2="96" stroke="#D6455D" stroke-width="2.6" marker-end="url(#gtft)"/>
<text x="330" y="48" font-size="11" font-weight="700" fill="#D6455D">최소컷 = 병목</text>
<rect x="500" y="50" width="160" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="580" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">최대유량</text><text x="580" y="97" text-anchor="middle" font-size="10" fill="#8A4B12">= 최소컷</text>
<text x="340" y="168" text-anchor="middle" font-size="11" fill="#22303C">보낼 수 있는 양의 한계가 곧 가장 좁은 절단</text>
<text x="340" y="190" text-anchor="middle" font-size="10.5" fill="#5E6B78">LP 쌍대성의 조합적 형태. 잔여의 역방향 간선이 이전 선택을 취소</text>
</svg>
<figcaption>최대유량은 최소컷과 같다. 보낼 수 있는 양의 한계가 가장 좁은 절단의 용량이다. 잔여 그래프의 역방향 간선이 이미 보낸 유량을 되돌릴 수 있게 해 주고, 이 등식이 LP 쌍대성의 조합적 형태다.</figcaption>
</figure>



## 이분 매칭

**매칭(matching)** 이란 **서로 끝점을 공유하지 않는 간선들의 집합**이다. 이분그래프 $G=(X\cup Y, E)$ 에서 구하면 "구직자와 일자리를 짝지어 최대한 많이 성사시키기", "학생과 기숙사 방 배정"처럼 한 사람이 한 자리만 갖도록 짝짓는 문제가 된다.

### 유량으로의 환원

$$s\to X \text{ (용량 1)}, \quad X\to Y \text{ (용량 1)}, \quad Y\to t \text{ (용량 1)}$$

**최대유량 = 최대 매칭**이 된다. 용량이 전부 1 이므로 $X$ 의 각 정점에는 최대 한 단위만 들어가고 $Y$ 의 각 정점에서도 한 단위만 나갈 수 있어, "한 사람이 한 자리"라는 조건이 자동으로 강제되기 때문이다. 유량 한 단위가 곧 성사된 짝 하나다.

디닉으로 $O(m\sqrt n)$ — 홉크로프트-카프 알고리즘과 같은 복잡도다.

### 쾨니그 정리 (이분그래프)

$$\text{최대 매칭} = \text{최소 정점 커버}$$

일반 그래프에서 최소 정점 커버는 NP-난해인데, **이분그래프에서는 다항시간**이다.

여기에 앞 장의 보완 관계를 더하면

$$\text{최대 독립집합} = n - \text{최대 매칭}$$

**이분성이라는 구조 하나가 NP-난해 문제를 다항시간으로 만든다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">이분 매칭</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">유량으로 환원</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">쾨니그</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">최대 매칭 = 최소 커버</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">홀의 정리</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">이웃이 집합보다 적지 않음</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">이분그래프에서는 정점 커버·독립집합까지 다항시간</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">일반 그래프의 같은 문제는 NP-난해. 구조가 복잡도를 가른다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">디닉은 일반 O(n^2 m), 이분에서 O(m sqrt(n))</text>
</svg>
<figcaption>이분 매칭은 소스·싱크를 붙인 유량으로 환원된다. 쾨니그 정리로 최소 정점 커버와 최대 독립집합까지 다항시간에 풀리고, 홀의 정리는 완전 매칭의 필요충분 조건이다. 일반 그래프에서는 같은 문제가 NP-난해다.</figcaption>
</figure>

**

### 홀의 결혼 정리

$$X \text{ 를 완전히 매칭 가능} \iff \forall S\subseteq X: |N(S)|\ge|S|$$

$N(S)$ 는 $S$ 의 정점들과 이어진 상대편 정점들의 집합이다. **"어느 무리를 떼어 봐도 그들이 갈 수 있는 자리가 인원수만큼은 있어야 한다"** 는 뜻이다. 남자 3명이 모두 같은 여자 1명만 원한다면 그 셋을 동시에 짝지을 수 없는 것과 같다. 매칭이 불가능함을 증명할 때는 이런 반례 집합 $S$ 하나만 제시하면 된다.

## 유량 문제의 변형

| 변형 | 처리 |
|---|---|
| 정점 용량 | 용량은 간선에만 매길 수 있으므로, 정점을 $v_{in}$ 과 $v_{out}$ 둘로 쪼개고 그 사이를 잇는 간선에 정점 용량을 준다. 그 정점을 지나는 모든 유량이 이 간선을 통과하게 되어 제한이 걸린다 |
| 다중 소스/싱크 | 슈퍼 소스·슈퍼 싱크 추가 |
| 무방향 간선 | 양방향 간선 각각 용량 부여 |
| **최소 비용 최대 유량** | SPFA/다익스트라로 최소 비용 증가 경로 선택 |
| 하한이 있는 유량 | 순환 유량으로 변환 |

**최소 비용 최대 유량(MCMF)** 은 흘릴 수 있는 최대량은 그대로 채우되, 그 방법이 여럿일 때 비용이 가장 싼 것을 고른다. 이것이 **할당 문제(assignment problem)**, 즉 $n$명을 $n$개 작업에 배정하되 사람마다 작업마다 다른 비용의 총합을 최소화하는 문제를 그대로 푼다. 헝가리안 알고리즘과 같은 답을 준다.

## 유량으로 환원되는 놀라운 문제들

### 프로젝트 선택 (최대 가중 폐포)

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">프로젝트 선택</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">이득 − 선행 비용</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">이미지 분할</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">전경/배경 컷</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">멩거</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">서로소 경로 = 분리집합</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">닫힌 형태가 아닌 문제들이 최소컷 한 방으로 풀린다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">우회로 k 개 = 끊으려면 k 개. 네트워크 강건성의 정량화</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">k-연결이면 정점 k-1 개가 죽어도 연결이 유지된다</text>
</svg>
<figcaption>프로젝트 선택과 이미지 분할은 최소컷으로 환원되는 대표 응용이다. 멩거 정리는 서로소 경로의 최대 개수와 최소 분리 집합의 크기가 같음을 말해, 우회로가 몇 개인지를 강건성의 숫자로 바꾼다.</figcaption>
</figure>



각 프로젝트에 이익, 각 장비에 비용, 프로젝트는 특정 장비를 요구한다. 최대 순이익은?

$$s\to\text{이익 프로젝트 (이익만큼 용량)}, \quad \text{장비}\to t \text{ (비용만큼)}, \quad \text{의존 간선} \to \infty$$

$$\text{최대 순이익} = \sum\text{이익} - \text{최소컷}$$

**"무한 용량 간선은 최소컷에 절대 포함될 수 없다"** 는 성질이 열쇠다. 프로젝트를 고르면서(소스 쪽에 남기면서) 그것이 요구하는 장비를 안 사는(싱크 쪽에 남기는) 선택을 하면 그 무한 간선이 컷에 걸려 비용이 무한이 되므로, 그런 조합은 자동으로 배제된다. 이렇게 **"A 를 고르면 B 도 반드시"** 라는 의존 관계가 무한 용량으로 강제된다.

### 이미지 분할 (Graph Cut)

픽셀을 전경/배경으로 나눈다. 각 픽셀의 전경/배경 선호도를 $s$/$t$ 간선으로, 인접 픽셀의 유사도를 간선으로 두면 **최소컷이 최적 분할**이다.

$$E(\text{labeling})=\sum_p D_p(\ell_p)+\sum_{(p,q)}V_{pq}(\ell_p,\ell_q)$$

앞항 $D_p$ 는 "이 픽셀 색깔로 보아 전경/배경 중 어느 쪽이 그럴듯한가", 뒷항 $V_{pq}$ 는 "이웃한 픽셀끼리는 웬만하면 같은 라벨이어야 한다"는 매끄러움 조건이다. 컷이 이 둘을 동시에 반영한다. 소스/싱크로 가는 간선을 자르는 것이 라벨 선택의 대가이고, 픽셀 사이 간선을 자르는 것이 경계를 긋는 대가다.

이 에너지가 **서브모듈러(submodular)** 하면, 즉 "같은 라벨을 주는 편이 손해가 아니다"라는 조건을 만족하면 최소컷으로 **전역 최적**을 구할 수 있다. 보통은 라벨 조합이 $2^{\text{픽셀 수}}$ 가지라 손댈 수 없는 문제인데도 그렇다. 컴퓨터 비전의 고전적 성과다.

### 그 밖의 환원

- **이분 그래프의 최대 독립집합** (쾨니그)
- **DAG 최소 경로 덮개** = $n$ − 이분 매칭
- **스케줄링**: 작업-시간 슬롯 매칭
- **네트워크 신뢰도**: 간선 연결도 = 최소컷 (멩거 정리)

## 멩거 정리

$$\text{서로소 경로의 최대 개수} = \text{최소 분리 집합의 크기}$$

- 간선 버전: 간선 서로소 경로 수 = 최소 간선 컷 (단위 용량 최대유량)
- 정점 버전: 정점 서로소 경로 수 = 최소 정점 컷 (정점 분할로 환원)

**서로소 경로**란 서로 겹치지 않는 별개의 경로들이고, **분리 집합**이란 그것들을 전부 끊으려면 제거해야 하는 정점(또는 간선)들이다. 멩거 정리는 "우회로가 $k$ 개 있다"와 "끊으려면 $k$ 개를 없애야 한다"가 같은 말임을 보증한다. **네트워크 강건성의 정량화**이며, $k$-연결 그래프는 정점 $k-1$ 개가 죽어도 연결이 유지된다.

## 정리

- **최대유량 = 최소컷** — LP 쌍대성의 조합적 형태. 병목이 곧 한계다.
- 잔여 그래프의 **역방향 간선**이 이전 선택을 취소할 수 있게 해준다.
- 실무 알고리즘은 **디닉**($O(n^2m)$, 이분그래프에서 $O(m\sqrt n)$).
- 이분 매칭은 유량으로 환원되며, **쾨니그 정리**로 최소 정점 커버·최대 독립집합까지 다항시간에 풀린다.
- **홀의 정리**: 완전 매칭 ⟺ 모든 $S$ 에 대해 $|N(S)|\ge|S|$.
- 프로젝트 선택·이미지 분할이 **최소컷으로 환원**된다 — 유량의 진짜 위력.
- 멩거 정리가 서로소 경로 수와 최소 컷을 연결해 네트워크 강건성을 정량화한다.
- 잔여 용량은 앞으로 더 보낼 수 있는 양, 역방향은 이미 보낸 양을 되돌릴 여지다.
- 실무 유량 알고리즘은 디닉. 단위 용량·이분 그래프에서 특히 빠르다.
