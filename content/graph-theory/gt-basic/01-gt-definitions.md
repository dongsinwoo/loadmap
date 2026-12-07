---
id: gt-definitions
title: "그래프의 정의와 표현"
level: basic
minutes: 34
tags: ["그래프", "차수", "인접행렬"]
summary: "관계를 점과 선으로 환원하면 무엇을 얻는가"
---

> 그래프는 **"대상들 사이의 관계"만 남기고 나머지를 전부 버린 모델

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="180" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="130" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">지도 · SNS</text><text x="130" y="87" text-anchor="middle" font-size="10" fill="#22303C">거리·속성 버림</text>
<rect x="250" y="40" width="180" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">G=(V,E)</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">관계만 남김</text>
<rect x="460" y="40" width="180" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="550" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">알고리즘</text><text x="550" y="87" text-anchor="middle" font-size="10" fill="#166B3A">최단경로 · 커뮤니티</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">대상은 점, 관계는 선. n=|V|, m=|E| 가 복잡도 눈금</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">실제 그래프는 거의 항상 희소. 평균 친구 수백, 사용자는 수억</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">희소면 인접리스트 O(n+m). 인접행렬은 조밀하거나 대수에 쓸 때</text>
</svg>
<figcaption>그래프는 대상 사이의 관계만 남긴 모델이다. 지도에서 모양을 버리면 최단경로가 되고, SNS에서 속성을 버리면 커뮤니티 탐지가 된다. 실제 네트워크는 거의 항상 희소해서 인접리스트가 기본이다.</figcaption>
</figure>

**이다. 지도에서 거리와 모양을 버리고 연결만 남기면 최단경로 문제가 되고, SNS 에서 사람의 속성을 버리고 친구 관계만 남기면 커뮤니티 탐지 문제가 된다.

## 정의

$$G=(V,E), \qquad V=\text{정점 집합}, \quad E\subseteq V\times V=\text{간선 집합}$$

여기서 **정점(vertex, 노드)** 은 대상 하나하나(사람, 도시, 웹페이지)이고 **간선(edge)** 은 둘 사이의 관계(친구, 도로, 링크)다. $|V|=n$, $|E|=m$ 으로 쓰는 것이 관례이며, 알고리즘 복잡도를 이 둘로 표현한다.

### 종류

| 구분 | 종류 |
|---|---|
| 방향 | 무방향(undirected) / 방향(directed) |
| 가중치 | 비가중 / 가중(weighted) |
| 다중간선·자기루프 | 단순(simple) / 다중(multigraph) |
| 밀도 | **희소(sparse)** $m=O(n)$ / 조밀(dense) $m=O(n^2)$ |

**방향 그래프**는 관계에 방향이 있는 경우다(팔로우, 일방통행). **다중간선**은 같은 두 점을 잇는 간선이 여럿인 것(도시 사이의 여러 노선), **자기루프**는 자기 자신으로 돌아오는 간선이며, 이 둘이 없는 그래프를 **단순 그래프**라 한다.

**실제 그래프는 거의 항상 희소하다.** SNS 에서 평균 친구 수는 수백 명인데 사용자는 수억 명이다. 이 사실이 자료구조 선택을 지배한다.

## 차수

무방향 그래프에서 $\deg(v)$ = $v$ 에 붙은 간선 수.

### 악수 정리 (Handshaking Lemma)

$$\sum_{v\in V}\deg(v)=2|E|$$

각 간선이 양 끝에서 한 번씩 세어지기 때문이다.

**따름정리**: **홀수 차수 정점의 개수는 항상 짝수**다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">악수 정리</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">sum deg = 2m</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">따름</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">홀수 차수는 짝수 개</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">각 간선이 양 끝에서 한 번씩 세어진다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">총합이 짝수라 홀수를 홀수 개 더할 수 없다. 오일러 경로 판정</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">방향이면 진입합 = 진출합 = m</text>
</svg>
<figcaption>무방향 그래프에서 차수 합은 간선 수의 두 배다. 각 간선이 양 끝에서 한 번씩 세어지기 때문이다. 총합이 짝수이므로 홀수 차수 정점은 짝수 개고, 이 사실이 오일러 경로 존재 조건이 된다.</figcaption>
</figure>

총합이 짝수여야 하므로 홀수를 홀수 개 더할 수 없다. 오일러 경로 판정에서 바로 쓰인다.

방향 그래프에서는 들어오는 간선 수인 **진입차수(in-degree)** 와 나가는 간선 수인 **진출차수(out-degree)** 를 나눠 세며, 모든 간선이 어딘가에서 나와 어딘가로 들어가므로

$$\sum \text{indeg}(v)=\sum\text{outdeg}(v)=|E|$$

## 표현 방법

| 표현 | 공간 | 간선 존재 확인 | 이웃 순회 |
|---|---|---|---|
| **인접행렬** | $O(n^2)$ | $O(1)$ | $O(n)$ |
| **인접리스트** | $O(n+m)$ | $O(\deg)$ | $O(\deg)$ |
| 간선리스트 | $O(m)$ | $O(m)$ | $O(m)$ |

**인접행렬**은 $n\times n$ 표를 만들어 $i$–$j$ 간선이 있으면 1, 없으면 0 을 적는 방식이라 존재 확인이 한 번에 되지만 없는 간선까지 자리를 차지한다. **인접리스트**는 정점마다 "내 이웃 목록"만 들고 있어 있는 것만 저장한다.

> **희소 그래프에서는 인접리스트가 압도적**이다. $n=10^6$, $m=10^7$ 일 때 인접행렬은 $10^{12}$ 개 원소로 저장 자체가 불가능하지만 인접리스트는 $10^7$ 로 충분하다.

**인접행렬을 쓰는 경우**: 조밀 그래프, 간선 존재를 $O(1)$ 로 자주 확인해야 할 때, 그리고 **행렬 연산이 의미를 가질 때**.

### 인접행렬의 대수적 성질

$$A^k_{ij}=i\text{에서 }j\text{까지 길이 }k\text{인 걷기(walk)의 개수}$$

여기서 **걷기(walk)** 란 같은 정점을 여러 번 지나도 되는 이동을 말한다. 행렬곱이 $\sum_k A_{ik}A_{kj}$ 인데, 이는 "$i$ 에서 중간점 $k$ 로 갈 수 있고 $k$ 에서 $j$ 로 갈 수 있는 경우를 모두 센" 것과 정확히 같다. 그래서 **행렬 거듭제곱이 경로 개수를 센다.** 삼각형 개수를 $\frac16\text{tr}(A^3)$ 으로 구할 수 있는 것도 이 때문이다. $\text{tr}(A^3)$ 은 자기 자신으로 돌아오는 길이 3 짜리 걷기의 수인데, 같은 삼각형이 시작점 3가지 × 방향 2가지로 6번 세어지므로 6 으로 나눈다.

무방향 그래프의 $A$ 는 **대칭**이므로 스펙트럼 정리가 적용된다 — 8장의 스펙트럼 그래프 이론이 여기서 출발한다.

## 부분 구조

| 용어 | 정의 |
|---|---|
| 부분그래프 | $V'\subseteq V$, $E'\subseteq E$ |
| **유도 부분그래프** | $V'$ 를 고르면 그 안의 간선을 **전부** 포함 |
| 클리크(clique) | 모든 쌍이 인접한 정점 집합 |
| **독립집합** | 어떤 쌍도 인접하지 않은 정점 집합 |
| 정점 커버 | 모든 간선이 적어도 한 끝점을 갖는 집합 |

**클리크**는 서로 전부 아는 사이인 무리(모임의 파벌), **독립집합**은 서로 아무도 모르는 사람들의 모임이다. **정점 커버**는 모든 간선을 감시할 수 있도록 배치한 초소들에 해당한다. 간선 하나마다 그 양 끝 중 최소 하나는 뽑혀 있어야 한다.

### 보완 관계

$$S \text{ 가 독립집합} \iff V\setminus S \text{ 가 정점 커버}$$

따라서 **최대 독립집합과 최소 정점 커버는 같은 문제**다. 둘 다 NP-난해이지만, 이분그래프에서는 다항시간에 풀린다(쾨니그 정리 — 5장).

$S$ 가 독립집합이면 간선은 전부 바깥쪽에 끝점을 갖는다는 뜻이므로, 나머지가 모든 간선을 덮게 되기 때문이다.

또한 $S$ 가 $G$ 의 클리크이면 **여그래프**($\bar G$, 간선의 유무를 통째로 뒤집은 그래프)에서는 독립집합이 된다. 이렇게 한 문제의 답이 다른 문제의 답으로 곧장 번역되는 것을 **환원 가능(reducible)** 하다고 하며, **클리크·독립집합·정점 커버는 사실상 한 문제의 세 얼굴**이다. 하나가 어려우면 나머지도 어렵고, 하나가 풀리면 나머지도 풀린다.

## 특수 그래프

| 이름 | 정의 | 간선 수 |
|---|---|---|
| 완전그래프 $K_n$ | 모든 쌍이 인접 | $\binom n2$ |
| 경로 $P_n$ | 일렬 | $n-1$ |
| 사이클 $C_n$ | 고리 | $n$ |
| **이분그래프** | $V=X\cup Y$, 간선은 $X$–$Y$ 사이만 | — |
| 완전이분 $K_{m,n}$ | 모든 $X$–$Y$ 쌍 | $mn$ |
| **트리** | 연결 + 사이클 없음 | $n-1$ |

### 이분그래프 판정

$$G \text{ 이분} \iff \text{홀수 길이 사이클이 없음} \iff 2\text{-채색 가능}$$

**이분그래프(bipartite)** 란 정점을 두 편으로 갈라, 간선이 항상 서로 다른 편을 잇도록 만들 수 있는 그래프다. 학생과 과목, 구직자와 일자리처럼 성격이 다른 두 집단의 관계가 그렇다. 한 발짝 갈 때마다 편이 바뀌므로 출발점으로 돌아오려면 짝수 번 움직여야 하고, 그래서 **홀수 길이 사이클이 있으면 이분일 수 없다**. **BFS 로 $O(n+m)$ 에 판정**하는데, 시작점부터 한 층씩 색을 번갈아 칠하다가 같은 색끼리 이어진 간선을 만나면 이분이 아니다.

이분그래프는 매칭·유량·스케줄링에서 핵심적이며, 이분성 덕분에 NP-난해 문제들이 다항시간에 풀린다.

## 동형(isomorphism)

$$G\cong H \iff \exists \text{ 전단사 } f:V_G\to V_H \text{ s.t. } (u,v)\in E_G \iff (f(u),f(v))\in E_H$$

**"라벨만 다르고 구조가 같다."**

**불변량(invariant)** 으로 다름을 보일 수 있다.

- 정점 수, 간선 수
- 차수 수열(degree sequence)
- 연결요소 수, 사이클 개수
- **인접행렬의 고유값** (스펙트럼)

> **불변량이 같아도 동형이 아닐 수 있다.** 고유값까지 같은 비동형 그래프(cospectral graph)가 존재한다. 그래프 동형 판정은 P 인지 NP-완전인지 오랫동안 미해결이었으며, 준다항시간 알고리즘이 알려져 있다.

이 문제가 **그래프 신경망(GNN)의 표현력 한계**와 직결된다. **메시지 패싱**이란 각 정점이 이웃의 정보를 모아 자기 표현을 갱신하기를 반복하는 방식인데, 이는 이웃 정보를 색으로 요약해 반복 갱신하는 고전 동형 판정 휴리스틱인 **Weisfeiler-Leman 검사**와 사실상 같은 일을 한다. 그 검사가 구별하지 못하는 그래프 쌍은 GNN 도 구별하지 못한다는 뜻이며, 실제로 그런 쌍이 존재한다.

## 실제 네트워크의 성질

무작위 그래프와 달리 실제 네트워크는 특징적 구조를 갖는다.

| 성질 | 설명 |
|---|---|
| **좁은 세상(small world)** | 평균 거리가 $O(\log n)$ — 인구가 수억이어도 몇 다리면 닿는 "6단계 분리" |
| **척도 없는(scale-free)** | 차수 분포가 멱법칙 $P(k)\sim k^{-\gamma}$ |
| 높은 **군집계수** | 내 이웃끼리도 서로 이웃일 확률. 친구의 친구가 친구인 경우가 많다 |
| 커뮤니티 구조 | 내부는 조밀, 외부는 희소 |

**척도 없는**이라는 이름은 "전형적인 크기"라는 것이 존재하지 않는다는 뜻이다. 사람 키에는 평균이라는 대표값이 있지만, 팔로워 수는 대부분 수십 명인데 수천만 명인 계정도 있어 평균이 아무것도 대표하지 못한다. **멱법칙의 함의**는 소수의 허브가 전체를 지배한다는 것이다. 무작위 고장에는 강건하지만 **허브를 노린 공격에는 취약**하다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="91" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">좁은 세상</text><text x="91" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">평균 거리 log n</text>
<rect x="182" y="40" width="150" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="257" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">척도 없는</text><text x="257" y="80" text-anchor="middle" font-size="10" fill="#D6455D">허브가 지배</text>
<rect x="348" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="423" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">군집</text><text x="423" y="80" text-anchor="middle" font-size="10" fill="#166B3A">이웃끼리 이웃</text>
<rect x="514" y="40" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="589" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">이분</text><text x="589" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">홀수 사이클 없음</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">멱법칙: 전형적인 크기가 없다. 무작위 고장엔 강건, 허브 공격엔 취약</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">이분 그래프 = 2-채색 가능. BFS 로 O(n+m) 판정</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#8A4B12">클리크·독립집합·정점 커버는 서로 환원. NP-난해</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#166B3A">A^k_ij = 길이 k 걷기의 개수. 무방향 A 는 대칭</text>
</svg>
<figcaption>실제 네트워크는 좁은 세상(몇 다리면 닿음)과 척도 없는 차수(허브)를 함께 갖는다. 무작위 고장에는 강건하지만 허브를 노리면 취약하다. 이분 그래프는 홀수 사이클이 없고 BFS로 바로 판정된다.</figcaption>
</figure>

인터넷·전력망·전염병 확산 모델링의 핵심 통찰이다.

## 정리

- 그래프는 **관계만 남긴 모델**. $G=(V,E)$, $n=|V|$, $m=|E|$.
- **악수 정리** $\sum\deg=2m$ → 홀수 차수 정점은 짝수 개.
- **희소 그래프는 인접리스트**($O(n+m)$). 인접행렬은 조밀하거나 대수적 성질이 필요할 때.
- $A^k_{ij}$ = 길이 $k$ 걷기의 개수. 무방향 $A$ 는 대칭 → 스펙트럼 이론 적용.
- 클리크·독립집합·정점 커버는 서로 환원 가능한 한 문제이며 NP-난해다.
- **이분 ⟺ 홀수 사이클 없음 ⟺ 2-채색 가능**, BFS 로 $O(n+m)$ 판정.
- 실제 네트워크는 좁은 세상 + 척도 없는 구조 → 허브 공격에 취약.
- 방향 그래프는 진입차수 합 = 진출차수 합 = $m$ 이다. 모든 간선이 나와 들어간다.
- 인접행렬의 $A^k_{ij}$ 가 길이 $k$ 걷기의 개수라 대수적 성질이 필요할 때 쓴다.
