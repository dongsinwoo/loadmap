---
id: pr-limit-theorems
title: "대수의 법칙과 중심극한정리"
level: core
minutes: 36
tags: ["대수의법칙", "중심극한정리", "수렴"]
prereq: [pr-distributions, pr-expectation]
summary: "표본이 많아지면 무슨 일이 일어나는가 — 통계학 전체의 근거"
---

> "표본이 많으면 정확해진다"는 막연한 믿음에 정확한 형태를 주는 것이 두 극한정리다. **대수의 법칙은 어디로 가는지**, **중심극한정리는 얼마나 빨리, 어떤 모양으로 가는지**를 말해준다.

## 대수의 법칙 (LLN)

$X_1,X_2,\dots$ 가 **독립이고 같은 분포**(줄여서 **i.i.d.**, independent and identically distributed)를 따르며 $E[X]=\mu$ 이면

$$\bar X_n=\frac1n\sum_{i=1}^nX_i \longrightarrow \mu$$

### 약한 법칙 vs 강한 법칙

| | 수렴 종류 | 의미 |
|---|---|---|
| **약한 LLN** | 확률수렴 | $P(\|\bar X_n-\mu\|>\epsilon)\to0$ |
| **강한 LLN** | 거의 확실한 수렴 | $P(\lim \bar X_n=\mu)=1$ |

강한 법칙이 더 강한 진술이다. 약한 법칙은 "특정 시점 $n$ 에서 사진을 찍어 보면 벗어나 있을 확률이 작다"이고, 강한 법칙은 "한 번 실험을 끝까지 돌리면 그 수열 자체가 결국 $\mu$ 에 정착한다"이다. **거의 확실한(almost sure) 수렴**이란 예외가 아예 없지는 않지만 그런 경우의 확률이 0 이라는 뜻이다.

**약한 법칙 증명** (체비쇼프 한 줄):

$$P(|\bar X_n-\mu|\ge\epsilon)\le\frac{\text{Var}(\bar X_n)}{\epsilon^2}=\frac{\sigma^2}{n\epsilon^2}\to0$$

### 무엇을 보장하지 않는가

> **"큰 수의 법칙"은 "도박사의 오류"를 정당화하지 않는다.**

앞면이 10번 연속 나왔다고 뒷면이 나올 확률이 커지지 않는다. LLN 은 **비율**이 0.5로 가는 것이지, **개수 차이**가 0으로 간다는 뜻이 아니다. 실제로 앞뒤 개수 차이는 $\sqrt n$ 정도로 **커진다**.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">비율 |H-T|/n → 0</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#166B3A">LLN 이 보장</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">개수 |H-T| ~ √n → ∞</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#D6455D">차이는 오히려 커진다</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">앞면 10연타는 뒷면 확률을 키우지 않는다 — 도박사의 오류</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">약한 법칙 = 사진 한 장에서 벗어날 확률 ↓. 강한 법칙 = 경로가 정착</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">체비쇼프 한 줄: P(|평균-μ|≥ε) ≤ σ²/(nε²) → 0</text>
</svg>
<figcaption>대수의 법칙은 비율이 참값으로 간다는 것이지 개수 차이가 0으로 간다는 뜻이 아니다. 앞뒤 개수 차이는 √n 으로 오히려 커진다. 앞면이 연달아 나왔다고 뒷면이 당긴다는 도박사의 오류를 LLN 이 정당화하지 않는다.</figcaption>
</figure>



$$\frac{|H_n - T_n|}{n}\to0 \quad \text{이지만} \quad |H_n-T_n| \sim \sqrt n \to \infty$$

### 응용

- **몬테카를로 적분**: $\frac1N\sum f(X_i) \to E[f(X)]$
- 보험·카지노의 사업 모델 (개별은 불확실, 전체는 예측 가능)
- 머신러닝의 **경험적 위험 최소화(ERM)**: 우리가 진짜 줄이고 싶은 것은 세상 모든 데이터에 대한 기대 손실인데 그것은 알 수 없다. 대신 손에 쥔 표본의 평균 손실(훈련 손실)을 줄이는데, 이것이 정당한 이유가 LLN 이다

## 중심극한정리 (CLT)

$$Z_n=\frac{\bar X_n-\mu}{\sigma/\sqrt n}\xrightarrow{d} N(0,1)$$

동등하게

$$\bar X_n \approx N\left(\mu, \frac{\sigma^2}{n}\right), \qquad \sum X_i \approx N(n\mu, n\sigma^2)$$

### 놀라운 점

> **원래 분포가 무엇이든 상관없다.**

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">원분포가 무엇이든 표준화한 합 → N(0,1)</text>
<path d="M40,150 L 80,150 L 90,40 L 110,160 L 130,90 L 150,150 L 190,150" fill="none" stroke="#9AAAB8" stroke-width="1.6"/>
<text x="115" y="176" text-anchor="middle" font-size="10" fill="#5E6B78">원분포 (아무 모양)</text>
<path d="M430,150 C 470,150 490,50 540,50 C 590,50 610,150 650,150" fill="none" stroke="#1F8A4C" stroke-width="2"/>
<text x="540" y="176" text-anchor="middle" font-size="10" fill="#166B3A">표준화한 합</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#8A4B12">n≥30 은 관행. 왜도가 크면 더 필요하고 분산이 무한하면 성립 안 함</text>
</svg>
<figcaption>중심극한정리. 원분포 모양과 무관하게, 표준화한 합은 정규분포로 간다. 정규분포가 어디에나 등장하는 이유다. n≥30 은 관행일 뿐이고 왜도가 크면 더 필요하며 분산이 무한하면 아예 성립하지 않는다. 최댓값의 분포는 CLT 가 아니라 극단값 이론이다.</figcaption>
</figure>

균등분포든, 지수분포든, 기괴한 이산분포든, 평균과 유한한 분산만 있으면 합은 정규분포로 간다.

이것이 정규분포가 자연에 흔한 이유다. 키·측정오차·잡음은 **수많은 작은 요인의 합**이기 때문이다.

### 얼마나 커야 하는가

$n\ge30$ 이 관행이지만 상황에 따라 다르다.

| 원분포 | 필요한 $n$ |
|---|---|
| 대칭·종모양 | 5~10 |
| 균등 | 12 정도면 매우 좋음 |
| 지수 (왜도 2) | 30~50 |
| 이항 $p=0.01$ | 수백~수천 |
| **꼬리가 매우 두꺼움** | 매우 큼 |
| **분산이 무한 (코시)** | **수렴 안 함** |

**이항 근사 기준**: $np\ge5$ 이고 $n(1-p)\ge5$.

**연속성 보정(continuity correction)**: 이산분포를 연속분포로 근사할 때 생기는 어긋남을 메우는 조정이다. 이산에서 "$k$ 이하"는 막대 $k$ 까지를 통째로 포함하는데, 연속에서 $k$ 까지 적분하면 그 막대의 절반만 세는 셈이 된다. 그래서 $P(X\le k)\approx P(Y\le k+0.5)$ 로 0.5 를 더해 주면 정확도가 크게 개선된다.

### CLT 가 실패하는 경우

**① 분산이 무한한 분포** — **코시 분포**는 꼬리가 너무 두꺼워 평균조차 정의되지 않는다. 표본을 아무리 늘려도 가끔 나오는 거대한 값 하나가 평균을 통째로 끌고 가므로, 표본평균의 분포가 여전히 코시 그대로다.

**② 강한 종속** — 독립 가정이 깨지면 **유효 표본 수**가 줄어든다. 서로 비슷한 관측 100개는 사실상 독립 관측 몇 개어치의 정보밖에 없기 때문이다. 여기서 **자기상관(autocorrelation)** 이란 시계열에서 인접한 시점의 값끼리 닮아 있는 정도인데, 이를 무시하고 $\sigma/\sqrt n$ 을 쓰면 표준오차가 심각하게 과소평가되어 없는 효과를 있다고 판정하게 된다.

**③ 극단값 문제** — CLT 는 **합과 평균**에 대한 정리다. 평균이 아니라 **최댓값**의 분포를 알고 싶다면 전혀 다른 정리가 필요한데, 그것이 **극단값 이론**(굼벨·프레셰·와이블 분포)이다. 100년 만의 홍수 수위, 금융 위기, 시스템 최대 부하처럼 "가장 나쁜 경우"를 설계 기준으로 삼는 문제가 여기 해당한다.

> 금융 위기 때마다 "6시그마 사건이 발생했다"는 말이 나오는데, 이는 정규분포 가정이 틀렸다는 뜻이지 극히 드문 일이 일어났다는 뜻이 아니다.

## 수렴의 종류

| 종류 | 기호 | 강도 |
|---|---|---|
| 거의 확실 | $\xrightarrow{a.s.}$ | 가장 강함 |
| 확률 | $\xrightarrow{p}$ | 중간 |
| 분포 | $\xrightarrow{d}$ | 가장 약함 |

$$\xrightarrow{a.s.} \implies \xrightarrow{p} \implies \xrightarrow{d}$$

역은 성립하지 않는다. **분포수렴**은 값이 어디로 가는지가 아니라 **분포의 모양**만 닮아 간다는 가장 약한 진술이다. CLT 가 말하는 것도 "$\bar X_n$ 이 특정 값에 간다"가 아니라 "표준화한 것의 히스토그램이 종 모양에 가까워진다"이다.

### 슬러츠키 정리

$X_n\xrightarrow{d}X$, $Y_n\xrightarrow{p}c$ 이면

$$X_n+Y_n\xrightarrow{d}X+c, \qquad X_nY_n\xrightarrow{d}cX$$

**실용적 의미**: $\sigma$ 를 모를 때 표본표준편차 $s$ 로 바꿔 써도 극한 분포가 변하지 않는다.

$$\frac{\bar X-\mu}{s/\sqrt n}\xrightarrow{d}N(0,1)$$

이것이 표본이 크면 t분포 대신 정규분포를 써도 되는 이유다.

## 델타 방법

$\sqrt n(X_n-\theta)\xrightarrow{d}N(0,\sigma^2)$ 이고 $g$ 가 미분가능하면

$$\sqrt n(g(X_n)-g(\theta))\xrightarrow{d}N(0,\sigma^2[g'(\theta)]^2)$$

**델타 방법**이란 통계량을 변환했을 때 그 분산이 어떻게 변하는지를 1차 테일러 전개로 구하는 기법이다. $g$ 를 접선으로 근사하면 흔들림이 기울기 $g'$ 배로 늘어나고, 분산은 그 제곱배가 된다는 단순한 논리다. 다변수 미적분학의 선형근사가 통계에 쓰이는 지점이다.

**예 — 로그 변환**: $\text{Var}(\log \hat p)\approx \frac{\text{Var}(\hat p)}{p^2}$. 오즈비·상대위험도의 신뢰구간을 로그 척도에서 구하는 근거다.

## 실무 함의

### 표본 크기 설계

$$\text{SE}=\frac{\sigma}{\sqrt n} \implies n=\left(\frac{z_{\alpha/2}\sigma}{E}\right)^2$$

오차 한계 $E$ 를 절반으로 줄이려면 **표본을 4배** 늘려야 한다. A/B 테스트 기간이 길어지는 이유다.

### 부트스트랩

**부트스트랩**이란 손에 쥔 표본을 모집단처럼 취급해, 거기서 **복원추출**(뽑은 것을 도로 넣고 다시 뽑기)로 같은 크기의 가짜 표본을 수천 개 만들어 내는 기법이다. 각각에서 통계량을 계산하면 그 값들의 흩어짐이 곧 통계량의 분포 추정이 된다. 이름은 "구두끈을 잡아당겨 스스로를 들어올린다"는 말에서 왔다. 표본을 더 모으지 않고도, 이론적 유도 없이 신뢰구간을 얻을 수 있어 실무에서 널리 쓰인다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">SE = σ/√n</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">정밀도 속도</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">델타 방법</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">g(평균)의 분산</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">부트스트랩</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">표본을 모집단처럼</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">슬러츠키 정리로 σ 를 s 로 바꿔도 극한 분포가 유지된다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">부트스트랩: 복원추출로 가짜 표본을 만들어 통계량의 흩어짐을 본다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">이론 유도 없이 신뢰구간을 얻는 실무 표준</text>
</svg>
<figcaption>극한정리의 실무 도구. 표준오차 σ/√n, 변환된 통계량은 델타 방법, σ 를 표본 s 로 대체하는 것은 슬러츠키 정리가 정당화한다. 부트스트랩은 손에 쥔 표본을 모집단처럼 복원추출해 이론 없이 신뢰구간을 만든다.</figcaption>
</figure>



## 정리

- **LLN**: 표본평균이 참값으로 수렴한다. 약한(확률수렴) vs 강한(거의확실).
- LLN 은 **비율**의 수렴이지 개수 차이의 수렴이 아니다 — 도박사의 오류 주의.
- **CLT**: 원분포와 무관하게 표준화한 합이 $N(0,1)$ 로. 정규분포가 흔한 이유.
- $n\ge30$ 은 관행일 뿐, **왜도가 크면 더 필요**하고 분산이 무한하면 아예 성립하지 않는다.
- 최댓값의 분포는 CLT 가 아니라 **극단값 이론**.
- 슬러츠키 정리로 $\sigma\to s$ 대체가 정당화되고, 델타 방법으로 변환된 통계량의 분산을 구한다.
- $\text{SE}=\sigma/\sqrt n$ — 정밀도 2배에 표본 4배.
- CLT 는 합과 평균의 정리다. 최댓값은 극단값 이론(굼벨·프레셰·와이블)이다.
- 강한 종속이 있으면 유효 표본 수가 줄어 SE 를 과소평가한다.
