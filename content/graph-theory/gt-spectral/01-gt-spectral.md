---
id: gt-spectral
title: "스펙트럼 그래프 이론"
level: advanced
minutes: 38
tags: ["라플라시안", "피들러벡터", "스펙트럼클러스터링"]
prereq: [gt-definitions, gt-tree-mst]
summary: "그래프를 행렬로 바꾸면 선형대수가 조합론을 푼다"
---

> 그래프를 행렬로 표현하고 **고유값을 보면** 연결성·클러스터·확산 속도가 드러난다. 이산적 조합 구조를 연속적 선형대수로 다루는 이 다리가 스펙트럼 그래프 이론이며, 스펙트럼 클러스터링과 그래프 신경망의 뿌리다.

## 그래프 라플라시안

$$L=D-A$$

- $D$ = 대각선에 각 정점의 차수를 놓은 **차수 대각행렬**
- $A$ = 인접행렬

**그래프 라플라시안**이라는 이름은 미적분의 라플라시안 연산자에서 왔다. 라플라시안이 "그 점의 값과 주변 평균의 차이"를 재는 것처럼, $L\mathbf{x}$ 의 각 성분은 $\deg(i)x_i-\sum_{j\sim i}x_j$, 즉 자기 값과 이웃 값들의 차이를 모은 것이다. 연속 공간의 확산 이론을 그래프 위로 그대로 옮겨 오는 다리다.

### 핵심 성질 — 이차형식

$$\mathbf{x}^TL\mathbf{x}=\sum_{(i,j)\in E}(x_i-x_j)^2$$

**"인접한 정점의 값 차이 제곱의 합"** 이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">L = D - A</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">이웃 값 차이의 제곱합</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">λ=0 중복도</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">연결요소 개수</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">이웃 값 차이의 제곱합. 모든 스펙트럼 성질의 근원</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">L psd, 상수벡터가 λ=0. 연결이면 커널 차원 1</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">행렬-트리: 신장 트리 개수 = 고유값 곱</text>
</svg>
<figcaption>라플라시안 L=D−A 의 이차형식은 이웃한 정점 값 차이의 제곱합이다. 그래서 L은 양반정치고, 0 고유값의 중복도가 연결요소 개수다. 이 한 줄이 분할, 클러스터링, 신장 트리 개수 공식의 공통 뿌리이다.</figcaption>
</figure>

이 한 줄에서 모든 것이 나온다.

- 항상 $\ge0$ → **$L$ 은 양반정치**, 모든 고유값 $\ge0$
- $L$ 은 대칭 → 실고유값, 직교 대각화 (스펙트럼 정리)
- $L\mathbf{1}=\mathbf{0}$ → **$\lambda_1=0$ 이 항상 존재**, 고유벡터는 상수벡터

$$0=\lambda_1\le\lambda_2\le\cdots\le\lambda_n$$

## 연결성과 고유값

> **$\lambda=0$ 의 중복도 = 연결요소의 개수**

**직관**: 고유값 0 의 고유벡터란 $\mathbf{x}^TL\mathbf{x}=0$ 인 것이고, 위 이차형식이 제곱의 합이므로 이는 **연결된 정점끼리 값이 완전히 같다**는 뜻이다. 그러면 각 연결요소마다 "그 요소 안에서만 1, 나머지는 0"인 벡터를 만들 수 있고 이들이 서로 독립이므로, 요소 개수만큼 0 고유값이 나온다. **덩어리 수를 고유값만 보고 셀 수 있다**는 것이다.

### 대수적 연결도 (피들러 값)

$$\lambda_2 = \text{두 번째로 작은 고유값}$$

$$\lambda_2>0 \iff \text{그래프가 연결됨}$$

**$\lambda_2$ 가 클수록 잘 연결되어 있다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">피들러 λ2</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">연결 품질</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">부호 분할</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">좋은 컷</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">치거</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">근사 보장</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">λ2 가 작으면 거의 끊긴 그래프. 벡터 부호가 두 덩어리</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">스펙트럼 클러스터링은 비구형 클러스터를 찾는다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">차수 편차가 크면 정규화 라플라시안</text>
</svg>
<figcaption>두 번째 고유값(피들러 값)이 연결 품질을 재고, 해당 고유벡터의 부호가 좋은 분할을 준다. 치거 부등식이 이 분할에 근사 보장을 주므로 휴리스틱이 아니다. 차수 편차가 크면 정규화 버전을 쓴다.</figcaption>
</figure>

** 그래서 "대수적 연결도"라 부른다.

| $\lambda_2$ | 의미 |
|---|---|
| 0 | 비연결 |
| 작음 | 병목이 있음 (두 덩어리가 가늘게 연결) |
| 큼 | 조밀하게 연결, 확장성(expander) |

$\lambda_2$ 가 0 에서 살짝 떨어져 있다는 것은 "완전히 끊어져 있지는 않지만 거의 끊어질 뻔했다"는 뜻이다. 그래서 이 값이 **끊어짐에서 얼마나 멀리 있는가**를 연속적으로 재는 척도가 된다.

### 피들러 벡터와 그래프 분할

$\lambda_2$ 에 대응하는 고유벡터를 **피들러 벡터**라 한다. 그 **부호로 정점을 두 그룹으로 나누면 좋은 분할**이 된다.

**이유** — 레일리 몫 관점:

$$\lambda_2=\min_{\mathbf{x}\perp\mathbf{1}}\frac{\mathbf{x}^TL\mathbf{x}}{\mathbf{x}^T\mathbf{x}}=\min\frac{\sum_{(i,j)\in E}(x_i-x_j)^2}{\sum_i x_i^2}$$

**"연결된 정점끼리는 값을 비슷하게, 전체적으로는 퍼지게"** 하는 배치를 찾는 것이다. 자연스럽게 같은 덩어리는 뭉치고 다른 덩어리는 갈라진다.

$\mathbf{x}\perp\mathbf{1}$ 이라는 조건은 상수벡터(전부 한 덩어리로 몰아넣는 자명한 답)를 배제한다는 뜻이다. 만약 $\mathbf{x}$ 의 값을 $\pm1$ 두 가지로만 제한하면 이는 정확히 **최소 컷 문제**가 되는데, 그런 이산 최적화는 NP-난해다. 그 제한을 풀어 실수를 허용한 것이 고유값 문제이며, 이렇게 이산 제약을 연속으로 푸는 것을 **연속 완화(continuous relaxation)** 라 한다. 답이 나오면 부호를 보고 다시 이산으로 되돌린다.

## 치거 부등식 — 완화가 얼마나 좋은가

**전도도(conductance)**:

$$\phi(S)=\frac{|E(S,\bar S)|}{\min(\text{vol}(S),\text{vol}(\bar S))}, \qquad \phi(G)=\min_S\phi(S)$$

**전도도**는 "끊어야 하는 간선 수를 덩어리 크기로 나눈 값"이다. 분모($\text{vol}$ 은 그 쪽 정점들의 차수 합)가 필요한 이유는, 그냥 간선 수만 최소화하면 정점 하나만 떼어 내는 시시한 분할이 이기기 때문이다. 크기로 나누면 **균형 잡히면서도 가늘게 이어진** 지점이 낮은 값을 갖는다.

**치거 부등식** (정규화 라플라시안 $\mathcal{L}=D^{-1/2}LD^{-1/2}$ 에 대해):

$$\frac{\lambda_2}{2}\le\phi(G)\le\sqrt{2\lambda_2}$$

> **$\lambda_2$ 가 최적 분할 품질의 상한과 하한을 모두 준다.** 스펙트럼 방법이 단순한 휴리스틱이 아니라 **근사 보장**을 갖는다는 뜻이며, 이것이 이론적 중요성의 핵심이다.

## 스펙트럼 클러스터링

```text
1. 유사도 그래프 구성 — 각 데이터를 정점으로 두고, 가까운 $k$ 개 이웃과 잇거나(**kNN**) 거리 $\varepsilon$ 이내를 잇거나(**ε-이웃**), 거리가 멀수록 급격히 작아지는 가중치를 주는(**가우시안 커널**) 방식으로 간선을 만든다
2. 라플라시안 L (또는 정규화 버전) 계산
3. 가장 작은 k개 고유벡터를 열로 하는 행렬 U 구성
4. U 의 각 행을 점으로 보고 k-means
```

### 왜 k-means 보다 나은가

**k-means 는 구형 클러스터만 찾는다.** 동심원이나 초승달 모양 데이터에서 실패한다.

**k-means** 는 각 클러스터의 중심에서 가까운 점들을 묶는 방식이라 둥근 덩어리만 찾는다. 그래서 안쪽 원과 바깥 고리, 마주 보는 두 초승달 같은 데이터에서 실패한다.

스펙트럼 방법이 다른 점은 **거리가 아니라 연결을 본다**는 것이다. 고리 위의 두 점은 직선거리로는 멀어도 이웃을 타고 이어져 있어 같은 덩어리로 묶인다. 고유벡터 공간으로 옮기면 이렇게 얽힌 구조가 곧게 펴지므로, 그 위에서는 k-means 로도 충분하다. 커널 PCA 와 깊은 관련이 있다.

### 정규화 방식

| 라플라시안 | 정의 | 특징 |
|---|---|---|
| 비정규화 | $L=D-A$ | 차수가 고르면 무난 |
| 대칭 정규화 | $\mathcal{L}=I-D^{-1/2}AD^{-1/2}$ | 고유값 $\in[0,2]$ |
| 랜덤워크 | $L_{rw}=I-D^{-1}A$ | 랜덤워크 해석 |

**차수 편차가 크면 정규화 버전을 쓴다.** 그렇지 않으면 고차수 정점이 결과를 지배한다.

## 다른 스펙트럼 결과들

### 행렬-트리 정리

$$\text{신장 트리 개수}=\frac{1}{n}\lambda_2\lambda_3\cdots\lambda_n = \text{any cofactor of } L$$

**조합적 개수를 고유값의 곱으로 센다.** 0 인 첫 고유값을 빼고 나머지를 전부 곱한 뒤 $n$ 으로 나누면, 하나하나 세어 볼 수 없었던 신장 트리의 개수가 나온다. $K_n$ 에 적용하면 케일리 공식 $n^{n-2}$ 가 그대로 유도된다. 이산적인 "개수 세기"가 연속적인 선형대수로 풀리는 대표적 예다.

### 인접행렬 스펙트럼

$$\lambda_{\max}(A) \le \Delta, \qquad \lambda_{\max}(A)\ge \bar d \ (\text{평균 차수})$$

**페론-프로베니우스** 정리는 성분이 음이 아닌 행렬에서 최대 고유값이 유일하고 그 고유벡터의 성분이 전부 양수임을 보장한다. 덕분에 그 고유벡터를 "각 노드의 중요도 점수"로 해석할 수 있다(음수 점수가 나오면 해석이 곤란하다). 이것이 **고유벡터 중심성(eigenvector centrality)** 이며 PageRank 의 기초다.

$$\text{중요한 노드} = \text{중요한 노드들과 연결된 노드}$$

이 순환적 정의가 고유벡터 방정식 $A\mathbf{x}=\lambda\mathbf{x}$ 로 정확히 표현된다.

### 확장자 그래프 (Expander)

**확장자(expander)** 란 각 정점의 차수는 상수로 작은데도 $\lambda_2$ 가 큰 그래프다. 간선이 몇 개 없는데도 **어느 부분을 떼어 내려 해도 잘라야 할 간선이 많은**, 즉 병목이 없는 구조다. 얼핏 모순 같지만 무작위로 이은 희소 그래프가 대체로 이 성질을 갖는다.

- 병목이 없으니 랜덤워크가 금세 전체로 퍼져 빠르게 섞인다
- 적은 연결로 강한 견고함을 얻으므로 오류 정정 부호, 유사난수 생성, 분산 시스템 설계에 활용된다
- 이론적 한계까지 도달한 최적 확장자를 **라마누잔 그래프**라 한다

## 그래프 신경망과의 연결

**그래프 컨볼루션**은 라플라시안의 다항식으로 정의된다.

$$\mathbf{h}'=\sigma\left(\sum_k\theta_kL^k\mathbf{h}\right)$$

$L^k$ 는 $k$-홉 이웃 정보를 모은다. 실제 GCN 은 1차 근사를 쓴다.

$$\mathbf{H}'=\sigma\left(\tilde D^{-1/2}\tilde A\tilde D^{-1/2}\mathbf{H}W\right), \qquad \tilde A=A+I$$

$\tilde A=A+I$ 는 이웃뿐 아니라 자기 자신도 포함해 평균 내라는 뜻이고, $\tilde D^{-1/2}$ 는 차수가 큰 노드가 결과를 지배하지 않도록 정규화하는 항이다.

하는 일은 **"이웃의 특징을 평균내고 변환한다"** 인데

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">GCN</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">이웃 평균 + 변환</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">과평활화</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#D6455D">깊으면 모든 노드가 같아짐</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">스펙트럼으로 보면 저주파 통과 필터. 튀는 성분을 깎는다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">고유벡터 중심성에서 PageRank. 감쇠가 막다른 노드와 수렴을 해결</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">잔차 연결과 정규화가 과평활화를 완화한다</text>
</svg>
<figcaption>GCN은 이웃 특징을 평균내고 선형 변환한다. 라플라시안 고유값의 낮은 성분만 남기는 저주파 필터라서, 층을 깊게 쌓으면 모든 노드가 같은 값으로 수렴하는 과평활화가 생긴다. PageRank는 같은 스펙트럼 줄기의 중심성이다.</figcaption>
</figure>

, 스펙트럼 관점에서 보면 이는 **저주파 통과 필터**다. 여기서 그래프의 "주파수"란 라플라시안의 고유값이며, 낮은 고유값의 고유벡터는 이웃끼리 값이 비슷한 완만한 신호, 높은 고유값은 이웃끼리 값이 크게 튀는 신호에 해당한다. 평균은 그 튀는 성분을 깎으므로 저주파만 남긴다. 그래서 층을 깊게 쌓으면 필터가 거듭 적용되어 결국 모든 노드가 같은 값으로 수렴하는 **과평활화(over-smoothing)** 가 일어나며, 잔차 연결이나 정규화로 완화한다.

## 정리

- **$L=D-A$**, 그리고 $\mathbf{x}^TL\mathbf{x}=\sum_{(i,j)\in E}(x_i-x_j)^2$ 이 모든 성질의 근원.
- $L\succeq0$, $\lambda_1=0$(상수벡터), **$\lambda=0$ 의 중복도 = 연결요소 개수**.
- **$\lambda_2$(피들러 값)가 연결 품질**을 재고, 피들러 벡터의 부호가 좋은 분할을 준다.
- **치거 부등식**이 스펙트럼 분할에 근사 보장을 준다 — 휴리스틱이 아니다.
- 스펙트럼 클러스터링은 비구형 클러스터를 찾을 수 있다. 차수 편차가 크면 정규화 버전 사용.
- 행렬-트리 정리로 신장 트리 개수를 고유값 곱으로 계산.
- 고유벡터 중심성 → PageRank. GCN 은 **저주파 통과 필터**이며 깊어지면 과평활화가 생긴다.
- 고유값 0 의 중복도가 연결요소 개수다. 덩어리 수를 스펙트럼만 보고 셀 수 있다.
- 행렬-트리 정리로 신장 트리 개수를 라플라시안 고유값 곱으로 계산한다.
