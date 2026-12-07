---
id: pr-axioms
title: "확률공간과 공리"
level: basic
minutes: 33
tags: ["확률공리", "표본공간", "시그마대수"]
summary: "'가능한 경우의 수'가 아니라 '측도'로 확률을 정의하는 이유"
---

> 고등학교에서 확률은 "경우의 수의 비"였다. 이 정의는 **경우가 무한히 많으면 무너진다.** 원판에 다트를 던져 특정 점에 맞을 확률은? 모든 점의 확률이 0인데 어떻게 전체가 1이 되는가? 이 문제를 해결한 것이 콜모고로프의 공리적 정의다.

## 세 가지 구성요소

확률공간은 삼중쌍 $(\Omega, \mathcal{F}, P)$ 이다.

| 기호 | 이름 | 뜻 |
|---|---|---|
| $\Omega$ | 표본공간 | 가능한 모든 결과의 집합 |
| $\mathcal{F}$ | 사건족 (시그마대수) | 확률을 매길 수 있는 부분집합들 |
| $P$ | 확률측도 | $\mathcal{F}\to[0,1]$ 함수 |

### 표본공간의 예

| 실험 | $\Omega$ |
|---|---|
| 동전 1회 | $\{H,T\}$ |
| 주사위 2개 | $\{(i,j): 1\le i,j\le6\}$, 36개 |
| 전구 수명 | $[0,\infty)$ — **비가산 무한** |
| 신호 파형 | 연속함수 전체 |

여기서 **가산(countable)** 이란 자연수처럼 하나씩 번호를 붙여 셀 수 있다는 뜻이고, **비가산**은 실수처럼 번호를 붙이는 것 자체가 불가능할 만큼 촘촘하다는 뜻이다. 전구 수명은 1시간과 2시간 사이에도 값이 무한히 많으므로 "경우의 수"를 셀 수가 없고, 그래서 옛 정의가 무너진다.

## 콜모고로프의 공리

1. **비음성**: $P(A)\ge0$
2. **정규화**: $P(\Omega)=1$
3. **가산 가법성**: 서로소인 $A_1,A_2,\dots$ 에 대해
$$P\left(\bigcup_{i=1}^\infty A_i\right)=\sum_{i=1}^\infty P(A_i)$$

여기서 **서로소(disjoint)** 란 두 사건이 동시에 일어날 수 없어 겹치는 부분이 없다는 뜻이다. 겹치지 않으니 그냥 더하면 된다는, 넓이를 재는 것과 똑같은 규칙이다. 실제로 확률은 "전체 넓이가 1 인 도형에서 부분의 넓이"라고 생각하면 세 공리가 전부 당연해진다.

**세 줄이 전부다.** 나머지 모든 확률 법칙이 여기서 유도된다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="44" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Ω 표본공간</text><text x="120" y="91" text-anchor="middle" font-size="10" fill="#3D4A8C">가능한 모든 결과</text>
<rect x="240" y="44" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">F 시그마대수</text><text x="340" y="91" text-anchor="middle" font-size="10" fill="#166B3A">확률을 매길 집합</text>
<rect x="460" y="44" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">P 확률측도</text><text x="560" y="91" text-anchor="middle" font-size="10" fill="#8A4B12">F → [0,1]</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">세 공리: P≥0 · P(Ω)=1 · 서로소면 가산 가법</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">넓이 재기와 같다. 전체가 1 인 도형의 부분 넓이</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">경우의 수는 가산일 때만. 전구 수명 [0,∞) 에서는 측도가 필요하다</text>
</svg>
<figcaption>확률공간은 삼중쌍 (Ω, F, P) 다. 표본공간은 가능한 결과, 시그마대수는 확률을 매길 사건들, P 는 그 위에 올린 측도다. 공리 세 줄(비음성·정규화·가산가법성)에서 여사건·포함배제가 모두 나온다. 길이를 정의할 수 없는 집합이 있어 “모든 부분집합”에는 확률을 못 매긴다.</figcaption>
</figure>



### 유도되는 성질

$$P(A^c)=1-P(A)$$
$$P(\emptyset)=0$$
$$A\subseteq B \implies P(A)\le P(B)$$
$$P(A\cup B)=P(A)+P(B)-P(A\cap B) \quad \text{(포함배제)}$$

**포함배제(inclusion-exclusion)** 란 겹치는 부분을 두 번 세었으니 한 번 빼 준다는 원리다. 겹침이 여러 겹이면 더하고 빼기를 번갈아 반복한다.

3개일 때:

$$P(A\cup B\cup C)=\sum P(A_i)-\sum P(A_i\cap A_j)+P(A\cap B\cap C)$$

**부울 부등식(합집합 상한)**:

$$P\left(\bigcup A_i\right)\le\sum P(A_i)$$

겹침을 빼 주지 않고 그냥 더하면 실제보다 크거나 같다는, 증명이 필요 없을 만큼 당연한 부등식이다. 그런데 겹침을 알 수 없을 때도 상한만은 말할 수 있어 쓸모가 크다. "여러 가설 중 하나라도 크게 빗나갈 확률"을 각 가설이 빗나갈 확률의 합으로 눌러 두는 식으로, 머신러닝의 일반화 오차 상한 증명에 매우 자주 쓰인다.

## 왜 시그마대수가 필요한가

"모든 부분집합에 확률을 매기면 되지 않나?"

$\Omega=[0,1]$ 에서 길이를 확률로 쓰려 한다고 하자. 여기서 **측도(measure)** 란 집합의 크기를 재는 함수를 일반화한 개념으로, 길이·넓이·부피를 통칭한 것이며 확률도 그중 하나다(전체가 1 인 측도). 그런데 이 구간에서 **길이를 정의할 수 없는 집합**이 존재한다는 것이 증명되어 있다(비탈리 집합). 선택 공리를 쓰면 만들 수 있고, 그런 집합에 확률을 매기면 가법성이 모순을 일으킨다.

그래서 "확률을 매길 수 있는 집합들"만 골라 모은 것이 **시그마대수**다.

$$\text{① } \Omega\in\mathcal{F}, \quad \text{② } A\in\mathcal{F}\Rightarrow A^c\in\mathcal{F}, \quad \text{③ 가산 합집합에 닫힘}$$

세 조건은 "전체를 다룰 수 있고, 어떤 사건을 다룰 수 있으면 그 여사건도 다룰 수 있으며, 사건들을 이어 붙여도 여전히 다룰 수 있다"는 최소한의 요구다. 이 조건을 만족하는 집합을 **측정 가능(measurable)** 하다고 한다.

> **실용적 관점**: 실무에서 만나는 집합은 전부 측정 가능하므로 이 논의를 신경 쓸 일이 없다. 다만 **"왜 이런 조건이 붙는가"** 를 알아두면 확률과정에서 **필터레이션(filtration)** 개념을 받아들이기 쉽다. 이는 시간이 흐를수록 커지는 시그마대수의 열로, "시점 $t$ 까지 관측해서 알게 된 정보의 양"을 수학적으로 표현한 것이다.

## 확률의 해석

같은 수학이지만 의미 부여가 다르다.

| 관점 | 확률이란 | 강점 |
|---|---|---|
| **빈도주의** | 무한 반복 시 상대빈도의 극한 | 객관적, 반복 실험에 자연스러움 |
| **베이지안** | 믿음의 정도(degree of belief) | 일회성 사건도 다룸, 사전지식 반영 |

"내일 비 올 확률 70%"는 빈도주의로 해석하기 어렵다(내일은 한 번뿐이다). 베이지안은 "믿음의 정도"로 자연스럽게 받아들인다.

**두 관점은 계산 규칙이 같다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">빈도주의</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">무한 반복의 상대빈도</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">베이지안</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">믿음의 정도</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">계산 규칙은 같다. 모수를 상수로 보느냐 확률변수로 보느냐가 다를 뿐</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">내일 비 70% 는 한 번뿐인 내일이라 빈도로는 어색하고 믿음으로는 자연스럽다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#8A4B12">이 차이가 신뢰구간 vs 신용구간을 가른다</text>
</svg>
<figcaption>같은 수학, 다른 해석. 빈도주의는 반복 실험의 극한, 베이지안은 믿음의 정도다. 계산은 공리에서 같게 나오지만 모수를 고정 상수로 둘지 그 자체에 분포를 둘지가 갈린다. 일회성 사건(“내일 비”)은 베이지안 쪽이 말이 된다.</figcaption>
</figure>

** 차이는 **모수(parameter)**, 즉 분포의 모양을 정하는 미지의 값(동전의 앞면 확률 같은 것)을 고정된 상수로 보느냐(빈도주의) 그 자체를 확률변수로 보느냐(베이지안)이다. 이것이 신뢰구간과 신용구간의 차이를 만든다. 8장에서 다룬다.

## 유한 표본공간 — 셈 확률

$\Omega$ 가 유한하고 모든 결과가 **등확률**이면

$$P(A)=\frac{|A|}{|\Omega|}$$

이때 조합론이 필요하다.

| 상황 | 공식 |
|---|---|
| 순열 (순서 O, 중복 X) | $_nP_r=\frac{n!}{(n-r)!}$ |
| 조합 (순서 X, 중복 X) | $\binom{n}{r}=\frac{n!}{r!(n-r)!}$ |
| 중복순열 | $n^r$ |
| 중복조합 | $\binom{n+r-1}{r}$ |
| 같은 것이 있는 순열 | $\frac{n!}{n_1!n_2!\cdots}$ |

**순열**은 뽑아서 줄을 세우는 것(순서가 중요), **조합**은 뽑기만 하는 것(순서 무관)이다. 조합에서 $r!$ 로 나누는 이유가 바로 순서만 다른 경우들을 하나로 합치기 위해서다. **중복**이 붙으면 같은 것을 여러 번 골라도 된다는 뜻이다.

> **주의**: "등확률"은 가정이지 사실이 아니다. 이 가정이 성립하는지 먼저 확인해야 한다.

### 고전적 함정 — 생일 문제

$n$명 중 생일이 같은 쌍이 있을 확률:

$$P=1-\frac{365\cdot364\cdots(365-n+1)}{365^n}$$

$n=23$ 이면 약 **50.7%**. 직관보다 훨씬 크다. 이유는 비교하는 **쌍의 개수**가 $\binom{23}{2}=253$ 으로 많기 때문이다.

"나와 생일이 같은 사람"을 찾는 게 아니라 "아무 두 사람"이면 되기 때문이다. 이것이 해시 충돌 확률의 근거이고, 암호학의 **생일 공격**이다. 여기서 **해시 충돌**이란 서로 다른 입력이 같은 해시값으로 찍히는 것인데, 특정 값과 같은 입력을 찾기는 어려워도 **아무 두 입력이 겹치는 것**은 훨씬 쉽다. $n$비트 해시는 $2^{n/2}$ 번 시도에서 충돌이 나므로, 128비트 해시의 실질 안전성은 64비트뿐이다.

## 연속 표본공간 — 기하 확률

$\Omega$ 가 연속이면 개별 점의 확률은 0이고, **넓이·길이·부피의 비**로 확률을 준다.

$$P(A)=\frac{\text{measure}(A)}{\text{measure}(\Omega)}$$

> **"확률 0"은 "불가능"이 아니다.** 연속 확률변수가 정확히 $x=0.5$ 를 가질 확률은 0이지만 불가능하지 않다. 이 구분이 연속 확률변수를 이해하는 첫 관문이다.

### 베르트랑의 역설

"원에 무작위로 **현**(원 위의 두 점을 잇는 선분)을 그을 때, 내접 정삼각형의 변보다 길 확률은?" 답이 1/2, 1/3, 1/4 셋 다 나온다. 두 끝점을 무작위로 잡는지, 중점을 무작위로 잡는지, 중심에서의 거리를 무작위로 잡는지에 따라 결과가 달라지기 때문이다. **"무작위"라는 말만으로는 무엇을 균등하게 뽑는지가 정해지지 않는다.**

교훈: **확률 모형을 명시하지 않으면 문제 자체가 정의되지 않는다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="44" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">끝점 균등</text><text x="120" y="91" text-anchor="middle" font-size="10" fill="#D6455D">답 1/3</text>
<rect x="240" y="44" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">중점 균등</text><text x="340" y="91" text-anchor="middle" font-size="10" fill="#8A4B12">답 1/4</text>
<rect x="460" y="44" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="560" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">거리 균등</text><text x="560" y="91" text-anchor="middle" font-size="10" fill="#3D4A8C">답 1/2</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">원에 무작위 현 — “무작위”만으로는 무엇이 균등한지 안 정한다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#D6455D">확률 모형을 명시하지 않으면 문제 자체가 정의되지 않는다</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">연속에서 확률 0 ≠ 불가능. 한 점에 맞출 확률은 0 이지만 어딘가에는 맞는다</text>
</svg>
<figcaption>베르트랑 역설. 원 위 무작위 현이 내접 정삼각형보다 길 확률이 뽑는 방법에 따라 1/2, 1/3, 1/4 로 갈린다. 무작위라는 말만으로는 부족하고, 무엇을 균등하게 뽑는지 절차를 적어야 문제가 정의된다. 실무의 “랜덤 샘플링”도 같은 주의를 요구한다.</figcaption>
</figure>

** 실무에서 "무작위 샘플링"이라 할 때 그 절차를 명확히 해야 하는 이유다.

## 정리

- 확률공간 $(\Omega,\mathcal{F},P)$ — 표본공간, 사건족, 확률측도.
- 콜모고로프 공리 세 줄(비음성·정규화·가산가법성)에서 모든 법칙이 유도된다.
- 시그마대수는 "확률을 매길 수 없는 집합"을 배제하기 위한 장치다.
- 빈도주의와 베이지안은 **계산은 같고 해석이 다르다**.
- 등확률 가정 하에서만 $P(A)=|A|/|\Omega|$. 생일 문제는 쌍의 개수 때문에 직관을 배신한다.
- 연속 공간에서 **확률 0 ≠ 불가능**. 확률 모형을 명시하지 않으면 답이 정해지지 않는다(베르트랑 역설).
- 포함배제는 겹친 넓이를 빼고, 부울 부등식은 겹침을 몰라도 상한을 준다.
- 시그마대수는 길이를 정의할 수 없는 집합을 배제하는 장치다. 실무 집합은 전부 측정 가능.
