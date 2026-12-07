---
id: gt-tree-mst
title: "트리와 최소 신장 트리"
level: core
minutes: 36
tags: ["트리", "MST", "크루스칼", "프림", "union-find"]
prereq: [gt-traversal]
summary: "가장 단순한 연결 구조, 그리고 그것을 최소 비용으로 만드는 법"
---

> 트리는 **연결을 유지하는 최소한의 구조**다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">연결 + 비순환</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#166B3A">트리</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">연결 + n-1</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">트리</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">비순환 + n-1</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">트리</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">셋 중 둘이면 나머지 하나가 따라온다. 경로가 유일하다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">극소 연결: 간선 하나 빼면 끊긴다. 하나 넣으면 사이클</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">트리 DP 로 최대 독립집합이 O(n). 트리 너비로 일반화</text>
</svg>
<figcaption>트리는 연결·비순환·간선 n−1 중 두 조건이면 확정된다. 두 점 사이 경로가 유일해서 극소 연결이고, 간선을 하나 넣으면 사이클이 생긴다. 이 유일 경로 구조 때문에 트리 DP가 선형시간에 끝난다.</figcaption>
</figure>

간선 하나만 빼도 끊어지고, 하나만 더해도 사이클이 생긴다. 이 극단적 성질이 MST·탐욕 알고리즘·자료구조 설계 전반에 쓰인다.

## 트리의 동치 정의

정점이 $n$개인 그래프 $T$ 에 대해 다음은 모두 동치다.

1. $T$ 는 연결이고 사이클이 없다
2. $T$ 는 연결이고 간선이 정확히 $n-1$개
3. $T$ 는 사이클이 없고 간선이 정확히 $n-1$개
4. **모든 정점 쌍 사이에 경로가 유일하게 존재**
5. 간선 하나를 빼면 연결이 끊어진다 (극소 연결)
6. 간선 하나를 더하면 사이클이 정확히 하나 생긴다 (극대 비순환)

> **"연결 + $n-1$"** 또는 **"비순환 + $n-1$"** 중 두 조건만 확인하면 트리다. 셋 중 둘이면 나머지가 따라온다.

**잎(leaf)**: 차수 1인 정점. 정점이 2개 이상인 트리는 **잎이 최소 2개** 있다(악수 정리로 증명).

## 신장 트리 (Spanning Tree)

**신장 트리(spanning tree)** 란 원래 그래프의 간선만 써서 모든 정점을 빠짐없이 이은 트리다. "전부 연결하되 군더더기 없이"라는 뜻이며, 연결 그래프에는 반드시 존재한다(BFS/DFS 로 탐색한 자취가 곧 신장 트리다).

**케일리 공식**: 모든 쌍이 이어진 $K_n$ 에서 신장 트리를 고르는 방법이 $n^{n-2}$ 가지나 된다. 정점 10개만 되어도 1억 가지이므로, 전부 세어 보는 방식으로는 최소 신장 트리를 찾을 수 없다는 뜻이기도 하다.

일반 그래프의 신장 트리 개수는 **행렬-트리 정리**로 라플라시안 행렬의 여인수를 계산해 얻는다 — 8장에서 다룬다.

## 최소 신장 트리 (MST)

가중 연결 그래프에서 **간선 가중치 합이 최소인 신장 트리**.

### 컷 성질 (Cut Property) — 모든 MST 알고리즘의 근거

여기서 **컷(cut)** 이란 정점들을 두 덩어리로 가르는 것이고, 그 경계를 넘나드는 간선을 "컷을 가로지른다"고 한다. 두 덩어리를 잇는 다리가 최소 하나는 필요하다는 것이 컷 성질의 출발점이다.

> 어떤 컷에 대해서든, **그 컷을 가로지르는 간선 중 가장 가벼운 것은 어떤 MST 에 반드시 포함된다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<circle cx="120" cy="90" r="16" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.6"/><text x="120" y="94" text-anchor="middle" font-size="11" fill="#166B3A">A</text>
<circle cx="260" cy="50" r="16" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/><text x="260" y="54" text-anchor="middle" font-size="11" fill="#3D4A8C">B</text>
<circle cx="260" cy="130" r="16" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/><text x="260" y="134" text-anchor="middle" font-size="11" fill="#3D4A8C">C</text>
<line x1="136" y1="82" x2="244" y2="54" stroke="#D6455D" stroke-width="2.4"/>
<line x1="136" y1="98" x2="244" y2="126" stroke="#9AAAB8" stroke-width="1.4" stroke-dasharray="4 3"/>
<text x="180" y="48" font-size="11" font-weight="700" fill="#D6455D">최소 컷 간선</text>
<rect x="380" y="50" width="260" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="510" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">컷 성질</text><text x="510" y="97" text-anchor="middle" font-size="10" fill="#8A4B12">컷을 가로지르는 최소 간선은 MST</text>
<text x="340" y="160" text-anchor="middle" font-size="11" fill="#22303C">탐욕이 최적인 이유. 크루스칼·프림이 이 한 줄로 정당화된다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#5E6B78">가중치가 모두 다르면 MST 는 유일</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#166B3A">크루스칼=정렬+UF(희소), 프림=힙(조밀)</text>
</svg>
<figcaption>컷을 가로지르는 가장 가벼운 간선은 반드시 MST에 들어간다. 그 간선을 빼면 더 가벼운 신장 트리가 없다는 뜻이다. 크루스칼과 프림은 이 컷 성질을 다른 순서로 실현하고, 가중치가 모두 다르면 MST는 유일하다.</figcaption>
</figure>

**

**증명 스케치**: 그 간선 $e$ 를 포함하지 않는 MST $T$ 가 있다면, $T$ 에 $e$ 를 더하면 사이클이 생기고 그 사이클에는 컷을 가로지르는 다른 간선 $f$ 가 있다. $w(e)\le w(f)$ 이므로 $f$ 를 빼면 더 가볍거나 같은 신장 트리가 된다. □

**사이클 성질**: 어떤 사이클에서 가장 무거운 간선은 MST 에 포함되지 않는다.

이 두 성질이 **탐욕 알고리즘이 최적해를 주는 이유**다. 여기서 **탐욕(greedy)** 이란 앞을 내다보지 않고 매 순간 가장 좋아 보이는 것을 고르는 방식인데, 보통은 그 선택이 나중에 발목을 잡아 최적을 놓친다. MST 에서는 컷 성질이 "지금 고른 최소 간선은 되돌릴 필요가 없다"고 보증해 주기 때문에 탐욕이 정확히 최적해에 도달한다.

### 크루스칼 알고리즘

```text
간선을 가중치 오름차순 정렬
for 각 간선 (u,v):
    if find(u) != find(v):     # 사이클을 만들지 않으면
        MST 에 추가; union(u,v)
```

**복잡도**: $O(m\log m)$ (정렬이 지배)

가벼운 간선부터 훑되 이미 이어진 두 정점을 또 잇지는 않는다는 것이 전부다. 이때 "두 정점이 이미 같은 덩어리인가"를 빠르게 판정해 주는 **Union-Find(서로소 집합)** 자료구조가 핵심이다. 각 덩어리를 대표 하나로 표현해, `find`(내 대표가 누구인가)와 `union`(두 덩어리를 합치기) 두 연산을 제공한다.

| 최적화 | 효과 |
|---|---|
| 경로 압축 | `find` 하는 김에 거쳐 온 노드들의 부모를 루트로 바꿔 다음번을 짧게 만든다 |
| 랭크/크기 합병 | 작은 트리를 큰 트리에 붙여 깊이가 자라지 않게 한다 |
| 둘 다 | **$O(\alpha(n))$** — $\alpha$ 는 **역아커만 함수**로, 엄청나게 느리게 자라는 함수다 |

$\alpha(n)\le4$ 가 되는 $n$ 이 관측 가능한 우주의 원자 수를 넘으므로, 실질적으로 $O(1)$ 이라고 봐도 된다.

### 프림 알고리즘

```text
시작 정점 하나에서 출발
반복: 현재 트리와 외부를 잇는 가장 가벼운 간선을 추가
```

크루스칼이 간선을 전체에서 골랐다면, 프림은 **한 덩어리를 키워 나가며** 그 경계에서만 고른다. "지금 트리와 바깥"이 곧 하나의 컷이므로 이 역시 컷 성질이 보증한다. 가장 가벼운 후보를 빠르게 꺼내기 위해 **힙(우선순위 큐)** 을 쓴다.

**복잡도**: 이진 힙 $O(m\log n)$, 피보나치 힙 $O(m+n\log n)$

### 선택 기준

| 상황 | 알고리즘 |
|---|---|
| **희소** ($m\approx n$) | 크루스칼 (정렬이 가벼움) |
| **조밀** ($m\approx n^2$) | 프림 (특히 인접행렬 + $O(n^2)$ 구현) |
| 간선이 이미 정렬됨 | 크루스칼 |
| 분산·병렬 | 보루브카 |

### 유일성

**모든 간선 가중치가 서로 다르면 MST 는 유일**하다. 같은 가중치가 있으면 여러 MST 가 존재할 수 있으며, 이때도 각 가중치의 사용 개수는 모든 MST 에서 동일하다.

## 트리 알고리즘

### 최소 공통 조상 (LCA)

| 방법 | 전처리 | 질의 |
|---|---|---|
| 희소 테이블(binary lifting) | $O(n\log n)$ | $O(\log n)$ |
| 오일러 투어 + RMQ | $O(n\log n)$ | $O(1)$ |
| 오프라인 타잔 | $O(n\alpha(n))$ | — |

**LCA(최소 공통 조상)** 란 두 정점의 공통 조상 중 가장 아래에 있는 것으로, 두 정점을 잇는 경로가 꺾이는 지점이다. **Binary lifting** 은 `up[v][k]` 에 $v$ 의 $2^k$ 번째 조상을 미리 저장해 두는 기법이다. 어떤 수든 2의 거듭제곱의 합으로 쓸 수 있으므로, 13칸을 올라가야 한다면 8칸·4칸·1칸 세 번의 점프로 끝난다. 한 칸씩 올라가면 $O(n)$ 일 것이 $O(\log n)$ 이 된다.

아래 거리 공식이 성립하는 이유는 $u$ 와 $v$ 에서 각각 뿌리까지 가는 길이 LCA 위쪽에서 겹치므로, 그 겹친 부분을 두 번 빼 주는 것이다. 트리 경로 질의(거리, 경로상 최대 간선 등)의 기본 도구다.

$$\text{dist}(u,v)=\text{depth}[u]+\text{depth}[v]-2\cdot\text{depth}[\text{LCA}(u,v)]$$

### 트리 DP

$$dp[v]=f(dp[c_1],\dots,dp[c_k])$$

**트리 DP** 는 서브트리 단위로 답을 모아 올리는 방식이다. 자식들의 답이 다 나와야 부모를 계산할 수 있으므로 DFS 의 **후위 순회**(자식을 모두 처리한 뒤 자신을 처리)로 계산한다.

이것이 통하는 이유는 트리에서 **한 정점을 지우면 서브트리들이 서로 완전히 독립**이 되기 때문이다. 일반 그래프에서는 서로 얽혀 이런 분할이 불가능하다.

**예 — 트리의 최대 독립집합**: 일반 그래프에서는 NP-난해지만 트리에서는 $O(n)$ 이다. $dp[v][0]$ 은 $v$ 를 안 고를 때(자식은 마음대로), $dp[v][1]$ 은 $v$ 를 고를 때(자식은 전부 못 고름)의 최댓값이다.

$$dp[v][0]=\sum_c\max(dp[c][0],dp[c][1]), \qquad dp[v][1]=1+\sum_c dp[c][0]$$

> **트리 구조가 NP-난해 문제를 다항시간으로 만든다.** 이 아이디어를 일반화한 것이 **트리 너비(treewidth)** 로, "이 그래프가 트리에서 얼마나 멀리 떨어져 있는가"를 재는 값이다. 트리는 1 이고, 사이클이 얽힐수록 커진다. 트리 너비가 작으면 트리 DP 와 같은 방식이 통해 많은 NP-난해 문제가 효율적으로 풀린다.

### 트리의 지름과 중심

**지름**: 가장 먼 두 정점 사이의 거리.

**$O(n)$ 알고리즘**: 아무 정점에서 BFS → 가장 먼 정점 $u$ → $u$ 에서 다시 BFS → 가장 먼 정점 $v$. 이때 $\text{dist}(u,v)$ 가 지름이다. 아무 데서나 출발해도 가장 먼 곳은 반드시 지름의 한쪽 끝이라는 사실이 이 두 번의 탐색을 정당화한다.

**중심(center)**: **편심**(그 정점에서 가장 먼 정점까지의 거리)이 최소인 정점, 즉 최악의 경우 가장 가까운 자리다. 트리의 중심은 1개 또는 2개이며, 바깥쪽 잎을 한 겹씩 벗겨 내면 마지막에 남는다. 응급시설처럼 "가장 먼 사람의 도달 시간"을 줄여야 하는 배치 문제의 답이다.

## 응용

| 분야 | 활용 |
|---|---|
| 네트워크 설계 | 최소 비용 연결 (통신망, 전력망) |
| 클러스터링 | **단일 연결 클러스터링** = MST 에서 무거운 간선 제거 |
| 이미지 분할 | MST 기반 분할 |
| 근사 알고리즘 | **TSP 2-근사** — 모든 도시를 한 번씩 도는 최단 경로(TSP)는 NP-난해지만, MST 를 따라 한 바퀴 돌면 최적의 2배 이내가 보장된다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">클러스터링</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">무거운 k-1 간선 제거</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">TSP 2-근사</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">MST 한 바퀴 ≤ 2 OPT</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">Union-Find</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">경로압축+랭크 ≈ 상수</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">단일 연결 클러스터링과 MST 절단이 같은 결과</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">최적 순회에서 간선 하나 빼면 신장 트리. MST 가 그보다 가볍다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">순회는 각 간선을 최대 두 번 지난다</text>
</svg>
<figcaption>MST에서 가장 무거운 k−1개 간선을 끊으면 k개 덩어리가 되고, 이는 단일 연결 클러스터링과 같다. TSP는 NP-난해지만 MST를 따라 한 바퀴 돌면 최적의 두 배 이내가 보장된다.</figcaption>
</figure>

최적 순회에서 간선 하나를 빼면 신장 트리가 되므로 MST 가 그보다 가볍고, 순회는 각 간선을 최대 두 번 지나기 때문이다 |
| 회로 설계 | 배선 길이 최소화 |

**MST 와 클러스터링의 관계**: MST 에서 가장 무거운 $k-1$ 개 간선을 끊으면 $k$ 덩어리로 갈라진다. 이는 서로 다른 클러스터 사이의 최소 거리를 최대화하는 최적 분할이며, 가까운 것끼리 차례로 묶어 가는 **단일 연결 클러스터링**과 정확히 같은 결과를 준다.

## 정리

- 트리는 **연결 + 비순환 + $n-1$** 중 두 조건이면 확정. 경로가 유일하고 극소 연결이다.
- **컷 성질**(컷을 가로지르는 최소 간선은 MST 에 포함)이 탐욕 알고리즘을 정당화한다.
- **크루스칼**(정렬 + Union-Find, 희소에 유리), **프림**(힙, 조밀에 유리).
- Union-Find 는 경로 압축 + 랭크로 **$O(\alpha(n))$ ≈ 상수**.
- 가중치가 모두 다르면 MST 는 유일하다.
- 트리 DP 로 NP-난해 문제(최대 독립집합)가 $O(n)$ 이 된다 → **트리 너비** 개념으로 일반화.
- MST 는 단일 연결 클러스터링과 TSP 2-근사의 기반이다.
- 잎은 차수 1. 정점이 2개 이상인 트리는 잎이 최소 2개다(악수 정리).
- 케일리 공식: $K_n$ 의 신장 트리는 $n^{n-2}$ 개. 전부 세는 방식으로는 MST 를 못 찾는다.
