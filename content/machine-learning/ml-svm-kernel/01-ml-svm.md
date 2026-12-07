---
id: ml-svm
title: "SVM — 마진 최대화와 쌍대문제"
level: advanced
minutes: 37
tags: ["SVM", "마진", "쌍대", "KKT"]
prereq: [ml-logistic]
summary: "왜 '가장 넓은 길'을 찾는 것이 좋은 분류인가"
---

> 선형분리 가능한 데이터를 나누는 초평면은 무한히 많다. 로지스틱 회귀는 그중 우도가 최대인 것을, SVM 은 **양쪽 클래스에서 가장 멀리 떨어진 것**을 고른다. 이 기하적 기준 하나에서 볼록 이차계획, 쌍대성, 커널이 전부 따라나온다.

## 1. 마진

여기서 **마진(margin)** 이란 결정경계와 가장 가까운 데이터 사이의 거리, 즉 "경계 양옆으로 확보한 여유 공간의 폭"이다. 이 여유가 넓을수록 새 데이터가 조금 흔들려도 판정이 바뀌지 않는다.

$y\in\{-1,+1\}$, 경계 초평면은 $w^\top x+b=0$ 이다. 점 $x_i$ 가 경계에서 얼마나 떨어졌는지는 다음과 같다.

$$\gamma_i = \frac{y_i(w^\top x_i+b)}{\|w\|}$$

스케일 자유도를 없애기 위해 가장 가까운 점에서 $|w^\top x+b|=1$ 이 되도록 정규화하면(정준형), 마진 폭은 $\frac{2}{\|w\|}$ 다.

$$\boxed{\min_{w,b}\ \tfrac12\|w\|^2 \quad\text{s.t.}\quad y_i(w^\top x_i+b)\ge 1\ \ \forall i}$$

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mls1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8" fill="#22303C"/></marker></defs>
<polygon points="93,220 303,10 417,10 207,220" fill="#F4F7F9"/>
<line x1="150" y1="220" x2="360" y2="10" stroke="#22303C" stroke-width="2.2"/>
<line x1="93" y1="220" x2="303" y2="10" stroke="#9AAAB8" stroke-width="1.5" stroke-dasharray="6 4"/>
<line x1="207" y1="220" x2="417" y2="10" stroke="#9AAAB8" stroke-width="1.5" stroke-dasharray="6 4"/>
<line x1="232" y1="85" x2="285" y2="138" stroke="#22303C" stroke-width="1.4" marker-start="url(#mls1)" marker-end="url(#mls1)"/>
<text x="294" y="98" font-size="12" font-weight="700" fill="#22303C">2/‖w‖</text>
<g fill="#D6455D"><rect x="105" y="105" width="10" height="10"/><rect x="145" y="55" width="10" height="10"/><rect x="85" y="165" width="10" height="10"/><rect x="195" y="35" width="10" height="10"/><rect x="60" y="90" width="10" height="10"/></g>
<g fill="#1F8A4C"><circle cx="330" cy="170" r="5.5"/><circle cx="380" cy="140" r="5.5"/><circle cx="300" cy="205" r="5.5"/><circle cx="370" cy="95" r="5.5"/><circle cx="400" cy="190" r="5.5"/></g>
<g stroke-width="2.4" fill="none"><rect x="185" y="118" width="10" height="10" fill="#D6455D" stroke="#3D4A8C"/><rect x="245" y="58" width="10" height="10" fill="#D6455D" stroke="#3D4A8C"/><circle cx="240" cy="187" r="5.5" fill="#1F8A4C" stroke="#3D4A8C"/><circle cx="300" cy="127" r="5.5" fill="#1F8A4C" stroke="#3D4A8C"/></g>
<g fill="#1F8A4C" stroke="#8B3DBE" stroke-width="2.4"><circle cx="212" cy="178" r="5.5"/><circle cx="168" cy="168" r="5.5"/></g>
<text x="130" y="232" font-size="10.5" fill="#8B3DBE">마진 안·반대편 침범 (ξ &gt; 0)</text>
<text x="368" y="30" font-size="11" fill="#22303C">wᵀx + b = 0</text>
<text x="420" y="46" font-size="10.5" fill="#5E6B78">점선: wᵀx + b = ±1</text>
<g font-size="11.5">
<text x="446" y="64" font-weight="700" fill="#22303C">KKT 로 보는 세 종류의 점</text>
<rect x="446" y="78" width="10" height="10" fill="#9AAAB8"/><text x="464" y="88" fill="#22303C">α = 0 : 마진 바깥</text><text x="464" y="104" font-size="10.5" fill="#5E6B78">지워도 해가 그대로</text>
<rect x="446" y="118" width="10" height="10" fill="none" stroke="#3D4A8C" stroke-width="2.4"/><text x="464" y="128" fill="#3D4A8C">0 &lt; α &lt; C : 마진 선 위</text><text x="464" y="144" font-size="10.5" fill="#5E6B78">경계 위치를 정한다(b 계산)</text>
<circle cx="451" cy="163" r="5" fill="none" stroke="#8B3DBE" stroke-width="2.4"/><text x="464" y="168" fill="#8B3DBE">α = C : 마진 안 또는 오분류</text><text x="464" y="184" font-size="10.5" fill="#5E6B78">C 만큼만 당길 수 있다</text>
<text x="446" y="214" font-size="10.5" fill="#5E6B78">테두리 있는 점 = 서포트벡터</text>
</g>
</svg>
<figcaption>실선이 결정경계, 점선 두 개가 마진 경계(wᵀx+b=±1)다. 회색 띠의 폭이 2/‖w‖ 이고, SVM 은 이 띠를 최대한 넓힌다. 결정경계는 테두리가 그려진 점(서포트벡터)만으로 결정되고, 나머지 점은 아무리 움직여도 마진 밖에 머무는 한 해에 영향이 없다.</figcaption>
</figure>

**가장 작은 예제로 확인하기.** 점이 두 개, $x_1=(1,1)$ 은 $+1$, $x_2=(-1,-1)$ 은 $-1$ 이다. 대칭이므로 $w=(a,a)$, $b=0$ 이고, 제약 $y_i w^\top x_i\ge1$ 은 $2a\ge1$ 이다. $\|w\|$ 를 최소화하면 $a=0.5$, 즉 $w=(0.5,0.5)$, $\|w\|=0.707$. 마진 폭은 $2/0.707=2.83$ 으로 **두 점 사이 거리 $\sqrt{8}=2.83$ 과 정확히 같다.** 경계는 두 점의 수직이등분선 $x_1+x_2=0$ 이고, 두 점 모두 마진 선 위에 있는 서포트벡터다.

**마진 최대화 = 노름 최소화.** 마진 폭이 $2/\|w\|$ 이므로 폭을 넓히려면 $\|w\|$ 를 줄여야 한다. 여기서 **하드마진(hard margin) SVM** 이란 "단 하나의 오분류도 허용하지 않고" 여유 공간을 최대로 넓히는 방식이다. 결국 "모든 점을 옳게 분류한다는 제약 아래 가장 작은 $w$ 를 찾는" 문제가 되며, 여기서 이미 정규화의 냄새가 난다.

이론적 근거: 마진이 크면 라데마허 복잡도가 작아져 일반화 상계가 좋아진다. 상계는 $\tilde O(R^2/(\gamma^2 n))$ 형태로 **차원 $d$ 가 등장하지 않는다** — 고차원(심지어 무한차원) 특징공간에서도 작동하는 이유다.

## 2. 소프트마진

현실 데이터는 완벽히 분리되지 않고, 되더라도 이상치 하나에 경계가 끌려간다. 그래서 **소프트마진(soft margin)**, 즉 "약간의 위반은 벌점을 물고 허용하는" 방식을 쓴다. 이때 각 점이 얼마나 규칙을 어겼는지를 담는 값이 **여유변수(slack variable) $\xi_i\ge0$** 다.

$$\min_{w,b,\xi}\ \tfrac12\|w\|^2 + C\sum_i \xi_i \quad\text{s.t.}\quad y_i(w^\top x_i+b)\ge 1-\xi_i,\ \xi_i\ge0$$

제약을 소거하면 정확히 **힌지손실 + $L_2$ 정규화**가 된다.

$$\min_w\ \underbrace{\sum_i \max(0,\,1-y_i(w^\top x_i+b))}_{\text{힌지}} + \underbrace{\frac{1}{2C}\|w\|^2}_{L_2}$$

> SVM 은 "특별한 알고리즘"이 아니라 **손실함수가 힌지인 정규화 선형모델**이다. $C$ 는 $1/\lambda$ 역할을 한다 — $C$ 가 크면 오분류를 심하게 벌해 마진이 좁아지고(과적합 쪽), 작으면 마진이 넓어진다(과소적합 쪽).

여기서 **힌지손실(hinge loss)** 이란 "충분히 잘 맞힌 점에는 벌점을 0 으로 주고, 경계에 가깝거나 틀린 점에만 벌점을 주는" 손실이다. 문 경첩(hinge)처럼 한쪽은 평평하고 한쪽만 꺾여 올라간 모양이라 이런 이름이 붙었다.

| 손실 | 성질 |
|---|---|
| 힌지 $\max(0,1-m)$ | $m\ge1$ 에서 정확히 0 → **희소성**(서포트벡터만 남음), 확률 없음 |
| 로지스틱 $\log(1+e^{-m})$ | 항상 양수 → 모든 점이 기여, 확률 제공 |

### C 를 바꾸면 무엇이 바뀌는가

| | C 작음 (예: 0.01) | C 큼 (예: 100) |
|---|---|---|
| 우선순위 | 넓은 마진 | 위반 최소화 |
| 마진 폭 | 넓음 — 많은 점이 마진 안 | 좁음 — 이상치에 맞춰 휨 |
| 서포트벡터 수 | **많음** | 적음 |
| 경향 | 과소적합 | 과적합 |
| 예측 속도(커널) | 느림 (SV 에 비례) | 빠름 |

**서포트벡터 비율은 진단 도구다.** 학습 후 `len(model.support_) / n` 이 0.8 을 넘으면 거의 모든 점이 마진 안에 있다는 뜻이라 C 가 너무 작거나, 커널·특징이 데이터를 분리하지 못하고 있는 것이다. 반대로 거의 모든 점이 α=C 라면 데이터가 심하게 겹쳐 있다는 신호다. 또 LOOCV 오차는 **서포트벡터 비율 이하**라는 고전적 상계가 있다 — 서포트벡터가 아닌 점은 빼고 다시 학습해도 해가 그대로라 틀릴 수 없기 때문이다.

## 3. 쌍대문제 — 커널로 가는 문

여기서 **쌍대문제(dual problem)** 란 원래 문제를 다른 변수로 바꿔 쓴 "뒤집힌 문제"다. 답은 같지만 형태가 달라져서, 원래 문제에서는 안 보이던 성질이 드러난다.

바꾸는 도구가 **라그랑주 승수(Lagrange multiplier) $\alpha_i$** 로, "제약을 어기면 벌점을 물린다"는 아이디어를 수식으로 만든 값이다. 이를 도입하고 $w,b$ 에 대해 최소화하면

$$w=\sum_i\alpha_i y_i x_i,\qquad \sum_i\alpha_i y_i=0$$

를 얻고, 대입하면 **쌍대문제**가 나온다.

$$\max_\alpha\ \sum_i\alpha_i - \tfrac12\sum_{i,j}\alpha_i\alpha_j y_iy_j\,\underbrace{x_i^\top x_j}_{\text{내적!}}\quad\text{s.t.}\ 0\le\alpha_i\le C,\ \sum_i\alpha_iy_i=0$$

두 가지가 결정적이다.

1. **데이터가 오직 내적 $x_i^\top x_j$ 로만 등장한다** → 커널 치환이 가능해진다.
2. 변수 개수가 $d$ 에서 $n$ 으로 바뀐다 → $d\gg n$ 인 문제(텍스트, 유전체)에서 유리하다.

### KKT 조건이 말해주는 것

여기서 **KKT 조건**이란 제약이 있는 최적화 문제에서 답이 되기 위해 반드시 만족해야 하는 조건들의 모음이다. 그중 아래 식은 "제약이 빡빡하게 걸린 점만 승수가 0 이 아니다"라는 뜻을 담고 있다.

$$\alpha_i\left[y_i(w^\top x_i+b)-1+\xi_i\right]=0$$

| $\alpha_i$ | 위치 | 의미 |
|---|---|---|
| $0$ | 마진 바깥 | 예측에 **전혀 기여 안 함** |
| $(0,C)$ | 마진 위 ($\xi_i=0$) | 자유 서포트벡터, $b$ 계산에 사용 |
| $C$ | 마진 안 또는 오분류 | 경계 서포트벡터 |

$$f(x)=\sum_{i\in SV}\alpha_i y_i\,x_i^\top x + b$$

**해가 서포트벡터만으로 표현된다.** 훈련 데이터의 대부분을 버려도 예측이 동일하다 — 표현정리(representer theorem)의 희소 버전이며, 힌지손실의 평평한 구간이 만들어낸 성질이다.

## 4. 최적화 실제

- 쌍대는 볼록 QP지만 커널행렬 $K$ 가 $n\times n$ 이라 **메모리 $O(n^2)$** — $n>10^5$ 면 비현실적
- **SMO(Sequential Minimal Optimization)**: 제약 $\sum\alpha_iy_i=0$ 때문에 한 번에 최소 2개씩 갱신, 해석적으로 해결
- 선형 SVM 이면 원문제를 직접 푸는 것이 훨씬 빠르다(LIBLINEAR, SGD) — $O(n)$ 규모

> **선택 규칙**: $d\gg n$ 또는 $n$ 이 매우 크면 **선형 SVM/로지스틱**, $n$ 이 중간(수천~수만)이고 비선형 경계가 필요하면 **커널 SVM**.

## 5. 회귀 버전 — SVR

**SVR(Support Vector Regression)** 은 SVM 을 회귀에 적용한 것이다. 여기서 **$\epsilon$-무감각 손실**이란 "오차가 $\epsilon$ 이내면 아예 벌점을 주지 않는" 손실이다. 예측선 주위에 폭 $\epsilon$ 짜리 튜브를 둘러치고, 그 안에 들어온 점은 신경 쓰지 않는 셈이다.

$$\max(0,|y-f(x)|-\epsilon)$$

그래서 튜브 안의 점들은 서포트벡터가 되지 않아 희소성이 생기고, 작은 오차에 흔들리지 않아 이상치에도 견고해진다.

## 6. 다중분류와 확률

SVM 은 본질적으로 두 클래스만 나누는 이진 분류기라, 클래스가 여러 개면 여러 모델을 조합해야 한다.

- **OvR(One-vs-Rest)**: "이 클래스인가 아닌가"를 클래스마다 하나씩, 총 $K$개 모델. 점수 스케일이 달라 비교가 불안정할 수 있음
- **OvO(One-vs-One)**: 클래스 쌍마다 하나씩 $K(K-1)/2$개를 만들어 다수결 투표. LIBSVM 의 기본
- 확률이 필요하면 **플랫 스케일링**을 별도 홀드아웃에서 적합 (내부 CV 를 쓰므로 학습 비용이 몇 배로 늘어난다)

## 정리

- 마진 최대화 = $\|w\|$ 최소화. 일반화 상계에 **차원이 등장하지 않는다.**
- 소프트마진은 **힌지손실 + $L_2$ 정규화**와 동일하고, $C\sim 1/\lambda$ 다.
- 쌍대문제에서 데이터는 **내적으로만** 나타난다 → 커널의 문이 열린다.
- KKT 로부터 해가 **서포트벡터만으로** 표현된다(희소성). α=0 / 0&lt;α&lt;C / α=C 세 종류.
- 서포트벡터 비율은 진단 지표이자 LOOCV 오차의 상계다.
- 커널 SVM 은 $O(n^2)$ 메모리 때문에 대규모에서 불리 — 대용량은 선형 모델.
- 확률이 필요하면 별도 보정이 필요하다.
