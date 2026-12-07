---
id: mc-multiple-integral
title: "중적분과 변수변환"
level: core
minutes: 38
tags: ["이중적분", "푸비니", "야코비안", "극좌표"]
prereq: [mc-chain-rule]
summary: "적분 순서를 바꾸고 좌표계를 갈아타는 기술"
---

> 중적분 계산의 90%는 두 가지 기술이다 — **적분 순서 바꾸기**와 **좌표계 갈아타기**. 계산 자체보다 "어떤 순서·어떤 좌표가 유리한가"를 판단하는 눈이 중요하다.

## 이중적분과 푸비니 정리

$$\iint_R f(x,y)\,dA$$

는 $z=f(x,y)$ 아래의 **부피**(부호 있는)다.

**푸비니 정리**: $f$ 가 연속이면 이 부피를 **반복적분**으로 계산할 수 있고 순서를 바꿔도 된다. 여기서 반복적분이란 2차원 적분을 한꺼번에 하지 않고, 먼저 한 변수로 적분해 단면의 넓이를 구한 뒤 그것을 다시 나머지 변수로 적분하는 것이다. 빵을 얇게 썰어 각 조각의 넓이를 구한 다음 쌓아 올리는 셈이다.

$$\iint_R f\,dA=\int_a^b\!\!\int_c^d f\,dy\,dx=\int_c^d\!\!\int_a^b f\,dx\,dy$$

### 일반 영역

$$R=\{(x,y): a\le x\le b,\ g_1(x)\le y\le g_2(x)\} \implies \int_a^b\!\!\int_{g_1(x)}^{g_2(x)}f\,dy\,dx$$

**안쪽 적분의 한계는 바깥 변수의 함수, 바깥 적분의 한계는 반드시 상수**여야 한다. 안쪽을 적분하고 나면 그 변수는 사라지므로, 바깥 한계에 그 변수가 남아 있으면 답에 정체불명의 문자가 남게 된다. 이 규칙을 지키지 않는 것이 가장 흔한 오류다.

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">dy dx : y 가 x 위</text>
<rect x="80" y="50" width="180" height="130" fill="#F4F7F9" stroke="#9AAAB8"/>
<polygon points="90,60 90,168 248,168" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.6"/>
<text x="130" y="150" font-size="11" fill="#3D4A8C">x≤y≤1</text>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">dx dy : x 가 y 아래</text>
<rect x="420" y="50" width="180" height="130" fill="#F4F7F9" stroke="#9AAAB8"/>
<polygon points="430,60 430,168 588,168" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.6"/>
<text x="470" y="150" font-size="11" fill="#166B3A">0≤x≤y</text>
<text x="340" y="200" text-anchor="middle" font-size="11" fill="#22303C">같은 삼각형. e^{y²} 는 y 먼저면 막히고 x 먼저면 ye^{y²} 가 된다</text>
</svg>
<figcaption>적분 순서를 바꾸려면 영역을 그린다. ∫∫ e^{y²} dy dx 는 안쪽 y 적분이 초등함수가 아니지만, 같은 삼각형을 0≤x≤y 로 다시 쓰면 x 적분이 먼저 끝나 ye^{y²} 가 나온다. 안쪽 한계는 바깥 변수의 함수, 바깥 한계는 상수여야 한다. 부등식만 보고 바꾸면 틀린다.</figcaption>
</figure>



## 적분 순서 바꾸기

순서를 바꾸면 계산이 가능해지는 경우가 많다.

$$\int_0^1\!\!\int_x^1 e^{y^2}\,dy\,dx$$

$e^{y^2}$ 는 **초등함수**(다항식·지수·로그·삼각함수를 유한 번 조합한 함수)로는 적분되지 않는다. 그래서 안쪽 $dy$ 적분을 먼저 하려는 순간 막힌다. 영역을 다시 보자.

$$\{0\le x\le1,\ x\le y\le1\} = \{0\le y\le1,\ 0\le x\le y\}$$

$$\int_0^1\!\!\int_0^y e^{y^2}\,dx\,dy=\int_0^1 ye^{y^2}dy=\frac{e-1}{2}$$

> **요령: 영역을 반드시 그려라.** 부등식만 보고 한계를 바꾸려다 틀리는 경우가 대부분이다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mci2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="220" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">극좌표 미소조각 넓이 = r dr dθ</text>
<circle cx="220" cy="108" r="82" fill="none" stroke="#E1E7EC"/>
<circle cx="220" cy="108" r="42" fill="none" stroke="#9AAAB8"/>
<circle cx="220" cy="108" r="70" fill="none" stroke="#9AAAB8"/>
<path d="M286,132 L287,127 L289,122 L289,117 L290,111 L290,106 L290,101 L289,96 L288,91 L286,86 L284,81 L282,76 L280,71 L256,86 L256,86 L257,89 L259,92 L260,95 L261,98 L261,101 L262,104 L262,107 L262,110 L262,113 L261,116 L260,119 L259,122 Z" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.6"/>
<text x="291" y="102" font-size="11" fill="#166B3A">r dθ</text>
<text x="255" y="131" font-size="11" fill="#8A4B12">dr</text>
<text x="500" y="80" font-size="12" fill="#22303C">det J = r</text>
<text x="500" y="104" font-size="10.5" fill="#5E6B78">중심에서 멀수록 호가 길다</text>
<text x="500" y="128" font-size="10.5" fill="#D6455D">r 빠뜨리는 것이 최다 실수</text>
<text x="340" y="214" text-anchor="middle" font-size="11" fill="#22303C">가우스 적분 sqrt(pi) 도 이 r 덕분에 exp(-r^2)·r 가 적분이 된다</text>
</svg>
<figcaption>극좌표의 r 은 장식이 아니라 면적 배율이다. dr·dθ 로 자른 조각은 정사각형이 아니라 부채꼴 토막이라, 같은 dθ 라도 원점에서 멀수록 호 r dθ 가 길어진다. 그래서 dx dy = r dr dθ. 원·원환이거나 x²+y² 이 보이면 극좌표로 갈아탄다. 가우스 적분 √π 가 나오는 이유도 이 r 이다.</figcaption>
</figure>



## 변수변환 — 야코비안

$$\iint_R f(x,y)\,dx\,dy=\iint_S f(x(u,v),y(u,v))\left|\frac{\partial(x,y)}{\partial(u,v)}\right|du\,dv$$

$$\frac{\partial(x,y)}{\partial(u,v)}=\det\begin{bmatrix} x_u & x_v\\ y_u & y_v\end{bmatrix}$$

**야코비안 행렬식이 곧 면적 배율**이다 — 선형대수에서 본 "행렬식 = 부피 배율"이 미소 영역에 적용된 것이다. 절댓값을 씌우는 이유는 방향이 뒤집혀도 면적은 양수이기 때문이다.

### 극좌표

$$x=r\cos\theta,\quad y=r\sin\theta \implies \det J=r$$

$$\iint f\,dx\,dy=\iint f(r\cos\theta,r\sin\theta)\,r\,dr\,d\theta$$

**$r$ 을 빠뜨리는 것이 최다 실수**다. 기하적으로 보면 $dr$ 과 $d\theta$ 로 잘라낸 미소 조각은 정사각형이 아니라 부채꼴 토막이다. 각도 $d\theta$ 가 같아도 중심에서 멀수록 호가 길어지므로($r\,d\theta$), 넓이가 반지름에 비례해 커진다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">격자  mⁿ 칸</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#D6455D">n=20, m=10 → 10²⁰</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">몬테카를로</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">오차 O(1/√N)  차원 무관</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">쓰는 곳</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">MCMC · 렌더링 · 금융</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">점을 뿌려 평균 × 부피. 빠짐없이 훑는 대신 표본조사</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">정확도 10배 → 표본 100배. 느리지만 고차원에서 유일한 선택</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">차원의 저주 = 칸 수가 곱절로 불어 격자가 즉시 불가능해지는 것</text>
</svg>
<figcaption>고차원 적분은 격자가 불가능하다. 축당 m개면 칸이 mⁿ 이라 n=20 이면 10²⁰. 몬테카를로는 영역에 점을 무작위로 뿌려 평균에 부피를 곱한다. 오차가 1/√N 으로 차원과 무관한 것이 핵심이다. 베이지안 MCMC, 경로 추적 렌더링, 파생상품 가격이 전부 이 방법이다.</figcaption>
</figure>



**언제 쓰나**: 영역이 원·원환·부채꼴이거나 피적분함수에 $x^2+y^2$ 이 있을 때.

### 유명한 계산 — 가우스 적분

$$I=\int_{-\infty}^\infty e^{-x^2}dx$$

1변수로는 계산할 수 없다. 제곱해서 2차원으로 올린다.

$$I^2=\iint_{\mathbb{R}^2}e^{-(x^2+y^2)}dA=\int_0^{2\pi}\!\!\int_0^\infty e^{-r^2}r\,dr\,d\theta=2\pi\cdot\frac12=\pi$$

$$\boxed{I=\sqrt\pi}$$

**정규분포의 정규화 상수 $\frac{1}{\sqrt{2\pi}\sigma}$ 가 여기서 나온다.** 극좌표의 $r$ 이 있어서 $e^{-r^2}r$ 이 적분 가능해졌다는 점이 핵심이다.

## 삼중적분과 3차원 좌표계

### 원기둥좌표

$$x=r\cos\theta,\ y=r\sin\theta,\ z=z \implies dV=r\,dr\,d\theta\,dz$$

축대칭 문제(파이프, 원기둥, 회전체)에 쓴다.

### 구면좌표

$$x=\rho\sin\phi\cos\theta,\quad y=\rho\sin\phi\sin\theta,\quad z=\rho\cos\phi$$

$$dV=\rho^2\sin\phi\,d\rho\,d\phi\,d\theta$$

- $\rho\ge0$: 원점에서의 거리
- $\phi\in[0,\pi]$: **$z$축에서 내려온 각** (극각)
- $\theta\in[0,2\pi)$: $xy$평면에서의 각 (방위각)

> **$\phi$ 와 $\theta$ 의 역할이 교재마다 다르다.** 물리학에서는 반대로 쓰기도 하므로 반드시 확인한다.

구·구각(shell)·원뿔 영역이나 $x^2+y^2+z^2$ 이 있는 함수에 쓴다.

### 검산

구의 부피:

$$V=\int_0^{2\pi}\!\!\int_0^\pi\!\!\int_0^R \rho^2\sin\phi\,d\rho\,d\phi\,d\theta = 2\pi\cdot2\cdot\frac{R^3}{3}=\frac{4}{3}\pi R^3 \ \checkmark$$

## 응용

### 질량·질량중심·관성모멘트

밀도 $\rho(x,y,z)$ 에 대해

$$m=\iiint\rho\,dV, \qquad \bar{x}=\frac{1}{m}\iiint x\rho\,dV$$

$$I_z=\iiint (x^2+y^2)\rho\,dV$$

여기서 **관성모멘트**란 어떤 축을 중심으로 돌리기가 얼마나 어려운지를 나타내는 양이다. 질량이 축에서 멀리 떨어져 있을수록(거리의 제곱으로) 돌리기 어려워지므로 $x^2+y^2$ 이 곱해진다. 피겨 스케이터가 팔을 모으면 빨리 도는 이유가 이 값이 줄어들기 때문이다. 축을 바꿔 가며 이 값을 모두 모으면 **관성 텐서**가 되고, 그 고유값·고유벡터가 주관성모멘트와 주축이다. 선형대수의 이차형식이 여기서 물리적 의미를 얻는다.

### 확률 — 결합분포

$$P((X,Y)\in R)=\iint_R f_{XY}(x,y)\,dA$$

$$f_X(x)=\int f_{XY}(x,y)\,dy \quad \text{(주변화)}$$

여기서 **결합분포**란 두 변수가 함께 어떤 값을 가질 확률을 나타내는 분포이고, **주변분포(marginal)** 란 그중 한 변수만 떼어 본 분포다. **주변화(marginalization)** 란 관심 없는 변수의 모든 가능성을 훑어 더해 없애는 것이며, 연속에서는 곧 그 변수로 적분하는 일이다. 확률론에서 반복해서 쓴다.

### 기댓값

$$E[g(X,Y)]=\iint g(x,y)f_{XY}(x,y)\,dA$$

## 고차원에서의 문제 — 차원의 저주

**차원의 저주(curse of dimensionality)** 란 차원이 하나 늘 때마다 필요한 계산이나 데이터가 곱절로 불어나 금방 감당할 수 없게 되는 현상이다. $n$차원 적분을 격자로 계산하려면 축당 $m$개 점일 때 $m^n$ 번 계산해야 한다. $n=20$, $m=10$ 이면 $10^{20}$ — 불가능하다.

**해결책: 몬테카를로 적분**

$$\int_\Omega f\,dV \approx \frac{V(\Omega)}{N}\sum_{i=1}^N f(\mathbf{x}_i), \qquad \mathbf{x}_i \sim \text{Uniform}(\Omega)$$

**몬테카를로 적분**이란 영역 안에 점을 무작위로 뿌려 함수값의 평균을 낸 뒤 부피를 곱하는 방법이다. 격자처럼 빠짐없이 훑는 대신 표본조사를 하는 셈이다. 오차가 $O(1/\sqrt N)$ 으로 **차원과 무관**한 것이 결정적인데, 표본의 평균이 참값에 가까워지는 속도는 표본 수에만 달려 있고 몇 차원에서 뽑았는지와는 상관없기 때문이다. 정확도를 10배 높이려면 표본이 100배 필요해 느리지만, 고차원에서는 유일한 선택이다. 베이지안 추론의 MCMC, 렌더링의 경로 추적, 금융 파생상품 가격 계산이 전부 이 방법이다.

## 정리

- 푸비니로 반복적분. **안쪽 한계는 바깥 변수의 함수, 바깥 한계는 상수**.
- 적분이 안 될 때는 **순서를 바꿔본다** — 영역을 반드시 그린다.
- 변수변환의 핵심은 **야코비안 = 면적/부피 배율**. 극좌표 $r$, 구면좌표 $\rho^2\sin\phi$ 를 빠뜨리지 않는다.
- 가우스 적분 $\int e^{-x^2}dx=\sqrt\pi$ 는 극좌표로 2차원에 올려 푼다 → 정규분포 상수의 근원.
- 응용: 질량중심·관성모멘트(→ 관성 텐서), 결합확률·주변화, 기댓값.
- 고차원은 격자가 불가능 → **몬테카를로**($O(1/\sqrt N)$, 차원 무관).
- 극좌표 $r$, 원기둥 $r$, 구면 $\rho^2\sin\phi$ — 야코비안을 빠뜨리면 답이 틀린다.
- 가우스 적분 $\sqrt\pi$ 는 2차원으로 올려 극좌표로 푼 결과이며 정규분포 상수의 근원이다.
