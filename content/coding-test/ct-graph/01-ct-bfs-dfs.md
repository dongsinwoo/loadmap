---
id: ct-bfs-dfs
title: "BFS와 DFS — 격자와 그래프 탐색의 정석"
level: core
minutes: 30
tags: ["BFS", "DFS", "격자", "탐색"]
prereq: [ct-bruteforce]
summary: "최단이면 BFS, 모든 경우면 DFS — 그리고 상태를 무엇으로 잡을 것인가"
---

> 코딩테스트에서 가장 자주 나오는 유형이다. 문제 자체보다 **"무엇을 정점으로 볼 것인가"** 를 정하는 것이 어렵고, 그 판단만 서면 코드는 거의 정해진 틀을 따른다.

## 1. 둘 중 무엇을 쓸 것인가

| 문제가 묻는 것 | 선택 |
|---|---|
| **최소 이동 횟수**, 최단 거리 (가중치 없음) | **BFS** |
| 도달 가능 여부, 덩어리 개수 | 둘 다 가능 |
| **모든 경로**, 조합, 순열 | **DFS + 백트래킹** |
| 사이클 검출, 위상정렬 | DFS |
| 가중치가 있는 최단거리 | 다익스트라 (다음 레슨) |

**BFS 가 최단을 보장하는 이유**는 시작점에서 가까운 순서로 방문하기 때문이다. 어떤 칸에 **처음 도달했을 때가 곧 최단**이므로, 그 시점의 거리를 기록하고 다시는 갱신하지 않는다. 이 성질은 모든 간선의 비용이 같을 때만 성립한다. 비용이 다르면 다익스트라가 필요하다.

## 2. 격자 BFS 표준 골격

```python
from collections import deque

def bfs(grid, sx, sy):
    n, m = len(grid), len(grid[0])
    dist = [[-1] * m for _ in range(n)]     # -1 = 아직 방문 안 함
    dq = deque([(sx, sy)])
    dist[sx][sy] = 0
    dx, dy = [-1, 1, 0, 0], [0, 0, -1, 1]

    while dq:
        x, y = dq.popleft()
        for d in range(4):
            nx, ny = x + dx[d], y + dy[d]
            if not (0 <= nx < n and 0 <= ny < m):
                continue                     # 범위 밖
            if dist[nx][ny] != -1:
                continue                     # 이미 방문
            if grid[nx][ny] == 1:
                continue                     # 벽
            dist[nx][ny] = dist[x][y] + 1
            dq.append((nx, ny))              # 넣는 순간 방문 처리됨
    return dist
```

여기서 **방문 배열과 거리 배열을 하나로 합친 것**이 요령이다. `dist[nx][ny] != -1` 하나로 방문 여부가 판정되므로 배열을 두 개 관리할 필요가 없다.

> **가장 흔한 버그는 방문 표시 시점이다.** 큐에서 꺼낼 때 방문 처리하면, 같은 칸이 여러 이웃에게서 중복으로 큐에 들어간다. 격자가 조금만 커져도 큐가 폭발해 시간·메모리가 함께 터진다. **큐에 넣는 그 줄에서 바로 방문 처리**한다.

## 3. 다중 시작 BFS

여러 지점에서 동시에 퍼져야 할 때 시작점마다 BFS 를 돌리면 $O(\text{시작점 수} \times \text{격자})$ 다. **처음부터 모든 시작점을 큐에 넣고 한 번만** 돌리면 각 칸에 처음 닿은 시점이 곧 "가장 가까운 시작점까지의 거리"가 된다.

```python
dq = deque()
for i in range(n):
    for j in range(m):
        if grid[i][j] == START:
            dist[i][j] = 0
            dq.append((i, j))
# 이후 루프는 동일
```

불 번지기, 토마토 익히기, 가장 가까운 편의점 찾기가 전부 이 형태다.

## 4. 상태를 확장하는 BFS

격자 좌표만으로 부족한 문제가 있다. "벽을 최대 $K$ 번 부술 수 있다", "열쇠를 먹으면 문을 통과할 수 있다" 같은 조건이 붙으면 **같은 칸이라도 상황이 다르면 다른 정점**으로 봐야 한다.

```python
# 상태 = (좌표, 남은 부술 기회)
dist = [[[-1] * (k + 1) for _ in range(m)] for _ in range(n)]
dq = deque([(0, 0, k)])
dist[0][0][k] = 0

while dq:
    x, y, left = dq.popleft()
    for d in range(4):
        nx, ny = x + dx[d], y + dy[d]
        if not (0 <= nx < n and 0 <= ny < m):
            continue
        if grid[nx][ny] == 0 and dist[nx][ny][left] == -1:
            dist[nx][ny][left] = dist[x][y][left] + 1
            dq.append((nx, ny, left))
        elif grid[nx][ny] == 1 and left > 0 and dist[nx][ny][left - 1] == -1:
            dist[nx][ny][left - 1] = dist[x][y][left] + 1
            dq.append((nx, ny, left - 1))
```

> **방문 배열의 차원이 상태의 차원과 같아야 한다.** 좌표만으로 방문을 관리하면 "기회를 많이 남긴 채 늦게 도착한 경로"가 막혀 답이 틀린다. 상태를 하나 늘렸으면 방문 배열도 반드시 그만큼 늘린다.

열쇠 문제라면 가진 열쇠 집합을 비트마스크로 만들어 `dist[x][y][mask]` 로 관리한다. 완전탐색 레슨에서 본 "집합을 정수로" 기법이 여기서 쓰인다.

## 5. DFS — 재귀와 반복

```python
import sys
sys.setrecursionlimit(10 ** 6)      # 깊이가 깊어질 수 있으면 필수

def dfs(x, y):
    visited[x][y] = True
    for d in range(4):
        nx, ny = x + dx[d], y + dy[d]
        if 0 <= nx < n and 0 <= ny < m and not visited[nx][ny] and grid[nx][ny] == 1:
            dfs(nx, ny)
```

파이썬의 기본 재귀 한도는 1000 이라 격자가 조금만 커도 넘친다. `setrecursionlimit` 로 올리되, 그래도 불안하면 **스택을 직접 쓰는 반복 구현**으로 바꾼다.

```python
stack = [(sx, sy)]
visited[sx][sy] = True
while stack:
    x, y = stack.pop()          # BFS 와 이 한 줄만 다르다
    ...
```

> **BFS 와 DFS 의 코드 차이는 `popleft()` 냐 `pop()` 이냐 하나뿐**이다. 자료구조가 큐면 넓게, 스택이면 깊게 퍼진다. 다만 DFS 로는 최단거리를 구할 수 없다는 점만 확실히 기억한다.

## 6. 인접리스트 그래프 탐색

격자가 아닌 일반 그래프는 인접리스트로 만든다.

```python
from collections import defaultdict, deque

graph = defaultdict(list)
for u, v in edges:
    graph[u].append(v)
    graph[v].append(u)          # 무방향이면 양쪽 모두

visited = [False] * (n + 1)     # 정점 번호가 1부터면 크기를 n+1 로
```

정점 번호가 1부터 시작하는 문제가 대부분이므로 배열 크기를 $n+1$ 로 잡는 습관을 들인다. 0부터로 착각해 인덱스 에러가 나는 것이 흔한 실수다.

## 정리

- **최단이면 BFS**, 모든 경우면 DFS. 코드 차이는 `popleft` 대 `pop` 하나뿐이다.
- 방문 표시는 **큐에 넣는 그 줄에서** 한다.
- 거리 배열을 `-1` 로 초기화하면 방문 배열을 겸할 수 있다.
- 시작점이 여럿이면 **전부 큐에 넣고 한 번만** 돌린다.
- 조건이 붙으면 **상태를 확장**하고, 방문 배열의 차원도 함께 늘린다.
- 재귀 DFS 는 `setrecursionlimit`, 그래도 불안하면 스택 반복으로 바꾼다.
