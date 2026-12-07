---
id: pr-random-variable
title: "확률변수와 분포함수"
level: basic
minutes: 36
tags: ["확률변수", "CDF", "PDF", "변수변환"]
prereq: [pr-bayes]
summary: "결과를 숫자로 옮기면 계산이 시작된다"
---

> 확률변수는 "확률적으로 변하는 변수"가 아니라 **표본공간에서 실수로 가는 함수**다. 이름이 오해를 부르지만, 이 정의를 정확히 잡아야 변수변환과 기댓값이 자연스러워진다.

## 정의

$$X:\Omega\to\mathbb{R}$$

동전 두 개를 던질 때 $\Omega=\{HH,HT,TH,TT\}$ 이고 $X$ = 앞면의 수라 하면

$$X(HH)=2,\quad X(HT)=X(TH)=1,\quad X(TT)=0$$

**결과를 숫자로 옮기는 사전(dictionary)** 이다.

<figure>
<svg width="680" viewBox="0 0 680 208" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="prv1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="30" y="48" width="140" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="100" y="74" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">HH</text>
<rect x="30" y="102" width="140" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="100" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">HT, TH</text>
<rect x="30" y="156" width="140" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="100" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">TT</text>
<path d="M170,70 H248" stroke="#5E6B78" marker-end="url(#prv1)"/>
<path d="M170,124 H248" stroke="#5E6B78" marker-end="url(#prv1)"/>
<path d="M170,178 H248" stroke="#5E6B78" marker-end="url(#prv1)"/>
<rect x="250" y="48" width="120" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="310" y="74" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">X=2</text>
<rect x="250" y="102" width="120" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="310" y="128" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">X=1</text>
<rect x="250" y="156" width="120" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="310" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">X=0</text>
<text x="500" y="90" text-anchor="middle" font-size="12" fill="#22303C">X : Ω → ℝ</text>
<text x="500" y="114" text-anchor="middle" font-size="10.5" fill="#5E6B78">결과를 숫자로 옮기는 사전</text>
<text x="500" y="138" text-anchor="middle" font-size="10.5" fill="#166B3A">숫자가 되면 평균·분산이 정의된다</text>
</svg>
<figcaption>확률변수는 표본공간에서 실수로 가는 함수다. 동전 두 개의 앞면 개수처럼, 결과를 숫자에 대응시키는 사전이다. 이 한 단계가 있어야 기댓값과 분포함수를 말할 수 있다. 이름은 오해를 부르지만 정의는 함수다.</figcaption>
</figure>

숫자가 되면 더하고 평균 내고 분산을 잴 수 있다.

> 엄밀하게는 $\{X\le x\}\in\mathcal{F}$ 를 만족해야 한다. 여기서 **가측함수(measurable function)** 란 "$X$ 가 $x$ 이하일 사건"이 확률을 매길 수 있는 집합이어야 한다는 조건이다. 그렇지 않으면 $P(X\le x)$ 라는 말 자체가 성립하지 않기 때문이다. 실무에서 만나는 함수는 전부 만족한다.

## 누적분포함수 (CDF)

$$F_X(x)=P(X\le x)$$

**이산·연속을 통합해 다룰 수 있는 유일한 도구**다.

### 성질

1. **단조 비감소** — 기준선을 오른쪽으로 옮기면 포함되는 값이 늘기만 하므로 확률이 줄어들 수 없다
2. $F(-\infty)=0$, $F(\infty)=1$
3. **우연속(right-continuous)** — 오른쪽에서 다가가면 값이 이어진다. $P(X\le x)$ 처럼 등호를 포함해 정의했기 때문에 점프가 일어나는 지점의 값이 위쪽에 붙는다
4. $P(a<X\le b)=F(b)-F(a)$ — 넓이의 뺄셈과 같다

이산분포의 CDF 는 계단 함수, 연속분포는 매끄러운 곡선이다. 계단의 **점프 크기가 그 점의 확률**이다.

$$P(X=a)=F(a)-F(a^-)$$

## 이산 확률변수 — PMF

**PMF(확률질량함수, probability mass function)** 란 각 값에 확률이 얼마나 얹혀 있는지를 알려 주는 함수다. 값이 띄엄띄엄 있으므로 각 지점에 확률이 덩어리(질량)로 놓인다.

$$p_X(x)=P(X=x), \qquad \sum_x p_X(x)=1$$

## 연속 확률변수 — PDF

**PDF(확률밀도함수, probability density function)** 는 값이 촘촘히 이어져 개별 지점에 확률을 얹을 수 없을 때 쓴다. 덩어리 대신 "단위 길이당 확률"을 주고, 구간에 걸쳐 적분해야 비로소 확률이 된다.

$$F_X(x)=\int_{-\infty}^x f_X(t)\,dt, \qquad f_X(x)=F_X'(x)$$

$$\int_{-\infty}^\infty f_X(x)\,dx=1, \qquad P(a\le X\le b)=\int_a^b f_X(x)dx$$

### PDF 는 확률이 아니다

$$P(X=x)=0 \quad \text{for all } x$$

$f(x)$ 는 **확률 밀도**이고 $1$ 보다 클 수 있다. 예를 들어 $\text{Uniform}(0, 0.5)$ 의 밀도는 2다.

$$f(x)\,dx \approx P(x<X\le x+dx)$$

**밀도 × 폭 = 확률.** 물리의 질량밀도와 같은 개념이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="80" y="50" width="200" height="100" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="180" y="40" text-anchor="middle" font-size="11" fill="#166B3A">Uniform(0, 0.5)  밀도 = 2</text>
<text x="180" y="108" text-anchor="middle" font-size="12" fill="#166B3A">높이 2 · 폭 0.5 · 넓이 1</text>
<text x="480" y="80" text-anchor="middle" font-size="12" fill="#22303C">f(x) 는 확률이 아니다</text>
<text x="480" y="104" text-anchor="middle" font-size="10.5" fill="#5E6B78">밀도 × 폭 ≈ 확률</text>
<text x="480" y="128" text-anchor="middle" font-size="10.5" fill="#D6455D">P(X=x)=0  등호 유무는 무관</text>
<text x="340" y="178" text-anchor="middle" font-size="11" fill="#22303C">이산에서는 P(X=a) 가 살아 있어 등호가 답을 바꾼다</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">역변환 샘플링: U~Uniform 이면 F^{-1}(U) ~ F</text>
</svg>
<figcaption>PDF 는 확률이 아니라 밀도다. Uniform(0,0.5) 의 높이는 2 로, 1을 넘는다. 넓이(적분)가 확률이다. 그래서 연속에서는 한 점의 확률이 0 이고 등호 유무가 상관없다. 이산에서는 점 확률이 살아 있어 등호가 답을 바꾼다.</figcaption>
</figure>



따라서 연속분포에서는

$$P(a\le X\le b)=P(a<X<b)$$

**등호 유무가 무관**하다. 이산에서는 다르다.

## 혼합형

실무 데이터는 종종 혼합형이다.

- 강수량: $P(X=0)>0$ (비가 안 옴) + 양수 부분은 연속
- 보험 청구액: 청구 없음(이산) + 청구액(연속)
- ReLU 출력: 0에서 점프 + 양수 구간 연속

한 지점에 확률 덩어리가 있고 나머지는 연속이라, PMF 로도 PDF 로도 온전히 적을 수 없다. 그런데 CDF 는 그 지점에서 점프하고 나머지에서 매끄럽게 올라가면 그만이므로 아무 문제가 없다. **혼합형까지 하나로 담아내는 것이 CDF 가 근본인 이유**다.

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">이산 CDF · 계단</text>
<path d="M40,160 H90 V120 H140 V80 H190 V50 H250" fill="none" stroke="#3D4A8C" stroke-width="2"/>
<text x="90" y="176" font-size="10" fill="#5E6B78">점프 = P(X=a)</text>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">연속 CDF · 매끈</text>
<path d="M380,160 C 430,155 470,90 620,48" fill="none" stroke="#1F8A4C" stroke-width="2"/>
<text x="500" y="176" font-size="10" fill="#5E6B78">기울기 = PDF</text>
<text x="340" y="198" text-anchor="middle" font-size="11" fill="#22303C">CDF 는 이산·연속·혼합을 한 언어로 담는다</text>
</svg>
<figcaption>CDF F(x)=P(X≤x) 가 근본이다. 이산이면 계단이고 점프 크기가 그 점의 확률이며, 연속이면 매끈하고 도함수가 PDF 다. 강수량처럼 0 에 덩어리가 있고 나머지는 연속인 혼합형도 CDF 한 장으로 적힌다. PDF 는 밀도라 1보다 클 수 있고 한 점의 확률은 0 이다.</figcaption>
</figure>



## 변수변환

$Y=g(X)$ 의 분포를 구하는 문제. 실무에서 매우 자주 나온다.

### 방법 1 — CDF 법 (항상 통함)

$$F_Y(y)=P(Y\le y)=P(g(X)\le y)$$

를 $X$ 에 대한 사건으로 바꾼 뒤 미분한다.

**예**: $X\sim\text{Uniform}(0,1)$, $Y=X^2$.

$$F_Y(y)=P(X^2\le y)=P(X\le\sqrt y)=\sqrt y \quad (0<y<1)$$

$$f_Y(y)=\frac{1}{2\sqrt y}$$

### 방법 2 — 야코비안 공식 (단조함수일 때)

$g$ 가 단조이고 미분가능하면

$$f_Y(y)=f_X(g^{-1}(y))\left|\frac{dx}{dy}\right|$$

이 식이 뜻하는 바는 간단하다. 변환이 구간을 늘이면 같은 확률이 넓은 범위에 퍼지므로 밀도가 묽어지고, 줄이면 진해진다. $|dx/dy|$ 가 그 늘어난 배율의 역수를 담당한다. **절댓값**을 빼먹으면 안 되는데, 감소함수면 도함수가 음수라 밀도가 음수로 나와 버리기 때문이다. 다변수로 확장하면 부피 배율인 야코비안 행렬식이 되며, 다변수 미적분학에서 본 그 공식이다.

$$f_\mathbf{Y}(\mathbf{y})=f_\mathbf{X}(\mathbf{x})\left|\det\frac{\partial\mathbf{x}}{\partial\mathbf{y}}\right|$$

**정규화 흐름(normalizing flow)** 생성모델이 이 공식 위에 세워져 있다.

### 단조가 아니면 구간을 나눈다

$Y=X^2$ 에서 $X$ 가 음수도 가지면

$$f_Y(y)=\frac{f_X(\sqrt y)+f_X(-\sqrt y)}{2\sqrt y}$$

## 중요한 두 가지 변환

### ① 확률적분변환 — 무엇이든 균등분포로

$X$ 가 연속이고 CDF 가 $F$ 이면, 자기 자신의 CDF 를 통과시킨 값은 **어떤 분포였든 항상 균등분포**가 된다.

$$U=F(X)\sim\text{Uniform}(0,1)$$

$F(X)$ 는 "내 값이 하위 몇 퍼센트인가"를 뜻하므로, 그 백분위 순위가 0 과 1 사이에 고르게 퍼지는 것은 당연하다.

$$F_U(u)=P(F(X)\le u)=P(X\le F^{-1}(u))=F(F^{-1}(u))=u \ \checkmark$$

### ② 역변환 샘플링 — 균등분포에서 무엇이든

$$U\sim\text{Uniform}(0,1) \implies X=F^{-1}(U) \sim F$$

**난수 생성의 기본 원리**다. 컴퓨터는 균등난수만 만들 수 있으므로, 원하는 분포의 역CDF 를 통과시킨다.

**예 — 지수분포**: $F(x)=1-e^{-\lambda x}$ 이므로

$$X=-\frac{\ln(1-U)}{\lambda} \quad\text{또는 간단히}\quad X=-\frac{\ln U}{\lambda}$$

($1-U$ 도 균등분포이므로)

역CDF 를 수식으로 적을 수 없으면(정규분포가 그렇다) 다른 방법을 쓴다. **Box-Muller** 는 균등난수 두 개를 극좌표의 각도와 반지름으로 해석해 정규난수 두 개를 만들어 내는 기법이고, **기각 샘플링**은 다루기 쉬운 분포로 후보를 뽑은 뒤 원하는 밀도에 비례하는 확률로만 채택하고 나머지는 버리는 방법이다.

## 분위수

$$Q(p)=F^{-1}(p)=\inf\{x: F(x)\ge p\}$$

**분위수(quantile)** 란 "하위 $p$ 에 해당하는 값이 얼마인가"로, CDF 를 거꾸로 읽은 것이다.

- 중앙값 $Q(0.5)$
- 사분위수 $Q(0.25), Q(0.75)$
- **VaR (Value at Risk)**: "99% 의 경우 손실이 이 금액을 넘지 않는다"는 식으로 위험을 한 숫자로 요약한 값

중앙값은 평균보다 **이상치에 강건(robust)** 하다. 값 하나가 아무리 커져도 순위상 가운데는 그대로이기 때문이다. 이렇게 소수의 극단값에 흔들리지 않는 통계량을 다루는 것이 로버스트 통계다.

## 정리

- 확률변수는 **$\Omega\to\mathbb{R}$ 함수**다 — 결과를 숫자로 옮기는 사전.
- **CDF 가 근본**이다. 이산·연속·혼합형을 통합해 기술한다.
- PDF 는 확률이 아니라 **밀도** — 1보다 클 수 있고, $P(X=x)=0$.
- 변수변환: CDF 법(항상) 또는 야코비안 공식(단조일 때, **절댓값 필수**).
- **확률적분변환** $F(X)\sim U(0,1)$ 과 **역변환 샘플링** $F^{-1}(U)\sim F$ — 난수 생성의 원리.
- 분위수는 이상치에 강건하며 VaR 등 위험 측도의 기반이다.
- 연속에서는 등호 유무가 무관하고 이산에서는 점 확률이 살아 있어 등호가 답을 바꾼다.
- 확률적분변환 $F(X)\sim U(0,1)$ 과 역변환 샘플링이 난수 생성의 원리다.
