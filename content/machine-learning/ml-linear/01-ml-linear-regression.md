---
id: ml-linear-regression
title: "선형회귀 — 최소제곱의 세 가지 얼굴"
level: basic
minutes: 36
tags: ["최소제곱", "정규방정식", "기하", "확률"]
prereq: [ml-formulation]
summary: "기하·확률·최적화 세 관점에서 같은 답이 나온다"
---

> 선형회귀는 가장 단순한 모델이지만, 여기서 등장하는 모든 개념(정규방정식, 사영, 조건수, 정규화, 편향-분산)이 이후 모든 모델에서 그대로 반복된다. **선형회귀를 완전히 이해하면 머신러닝의 절반이 끝난다**는 말은 과장이 아니다.

## 1. 모델

$$\hat y = w^\top x + b = \sum_{j=1}^d w_j x_j + b$$

여기서 $w$ 는 **가중치(weight)**, $b$ 는 **절편(bias)** 이다. 가중치는 각 입력이 결과에 얼마나 기여하는지를 나타내고, 절편은 모든 입력이 0 일 때의 기본값이다.

$x$ 에 상수 1을 한 열 붙이면 $b$ 를 $w$ 에 흡수시킬 수 있다. 이후 $\hat y = Xw$ 로 간단히 쓴다. 여기서 $X\in\mathbb{R}^{n\times d}$ 를 **설계행렬(design matrix)** 이라 하며, 데이터 한 줄이 행 하나가 되도록 전체 데이터를 쌓은 표다.

> **"선형"은 $x$ 에 대해서가 아니라 $w$ 에 대해서 선형**이라는 뜻이다. $\phi(x)=[1,x,x^2,x^3]$ 같은 기저함수를 쓰면 곡선도 적합할 수 있고, 여전히 선형모델이다. 다항회귀·스플라인·커널회귀가 모두 이 틀 안에 있다.

## 2. 관점 1 — 최적화: 정규방정식

$$J(w) = \|y - Xw\|_2^2$$

$$\nabla_w J = -2X^\top(y-Xw) = 0 \;\Longrightarrow\; \boxed{X^\top X\,w = X^\top y}$$

**정규방정식**이다. $X^\top X$ 가 가역이면

$$\hat w = (X^\top X)^{-1}X^\top y$$

여기서 $J$ 가 **볼록(convex)** 하다는 것은 그릇처럼 아래로 오목한 모양이어서 바닥이 하나뿐이라는 뜻이다. 그래서 기울기가 0 이 되는 지점을 찾으면 그것이 곧 **전역최소**(전체에서 가장 낮은 점)가 된다.

또 **닫힌형 해(closed-form solution)** 란 반복 계산 없이 공식 하나로 답이 바로 나오는 경우를 말한다. 머신러닝에서는 흔치 않은 축복이다.

### 계산 비용과 현실

| 방법 | 비용 | 비고 |
|---|---|---|
| 정규방정식 + 역행렬 | $O(nd^2+d^3)$ | 조건수가 **제곱**된다 — 쓰지 말 것 |
| QR 분해 | $O(nd^2)$ | 수치적으로 안정, 표준 선택 |
| SVD | $O(nd^2)$ | 가장 안정, 랭크부족도 처리 |
| 경사하강 / SGD | 반복당 $O(nd)$ / $O(d)$ | $n,d$ 가 클 때 유일한 선택 |

여기서 **조건수(condition number) $\kappa$** 란 "입력이 조금 흔들릴 때 답이 얼마나 크게 흔들리는가"를 재는 값이다. 조건수가 크면 계산 과정의 미세한 오차가 결과를 크게 망가뜨린다.

$\kappa(X^\top X)=\kappa(X)^2$ 이므로 `inv(X.T @ X) @ X.T @ y` 처럼 직접 역행렬을 구하면 정확도를 절반 날린다. 실무에서는 `lstsq`(내부적으로 SVD/QR 분해를 사용)를 쓴다.

```python
import numpy as np
rng = np.random.default_rng(0)
x = rng.uniform(0, 1, 200)
X = np.column_stack([np.ones_like(x), x, x + 1e-6 * rng.normal(size=200)])  # 거의 같은 두 열
y = 1 + 2 * x + rng.normal(scale=0.1, size=200)

print(f"{np.linalg.cond(X):.1e}  {np.linalg.cond(X.T @ X):.1e}")   # 약 1e6, 1e12 — 제곱
w_inv = np.linalg.inv(X.T @ X) @ X.T @ y          # 계수가 수천 단위로 튀거나 경고
w_lsq, *_ = np.linalg.lstsq(X, y, rcond=None)     # 안정적
```

> **"유효숫자 16자리 중 몇 자리를 잃는가"로 생각하면 쉽다.** 배정밀도(float64)는 약 16자리를 갖고, 조건수가 $10^k$ 이면 답에서 대략 $k$ 자리를 잃는다. $\kappa(X)=10^6$ 이면 `lstsq` 는 10자리가 남지만, $X^\top X$ 를 거치면 $\kappa=10^{12}$ 라 4자리만 남는다. 이 예처럼 다중공선성이 있는 데이터가 정확히 이 상황이다.

## 3. 관점 2 — 기하: 직교사영

$Xw$ 는 $w$ 를 바꾸며 만들 수 있는 모든 벡터, 즉 **$X$ 의 열공간** $C(X)$ 를 훑는다. 여기서 **열공간(column space)** 이란 $X$ 의 열들을 이리저리 섞어서 만들 수 있는 모든 벡터의 모임이다. 즉 "이 모델이 도달할 수 있는 예측값들의 세계"다. 실제 정답 $y$ 는 보통 이 세계 밖에 있다.

$$\hat y = \arg\min_{v\in C(X)}\|y-v\|$$

가장 가까운 점은 **직교사영**이다. 이는 점에서 평면에 수직으로 그림자를 내리는 것과 같다. 그리고 **잔차(residual)** $r=y-X\hat w$, 즉 정답과 예측의 차이는 열공간에 수직이어야 한다.

$$X^\top r = 0 \;\Longleftrightarrow\; X^\top(y-Xw)=0$$

정규방정식이 그대로 다시 나왔다. **"정규(normal)"는 정규분포가 아니라 '수직'이라는 뜻**이다.

<figure>
<svg width="680" viewBox="0 0 680 206" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mll1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="mll1g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mll1k" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#22303C"/></marker></defs>
<polygon points="40,186 380,186 500,106 160,106" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.2"/>
<text x="404" y="176" font-size="12" font-weight="700" fill="#3D4A8C">열공간 C(X)</text><text x="404" y="194" font-size="10.5" fill="#3D4A8C">모델이 낼 수 있는 모든 예측</text>
<g stroke="#3D4A8C" stroke-width="1.8" marker-end="url(#mll1)"><line x1="150" y1="166" x2="270" y2="168"/><line x1="150" y1="166" x2="214" y2="124"/></g>
<text x="276" y="172" font-size="12" fill="#3D4A8C">x₁</text><text x="214" y="118" font-size="12" fill="#3D4A8C">x₂</text>
<circle cx="150" cy="166" r="3" fill="#22303C"/><text x="132" y="160" font-size="11" fill="#22303C">0</text>
<line x1="150" y1="166" x2="326" y2="34" stroke="#22303C" stroke-width="2" marker-end="url(#mll1k)"/>
<text x="334" y="32" font-size="13" font-weight="700" fill="#22303C">y (정답)</text>
<line x1="150" y1="166" x2="324" y2="140" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#mll1g)"/>
<text x="336" y="152" font-size="13" font-weight="700" fill="#166B3A">ŷ = Xŵ</text>
<line x1="330" y1="138" x2="330" y2="38" stroke="#D6455D" stroke-width="2" stroke-dasharray="6 4"/>
<polyline points="330,126 342,124 342,136" fill="none" stroke="#D6455D" stroke-width="1.3"/>
<text x="342" y="92" font-size="12.5" font-weight="700" fill="#D6455D">r = y − ŷ</text>
<rect x="452" y="18" width="216" height="74" rx="8" fill="#FFF" stroke="#E1E7EC"/>
<text x="560" y="40" text-anchor="middle" font-size="12" fill="#22303C">잔차가 평면에 <tspan font-weight="700" fill="#D6455D">수직</tspan></text>
<text x="560" y="60" text-anchor="middle" font-size="12" fill="#22303C">⇔ 모든 열 xⱼ 와 내적 0</text>
<text x="560" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C" font-family="IBM Plex Mono,monospace">Xᵀ(y − Xŵ) = 0</text>
</svg>
<figcaption>예측 ŷ 는 반드시 평면(열공간) 위에 있어야 하고, y 에서 평면까지 가장 짧은 길은 수직선이다. 그 수직 조건을 식으로 쓴 것이 정규방정식이다.</figcaption>
</figure>

**작은 예제로 확인하기.** 점 $(0,1), (1,3), (2,4)$ 에 직선 $\hat y = b + wx$ 를 맞춘다.

$$X=\begin{bmatrix}1&0\\1&1\\1&2\end{bmatrix},\quad X^\top X=\begin{bmatrix}3&3\\3&5\end{bmatrix},\quad X^\top y=\begin{bmatrix}8\\11\end{bmatrix}$$

$$\begin{bmatrix}b\\w\end{bmatrix}=\frac{1}{6}\begin{bmatrix}5&-3\\-3&3\end{bmatrix}\begin{bmatrix}8\\11\end{bmatrix}=\begin{bmatrix}7/6\\3/2\end{bmatrix}\approx\begin{bmatrix}1.167\\1.5\end{bmatrix}$$

예측은 $(1.167, 2.667, 4.167)$, 잔차는 $r=(-0.167,\ 0.333,\ -0.167)$ 이다. 그리고

- 첫째 열(전부 1)과의 내적: $-0.167+0.333-0.167=0$ → **잔차의 합이 0** (절편이 있으면 항상 성립)
- 둘째 열 $(0,1,2)$ 와의 내적: $0+0.333-0.333=0$ → **잔차가 $x$ 와 무상관**

두 조건이 정확히 $X^\top r=0$ 이다. 잔차 플롯에서 "잔차와 $x$ 사이에 직선 추세가 남아 있으면 안 된다"는 진단 규칙이 바로 이 성질에서 나온다. 직선 추세는 남을 수 없으니, 남아 있는 것은 **곡선 추세나 분산 변화** 같은 모델이 담지 못한 구조다.

$$P = X(X^\top X)^{-1}X^\top,\qquad P^2=P,\ P^\top=P$$

$P$ 는 사영행렬(햇 행렬, hat matrix)이고 $\operatorname{tr}(P)=d$ 는 "쓴 자유도"다. 잔차의 자유도가 $n-d$ 인 이유이고, 조정 $R^2$ 의 분모가 $n-d$ 인 이유다.

## 4. 관점 3 — 확률: 최대우도

$$y_i = w^\top x_i + \varepsilon_i,\qquad \varepsilon_i\stackrel{iid}{\sim}\mathcal{N}(0,\sigma^2)$$

$$\log p(y\mid X,w) = -\frac{1}{2\sigma^2}\|y-Xw\|^2 + \text{const}$$

**최대우도 = 최소제곱.** MSE 를 쓴다는 것은 "오차가 등분산 가우시안이고 서로 독립"이라고 선언한 것이다. 여기서 **등분산(homoscedastic)** 이란 어느 구간에서든 오차가 흩어지는 정도가 일정하다는 뜻이고, **가우시안**은 오차가 종 모양(정규분포)으로 퍼져 있다는 뜻이다. 이 가정이 깨지는 경우가 실무에서 흔하고, 그때 대처법이 정해져 있다.

| 위반 | 증상 | 대처 |
|---|---|---|
| 이분산성 | 잔차 산점도가 나팔 모양 | 가중최소제곱, $\log y$ 변환 |
| 오차 상관 | 시계열 잔차에 패턴 | GLS, 시계열 모형 |
| 두꺼운 꼬리 | 이상치가 계수를 지배 | 후버 손실, RANSAC |
| 비정규·이산 $y$ | 예측이 음수/확률 범위 밖 | GLM (로지스틱·포아송) |

**가우스-마르코프 정리**: 오차가 평균 0·등분산·무상관이면 (정규성 없이도) OLS 는 모든 **선형 불편** 추정량 중 분산이 최소다(BLUE). 단, "불편"이라는 제약을 풀면 더 나은 게 있다 — 그것이 다음 절의 릿지다.

## 5. 특징 스케일과 다중공선성

### 스케일

$X$ 의 열 스케일이 크게 다르면 $X^\top X$ 의 조건수가 나빠지고, 경사하강법의 등고선이 길쭉한 골짜기가 되어 수렴이 느려진다. 닫힌형 해는 스케일에 불변이지만 **반복법과 정규화는 그렇지 않다.** 정규화를 쓸 거면 표준화는 필수다(그렇지 않으면 단위가 큰 특징이 벌점을 독점).

### 다중공선성

두 특징이 거의 같은 정보를 담으면 $X^\top X$ 가 거의 특이해진다.

$$\operatorname{Var}(\hat w_j) = \frac{\sigma^2}{(1-R_j^2)\sum_i(x_{ij}-\bar x_j)^2},\qquad \text{VIF}_j = \frac{1}{1-R_j^2}$$

여기서 **다중공선성(multicollinearity)** 이란 입력 특징들끼리 서로 너무 비슷해서 "누구 덕분에 예측이 맞았는지" 구분할 수 없게 되는 상태다. 키와 신발 크기를 함께 넣는 경우를 생각하면 된다.

**VIF(분산팽창계수)** 는 그 정도를 재는 값이고, $R_j^2$ 는 $x_j$ 를 나머지 특징으로 예측했을 때의 설명력이다. VIF 가 10 이면 계수의 흔들림이 10 배로 부푼다는 뜻이다.

> 중요한 구분: 다중공선성은 **예측 성능은 거의 해치지 않지만 계수 해석을 파괴한다.** 계수의 부호가 뒤집히고 표준오차가 폭발한다. "예측이 목적인가 해석이 목적인가"에 따라 심각도가 완전히 달라지는 대표적 사례다.

## 6. 진단 도구

| 지표 | 식 | 읽는 법 |
|---|---|---|
| $R^2$ | $1-\text{SSE}/\text{SST}$ | 변동의 설명 비율. 변수 추가로 절대 감소하지 않음 |
| 조정 $R^2$ | $1-\frac{\text{SSE}/(n-d)}{\text{SST}/(n-1)}$ | 자유도 벌점 포함 |
| RMSE | $\sqrt{\text{SSE}/n}$ | $y$ 와 같은 단위 — 보고에 유리 |
| 레버리지 | $P_{ii}$ | 큰 값 = 입력공간에서 외딴 점 |
| 쿡 거리 | $\propto r_i^2 P_{ii}/(1-P_{ii})^2$ | 그 점 하나가 적합을 얼마나 흔드나 |

여기서 **$R^2$(결정계수)** 는 "전체 변동 중 모델이 설명한 비율"이고, **레버리지(leverage)** 는 그 데이터가 입력 공간에서 얼마나 외따로 떨어져 있는지, **쿡 거리(Cook's distance)** 는 그 한 점을 빼면 결과가 얼마나 달라지는지를 재는 값이다.

<figure>
<svg width="680" viewBox="0 0 680 172" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g transform="translate(0,4)">
<rect x="4" y="10" width="158" height="100" rx="6" fill="#FFF" stroke="#E1E7EC"/><line x1="10" y1="60" x2="156" y2="60" stroke="#9AAAB8" stroke-dasharray="4 3"/>
<g fill="#3D4A8C" opacity=".75"><circle cx="14" cy="63" r="2.6"/><circle cx="20" cy="53" r="2.6"/><circle cx="26" cy="61" r="2.6"/><circle cx="33" cy="55" r="2.6"/><circle cx="39" cy="44" r="2.6"/><circle cx="45" cy="66" r="2.6"/><circle cx="51" cy="52" r="2.6"/><circle cx="57" cy="69" r="2.6"/><circle cx="64" cy="58" r="2.6"/><circle cx="70" cy="68" r="2.6"/><circle cx="76" cy="59" r="2.6"/><circle cx="82" cy="52" r="2.6"/><circle cx="88" cy="58" r="2.6"/><circle cx="94" cy="57" r="2.6"/><circle cx="101" cy="70" r="2.6"/><circle cx="107" cy="61" r="2.6"/><circle cx="113" cy="45" r="2.6"/><circle cx="119" cy="77" r="2.6"/><circle cx="125" cy="57" r="2.6"/><circle cx="132" cy="62" r="2.6"/><circle cx="138" cy="54" r="2.6"/><circle cx="144" cy="65" r="2.6"/></g>
<text x="83" y="128" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">① 정상</text><text x="83" y="144" text-anchor="middle" font-size="10.5" fill="#5E6B78">0 주위에 고르게 흩어짐</text>
</g>
<g transform="translate(170,4)">
<rect x="4" y="10" width="158" height="100" rx="6" fill="#FFF" stroke="#E1E7EC"/><line x1="10" y1="60" x2="156" y2="60" stroke="#9AAAB8" stroke-dasharray="4 3"/>
<g fill="#D6455D" opacity=".75"><circle cx="14" cy="25" r="2.6"/><circle cx="20" cy="36" r="2.6"/><circle cx="26" cy="36" r="2.6"/><circle cx="33" cy="54" r="2.6"/><circle cx="39" cy="59" r="2.6"/><circle cx="45" cy="65" r="2.6"/><circle cx="51" cy="72" r="2.6"/><circle cx="57" cy="76" r="2.6"/><circle cx="64" cy="82" r="2.6"/><circle cx="70" cy="85" r="2.6"/><circle cx="76" cy="87" r="2.6"/><circle cx="82" cy="79" r="2.6"/><circle cx="88" cy="79" r="2.6"/><circle cx="94" cy="93" r="2.6"/><circle cx="101" cy="79" r="2.6"/><circle cx="107" cy="71" r="2.6"/><circle cx="113" cy="69" r="2.6"/><circle cx="119" cy="64" r="2.6"/><circle cx="125" cy="57" r="2.6"/><circle cx="132" cy="50" r="2.6"/><circle cx="138" cy="34" r="2.6"/><circle cx="144" cy="22" r="2.6"/></g>
<text x="83" y="128" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">② U 자 패턴</text><text x="83" y="144" text-anchor="middle" font-size="10.5" fill="#5E6B78">비선형 → x² · 스플라인 추가</text>
</g>
<g transform="translate(340,4)">
<rect x="4" y="10" width="158" height="100" rx="6" fill="#FFF" stroke="#E1E7EC"/><line x1="10" y1="60" x2="156" y2="60" stroke="#9AAAB8" stroke-dasharray="4 3"/>
<path d="M12,57 L150,22 M12,63 L150,98" stroke="#B7791F" stroke-dasharray="3 3" fill="none"/>
<g fill="#B7791F" opacity=".85"><circle cx="14" cy="60" r="2.6"/><circle cx="20" cy="58" r="2.6"/><circle cx="26" cy="59" r="2.6"/><circle cx="33" cy="56" r="2.6"/><circle cx="39" cy="60" r="2.6"/><circle cx="45" cy="56" r="2.6"/><circle cx="51" cy="63" r="2.6"/><circle cx="57" cy="55" r="2.6"/><circle cx="64" cy="66" r="2.6"/><circle cx="70" cy="68" r="2.6"/><circle cx="76" cy="66" r="2.6"/><circle cx="82" cy="52" r="2.6"/><circle cx="88" cy="43" r="2.6"/><circle cx="94" cy="73" r="2.6"/><circle cx="101" cy="64" r="2.6"/><circle cx="107" cy="48" r="2.6"/><circle cx="113" cy="47" r="2.6"/><circle cx="119" cy="34" r="2.6"/><circle cx="125" cy="68" r="2.6"/><circle cx="132" cy="44" r="2.6"/><circle cx="138" cy="88" r="2.6"/><circle cx="144" cy="94" r="2.6"/></g>
<text x="83" y="128" text-anchor="middle" font-size="12" font-weight="700" fill="#8A4B12">③ 나팔 모양</text><text x="83" y="144" text-anchor="middle" font-size="10.5" fill="#5E6B78">이분산 → log y · 가중 LS</text>
</g>
<g transform="translate(510,4)">
<rect x="4" y="10" width="158" height="100" rx="6" fill="#FFF" stroke="#E1E7EC"/>
<line x1="14" y1="86" x2="148" y2="24" stroke="#1F8A4C" stroke-width="1.5" stroke-dasharray="5 3"/>
<line x1="14" y1="76" x2="148" y2="58" stroke="#D6455D" stroke-width="1.8"/>
<g fill="#3D4A8C" opacity=".75"><circle cx="16" cy="84" r="2.6"/><circle cx="24" cy="82" r="2.6"/><circle cx="32" cy="76" r="2.6"/><circle cx="40" cy="76" r="2.6"/><circle cx="48" cy="70" r="2.6"/><circle cx="56" cy="69" r="2.6"/><circle cx="64" cy="64" r="2.6"/><circle cx="72" cy="61" r="2.6"/><circle cx="80" cy="58" r="2.6"/><circle cx="88" cy="56" r="2.6"/></g>
<circle cx="148" cy="92" r="4.5" fill="#D6455D"/>
<text x="83" y="128" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">④ 고레버리지 점</text><text x="83" y="144" text-anchor="middle" font-size="10.5" fill="#5E6B78">점 하나가 직선을 끌어내림</text>
</g>
<text x="340" y="168" text-anchor="middle" font-size="10.5" fill="#5E6B78">①~③ 은 가로축 ŷ(또는 x), 세로축 잔차. ④ 는 원 데이터 — 점선: 그 점을 뺀 적합, 실선: 포함한 적합</text>
</svg>
<figcaption>잔차 플롯이 ① 처럼 아무 모양도 없어야 "선형 + 등분산" 가정이 맞다. ②·③ 은 R² 가 높아도 나올 수 있고, ④ 는 그 점의 쿡 거리를 보면 바로 잡힌다.</figcaption>
</figure>

**잔차 플롯을 그리지 않고 $R^2$ 만 보고하는 것**이 회귀 분석의 가장 흔한 실수다. 앤스컴 4중주(Anscombe's quartet)는 $R^2$ 가 같아도 데이터 구조가 완전히 다를 수 있음을 보여준다.

## 정리

- 선형회귀는 **$w$ 에 대해** 선형. 기저함수를 쓰면 비선형 관계도 담는다.
- 정규방정식 $X^\top Xw=X^\top y$ 는 최적화·기하(직교사영)·확률(가우시안 MLE) 세 경로에서 동일하게 유도된다.
- 역행렬을 직접 구하지 말 것 — 조건수가 제곱된다(유효숫자를 두 배로 잃는다). QR/SVD 를 쓴다.
- 잔차는 모든 열과 직교한다. 그래서 잔차 플롯에 남은 **곡선·나팔·외딴 점**이 모델이 놓친 구조다.
- 가우스-마르코프: OLS 는 BLUE. 정규성은 신뢰구간에만 필요하다.
- 다중공선성은 **예측이 아니라 해석**을 망가뜨린다(VIF 로 진단).
- $R^2$ 만 보지 말고 잔차 플롯·레버리지·쿡 거리를 함께 본다.
