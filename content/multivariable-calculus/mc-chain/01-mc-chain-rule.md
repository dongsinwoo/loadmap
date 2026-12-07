---
id: mc-chain-rule
title: "연쇄법칙과 야코비 행렬"
level: core
minutes: 38
tags: ["연쇄법칙", "야코비안", "역전파"]
prereq: [mc-partial-derivative]
summary: "합성함수의 미분은 야코비 행렬의 곱 — 이것이 역전파의 전부다"
---

> 1변수 연쇄법칙 $(f\circ g)'=f'(g(x))g'(x)$ 는 "기울기의 곱"이었다. 다변수에서는 **야코비 행렬의 곱**이 된다. 그리고 이 한 문장이 딥러닝 역전파 알고리즘의 전체 내용이다.

## 야코비 행렬

입력이 여러 개고 출력도 여러 개면 도함수가 숫자 하나일 수 없다. "몇 번째 입력을 흔들면 몇 번째 출력이 얼마나 변하는가"를 모든 조합에 대해 적어야 하므로 표가 된다. 이것이 **야코비 행렬**이며, $\mathbf{F}:\mathbb{R}^n\to\mathbb{R}^m$ 의 미분은 $m\times n$ 행렬이다.

$$
J_\mathbf{F} = \frac{\partial(F_1,\dots,F_m)}{\partial(x_1,\dots,x_n)} = \begin{bmatrix}
\frac{\partial F_1}{\partial x_1} & \cdots & \frac{\partial F_1}{\partial x_n}\\
\vdots & \ddots & \vdots\\
\frac{\partial F_m}{\partial x_1} & \cdots & \frac{\partial F_m}{\partial x_n}
\end{bmatrix}
$$

**$i$행은 $F_i$ 의 기울기**다. 앞 레슨의 "미분 = 선형근사"에서, 그 선형사상의 행렬이 정확히 $J$ 다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">야코비안 = 모든 입출력 조합의 편미분 표</text>
<rect x="20" y="44" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">i행 = ∇Fᵢ</text><text x="120" y="91" text-anchor="middle" font-size="10" fill="#3D4A8C">출력 i 가 입력에 반응</text>
<rect x="240" y="44" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">선형근사의 행렬</text><text x="340" y="91" text-anchor="middle" font-size="10" fill="#166B3A">F(a+h)≈F(a)+Jh</text>
<rect x="460" y="44" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">det J = 부피 배율</text><text x="560" y="91" text-anchor="middle" font-size="10" fill="#8A4B12">n×n 일 때만</text>
<rect x="20" y="132" width="200" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="120" y="154" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">ℝⁿ→ℝ</text><text x="120" y="169" text-anchor="middle" font-size="10" fill="#22303C">1×n  기울기ᵀ</text>
<rect x="240" y="132" width="200" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="340" y="154" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">ℝ→ℝⁿ</text><text x="340" y="169" text-anchor="middle" font-size="10" fill="#22303C">n×1  속도 r′</text>
<rect x="460" y="132" width="200" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="560" y="154" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">ℝⁿ→ℝⁿ</text><text x="560" y="169" text-anchor="middle" font-size="10" fill="#22303C">n×n  국소 가역?</text>
<text x="340" y="202" text-anchor="middle" font-size="10.5" fill="#5E6B78">입출력이 여러 개면 도함수는 숫자가 아니라 표가 된다</text>
</svg>
<figcaption>야코비 행렬. i행은 출력 Fᵢ 의 기울기다. 앞 레슨의 “미분 = 선형근사”에서 그 선형사상의 행렬이 바로 J 다. 스칼라 출력이면 기울기의 전치, 곡선이면 속도벡터, 정사각이면 행렬식이 부피 배율이자 국소 가역성의 판정이다.</figcaption>
</figure>



$$\mathbf{F}(\mathbf{a}+\mathbf{h}) \approx \mathbf{F}(\mathbf{a})+J\mathbf{h}$$

### 특수한 경우들

| 함수 | 야코비안 |
|---|---|
| $f:\mathbb{R}^n\to\mathbb{R}$ | $1\times n$ — **기울기의 전치** $\nabla f^T$ |
| $\mathbf{r}:\mathbb{R}\to\mathbb{R}^n$ | $n\times1$ — 속도벡터 $\mathbf{r}'(t)$ |
| $\mathbf{F}:\mathbb{R}^n\to\mathbb{R}^n$ | $n\times n$ — **행렬식이 부피 배율** |

## 연쇄법칙

$$\boxed{J_{\mathbf{F}\circ\mathbf{G}}(\mathbf{x}) = J_\mathbf{F}(\mathbf{G}(\mathbf{x}))\,J_\mathbf{G}(\mathbf{x})}$$

**합성의 미분 = 야코비안의 행렬곱.** 순서에 주의한다(바깥 함수가 왼쪽).

크기 확인: $\mathbb{R}^n\xrightarrow{G}\mathbb{R}^p\xrightarrow{F}\mathbb{R}^m$ 이면 $(m\times p)(p\times n)=(m\times n)$ ✓

### 스칼라 형태 (시험에 나오는 형태)

$z=f(x,y)$, $x=x(s,t)$, $y=y(s,t)$ 일 때

$$\frac{\partial z}{\partial s}=\frac{\partial z}{\partial x}\frac{\partial x}{\partial s}+\frac{\partial z}{\partial y}\frac{\partial y}{\partial s}$$

**"$z$ 에서 $s$ 로 가는 모든 경로의 기여를 더한다."** 트리를 그려 경로를 세는 방식으로 기억하면 실수가 없다.

```
      z
     / \
    x   y
   /|   |\
  s t   s t
```

$\partial z/\partial s$ 는 $z\to x\to s$ 와 $z\to y\to s$ 두 경로의 합이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcc2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mcc2a" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<rect x="290" y="16" width="100" height="36" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="340" y="38" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">z</text>
<rect x="160" y="78" width="100" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="210" y="100" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">x</text>
<rect x="420" y="78" width="100" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="470" y="100" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">y</text>
<rect x="80" y="150" width="90" height="36" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="125" y="172" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">s</text>
<rect x="230" y="150" width="90" height="36" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="275" y="172" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">t</text>
<rect x="360" y="150" width="90" height="36" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="405" y="172" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">s</text>
<rect x="510" y="150" width="90" height="36" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="555" y="172" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">t</text>
<path d="M340,52 V70 H210 V78" fill="none" stroke="#5E6B78"/>
<path d="M340,52 V70 H470 V78" fill="none" stroke="#5E6B78"/>
<path d="M210,114 V142 H125 V150" fill="none" stroke="#1F8A4C" stroke-width="2"/>
<path d="M210,114 V142 H275 V150" fill="none" stroke="#B7791F"/>
<path d="M470,114 V142 H405 V150" fill="none" stroke="#1F8A4C" stroke-width="2"/>
<path d="M470,114 V142 H555 V150" fill="none" stroke="#B7791F"/>
<text x="340" y="204" text-anchor="middle" font-size="11" fill="#22303C">∂z/∂s = (∂z/∂x)(∂x/∂s) + (∂z/∂y)(∂y/∂s)  초록 두 경로의 합</text>
</svg>
<figcaption>스칼라 연쇄법칙은 경로의 합이다. z가 x,y에 의존하고 x,y가 다시 s,t에 의존하면, s로 가는 길은 z→x→s 와 z→y→s 두 갈래다. 트리를 그리고 그 변수로 내려가는 모든 길을 더하면 항을 빠뜨리지 않는다. 행렬 형태 J_F J_G 와 같은 내용이다.</figcaption>
</figure>



## 역전파 — 연쇄법칙의 계산 순서 문제

$L$ 층 신경망은 합성함수다.

$$\mathbf{y} = f_L\circ f_{L-1}\circ\cdots\circ f_1(\mathbf{x})$$

$$J = J_L J_{L-1}\cdots J_1$$

**행렬곱은 결합법칙이 성립하므로 어느 순서로 곱해도 결과는 같다. 그런데 비용은 전혀 다르다.**

손실 $L:\mathbb{R}^n\to\mathbb{R}$ 이므로 최종 야코비안은 $1\times n$ (행벡터)이다.

| 방식 | 순서 | 중간 결과 크기 | 비용 |
|---|---|---|---|
| **순방향 미분** | $(\cdots((J_LJ_{L-1})J_{L-2})\cdots)$ | 큰 행렬들 | 입력 차원에 비례 |
| **역방향 미분(역전파)** | $(\cdots(J_L(J_{L-1}(\cdots)))\cdots)$ | **항상 벡터** | 출력 차원에 비례 |

여기서 **순방향(forward mode)** 은 입력 쪽에서 출발해 "입력 하나를 흔들면 모든 것이 어떻게 변하는가"를 따라가고, **역방향(reverse mode)** 은 출력 쪽에서 출발해 "이 출력에 각 입력이 얼마나 기여했는가"를 거슬러 올라간다. 입력이 많고 출력이 하나인 딥러닝에서는 후자가 압도적으로 유리하다.

출력이 스칼라 하나(손실)이므로 **왼쪽부터 곱하면 계속 행벡터**로 유지된다. 파라미터가 1억 개여도 중간 결과가 벡터라 메모리가 감당된다.

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="300" height="88" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="170" y="81" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">순방향 · 오른쪽부터 곱</text><text x="170" y="96" text-anchor="middle" font-size="10" fill="#D6455D">중간이 큰 행렬  입력 차원에 비례</text>
<rect x="360" y="40" width="300" height="88" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="81" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">역방향 · 왼쪽부터 곱</text><text x="510" y="96" text-anchor="middle" font-size="10" fill="#166B3A">중간이 항상 행벡터  출력 차원에 비례</text>
<text x="340" y="154" text-anchor="middle" font-size="11" fill="#22303C">행벡터 × 행렬 → 다시 행벡터 · 끝까지 벡터로 유지</text>
<text x="340" y="178" text-anchor="middle" font-size="10.5" fill="#166B3A">손실은 스칼라 하나 · 파라미터는 억 개 → 왼쪽부터 곱하는 것이 역전파</text>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">결과는 같은데 비용이 다르다. 행렬곱 순서 문제가 그대로 재등장한다</text>
</svg>
<figcaption>역전파는 새 알고리즘이 아니라 연쇄법칙을 왼쪽부터 곱는 것이다. 출력이 손실 스칼라이므로 왼쪽부터 곱하면 중간 결과가 항상 행벡터로 남는다. 파라미터가 1억 개여도 메모리가 버틴다. 순방향은 입력 쪽에서 큰 행렬을 끌고 가므로 딥러닝에서는 쓰이지 않는다.</figcaption>
</figure>



$$\underbrace{\underbrace{(1\times n_L)}_{\text{행벡터}}(n_L\times n_{L-1})}_{1\times n_{L-1}} \cdots$$

> **역전파는 새로운 알고리즘이 아니라 "연쇄법칙을 오른쪽이 아니라 왼쪽부터 곱하는 것"이다.** 3장에서 본 "행렬곱 순서가 비용을 750배 바꾼다"와 정확히 같은 이야기다.

그래서 실제 구현은 야코비 행렬 $J$ 를 메모리에 만들지 않고, 왼쪽에서 오는 행벡터 $\mathbf{v}$ 에 대해 $\mathbf{v}^TJ$ 만 바로 계산하는 함수를 층마다 갖는다. 이를 **벡터-야코비 곱(VJP)** 이라 하며, 자동미분 프레임워크가 각 연산에 대해 미리 준비해 두는 것이 정확히 이 함수다.

## 음함수 미분

**음함수(implicit function)** 란 $y=f(x)$ 처럼 $y$ 를 대놓고 풀어 쓴 것이 아니라, $x^2+y^2=1$ 처럼 관계식으로만 묶여 있는 함수를 말한다. 풀어 쓸 수 없어도 미분은 할 수 있다. $F(x,y)=0$ 이 $y$ 를 $x$ 의 함수로 정의할 때

$$\frac{dy}{dx}=-\frac{F_x}{F_y} \qquad (F_y \ne 0)$$

**유도**: 양변을 $x$ 로 미분하면 $F_x + F_y\frac{dy}{dx}=0$.

3변수 $F(x,y,z)=0$ 이면

$$\frac{\partial z}{\partial x}=-\frac{F_x}{F_z}, \qquad \frac{\partial z}{\partial y}=-\frac{F_y}{F_z}$$

### 음함수 정리

$F_y(\mathbf{p})\ne0$ 이면 $\mathbf{p}$ 근방에서 $F(x,y)=0$ 이 실제로 $y=g(x)$ 를 정의하고, $g$ 는 미분가능하다.

**조건이 붙는 이유**: $x^2+y^2=1$ 에서 $(1,0)$ 은 $F_y=2y=0$ 이라 그 점 근방에서 $y$ 를 $x$ 의 함수로 쓸 수 없다(수직 접선).

그 점에서 원은 세로로 서 있어 $x$ 하나에 $y$ 가 두 개 대응하거나 아예 없기 때문이다. 일반화하면 **$J$ 가 가역이면 국소적으로 풀 수 있다**. 여기서 **국소적(locally)** 이란 그 점 아주 가까운 범위에서만 보장된다는 뜻이다. 이것이 뉴턴법이 수렴하는 조건이기도 하다.

## 역함수 정리

$\mathbf{F}:\mathbb{R}^n\to\mathbb{R}^n$ 이 $C^1$ 이고 $\det J_\mathbf{F}(\mathbf{a})\ne0$ 이면, $\mathbf{a}$ 근방에서 $\mathbf{F}$ 는 **국소적으로 가역**이고

$$J_{\mathbf{F}^{-1}}(\mathbf{F}(\mathbf{a})) = \left[J_\mathbf{F}(\mathbf{a})\right]^{-1}$$

**역함수의 야코비안 = 야코비안의 역행렬.** 1변수 $\frac{dx}{dy}=1/\frac{dy}{dx}$ 의 자연스러운 확장이다.

> **"국소적"이 중요하다.** $\mathbf{F}(x,y)=(e^x\cos y, e^x\sin y)$ 는 모든 점에서 $\det J\ne0$ 이지만 $y$ 방향으로 $2\pi$ 주기라 전역적으로는 일대일이 아니다.

## 야코비안 행렬식의 세 가지 용도

### ① 부피 배율 — 변수변환

$$\iint f\,dx\,dy = \iint f\left|\det J\right|du\,dv$$

극좌표의 $r$, 구면좌표의 $\rho^2\sin\phi$ 가 여기서 나온다. 6장에서 자세히 다룬다.

### ② 확률밀도 변환

$$p_Y(\mathbf{y})=p_X(\mathbf{x})\left|\det\frac{\partial\mathbf{x}}{\partial\mathbf{y}}\right|$$

정규화 흐름(normalizing flow) 모델이 "야코비안 행렬식을 싸게 계산할 수 있는 변환"만 골라 쓰는 이유다.

### ③ 국소 가역성 판정

$\det J\ne0$ ⟺ 국소적으로 일대일. 로봇 팔에서 $J$ 는 "관절을 돌리면 손끝이 어느 방향으로 움직이는가"를 나타내는데, $\det J=0$ 인 자세를 **특이점(singularity)** 이라 한다. 팔을 곧게 편 자세가 대표적이며, 그 자세에서는 어떻게 관절을 돌려도 손끝이 특정 방향으로는 움직이지 않는다. 반대로 그 방향으로 조금이라도 가려면 관절 속도가 무한대로 필요해져 제어가 폭주한다.

## 정리

- 야코비 행렬 = **다변수 미분의 행렬 표현**. $i$행이 $F_i$ 의 기울기.
- 연쇄법칙 = **야코비안의 행렬곱** $J_{F\circ G}=J_FJ_G$.
- 스칼라 형태는 "모든 경로의 기여를 더한다"로 기억한다.
- **역전파 = 연쇄법칙을 왼쪽부터 곱하기.** 출력이 스칼라라 중간 결과가 항상 벡터로 유지된다.
- 음함수 정리 / 역함수 정리: $\det J\ne0$ 이면 **국소적으로** 풀 수 있고 가역이다.
- $\det J$ 의 용도: 부피 배율(변수변환) · 확률밀도 변환 · 특이점 판정.
- 음함수 정리: $F_y\ne0$ 이어야 $y$ 를 $x$ 의 함수로 쓸 수 있다. 수직 접선이 반례다.
- $\det J=0$ 인 자세가 로봇의 특이점이다. 그 방향으로는 관절 속도가 폭주한다.
