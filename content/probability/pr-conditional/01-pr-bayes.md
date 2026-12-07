---
id: pr-bayes
title: "조건부확률 · 독립 · 베이즈 정리"
level: basic
minutes: 38
tags: ["조건부확률", "베이즈정리", "독립"]
prereq: [pr-axioms]
summary: "정보가 들어오면 확률을 어떻게 갱신하는가"
---

> 베이즈 정리는 공식 자체는 한 줄이지만, **"새 증거가 들어왔을 때 믿음을 갱신하는 규칙"** 이라는 관점으로 보면 머신러닝 전체의 뼈대가 된다. 그리고 사람의 직관이 가장 자주 틀리는 영역이기도 하다.

## 조건부확률

$$P(A\mid B)=\frac{P(A\cap B)}{P(B)}, \qquad P(B)>0$$

**의미**: $B$ 가 일어났다는 정보를 얻으면 표본공간이 $B$ 로 줄어든다. 그 안에서 $A$ 의 비율을 다시 재는 것이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#5E6B78">원래 Ω</text>
<rect x="40" y="36" width="260" height="130" rx="8" fill="#F4F7F9" stroke="#9AAAB8"/>
<rect x="70" y="60" width="160" height="86" rx="6" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/>
<text x="150" y="92" text-anchor="middle" font-size="12" fill="#3D4A8C">B</text>
<rect x="88" y="78" width="70" height="50" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="123" y="108" text-anchor="middle" font-size="11" fill="#166B3A">A and B</text>
<text x="500" y="70" text-anchor="middle" font-size="12" fill="#22303C">P(A | B) = P(A∩B) / P(B)</text>
<text x="500" y="98" text-anchor="middle" font-size="10.5" fill="#5E6B78">표본공간을 B 로 줄인 뒤</text>
<text x="500" y="120" text-anchor="middle" font-size="10.5" fill="#5E6B78">그 안에서 A 의 비율</text>
<text x="340" y="192" text-anchor="middle" font-size="11" fill="#22303C">정보가 들어오면 세상을 다시 잰다. 곱셈법칙의 기하</text>
</svg>
<figcaption>조건부확률은 표본공간을 B 로 좁혀 다시 재는 것이다. 전체가 아니라 B 의 넓이로 나눈 A∩B 의 비율이다. 연쇄 법칙 P(w1…wn)=∏ P(wi | 앞 토큰) 이 언어 모델의 문장 확률이며, 자기회귀 생성의 근거가 바로 이 한 줄이다.</figcaption>
</figure>



$$P(A\cap B)=P(A\mid B)P(B)=P(B\mid A)P(A) \quad \text{(곱셈 법칙)}$$

### 연쇄 법칙

$$P(A_1\cap\cdots\cap A_n)=P(A_1)P(A_2\mid A_1)P(A_3\mid A_1\cap A_2)\cdots$$

**언어 모델이 문장 확률을 계산하는 방식이 정확히 이것이다.**

$$P(w_1,\dots,w_n)=\prod_i P(w_i\mid w_1,\dots,w_{i-1})$$

자기회귀(autoregressive) 생성 모델의 수학적 근거다.

## 전확률 공식

$B_1,\dots,B_n$ 이 $\Omega$ 의 **분할(partition)**, 즉 서로 겹치지 않으면서 다 합치면 전체가 되는 조각들이면

$$P(A)=\sum_i P(A\mid B_i)P(B_i)$$

**"경우를 나눠서 각각의 확률을 가중평균한다."** 조건부로 쪼개면 계산이 쉬워지는 경우가 많다.

## 베이즈 정리

$$\boxed{P(B\mid A)=\frac{P(A\mid B)P(B)}{P(A)}=\frac{P(A\mid B)P(B)}{\sum_i P(A\mid B_i)P(B_i)}}$$

### 용어

$$\underbrace{P(H\mid E)}_{\text{사후}}=\frac{\overbrace{P(E\mid H)}^{\text{가능도}}\overbrace{P(H)}^{\text{사전}}}{\underbrace{P(E)}_{\text{증거}}}$$

여기서 $H$ 는 가설(hypothesis), $E$ 는 관측된 증거(evidence)다. **사전확률(prior)** 은 증거를 보기 전에 갖고 있던 믿음, **가능도(likelihood)** 는 그 가설이 참이라면 이런 증거가 나올 법한 정도, **사후확률(posterior)** 은 증거를 반영해 갱신한 믿음이다. 가능도를 "확률"이라 부르지 않는 이유는 $H$ 를 여러 후보로 바꿔 가며 비교하는 값이라 $H$ 에 대해 합이 1 이 되지 않기 때문이다.

> **사후 ∝ 가능도 × 사전** — 이 비례 관계만 기억하면 대부분의 문제가 풀린다. 분모 $P(E)$ 는 어느 가설을 보든 값이 같아서 대소를 바꾸지 않고, 전체 합을 1 로 맞춰 주는 **정규화 상수** 역할만 한다.

### 방향 전환이 핵심

베이즈 정리는 **$P(A\mid B)$ 를 알 때 $P(B\mid A)$ 를 구하는 도구**다.

- 알기 쉬운 것: $P(\text{양성}\mid\text{병})$ — 검사의 성능 (실험으로 측정)
- 알고 싶은 것: $P(\text{병}\mid\text{양성})$ — 환자의 관심사

이 둘을 혼동하는 것이 **검사의 오류(prosecutor's fallacy)** 다. 법정에서 "무고한 사람의 DNA 가 우연히 일치할 확률이 백만분의 1"이라는 말을 "피고가 무고할 확률이 백만분의 1"로 바꿔 읽는 오류를 가리키며, 앞뒤가 뒤집힌 서로 다른 확률이다.

## 유명한 함정 — 희귀병 검사

- **유병률** $P(D)=0.1\%$ — 전체 인구 중 실제로 그 병을 가진 비율
- **민감도(sensitivity)** $P(+\mid D)=99\%$ — 환자를 환자라고 제대로 잡아내는 비율
- **특이도(specificity)** $P(-\mid D^c)=99\%$ — 건강한 사람을 건강하다고 제대로 판정하는 비율. 나머지 1% 는 멀쩡한데 양성이 뜨는 **위양성**이다

양성이 나왔을 때 실제로 병일 확률은?

$$P(+)=0.99\times0.001+0.01\times0.999=0.00099+0.00999=0.01098$$

$$P(D\mid +)=\frac{0.00099}{0.01098}\approx 9\%$$

> **99% 정확한 검사에서 양성이어도 실제 병일 확률은 9%다.**

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">10만 명 · 유병률 0.1% · 검사 정확도 99%</text>
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">진짜 환자 100</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#166B3A">양성 99</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">건강한 99,900</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#D6455D">위양성 999</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">양성 중 병</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">99 / (99+999) ≈ 9%</text>
<text x="340" y="138" text-anchor="middle" font-size="11" fill="#D6455D">위양성이 진짜 환자보다 10 배 — 기저율이 결과를 지배한다</text>
<text x="340" y="162" text-anchor="middle" font-size="10.5" fill="#5E6B78">희귀한 것을 찾을 때는 정확도가 높아도 정밀도는 낮다</text>
<text x="340" y="184" text-anchor="middle" font-size="10.5" fill="#166B3A">스팸 필터 · 이상탐지 알람 피로 · 얼굴인식 오인이 같은 구조</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#8A4B12">정확도 대신 정밀도 P(D | +) 와 재현율 P(+ | D) 를 본다</text>
</svg>
<figcaption>희귀병 검사. 99% 정확한 검사에서 양성이어도 실제 병일 확률은 약 9%다. 10만 명 중 환자는 100명뿐인데 건강한 사람 위양성이 999명이다. 기저율(사전확률)을 무시하고 검사 성능만 보면 이 함정에 빠진다. 정밀도=P(D|+) 가 방금 계산한 값이다.</figcaption>
</figure>



**이유**: 10만 명을 검사하면 진짜 환자는 100명뿐인데 건강한 99,900명 중 1% 인 999명에게 위양성이 뜬다. 진짜 환자보다 10배나 많은 것이다. 이렇게 사전확률, 즉 **기저율(base rate)** 을 무시하고 검사 성능만 보는 것이 인간 직관의 대표적 오류다.

### 기저율 무시가 나타나는 곳

- 스팸 필터의 오탐
- 이상 탐지 시스템의 알람 피로
- 얼굴 인식 오인 체포
- 유전자 검사 결과 해석

**희귀한 것을 찾을 때는 정확도가 높아도 위양성이 지배한다.** 여기서 **정확도(accuracy)** 란 전체 판정 중 맞힌 비율인데, 유병률 0.1% 인 병은 "전부 음성"이라고만 답해도 정확도가 99.9% 가 되므로 지표로서 의미가 없다. 그래서 실무에서는 **정밀도(precision)**(양성이라 한 것 중 진짜 비율)와 **재현율(recall)**(진짜 중 잡아낸 비율)을 본다.

$$\text{정밀도}=P(D\mid +) \quad \text{(우리가 방금 계산한 것)}$$

## 오즈 형태 — 계산이 쉬워진다

$$\underbrace{\frac{P(H\mid E)}{P(H^c\mid E)}}_{\text{사후 오즈}}=\underbrace{\frac{P(E\mid H)}{P(E\mid H^c)}}_{\text{가능도비}}\times\underbrace{\frac{P(H)}{P(H^c)}}_{\text{사전 오즈}}$$

여기서 **오즈(odds)** 란 "일어날 확률 대 안 일어날 확률"의 비다. 확률 1/11 은 오즈로는 1:10 이 된다. 두 식을 나누면 공통 분모 $P(E)$ 가 약분되어 사라지므로 정규화 상수를 구할 필요가 없어진다. 위 예에서

$$\text{사전 오즈}=\frac{0.001}{0.999}\approx\frac{1}{999}, \quad \text{가능도비}=\frac{0.99}{0.01}=99$$

$$\text{사후 오즈}=\frac{99}{999}\approx\frac{1}{10} \implies P\approx\frac{1}{11}\approx9\%$$

**증거가 여러 개면 가능도비를 곱하기만 하면 된다** — 어제의 사후 오즈가 오늘의 사전 오즈가 되므로 순차적 갱신에 최적이다. 여기에 로그를 취하면 곱셈이 덧셈이 되는데, 그렇게 얻은 **로그 오즈**가 증거마다의 점수를 더해 판정하는 형태, 곧 로지스틱 회귀의 구조가 된다.

## 독립

$$A\perp B \iff P(A\cap B)=P(A)P(B) \iff P(A\mid B)=P(A)$$

**"$B$ 를 알아도 $A$ 에 대한 정보가 늘지 않는다."**

### 배반 ≠ 독립

| | 배반 (mutually exclusive) | 독립 |
|---|---|---|
| 정의 | $A\cap B=\emptyset$ | $P(A\cap B)=P(A)P(B)$ |
| 관계 | 동시에 못 일어남 | 서로 정보를 안 줌 |

**$P(A),P(B)>0$ 이면 배반과 독립은 양립할 수 없다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">배반 A∩B=∅</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#D6455D">동시에 못 일어남</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">독립 P(A∩B)=P(A)P(B)</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">정보를 안 줌</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">둘 다 양수면</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">배반과 독립은 양립 불가</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">배반이면 A 가 일어났을 때 B 는 절대 안 일어난다 — 강한 정보</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">쌍별 독립이어도 셋이 함께면 종속일 수 있다 (같은 면 사건)</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">독립 ≠ 조건부 독립. 교란변수가 있으면 한쪽만 성립한다</text>
</svg>
<figcaption>배반과 독립은 자주 혼동된다. 배반은 겹침이 없어 동시에 못 일어나고, 독립은 한쪽을 알아도 다른 쪽 정보가 안 는다. 확률이 양수면 둘은 양립할 수 없다. 쌍별 독립도 전체 독립을 보장하지 않고, 독립과 조건부 독립도 서로 다른 말이다.</figcaption>
</figure>

** 배반이면 $A$ 가 일어났을 때 $B$ 는 절대 안 일어나므로 강한 정보를 주기 때문이다. 시험 단골 함정이다.

### 쌍별 독립 ≠ 전체 독립

동전 2개를 던지고 $A$="첫 번째 앞면", $B$="두 번째 앞면", $C$="둘이 같은 면".

셋은 **쌍별로는 독립**이지만, $A\cap B$ 가 일어나면 $C$ 가 확정되므로 전체 독립이 아니다.

$$P(A\cap B\cap C)=\tfrac14 \ne \tfrac18=P(A)P(B)P(C)$$

### 조건부 독립

$$A\perp B\mid C \iff P(A\cap B\mid C)=P(A\mid C)P(B\mid C)$$

**독립과 조건부 독립은 서로를 함의하지 않는다.**

**조건부 독립**이란 $C$ 를 알고 나면 그 뒤로는 $A$ 와 $B$ 가 서로 정보를 주지 않는다는 뜻이다. 아이스크림 판매량과 익사 사고는 상관이 있지만 "기온"을 알고 나면 서로 무관해지는 것이 그 예다.

- 나이브 베이즈: 단어들이 "스팸인지 아닌지"만 정해지면 서로 무관하다고(조건부 독립) 가정한다. 사실이 아니지만 이 가정 덕에 확률을 그냥 곱하기만 하면 되어 계산이 극적으로 단순해진다
- 베이지안 네트워크: 어떤 변수들이 어떤 조건에서 독립인지를 화살표 그래프로 표현한 것
- **심슨의 역설**: 조건부로 나누면 관계가 뒤집힌다

$$\text{전체에서는 A가 좋은데, 모든 하위 그룹에서는 B가 좋다}$$

예를 들어 어려운 환자만 맡는 명의는 전체 생존율이 낮아 보이지만, 환자 중증도별로 나눠 보면 모든 그룹에서 더 낫다. 여기서 중증도처럼 두 변수 모두에 영향을 주어 관계를 왜곡하는 변수를 **교란변수(confounder)** 라 하며, 이를 통제하지 않으면 정반대 결론이 나온다는 경고다.

## 몬티 홀 문제

문 3개 중 하나에 상품. 참가자가 1번을 고르면, 진행자가 **상품이 없는 문**을 하나 열어준다. 바꿔야 하는가?

**바꾸면 2/3, 안 바꾸면 1/3.**

핵심은 **진행자가 정답을 알고 일부러 빈 문을 연다**는 것이다. 이 행동이 정보를 제공한다.

- 처음 고른 문이 정답일 확률 1/3 → 진행자 행동으로 바뀌지 않음
- 나머지 두 문에 있을 확률 2/3 → 하나가 제거되어 **남은 한 문에 몰린다**

> 진행자가 **무작위로** 열었는데 우연히 빈 문이었다면 답은 1/2 이 된다. **정보 생성 과정(어떻게 관측되었는가)이 확률을 바꾼다** — 결측 데이터 처리와 선택 편향의 핵심 교훈이다.

## 정리

- $P(A\mid B)=\frac{P(A\cap B)}{P(B)}$ — 표본공간을 $B$ 로 좁혀 다시 재는 것.
- 연쇄 법칙이 **자기회귀 언어 모델**의 수학적 근거다.
- **사후 ∝ 가능도 × 사전.** 오즈 형태를 쓰면 정규화 상수 없이 계산된다.
- **기저율을 무시하면 안 된다** — 99% 정확한 검사도 희귀병에서는 정밀도 9%.
- 배반 ≠ 독립, 쌍별 독립 ≠ 전체 독립, 독립 ≠ 조건부 독립.
- 몬티 홀: **관측이 어떻게 이루어졌는가**가 확률을 바꾼다.
- 검사의 오류는 $P(+|D)$ 와 $P(D|+)$ 를 뒤집는 것이다. 법정 DNA 일치가 대표 사례.
- 증거가 여러 개면 가능도비를 곱한다. 로그 오즈가 로지스틱 회귀의 구조다.
