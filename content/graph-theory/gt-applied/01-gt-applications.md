---
id: gt-applications
title: "응용 — 네트워크 분석 · GNN · 코딩테스트"
level: core
minutes: 34
tags: ["중심성", "GNN", "코딩테스트"]
prereq: [gt-spectral, gt-flow-matching]
summary: "이론을 실제 문제에 붙이는 법과 문제 유형 판별"
---

> 그래프 이론을 배우는 이유는 두 가지다. **① 실제 네트워크를 분석하기 위해**, **② 문제를 그래프로 환원해 알려진 알고리즘으로 풀기 위해.** 후자가 코딩테스트와 실무 문제 해결의 핵심 기술이다.

## 중심성 — 누가 중요한가

| 지표 | 정의 | 해석 |
|---|---|---|
| **차수 중심성** | $\deg(v)$ | 직접 연결이 많음 |
| **매개 중심성** | $\sum\frac{\sigma_{st}(v)}{\sigma_{st}}$ | **정보의 관문** |
| 근접 중심성 | $\frac{n-1}{\sum_u d(v,u)}$ | 전체에 빠르게 도달 |

**중심성(centrality)** 이란 "이 노드가 네트워크에서 얼마나 중요한가"를 재는 지표인데, 중요함의 뜻이 여럿이라 지표도 여럿이다. **매개 중심성**의 $\sigma_{st}$ 는 $s$–$t$ 최단경로의 개수, $\sigma_{st}(v)$ 는 그중 $v$ 를 지나는 것의 개수다. 즉 **남들이 오가는 길목에 얼마나 자주 놓이는가

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="150" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="91" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">차수</text><text x="91" y="80" text-anchor="middle" font-size="10" fill="#22303C">직접 연결</text>
<rect x="182" y="40" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="257" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">매개</text><text x="257" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">관문</text>
<rect x="348" y="40" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="423" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">근접</text><text x="423" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">도달</text>
<rect x="514" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="589" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">고유벡터</text><text x="589" y="80" text-anchor="middle" font-size="10" fill="#166B3A">영향력</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">무엇을 중요하다고 보느냐가 중심성을 고른다</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">PageRank 감쇠는 막다른 노드와 수렴 속도를 동시에 해결</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#166B3A">커뮤니티: 루뱅(모듈러리티)이 실무, 스펙트럼이 이론 보장</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#8A4B12">GNN 은 메시지 패싱. 1-WL 한계, 과평활화·과압축이 과제</text>
</svg>
<figcaption>중심성은 중요함의 정의다. 차수는 직접 연결, 매개는 최단경로의 관문, 근접은 평균 도달, 고유벡터/PageRank는 중요한 이웃에게 인정받는 영향력이다. 커뮤니티 탐지는 루뱅이 실무 표준이다.</figcaption>
</figure>

**를 잰다. 친구가 많지 않아도 두 집단을 잇는 유일한 다리라면 이 값이 높다.
| **고유벡터 중심성** | $A\mathbf{x}=\lambda\mathbf{x}$ | 중요한 노드와 연결됨 |
| **PageRank** | 감쇠 랜덤워크의 정상분포 | 방향 그래프용 고유벡터 중심성 |

**매개 중심성이 높은 노드**는 제거하면 네트워크가 분단된다 — 절단점의 정량적 버전이다. 조직 내 정보 브로커, 교통망의 병목 구간을 찾는 데 쓴다.

계산 비용은 $O(nm)$ (Brandes 알고리즘)으로 대규모에서는 샘플링 근사를 쓴다.

### PageRank

$$\mathbf{r}=d\,P\mathbf{r}+\frac{1-d}{n}\mathbf{1}, \qquad d=0.85$$

감쇠 인자 $d$ 가 하는 일:

- **막다른 노드(dangling)** 문제 해결 — 나가는 링크가 없는 페이지에 도착하면 확률이 갇혀 버리는데, 일정 확률로 아무 페이지나 임의 점프하게 하면 빠져나온다
- $|\lambda_2|\le d$ 를 보장해 **수렴 속도 확보** (앞 장의 스펙트럼 갭)

**거듭제곱법**은 곱하기를 반복해 최대 고유값의 고유벡터를 얻는 방법이다. 웹 규모에서도 $0.85^k$ 로 오차가 줄어 수십 회 반복이면 수렴한다.

## 커뮤니티 탐지

### 모듈러리티

$$Q=\frac{1}{2m}\sum_{ij}\left(A_{ij}-\frac{k_ik_j}{2m}\right)\delta(c_i,c_j)$$

**모듈러리티**는 **"무작위였다면 기대될 것보다 내부 간선이 얼마나 더 많은가"** 를 잰다. $\delta(c_i,c_j)$ 는 두 노드가 같은 커뮤니티일 때만 1 인 기호이므로, 같은 그룹 안의 간선만 세는 셈이다. 빼 주는 $\frac{k_ik_j}{2m}$ 은 차수만 그대로 두고 간선을 무작위로 다시 이었을 때 그 쌍이 연결될 기댓값이다. 이 기준선이 필요한 이유는, 인기 노드끼리는 아무 이유 없이도 자주 연결되므로 그냥 간선 수만 세면 허브들이 무조건 한 그룹으로 묶이기 때문이다.

**루뱅(Louvain) 알고리즘**: 모듈러리티를 탐욕적으로 최대화하며 계층적으로 병합한다. 수백만 노드에서도 빠르다.

> **해상도 한계(resolution limit)**: 모듈러리티 최대화는 전체 그래프 크기 $m$ 을 기준으로 기댓값을 계산하기 때문에, 그래프가 크면 작은 커뮤니티는 통째로 더 큰 덩어리에 흡수되는 편이 점수가 높아진다. 즉 **네트워크가 클수록 작은 커뮤니티를 못 본다.** 해상도 매개변수를 조정하거나 전도도 같은 다른 지표를 병용한다.

### 방법 비교

| 방법 | 특징 |
|---|---|
| 루뱅/라이덴 | 빠름, 대규모, 실무 표준 |
| **스펙트럼 클러스터링** | 이론적 보장(치거), $k$ 를 지정 |
| 레이블 전파 | 매우 빠름, 결과가 불안정 |
| 확률 블록 모델(SBM) | 통계적 모델, 추론 기반 |

## 그래프 신경망 (GNN)

### 메시지 패싱 프레임워크

$$\mathbf{h}_v^{(k+1)}=\text{UPDATE}\left(\mathbf{h}_v^{(k)},\ \text{AGGREGATE}\left(\{\mathbf{h}_u^{(k)}: u\in N(v)\}\right)\right)$$

**메시지 패싱**이란 각 노드가 이웃들의 표현을 모아(**AGGREGATE**) 자기 표현을 갱신하는(**UPDATE**) 일을 반복하는 방식이다. 한 번 반복할 때마다 정보가 한 칸씩 퍼지므로 $k$ 층을 쌓으면 $k$ 홉 이웃까지 반영된다. $N(v)$ 는 $v$ 의 이웃 집합이다.

| 모델 | 집계 방식 |
|---|---|
| GCN | 정규화된 평균 |
| GraphSAGE | 평균/최대/LSTM, 이웃을 전부 보지 않고 일부만 뽑아 쓰는 **이웃 샘플링** |
| **GAT** | 이웃마다 중요도를 학습해 가중 합하는 어텐션 방식 |
| GIN | 평균 대신 **합**을 쓴다. 평균은 이웃이 2개든 4개든 같은 값을 낼 수 있어 개수 정보가 사라지는데, 합은 그것을 보존해 표현력이 최대가 된다 |

### 표현력의 한계

**메시지 패싱 GNN 은 1-WL(Weisfeiler-Leman) 검사보다 강할 수 없다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">메시지 패싱</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">이웃 정보를 모은다</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">1-WL 한계</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">같은 색깔이면 구분 못 함</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">표현력이 1-WL 테스트에 묶인다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">과평활화·과압축·확장성이 실무 과제</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">중심성·커뮤니티·GNN 이 응용의 세 축</text>
</svg>
<figcaption>GNN은 각 노드가 이웃에게 메시지를 보내 특징을 갱신한다. 이 과정은 1차원 Weisfeiler-Lehman 테스트와 같은 표현력 한계를 갖고, 깊어지면 과평활화, 커지면 과압축과 확장성 문제가 생긴다.</figcaption>
</figure>

**

즉 1-WL 이 구별하지 못하는 그래프 쌍을 GNN 도 구별하지 못한다. 대표적인 예가 **삼각형 두 개**와 **육각형 하나**다. 두 경우 모두 모든 노드의 차수가 2 이고 이웃의 차수도 전부 2 라, 이웃 정보만 아무리 모아도 영원히 똑같아 보인다. 사람 눈에는 전혀 다른 그래프인데도 그렇다. 앞 장의 그래프 동형 문제와 직결된다.

**대응**: 라플라시안 고유벡터를 좌표처럼 붙여 주는 **위치 인코딩**(트랜스포머의 위치 인코딩과 같은 발상), 삼각형 같은 부분구조의 개수를 특징으로 세어 넣기, 노드 쌍 단위로 메시지를 주고받는 고차 GNN.

### 실무 문제

| 문제 | 원인 | 대응 |
|---|---|---|
| **과평활화** | 층이 깊으면 모든 노드가 비슷해짐 (저주파 필터 반복) | 잔차 연결, 정규화, 얕게 |
| **과압축(over-squashing)** | 멀리 있는 수많은 노드의 정보가 좁은 병목 간선을 지나며 고정 크기 벡터 하나에 욱여넣어진다. 층을 늘려도 정보가 살아남지 못한다 | 병목을 우회하는 간선을 인위적으로 추가하는 **그래프 재배선**, 모든 노드와 이어진 **가상 노드** 두기 |
| 이웃 폭발 | $k$홉 이웃이 지수적으로 늘어 한 노드 계산에 그래프 절반이 필요해진다 | 이웃 샘플링(GraphSAGE) |
| 확장성 | 전체 그래프가 메모리에 안 들어감 | 미니배치 서브그래프, 클러스터-GCN |

## 코딩테스트 — 문제 유형 판별

**문제를 읽고 "이건 무슨 그래프 문제인가"를 판별하는 것이 절반**이다.

| 문제 키워드 | 알고리즘 |
|---|---|
| 최소 이동 횟수, 비가중 최단거리 | **BFS** |
| 가중치 있는 최단거리 | **다익스트라** |
| 음수 가중치, 사이클 검출 | 벨만-포드 |
| 모든 쌍 거리, $n\le500$ | 플로이드-워셜 |
| 모두 연결하는 최소 비용 | **MST (크루스칼)** |
| 그룹 관리, 같은 집합인가 | **Union-Find** |
| 선행 조건, 순서 정하기 | **위상정렬** |
| 서로 도달 가능한 그룹 | SCC |
| 짝 짓기, 최대 배정 | **이분 매칭** |
| 최대 처리량, 최소 제거 비용 | **최대유량/최소컷** |
| 모든 경우 탐색, 조합 | DFS + 백트래킹 |
| 격자에서 이동 | BFS (방향 배열) |
| 트리에서 서브트리 정보 | 트리 DP |
| 트리 경로 질의 | LCA |

### 자주 나오는 함정

1. **인덱스 0-based vs 1-based** — 문제 조건 확인
2. **무방향 그래프에 간선 양쪽 추가** 빠뜨림
3. **방문 체크 시점** — BFS 에서는 큐에 **넣을 때** 방문 표시를 해야 한다. 꺼낼 때 하면 같은 정점이 여러 이웃에 의해 중복으로 큐에 들어가 시간과 메모리가 폭증한다
4. **다익스트라에 음수 간선** — 틀린 답
5. **재귀 DFS 스택 오버플로** — $n$ 이 크면 반복 구현
6. **자기 루프·다중 간선** 처리
7. **연결 그래프 가정** — 여러 컴포넌트일 수 있음
8. **오버플로** — 거리 합이 `int` 범위를 넘을 수 있다. 특히 초기값을 무한대 대신 큰 수로 두었다면 거기에 가중치를 더하는 순간 넘칠 수 있으므로, 갱신 전에 도달 가능한지부터 확인한다

### 격자 문제 템플릿

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">키워드 → 알고리즘</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">코딩테스트의 절반</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">함정</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#D6455D">방문 시점 · 음수 간선</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">격자</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">그래프 문제</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">방향 배열로 BFS/DFS 를 그대로 적용한다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">최단+가중은 다익스트라, 음수면 벨만, 도달은 DFS/BFS</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">도구: NetworkX 분석, PyG/DGL 은 GNN, Neo4j 는 질의</text>
</svg>
<figcaption>코딩테스트는 문제 키워드를 알고리즘에 매핑하는 일이 절반이다. 방문 체크 시점과 음수 간선이 대표적 함정이고, 격자 문제는 칸을 정점으로 둔 그래프라 방향 배열로 BFS/DFS를 그대로 쓴다.</figcaption>
</figure>



```python
dx = [-1, 1, 0, 0]   # 4방향
dy = [0, 0, -1, 1]

for d in range(4):
    nx, ny = x + dx[d], y + dy[d]
    if 0 <= nx < N and 0 <= ny < M and not visited[nx][ny]:
        ...
```

격자는 정점 $NM$개, 간선 $O(NM)$ 개인 그래프다. **BFS/DFS 가 그대로 적용**된다.

## 실무 도구

| 도구 | 용도 |
|---|---|
| **NetworkX** (Python) | 분석·프로토타이핑, 중규모 |
| igraph | 더 빠름, R/Python |
| **PyTorch Geometric / DGL** | GNN |
| Neo4j | 그래프 DB, Cypher 질의 |
| SNAP, Gunrock | 대규모·GPU |

## 정리

- 중심성: 차수(직접) · **매개(관문)** · 근접(도달) · **고유벡터/PageRank(영향력)**.
- PageRank 의 감쇠 인자는 막다른 노드 문제와 **수렴 속도**를 동시에 해결한다.
- 커뮤니티 탐지는 **모듈러리티 최대화(루뱅)** 가 실무 표준, 스펙트럼 방법이 이론적 보장.
- GNN 은 메시지 패싱이며 **1-WL 표현력 한계**를 갖는다. 과평활화·과압축·확장성이 실무 과제.
- 코딩테스트는 **키워드 → 알고리즘 매핑**이 절반. 방문 체크 시점과 음수 간선이 대표적 함정.
- 격자 문제는 그래프 문제다 — 방향 배열로 BFS/DFS 를 그대로 적용한다.
- 매개 중심성이 높은 노드는 제거하면 네트워크가 분단된다. 절단점의 정량 버전.
- 도구는 규모로 고른다. NetworkX 분석, PyG/DGL 은 GNN, Neo4j 는 그래프 DB.
