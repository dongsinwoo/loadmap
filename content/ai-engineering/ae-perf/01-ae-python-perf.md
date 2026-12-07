---
id: ae-python-perf
title: "파이썬 성능 실무 — 측정하고, 자료구조를 바꾸고, 벡터화한다"
level: core
minutes: 38
tags: ["프로파일링", "자료구조", "메모리", "병렬"]
prereq: [ae-testable]
summary: "느린 코드의 원인은 대부분 알고리즘이 아니라 자료구조다"
---

> 데이터 처리 코드가 느릴 때 사람들은 멀티프로세싱부터 떠올린다. 실제로는 **자료구조를 하나 바꾸는 것만으로 100배 빨라지는 경우**가 훨씬 흔하다. 순서는 항상 **측정 → 자료구조 → 벡터화 → 병렬**이다.

## 1. 측정 없이 최적화하지 않는다

```python
import cProfile, pstats

cProfile.run("main()", "prof.out")
pstats.Stats("prof.out").sort_stats("cumulative").print_stats(20)
```

| 도구 | 용도 |
|---|---|
| `cProfile` | 함수별 호출 횟수·누적 시간 — **첫 도구** |
| `line_profiler` (`@profile`) | **줄 단위** — 병목 함수를 특정한 뒤 |
| `memory_profiler` | 줄 단위 메모리 |
| `time.perf_counter()` | 특정 구간 수동 측정 |

**읽는 법**: `cumulative` 로 정렬해 위에서부터 본다. 자기 코드가 아닌 라이브러리 함수가 위에 있으면, **그것을 호출하는 내 코드**를 찾는다.

### tottime 과 cumtime — 두 숫자의 차이

```
   ncalls  tottime  cumtime  filename:lineno(function)
        1    0.100   10.000  pipeline.py:12(main)
        1    0.300    9.200  pipeline.py:30(preprocess)
        1    0.400    8.700  frame.py:9423(apply)
   500000    8.300    8.300  pipeline.py:41(<lambda>)
        1    0.050    0.700  pipeline.py:55(train)
```

<figure>
<svg width="680" viewBox="0 0 680 214" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g stroke="#9AAAB8" stroke-width="1.3"><line x1="150" y1="50" x2="150" y2="66"/><line x1="150" y1="50" x2="470" y2="66"/><line x1="150" y1="104" x2="150" y2="120"/><line x1="150" y1="158" x2="150" y2="174"/></g>
<g font-size="12" font-family="IBM Plex Mono,monospace">
<rect x="40" y="14" width="220" height="36" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="52" y="37" fill="#22303C">main</text>
<rect x="40" y="68" width="220" height="36" rx="6" fill="#FFF" stroke="#3D4A8C" stroke-width="2"/><text x="52" y="91" fill="#3D4A8C" font-weight="700">preprocess  ← 내 코드</text>
<rect x="40" y="122" width="220" height="36" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="52" y="145" fill="#22303C">df.apply</text>
<rect x="40" y="176" width="220" height="36" rx="6" fill="#FDF1F3" stroke="#D6455D" stroke-width="2"/><text x="52" y="199" fill="#D6455D" font-weight="700">&lt;lambda&gt; × 500,000</text>
<rect x="360" y="68" width="220" height="36" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="372" y="91" fill="#22303C">train</text>
</g>
<g font-size="10.5" fill="#5E6B78" text-anchor="end"><text x="252" y="30">cum 10.0</text><text x="252" y="44">tot 0.1</text><text x="252" y="84" fill="#3D4A8C">cum 9.2</text><text x="252" y="98" fill="#3D4A8C">tot 0.3</text><text x="252" y="138">cum 8.7</text><text x="252" y="152">tot 0.4</text><text x="252" y="192" fill="#D6455D">cum 8.3</text><text x="252" y="206" fill="#D6455D">tot 8.3</text><text x="572" y="84">cum 0.7</text><text x="572" y="98">tot 0.05</text></g>
<g font-size="11.5">
<text x="290" y="132" fill="#22303C"><tspan font-weight="700">cumtime</tspan> = 자신 + 호출한 모든 것</text>
<text x="290" y="150" fill="#5E6B78">→ "어느 가지가 무거운가"를 위에서 좁힌다</text>
<text x="290" y="180" fill="#22303C"><tspan font-weight="700">tottime</tspan> = 자기 몸통에서만 쓴 시간</text>
<text x="290" y="198" fill="#5E6B78">→ "실제로 시간을 태우는 잎"을 찾는다</text>
</g>
</svg>
<figcaption>cumtime 으로 가지를 따라 내려가다(main → preprocess → apply), tottime 이 큰 잎(lambda 50만 번)을 만나면 원인이다. 고칠 곳은 잎이 아니라 그 잎을 50만 번 부르게 만든 내 코드(preprocess 의 apply 호출)다.</figcaption>
</figure>

**`ncalls` 도 꼭 본다.** 함수 하나의 tottime 이 크면 함수 자체가 느린 것이지만, 한 번은 빠른데 **50만 번 불린다면** 고칠 것은 함수가 아니라 호출 구조(행 단위 반복 → 벡터화)다.

### 운영 중인 프로세스는 py-spy 로

배치 잡이 "가끔" 느려지거나 서버가 특정 시간에만 무거워지면, 코드를 고쳐 cProfile 을 넣고 재현할 여유가 없다. **py-spy** 는 실행 중인 프로세스에 붙어 코드 수정 없이 샘플링한다.

```bash
py-spy top  --pid 12345                       # 지금 무엇을 하고 있나 (top 처럼)
py-spy record --pid 12345 -o profile.svg -d 30  # 30초 샘플링 → 플레임 그래프
```

플레임 그래프는 가로 폭이 시간 비율이다. **넓은 판을 위에서 아래로 따라 내려가면** cumtime 을 좁혀 가는 것과 같은 작업이 한눈에 된다.

```python
from contextlib import contextmanager
import time

@contextmanager
def timed(label):
    t = time.perf_counter()
    yield
    print(f"{label}: {time.perf_counter() - t:.3f}s")

with timed("전처리"):
    df = preprocess(df)
```

> **직감은 거의 항상 틀린다.** "이 반복문이 느릴 것 같다"고 생각한 곳이 전체의 2%이고, 무심코 쓴 `df.apply` 한 줄이 90%인 경우가 흔하다. 30초짜리 프로파일링이 하루치 최적화를 절약한다.

## 2. 자료구조 — 가장 큰 레버

| 연산 | list | set / dict | deque |
|---|---|---|---|
| `x in c` | $O(N)$ | **$O(1)$** | $O(N)$ |
| 앞에서 꺼내기 | $O(N)$ | — | **$O(1)$** |
| 뒤에 추가 | $O(1)$ | $O(1)$ | $O(1)$ |
| 인덱스 접근 | $O(1)$ | — | $O(N)$ |

```python
# ✗ O(N*M) — 10만 × 10만 이면 사실상 안 끝난다
valid_ids = [1, 5, 9, ...]           # 리스트
filtered = [r for r in rows if r["id"] in valid_ids]

# ○ O(N) — set 하나로 끝
valid_ids = set(valid_ids)
filtered = [r for r in rows if r["id"] in valid_ids]
```

**실무에서 "왜 이렇게 느리지?"의 1순위 원인이 이것이다.** 코드는 똑같이 생겼는데 자료구조 하나 차이로 몇 시간과 몇 초가 갈린다.

<figure>
<svg width="680" viewBox="0 0 680 206" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pf2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="pf2g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="14" y="20" font-size="12.5" font-weight="700" fill="#D6455D">list — 9 in [...] : 앞에서부터 하나씩 비교</text>
<g font-size="12" text-anchor="middle" font-family="IBM Plex Mono,monospace">
<g fill="#FDF1F3" stroke="#D6455D"><rect x="14" y="34" width="44" height="30" rx="4"/><rect x="62" y="34" width="44" height="30" rx="4"/><rect x="110" y="34" width="44" height="30" rx="4"/><rect x="158" y="34" width="44" height="30" rx="4"/><rect x="206" y="34" width="44" height="30" rx="4"/><rect x="254" y="34" width="44" height="30" rx="4"/></g>
<rect x="302" y="34" width="44" height="30" rx="4" fill="#D6455D"/>
<g fill="#22303C"><text x="36" y="54">4</text><text x="84" y="54">17</text><text x="132" y="54">2</text><text x="180" y="54">31</text><text x="228" y="54">8</text><text x="276" y="54">25</text></g><text x="324" y="54" fill="#FFF" font-weight="700">9</text>
</g>
<path d="M36,70 C50,84 70,84 82,70 M84,70 C98,84 118,84 130,70 M132,70 C146,84 166,84 178,70 M180,70 C194,84 214,84 226,70 M228,70 C242,84 262,84 274,70 M276,70 C290,84 310,84 320,72" fill="none" stroke="#D6455D" stroke-width="1.3" marker-end="url(#pf2)"/>
<text x="370" y="54" font-size="11.5" fill="#D6455D">7번 비교 · 평균 N/2 번 → O(N)</text>
<line x1="14" y1="104" x2="666" y2="104" stroke="#E1E7EC"/>
<text x="14" y="128" font-size="12.5" font-weight="700" fill="#166B3A">set — 9 in {...} : 해시로 위치를 계산해 바로 간다</text>
<g font-size="12" text-anchor="middle">
<rect x="14" y="146" width="110" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="69" y="168" fill="#166B3A" font-family="IBM Plex Mono,monospace">hash(9) % 8</text>
<text x="160" y="168" fill="#166B3A" font-family="IBM Plex Mono,monospace">= 1</text>
</g>
<g font-size="11" text-anchor="middle" font-family="IBM Plex Mono,monospace">
<g fill="#F4F7F9" stroke="#9AAAB8"><rect x="230" y="146" width="44" height="34" rx="4"/><rect x="326" y="146" width="44" height="34" rx="4"/><rect x="374" y="146" width="44" height="34" rx="4"/><rect x="422" y="146" width="44" height="34" rx="4"/><rect x="470" y="146" width="44" height="34" rx="4"/><rect x="518" y="146" width="44" height="34" rx="4"/><rect x="566" y="146" width="44" height="34" rx="4"/></g>
<rect x="278" y="146" width="44" height="34" rx="4" fill="#1F8A4C"/>
<g fill="#5E6B78"><text x="252" y="196">0</text><text x="300" y="196">1</text><text x="348" y="196">2</text><text x="396" y="196">3</text><text x="444" y="196">4</text><text x="492" y="196">5</text><text x="540" y="196">6</text><text x="588" y="196">7</text></g>
<g fill="#22303C"><text x="252" y="167">8</text><text x="348" y="167">2</text><text x="396" y="167">—</text><text x="444" y="167">4</text><text x="492" y="167">—</text><text x="540" y="167">—</text><text x="588" y="167">31</text></g><text x="300" y="167" fill="#FFF" font-weight="700">9</text>
</g>
<path d="M180,163 C220,163 250,130 296,144" fill="none" stroke="#1F8A4C" stroke-width="1.5" marker-end="url(#pf2g)"/>
<text x="610" y="136" text-anchor="end" font-size="11.5" fill="#166B3A">1번 → O(1)</text>
</svg>
<figcaption>리스트는 원하는 값이 어디 있는지 모르니 처음부터 훑는다. set·dict 는 값에서 "있어야 할 칸 번호"를 계산해 그 칸만 본다. 원소가 10만 개여도 보는 칸은 대개 하나다(아래 칸 배치는 원리를 보이기 위한 단순화).</figcaption>
</figure>

**직접 재 보면 감이 온다.** (숫자는 환경마다 다르지만 비율은 비슷하다.)

```python
import timeit
ids_list = list(range(100_000))
ids_set = set(ids_list)

timeit.timeit(lambda: 99_999 in ids_list, number=1_000)   # 약 0.5~1초 — 매번 10만 개를 훑는다
timeit.timeit(lambda: 99_999 in ids_set,  number=1_000)   # 수십 µs — 1만 배 안팎 차이
```

> set 으로 바꾸는 비용(한 번 $O(N)$ 훑기)은 **조회를 두 번 이상 하면** 이미 남는 장사다. 반복문 안에서 `in` 을 쓰고 있다면 거의 항상 바꿔야 한다.

### 조인은 딕셔너리로

```python
# ✗ O(N*M)
for row in rows:
    row["name"] = next(u["name"] for u in users if u["id"] == row["user_id"])

# ○ O(N+M) — 인덱스를 먼저 만든다
by_id = {u["id"]: u["name"] for u in users}
for row in rows:
    row["name"] = by_id.get(row["user_id"])
```

### 그 외 자주 쓰는 것들

```python
from collections import Counter, defaultdict, deque

Counter(labels).most_common(3)                    # 빈도
d = defaultdict(list); d[k].append(v)             # 그룹화 (setdefault 보다 빠르고 읽기 쉽다)
q = deque(maxlen=1000)                            # 최근 N개만 유지 (슬라이딩 윈도우)
```

```python
import heapq
heapq.nlargest(10, items, key=lambda x: x["score"])   # 전체 정렬 없이 상위 10개
```

**상위 k개만 필요한데 전체를 정렬하는 것**도 흔한 낭비다. $O(N \log N)$ 대신 $O(N \log k)$ 로 끝난다.

## 3. 문자열과 반복

```python
# ✗ O(N²) — 문자열은 불변이라 매번 전체 복사
s = ""
for part in parts:
    s += part

# ○ O(총 길이)
s = "".join(parts)
```

```python
# ✗ 반복문 안에서 리스트 앞에 삽입
for x in data:
    result.insert(0, x)       # O(N) × N = O(N²)

# ○
result = deque()
for x in data:
    result.appendleft(x)      # O(1)
```

## 4. 판다스 — apply 를 피한다

$$\texttt{iterrows} \;\lll\; \texttt{apply} \;\ll\; \texttt{벡터화 연산}$$

```python
# ✗ 최악 — 행마다 Series 객체를 만든다
for i, row in df.iterrows():
    df.at[i, "bmi"] = row["weight"] / (row["height"] ** 2)

# ✗ 나음 — 여전히 파이썬 반복
df["bmi"] = df.apply(lambda r: r["weight"] / r["height"] ** 2, axis=1)

# ○ 벡터화 — C 레벨에서 처리
df["bmi"] = df["weight"] / df["height"] ** 2
```

| 하고 싶은 것 | 벡터화 방법 |
|---|---|
| 조건 분기 | `np.where(cond, a, b)` |
| 여러 조건 | `np.select([c1, c2], [v1, v2], default=v3)` |
| 문자열 처리 | `df.col.str.lower()`, `.str.contains()` |
| 구간 나누기 | `pd.cut`, `pd.qcut` |
| 매핑 | `df.col.map(dict)` |
| 그룹 집계 | `df.groupby(k).agg(...)` |

```python
# 조건 분기 벡터화
df["grade"] = np.select(
    [df.score >= 90, df.score >= 70],
    ["A", "B"],
    default="C",
)
```

### 왜 벡터화가 빠른가

`a + b` 한 번을 파이썬 반복문으로 하면, 매 원소마다 인터프리터가 **바이트코드 해석 → 두 객체의 타입 확인 → 덧셈 함수 찾기 → 결과용 새 객체 할당 → 참조 카운트 갱신**을 한다. 실제 덧셈은 이 중 아주 작은 부분이다.

| | 파이썬 반복 | numpy / 판다스 벡터 연산 |
|---|---|---|
| 원소 표현 | 원소마다 별도 객체 (박싱된 float, 약 24바이트 + 포인터) | 연속 메모리의 날값 (8바이트) |
| 타입 확인 | 원소마다 | 배열당 한 번 |
| 루프 | 인터프리터 | 컴파일된 C 루프 (SIMD 활용) |
| 캐시 효율 | 객체가 흩어져 있음 | 연속 배열 — 캐시 적중 |

그래서 차이가 10~100배 난다. `apply(axis=1)` 은 이 비싼 경로를 그대로 타면서, 매 행마다 Series 객체까지 새로 만든다.

> **`apply(axis=1)` 은 판다스를 쓰면서 판다스를 안 쓰는 것이다.** 벡터화로 표현할 수 없는 복잡한 로직이라면, 애초에 데이터프레임이 아니라 딕셔너리 리스트로 처리하는 편이 빠른 경우도 많다.

### dtype 으로 메모리 줄이기

```python
df.info(memory_usage="deep")

df["category"] = df["category"].astype("category")   # 반복되는 문자열 → 큰 절감
df["count"] = pd.to_numeric(df["count"], downcast="integer")   # int64 → int8/16/32
```

**문자열 컬럼의 카디널리티가 낮으면 `category` 로 바꾸는 것만으로 메모리가 10분의 1이 되는 경우가 있다.** 그리고 메모리가 줄면 캐시 효율이 올라 속도도 함께 빨라진다.

### 큰 파일은 청크로

```python
total = 0
for chunk in pd.read_csv("big.csv", chunksize=100_000, usecols=NEEDED):
    total += chunk.value.sum()
```

**`usecols` 로 필요한 컬럼만 읽는 것**이 가장 싼 최적화다. 30개 컬럼 중 4개만 쓰는데 전부 읽는 코드가 흔하다.

| 형식 | 특징 |
|---|---|
| CSV | 느림, 타입 정보 없음 |
| **Parquet** | 컬럼형, 압축, 타입 보존 — **중간 산출물 기본값** |
| pickle | 빠르지만 버전·보안 문제 |

## 5. 제너레이터로 메모리 아끼기

```python
# ✗ 전부 메모리에 올린다
lines = open("huge.jsonl").readlines()
records = [json.loads(l) for l in lines]

# ○ 흘려보낸다
def read_records(path):
    with open(path, encoding="utf-8") as f:
        for line in f:
            yield json.loads(line)

for rec in read_records("huge.jsonl"):
    process(rec)
```

```python
from itertools import islice

def chunked(iterable, size):
    """제너레이터를 size 개씩 묶어 리스트로 내보낸다."""
    it = iter(iterable)
    while chunk := list(islice(it, size)):
        yield chunk
```

**배치 추론에서 매번 쓰는 패턴이다.** 전체를 메모리에 올리지 않으면서 배치 단위로 처리한다.

## 6. 캐싱

```python
from functools import lru_cache

@lru_cache(maxsize=10_000)          # maxsize 를 반드시 준다
def embed(text: str):
    return model.encode(text)
```

| 주의 | 이유 |
|---|---|
| `maxsize=None` 금지 | 무한히 자라 메모리 누수 |
| 인자는 해시 가능해야 | 리스트·딕셔너리 불가 |
| 가변 객체 반환 주의 | 호출자가 수정하면 캐시가 오염된다 |

```python
# 디스크 캐시 — 비싼 전처리 결과 재사용
from pathlib import Path
import pickle, hashlib

def cached(fn, key: str, cache_dir=Path(".cache")):
    cache_dir.mkdir(exist_ok=True)
    h = hashlib.sha256(key.encode()).hexdigest()[:16]
    p = cache_dir / f"{h}.pkl"
    if p.exists():
        return pickle.loads(p.read_bytes())
    out = fn()
    p.write_bytes(pickle.dumps(out))
    return out
```

> **캐시 키에 버전을 넣어라.** 전처리 로직을 바꿨는데 옛 캐시를 읽어 며칠을 헤매는 사고가 흔하다. `key = f"v3:{data_hash}:{params}"` 처럼 로직 버전을 포함시킨다.

## 7. 병렬 — 마지막 수단

| 작업 유형 | 도구 | 이유 |
|---|---|---|
| **I/O 대기** (API, 파일, DB) | `ThreadPoolExecutor`, `asyncio` | GIL 이 I/O 중에는 풀린다 |
| **CPU 연산** (순수 파이썬) | `ProcessPoolExecutor` | GIL 을 우회해야 한다 |
| 수치 연산 | numpy/판다스 벡터화 | **이미 C 레벨 병렬** |

<figure>
<svg width="680" viewBox="0 0 680 266" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="160" y="2" width="12" height="10" fill="#1F8A4C"/><text x="176" y="11" font-size="10.5" fill="#22303C">CPU 실행 (GIL 보유)</text>
<rect x="290" y="2" width="12" height="10" fill="#DCE5DE"/><text x="306" y="11" font-size="10.5" fill="#22303C">I/O 대기 (GIL 해제)</text>
<rect x="420" y="2" width="12" height="10" fill="#F0C58A"/><text x="436" y="11" font-size="10.5" fill="#22303C">프로세스 시작 · 피클 복사</text>
<text x="14" y="34" font-size="12" font-weight="700" fill="#166B3A">I/O 바운드 + 스레드 ✓</text>
<g font-size="11" fill="#5E6B78"><text x="14" y="52">스레드 1</text><text x="14" y="68">스레드 2</text><text x="14" y="84">스레드 3</text></g>
<g fill="#1F8A4C"><rect x="160" y="43" width="10" height="12"/><rect x="280" y="43" width="10" height="12"/><rect x="170" y="59" width="10" height="12"/><rect x="290" y="59" width="10" height="12"/><rect x="180" y="75" width="10" height="12"/><rect x="300" y="75" width="10" height="12"/></g>
<g fill="#DCE5DE"><rect x="170" y="43" width="110" height="12"/><rect x="180" y="59" width="110" height="12"/><rect x="190" y="75" width="110" height="12"/></g>
<text x="330" y="70" font-size="11.5" fill="#166B3A">기다리는 동안 GIL 을 놓으므로 대기가 겹친다 → 거의 1회분 시간</text>
<text x="14" y="118" font-size="12" font-weight="700" fill="#D6455D">CPU 바운드 + 스레드 ✗</text>
<g font-size="11" fill="#5E6B78"><text x="14" y="136">스레드 1</text><text x="14" y="152">스레드 2</text><text x="14" y="168">스레드 3</text></g>
<g fill="#1F8A4C">
<rect x="160" y="127" width="30" height="12"/><rect x="250" y="127" width="30" height="12"/><rect x="340" y="127" width="30" height="12"/><rect x="430" y="127" width="30" height="12"/>
<rect x="190" y="143" width="30" height="12"/><rect x="280" y="143" width="30" height="12"/><rect x="370" y="143" width="30" height="12"/><rect x="460" y="143" width="30" height="12"/>
<rect x="220" y="159" width="30" height="12"/><rect x="310" y="159" width="30" height="12"/><rect x="400" y="159" width="30" height="12"/><rect x="490" y="159" width="30" height="12"/>
</g>
<text x="530" y="146" font-size="11.5" fill="#D6455D">GIL 을 번갈아</text><text x="530" y="162" font-size="11.5" fill="#D6455D">잡을 뿐 — 순차와 같음</text>
<text x="14" y="202" font-size="12" font-weight="700" fill="#166B3A">CPU 바운드 + 프로세스 ✓</text>
<g font-size="11" fill="#5E6B78"><text x="14" y="220">프로세스 1</text><text x="14" y="236">프로세스 2</text><text x="14" y="252">프로세스 3</text></g>
<g fill="#F0C58A"><rect x="160" y="211" width="24" height="12"/><rect x="304" y="211" width="10" height="12"/><rect x="160" y="227" width="24" height="12"/><rect x="304" y="227" width="10" height="12"/><rect x="160" y="243" width="24" height="12"/><rect x="304" y="243" width="10" height="12"/></g>
<g fill="#1F8A4C"><rect x="184" y="211" width="120" height="12"/><rect x="184" y="227" width="120" height="12"/><rect x="184" y="243" width="120" height="12"/></g>
<text x="330" y="232" font-size="11.5" fill="#166B3A">코어마다 독립 GIL — 진짜 동시 실행</text>
<text x="330" y="248" font-size="11" fill="#8A4B12">대신 시작·데이터 복사 비용(노랑)이 붙는다</text>
<line x1="160" y1="262" x2="640" y2="262" stroke="#9AAAB8"/><text x="640" y="258" text-anchor="end" font-size="10.5" fill="#5E6B78">시간 →</text>
</svg>
<figcaption>CPython 의 GIL 은 "한 번에 한 스레드만 파이썬 바이트코드를 실행한다"는 잠금이다. I/O 를 기다리는 동안에는 GIL 을 놓으므로 스레드가 효과적이지만, 순수 파이썬 계산은 스레드를 늘려도 한 줄로 선다.</figcaption>
</figure>

**노란 막대가 커지는 경우를 조심한다.** 프로세스 풀에 큰 데이터프레임을 인자로 넘기면 각 작업마다 피클로 직렬화되어 복사된다. 계산이 1초인데 복사가 3초면 병렬화가 오히려 손해다. 큰 데이터는 **각 워커가 파일 경로만 받아 스스로 읽게** 하거나, 작업을 크게 묶어(chunk) 복사 횟수를 줄인다.

> numpy 의 행렬 연산, PyTorch 연산, 정규식 엔진처럼 **C 로 구현된 무거운 연산은 실행 중 GIL 을 놓는** 경우가 많다. 그래서 이런 작업은 스레드로도 병렬 효과가 난다. "CPU 바운드 = 무조건 프로세스"가 아니라, **순수 파이썬 코드로 도는 CPU 작업**이 프로세스 대상이다.

```python
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

# I/O 바운드
with ThreadPoolExecutor(max_workers=16) as ex:
    results = list(ex.map(fetch_url, urls))

# CPU 바운드
with ProcessPoolExecutor(max_workers=4) as ex:
    results = list(ex.map(heavy_compute, chunks))
```

**프로세스 풀의 함정**

- 인자와 반환값이 **피클되어 복사**된다 → 큰 데이터프레임을 넘기면 직렬화가 더 비싸다
- 프로세스 시작 비용이 있다 → 작업이 짧으면 손해
- 전역 상태가 공유되지 않는다

> **numpy·판다스 연산에 멀티프로세싱을 씌우는 것은 대개 손해다.** 이미 C 레벨에서 최적화되어 있고, 데이터 복사 비용만 추가된다. 병렬화가 효과를 보는 것은 **순수 파이썬 CPU 작업**이나 **I/O 대기**다.

## 8. 자주 쓰는 최적화 패턴 세 가지

### ① 조회를 미리 인덱싱

```python
by_key = {}
for r in rows:
    by_key.setdefault(r["key"], []).append(r)     # 한 번 훑고
# 이후 조회는 O(1)
```

### ② 중복 제거하며 순서 유지

```python
def dedupe(seq):
    seen = set()
    out = []
    for x in seq:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out
```

`list(set(seq))` 는 순서를 잃는다. 순서가 중요하면 위 패턴을 쓴다. (또는 `list(dict.fromkeys(seq))`)

### ③ 조기 종료

```python
# ✗ 리스트 컴프리헨션 — 전부 계산한 뒤에야 any 가 본다
if any([expensive(x) for x in items]):
    ...

# ○ 제너레이터 — 첫 True 에서 멈춘다
if any(expensive(x) for x in items):
    ...
```

**대괄호 하나 차이**로 전부 계산하느냐 조기 종료하느냐가 갈린다.

## 9. 최적화 순서

| 순위 | 조치 | 비용 |
|---|---|---|
| 1 | **프로파일링** | 30초 |
| 2 | 자료구조 교체 (list→set, 인덱싱) | 낮음 · **효과 큼** |
| 3 | 불필요한 계산 제거 (컬럼 선택, 조기 종료) | 낮음 |
| 4 | 벡터화 (apply 제거) | 중간 |
| 5 | 캐싱 | 중간 |
| 6 | 병렬화 | 높음 |
| 7 | Cython / Rust 확장 | 매우 높음 |

> **6번부터 시작하는 사람이 많다.** 멀티프로세싱은 코드를 복잡하게 만들고 디버깅을 어렵게 하는데, 2번으로 100배를 얻을 수 있는 상황이 흔하다. **위에서부터 순서대로** 간다.

## 정리

- **측정 먼저.** 직감은 거의 항상 틀린다
- cumtime 으로 가지를 좁히고, tottime·ncalls 로 잎을 찾는다. 운영 중이면 **py-spy**
- 느린 원인 1위는 알고리즘이 아니라 **`in` 을 리스트에 쓰는 것**
- 조인은 **딕셔너리 인덱스**로, 상위 k개는 **heapq**
- 판다스는 **`apply(axis=1)` 을 벗어나는 것**이 핵심
- `usecols`·`category` dtype·**Parquet** 로 I/O 와 메모리를 줄인다
- 캐시에는 **`maxsize` 와 버전 키**를 반드시 넣는다
- 병렬은 **마지막**. I/O 는 스레드, 순수 파이썬 CPU 는 프로세스 — 프로세스엔 **복사 비용**이 붙는다
