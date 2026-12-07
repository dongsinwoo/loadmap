---
id: ml-dimreduction
title: "차원축소와 이상탐지"
level: advanced
minutes: 35
tags: ["PCA", "t-SNE", "UMAP", "이상탐지"]
prereq: [ml-clustering]
summary: "고차원 데이터를 보고, 다루고, 이상한 점을 찾는 법"
---

## 1. 왜 차원을 줄이나

- 시각화(2~3차원)
- 잡음 제거·저장 비용
- 차원의 저주 완화 → 거리 기반 방법 회생
- 다중공선성 제거

여기서 **매니폴드(manifold)** 란 고차원 공간 안에 들어 있는, 실제로는 낮은 차원인 휘어진 면을 뜻한다. 종이를 구겨 3차원 공간에 넣어도 그 종이 자체는 2차원인 것과 같다.

**매니폴드 가설**은 고차원 데이터가 실제로는 이런 낮은 차원의 면 위(또는 근처)에 놓여 있다는 것이다. 28×28 손글씨 이미지는 겉보기 784 차원이지만, 실제로 변하는 것은 획의 두께·기울기·곡률 등 수십 가지뿐이다. 이렇게 실제로 필요한 차원 수를 **내재 차원(intrinsic dimension)** 이라 하며, 차원축소는 이것을 찾는 작업이다.

## 2. PCA — 분산 최대 방향

$$\max_{\|v\|=1} \operatorname{Var}(Xv)=v^\top\Sigma v \;\Longrightarrow\; \Sigma v=\lambda v$$

**PCA(주성분분석)** 는 "데이터가 가장 넓게 퍼진 방향"을 차례로 찾아 그 방향으로만 데이터를 표현하는 방법이다. 그 방향들을 **주성분(principal component)** 이라 한다.

수식으로는 공분산행렬의 **고유벡터**(그 행렬을 곱해도 방향이 바뀌지 않는 특별한 방향)가 주성분이고, **고유값**이 그 방향으로 퍼진 정도다. 실제 계산은 중심화한 $X$ 의 SVD 로 한다.

같은 것을 세 가지로 말할 수 있다.

1. **분산 최대화**: 데이터가 가장 넓게 퍼진 방향을 남긴다 = 정보를 가장 많이 보존한다
2. **재구성 오차 최소화**: 줄였다가 되돌렸을 때 원본과 가장 비슷하게 만든다
3. **최대우도**: 잡음이 등방(모든 방향으로 균일)인 확률 모델에서의 최대우도 해와 같다

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mdr1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="mdr1b" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker></defs>
<rect x="20" y="14" width="300" height="212" fill="#FFF" stroke="#E1E7EC"/>
<line x1="149" y1="145" x2="144" y2="132" stroke="#E1E7EC"/><line x1="267" y1="66" x2="271" y2="73" stroke="#E1E7EC"/><line x1="194" y1="127" x2="186" y2="112" stroke="#E1E7EC"/><line x1="199" y1="78" x2="210" y2="101" stroke="#E1E7EC"/><line x1="218" y1="94" x2="219" y2="97" stroke="#E1E7EC"/><line x1="146" y1="127" x2="148" y2="131" stroke="#E1E7EC"/><line x1="127" y1="126" x2="133" y2="138" stroke="#E1E7EC"/><line x1="244" y1="100" x2="238" y2="88" stroke="#E1E7EC"/><line x1="150" y1="125" x2="152" y2="129" stroke="#E1E7EC"/><line x1="216" y1="84" x2="221" y2="96" stroke="#E1E7EC"/><line x1="136" y1="127" x2="140" y2="134" stroke="#E1E7EC"/><line x1="132" y1="101" x2="146" y2="131" stroke="#E1E7EC"/><line x1="192" y1="128" x2="185" y2="113" stroke="#E1E7EC"/><line x1="187" y1="134" x2="178" y2="116" stroke="#E1E7EC"/><line x1="99" y1="157" x2="98" y2="154" stroke="#E1E7EC"/><line x1="116" y1="163" x2="110" y2="149" stroke="#E1E7EC"/><line x1="63" y1="185" x2="57" y2="173" stroke="#E1E7EC"/><line x1="153" y1="100" x2="164" y2="123" stroke="#E1E7EC"/><line x1="258" y1="71" x2="261" y2="77" stroke="#E1E7EC"/><line x1="270" y1="69" x2="272" y2="72" stroke="#E1E7EC"/><line x1="165" y1="120" x2="166" y2="122" stroke="#E1E7EC"/><line x1="185" y1="117" x2="183" y2="114" stroke="#E1E7EC"/><line x1="162" y1="134" x2="158" y2="126" stroke="#E1E7EC"/><line x1="175" y1="136" x2="168" y2="121" stroke="#E1E7EC"/><line x1="218" y1="81" x2="225" y2="94" stroke="#E1E7EC"/><line x1="123" y1="139" x2="124" y2="142" stroke="#E1E7EC"/><line x1="178" y1="125" x2="175" y2="118" stroke="#E1E7EC"/><line x1="221" y1="102" x2="218" y2="97" stroke="#E1E7EC"/><line x1="174" y1="133" x2="168" y2="121" stroke="#E1E7EC"/><line x1="150" y1="130" x2="150" y2="130" stroke="#E1E7EC"/><line x1="211" y1="115" x2="205" y2="103" stroke="#E1E7EC"/><line x1="121" y1="177" x2="108" y2="149" stroke="#E1E7EC"/><line x1="239" y1="83" x2="241" y2="86" stroke="#E1E7EC"/><line x1="128" y1="131" x2="131" y2="138" stroke="#E1E7EC"/><line x1="164" y1="134" x2="160" y2="125" stroke="#E1E7EC"/><line x1="57" y1="174" x2="57" y2="174" stroke="#E1E7EC"/><line x1="210" y1="125" x2="200" y2="106" stroke="#E1E7EC"/><line x1="110" y1="145" x2="111" y2="148" stroke="#E1E7EC"/><line x1="139" y1="111" x2="148" y2="130" stroke="#E1E7EC"/><line x1="202" y1="100" x2="204" y2="104" stroke="#E1E7EC"/><line x1="228" y1="121" x2="217" y2="98" stroke="#E1E7EC"/><line x1="153" y1="111" x2="160" y2="125" stroke="#E1E7EC"/><line x1="169" y1="112" x2="172" y2="119" stroke="#E1E7EC"/><line x1="158" y1="118" x2="161" y2="124" stroke="#E1E7EC"/><line x1="143" y1="127" x2="146" y2="132" stroke="#E1E7EC"/><line x1="110" y1="147" x2="111" y2="148" stroke="#E1E7EC"/><line x1="216" y1="118" x2="209" y2="102" stroke="#E1E7EC"/><line x1="229" y1="89" x2="230" y2="92" stroke="#E1E7EC"/><line x1="156" y1="113" x2="161" y2="124" stroke="#E1E7EC"/><line x1="197" y1="128" x2="189" y2="111" stroke="#E1E7EC"/><line x1="180" y1="115" x2="180" y2="115" stroke="#E1E7EC"/><line x1="240" y1="89" x2="239" y2="87" stroke="#E1E7EC"/><line x1="108" y1="139" x2="112" y2="147" stroke="#E1E7EC"/><line x1="151" y1="104" x2="160" y2="125" stroke="#E1E7EC"/><line x1="193" y1="117" x2="190" y2="111" stroke="#E1E7EC"/><line x1="181" y1="102" x2="186" y2="113" stroke="#E1E7EC"/><line x1="130" y1="127" x2="135" y2="137" stroke="#E1E7EC"/><line x1="149" y1="130" x2="149" y2="130" stroke="#E1E7EC"/><line x1="116" y1="140" x2="118" y2="144" stroke="#E1E7EC"/><line x1="142" y1="132" x2="143" y2="133" stroke="#E1E7EC"/>
<circle cx="149" cy="145" r="3" fill="#9AAAB8"/><circle cx="267" cy="66" r="3" fill="#9AAAB8"/><circle cx="194" cy="127" r="3" fill="#9AAAB8"/><circle cx="199" cy="78" r="3" fill="#9AAAB8"/><circle cx="218" cy="94" r="3" fill="#9AAAB8"/><circle cx="146" cy="127" r="3" fill="#9AAAB8"/><circle cx="127" cy="126" r="3" fill="#9AAAB8"/><circle cx="244" cy="100" r="3" fill="#9AAAB8"/><circle cx="150" cy="125" r="3" fill="#9AAAB8"/><circle cx="216" cy="84" r="3" fill="#9AAAB8"/><circle cx="136" cy="127" r="3" fill="#9AAAB8"/><circle cx="132" cy="101" r="3" fill="#9AAAB8"/><circle cx="192" cy="128" r="3" fill="#9AAAB8"/><circle cx="187" cy="134" r="3" fill="#9AAAB8"/><circle cx="99" cy="157" r="3" fill="#9AAAB8"/><circle cx="116" cy="163" r="3" fill="#9AAAB8"/><circle cx="63" cy="185" r="3" fill="#9AAAB8"/><circle cx="153" cy="100" r="3" fill="#9AAAB8"/><circle cx="258" cy="71" r="3" fill="#9AAAB8"/><circle cx="270" cy="69" r="3" fill="#9AAAB8"/><circle cx="165" cy="120" r="3" fill="#9AAAB8"/><circle cx="185" cy="117" r="3" fill="#9AAAB8"/><circle cx="162" cy="134" r="3" fill="#9AAAB8"/><circle cx="175" cy="136" r="3" fill="#9AAAB8"/><circle cx="218" cy="81" r="3" fill="#9AAAB8"/><circle cx="123" cy="139" r="3" fill="#9AAAB8"/><circle cx="178" cy="125" r="3" fill="#9AAAB8"/><circle cx="221" cy="102" r="3" fill="#9AAAB8"/><circle cx="174" cy="133" r="3" fill="#9AAAB8"/><circle cx="150" cy="130" r="3" fill="#9AAAB8"/><circle cx="211" cy="115" r="3" fill="#9AAAB8"/><circle cx="121" cy="177" r="3" fill="#9AAAB8"/><circle cx="239" cy="83" r="3" fill="#9AAAB8"/><circle cx="128" cy="131" r="3" fill="#9AAAB8"/><circle cx="164" cy="134" r="3" fill="#9AAAB8"/><circle cx="57" cy="174" r="3" fill="#9AAAB8"/><circle cx="210" cy="125" r="3" fill="#9AAAB8"/><circle cx="110" cy="145" r="3" fill="#9AAAB8"/><circle cx="139" cy="111" r="3" fill="#9AAAB8"/><circle cx="202" cy="100" r="3" fill="#9AAAB8"/><circle cx="228" cy="121" r="3" fill="#9AAAB8"/><circle cx="153" cy="111" r="3" fill="#9AAAB8"/><circle cx="169" cy="112" r="3" fill="#9AAAB8"/><circle cx="158" cy="118" r="3" fill="#9AAAB8"/><circle cx="143" cy="127" r="3" fill="#9AAAB8"/><circle cx="110" cy="147" r="3" fill="#9AAAB8"/><circle cx="216" cy="118" r="3" fill="#9AAAB8"/><circle cx="229" cy="89" r="3" fill="#9AAAB8"/><circle cx="156" cy="113" r="3" fill="#9AAAB8"/><circle cx="197" cy="128" r="3" fill="#9AAAB8"/><circle cx="180" cy="115" r="3" fill="#9AAAB8"/><circle cx="240" cy="89" r="3" fill="#9AAAB8"/><circle cx="108" cy="139" r="3" fill="#9AAAB8"/><circle cx="151" cy="104" r="3" fill="#9AAAB8"/><circle cx="193" cy="117" r="3" fill="#9AAAB8"/><circle cx="181" cy="102" r="3" fill="#9AAAB8"/><circle cx="130" cy="127" r="3" fill="#9AAAB8"/><circle cx="149" cy="130" r="3" fill="#9AAAB8"/><circle cx="116" cy="140" r="3" fill="#9AAAB8"/><circle cx="142" cy="132" r="3" fill="#9AAAB8"/>
<circle cx="144" cy="132" r="2.2" fill="#D6455D"/><circle cx="271" cy="73" r="2.2" fill="#D6455D"/><circle cx="186" cy="112" r="2.2" fill="#D6455D"/><circle cx="210" cy="101" r="2.2" fill="#D6455D"/><circle cx="219" cy="97" r="2.2" fill="#D6455D"/><circle cx="148" cy="131" r="2.2" fill="#D6455D"/><circle cx="133" cy="138" r="2.2" fill="#D6455D"/><circle cx="238" cy="88" r="2.2" fill="#D6455D"/><circle cx="152" cy="129" r="2.2" fill="#D6455D"/><circle cx="221" cy="96" r="2.2" fill="#D6455D"/><circle cx="140" cy="134" r="2.2" fill="#D6455D"/><circle cx="146" cy="131" r="2.2" fill="#D6455D"/><circle cx="185" cy="113" r="2.2" fill="#D6455D"/><circle cx="178" cy="116" r="2.2" fill="#D6455D"/><circle cx="98" cy="154" r="2.2" fill="#D6455D"/><circle cx="110" cy="149" r="2.2" fill="#D6455D"/><circle cx="57" cy="173" r="2.2" fill="#D6455D"/><circle cx="164" cy="123" r="2.2" fill="#D6455D"/><circle cx="261" cy="77" r="2.2" fill="#D6455D"/><circle cx="272" cy="72" r="2.2" fill="#D6455D"/><circle cx="166" cy="122" r="2.2" fill="#D6455D"/><circle cx="183" cy="114" r="2.2" fill="#D6455D"/><circle cx="158" cy="126" r="2.2" fill="#D6455D"/><circle cx="168" cy="121" r="2.2" fill="#D6455D"/><circle cx="225" cy="94" r="2.2" fill="#D6455D"/><circle cx="124" cy="142" r="2.2" fill="#D6455D"/><circle cx="175" cy="118" r="2.2" fill="#D6455D"/><circle cx="218" cy="97" r="2.2" fill="#D6455D"/><circle cx="168" cy="121" r="2.2" fill="#D6455D"/><circle cx="150" cy="130" r="2.2" fill="#D6455D"/><circle cx="205" cy="103" r="2.2" fill="#D6455D"/><circle cx="108" cy="149" r="2.2" fill="#D6455D"/><circle cx="241" cy="86" r="2.2" fill="#D6455D"/><circle cx="131" cy="138" r="2.2" fill="#D6455D"/><circle cx="160" cy="125" r="2.2" fill="#D6455D"/><circle cx="57" cy="174" r="2.2" fill="#D6455D"/><circle cx="200" cy="106" r="2.2" fill="#D6455D"/><circle cx="111" cy="148" r="2.2" fill="#D6455D"/><circle cx="148" cy="130" r="2.2" fill="#D6455D"/><circle cx="204" cy="104" r="2.2" fill="#D6455D"/><circle cx="217" cy="98" r="2.2" fill="#D6455D"/><circle cx="160" cy="125" r="2.2" fill="#D6455D"/><circle cx="172" cy="119" r="2.2" fill="#D6455D"/><circle cx="161" cy="124" r="2.2" fill="#D6455D"/><circle cx="146" cy="132" r="2.2" fill="#D6455D"/><circle cx="111" cy="148" r="2.2" fill="#D6455D"/><circle cx="209" cy="102" r="2.2" fill="#D6455D"/><circle cx="230" cy="92" r="2.2" fill="#D6455D"/><circle cx="161" cy="124" r="2.2" fill="#D6455D"/><circle cx="189" cy="111" r="2.2" fill="#D6455D"/><circle cx="180" cy="115" r="2.2" fill="#D6455D"/><circle cx="239" cy="87" r="2.2" fill="#D6455D"/><circle cx="112" cy="147" r="2.2" fill="#D6455D"/><circle cx="160" cy="125" r="2.2" fill="#D6455D"/><circle cx="190" cy="111" r="2.2" fill="#D6455D"/><circle cx="186" cy="113" r="2.2" fill="#D6455D"/><circle cx="135" cy="137" r="2.2" fill="#D6455D"/><circle cx="149" cy="130" r="2.2" fill="#D6455D"/><circle cx="118" cy="144" r="2.2" fill="#D6455D"/><circle cx="143" cy="133" r="2.2" fill="#D6455D"/>
<line x1="170" y1="120" x2="260" y2="77" stroke="#D6455D" stroke-width="2.6" marker-end="url(#mdr1)"/>
<line x1="170" y1="120" x2="187" y2="156" stroke="#3D4A8C" stroke-width="2.6" marker-end="url(#mdr1b)"/>
<text x="250" y="67" font-size="12" font-weight="700" fill="#D6455D">PC1</text>
<text x="195" y="163" font-size="12" font-weight="700" fill="#3D4A8C">PC2</text>
<text x="350" y="40" font-size="12.5" font-weight="700" fill="#22303C">설명된 분산 비율</text>
<rect x="350" y="56" width="244" height="24" fill="#D6455D"/><text x="600" y="73" font-size="12" font-weight="700" fill="#D6455D">PC1 94%</text>
<rect x="350" y="88" width="16" height="24" fill="#3D4A8C"/><text x="372" y="105" font-size="12" font-weight="700" fill="#3D4A8C">PC2 6%</text>
<text x="350" y="146" font-size="11" fill="#22303C">회색 점을 PC1 위로 수직으로 내리면 빨간 점</text>
<text x="350" y="164" font-size="11" fill="#22303C">→ 2차원을 1차원으로 줄여도 분산의 94% 를 보존</text>
<text x="350" y="190" font-size="11" fill="#5E6B78">수직선(회색)의 길이 제곱합 = 재구성 오차</text>
<text x="350" y="208" font-size="11" fill="#5E6B78">PC1 은 이 합을 가장 작게 만드는 방향이기도 하다</text>
</svg>
<figcaption>PCA 는 데이터가 가장 길게 퍼진 방향(PC1)과 그에 수직인 다음 방향(PC2)을 찾는다. 분산을 최대로 남기는 방향과 수직 거리 합을 최소로 만드는 방향이 같은 방향이라는 것이 "분산 최대화 = 재구성 오차 최소화"의 그림 버전이다.</figcaption>
</figure>

필수 전처리:
- **중심화 필수**. 여기서 중심화란 각 특징에서 평균을 빼 데이터의 중심을 원점으로 옮기는 것이다. 빼먹으면 제1주성분이 "데이터가 퍼진 방향"이 아니라 "원점에서 데이터 뭉치까지의 방향"을 가리켜 무의미해진다
- 단위가 다르면 **표준화**(상관행렬 PCA). 안 하면 분산이 큰 특징이 축을 독점

### 주성분을 몇 개 남길 것인가

```python
import numpy as np
from sklearn.decomposition import PCA
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

pipe = make_pipeline(StandardScaler(), PCA()).fit(X_train)
cum = np.cumsum(pipe[-1].explained_variance_ratio_)
k = int(np.searchsorted(cum, 0.90) + 1)      # 누적 90% 를 넘는 최소 개수
print(k, cum[:k].round(3))
# 또는 PCA(n_components=0.90) 로 바로 지정
```

| 기준 | 쓰는 상황 |
|---|---|
| 누적 설명분산 90~95% | 전처리·압축의 기본값 |
| 스크리 플롯의 꺾이는 점 | 탐색적 분석 |
| 하류 모델의 CV 성능 | **목적이 예측이면 이것이 정답** — `n_components` 를 하이퍼파라미터로 |
| 2 또는 3 | 시각화만 |

> 설명분산 비율은 **훈련셋에서 fit** 한 PCA 로만 계산하고, 검증·테스트에는 `transform` 만 한다. 전체 데이터로 PCA 를 fit 한 뒤 분할하는 것도 전처리 누수다(분산 방향에 테스트 데이터가 참여).

한계: **선형**이다. 스위스롤처럼 휘어진 매니폴드는 펼치지 못한다. 또 분산이 큰 방향이 항상 유용한 방향은 아니다 — 분류에 중요한 신호가 저분산 방향에 있을 수 있다(그때는 LDA).

### 변형들

| 방법 | 용도 |
|---|---|
| 커널 PCA | 커널 트릭으로 비선형 |
| 희소 PCA | 해석 가능한(대부분 0인) 로딩 |
| 확률적 PCA / 요인분석 | 결측 처리, 생성모델 |
| NMF | 모든 값을 0 이상으로 제약 → 빼는 것 없이 더하기만으로 표현되어 부품 단위(얼굴의 눈·코·입)로 분해된다 |
| 랜덤 사영 | 무작위 방향으로 그냥 사영하는 방법. 놀랍게도 점들 사이 거리가 거의 보존된다는 것이 수학적으로 보장되어 있어, 초고차원에서 매우 빠르게 쓸 수 있다 |

## 3. t-SNE 와 UMAP — 시각화 전용

**t-SNE** 는 고차원에서의 "누가 누구와 이웃인가"를 최대한 유지하면서 2차원으로 옮기는 방법이다. 고차원의 이웃 관계를 확률 $p_{ij}$ 로, 저차원의 이웃 관계를 $q_{ij}$ 로 표현한 뒤 둘의 차이를 줄인다.

여기서 **KL 발산(Kullback-Leibler divergence)** 이란 두 확률분포가 얼마나 다른지를 재는 값이다. 이 값을 최소화한다는 것은 곧 "저차원의 이웃 관계를 고차원과 최대한 비슷하게 만든다"는 뜻이다.

$$\text{KL}(P\|Q)=\sum_{i\ne j}p_{ij}\log\frac{p_{ij}}{q_{ij}}$$

- KL 발산은 방향에 따라 값이 달라지는 비대칭 척도라, **가까운 것을 가깝게 유지**하는 데 집중하고 먼 것에는 관대하다 → 지역 구조가 보존된다
- 저차원 쪽에 꼬리가 두꺼운 t-분포를 쓴 이유는 **혼잡 문제(crowding)** 때문이다. 고차원에서는 "적당히 떨어진" 점들을 놓을 자리가 많지만 2차원에는 자리가 부족해 다 뭉쳐 버린다. 꼬리가 두꺼우면 멀리 있어도 확률이 급락하지 않아 여유 있게 밀어낼 수 있다

**해석 시 반드시 지켜야 할 것들**:

| 하지 말 것 | 이유 |
|---|---|
| 군집 **크기** 해석 | 밀도를 균등화하므로 크기는 의미 없음 |
| 군집 **간 거리** 해석 | 전역 구조가 보존되지 않음 |
| 빈 공간 해석 | 알고리즘 산물 |
| 새 데이터 투영 | t-SNE 는 변환함수를 학습하지 않음 |
| 단일 perplexity 결론 | **perplexity** 는 "이웃을 몇 명쯤으로 볼지"를 정하는 값이다. 이 값에 따라 그림이 크게 달라지므로 5~50 범위를 여러 개 보고 판단해야 한다 |

> **t-SNE 그림은 가설 생성 도구이지 증거가 아니다.** 무작위 데이터에서도 그럴듯한 덩어리가 나온다.

**UMAP**: 퍼지 위상 구조 + 리만 기하 기반. t-SNE 보다 빠르고 **전역 구조를 상대적으로 더 보존**하며, 학습된 변환으로 새 데이터를 투영할 수 있다(`transform` 지원). 다만 여전히 군집 간 거리의 정량적 해석은 조심해야 한다.

## 4. 이상탐지

**이상탐지(anomaly detection)** 란 대다수와 확연히 다른 소수의 데이터를 찾아내는 문제다. 사기 거래, 설비 고장, 침입 시도 등이 해당한다. 정답 라벨이 거의 없고 이상 사례가 극히 드물다는 것이 특징이라, 일반 분류와는 다른 접근이 필요하다.

| 접근 | 대표 방법 | 아이디어 |
|---|---|---|
| **거리/밀도** | LOF, kNN 거리 | 이웃 대비 밀도가 낮으면 이상 |
| **모델 기반** | 가우시안, GMM, 로버스트 공분산 | 우도가 낮으면 이상 |
| **경계 학습** | One-Class SVM, SVDD | 정상 영역을 감싸는 최소 경계 |
| **격리** | **Isolation Forest** | 무작위 분할로 빨리 격리되면 이상 |
| **재구성** | PCA, 오토인코더 | 복원 오차가 크면 이상 |

**Isolation Forest** 의 발상이 특히 우아하다: 이상치는 드물고 다르므로 무작위 축·무작위 값으로 자르면 **적은 분할로 고립**된다. 평균 경로 길이가 짧을수록 이상 점수가 높다. 밀도를 추정하지 않아 고차원·대규모에서 빠르다($O(n\log n)$).

<figure>
<svg width="680" viewBox="0 0 680 268" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g transform="translate(20,30)"><rect x="10" y="10" width="280" height="200" fill="#FFF" stroke="#E1E7EC"/><text x="150" y="-8" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">이상치 — 3번 자르면 혼자 남는다</text><circle cx="129" cy="116" r="2.4" fill="#9AAAB8"/><circle cx="122" cy="151" r="2.4" fill="#9AAAB8"/><circle cx="97" cy="128" r="2.4" fill="#9AAAB8"/><circle cx="132" cy="190" r="2.4" fill="#9AAAB8"/><circle cx="57" cy="118" r="2.4" fill="#9AAAB8"/><circle cx="97" cy="137" r="2.4" fill="#9AAAB8"/><circle cx="151" cy="120" r="2.4" fill="#9AAAB8"/><circle cx="110" cy="117" r="2.4" fill="#9AAAB8"/><circle cx="77" cy="76" r="2.4" fill="#9AAAB8"/><circle cx="102" cy="90" r="2.4" fill="#9AAAB8"/><circle cx="153" cy="113" r="2.4" fill="#9AAAB8"/><circle cx="131" cy="179" r="2.4" fill="#9AAAB8"/><circle cx="136" cy="128" r="2.4" fill="#9AAAB8"/><circle cx="141" cy="80" r="2.4" fill="#9AAAB8"/><circle cx="95" cy="133" r="2.4" fill="#9AAAB8"/><circle cx="58" cy="123" r="2.4" fill="#9AAAB8"/><circle cx="147" cy="76" r="2.4" fill="#9AAAB8"/><circle cx="163" cy="136" r="2.4" fill="#9AAAB8"/><circle cx="95" cy="83" r="2.4" fill="#9AAAB8"/><circle cx="110" cy="119" r="2.4" fill="#9AAAB8"/><circle cx="113" cy="145" r="2.4" fill="#9AAAB8"/><circle cx="150" cy="71" r="2.4" fill="#9AAAB8"/><circle cx="77" cy="62" r="2.4" fill="#9AAAB8"/><circle cx="158" cy="138" r="2.4" fill="#9AAAB8"/><circle cx="98" cy="102" r="2.4" fill="#9AAAB8"/><circle cx="116" cy="77" r="2.4" fill="#9AAAB8"/><circle cx="146" cy="166" r="2.4" fill="#9AAAB8"/><circle cx="96" cy="138" r="2.4" fill="#9AAAB8"/><circle cx="105" cy="77" r="2.4" fill="#9AAAB8"/><circle cx="138" cy="112" r="2.4" fill="#9AAAB8"/><circle cx="109" cy="77" r="2.4" fill="#9AAAB8"/><circle cx="122" cy="112" r="2.4" fill="#9AAAB8"/><circle cx="111" cy="137" r="2.4" fill="#9AAAB8"/><circle cx="106" cy="98" r="2.4" fill="#9AAAB8"/><circle cx="91" cy="146" r="2.4" fill="#9AAAB8"/><circle cx="124" cy="68" r="2.4" fill="#9AAAB8"/><circle cx="100" cy="149" r="2.4" fill="#9AAAB8"/><circle cx="156" cy="130" r="2.4" fill="#9AAAB8"/><circle cx="117" cy="86" r="2.4" fill="#9AAAB8"/><circle cx="145" cy="125" r="2.4" fill="#9AAAB8"/><circle cx="81" cy="126" r="2.4" fill="#9AAAB8"/><circle cx="137" cy="93" r="2.4" fill="#9AAAB8"/><circle cx="111" cy="147" r="2.4" fill="#9AAAB8"/><circle cx="122" cy="67" r="2.4" fill="#9AAAB8"/><circle cx="138" cy="91" r="2.4" fill="#9AAAB8"/><circle cx="117" cy="109" r="2.4" fill="#9AAAB8"/><circle cx="141" cy="171" r="2.4" fill="#9AAAB8"/><circle cx="166" cy="200" r="2.4" fill="#9AAAB8"/><circle cx="116" cy="146" r="2.4" fill="#9AAAB8"/><circle cx="40" cy="105" r="2.4" fill="#9AAAB8"/><circle cx="105" cy="109" r="2.4" fill="#9AAAB8"/><circle cx="94" cy="89" r="2.4" fill="#9AAAB8"/><circle cx="120" cy="125" r="2.4" fill="#9AAAB8"/><circle cx="101" cy="133" r="2.4" fill="#9AAAB8"/><circle cx="63" cy="122" r="2.4" fill="#9AAAB8"/><circle cx="92" cy="105" r="2.4" fill="#9AAAB8"/><circle cx="115" cy="91" r="2.4" fill="#9AAAB8"/><circle cx="143" cy="151" r="2.4" fill="#9AAAB8"/><circle cx="115" cy="144" r="2.4" fill="#9AAAB8"/><circle cx="189" cy="179" r="2.4" fill="#9AAAB8"/><circle cx="130" cy="105" r="2.4" fill="#9AAAB8"/><circle cx="152" cy="56" r="2.4" fill="#9AAAB8"/><circle cx="99" cy="92" r="2.4" fill="#9AAAB8"/><circle cx="43" cy="165" r="2.4" fill="#9AAAB8"/><circle cx="102" cy="73" r="2.4" fill="#9AAAB8"/><circle cx="124" cy="121" r="2.4" fill="#9AAAB8"/><circle cx="106" cy="143" r="2.4" fill="#9AAAB8"/><circle cx="144" cy="119" r="2.4" fill="#9AAAB8"/><circle cx="107" cy="119" r="2.4" fill="#9AAAB8"/><circle cx="82" cy="118" r="2.4" fill="#9AAAB8"/><circle cx="79" cy="107" r="2.4" fill="#9AAAB8"/><circle cx="110" cy="170" r="2.4" fill="#9AAAB8"/><circle cx="125" cy="85" r="2.4" fill="#9AAAB8"/><circle cx="96" cy="127" r="2.4" fill="#9AAAB8"/><circle cx="99" cy="71" r="2.4" fill="#9AAAB8"/><circle cx="93" cy="119" r="2.4" fill="#9AAAB8"/><circle cx="126" cy="44" r="2.4" fill="#9AAAB8"/><circle cx="73" cy="146" r="2.4" fill="#9AAAB8"/><circle cx="136" cy="111" r="2.4" fill="#9AAAB8"/><circle cx="115" cy="142" r="2.4" fill="#9AAAB8"/><circle cx="250" cy="40" r="3" fill="#9AAAB8"/><line x1="165" y1="10" x2="165" y2="210" stroke="#D6455D" stroke-width="1.4" opacity="0.6"/><line x1="186" y1="10" x2="186" y2="210" stroke="#D6455D" stroke-width="1.4" opacity="0.8"/><line x1="186" y1="85" x2="290" y2="85" stroke="#D6455D" stroke-width="1.4" opacity="1"/><circle cx="250" cy="40" r="6" fill="none" stroke="#D6455D" stroke-width="2.4"/></g><g transform="translate(360,30)"><rect x="10" y="10" width="280" height="200" fill="#FFF" stroke="#E1E7EC"/><text x="150" y="-8" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3D4A8C">정상점 — 11번 잘라야 혼자 남는다</text><circle cx="129" cy="116" r="2.4" fill="#9AAAB8"/><circle cx="122" cy="151" r="2.4" fill="#9AAAB8"/><circle cx="97" cy="128" r="2.4" fill="#9AAAB8"/><circle cx="132" cy="190" r="2.4" fill="#9AAAB8"/><circle cx="57" cy="118" r="2.4" fill="#9AAAB8"/><circle cx="97" cy="137" r="2.4" fill="#9AAAB8"/><circle cx="151" cy="120" r="2.4" fill="#9AAAB8"/><circle cx="110" cy="117" r="2.4" fill="#9AAAB8"/><circle cx="77" cy="76" r="2.4" fill="#9AAAB8"/><circle cx="102" cy="90" r="2.4" fill="#9AAAB8"/><circle cx="153" cy="113" r="2.4" fill="#9AAAB8"/><circle cx="131" cy="179" r="2.4" fill="#9AAAB8"/><circle cx="136" cy="128" r="2.4" fill="#9AAAB8"/><circle cx="141" cy="80" r="2.4" fill="#9AAAB8"/><circle cx="95" cy="133" r="2.4" fill="#9AAAB8"/><circle cx="58" cy="123" r="2.4" fill="#9AAAB8"/><circle cx="147" cy="76" r="2.4" fill="#9AAAB8"/><circle cx="163" cy="136" r="2.4" fill="#9AAAB8"/><circle cx="95" cy="83" r="2.4" fill="#9AAAB8"/><circle cx="110" cy="119" r="2.4" fill="#9AAAB8"/><circle cx="113" cy="145" r="2.4" fill="#9AAAB8"/><circle cx="150" cy="71" r="2.4" fill="#9AAAB8"/><circle cx="77" cy="62" r="2.4" fill="#9AAAB8"/><circle cx="158" cy="138" r="2.4" fill="#9AAAB8"/><circle cx="98" cy="102" r="2.4" fill="#9AAAB8"/><circle cx="116" cy="77" r="2.4" fill="#9AAAB8"/><circle cx="146" cy="166" r="2.4" fill="#9AAAB8"/><circle cx="96" cy="138" r="2.4" fill="#9AAAB8"/><circle cx="105" cy="77" r="2.4" fill="#9AAAB8"/><circle cx="138" cy="112" r="2.4" fill="#9AAAB8"/><circle cx="109" cy="77" r="2.4" fill="#9AAAB8"/><circle cx="122" cy="112" r="2.4" fill="#9AAAB8"/><circle cx="111" cy="137" r="2.4" fill="#9AAAB8"/><circle cx="106" cy="98" r="2.4" fill="#9AAAB8"/><circle cx="91" cy="146" r="2.4" fill="#9AAAB8"/><circle cx="124" cy="68" r="2.4" fill="#9AAAB8"/><circle cx="100" cy="149" r="2.4" fill="#9AAAB8"/><circle cx="156" cy="130" r="2.4" fill="#9AAAB8"/><circle cx="117" cy="86" r="2.4" fill="#9AAAB8"/><circle cx="145" cy="125" r="2.4" fill="#9AAAB8"/><circle cx="81" cy="126" r="2.4" fill="#9AAAB8"/><circle cx="137" cy="93" r="2.4" fill="#9AAAB8"/><circle cx="111" cy="147" r="2.4" fill="#9AAAB8"/><circle cx="122" cy="67" r="2.4" fill="#9AAAB8"/><circle cx="138" cy="91" r="2.4" fill="#9AAAB8"/><circle cx="117" cy="109" r="2.4" fill="#9AAAB8"/><circle cx="141" cy="171" r="2.4" fill="#9AAAB8"/><circle cx="166" cy="200" r="2.4" fill="#9AAAB8"/><circle cx="116" cy="146" r="2.4" fill="#9AAAB8"/><circle cx="40" cy="105" r="2.4" fill="#9AAAB8"/><circle cx="105" cy="109" r="2.4" fill="#9AAAB8"/><circle cx="94" cy="89" r="2.4" fill="#9AAAB8"/><circle cx="120" cy="125" r="2.4" fill="#9AAAB8"/><circle cx="101" cy="133" r="2.4" fill="#9AAAB8"/><circle cx="63" cy="122" r="2.4" fill="#9AAAB8"/><circle cx="92" cy="105" r="2.4" fill="#9AAAB8"/><circle cx="115" cy="91" r="2.4" fill="#9AAAB8"/><circle cx="143" cy="151" r="2.4" fill="#9AAAB8"/><circle cx="115" cy="144" r="2.4" fill="#9AAAB8"/><circle cx="189" cy="179" r="2.4" fill="#9AAAB8"/><circle cx="130" cy="105" r="2.4" fill="#9AAAB8"/><circle cx="152" cy="56" r="2.4" fill="#9AAAB8"/><circle cx="99" cy="92" r="2.4" fill="#9AAAB8"/><circle cx="43" cy="165" r="2.4" fill="#9AAAB8"/><circle cx="102" cy="73" r="2.4" fill="#9AAAB8"/><circle cx="124" cy="121" r="2.4" fill="#9AAAB8"/><circle cx="106" cy="143" r="2.4" fill="#9AAAB8"/><circle cx="144" cy="119" r="2.4" fill="#9AAAB8"/><circle cx="107" cy="119" r="2.4" fill="#9AAAB8"/><circle cx="82" cy="118" r="2.4" fill="#9AAAB8"/><circle cx="79" cy="107" r="2.4" fill="#9AAAB8"/><circle cx="110" cy="170" r="2.4" fill="#9AAAB8"/><circle cx="125" cy="85" r="2.4" fill="#9AAAB8"/><circle cx="96" cy="127" r="2.4" fill="#9AAAB8"/><circle cx="99" cy="71" r="2.4" fill="#9AAAB8"/><circle cx="93" cy="119" r="2.4" fill="#9AAAB8"/><circle cx="126" cy="44" r="2.4" fill="#9AAAB8"/><circle cx="73" cy="146" r="2.4" fill="#9AAAB8"/><circle cx="136" cy="111" r="2.4" fill="#9AAAB8"/><circle cx="115" cy="142" r="2.4" fill="#9AAAB8"/><circle cx="250" cy="40" r="3" fill="#9AAAB8"/><line x1="236" y1="10" x2="236" y2="210" stroke="#3D4A8C" stroke-width="1.4" opacity="0.4545454545454546"/><line x1="10" y1="170" x2="236" y2="170" stroke="#3D4A8C" stroke-width="1.4" opacity="0.5090909090909091"/><line x1="10" y1="54" x2="236" y2="54" stroke="#3D4A8C" stroke-width="1.4" opacity="0.5636363636363636"/><line x1="10" y1="98" x2="236" y2="98" stroke="#3D4A8C" stroke-width="1.4" opacity="0.6181818181818182"/><line x1="10" y1="110" x2="236" y2="110" stroke="#3D4A8C" stroke-width="1.4" opacity="0.6727272727272727"/><line x1="10" y1="120" x2="236" y2="120" stroke="#3D4A8C" stroke-width="1.4" opacity="0.7272727272727273"/><line x1="144" y1="110" x2="144" y2="120" stroke="#3D4A8C" stroke-width="1.4" opacity="0.7818181818181819"/><line x1="10" y1="116" x2="144" y2="116" stroke="#3D4A8C" stroke-width="1.4" opacity="0.8363636363636364"/><line x1="10" y1="119" x2="144" y2="119" stroke="#3D4A8C" stroke-width="1.4" opacity="0.8909090909090909"/><line x1="10" y1="118" x2="144" y2="118" stroke="#3D4A8C" stroke-width="1.4" opacity="0.9454545454545454"/><line x1="115" y1="116" x2="115" y2="118" stroke="#3D4A8C" stroke-width="1.4" opacity="1"/><circle cx="129" cy="116" r="6" fill="none" stroke="#3D4A8C" stroke-width="2.4"/></g>
<text x="340" y="262" text-anchor="middle" font-size="10.5" fill="#5E6B78">각 선 = 무작위 축, 무작위 위치의 분할 · 동그라미 = 고립시키려는 점 (한 그루의 트리, 같은 규칙)</text>
</svg>
<figcaption>Isolation Forest 의 트리 한 그루가 하는 일. 무리에서 멀리 떨어진 점은 몇 번의 무작위 분할만에 혼자 남지만, 무리 한가운데 점은 이웃이 많아 여러 번 잘라야 한다. 이 "고립까지의 분할 횟수"를 수백 그루에서 평균 낸 값이 짧을수록 이상 점수가 높다. 밀도나 거리를 한 번도 계산하지 않는다는 점이 핵심이다.</figcaption>
</figure>

**LOF(Local Outlier Factor)** 는 자신의 밀도를 이웃의 밀도로 나눈다. 전역 임계값이 아니라 **국소 상대 밀도**를 보므로, 밀도가 다른 영역이 공존하는 데이터에서 유리하다.

### 실무 주의

- **평가가 어렵다**. 라벨이 없으니 PR-AUC 도 못 구한다 → 소량의 검증 라벨을 확보하는 것이 투자 가치가 가장 높다.
- **오염률(contamination)** 이란 "전체 데이터 중 이상치가 몇 %일 것이다"라고 미리 가정하는 값이다. 대부분의 구현이 이 값을 기준으로 임계값을 정하므로, 이 가정 하나가 결과를 좌우한다.
- 시간에 따라 정상의 정의가 바뀐다(개념 이동) → **주기적 재학습** 필요
- 이상 = 흥미로움이 아니다. 센서 고장도 이상으로 잡히고, 그게 원하는 것이 아닐 수 있다

## 5. 언제 무엇을

| 목적 | 선택 |
|---|---|
| 전처리·잡음제거·다중공선성 | PCA |
| 탐색적 시각화 | UMAP → t-SNE 로 교차확인 |
| 해석 가능한 성분 | 희소 PCA, NMF |
| 초고차원 빠른 축소 | 랜덤 사영 |
| 비선형 표현을 하류 학습에 사용 | 오토인코더(딥러닝) |

## 정리

- 매니폴드 가설: 고차원 데이터의 **내재 차원**은 훨씬 낮다.
- PCA = 분산 최대화 = 재구성 오차 최소화 = pPCA 의 MLE. **중심화 필수, 스케일 주의.**
- PCA 는 선형이며 분산이 큰 방향이 곧 유용한 방향은 아니다.
- t-SNE/UMAP 은 **지역 구조** 보존 시각화 도구다. 군집 크기·간격·빈 공간을 해석하지 말 것.
- 주성분 수는 누적 설명분산으로 시작하되, 목적이 예측이면 **하류 CV 성능으로** 고른다.
- 이상탐지는 거리·밀도·경계·격리·재구성 계열이 있고, **Isolation Forest** 는 고차원·대규모에 실용적.
- 이상탐지의 최대 난점은 알고리즘이 아니라 **평가와 오염률 가정**이다.
