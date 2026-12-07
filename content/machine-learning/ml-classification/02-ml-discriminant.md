---
id: ml-discriminant
title: "생성모델 vs 판별모델 — LDA·QDA·kNN"
level: core
minutes: 34
tags: ["LDA", "QDA", "베이즈분류기", "kNN"]
prereq: [ml-logistic]
summary: "$P(y|x)$ 를 직접 배울까, $P(x|y)$ 를 배워 뒤집을까"
---

## 1. 두 가지 접근

여기서 **판별모델(discriminative)** 이란 "이 데이터가 어느 쪽인지"만 바로 배우는 모델이고, **생성모델(generative)** 이란 "각 클래스는 어떤 모양의 데이터를 만들어내는가"를 먼저 배운 뒤 그걸 뒤집어 판단하는 모델이다. 전자는 경계선만 긋고, 후자는 각 집단의 생김새를 통째로 익힌다.

| | 판별모델(discriminative) | 생성모델(generative) |
|---|---|---|
| 배우는 것 | $P(y\mid x)$ 직접 | $P(x\mid y)$ 와 $P(y)$ |
| 예측 | 그대로 사용 | 베이즈 정리로 뒤집음 |
| 예 | 로지스틱 회귀, SVM, 신경망 | LDA/QDA, 나이브베이즈, GMM |
| 장점 | 표본이 많으면 보통 더 정확 | 적은 데이터에서 안정, 결측·이상치·생성 가능 |
| 단점 | 데이터 생성 구조를 모름 | 가정이 틀리면 편향 |

> 여기서 **점근적(asymptotic)** 이란 "데이터를 무한히 많이 모았을 때"를 뜻한다. **점근적으로는 판별모델이 더 낮은 오차에 수렴하지만, 데이터가 적을 때 빠르게 좋아지는 쪽은 생성모델이다**(Ng & Jordan, 2001). 데이터가 적으면 나이브베이즈가 로지스틱 회귀를 이기는 일이 흔하고, 데이터가 늘면 역전된다.

## 2. 베이즈 최적 분류기

$$\hat y(x) = \arg\max_k P(y=k\mid x) = \arg\max_k \underbrace{P(x\mid y=k)}_{\text{우도}}\underbrace{P(y=k)}_{\text{사전확률}}$$

0-1 손실에서 이보다 나은 분류기는 **존재하지 않는다.** 그 오차가 베이즈 오차이며 뚫을 수 없는 하한이다. 모든 실제 분류기는 이 규칙의 근사이고, 근사 방식이 곧 알고리즘의 정체다.

## 3. LDA — 공분산을 공유한다는 가정

여기서 **LDA(선형판별분석)** 란 "각 클래스의 데이터가 종 모양(가우시안)으로 퍼져 있고, 퍼진 모양은 클래스끼리 똑같다"고 가정하는 분류 방법이다. 이때 퍼진 모양을 나타내는 것이 **공분산 행렬 $\Sigma$** 로, 각 방향으로 얼마나 넓게, 어느 방향으로 기울어져 퍼져 있는지를 담는다.

$$P(x\mid y=k)=\mathcal{N}(\mu_k,\Sigma) \quad(\text{모든 클래스가 같은 }\Sigma)$$

퍼진 모양이 같다고 가정했으므로 두 클래스의 로그비를 계산할 때 이차항 $x^\top\Sigma^{-1}x$ 가 **양쪽에서 상쇄**되어 사라지고, 직선 형태의 판별식만 남는다.

$$\delta_k(x) = x^\top\Sigma^{-1}\mu_k - \tfrac12\mu_k^\top\Sigma^{-1}\mu_k + \log\pi_k$$

- 결정경계가 **초평면**(2차원이면 직선, 3차원이면 평면)
- $\Sigma^{-1}$ 이 곱해지므로 **마할라노비스 거리** 기준 최근접 중심 분류기와 같다. 여기서 마할라노비스 거리란 데이터가 퍼진 모양을 감안한 거리로, 많이 퍼진 방향으로의 차이는 덜 중요하게, 좁게 퍼진 방향의 차이는 크게 친다
- 클래스 사전확률 $\log\pi_k$ 가 절편을 이동시켜 **불균형을 자동 반영**

**차원축소 도구로서의 LDA**: 클래스 간 분산 $S_B$ 를 클래스 내 분산 $S_W$ 로 나눈 비를 최대화하는 방향을 찾는다.

$$\max_v \frac{v^\top S_B v}{v^\top S_W v} \;\Longrightarrow\; S_W^{-1}S_B v=\lambda v$$

최대 $K-1$ 개의 방향을 얻는다. **PCA 는 분산이 큰 방향, LDA 는 클래스가 잘 갈리는 방향**을 찾는다는 대비가 핵심이다. 분산이 큰 방향이 분류에 유용하다는 보장은 없다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mld2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#22303C"/></marker></defs>
<ellipse cx="220" cy="80" rx="120" ry="16" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.8"/>
<ellipse cx="240" cy="135" rx="120" ry="16" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.8"/>
<text x="220" y="84" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">클래스 A</text><text x="240" y="139" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">클래스 B</text>
<line x1="90" y1="200" x2="380" y2="200" stroke="#22303C" stroke-width="1.5" marker-end="url(#mld2)"/>
<path d="M100,200 110,199 120,199 130,198 140,196 150,194 160,190 170,186 180,182 190,177 200,174 210,171 220,170 230,171 240,174 250,177 260,182 270,186 280,190 290,194 300,196 310,198 320,199 330,199 340,200" fill="#B7791F" opacity=".35"/>
<path d="M120,200 130,199 140,199 150,198 160,196 170,194 180,190 190,186 200,182 210,177 220,174 230,171 240,170 250,171 260,174 270,177 280,182 290,186 300,190 310,194 320,196 330,198 340,199 350,199 360,200" fill="#3D4A8C" opacity=".3"/>
<text x="230" y="222" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">PCA 1축: 분산 최대 — 두 클래스가 완전히 겹친다</text>
<line x1="440" y1="170" x2="440" y2="40" stroke="#22303C" stroke-width="1.5" marker-end="url(#mld2)"/>
<path d="M440,56 441,58 442,60 443,62 445,64 449,66 453,68 458,70 464,72 470,74 475,76 479,78 480,80 479,82 475,84 470,86 464,88 458,90 453,92 449,94 445,96 443,98 442,100 441,102 440,104" fill="#B7791F" opacity=".4"/>
<path d="M440,111 441,113 442,115 443,117 445,119 449,121 453,123 458,125 464,127 470,129 475,131 479,133 480,135 479,137 475,139 470,141 464,143 458,145 453,147 449,149 445,151 443,153 442,155 441,157 440,159" fill="#3D4A8C" opacity=".35"/>
<text x="500" y="92" font-size="11.5" font-weight="700" fill="#166B3A">LDA 축: 클래스 간 / 클래스 내</text>
<text x="500" y="110" font-size="11.5" font-weight="700" fill="#166B3A">분산비 최대 — 깔끔히 갈린다</text>
<text x="500" y="140" font-size="10.5" fill="#5E6B78">이 축의 분산은 작지만</text>
<text x="500" y="156" font-size="10.5" fill="#5E6B78">분류에 필요한 정보는 전부 여기 있다</text>
</svg>
<figcaption>길쭉한 두 클래스가 짧은 방향으로만 떨어져 있는 데이터. PCA 는 라벨을 보지 않으므로 가장 길게 퍼진 가로축을 고르고, 그 축으로 투영하면 두 클래스가 구분되지 않는다. LDA 는 라벨을 써서 세로축을 고른다. "PCA 로 차원을 줄인 뒤 분류"가 성능을 떨어뜨리는 전형적인 상황이다.</figcaption>
</figure>

## 4. QDA와 그 사이

**QDA(이차판별분석)** 는 "퍼진 모양이 클래스마다 다르다"고 보는 방법이다. 공분산 $\Sigma_k$ 를 클래스마다 따로 추정하면 상쇄되던 이차항이 살아남아 결정경계가 직선이 아닌 **곡면**이 된다. 더 유연한 대신 추정할 값이 훨씬 많아진다.

| | 파라미터 수 | 유연성 | 필요 데이터 |
|---|---|---|---|
| LDA | $Kd + d(d+1)/2$ | 낮음 | 적음 |
| QDA | $Kd + K\,d(d{+}1)/2$ | 높음 | 많음 |

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3D4A8C">LDA — 같은 모양의 타원 → 직선 경계</text>
<text x="510" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#8B3DBE">QDA — 다른 모양의 타원 → 곡선 경계</text>
<line x1="340" y1="8" x2="340" y2="208" stroke="#E1E7EC"/>
<g transform="rotate(-25 110 130)"><ellipse cx="110" cy="130" rx="70" ry="28" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.6"/><ellipse cx="110" cy="130" rx="35" ry="14" fill="none" stroke="#B7791F"/></g>
<g transform="rotate(-25 230 80)"><ellipse cx="230" cy="80" rx="70" ry="28" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/><ellipse cx="230" cy="80" rx="35" ry="14" fill="none" stroke="#3D4A8C"/></g>
<line x1="120" y1="30" x2="230" y2="196" stroke="#22303C" stroke-width="2"/>
<text x="236" y="190" font-size="11" fill="#22303C">xᵀΣ⁻¹x 항이 상쇄</text>
<ellipse cx="460" cy="115" rx="95" ry="55" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.6"/><ellipse cx="460" cy="115" rx="48" ry="28" fill="none" stroke="#B7791F"/>
<circle cx="590" cy="95" r="20" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.6"/><circle cx="590" cy="95" r="10" fill="none" stroke="#8B3DBE"/>
<ellipse cx="594" cy="96" rx="48" ry="44" fill="none" stroke="#22303C" stroke-width="2"/>
<text x="606" y="164" text-anchor="middle" font-size="10.5" fill="#22303C">좁게 모인 클래스를 감싸는 경계</text>
<text x="460" y="190" text-anchor="middle" font-size="11" fill="#5E6B78">넓게 퍼진 클래스는 경계 밖 전체를 차지</text>
</svg>
<figcaption>공분산이 같으면 두 가우시안의 로그 확률 차이에서 이차항이 지워져 경계가 직선이 된다. 공분산이 다르면 이차항이 남아, 좁게 모인 클래스를 둘러싸는 닫힌 곡선(타원·쌍곡선)이 경계가 된다.</figcaption>
</figure>

$d=100,K=10$ 이면 QDA 는 공분산에만 5만 개 넘는 파라미터가 필요하다. 클래스당 표본이 $d$ 보다 적으면 $\Sigma_k$ 가 특이해져 아예 역행렬이 없다.

**정규화 판별분석(RDA)** 이 둘을 잇는다.

$$\hat\Sigma_k(\alpha,\gamma) = (1-\gamma)\left[\alpha\hat\Sigma_k+(1-\alpha)\hat\Sigma\right] + \gamma\frac{\operatorname{tr}(\hat\Sigma)}{d}I$$

$\alpha$ 는 QDA↔LDA, $\gamma$ 는 대각행렬 쪽으로 축소한다. 여기서도 **정규화 = 편향을 넣어 분산을 줄이기**라는 같은 이야기가 반복된다.

## 5. LDA vs 로지스틱 회귀 — 같은 선형경계, 다른 철학

둘 다 선형 결정경계를 만들지만 추정 방식이 다르다.

| | LDA | 로지스틱 회귀 |
|---|---|---|
| 우도 | 결합 $P(x,y)$ | 조건부 $P(y\mid x)$ |
| 가정 | 가우시안·등공분산 | 로그오즈 선형만 |
| 가정이 맞으면 | 더 효율적(분산 작음) | 약간 손해 |
| 가정이 틀리면 | 편향 발생 | 견고 |
| 이상치 | 민감(평균·공분산 추정 오염) | 상대적으로 견고 |
| 완전분리 | 문제 없음 | **발산** |

## 6. k-최근접이웃 — 완전 비모수

$$P(y=k\mid x)\approx\frac{1}{k}\sum_{i\in N_k(x)}\mathbb{1}[y_i=k]$$

학습이 없다(게으른 학습). 가정도 거의 없다: **"가까우면 비슷하다"** 뿐.

- $k$ 작음: 분산 큼, 경계가 들쭉날쭉 (극단은 $k=1$, 훈련오차 0)
- $k$ 큼: 편향 큼, 경계가 매끈, $k=n$ 이면 다수결 상수함수
- 유효 자유도 $\approx n/k$

<figure>
<svg width="680" viewBox="0 0 680 252" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="175" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">k = 1 — 분산 큼</text>
<text x="505" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">k = 15 — 매끈한 경계</text>
<g transform="translate(25,30)"><rect width="300" height="180" fill="#FFF" stroke="#E1E7EC"/><rect x="0" y="0" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="0" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="6" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="6" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="12" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="12" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="18" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="18" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="24" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="24" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="30" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="30" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="36" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="36" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="42" width="186" height="6" fill="#FBF7EE"/><rect x="186" y="42" width="114" height="6" fill="#E4E8F8"/><rect x="0" y="48" width="186" height="6" fill="#FBF7EE"/><rect x="186" y="48" width="114" height="6" fill="#E4E8F8"/><rect x="0" y="54" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="54" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="60" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="60" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="66" width="78" height="6" fill="#FBF7EE"/><rect x="78" y="66" width="6" height="6" fill="#E4E8F8"/><rect x="84" y="66" width="6" height="6" fill="#FBF7EE"/><rect x="90" y="66" width="6" height="6" fill="#E4E8F8"/><rect x="96" y="66" width="102" height="6" fill="#FBF7EE"/><rect x="198" y="66" width="102" height="6" fill="#E4E8F8"/><rect x="0" y="72" width="72" height="6" fill="#FBF7EE"/><rect x="72" y="72" width="24" height="6" fill="#E4E8F8"/><rect x="96" y="72" width="96" height="6" fill="#FBF7EE"/><rect x="192" y="72" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="78" width="66" height="6" fill="#FBF7EE"/><rect x="66" y="78" width="36" height="6" fill="#E4E8F8"/><rect x="102" y="78" width="90" height="6" fill="#FBF7EE"/><rect x="192" y="78" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="84" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="84" width="78" height="6" fill="#E4E8F8"/><rect x="138" y="84" width="48" height="6" fill="#FBF7EE"/><rect x="186" y="84" width="114" height="6" fill="#E4E8F8"/><rect x="0" y="90" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="90" width="78" height="6" fill="#E4E8F8"/><rect x="138" y="90" width="42" height="6" fill="#FBF7EE"/><rect x="180" y="90" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="96" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="96" width="78" height="6" fill="#E4E8F8"/><rect x="138" y="96" width="36" height="6" fill="#FBF7EE"/><rect x="174" y="96" width="126" height="6" fill="#E4E8F8"/><rect x="0" y="102" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="102" width="84" height="6" fill="#E4E8F8"/><rect x="144" y="102" width="36" height="6" fill="#FBF7EE"/><rect x="180" y="102" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="108" width="66" height="6" fill="#FBF7EE"/><rect x="66" y="108" width="72" height="6" fill="#E4E8F8"/><rect x="138" y="108" width="42" height="6" fill="#FBF7EE"/><rect x="180" y="108" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="114" width="66" height="6" fill="#FBF7EE"/><rect x="66" y="114" width="72" height="6" fill="#E4E8F8"/><rect x="138" y="114" width="30" height="6" fill="#FBF7EE"/><rect x="168" y="114" width="132" height="6" fill="#E4E8F8"/><rect x="0" y="120" width="66" height="6" fill="#FBF7EE"/><rect x="66" y="120" width="78" height="6" fill="#E4E8F8"/><rect x="144" y="120" width="24" height="6" fill="#FBF7EE"/><rect x="168" y="120" width="132" height="6" fill="#E4E8F8"/><rect x="0" y="126" width="66" height="6" fill="#FBF7EE"/><rect x="66" y="126" width="84" height="6" fill="#E4E8F8"/><rect x="150" y="126" width="18" height="6" fill="#FBF7EE"/><rect x="168" y="126" width="132" height="6" fill="#E4E8F8"/><rect x="0" y="132" width="66" height="6" fill="#FBF7EE"/><rect x="66" y="132" width="96" height="6" fill="#E4E8F8"/><rect x="162" y="132" width="12" height="6" fill="#FBF7EE"/><rect x="174" y="132" width="126" height="6" fill="#E4E8F8"/><rect x="0" y="138" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="138" width="240" height="6" fill="#E4E8F8"/><rect x="0" y="144" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="144" width="240" height="6" fill="#E4E8F8"/><rect x="0" y="150" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="150" width="240" height="6" fill="#E4E8F8"/><rect x="0" y="156" width="54" height="6" fill="#FBF7EE"/><rect x="54" y="156" width="246" height="6" fill="#E4E8F8"/><rect x="0" y="162" width="54" height="6" fill="#FBF7EE"/><rect x="54" y="162" width="246" height="6" fill="#E4E8F8"/><rect x="0" y="168" width="54" height="6" fill="#FBF7EE"/><rect x="54" y="168" width="246" height="6" fill="#E4E8F8"/><rect x="0" y="174" width="54" height="6" fill="#FBF7EE"/><rect x="54" y="174" width="246" height="6" fill="#E4E8F8"/><rect x="151" y="107" width="6" height="6" fill="#B7791F"/><rect x="110" y="51" width="6" height="6" fill="#B7791F"/><rect x="154" y="120" width="6" height="6" fill="#B7791F"/><rect x="167" y="129" width="6" height="6" fill="#B7791F"/><rect x="63" y="68" width="6" height="6" fill="#B7791F"/><rect x="114" y="34" width="6" height="6" fill="#B7791F"/><rect x="103" y="71" width="6" height="6" fill="#B7791F"/><rect x="116" y="63" width="6" height="6" fill="#B7791F"/><rect x="52" y="60" width="6" height="6" fill="#B7791F"/><rect x="105" y="63" width="6" height="6" fill="#B7791F"/><rect x="27" y="62" width="6" height="6" fill="#B7791F"/><rect x="63" y="48" width="6" height="6" fill="#B7791F"/><rect x="111" y="53" width="6" height="6" fill="#B7791F"/><rect x="81" y="57" width="6" height="6" fill="#B7791F"/><rect x="21" y="97" width="6" height="6" fill="#B7791F"/><rect x="163" y="105" width="6" height="6" fill="#B7791F"/><rect x="150" y="96" width="6" height="6" fill="#B7791F"/><rect x="32" y="73" width="6" height="6" fill="#B7791F"/><rect x="32" y="109" width="6" height="6" fill="#B7791F"/><rect x="37" y="53" width="6" height="6" fill="#B7791F"/><rect x="27" y="71" width="6" height="6" fill="#B7791F"/><rect x="13" y="93" width="6" height="6" fill="#B7791F"/><rect x="96" y="55" width="6" height="6" fill="#B7791F"/><rect x="45" y="69" width="6" height="6" fill="#B7791F"/><rect x="161" y="92" width="6" height="6" fill="#B7791F"/><rect x="32" y="74" width="6" height="6" fill="#B7791F"/><rect x="158" y="90" width="6" height="6" fill="#B7791F"/><rect x="143" y="51" width="6" height="6" fill="#B7791F"/><rect x="162" y="123" width="6" height="6" fill="#B7791F"/><rect x="24" y="90" width="6" height="6" fill="#B7791F"/><rect x="62" y="52" width="6" height="6" fill="#B7791F"/><rect x="31" y="70" width="6" height="6" fill="#B7791F"/><rect x="31" y="75" width="6" height="6" fill="#B7791F"/><rect x="126" y="37" width="6" height="6" fill="#B7791F"/><rect x="97" y="52" width="6" height="6" fill="#B7791F"/><rect x="167" y="85" width="6" height="6" fill="#B7791F"/><rect x="120" y="61" width="6" height="6" fill="#B7791F"/><rect x="47" y="62" width="6" height="6" fill="#B7791F"/><rect x="117" y="48" width="6" height="6" fill="#B7791F"/><rect x="33" y="65" width="6" height="6" fill="#B7791F"/><rect x="33" y="86" width="6" height="6" fill="#B7791F"/><rect x="137" y="48" width="6" height="6" fill="#B7791F"/><rect x="17" y="89" width="6" height="6" fill="#B7791F"/><rect x="49" y="68" width="6" height="6" fill="#B7791F"/><rect x="19" y="90" width="6" height="6" fill="#B7791F"/><circle cx="183" cy="136" r="3" fill="#3D4A8C"/><circle cx="110" cy="111" r="3" fill="#3D4A8C"/><circle cx="108" cy="122" r="3" fill="#3D4A8C"/><circle cx="100" cy="131" r="3" fill="#3D4A8C"/><circle cx="143" cy="153" r="3" fill="#3D4A8C"/><circle cx="228" cy="64" r="3" fill="#3D4A8C"/><circle cx="119" cy="119" r="3" fill="#3D4A8C"/><circle cx="138" cy="138" r="3" fill="#3D4A8C"/><circle cx="118" cy="114" r="3" fill="#3D4A8C"/><circle cx="170" cy="143" r="3" fill="#3D4A8C"/><circle cx="210" cy="102" r="3" fill="#3D4A8C"/><circle cx="208" cy="130" r="3" fill="#3D4A8C"/><circle cx="230" cy="79" r="3" fill="#3D4A8C"/><circle cx="236" cy="80" r="3" fill="#3D4A8C"/><circle cx="193" cy="128" r="3" fill="#3D4A8C"/><circle cx="107" cy="119" r="3" fill="#3D4A8C"/><circle cx="96" cy="99" r="3" fill="#3D4A8C"/><circle cx="209" cy="128" r="3" fill="#3D4A8C"/><circle cx="128" cy="107" r="3" fill="#3D4A8C"/><circle cx="83" cy="78" r="3" fill="#3D4A8C"/><circle cx="155" cy="143" r="3" fill="#3D4A8C"/><circle cx="77" cy="86" r="3" fill="#3D4A8C"/><circle cx="218" cy="107" r="3" fill="#3D4A8C"/><circle cx="189" cy="103" r="3" fill="#3D4A8C"/><circle cx="109" cy="108" r="3" fill="#3D4A8C"/><circle cx="227" cy="73" r="3" fill="#3D4A8C"/><circle cx="100" cy="131" r="3" fill="#3D4A8C"/><circle cx="212" cy="99" r="3" fill="#3D4A8C"/><circle cx="156" cy="137" r="3" fill="#3D4A8C"/><circle cx="183" cy="129" r="3" fill="#3D4A8C"/><circle cx="205" cy="105" r="3" fill="#3D4A8C"/><circle cx="168" cy="146" r="3" fill="#3D4A8C"/><circle cx="146" cy="138" r="3" fill="#3D4A8C"/><circle cx="179" cy="122" r="3" fill="#3D4A8C"/><circle cx="126" cy="132" r="3" fill="#3D4A8C"/><circle cx="102" cy="99" r="3" fill="#3D4A8C"/><circle cx="172" cy="126" r="3" fill="#3D4A8C"/><circle cx="93" cy="92" r="3" fill="#3D4A8C"/><circle cx="194" cy="136" r="3" fill="#3D4A8C"/><circle cx="176" cy="139" r="3" fill="#3D4A8C"/><circle cx="111" cy="96" r="3" fill="#3D4A8C"/><circle cx="224" cy="94" r="3" fill="#3D4A8C"/><circle cx="92" cy="81" r="3" fill="#3D4A8C"/><circle cx="173" cy="139" r="3" fill="#3D4A8C"/><circle cx="101" cy="94" r="3" fill="#3D4A8C"/></g>
<g transform="translate(355,30)"><rect width="300" height="180" fill="#FFF" stroke="#E1E7EC"/><rect x="0" y="0" width="210" height="6" fill="#FBF7EE"/><rect x="210" y="0" width="90" height="6" fill="#E4E8F8"/><rect x="0" y="6" width="204" height="6" fill="#FBF7EE"/><rect x="204" y="6" width="96" height="6" fill="#E4E8F8"/><rect x="0" y="12" width="198" height="6" fill="#FBF7EE"/><rect x="198" y="12" width="102" height="6" fill="#E4E8F8"/><rect x="0" y="18" width="198" height="6" fill="#FBF7EE"/><rect x="198" y="18" width="102" height="6" fill="#E4E8F8"/><rect x="0" y="24" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="24" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="30" width="192" height="6" fill="#FBF7EE"/><rect x="192" y="30" width="108" height="6" fill="#E4E8F8"/><rect x="0" y="36" width="186" height="6" fill="#FBF7EE"/><rect x="186" y="36" width="114" height="6" fill="#E4E8F8"/><rect x="0" y="42" width="186" height="6" fill="#FBF7EE"/><rect x="186" y="42" width="114" height="6" fill="#E4E8F8"/><rect x="0" y="48" width="180" height="6" fill="#FBF7EE"/><rect x="180" y="48" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="54" width="180" height="6" fill="#FBF7EE"/><rect x="180" y="54" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="60" width="180" height="6" fill="#FBF7EE"/><rect x="180" y="60" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="66" width="180" height="6" fill="#FBF7EE"/><rect x="180" y="66" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="72" width="90" height="6" fill="#FBF7EE"/><rect x="90" y="72" width="12" height="6" fill="#E4E8F8"/><rect x="102" y="72" width="78" height="6" fill="#FBF7EE"/><rect x="180" y="72" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="78" width="84" height="6" fill="#FBF7EE"/><rect x="84" y="78" width="42" height="6" fill="#E4E8F8"/><rect x="126" y="78" width="54" height="6" fill="#FBF7EE"/><rect x="180" y="78" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="84" width="78" height="6" fill="#FBF7EE"/><rect x="78" y="84" width="54" height="6" fill="#E4E8F8"/><rect x="132" y="84" width="48" height="6" fill="#FBF7EE"/><rect x="180" y="84" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="90" width="72" height="6" fill="#FBF7EE"/><rect x="72" y="90" width="66" height="6" fill="#E4E8F8"/><rect x="138" y="90" width="42" height="6" fill="#FBF7EE"/><rect x="180" y="90" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="96" width="72" height="6" fill="#FBF7EE"/><rect x="72" y="96" width="66" height="6" fill="#E4E8F8"/><rect x="138" y="96" width="42" height="6" fill="#FBF7EE"/><rect x="180" y="96" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="102" width="66" height="6" fill="#FBF7EE"/><rect x="66" y="102" width="72" height="6" fill="#E4E8F8"/><rect x="138" y="102" width="42" height="6" fill="#FBF7EE"/><rect x="180" y="102" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="108" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="108" width="90" height="6" fill="#E4E8F8"/><rect x="150" y="108" width="30" height="6" fill="#FBF7EE"/><rect x="180" y="108" width="120" height="6" fill="#E4E8F8"/><rect x="0" y="114" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="114" width="90" height="6" fill="#E4E8F8"/><rect x="150" y="114" width="18" height="6" fill="#FBF7EE"/><rect x="168" y="114" width="132" height="6" fill="#E4E8F8"/><rect x="0" y="120" width="60" height="6" fill="#FBF7EE"/><rect x="60" y="120" width="240" height="6" fill="#E4E8F8"/><rect x="0" y="126" width="54" height="6" fill="#FBF7EE"/><rect x="54" y="126" width="246" height="6" fill="#E4E8F8"/><rect x="0" y="132" width="54" height="6" fill="#FBF7EE"/><rect x="54" y="132" width="246" height="6" fill="#E4E8F8"/><rect x="0" y="138" width="54" height="6" fill="#FBF7EE"/><rect x="54" y="138" width="246" height="6" fill="#E4E8F8"/><rect x="0" y="144" width="48" height="6" fill="#FBF7EE"/><rect x="48" y="144" width="252" height="6" fill="#E4E8F8"/><rect x="0" y="150" width="48" height="6" fill="#FBF7EE"/><rect x="48" y="150" width="252" height="6" fill="#E4E8F8"/><rect x="0" y="156" width="48" height="6" fill="#FBF7EE"/><rect x="48" y="156" width="252" height="6" fill="#E4E8F8"/><rect x="0" y="162" width="42" height="6" fill="#FBF7EE"/><rect x="42" y="162" width="258" height="6" fill="#E4E8F8"/><rect x="0" y="168" width="42" height="6" fill="#FBF7EE"/><rect x="42" y="168" width="258" height="6" fill="#E4E8F8"/><rect x="0" y="174" width="36" height="6" fill="#FBF7EE"/><rect x="36" y="174" width="264" height="6" fill="#E4E8F8"/><rect x="151" y="107" width="6" height="6" fill="#B7791F"/><rect x="110" y="51" width="6" height="6" fill="#B7791F"/><rect x="154" y="120" width="6" height="6" fill="#B7791F"/><rect x="167" y="129" width="6" height="6" fill="#B7791F"/><rect x="63" y="68" width="6" height="6" fill="#B7791F"/><rect x="114" y="34" width="6" height="6" fill="#B7791F"/><rect x="103" y="71" width="6" height="6" fill="#B7791F"/><rect x="116" y="63" width="6" height="6" fill="#B7791F"/><rect x="52" y="60" width="6" height="6" fill="#B7791F"/><rect x="105" y="63" width="6" height="6" fill="#B7791F"/><rect x="27" y="62" width="6" height="6" fill="#B7791F"/><rect x="63" y="48" width="6" height="6" fill="#B7791F"/><rect x="111" y="53" width="6" height="6" fill="#B7791F"/><rect x="81" y="57" width="6" height="6" fill="#B7791F"/><rect x="21" y="97" width="6" height="6" fill="#B7791F"/><rect x="163" y="105" width="6" height="6" fill="#B7791F"/><rect x="150" y="96" width="6" height="6" fill="#B7791F"/><rect x="32" y="73" width="6" height="6" fill="#B7791F"/><rect x="32" y="109" width="6" height="6" fill="#B7791F"/><rect x="37" y="53" width="6" height="6" fill="#B7791F"/><rect x="27" y="71" width="6" height="6" fill="#B7791F"/><rect x="13" y="93" width="6" height="6" fill="#B7791F"/><rect x="96" y="55" width="6" height="6" fill="#B7791F"/><rect x="45" y="69" width="6" height="6" fill="#B7791F"/><rect x="161" y="92" width="6" height="6" fill="#B7791F"/><rect x="32" y="74" width="6" height="6" fill="#B7791F"/><rect x="158" y="90" width="6" height="6" fill="#B7791F"/><rect x="143" y="51" width="6" height="6" fill="#B7791F"/><rect x="162" y="123" width="6" height="6" fill="#B7791F"/><rect x="24" y="90" width="6" height="6" fill="#B7791F"/><rect x="62" y="52" width="6" height="6" fill="#B7791F"/><rect x="31" y="70" width="6" height="6" fill="#B7791F"/><rect x="31" y="75" width="6" height="6" fill="#B7791F"/><rect x="126" y="37" width="6" height="6" fill="#B7791F"/><rect x="97" y="52" width="6" height="6" fill="#B7791F"/><rect x="167" y="85" width="6" height="6" fill="#B7791F"/><rect x="120" y="61" width="6" height="6" fill="#B7791F"/><rect x="47" y="62" width="6" height="6" fill="#B7791F"/><rect x="117" y="48" width="6" height="6" fill="#B7791F"/><rect x="33" y="65" width="6" height="6" fill="#B7791F"/><rect x="33" y="86" width="6" height="6" fill="#B7791F"/><rect x="137" y="48" width="6" height="6" fill="#B7791F"/><rect x="17" y="89" width="6" height="6" fill="#B7791F"/><rect x="49" y="68" width="6" height="6" fill="#B7791F"/><rect x="19" y="90" width="6" height="6" fill="#B7791F"/><circle cx="183" cy="136" r="3" fill="#3D4A8C"/><circle cx="110" cy="111" r="3" fill="#3D4A8C"/><circle cx="108" cy="122" r="3" fill="#3D4A8C"/><circle cx="100" cy="131" r="3" fill="#3D4A8C"/><circle cx="143" cy="153" r="3" fill="#3D4A8C"/><circle cx="228" cy="64" r="3" fill="#3D4A8C"/><circle cx="119" cy="119" r="3" fill="#3D4A8C"/><circle cx="138" cy="138" r="3" fill="#3D4A8C"/><circle cx="118" cy="114" r="3" fill="#3D4A8C"/><circle cx="170" cy="143" r="3" fill="#3D4A8C"/><circle cx="210" cy="102" r="3" fill="#3D4A8C"/><circle cx="208" cy="130" r="3" fill="#3D4A8C"/><circle cx="230" cy="79" r="3" fill="#3D4A8C"/><circle cx="236" cy="80" r="3" fill="#3D4A8C"/><circle cx="193" cy="128" r="3" fill="#3D4A8C"/><circle cx="107" cy="119" r="3" fill="#3D4A8C"/><circle cx="96" cy="99" r="3" fill="#3D4A8C"/><circle cx="209" cy="128" r="3" fill="#3D4A8C"/><circle cx="128" cy="107" r="3" fill="#3D4A8C"/><circle cx="83" cy="78" r="3" fill="#3D4A8C"/><circle cx="155" cy="143" r="3" fill="#3D4A8C"/><circle cx="77" cy="86" r="3" fill="#3D4A8C"/><circle cx="218" cy="107" r="3" fill="#3D4A8C"/><circle cx="189" cy="103" r="3" fill="#3D4A8C"/><circle cx="109" cy="108" r="3" fill="#3D4A8C"/><circle cx="227" cy="73" r="3" fill="#3D4A8C"/><circle cx="100" cy="131" r="3" fill="#3D4A8C"/><circle cx="212" cy="99" r="3" fill="#3D4A8C"/><circle cx="156" cy="137" r="3" fill="#3D4A8C"/><circle cx="183" cy="129" r="3" fill="#3D4A8C"/><circle cx="205" cy="105" r="3" fill="#3D4A8C"/><circle cx="168" cy="146" r="3" fill="#3D4A8C"/><circle cx="146" cy="138" r="3" fill="#3D4A8C"/><circle cx="179" cy="122" r="3" fill="#3D4A8C"/><circle cx="126" cy="132" r="3" fill="#3D4A8C"/><circle cx="102" cy="99" r="3" fill="#3D4A8C"/><circle cx="172" cy="126" r="3" fill="#3D4A8C"/><circle cx="93" cy="92" r="3" fill="#3D4A8C"/><circle cx="194" cy="136" r="3" fill="#3D4A8C"/><circle cx="176" cy="139" r="3" fill="#3D4A8C"/><circle cx="111" cy="96" r="3" fill="#3D4A8C"/><circle cx="224" cy="94" r="3" fill="#3D4A8C"/><circle cx="92" cy="81" r="3" fill="#3D4A8C"/><circle cx="173" cy="139" r="3" fill="#3D4A8C"/><circle cx="101" cy="94" r="3" fill="#3D4A8C"/></g>
<text x="175" y="230" text-anchor="middle" font-size="11" fill="#5E6B78">훈련오차 0, 섬처럼 떨어진 영역이 생긴다</text>
<text x="505" y="230" text-anchor="middle" font-size="11" fill="#5E6B78">겹치는 영역의 다수결 — 진짜 경계에 가깝다</text>
<text x="340" y="248" text-anchor="middle" font-size="10.5" fill="#5E6B78">■ 클래스 A · ● 클래스 B · 배경색 = 그 위치에서의 kNN 예측</text>
</svg>
<figcaption>같은 데이터에 k 만 바꾼 결과. k=1 은 모든 훈련점을 정확히 맞히려고 경계가 잡음까지 따라가고, k 를 키우면 경계가 매끈해진다. k 가 너무 크면 결국 다수 클래스 하나로 칠해진다.</figcaption>
</figure>

**커버-하트 정리**: $n\to\infty$ 에서 1-NN 의 오차는 베이즈 오차의 2배 이하다. 아무 가정 없이 얻는 보장치고는 강력하다.

### 차원의 저주

여기서 **차원의 저주(curse of dimensionality)** 란 특징(변수)의 개수가 늘어날수록 공간이 급격히 넓어져, 데이터가 그 안에서 아주 듬성듬성해지는 현상이다. 그래서 "가까운 이웃"이라는 말이 의미를 잃는다.

$d$ 차원 정육면체에서 전체 데이터의 비율 $r$ 만큼을 담으려면 이웃 상자의 한 변 길이가 $r^{1/d}$ 이어야 한다.

| $d$ | 1% 를 담는 변 길이 |
|---|---|
| 2 | 0.10 |
| 10 | 0.63 |
| 100 | 0.955 |

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="140" height="140" fill="#FFF" stroke="#9AAAB8"/><rect x="103" y="103" width="14" height="14" fill="#1F8A4C"/>
<text x="110" y="200" text-anchor="middle" font-size="11" fill="#22303C">2차원: 1% 를 담는 상자 = 변 0.10</text>
<rect x="210" y="40" width="140" height="140" fill="#FFF" stroke="#9AAAB8"/><rect x="214" y="44" width="132" height="132" fill="#D6455D" opacity=".35"/>
<text x="280" y="200" text-anchor="middle" font-size="11" fill="#22303C">100차원: 변 0.955</text>
<text x="195" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">"가장 가까운 1%" 의 크기 (한 축의 단면)</text>
<line x1="380" y1="190" x2="650" y2="190" stroke="#9AAAB8"/><line x1="380" y1="40" x2="380" y2="190" stroke="#9AAAB8"/>
<line x1="380" y1="40" x2="650" y2="40" stroke="#E1E7EC" stroke-dasharray="3 3"/>
<polyline points="380,189 404,183 421,175 444,158 461,143 474,130 485,120 502,106 515,95 530,85 543,78 556,71 569,65 583,60 596,56 609,53 623,51 637,48 650,47" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<polyline points="380,175 404,158 421,143 444,120 461,106 474,95 485,88 502,78 515,71 530,64 543,60 556,56 569,53 583,50 596,48 609,47 623,45 637,44 650,43" fill="none" stroke="#B7791F" stroke-width="2"/>
<g font-size="11" font-weight="700"><text x="504" y="150" fill="#D6455D">1% 이웃</text><text x="396" y="100" fill="#8A4B12">10% 이웃</text></g>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="380" y="206">1</text><text x="515" y="206">10</text><text x="650" y="206">100</text><text x="515" y="224">차원 d (로그 눈금)</text></g>
<g font-size="10.5" fill="#5E6B78" text-anchor="end"><text x="374" y="44">1</text><text x="374" y="194">0</text></g>
<text x="386" y="34" font-size="10.5" fill="#5E6B78">필요한 변 길이 r^(1/d)</text>
</svg>
<figcaption>단위 정육면체 안에 데이터가 고르게 있을 때, 전체의 1%(빨강)·10%(주황)를 담는 이웃 상자의 한 변 길이. 10차원만 돼도 "가까운 1%"를 모으려면 각 축 범위의 63% 를 훑어야 한다.</figcaption>
</figure>

100차원에서 "가장 가까운 1%"는 각 축의 95.5% 를 차지한다 — **더 이상 '지역적'이 아니다.** 게다가 최근접·최원접 거리의 비가 1로 수렴해 "가깝다"는 개념 자체가 무의미해진다. kNN·커널법이 고차원에서 무너지는 근본 이유이며, 표현학습(딥러닝)이 필요한 이유이기도 하다.

실무 주의: **거리 기반이므로 스케일링 필수**, 범주형 변수의 거리 정의 필요, 예측 시 $O(n d)$ 비용(KD-tree/HNSW 같은 근사 최근접 이웃 색인으로 완화).

## 정리

- 베이즈 최적 분류기 $\arg\max_k P(x\mid k)\pi_k$ 가 이론적 상한이고, 모든 분류기는 그 근사다.
- **LDA**: 등공분산 가우시안 → 선형경계, 마할라노비스 최근접 중심. 차원축소 도구로도 쓰이며 PCA 와 목적이 다르다.
- **QDA**: 클래스별 공분산 → 이차경계, 파라미터 폭증. RDA 로 둘 사이를 연속 조절.
- LDA 는 가정이 맞으면 효율적, 로지스틱은 가정이 적어 견고. 이상치·완전분리에서 성질이 갈린다.
- PCA 는 라벨을 보지 않는다 — **분산이 큰 방향이 분류에 쓸모 있다는 보장은 없다.**
- **kNN**: 가정 최소, 1-NN 오차 ≤ 2×베이즈 오차. k 가 편향-분산 손잡이(작으면 들쭉날쭉, 크면 매끈). 그러나 **차원의 저주**로 고차원에서 붕괴한다.
