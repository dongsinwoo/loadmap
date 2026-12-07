---
id: ml-regularization
title: "릿지·라쏘와 편향-분산 거래"
level: core
minutes: 38
tags: ["릿지", "라쏘", "엘라스틱넷", "축소추정"]
prereq: [ml-linear-regression, ml-generalization]
summary: "일부러 편향을 넣어서 총오차를 줄이는 기술"
---

> 여기서 **OLS(Ordinary Least Squares, 최소제곱법)** 란 오차 제곱합을 최소로 만드는 가장 기본적인 회귀 방법이고, **불편추정량(unbiased estimator)** 이란 여러 번 반복하면 평균적으로 정답을 맞히는 추정 방법이다.
>
> OLS 는 불편추정량 중 최고다(가우스-마르코프 정리). 그런데 우리가 최소화하고 싶은 건 편향이 아니라 **편향² + 분산**이다. 약간의 편향을 감수하고 분산을 크게 줄일 수 있다면 이득이다. 이것이 **축소추정(shrinkage)** 의 아이디어로, 계수를 일부러 0 쪽으로 끌어당겨 모델을 얌전하게 만드는 것이다. 릿지·라쏘·드롭아웃·조기종료가 모두 같은 원리 위에 있다.

## 1. 릿지 회귀 ($L_2$)

$$\hat w_{\text{ridge}} = \arg\min_w \|y-Xw\|^2 + \lambda\|w\|_2^2 \;\Longrightarrow\; \hat w = (X^\top X+\lambda I)^{-1}X^\top y$$

여기서 **릿지 회귀(ridge regression)** 란 원래 손실에 "가중치의 제곱합"이라는 벌점을 더한 것이다. 가중치가 커지면 벌점도 커지므로 모델이 스스로 계수를 작게 유지하게 된다. $\lambda$ 는 그 벌점을 얼마나 세게 줄지 정하는 손잡이다.

$\lambda I$ 를 더하는 순간 **어떤 $X$ 에서도 역행렬이 존재**하게 된다. 그래서 특징 수가 데이터 수보다 많은($n<d$) 고차원 데이터에서도 답이 하나로 정해진다. 이름 "ridge"는 행렬 대각선에 능선을 세운다는 뜻이다.

### SVD 로 본 릿지의 정체

여기서 **SVD(특이값 분해)** 란 어떤 행렬이든 "회전 → 축별로 늘이기 → 회전" 세 단계로 쪼개는 방법이다. 이때 늘이는 정도를 나타내는 값이 **특이값 $\sigma_j$** 인데, 이 값이 크다는 것은 그 방향으로 데이터가 넓게 퍼져 있어 정보가 많다는 뜻이고, 작다는 것은 그 방향 정보가 빈약해 잡음에 취약하다는 뜻이다.

$X=U\Sigma V^\top$ 를 대입하면

$$\hat y_{\text{ridge}} = \sum_{j=1}^d u_j\,\frac{\sigma_j^2}{\sigma_j^2+\lambda}\,u_j^\top y$$

OLS 는 모든 방향의 계수가 $1$ 인데, 릿지는 방향마다 $\frac{\sigma_j^2}{\sigma_j^2+\lambda}\in(0,1)$ 만큼 **줄인다.**

- $\sigma_j$ 큼(데이터 분산이 큰 주성분 방향): 계수 $\approx 1$, 거의 안 줄임
- $\sigma_j$ 작음(정보가 희박한 방향): 강하게 0 쪽으로 축소

> **릿지는 "잡음에 취약한 방향을 골라서 죽인다."** 조건수가 나쁜 방향, 즉 다중공선성이 지배하는 방향이 정확히 그 대상이다. 릿지가 공선성 처방인 이유가 여기 있다.

유효 자유도: $\operatorname{df}(\lambda)=\sum_j \frac{\sigma_j^2}{\sigma_j^2+\lambda}$ 로, $\lambda:0\to\infty$ 에 따라 $d\to 0$ 으로 연속 감소한다. **변수 개수가 아니라 실수값 자유도**라는 개념이 여기서 처음 나온다.

## 2. 라쏘 회귀 ($L_1$)

$$\hat w_{\text{lasso}} = \arg\min_w \tfrac{1}{2}\|y-Xw\|^2 + \lambda\|w\|_1$$

닫힌형 해가 없다(절댓값이 미분 불가). 하지만 직교설계($X^\top X=I$)에서는 성분별로 분리되어

$$\hat w_j = \operatorname{sign}(\hat w_j^{\text{OLS}})\left(|\hat w_j^{\text{OLS}}|-\lambda\right)_+ \quad\text{(연성 임계화)}$$

$$\text{릿지: } \hat w_j = \frac{\hat w_j^{\text{OLS}}}{1+\lambda} \quad\text{(비례 축소, 절대 0이 안 됨)}$$

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="120" y1="110" x2="560" y2="110" stroke="#9AAAB8"/><line x1="340" y1="14" x2="340" y2="206" stroke="#9AAAB8"/>
<text x="556" y="126" text-anchor="end" font-size="11" fill="#5E6B78">OLS 계수 ŵᴼᴸˢ</text><text x="348" y="24" font-size="11" fill="#5E6B78">정규화된 계수 ŵ</text>
<line x1="240" y1="199" x2="440" y2="21" stroke="#9AAAB8" stroke-dasharray="4 4"/>
<line x1="120" y1="179" x2="560" y2="41" stroke="#3D4A8C" stroke-width="2.4"/>
<path d="M180,199 L280,110 L400,110 L500,21" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<path d="M280,110 L400,110" stroke="#D6455D" stroke-width="5" opacity=".35"/>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="280" y="126">−λ</text><text x="400" y="126">+λ</text></g>
<g font-size="12" font-weight="700"><text x="418" y="46" text-anchor="end" fill="#9AAAB8">OLS (그대로)</text><text x="566" y="44" fill="#3D4A8C">릿지</text><text x="508" y="24" fill="#D6455D">라쏘 (기울기 1)</text></g>
<text x="420" y="152" font-size="11" fill="#D6455D">|ŵᴼᴸˢ| ≤ λ 인 계수는 정확히 0</text>
<text x="250" y="216" font-size="11" fill="#3D4A8C">릿지: 모두 1/(1+λ) 배 — 작아질 뿐 0 은 안 됨</text>
<text x="150" y="60" font-size="11" fill="#D6455D">라쏘: 큰 계수도 λ 만큼 깎임 (편향)</text>
</svg>
<figcaption>직교설계에서 OLS 계수를 정규화 계수로 바꾸는 함수. 릿지는 원점을 지나는 완만한 직선이라 계수를 비례해서 줄이고, 라쏘는 [−λ, λ] 구간을 통째로 0 으로 눌러 버린 뒤 나머지를 λ 만큼 평행이동한다.</figcaption>
</figure>

**라쏘의 숨은 비용 — 큰 계수까지 깎는다.** 그래프에서 라쏘 선이 점선(OLS) 아래에 평행하게 놓여 있다. 진짜로 중요한 큰 계수도 $\lambda$ 만큼 작게 추정된다는 뜻이다. 그래서 실무에서는 **라쏘로 변수만 고르고, 고른 변수로 OLS(또는 약한 릿지)를 다시 적합**하는 2단계(relaxed lasso)를 자주 쓴다. 변수 선택과 계수 추정을 분리하는 것이다.

여기서 **라쏘(lasso)** 란 벌점으로 제곱합 대신 **절댓값의 합**을 쓰는 방법이다. 이 작은 차이가 결과를 크게 바꾼다.

**연성 임계화(soft thresholding)** 란 작은 값은 아예 0 으로 잘라 버리고 큰 값은 일정 크기만큼 깎는 방식이다. 그래서 **라쏘는 쓸모없는 특징의 계수를 정확히 0 으로 만들어 자동으로 변수를 골라낸다.** 이를 **희소해(sparse solution)**, 즉 대부분이 0 인 답이라고 부른다.

### 왜 0이 되는가 — 두 가지 설명

**기하**: 제약형 $\min\|y-Xw\|^2$ s.t. $\|w\|_1\le t$ 에서 제약영역은 마름모(고차원에서는 뾰족한 다면체)다. 타원 등고선이 커지며 처음 닿는 곳은 **꼭짓점일 확률이 높고, 꼭짓점은 축 위, 즉 어떤 좌표가 0인 점**이다. $L_2$ 의 공은 꼭짓점이 없어 이런 일이 없다.

<figure>
<svg width="680" viewBox="0 0 680 282" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">라쏘 L1 — 마름모</text>
<text x="500" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3D4A8C">릿지 L2 — 원</text>
<g transform="translate(0,46)">
<line x1="340" y1="-30" x2="340" y2="228" stroke="#E1E7EC"/>
<g stroke="#9AAAB8"><line x1="30" y1="130" x2="320" y2="130"/><line x1="110" y1="36" x2="110" y2="220"/><line x1="360" y1="130" x2="650" y2="130"/><line x1="440" y1="36" x2="440" y2="220"/></g>
<g font-size="11" fill="#5E6B78"><text x="312" y="146">w₁</text><text x="116" y="44">w₂</text><text x="642" y="146">w₁</text><text x="446" y="44">w₂</text></g>
<polygon points="160,130 110,80 60,130 110,180" fill="#FDF1F3" stroke="#D6455D" stroke-width="2"/>
<circle cx="440" cy="130" r="50" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="2"/>
<g fill="none" stroke="#8B3DBE" stroke-width="1.3"><ellipse cx="200" cy="40" rx="40" ry="20"/><ellipse cx="200" cy="40" rx="80" ry="40"/><ellipse cx="200" cy="40" rx="120.7" ry="60" stroke-width="2"/></g>
<g fill="none" stroke="#8B3DBE" stroke-width="1.3"><ellipse cx="530" cy="40" rx="37.7" ry="18.7"/><ellipse cx="530" cy="40" rx="75.4" ry="37.5"/><ellipse cx="530" cy="40" rx="113.1" ry="56.2" stroke-width="2"/></g>
<circle cx="200" cy="40" r="4" fill="#8B3DBE"/><text x="210" y="36" font-size="11" fill="#8B3DBE">OLS 해</text>
<circle cx="530" cy="40" r="4" fill="#8B3DBE"/><text x="540" y="36" font-size="11" fill="#8B3DBE">OLS 해</text>
<circle cx="110" cy="80" r="6" fill="#D6455D"/><text x="58" y="96" font-size="11.5" font-weight="700" fill="#D6455D">꼭짓점!</text>
<circle cx="458.7" cy="83.6" r="6" fill="#3D4A8C"/>
<text x="170" y="206" text-anchor="middle" font-size="11.5" fill="#D6455D">처음 닿는 곳이 꼭짓점 → w₁ = 0 정확히</text>
<text x="500" y="206" text-anchor="middle" font-size="11.5" fill="#3D4A8C">매끄러운 원 → 두 좌표 모두 0 이 아님</text>
<text x="340" y="228" text-anchor="middle" font-size="10.5" fill="#5E6B78">보라 타원 = 오차 제곱합의 등고선(바깥일수록 큼) · 색 영역 = 벌점 예산 ‖w‖ ≤ t</text>
</g>
</svg>
<figcaption>OLS 해에서 시작해 등고선을 넓혀 가다가 처음으로 제약 영역에 닿는 점이 정규화된 해다. 마름모는 축 위에 뾰족한 꼭짓점이 있어서 접점이 꼭짓점(어떤 좌표가 0)이 되기 쉽다. 차원이 높아질수록 꼭짓점·모서리가 기하급수적으로 많아져 이 효과가 더 강해진다.</figcaption>
</figure>

**최적해 조건**: $|w_j|$ 는 0에서 미분 불가라 열미분(subgradient) $[-1,1]$ 을 갖는다. 최적성 조건

$$|x_j^\top(y-X\hat w)| \le \lambda \;\Longrightarrow\; \hat w_j = 0$$

즉 **잔차와의 상관이 $\lambda$ 를 못 넘으면 그 변수는 버려진다.** $\lambda\ge\|X^\top y\|_\infty$ 면 모든 계수가 0이다.

## 3. 셋을 나란히

| | 릿지 $L_2$ | 라쏘 $L_1$ | 엘라스틱넷 |
|---|---|---|---|
| 벌점 | $\lambda\|w\|^2$ | $\lambda\|w\|_1$ | $\lambda(\alpha\|w\|_1+\frac{1-\alpha}{2}\|w\|^2)$ |
| 해 | 닫힌형 | 반복(좌표하강, LARS) | 반복 |
| 희소성 | 없음 | 있음 | 있음 |
| 상관된 변수군 | 골고루 나눠 가짐 | **하나만 임의로 선택** | 그룹으로 함께 선택 |
| $d>n$ | 가능 | 최대 $n$ 개만 선택 | 제한 없음 |
| 사전분포 | 가우시안 | 라플라스 | 혼합 |

여기서 **엘라스틱넷(elastic net)** 이란 릿지의 제곱 벌점과 라쏘의 절댓값 벌점을 섞어 쓰는 방법이다. 두 방식의 장점을 함께 취하려는 것이다.

유전체 데이터처럼 서로 비슷한 변수 다발이 있을 때 라쏘는 그중 대표 하나만 뽑고 나머지를 버려 **불안정**하다. 데이터를 조금만 다시 뽑아도 선택되는 변수가 바뀐다. 엘라스틱넷은 비슷한 변수들을 함께 살리거나 함께 버리는 **그룹화 효과**를 갖는데, 이것이 존재 이유다.

## 4. $\lambda$ 는 어떻게 고르는가

정답은 하나다: **교차검증(cross-validation).** 이는 데이터를 여러 조각으로 나눠 한 조각씩 돌아가며 시험용으로 쓰고 나머지로 학습해, 여러 번의 결과를 평균 내는 방법이다. 이론적으로 가장 좋은 $\lambda$ 는 우리가 모르는 값들에 의존하므로 계산할 수 없고, 이렇게 직접 재 보는 수밖에 없다.

```
경로 알고리즘(coordinate descent)으로 λ를 큰 값에서 작은 값으로
따라 내려가며 warm start → K-fold CV 오차 곡선 → 최소점 선택
```

실무 관습: **1-표준오차 규칙(1-SE rule)** — CV 오차 최소점이 아니라, "최소점의 오차 + 1표준오차" 이내에서 가장 강한 정규화($\lambda$ 가장 큰 것)를 고른다. CV 추정 자체에 잡음이 있으므로 더 단순한 모델 쪽으로 기우는 것이 재현성이 좋다.

<figure>
<svg width="680" viewBox="0 0 680 232" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="180" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">라쏘 경로 — λ 를 키우면 계수가 하나씩 0 으로</text>
<text x="520" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">CV 오차 곡선과 1-SE 규칙</text>
<g stroke="#9AAAB8"><line x1="40" y1="110" x2="320" y2="110"/><line x1="40" y1="26" x2="40" y2="190"/><line x1="380" y1="190" x2="660" y2="190"/><line x1="380" y1="26" x2="380" y2="190"/></g>
<g fill="none" stroke-width="2">
<path d="M40,30 46,30 51,31 57,31 62,31 68,31 74,31 79,31 85,31 90,31 96,31 102,31 107,32 113,32 118,32 124,32 130,33 135,33 141,33 146,34 152,34 158,34 163,35 169,36 174,36 180,37 186,38 191,39 197,40 202,41 208,43 214,44 219,46 225,48 230,50 236,52 242,55 247,58 253,62 258,66 264,70 270,75 275,80 281,87 286,93 292,101 298,110 320,110" stroke="#1F8A4C"/>
<path d="M40,166 46,166 51,165 57,165 62,165 68,165 74,165 79,165 85,165 90,165 96,165 102,165 107,164 113,164 118,164 124,164 130,163 135,163 141,163 146,162 152,162 158,162 163,161 169,160 174,160 180,159 186,158 191,157 197,156 202,155 208,153 214,152 219,150 225,148 230,146 236,144 242,141 247,138 253,134 258,130 264,126 270,121 275,116 281,110 320,110" stroke="#D6455D"/>
<path d="M40,70 46,70 51,71 57,71 62,71 68,71 74,71 79,71 85,71 90,71 96,71 102,71 107,72 113,72 118,72 124,72 130,73 135,73 141,73 146,74 152,74 158,74 163,75 169,76 174,76 180,77 186,78 191,79 197,80 202,81 208,83 214,84 219,86 225,88 230,90 236,92 242,95 247,98 253,102 258,106 264,110 320,110" stroke="#3D4A8C"/>
<path d="M40,90 46,90 51,91 57,91 62,91 68,91 74,91 79,91 85,91 90,91 96,91 102,91 107,92 113,92 118,92 124,92 130,93 135,93 141,93 146,94 152,94 158,94 163,95 169,96 174,96 180,97 186,98 191,99 197,100 202,101 208,103 214,104 219,106 225,108 230,110 320,110" stroke="#B7791F"/>
<path d="M40,122 46,122 51,121 57,121 62,121 68,121 74,121 79,121 85,121 90,121 96,121 102,121 107,120 113,120 118,120 124,120 130,119 135,119 141,119 146,118 152,118 158,118 163,117 169,116 174,116 180,115 186,114 191,113 197,112 202,111 208,110 320,110" stroke="#8B3DBE"/>
</g>
<g fill="#22303C"><circle cx="208" cy="110" r="3"/><circle cx="230" cy="110" r="3"/><circle cx="264" cy="110" r="3"/><circle cx="281" cy="110" r="3"/><circle cx="298" cy="110" r="3"/></g>
<text x="180" y="206" text-anchor="middle" font-size="11" fill="#5E6B78">log λ → (오른쪽일수록 강한 벌점)</text>
<text x="44" y="186" font-size="10.5" fill="#5E6B78">약한 특징부터 먼저 0 이 된다 (●)</text>
<g stroke="#9AAAB8" stroke-width="1.2"><line x1="380" y1="106" x2="380" y2="64"/><line x1="436" y1="160" x2="436" y2="118"/><line x1="492" y1="185" x2="492" y2="143"/><line x1="548" y1="182" x2="548" y2="140"/><line x1="604" y1="151" x2="604" y2="109"/><line x1="660" y1="92" x2="660" y2="50"/></g>
<path d="M380,85 391,98 402,110 414,121 425,130 436,139 447,146 458,152 470,157 481,161 492,164 503,165 514,166 526,165 537,164 548,161 559,157 570,152 582,146 593,139 604,130 615,121 626,110 638,98 649,85 660,71" fill="none" stroke="#22303C" stroke-width="2.2"/>
<line x1="380" y1="145" x2="660" y2="145" stroke="#B7791F" stroke-dasharray="5 3"/>
<text x="384" y="140" font-size="10.5" fill="#8A4B12">최소 + 1 SE</text>
<circle cx="514" cy="166" r="5" fill="#3D4A8C"/><text x="514" y="182" text-anchor="middle" font-size="10.5" fill="#3D4A8C">CV 최소</text>
<circle cx="583" cy="145" r="6" fill="#1F8A4C"/><line x1="583" y1="145" x2="583" y2="190" stroke="#1F8A4C" stroke-dasharray="3 3"/>
<text x="590" y="174" font-size="11" font-weight="700" fill="#166B3A">1-SE 선택</text>
<text x="520" y="206" text-anchor="middle" font-size="11" fill="#5E6B78">log λ →</text>
<text x="520" y="226" text-anchor="middle" font-size="10.5" fill="#5E6B78">세로 막대 = 폴드 간 CV 오차의 ±1 표준오차</text>
</svg>
<figcaption>왼쪽: λ 를 키우면 계수가 하나씩 0 으로 떨어지며 모델이 단순해진다. 오른쪽: CV 오차 최소점(파랑)과 1 표준오차 이내에서 가장 큰 λ(초록). 두 점의 오차 차이는 측정 잡음 수준인데, 초록 쪽이 변수 수가 적고 다른 데이터에서도 비슷하게 재현된다.</figcaption>
</figure>

```python
from sklearn.linear_model import LassoCV
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

pipe = make_pipeline(StandardScaler(), LassoCV(cv=5, n_alphas=100, random_state=0)).fit(X, y)
cv = pipe[-1]
mean, se = cv.mse_path_.mean(axis=1), cv.mse_path_.std(axis=1) / np.sqrt(cv.mse_path_.shape[1])
i_min = mean.argmin()
alpha_1se = cv.alphas_[mean <= mean[i_min] + se[i_min]].max()   # 기준 이내에서 가장 강한 벌점
```

> scikit-learn 의 `LassoCV` 는 최소점만 골라 준다. 1-SE 규칙은 위처럼 `mse_path_` 에서 직접 계산해야 한다. R 의 `glmnet` 은 `lambda.1se` 를 기본으로 함께 제공한다.

주의사항:
- **표준화 필수.** 벌점은 스케일 의존적이다. 단위가 km 냐 m 냐로 선택이 바뀐다.
- **절편은 벌점에서 제외.** 절편을 줄이면 예측이 0 쪽으로 끌려간다.
- 표준화 통계량은 **훈련 fold 안에서만** 계산 (누수 방지, 4장 참고).

## 5. 편향-분산으로 다시 읽기

$$\text{MSE}(\lambda) = \text{Bias}^2(\lambda) + \text{Var}(\lambda) + \sigma^2$$

$\lambda\uparrow$ → 편향 단조 증가, 분산 단조 감소. 두 곡선의 합이 U자를 그리고 그 바닥이 최적이다. 놀라운 사실:

> **$\lambda=0$(OLS)이 최적인 경우는 거의 없다.** 항상 어느 정도의 $\lambda>0$ 가 시험 MSE 를 줄인다(스타인의 역설과 같은 맥락 — 3차원 이상에서 표본평균은 비허용 추정량이다).

## 6. 다른 축소 기법들과의 등가성

| 기법 | 릿지와의 관계 |
|---|---|
| **조기종료** | 경사하강을 $t$ 스텝에서 멈추면 $\lambda\approx 1/(\eta t)$ 릿지와 근사 등가 |
| **입력에 가우시안 잡음 추가** | 선형모델에서 정확히 $L_2$ 벌점과 동일 |
| **데이터 증강** | 불변성 방향으로의 벌점 |
| **가중치 감쇠(weight decay)** | SGD 에서 $L_2$ 와 등가(Adam 에서는 아님 → AdamW 가 필요한 이유) |
| **PCA 후 회귀(PCR)** | 릿지는 작은 $\sigma_j$ 를 연속적으로 줄이고, PCR 은 딱 잘라 버린다 |

여기서 몇 가지 용어를 풀어 두자.

- **조기종료(early stopping)**: 학습을 끝까지 하지 않고 검증 성능이 나빠지기 시작하면 멈추는 것.
- **데이터 증강(data augmentation)**: 원본 데이터를 조금씩 변형해(이미지 뒤집기 등) 데이터를 늘리는 것.
- **가중치 감쇠(weight decay)**: 매 갱신마다 가중치를 조금씩 0 쪽으로 줄여 주는 방식.
- **PCA(주성분분석)**: 데이터가 가장 넓게 퍼진 방향들을 찾아 그 방향으로만 데이터를 표현하는 차원 축소 기법.

딥러닝에서 쓰는 정규화 기법들이 전부 이 표의 연장선이다. **정규화는 "가중치를 작게"가 아니라 "잡음에 취약한 방향의 자유도를 회수한다"** 로 이해하는 것이 정확하다.

## 정리

- 릿지 $(X^\top X+\lambda I)^{-1}X^\top y$ — 항상 가역, SVD 로 보면 **작은 $\sigma_j$ 방향을 강하게 축소**한다.
- 라쏘는 연성 임계화로 계수를 **정확히 0** 으로 만든다(변수 선택). 기하적으로는 마름모의 꼭짓점 때문.
- 라쏘는 큰 계수도 λ 만큼 깎는다 → **변수 선택 후 재적합**(relaxed lasso)이 흔한 보완책.
- 상관 변수군에서 라쏘는 불안정 → 엘라스틱넷의 그룹화 효과가 필요.
- $\lambda$ 는 교차검증으로, 실무에서는 **1-SE 규칙**. 표준화 필수, 절편 제외.
- 조기종료·가중치 감쇠·입력 잡음이 모두 릿지의 변형이다.
