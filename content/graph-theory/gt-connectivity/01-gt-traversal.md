---
id: gt-traversal
title: "탐색과 연결성 — BFS · DFS · SCC"
level: core
minutes: 38
tags: ["BFS", "DFS", "연결요소", "위상정렬"]
prereq: [gt-definitions]
summary: "두 가지 탐색이 거의 모든 그래프 알고리즘의 뼈대다"
---

> BFS 와 DFS 는 단순해 보이지만, 이 둘을 변형하면 최단경로·사이클 검출·위상정렬·이중연결·SCC 가 전부 나온다. **차이는 자료구조 하나(큐 vs 스택)뿐

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<marker id="gtva" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker>
<circle cx="80" cy="90" r="16" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/>
<text x="80" y="94" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">s</text>
<circle cx="200" cy="50" r="16" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.6"/>
<circle cx="200" cy="130" r="16" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.6"/>
<circle cx="340" cy="40" r="16" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.6"/>
<circle cx="340" cy="90" r="16" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.6"/>
<circle cx="340" cy="140" r="16" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.6"/>
<line x1="96" y1="82" x2="184" y2="56" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#gtva)"/>
<line x1="96" y1="98" x2="184" y2="124" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#gtva)"/>
<line x1="216" y1="50" x2="324" y2="40" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#gtva)"/>
<line x1="216" y1="58" x2="324" y2="90" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#gtva)"/>
<line x1="216" y1="130" x2="324" y2="140" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#gtva)"/>
<rect x="430" y="40" width="220" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="540" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">BFS 큐</text><text x="540" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">레벨 순서 · 비가중 최단</text>
<text x="340" y="178" text-anchor="middle" font-size="11" fill="#22303C">같은 거리의 정점을 먼저 모두 방문한다. 가중치가 같으면 최단</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">BFS·DFS 모두 O(n+m). 자료구조만 큐 vs 스택</text>
</svg>
<figcaption>BFS는 큐로 시작점에서 가까운 정점부터 방문한다. 간선 가중치가 모두 같으면 처음 도달한 거리가 최단이다. DFS는 스택(재귀)으로 한 길을 끝까지 파고, 둘 다 시간복잡도는 O(n+m)이다.</figcaption>
</figure>

**인데 성질이 완전히 달라진다.

## BFS — 너비 우선 탐색

**큐(queue)** 를 쓴다. 먼저 넣은 것이 먼저 나오는 자료구조라, 시작점에서 한 발짝 거리인 정점들을 모두 처리한 뒤에야 두 발짝 거리로 넘어간다. 잉크가 물에 동심원으로 퍼지는 모습을 떠올리면 된다.

```text
queue ← [s], visited[s] ← true, dist[s] ← 0
while queue not empty:
    u ← queue.pop_front()
    for v in adj[u]:
        if not visited[v]:
            visited[v] ← true
            dist[v] ← dist[u] + 1
            parent[v] ← u
            queue.push_back(v)
```

**복잡도** $O(n+m)$ — 각 정점 1회, 각 간선 2회(무방향) 방문.

### 핵심 성질

> **비가중 그래프에서 BFS 는 최단경로를 준다.**

레벨 순서로 방문하므로 처음 도달한 거리가 최단이다. 가중치가 있으면 성립하지 않으며 다익스트라가 필요하다.

### BFS 응용

| 문제 | 방법 |
|---|---|
| 비가중 최단경로 | 그대로 |
| 연결요소 | 방문 안 한 정점마다 재시작 |
| **이분성 판정** | 레벨을 번갈아 색칠, 같은 색 이웃 발견 시 실패 |
| 다중 시작점 최단거리 | 시작점 여러 개를 처음부터 큐에 함께 넣는다. "가장 가까운 병원까지의 거리"처럼 여러 근원 중 최소를 구할 때 쓴다 |
| 0-1 가중치 | **0-1 BFS** — 양쪽에서 넣고 뺄 수 있는 **덱(deque)** 을 써서, 가중치 0 인 간선은 앞에 1 인 간선은 뒤에 넣는다 |

**0-1 BFS** 가 통하는 이유는 거리가 0 만큼 는 정점은 지금 처리 중인 것과 같은 층이므로 앞에 끼워 넣으면 되기 때문이다. 우선순위 큐가 필요 없어 다익스트라 없이 $O(n+m)$ 에 끝나며, 격자 문제에서 자주 쓰인다.

## DFS — 깊이 우선 탐색

**스택**(또는 재귀)을 쓴다. 갈 수 있는 데까지 깊이 들어간다.

```text
def dfs(u):
    visited[u] ← true
    tin[u] ← timer++          # 진입 시각
    for v in adj[u]:
        if not visited[v]: dfs(v)
    tout[u] ← timer++         # 진출 시각
```

**진입/진출 시각**이 DFS 의 힘이다. $u$ 의 탐색이 끝나기 전에 자손들의 탐색이 전부 시작되고 끝나므로, $[tin[u], tout[u]]$ 구간이 자손들의 구간을 통째로 감싼다. 즉 **구간의 포함 관계를 보면 조상-자손 관계를 한눈에 판정**할 수 있고, 트리 문제를 구간 문제로 바꿔 준다.

### 간선의 4가지 분류

| 종류 | 조건 | 의미 |
|---|---|---|
| 트리 간선 | 새 정점으로 | DFS 트리 구성 |
| **역방향(back)** | 조상으로 | **사이클 존재** |
| 순방향(forward) | 이미 끝난 자손으로 | 방향 그래프만 |
| 교차(cross) | 다른 서브트리로 | 방향 그래프만 |

> **역방향 간선이 있다 ⟺ 사이클이 있다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">역방향 간선</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">이미 스택에 있는 조상</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">사이클</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#D6455D">역방향 간선과 동치</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">low-link</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">절단점·다리·SCC</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">진입/진출 시각 하나로 사이클·위상·절단점·다리를 전부 푼다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">위상정렬 = DFS 진출 역순, 또는 Kahn. DAG 최단경로는 O(n+m)</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">SCC 축약은 항상 DAG. 2-SAT 이 이 구조로 선형시간에 풀린다</text>
</svg>
<figcaption>DFS의 역방향 간선은 이미 스택에 있는 조상으로 돌아가는 간선이고, 그것의 존재와 사이클은 동치다. 진입·진출 시각과 low-link가 절단점·다리·SCC를 한 번의 탐색으로 해결한다. SCC를 한 점으로 축약하면 항상 DAG가 된다.</figcaption>
</figure>

** 사이클 검출의 근거다.

**무방향 그래프**: 부모로 가는 간선을 제외하고 방문된 정점을 만나면 사이클.
**방향 그래프**: 현재 재귀 스택(회색 상태)에 있는 정점을 만나면 사이클.

## 위상정렬 (Topological Sort)

**DAG(Directed Acyclic Graph, 방향 비순환 그래프)** 란 방향 간선만 있고 사이클이 없는 그래프다. **위상정렬**은 그 정점들을 "화살표가 항상 앞에서 뒤로만 가도록" 일렬로 세우는 것이며, 선행과목을 먼저 듣는 수강 순서를 짜는 일에 해당한다. 사이클이 있으면 서로가 서로의 선행이라 그런 순서가 존재할 수 없다.

### 방법 1 — DFS 기반

DFS 를 돌리고 **진출 시각의 역순**으로 정렬한다. $u\to v$ 간선이 있으면 $v$ 의 탐색이 반드시 $u$ 보다 먼저 끝나므로, 늦게 끝난 것부터 놓으면 화살표 방향이 지켜진다. $O(n+m)$.

### 방법 2 — Kahn 알고리즘 (진입차수 기반)

```text
큐 ← 진입차수 0인 정점들
while 큐 not empty:
    u ← 큐.pop(); 결과에 추가
    for v in adj[u]:
        indeg[v]--; if indeg[v]==0: 큐.push(v)
if 결과 크기 < n: 사이클 존재
```

**Kahn 알고리즘**은 "선행 조건이 하나도 남지 않은 것부터 처리한다"는 상식을 그대로 옮긴 것이다. 하나를 처리하면 그것에 의존하던 정점들의 남은 조건 수가 줄고, 0 이 되면 큐에 들어간다. 사이클이 있으면 그 안의 정점들은 서로가 서로를 기다려 진입차수가 영영 0 이 되지 않으므로, 결과 개수가 $n$ 에 못 미치는 것으로 **사이클을 자동 검출**하는 것이 장점이다.

### 응용

- 빌드 시스템 (Make, Bazel) — 의존성 순서
- 강의 선수과목 배치
- 스프레드시트 재계산 순서
- **DAG 최단경로** — 위상순서대로 훑으면 어떤 정점에 도착했을 때 그리로 오는 모든 경로가 이미 확정되어 있다. 그래서 음수 가중치가 있어도 $O(n+m)$ 에 끝난다. 여기서 **완화(relaxation)** 란 "이 간선을 거쳐 가면 더 짧아지는가"를 확인해 거리를 갱신하는 연산이다
- 딥러닝 계산 그래프의 실행 순서

## 강한 연결 요소 (SCC)

**강한 연결 요소(Strongly Connected Component)** 란 방향 그래프에서 **서로 오갈 수 있는 정점들의 최대 집합**이다. 무방향에서는 이어져 있기만 하면 되지만, 방향이 있으면 갈 수는 있어도 못 돌아올 수 있으므로 "양방향으로 도달 가능"이라는 더 강한 조건을 요구한다.

$$u\to v \text{ 이고 } v\to u$$

### 코사라주 알고리즘 (이해하기 쉬움)

1. $G$ 에서 DFS 하며 진출 시각 순으로 스택에 쌓는다
2. $G^T$(모든 간선 반전)를 만든다
3. 스택에서 꺼낸 순서로 $G^T$ 에서 DFS — 각 DFS 트리가 하나의 SCC

**DFS 두 번**, $O(n+m)$.

### 타잔 알고리즘 (한 번의 DFS)

**low-link** 란 "내 서브트리에서 역방향 간선을 타고 거슬러 올라갈 수 있는 가장 이른 진입시각"이다. 이 값이 자기 진입시각과 같다면 그 위로는 올라갈 길이 없다는 뜻이므로 자신이 SCC 의 뿌리가 된다. 이 값을 재귀하면서 갱신하기 때문에 **DFS 한 번**으로 끝나고 상수가 작다.

### 응용 — 2-SAT

**2-SAT** 이란 $(a\lor b)\land(\neg a\lor c)\land\cdots$ 처럼 "둘 중 하나는 참"이라는 조건들을 모두 만족시키는 참/거짓 배정을 찾는 문제다($\lor$ 는 또는, $\land$ 는 그리고, $\neg$ 는 부정).

핵심 착상은 $(x\lor y)$ 를 "$x$ 가 거짓이면 $y$ 는 반드시 참"이라는 **함의**로 읽는 것이다. 그러면 $\neg x\to y$, $\neg y\to x$ 두 화살표가 생기고, 이것들을 모아 **함의 그래프**를 만들면

$$\text{만족 가능} \iff \text{어떤 변수 } x \text{ 도 } x \text{ 와 } \neg x \text{ 가 같은 SCC 에 있지 않음}$$

같은 SCC 안에 있다는 것은 $x$ 가 참이면 거짓이어야 하고 거짓이면 참이어야 한다는 모순이 성립한다는 뜻이기 때문이다. **3-SAT**(절마다 항이 세 개)은 NP-완전인데 **2-SAT 은 $O(n+m)$**

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="91" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">BFS</text><text x="91" y="80" text-anchor="middle" font-size="10" fill="#166B3A">비가중 최단</text>
<rect x="182" y="40" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="257" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">DFS</text><text x="257" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">사이클 · SCC</text>
<rect x="348" y="40" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="423" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Kahn</text><text x="423" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">위상 + 사이클</text>
<rect x="514" y="40" width="150" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="589" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">메모리</text><text x="589" y="80" text-anchor="middle" font-size="10" fill="#22303C">넓은 그래프는 DFS</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">레벨별 처리·최단은 BFS, 백트래킹·조합은 DFS</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">BFS 큐가 폭발하면 DFS. 재귀 스택이 위험하면 BFS</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#8A4B12">절단점·다리는 네트워크의 단일 장애점</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#166B3A">3-SAT 은 NP-완전, 2-SAT 은 SCC 로 선형. 구조의 힘</text>
</svg>
<figcaption>용도에 따라 고른다. 비가중 최단과 레벨 처리는 BFS, 사이클·위상·SCC·백트래킹은 DFS. 메모리가 빠듯한 넓은 그래프는 DFS, 깊은 그래프의 스택 오버플로는 BFS로 피한다.</figcaption>
</figure>

인 이유가 여기 있다. 항이 두 개일 때만 "하나가 거짓이면 나머지가 참"이라는 함의로 딱 떨어져 그래프 문제가 되고, 셋이면 그런 단순한 번역이 불가능하다. 구조가 난이도를 가르는 극적인 예다.

### SCC 축약 — 응축 그래프

각 SCC 를 정점 하나로 뭉뚱그리면 **반드시 DAG** 가 된다. 축약 그래프에 사이클이 생긴다면 그 사이클 위의 SCC 들이 서로 오갈 수 있다는 뜻이라 애초에 하나의 SCC 였어야 하므로 모순이기 때문이다. 이후 위상정렬·DP 를 적용할 수 있어, 복잡한 방향 그래프 문제의 표준 전처리다.

## 이중연결과 절단점

**절단점(cut vertex)**: 제거하면 연결요소가 늘어나는 정점.
**다리(bridge)**: 제거하면 연결요소가 늘어나는 간선.

DFS 의 low-link 로 $O(n+m)$ 에 찾는다.

$$u \text{ 가 절단점} \iff \exists \text{자식 } v: \text{low}[v]\ge \text{tin}[u]$$

(루트는 자식이 2개 이상이면 절단점)

$$(u,v) \text{ 가 다리} \iff \text{low}[v]>\text{tin}[u]$$

### 왜 중요한가

**단일 장애점(SPOF, Single Point of Failure)**, 즉 하나만 망가져도 전체가 끊기는 지점을 찾는 문제다. 절단점 판정식의 뜻은 "자식 $v$ 쪽에서 $u$ 를 건너뛰고 위로 올라갈 우회로가 없다"는 것이고, 그러면 $u$ 를 없앴을 때 그 부분이 떨어져 나간다. 통신망·전력망 설계의 목표는 이런 지점을 없애는 것이며, 절단점이 하나도 없는 **이중연결(biconnected)** 그래프는 어떤 정점 하나가 죽어도 나머지가 여전히 이어져 있다.

## BFS vs DFS 선택 기준

| 상황 | 선택 |
|---|---|
| 비가중 최단경로 | **BFS** |
| 레벨별 처리 | BFS |
| 사이클 검출 | **DFS** |
| 위상정렬 | DFS 또는 Kahn |
| SCC, 절단점, 다리 | **DFS** (low-link) |
| 백트래킹·조합 탐색 | DFS |
| 메모리 제약 (넓은 그래프) | DFS (BFS 큐가 클 수 있음) |
| 깊이 제약 (깊은 그래프) | BFS (재귀 스택 오버플로 회피) |

## 정리

- BFS(큐)와 DFS(스택) 모두 $O(n+m)$. **비가중 최단경로는 BFS**.
- DFS 의 **진입/진출 시각과 low-link** 가 사이클·절단점·다리·SCC 를 전부 해결한다.
- **역방향 간선 ⟺ 사이클**.
- 위상정렬은 DFS 진출 역순 또는 Kahn(사이클 검출 겸용). DAG 최단경로는 $O(n+m)$.
- SCC 는 코사라주(DFS 2회) 또는 타잔(1회). **축약하면 항상 DAG**.
- **2-SAT 이 SCC 로 $O(n+m)$ 에 풀린다** — 3-SAT(NP-완전)과 대비되는 구조의 힘.
- 절단점·다리는 네트워크의 단일 장애점을 찾는 문제다.
- low-link 가 자기 진입시각과 같으면 그 정점이 SCC 의 뿌리다. 타잔은 DFS 한 번.
- 코사라주는 그래프와 전치에서 DFS 두 번. 축약하면 항상 DAG 가 된다.
