---
id: pr-random-signal
title: "랜덤 신호 — 자기상관과 전력스펙트럼"
level: advanced
minutes: 36
tags: ["정상성", "자기상관", "PSD", "백색잡음"]
prereq: [pr-markov]
summary: "잡음을 확률과정으로 다루면 필터 설계가 가능해진다"
---

> 신호처리에서 다루는 신호는 결정론적이지 않다. 잡음이 섞이고, 소스 자체가 랜덤이다. 이때 필요한 것이 **랜덤 신호(확률과정)의 주파수 해석**이고, 그 다리가 자기상관함수와 전력스펙트럼밀도다.

## 정상성 (Stationarity)

### 강정상성

**정상성(stationarity)** 이란 신호의 통계적 성질이 시간이 흘러도 변하지 않는다는 뜻이다. 어제 잰 것과 오늘 잰 것의 성격이 같아야, 지금 관측한 것으로 앞으로를 말할 수 있기 때문에 중요하다.

**강정상성**은 모든 유한 차원 결합분포가 시간 이동에 불변이라는 조건이다.

$$F(x_{t_1},\dots,x_{t_n})=F(x_{t_1+\tau},\dots,x_{t_n+\tau})$$

시간축을 통째로 옮겨도 어떤 조합의 분포든 똑같아야 한다는 것인데, 분포 전체를 확인할 방법이 없으므로 실무에서는 검증이 불가능하다.

### 약정상성 (WSS) — 실용적 정의

1. $E[X(t)]=\mu$ (상수)
2. $R_X(t_1,t_2)=R_X(t_1-t_2)$ — **자기상관이 시간 차에만 의존**

> **1·2차 모멘트만 보는 조건**이라 데이터로 확인할 수 있다. 실무에서 "정상"이라 하면 보통 WSS 를 뜻한다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">약정상 WSS</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#166B3A">평균 상수 · ACF 는 시간차만</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">강정상</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">모든 결합분포가 이동 불변</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">가우스 과정</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">WSS = 강정상</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">실무의 “정상”은 WSS. 1·2차 모멘트만 보면 데이터로 확인 가능</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">추세는 차분, 계절은 계절 차분, 말은 20ms 로 잘라 국소 정상</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">ARIMA 의 I 가 차분. STFT 가 국소 정상성의 도구</text>
</svg>
<figcaption>실무의 정상성은 약정상(WSS)이다. 평균이 상수고 자기상관이 시간 차에만 의존하면 된다. 강정상은 모든 결합분포가 시간 이동에 불변이라 확인이 불가능하다. 가우스 과정에서는 둘이 같다. 비정상 신호는 차분·구간 분할로 WSS 에 가깝게 만든다.</figcaption>
</figure>



**가우스 과정에서는 WSS = 강정상**이다. 정규분포가 평균과 공분산만으로 완전히 결정되기 때문이다.

### 비정상 신호의 처리

실제 데이터는 대개 비정상이다.

| 비정상 요인 | 처리 |
|---|---|
| 추세 | 차분, 추세 제거 |
| 계절성 | 계절 차분, 분해 |
| 분산 변화 | 로그·Box-Cox 변환 |
| 국소적 변화 | 짧은 구간으로 나눠 분석 (STFT) |

**차분(differencing)** 이란 값 자체 대신 이전 값과의 차이를 쓰는 것으로, 꾸준히 올라가는 추세를 제거해 준다. ARIMA 의 "I(Integrated)"가 바로 이 차분 단계를 뜻한다. 음성 처리에서 20~30ms 프레임으로 잘라 분석하는 것도 같은 발상인데, 말소리는 전체적으로는 계속 변하지만 그 짧은 순간만 떼어 보면 정상이라고 볼 수 있기 때문이다. 이를 **국소 정상성**이라 하며, **STFT**(짧은 구간마다 푸리에 변환을 하는 기법)가 여기 기반한다.

## 자기상관함수 (ACF)

**자기상관함수(ACF)** 란 신호를 $\tau$ 만큼 옆으로 밀어 놓고 자기 자신과 비교했을 때 얼마나 닮았는지를 재는 함수다. "$\tau$ 초 뒤의 값이 지금 값과 관계가 있는가"를 묻는 것이다.

$$R_X(\tau)=E[X(t)X(t+\tau)]$$

$$C_X(\tau)=R_X(\tau)-\mu^2 \quad \text{(자기공분산)}$$

### 성질

| 성질 | 의미 |
|---|---|
| $R_X(0)=E[X^2]$ | **평균 전력** |
| $R_X(-\tau)=R_X(\tau)$ | 우함수 (실신호) |
| $\|R_X(\tau)\|\le R_X(0)$ | 0에서 최대 |
| $R_X(\tau)\to\mu^2$ ($\tau\to\infty$) | 먼 시점은 무상관 |

**$R_X(\tau)$ 가 빨리 감소** = 조금만 시간이 지나도 딴판이 됨 = 신호가 빨리 변함 = 고주파 성분이 많아 **대역폭이 넓다**.
**천천히 감소** = 한참 뒤에도 비슷함 = 신호가 부드러움 = **대역폭이 좁다**.

여기서 **대역폭(bandwidth)** 이란 그 신호가 차지하는 주파수 범위의 폭이다.

이 대응이 다음 절의 핵심이다.

## 전력스펙트럼밀도 (PSD)

### 위너-킨친 정리

$$\boxed{S_X(f)=\mathcal{F}\{R_X(\tau)\}=\int_{-\infty}^\infty R_X(\tau)e^{-j2\pi f\tau}d\tau}$$

> **자기상관과 전력스펙트럼은 푸리에 변환 쌍이다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">ACF R(τ)</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">τ 만큼 밀어 자신과 비교</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">위너-킨친</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">ACF ↔ PSD 푸리에 쌍</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">S_Y=|H|² S_X</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">필터 설계의 근거</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">R(0)=평균 전력=PSD 아래 면적. 백색잡음은 델타 ACF + 평탄 PSD</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">정합 필터는 검출(SNR 최대), 위너 필터는 복원(MSE 최소)</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">위너 이득 = S_s / (S_s+S_n). LMS 는 이 필터의 SGD</text>
</svg>
<figcaption>위너-킨친 정리: 자기상관과 전력스펙트럼이 푸리에 변환 쌍이다. 랜덤 신호를 주파수로 다루는 다리다. 필터를 통과하면 PSD 에 |H(f)|² 가 곱해진다. 위너 필터는 신호 대 (신호+잡음) 스펙트럼 비로 이득을 정해 MSE 를 최소화한다.</figcaption>
</figure>



**PSD(전력스펙트럼밀도)** 란 신호의 전력이 주파수마다 얼마씩 분포하는지를 나타내는 함수다. 그런데 랜덤 신호는 영원히 이어지므로 총 에너지가 무한이라 푸리에 변환 자체가 정의되지 않는다. 다행히 자기상관함수는 $\tau$ 가 커지면 사그라들어 변환이 가능하고, **위너-킨친 정리**는 그것을 변환한 결과가 정확히 PSD 가 된다고 말한다. 이것이 랜덤 신호를 주파수 영역에서 다룰 수 있게 해 주는 다리다.

### 성질

$$S_X(f)\ge0, \qquad R_X(0)=E[X^2]=\int_{-\infty}^\infty S_X(f)\,df$$

**총 전력 = PSD 아래 면적.** 파스발 정리의 확률과정 버전이다.

## 백색잡음

$$R_X(\tau)=\frac{N_0}{2}\delta(\tau) \quad\Longleftrightarrow\quad S_X(f)=\frac{N_0}{2}$$

- 자기상관이 **임펄스**($\tau=0$ 에서만 값이 있고 나머지는 0 인 함수) → 지금 값과 아주 조금 뒤의 값조차 **완전히 무상관**이다
- PSD 가 평탄 → **모든 주파수에 균등한 전력**. 모든 색의 빛이 고르게 섞이면 백색광이 되는 것에 빗대어 "백색"이라 부른다

> **이상적 백색잡음은 물리적으로 불가능하다.** 총 전력 $\int S_X df=\infty$ 이기 때문이다. 실제로는 관심 대역에서 평탄하면 백색으로 취급한다.

**AWGN(가산 백색 가우시안 잡음)** 은 신호에 그냥 **더해지고**(가산), 주파수에 고르게 퍼져 있으며(백색), 진폭 분포가 정규분포인(가우시안) 잡음으로, 통신 시스템 해석의 표준 모델이다. 도체 안 전자들의 열운동에서 오는 **열잡음**이 실제로 이 성질을 갖는다.

### 색잡음

백색잡음을 필터에 통과시키면 색이 입혀진다.

| 이름 | PSD | 특징 |
|---|---|---|
| 백색 | $\propto f^0$ | 평탄 |
| 핑크 (1/f) | $\propto f^{-1}$ | 자연·플리커 잡음 |
| 브라운 | $\propto f^{-2}$ | 랜덤워크 적분 |

## LTI 시스템의 랜덤 입력 응답

**LTI(선형 시불변)** 시스템이란 입력을 더하면 출력도 더해지고(선형), 입력을 늦추면 출력도 그만큼 늦어질 뿐 성질이 변하지 않는(시불변) 시스템이다. 필터가 대표적이다. **임펄스응답** $h(t)$ 는 아주 짧은 충격 하나를 넣었을 때 나오는 반응으로, LTI 시스템은 이것 하나로 완전히 결정된다. 이 시스템에 WSS 신호를 넣으면

$$\mu_Y=\mu_X\int h(t)\,dt = \mu_X H(0)$$

$$\boxed{S_Y(f)=|H(f)|^2S_X(f)}$$

> **PSD 는 주파수응답의 크기 제곱만큼 변한다.** 위상은 PSD 에 영향을 주지 않는다.

**이것이 필터 설계의 근거다.** 신호가 저주파에, 잡음이 전 대역에 퍼져 있다면 저역통과 필터로 잡음 전력만 줄일 수 있다.

여기서 **SNR(신호 대 잡음비)** 이란 신호 전력을 잡음 전력으로 나눈 값으로, 신호가 잡음에 얼마나 묻히지 않고 드러나는지를 나타낸다.

$$\text{SNR 개선} = \frac{\text{통과대역 신호 전력}}{\text{통과대역 잡음 전력}}$$

## 최적 필터

### 정합 필터 (Matched Filter)

**알려진 신호를 잡음 속에서 검출**할 때 SNR 을 최대화하는 필터.

$$h(t)=s(T-t) \quad \text{(신호의 시간 반전)}$$

필터의 모양을 찾으려는 신호와 똑같이(시간만 뒤집어) 만들어 두면, 출력이 곧 입력과 그 신호의 상관값이 된다. 찾는 신호가 들어 있으면 그 순간 값들이 나란히 곱해져 큰 피크가 솟고, 잡음은 부호가 제각각이라 서로 상쇄된다. 레이더가 반사파를 찾아내고 통신 수신기가 비트를 판정하는 기본 원리다.

### 위너 필터

**잡음 속에서 신호를 복원**할 때 MSE 를 최소화하는 필터.

$$H(f)=\frac{S_s(f)}{S_s(f)+S_n(f)}$$

**해석이 명쾌하다.**

- 신호가 강한 주파수($S_s \gg S_n$) → $H\approx1$, 그대로 통과
- 잡음이 지배하는 주파수($S_n\gg S_s$) → $H\approx0$, 차단

> **SNR 에 따라 주파수별로 통과량을 정하는 것**이 최적이다. 믿을 만한 주파수는 살리고 잡음뿐인 주파수는 버린다는, 지극히 상식적인 판단이 수식으로 나온 것이다. 이 아이디어가 흐려진 이미지를 되살리는 **디컨볼루션**과 잡음 제거의 고전적 기반이다.

### 적응 필터 (LMS)

신호·잡음 통계를 모르거나 변할 때 계수를 온라인으로 갱신한다.

$$\mathbf{w}_{n+1}=\mathbf{w}_n+\mu\,e_n\mathbf{x}_n$$

여기서 $e_n$ 은 목표값과 현재 출력의 오차, $\mathbf{x}_n$ 은 입력 벡터다. **형태가 경사하강법과 완전히 같다.** 오차가 크고 그 오차에 크게 기여한 입력일수록 계수를 많이 고치는 것이며, 실제로 MSE 를 목적함수로 한 확률적 경사하강(SGD) 바로 그것이다. $\mu$ 가 학습률에 해당한다. 에코 제거, 노이즈 캔슬링 헤드폰, 채널 등화기가 이 알고리즘으로 동작한다.

> 신호처리의 적응 필터와 머신러닝의 SGD 가 같은 알고리즘이라는 사실이 두 분야의 깊은 연결을 보여준다.

## 에르고딕성

**에르고딕성(ergodicity)** 이란 **시간 평균 = 앙상블 평균**이 성립하는 성질이다. 여기서 **앙상블 평균**이란 같은 실험을 무수히 반복했을 때 같은 시각의 값들을 평균 낸 것, 즉 $E[X(t)]$ 이고, **시간 평균**은 한 번의 실험을 아주 오래 관측해 시간에 대해 평균 낸 것이다.

$$\lim_{T\to\infty}\frac{1}{T}\int_0^T x(t)\,dt = E[X(t)]$$

> **실무적으로 결정적이다.** 우리는 우주를 여러 번 돌려 볼 수 없고 보통 **하나의 실현(realization)**, 즉 실제로 일어난 한 번의 기록만 갖는다. 에르고딕이어야 그 하나를 길게 관측한 것으로 앙상블 평균을 대신할 수 있다.

에르고딕이 아니면 여러 번 반복 실험해서 앙상블 평균을 내야 한다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">에르고딕</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#166B3A">한 줄의 긴 기록 = 앙상블</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">아니면</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">여러 번 반복 실험</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">하나의 긴 신호로 평균·ACF 를 추정할 수 있는 근거</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">MCMC 의 “체인 하나 vs 여러 체인”이 같은 질문이다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">백색잡음의 전력이 무한한 것은 이상화 — 대역 제한이 현실</text>
</svg>
<figcaption>에르고딕성이 있으면 하나의 긴 기록으로 앙상블 평균을 대신할 수 있다. 실험 한 번으로 통계량을 추정하는 근거다. 그렇지 않으면 여러 번 반복해야 하고, MCMC 에서 체인을 여러 개 돌릴지 하나를 길게 돌릴지가 같은 문제다.</figcaption>
</figure>

MCMC 에서 "체인 하나를 길게 돌릴 것인가, 여러 체인을 돌릴 것인가"가 같은 문제다.

## 정리

- 실무의 정상성은 **약정상(WSS)** — 평균이 상수, 자기상관이 시간차만의 함수.
- **위너-킨친**: 자기상관 ↔ PSD 가 푸리에 변환 쌍. 랜덤 신호를 주파수로 다루는 다리.
- $R_X(0)$ = 평균 전력 = PSD 아래 면적.
- 백색잡음은 무상관 + 평탄한 PSD. 이상적으로는 전력이 무한해 물리적으로 불가능.
- **$S_Y(f)=|H(f)|^2S_X(f)$** — 필터 설계의 근거.
- 정합 필터(검출, SNR 최대), 위너 필터(복원, MSE 최소, $\frac{S_s}{S_s+S_n}$), LMS(적응, SGD 와 동일).
- **에르고딕성** 덕분에 하나의 긴 기록으로 통계량을 추정할 수 있다.
- 추세는 차분, 계절은 계절 차분, 음성은 20ms 로 잘라 국소 정상으로 본다.
- 백색잡음의 무한 전력은 이상화다. 현실 잡음은 대역이 제한되어 있다.
