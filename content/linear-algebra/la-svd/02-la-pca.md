---
id: la-pca
title: "PCA와 저계수 근사의 실전"
level: advanced
minutes: 36
tags: ["PCA", "차원축소", "화이트닝"]
prereq: [la-svd, la-quadratic-form]
summary: "SVD를 데이터에 적용하면 주성분이 된다 — 절차와 함정"
---

> PCA 는 통계 기법처럼 소개되지만 실체는 **중심화한 데이터 행렬의 SVD** 다. 이 사실을 알면 왜 그렇게 하는지, 언제 쓰면 안 되는지가 함께 보인다.

## 문제 설정

데이터 행렬 $X \in \mathbb{R}^{n\times p}$ (행 = 샘플 $n$개, 열 = 특징 $p$개).

**질문**: 데이터의 분산을 가장 잘 보존하는 $k$차원 부분공간은?

## 절차

### ① 중심화 (필수)

$$\tilde{X} = X - \mathbf{1}\bar{\mathbf{x}}^T$$

여기서 **중심화(centering)** 란 각 열에서 그 열의 평균을 빼서 데이터 구름의 무게중심을 원점으로 옮기는 것이다. PCA 는 원점을 지나는 축을 찾는 방법이므로 구름이 원점에서 멀리 떨어져 있으면 "가장 퍼진 방향"이 아니라 "원점에서 구름까지 가는 방향"이 1등으로 뽑힌다. **이 단계를 빠뜨리면 제1주성분이 그냥 평균 방향을 가리켜 PCA 가 무의미해진다.** 가장 흔한 실수다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lpc1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="160" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">중심화 없이: 평균 방향이 1등</text>
<text x="500" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">중심화 후: 가장 퍼진 방향</text>
<ellipse cx="190" cy="120" rx="50" ry="28" fill="#FDF1F3" stroke="#D6455D" transform="rotate(-20 190 120)"/>
<circle cx="100" cy="170" r="4" fill="#22303C"/>
<text x="70" y="188" font-size="10" fill="#5E6B78">원점</text>
<ellipse cx="500" cy="120" rx="70" ry="28" fill="#E7F5EC" stroke="#1F8A4C" transform="rotate(-20 500 120)"/>
<circle cx="500" cy="120" r="4" fill="#1F8A4C"/>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">PCA = 중심화한 데이터 행렬의 SVD. 이 단계를 빠뜨리면 무의미</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">단위가 다르면 표준화(상관 기반). 단위가 같고 분산이 의미면 공분산 기반</text>
</svg>
<figcaption>PCA 의 가장 흔한 실수는 중심화를 빠뜨리는 것이다. 구름이 원점에서 멀리 있으면 제1주성분이 "가장 퍼진 방향"이 아니라 "원점에서 구름까지"가 된다. 각 열에서 평균을 빼 무게중심을 원점으로 옮긴 뒤 SVD 한다. 키(cm)와 몸무게(kg)처럼 단위가 다르면 표준화가 필수다.</figcaption>
</figure>



### ② 스케일링 (단위가 다르면 필수)

키(cm)와 몸무게(kg)를 함께 쓰면 숫자가 큰 특징이 분산을 독점한다. 각 열을 표준편차로 나누면(표준화) 상관행렬 기반 PCA 가 된다.

> **원칙**: 단위가 같고 분산 크기 자체가 의미 있으면 공분산 기반, 단위가 다르면 **상관 기반**.

### ③ SVD

$$\tilde{X} = U\Sigma V^T$$

- $V$ 의 열 = **주성분 방향**. 각 성분이 원래 특징들을 어떤 비율로 섞은 것인지를 나타내므로 **적재량(loading)** 이라 부른다
- $U\Sigma$ = **주성분 점수(score)** — 각 샘플이 새 축에서 갖는 좌표값
- $\sigma_i^2/(n-1)$ = $i$번째 주성분의 **분산**. $n-1$ 로 나누는 것은 평균을 데이터에서 추정해 쓰느라 자유도가 하나 줄었기 때문이다

### ④ 차원 축소

$$X_k = \tilde{X}V_k = U_k\Sigma_k \in \mathbb{R}^{n\times k}$$

## 공분산과의 연결

$$S = \frac{1}{n-1}\tilde{X}^T\tilde{X} = \frac{1}{n-1}V\Sigma^2V^T$$

**표본 공분산 행렬의 고유분해가 곧 $\tilde X$ 의 SVD** 다.

- 고유벡터 = 주성분 방향
- 고유값 $\lambda_i = \sigma_i^2/(n-1)$ = 그 방향의 분산

앞 장의 레일리 몫으로 보면 즉시 정당화된다.

$$\max_{\|\mathbf{u}\|=1}\text{Var}(\tilde X\mathbf{u}) = \max \mathbf{u}^TS\mathbf{u} = \lambda_{\max}$$

**"분산 최대 방향 = 최대 고유벡터"** — 제1주성분이다. 제2주성분은 제1과 직교한다는 제약 아래 같은 문제를 풀면 나온다.

> **왜 공분산 행렬을 만들지 않고 SVD 를 직접 하는가**: $\tilde X^T\tilde X$ 를 만들면 조건수가 제곱되고, $p$ 가 크면 $p\times p$ 행렬 자체가 부담이다. 라이브러리는 전부 SVD 를 쓴다.

## 몇 개를 남길 것인가

### 설명된 분산 비율

$$\text{누적 비율}(k) = \frac{\sum_{i\le k}\sigma_i^2}{\sum_i \sigma_i^2}$$

관행적으로 90% 또는 95% 를 기준으로 삼는다.

### 스크리 플롯

**스크리(scree)** 란 산비탈 아래 쌓인 돌무더기를 뜻하는데, $\sigma_i^2$ 를 순서대로 그리면 가파르게 떨어지다 완만해지는 그 모양이 나온다고 해서 붙은 이름이다. 급락이 끝나고 평평해지기 시작하는 **꺾이는 지점(elbow)** 까지를 신호로 본다. 주관적이지만 실무에서 널리 쓰인다.

### 이론적 기준

순수한 잡음 데이터라도 특이값은 0 이 아니라 어느 정도 값까지는 나온다. **마르첸코-파스투르 분포**는 완전한 무작위 행렬의 특이값이 어디까지 분포하는지를 알려 주는 이론적 결과이며, 그 상한을 넘는 특이값만 진짜 신호로 판단한다.

## 두 가지 최적성 — 같은 답

PCA 는 서로 달라 보이는 두 목표를 동시에 만족한다.

| 관점 | 목적 |
|---|---|
| 분산 최대화 | 투영한 데이터의 분산이 최대 |
| 재구성 오차 최소화 | $\|\tilde X - X_kV_k^T\|_F$ 최소 |

**두 목표가 같은 답을 주는 이유**는 피타고라스다. 전체 = 투영 성분 + 잔차 성분이고 둘이 직교하므로

$$\underbrace{\|\tilde X\|_F^2}_{\text{고정}} = \underbrace{\|X_kV_k^T\|_F^2}_{\text{보존된 분산}} + \underbrace{\|\text{잔차}\|_F^2}_{\text{재구성 오차}}$$

한쪽을 최대화하면 다른 쪽이 최소화된다. 재구성 오차 최소화가 곧 에카르트-영 정리다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">V 열</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#166B3A">주성분 방향 (적재량)</text><rect x="240" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">UΣ</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">주성분 점수</text><rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">σᵢ²/(n−1)</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">그 축의 분산</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">분산을 가장 잘 보존하는 k차원 = 큰 특이값 k개의 부분공간</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">저계수 근사 Aₖ 가 곧 차원 축소. 재구성 오차 = 버린 σ 의 제곱합</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#D6455D">선형 부분공간을 가정한다. 굽은 매니폴드는 커널 PCA·오토인코더</text>
</svg>
<figcaption>중심화 행렬의 SVD 가 PCA 다. V 의 열이 원래 특징을 섞는 주성분 방향(적재량), UΣ 가 샘플의 새 좌표(점수), σ²/(n−1) 이 그 축 분산이다. 큰 항 k 개만 남기는 것이 분산을 가장 잘 보존하는 k차원 부분공간이다. 데이터가 굽어 있으면 선형 PCA 의 한계다.</figcaption>
</figure>



## 화이트닝

주성분 좌표에서 각 축을 표준편차로 나누면

$$Z = \tilde XV\Sigma^{-1}\sqrt{n-1}$$

공분산이 $I$ 가 된다 — **모든 방향의 분산이 1이고 상관이 0**.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">상관 있는 구름</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#22303C">축이 비스듬</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">PCA 회전</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">축을 주성분에 맞춤</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">화이트닝 Σ^{-1/2}</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">원 · 상관 0</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">화이트닝은 모든 방향의 분산을 1 로 맞춰 후속 모델이 스케일에 안 속게 한다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">다만 노이즈 방향도 1 로 키우므로, 작은 σ 는 자르고(PCA) 나머지는 화이트닝</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">설명된 분산 비율로 k 를 고르되, 다운스트림 성능으로 최종 확인</text>
</svg>
<figcaption>화이트닝은 주성분 축으로 돌린 뒤 각 축을 1/σ 로 나눠 원을 만든다. 후속 모델이 스케일에 속지 않게 하는 전처리다. 작은 특이값 방향은 노이즈인데 1 로 키워 버리므로, 먼저 PCA 로 자르고 나머지만 화이트닝하는 편이 안전하다.</figcaption>
</figure>

앞 장의 $\Sigma^{-1/2}$ 계산이 이것이다.

전처리로 쓰면 최적화의 조건수가 개선되어 학습이 빨라진다. 다만 작은 $\sigma_i$ 를 나누면 잡음이 증폭되므로 보통 $\sigma_i+\epsilon$ 으로 안정화한다.

## PCA 가 실패하는 경우

| 상황 | 문제 | 대안 |
|---|---|---|
| 비선형 구조 (스위스롤) | 직선 부분공간으로 못 잡음 | 커널 PCA, t-SNE, UMAP, 오토인코더 |
| 분산 ≠ 정보 | 분류에 중요한 축의 분산이 작을 수 있음 | **LDA** (클래스 정보 사용) |
| 이상치 | 분산 기반이라 이상치에 취약 | Robust PCA |
| 해석 필요 | 주성분이 모든 특징의 혼합이라 의미 불명 | 희소 PCA, NMF |
| 데이터가 이미 무상관 | 얻을 것이 없음 | 생략 |

**스위스롤**이란 종이를 돌돌 만 것처럼 휘어진 2차원 면이 3차원에 들어앉은 데이터를 말한다. 실제로는 2차원이지만 곧은 평면이 아니라서, 평평한 부분공간만 찾는 PCA 로는 펴 낼 수 없다. **NMF(음수 미포함 행렬 분해)** 는 성분을 전부 0 이상으로 제한해 "빼기 없이 부품을 더해 전체를 만드는" 분해를 얻는 방법이며, 그래서 주성분보다 해석이 쉬운 경우가 많다.

> **PCA 는 비지도 기법이다.** 레이블을 모르므로 "분산이 큰 방향이 중요하다"고 가정할 뿐이다. 분류 성능이 목표라면 이 가정이 틀릴 수 있다.

## 계산 규모별 방법

| 상황 | 방법 |
|---|---|
| 작은 데이터 | 완전 SVD |
| $k \ll \min(n,p)$ | **절단 SVD** (Lanczos, `svds`) |
| 매우 큼 | **랜덤화 SVD** — 무작위 사영 후 작은 SVD, $O(nmk)$ |
| 스트리밍 | 점진적 PCA (배치 단위 갱신) |

**랜덤화 SVD** 는 무작위 벡터 몇 개를 행렬에 통과시켜 "중요한 방향들이 뻗어 있는 대략적인 부분공간"을 먼저 확보한 뒤, 그 안에서만 작은 SVD 를 푸는 방법이다. 큰 특이값 방향은 곱하는 순간 크게 늘어나므로 무작위 시도만으로도 잘 잡힌다. 정확도를 조금 포기하는 대신 수백 배 빠르며, scikit-learn 의 `randomized` solver 가 이것이다.

## 정리

- **PCA = 중심화한 데이터 행렬의 SVD.** 공분산 고유분해와 동일하지만 수치적으로 더 안전하다.
- **중심화는 필수**, 단위가 다르면 표준화도 필수.
- $V$ = 주성분 방향, $U\Sigma$ = 점수, $\sigma_i^2/(n-1)$ = 분산.
- 분산 최대화와 재구성 오차 최소화가 **직교 분해에 의해 같은 답**을 준다.
- 개수 선택은 누적 분산 비율·스크리 플롯.
- 화이트닝은 공분산을 $I$ 로 만들어 조건수를 개선한다.
- 비선형 구조·레이블이 중요한 문제·이상치에는 부적합 — 커널 PCA/LDA/Robust PCA 를 고려.
- 중심화를 빠뜨리면 제1주성분이 평균 방향을 가리킨다.
- 화이트닝은 작은 $\sigma$ 의 노이즈를 키우므로 PCA 로 자른 뒤에 한다.
