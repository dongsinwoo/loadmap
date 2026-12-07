---
id: pr-estimation
title: "추정 — MLE · MAP · 신뢰구간"
level: advanced
minutes: 38
tags: ["MLE", "MAP", "신뢰구간", "편향-분산"]
prereq: [pr-limit-theorems]
summary: "데이터에서 모수를 추정하는 두 철학과 그 관계"
---

> 머신러닝의 학습은 대부분 **최대가능도 추정(MLE)** 이거나 그 변형이다. 손실함수가 왜 그 형태인지, 정규화가 왜 사전분포인지가 이 레슨에서 연결된다.

## 좋은 추정량의 조건

$$\hat\theta = \hat\theta(X_1,\dots,X_n)$$

| 성질 | 정의 | 의미 |
|---|---|---|
| **불편성(unbiasedness)** | $E[\hat\theta]=\theta$ | 체계적으로 한쪽으로 치우치지 않음 |
| **일치성(consistency)** | $\hat\theta\xrightarrow{p}\theta$ | 표본이 커지면 참값으로 |
| **효율성(efficiency)** | 분산이 최소 | 표본이 바뀔 때 덜 흔들림 |

여기서 **추정량(estimator)** 이란 데이터를 넣으면 모수의 추측값을 뱉는 함수다. 데이터가 무작위이므로 추정량도 확률변수이며, 그래서 "평균이 맞는가(불편)", "얼마나 흔들리는가(효율)"를 따질 수 있다. **편향(bias)** 은 $E[\hat\theta]-\theta$, 즉 평균적으로 얼마나 빗나가는지다.

$$\text{MSE}(\hat\theta)=\underbrace{[\text{Bias}]^2}_{\text{편향}}+\underbrace{\text{Var}(\hat\theta)}_{\text{분산}}$$

> **편향-분산 분해**는 머신러닝 전체를 관통한다. 불편이 항상 좋은 것이 아니다 — 약간의 편향으로 분산을 크게 줄이면 MSE 가 개선된다. **릿지 회귀와 정규화가 정확히 이 거래**다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">Bias²</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#D6455D">한쪽으로 치우침</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">Var</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">표본마다 흔들림</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">MSE = 합</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">진짜 목표</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">약간의 편향으로 분산을 줄이면 MSE 가 좋아진다 — 정규화</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">릿지가 정확히 이 거래. 불편이 항상 최선은 아니다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">표본분산을 n-1 로 나누는 이유: n 으로 나누면 과소추정</text>
</svg>
<figcaption>MSE 는 편향의 제곱 더하기 분산이다. 불편성만 쫓으면 분산이 커져 MSE 가 나빠질 수 있다. 릿지·정규화는 약간의 편향을 사서 분산을 크게 줄이는 거래다. 표본분산의 n-1 은 평균을 데이터에서 추정해 자유도가 하나 줄어든 보정이다.</figcaption>
</figure>



### 표본분산에 $n-1$ 로 나누는 이유

$$s^2=\frac{1}{n-1}\sum(X_i-\bar X)^2$$

$\bar X$ 를 데이터에서 추정했기 때문에 자유도가 하나 줄어든다. $n$ 으로 나누면 $E[\hat\sigma^2]=\frac{n-1}{n}\sigma^2$ 로 **과소추정**된다.

기하적으로는 잔차 벡터가 $\mathbf{1}$ 과 직교하는 $(n-1)$차원 부분공간에 있기 때문이다 — 선형대수의 정사영 관점이 여기서도 쓰인다.

## 최대가능도 추정 (MLE)

$$L(\theta)=\prod_{i=1}^n f(x_i;\theta), \qquad \hat\theta_{MLE}=\arg\max_\theta \ell(\theta)=\arg\max\sum\log f(x_i;\theta)$$

**"관측된 데이터를 가장 그럴듯하게 만드는 모수."

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">MLE</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">데이터를 가장 그럴듯하게</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">MAP</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">MLE + 사전</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">정규화</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">L2↔정규 L1↔라플라스</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">잡음 가정이 손실을 정한다: 정규→MSE, 라플라스→MAE, 베르누이→CE</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">로그가능도: 곱이 합, 언더플로우 방지. 곡률 = 피셔 정보량</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">딥러닝 학습의 대부분이 MLE 이거나 그 변형이다</text>
</svg>
<figcaption>MLE 는 관측을 가장 그럴듯하게 만드는 모수다. 잡음을 정규로 두면 MSE, 라플라스로 두면 MAE, 베르누이면 교차엔트로피가 된다. MAP 는 사전을 곱한 MLE 고, L2 정규화는 정규 사전, L1 은 라플라스 사전과 같다. 학습 손실의 형태가 여기서 결정된다.</figcaption>
</figure>

**

여기서 $L(\theta)$ 를 **가능도(likelihood)**, 그 로그인 $\ell(\theta)$ 를 **로그가능도**라 한다. 데이터를 고정해 두고 모수 $\theta$ 를 이리저리 바꿔 가며 "어느 $\theta$ 라야 이 데이터가 가장 잘 나올까"를 묻는 것이다. 로그를 취하는 이유는 ① 곱이 합이 되어 미분이 쉽고 ② **언더플로우를 방지**하기 때문이다. 여기서 언더플로란 값이 너무 작아 0 으로 뭉개지는 현상인데, 데이터가 1만 개면 확률의 곱이 $10^{-10000}$ 수준이라 부동소수점 표현 범위를 한참 벗어난다.

### 예 — 정규분포

$$\ell=-\frac n2\log(2\pi\sigma^2)-\frac{1}{2\sigma^2}\sum(x_i-\mu)^2$$

$$\hat\mu=\bar X, \qquad \hat\sigma^2=\frac1n\sum(x_i-\bar X)^2$$

**MLE 는 편향된 분산 추정량을 준다** ($n-1$ 이 아니라 $n$). MLE 가 항상 불편은 아니라는 예다.

### MLE 와 손실함수의 대응

| 가정한 잡음 분포 | MLE = 최소화 대상 |
|---|---|
| **정규분포** | **제곱오차(MSE)** |
| 라플라스 분포 | **절대오차(MAE)** |
| 베르누이 | **교차 엔트로피** |
| 다항분포 | 다중 교차 엔트로피 |
| 포아송 | 포아송 로그가능도 |

> **"MSE 를 쓴다" = "잡음이 정규분포라 가정한다"** 이다. 정규분포의 로그를 취하면 지수부의 $(x-\mu)^2$ 이 그대로 내려와 제곱오차가 되기 때문이다. 정규분포는 꼬리가 얇아 큰 오차를 극히 드물게 보므로, 그런 값이 나오면 모델이 크게 벌을 받아 이상치에 끌려간다. 이상치가 많으면 꼬리가 두꺼운 라플라스 가정(MAE)이나, 가까이서는 제곱·멀리서는 절댓값처럼 동작하는 **Huber 손실**이 낫다. 손실함수 선택이 곧 잡음 모델 선택이다.

### MLE 의 점근적 성질

정칙 조건 하에서

$$\hat\theta_{MLE}\xrightarrow{d}N\left(\theta,\ \frac{1}{nI(\theta)}\right)$$

$I(\theta)$ 는 **피셔 정보량**이다.

$$I(\theta)=-E\left[\frac{\partial^2\log f}{\partial\theta^2}\right]$$

- **일치성**: 표본이 크면 참값으로
- **점근 정규성**: 신뢰구간을 만들 수 있음
- **점근 효율성**: **크래머-라오 하한** $\text{Var}(\hat\theta)\ge\frac{1}{nI(\theta)}$ 을 달성한다. 이 하한은 "어떤 불편추정량도 이보다 정확할 수 없다"는 이론적 한계선이며, MLE 가 표본이 크면 그 한계에 붙는다는 뜻이다

**피셔 정보량 = 로그가능도의 곡률.** 가능도 곡선이 뾰족하면 조금만 $\theta$ 를 바꿔도 데이터가 훨씬 덜 그럴듯해지므로 참값을 좁게 특정할 수 있고, 평평하면 넓은 범위가 다 그럴듯해 정보가 적다. 이계 도함수라는 점에서 헤시안과 같은 구조이며, 자연 그래디언트(파라미터 공간의 거리를 이 정보량으로 재는 최적화)와 라플라스 근사가 이 위에 세워진다.

## MAP 추정과 정규화

베이즈 정리를 모수에 적용하면

$$p(\theta\mid D)\propto p(D\mid\theta)p(\theta)$$

$$\hat\theta_{MAP}=\arg\max\left[\log p(D\mid\theta)+\log p(\theta)\right]$$

**MAP(Maximum A Posteriori, 최대 사후확률) 추정**이란 사후분포를 가장 크게 만드는 $\theta$ 를 고르는 것이며, 식을 보면 **MLE 에 사전분포 로그가 하나 더 붙은 형태**다. 사전분포가 균등하면 그 항이 상수가 되어 MLE 와 같아진다.

### 정규화의 정체

| 사전분포 | 벌점항 | 이름 |
|---|---|---|
| $\theta\sim N(0,\tau^2)$ | $\lambda\|\theta\|_2^2$ | **릿지 (L2)** |
| $\theta\sim\text{Laplace}(0,b)$ | $\lambda\|\theta\|_1$ | **라쏘 (L1)** |
| 균등 (무정보) | 없음 | MLE |

> **정규화 = 사전분포.** "계수가 크지 않을 것"이라는 사전 믿음을 수식으로 넣은 것이다. 라플라스 사전이 원점에서 뾰족하기 때문에 라쏘가 희소해를 만든다 — 선형대수에서 본 $L_1$ 공의 꼭짓점 설명과 같은 사실의 확률적 표현이다.

$\lambda$ 와 사전 분산의 관계: $\lambda = \sigma^2/\tau^2$. **사전이 강할수록(τ 작을수록) 정규화가 세다.**

### MAP vs 완전 베이즈

MAP 은 사후분포의 **최빈값 하나**만 취한다. 완전 베이즈는 사후분포 전체를 유지해 예측분포를 만든다.

$$p(y^*\mid D)=\int p(y^*\mid\theta)p(\theta\mid D)\,d\theta$$

이렇게 모든 가능한 $\theta$ 를 그 믿음의 크기로 가중해 평균 낸 것을 **예측분포(predictive distribution)** 라 한다. 점 추정 하나로 답하는 대신 "이 정도로 확신한다"까지 함께 내놓을 수 있는 것이 장점이지만, 그 적분이 어려워 MCMC·변분추론이 필요하다.

## 신뢰구간

$$P(\hat\theta - z_{\alpha/2}\text{SE} \le \theta \le \hat\theta+z_{\alpha/2}\text{SE})=1-\alpha$$

### 95% 신뢰구간의 정확한 의미

> **"이 구간이 참값을 포함할 확률이 95%"가 아니다.**
> **"같은 절차를 무수히 반복하면 그렇게 만든 구간들의 95%가 참값을 포함한다"** 이다.

빈도주의에서 $\theta$ 는 **상수**이므로 "$\theta$ 가 구간에 있을 확률"이라는 말 자체가 성립하지 않는다. 확률적인 것은 **구간**(데이터에 따라 변함)이다.

베이지안의 **신용구간(credible interval)** 은 다르다. $\theta$ 가 확률변수이므로 "$\theta$ 가 이 구간에 있을 확률이 95%"라고 말할 수 있다. **사람들이 신뢰구간에서 원하는 해석이 사실 신용구간**이다.

### 자주 쓰는 구간

| 대상 | 구간 |
|---|---|
| 평균 ($\sigma$ 알 때) | $\bar X\pm z_{\alpha/2}\frac{\sigma}{\sqrt n}$ |
| 평균 ($\sigma$ 모를 때) | $\bar X\pm t_{n-1,\alpha/2}\frac{s}{\sqrt n}$ |
| 비율 | $\hat p\pm z_{\alpha/2}\sqrt{\frac{\hat p(1-\hat p)}{n}}$ |

**비율 구간의 함정**: $\hat p$ 가 0 이나 1 에 가까우면 위 근사(**Wald 구간**)가 심하게 부정확하다. 극단적으로 10번 시도해 0번 성공하면 $\hat p=0$ 이라 폭이 0 인 구간이 나와 "확률이 정확히 0"이라고 주장하게 된다. **Wilson 구간**이나 **Agresti-Coull 보정**(성공과 실패를 각각 2회씩 더한 셈 치고 계산)을 쓴다.

## 가설검정과 p-value

여기서 **귀무가설 $H_0$** 란 "효과가 없다", "차이가 없다"처럼 우리가 반증하고 싶은 기본 입장이다. 재판에서 무죄 추정에 해당한다.

$$p\text{-value}=P(\text{관측만큼 극단적인 결과}\mid H_0\text{ 참})$$

### p-value 가 아닌 것

- ❌ $H_0$ 가 참일 확률
- ❌ 효과가 없을 확률
- ❌ 결과가 우연일 확률

**$H_0$ 를 가정했을 때 데이터의 희귀성**일 뿐이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">p-value</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#D6455D">H0 하에서 이만큼 극단일 확률</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">신뢰구간</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">절차의 장기 빈도</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#D6455D">p 는 H0 가 참일 확률이 아니다. 구간도 “이 안에 θ 가 있을 확률”이 아니다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">n 이 크면 작은 차이도 유의. 효과크기와 구간을 함께 본다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">원하는 해석(이 구간에 있을 확률)은 베이지안 신용구간</text>
</svg>
<figcaption>p-value 는 H0 가 참이라는 전제에서 데이터만큼 극단이 나올 확률이지, H0 가 참일 확률이 아니다. 신뢰구간은 절차를 많이 반복하면 95% 가 참값을 덮는다는 성질이다. 표본이 크면 사소한 차이도 유의해지므로 효과크기를 함께 봐야 한다.</figcaption>
</figure>



| 오류 | 뜻 | 확률 |
|---|---|---|
| 1종 | 참인 $H_0$ 를 기각 (위양성) | $\alpha$ |
| 2종 | 거짓 $H_0$ 를 채택 (위음성) | $\beta$ |
| 검정력(power) | 거짓 $H_0$ 를 올바로 기각 | $1-\beta$ |

$\alpha$ 를 낮춰 위양성을 줄이면 그만큼 위음성이 늘어나는 맞바꿈 관계다. **검정력**은 "진짜 효과가 있을 때 그것을 잡아낼 확률"이며, 표본이 적으면 이 값이 낮아 있는 효과도 놓치게 된다.

### 실무 주의사항

- **다중검정**: 20개 가설을 $\alpha=0.05$ 로 검정하면 평균 하나는 우연히 유의하게 나온다. 기준을 가설 수로 나누는 **본페로니 보정**이나, 유의하다고 판정한 것 중 위양성 비율을 통제하는 **FDR(거짓발견율)** 보정이 필요하다.
- **p-해킹**: 유의해질 때까지 변수·구간·집단을 바꿔 가며 분석을 반복하는 것. 사실상 숨은 다중검정이므로, 분석 계획을 데이터 수집 전에 **사전 등록**해야 한다.
- **통계적 유의 ≠ 실질적 중요**: $p$ 값은 표본이 커지면 작아지므로, $n$ 이 백만이면 0.01% 차이도 유의해진다. 그 차이가 실제로 의미 있는 크기인지는 별개 문제이므로 **효과크기(차이의 실제 크기)와 신뢰구간을 함께** 보고해야 한다.

## 정리

- $\text{MSE}=\text{Bias}^2+\text{Var}$ — **약간의 편향으로 분산을 줄이는 것이 정규화**다.
- **MLE = 로그가능도 최대화**. 잡음 가정이 손실함수를 결정한다(정규→MSE, 라플라스→MAE, 베르누이→교차엔트로피).
- MLE 는 점근적으로 정규이고 효율적이며, 정밀도는 **피셔 정보량**(로그가능도의 곡률)이 결정한다.
- **MAP = MLE + 사전분포**, 그리고 **정규화 = 사전분포**(L2↔정규, L1↔라플라스).
- 신뢰구간은 **절차의 성질**이지 특정 구간의 확률이 아니다. 원하는 해석은 베이지안 신용구간.
- p-value 는 $H_0$ 가 참일 확률이 아니다. 다중검정 보정과 효과크기 보고가 필수.
- 표본분산을 $n-1$ 로 나누는 이유: 평균을 데이터에서 써 자유도가 하나 줄어든다.
- 신뢰구간은 절차의 장기 빈도고, 원하는 '이 안에 있을 확률'은 신용구간이다.
