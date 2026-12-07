---
id: ct-python-io
title: "파이썬 실전 문법 — 입출력과 자료구조 고르기"
level: basic
minutes: 28
tags: ["입출력", "자료구조", "파이썬"]
prereq: [ct-complexity]
summary: "같은 알고리즘도 자료구조를 잘못 고르면 시간 초과가 난다"
---

> 알고리즘이 맞는데 시간 초과가 나는 경우의 절반은 **입력을 읽는 방식**과 **자료구조 선택** 때문이다. 이 레슨의 내용은 문제 유형과 무관하게 매번 쓰이므로 몸에 붙여 두는 편이 낫다.

## 1. 입력은 `sys.stdin` 으로 읽는다

```python
import sys
input = sys.stdin.readline
```

`input()` 은 매 호출마다 프롬프트 처리와 인코딩 검사를 하느라 느리다. 줄 수가 만 단위를 넘으면 이것만으로 시간 초과가 난다. 위 한 줄로 바꿔 두면 훨씬 빠르다.

단, `sys.stdin.readline` 은 **줄바꿈 문자를 그대로 붙여서** 돌려준다. 숫자로 바꿀 때는 `int()` 가 알아서 무시하지만, 문자열을 다룰 때는 반드시 `.rstrip()` 을 붙여야 한다.

```python
n = int(input())                          # 개행은 int 가 무시
a = list(map(int, input().split()))       # 공백으로 나눠 정수 리스트
name = input().rstrip()                   # 문자열은 개행 제거 필수
```

여러 줄을 통째로 읽어야 하면 한 번에 가져오는 편이 더 빠르다.

```python
data = sys.stdin.read().split()
n = int(data[0])
arr = list(map(int, data[1:1 + n]))
```

## 2. 출력은 모아서 한 번에

`print()` 를 반복문 안에서 수만 번 호출하면 그 자체가 병목이 된다. 결과를 리스트에 모았다가 한 번에 내보낸다.

```python
out = []
for x in result:
    out.append(str(x))
print("\n".join(out))
```

여기서 `join` 을 쓰는 이유는 앞 레슨에서 본 것처럼 문자열 `+=` 반복이 $O(N^2)$ 이기 때문이다. `join` 은 전체 길이를 한 번에 계산해 한 번만 할당하므로 $O(총 길이)$ 로 끝난다.

## 3. 상황별 자료구조

| 필요한 것 | 자료구조 | 핵심 연산 |
|---|---|---|
| 존재 여부 확인 | `set` | `x in s` 가 $O(1)$ |
| 키-값 대응, 개수 세기 | `dict`, `Counter` | 조회·갱신 $O(1)$ |
| 앞뒤로 넣고 빼기 (큐) | `collections.deque` | `popleft()` $O(1)$ |
| 항상 최솟값만 꺼내기 | `heapq` | 삽입·추출 $O(\log N)$ |
| 순서가 중요한 뒤집기 (스택) | `list` | `append`/`pop` $O(1)$ |
| 정렬된 상태 유지 | `bisect` | 삽입 위치 찾기 $O(\log N)$ |

```python
from collections import deque, Counter, defaultdict
import heapq, bisect
```

**`defaultdict` 이 편한 이유**는 없는 키를 처음 건드릴 때 자동으로 기본값을 만들어 주기 때문이다. 그래프 인접리스트를 만들 때 "키가 있나 먼저 확인"하는 코드가 사라진다.

```python
graph = defaultdict(list)
for u, v in edges:
    graph[u].append(v)
    graph[v].append(u)
```

**`heapq` 는 최소 힙만 제공**한다. 최대 힙이 필요하면 값의 부호를 뒤집어 넣고 꺼낼 때 되돌린다.

```python
heapq.heappush(h, -x)
biggest = -heapq.heappop(h)
```

## 4. 정렬 — 기준을 직접 지정하기

`key` 에 함수를 주면 그 함수의 반환값으로 비교한다. 튜플을 반환하면 **앞에서부터 순서대로** 비교하므로 다중 기준 정렬이 한 줄로 된다.

```python
# 나이 오름차순, 같으면 이름 사전순
people.sort(key=lambda p: (p[1], p[0]))

# 점수 내림차순, 같으면 이름 오름차순 — 숫자만 부호를 뒤집는다
people.sort(key=lambda p: (-p[1], p[0]))
```

> 문자열은 부호를 뒤집을 수 없으므로 방향이 섞이면 `reverse=True` 로는 해결되지 않는다. 숫자 항목만 음수로 만드는 위 방식이 정석이다.

파이썬 정렬은 **안정 정렬**이라 값이 같은 원소들의 기존 순서가 보존된다. 그래서 여러 기준을 나눠 적용하고 싶으면 **덜 중요한 기준부터 차례로 정렬**해도 결과가 같다.

## 5. 자주 쓰는 관용구

```python
# 2차원 배열 — 곱셈으로 만들면 같은 리스트를 참조하므로 반드시 컴프리헨션으로
board = [[0] * m for _ in range(n)]

# 격자 4방향 이동
dx, dy = [-1, 1, 0, 0], [0, 0, -1, 1]
for d in range(4):
    nx, ny = x + dx[d], y + dy[d]
    if 0 <= nx < n and 0 <= ny < m:
        ...

# 재귀 깊이 늘리기 (DFS 를 재귀로 짤 때)
sys.setrecursionlimit(10 ** 6)

# 누적합 — 구간 합을 O(1) 로
pre = [0] * (n + 1)
for i in range(n):
    pre[i + 1] = pre[i] + arr[i]
# arr[l..r] 의 합 = pre[r + 1] - pre[l]
```

> **`[[0] * m] * n` 은 대표적인 함정이다.** 바깥 곱셈은 같은 리스트 객체의 참조를 $n$ 개 복사할 뿐이라, 한 행을 고치면 모든 행이 같이 바뀐다. 반드시 컴프리헨션으로 만든다.

## 6. 첫 문제를 직접 짜 보기

아래 연습문제부터는 **에디터에 직접 코드를 작성하고 테스트케이스로 채점**받는다. 채점은 `solve` 함수를 호출해 반환값을 비교하는 방식이라, 백준처럼 입력을 읽고 출력하는 대신 **함수의 인자로 값을 받고 결과를 반환**하면 된다.

```python
# 백준 스타일 (실제 제출용)
n = int(input())
print(n * 2)

# 이 사이트의 연습 스타일 (채점용)
def solve(n):
    return n * 2
```

입출력 처리가 빠져 있을 뿐 알고리즘 부분은 완전히 같으므로, 여기서 통과한 코드는 입출력만 붙이면 그대로 제출할 수 있다.

## 정리

- `input = sys.stdin.readline` 로 바꾸고, 문자열은 `.rstrip()` 을 붙인다.
- 출력은 리스트에 모아 **`"\n".join`** 으로 한 번에 내보낸다.
- 존재 확인은 `set`, 큐는 `deque`, 최솟값 반복 추출은 `heapq`.
- 다중 기준 정렬은 **튜플 key**, 방향이 섞이면 숫자에 음수를 씌운다.
- 2차원 배열은 반드시 **컴프리헨션**으로 만든다.
- 연습문제는 `solve` 함수의 **반환값**으로 채점한다 — 알고리즘은 제출 코드와 동일하다.
