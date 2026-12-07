---
id: mc-extrema
title: "극값과 임계점 판정"
level: core
minutes: 36
tags: ["극값", "헤시안", "안장점"]
prereq: [mc-gradient]
summary: "1계 조건으로 후보를 찾고 2계 조건으로 판정한다"
---

> 1변수에서 $f'=0$ 으로 후보를 찾고 $f''$ 부호로 판정했다. 다변수에서는 $\nabla f=\mathbf{0}$ 으로 후보를 찾고 **헤시안의 고유값 부호**로 판정한다. 선형대수의 이차형식이 그대로 도구가 된다.

## 1계 필요조건

$f$ 가 미분가능하고 $\mathbf{a}$ 가 **내부점**에서 극값을 가지면

$$\nabla f(\mathbf{a})=\mathbf{0}$$

이런 점을 **임계점(critical point)** 이라 한다.

> **주의 두 가지**
> ① **필요조건**일 뿐이다. 여기서 필요조건이란 "극값이면 반드시 이렇다"이지 "이러면 반드시 극값이다"가 아니라는 뜻이다. 실제로 임계점이 극값이 아닐 수 있다(안장점).
> ② **내부점**에서만 성립한다. 경계에서는 더 나아갈 수 없으니 기울기가 0 이 아니어도 그 자리가 최댓값일 수 있다. 언덕 중턱에서 담장을 만나 멈춘 상황을 생각하면 된다.

미분 불가능한 점도 후보다. $f(x,y)=\sqrt{x^2+y^2}$ 는 원점에서 최소지만 기울기가 정의되지 않는다.

## 2계 판정 — 헤시안

$$H=\begin{bmatrix} f_{xx} & f_{xy}\\ f_{yx} & f_{yy}\end{bmatrix}$$

클레로 정리로 대칭이므로 고유값이 실수이고 직교 대각화된다.

테일러 전개:

$$f(\mathbf{a}+\mathbf{h})\approx f(\mathbf{a})+\underbrace{\nabla f\cdot\mathbf{h}}_{=0}+\frac12\mathbf{h}^TH\mathbf{h}$$

**임계점 근처에서 함수는 이차형식으로 근사**되므로, 이차형식의 부호가 곧 극값의 성격이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="44" width="140" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="90" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">양정치 λ&gt;0</text><text x="90" y="91" text-anchor="middle" font-size="10" fill="#166B3A">극소 · 그릇</text><rect x="188" y="44" width="140" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="258" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">음정치 λ&lt;0</text><text x="258" y="91" text-anchor="middle" font-size="10" fill="#3D4A8C">극대 · 언덕</text><rect x="356" y="44" width="140" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="426" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">부정부호 혼재</text><text x="426" y="91" text-anchor="middle" font-size="10" fill="#D6455D">안장 · 말안장</text><rect x="524" y="44" width="140" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="594" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">0 포함</text><text x="594" y="91" text-anchor="middle" font-size="10" fill="#8A4B12">판정 불가</text>
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">임계점 근처 f ≈ 상수 + ½ hᵀ H h</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">2변수 지름길  D=det H=fₓₓfᵧᵧ−fₓᵧ²</text>
<text x="340" y="162" text-anchor="middle" font-size="10.5" fill="#5E6B78">D&gt;0 이고 fₓₓ&gt;0 극소 · D&gt;0 이고 fₓₓ&lt;0 극대 · D&lt;0 무조건 안장 · D=0 고차항</text>
<text x="340" y="184" text-anchor="middle" font-size="10.5" fill="#8A4B12">D=λ₁λ₂ 라서 부호가 다르면 고유값을 안 구해 도 안다</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">∇f=0 은 필요조건일 뿐 · 경계·미분 불가능점도 후보다</text>
</svg>
<figcaption>2계 판정은 헤시안 고유값 부호다. 임계점에서 1차 항이 사라져 함수가 이차형식이 되므로, 양정치는 극소, 음정치는 극대, 부호가 섞이면 안장이다. 2변수는 판별식 D만 보면 되고 D&lt;0 이면 무조건 안장이다. D=0 이면 x⁴+y⁴(극소)와 x⁴−y⁴(안장)처럼 고차항을 봐야 한다.</figcaption>
</figure>



| 헤시안 | 판정 |
|---|---|
| 양정치 (모든 $\lambda>0$) | **극소** |
| 음정치 (모든 $\lambda<0$) | **극대** |
| 부정부호 (부호 혼재) | **안장점** |
| 반정치 (0 포함) | **판정 불가** — 고차항 필요 |

### 2변수 빠른 판정

$$D = \det H = f_{xx}f_{yy}-f_{xy}^2$$

이 값을 **판별식(discriminant)** 이라 한다.

| 조건 | 결론 |
|---|---|
| $D>0$, $f_{xx}>0$ | 극소 |
| $D>0$, $f_{xx}<0$ | 극대 |
| $D<0$ | **안장점** |
| $D=0$ | 판정 불가 |

$D=\lambda_1\lambda_2$ 이므로 $D<0$ 이면 부호가 다르다는 뜻이다. 고유값을 구하지 않아도 된다.

### 예제

$$f(x,y)=x^3-3xy+y^3$$

$$\nabla f = (3x^2-3y,\ -3x+3y^2)=\mathbf{0} \implies y=x^2,\ x=y^2$$

$x=x^4$ 이므로 $x=0$ 또는 $x=1$. 임계점은 $(0,0)$, $(1,1)$.

$$H=\begin{bmatrix}6x & -3\\ -3 & 6y\end{bmatrix}$$

- $(0,0)$: $D=0-9=-9<0$ → **안장점**
- $(1,1)$: $D=36-9=27>0$, $f_{xx}=6>0$ → **극소점**

### 판정 불가일 때

$D=0$ 이면 이차 근사로는 알 수 없고 더 높은 차수를 봐야 한다.

- $f=x^4+y^4$: 원점에서 극소
- $f=x^4-y^4$: 원점에서 안장점
- $f=x^2y$: 원점에서 안장 (경로에 따라 부호가 다름)

세 함수 모두 원점에서 $H=0$ 이다. 이럴 때는 특정 경로를 따라 함수값 부호를 직접 확인하는 것이 실용적이다.

## 고차원에서는 안장점이 지배한다

$n$차원 임계점에서 헤시안 고유값 $n$개의 부호가 모두 같아야 극값이다. 부호가 무작위라면 그 확률은 $2\cdot2^{-n}$ 이다.

$n=1000$ 이면 사실상 0. **딥러닝에서 만나는 임계점은 거의 전부 안장점**이라는 관찰이 여기서 나온다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">극소가 되려면 고유값 n개가 전부 양수</text>
<rect x="40" y="48" width="180" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="130" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">극소 확률</text><text x="130" y="95" text-anchor="middle" font-size="10" fill="#166B3A">≈ 2⁻ⁿ</text>
<rect x="250" y="48" width="180" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="340" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">안장 확률</text><text x="340" y="95" text-anchor="middle" font-size="10" fill="#D6455D">≈ 1 − 2⁻ⁿ</text>
<rect x="460" y="48" width="180" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="550" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">n=1000</text><text x="550" y="95" text-anchor="middle" font-size="10" fill="#8A4B12">극소 ≈ 0</text>
<text x="340" y="146" text-anchor="middle" font-size="11" fill="#22303C">음수 고유값 방향으로는 계속 내려갈 길이 열려 있다</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#5E6B78">순수 경사하강은 기울기가 거의 0 이라 안장 근처에서 매우 느리다</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#166B3A">SGD 잡음이 오히려 탈출을 돕는다 — 평평한 자리에 머물지 못하고 밀려 난다</text>
</svg>
<figcaption>고차원에서는 안장점이 지배한다. 고유값 부호가 무작위면 전부 양수일 확률은 2⁻ⁿ 이라 n=1000 이면 사실상 0 이다. 안장은 국소최소와 달리 음의 곡률 방향으로 탈출할 수 있지만, 기울기 신호가 약해 순수 경사하강은 그 앞에서 멈춘 듯 느려진다. SGD의 잡음이 그 정체를 깨는 이유다.</figcaption>
</figure>



- 안장점은 국소최소와 달리 **탈출 가능**하다. 고유값이 음수인 방향, 즉 **음의 곡률** 방향으로는 계속 내려갈 길이 열려 있기 때문이다
- 다만 순수 경사하강은 안장점 근처에서 **매우 느려진다**. 기울기 자체가 거의 0 이라 어느 쪽으로 가야 할지 신호가 약하기 때문이다
- **SGD**(전체 데이터가 아니라 무작위로 뽑은 일부만 보고 기울기를 계산하는 방식)의 잡음이 오히려 탈출을 돕는다. 매번 방향이 조금씩 흔들리므로 평평한 자리에 머물지 못하고 밀려나기 때문이다

## 전역 최댓값·최솟값 찾기

**컴팩트 영역**(닫혀 있고 유계) 위의 연속함수는 최대·최소를 반드시 가진다. 절차는 세 단계다.

1. **내부 임계점**: $\nabla f=\mathbf{0}$ 인 점 + 미분 불가능한 점
2. **경계**: 경계를 매개화하거나 라그랑주 승수로 처리
3. 후보들의 **함수값을 전부 비교**

경계 처리를 빠뜨리는 것이 가장 흔한 실수다. 예를 들어 원판 $x^2+y^2\le1$ 위의 최댓값을 찾을 때, 내부 임계점만 보면 경계 원 위의 값을 놓친다.

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcx3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mcx3r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">컴팩트 영역 = 내부 임계점 + 경계 전부 비교</text>
<circle cx="340" cy="118" r="70" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/>
<circle cx="340" cy="118" r="4" fill="#3D4A8C"/>
<text x="352" y="104" font-size="11" fill="#3D4A8C">내부 ∇f=0</text>
<circle cx="400" cy="70" r="5" fill="#D6455D"/>
<text x="410" y="66" font-size="11" fill="#D6455D">경계 후보</text>
<circle cx="278" cy="150" r="5" fill="#D6455D"/>
<text x="198" y="168" font-size="11" fill="#D6455D">경계 후보</text>
<text x="340" y="208" text-anchor="middle" font-size="11" fill="#22303C">원판 위에서 내부만 보면 원 둘레의 최댓값을 놓친다</text>
<text x="190" y="118" font-size="10.5" fill="#166B3A">실행가능</text>
</svg>
<figcaption>전역 최적은 세 단계다. 내부 임계점(기울기 0 + 미분 불가능점), 경계(매개화 또는 라그랑주), 후보 함수값 비교. 경계 처리를 빠뜨리는 것이 가장 흔한 실수다. 컴팩트(닫힘+유계)가 아니면 최댓값이 존재하지 않을 수도 있다.</figcaption>
</figure>



## 볼록성 — 국소가 전역이 되는 조건

**볼록(convex)** 이란 그래프 위의 두 점을 이은 선분이 항상 그래프보다 위에 있다는 뜻이다. 즉 어디를 봐도 아래로 열린 그릇 모양이라 움푹 팬 곳이 여럿일 수 없다. 그래서

$$\text{국소 최소} = \text{전역 최소}$$

판정: 정의역이 **볼록집합**(두 점을 이은 선분이 집합을 벗어나지 않는 집합)이고 **모든 점에서 헤시안이 양반정치**($H\succeq0$, 어느 방향으로도 아래로 휘지 않음)이면 볼록이다.

| 함수 | 볼록성 |
|---|---|
| 선형 $\mathbf{a}^T\mathbf{x}+b$ | 볼록이면서 **오목**(볼록의 반대, 위로 열린 모양). 직선은 양쪽 조건을 모두 만족한다 |
| 이차 $\mathbf{x}^TA\mathbf{x}$ ($A\succeq0$) | 볼록 |
| $\|\mathbf{x}\|$ (모든 노름) | 볼록 |
| $e^{\mathbf{a}^T\mathbf{x}}$ | 볼록 |
| $-\log x$ | 볼록 |
| 로지스틱 손실 | 볼록 |
| **신경망 손실** | **비볼록** |

볼록 문제는 "임계점을 하나 찾으면 끝"이지만, 비볼록은 그렇지 않다. 최적화 이론 과목에서 본격적으로 다룬다.

## 실무 감각 — 최적화 진단

| 증상 | 원인 | 대응 |
|---|---|---|
| 손실이 진동 | 학습률 과대 ($\alpha>2/L$) | 학습률 감소, 스케줄러 |
| 손실이 정체, 기울기 작음 | 안장점 또는 평탄 영역 | 모멘텀, 재시작, 잡음 주입 |
| 손실이 느리게 감소 | 조건수 나쁨 | 정규화, 전처리, Adam |
| 손실이 NaN | 발산·수치 불안정 | 그래디언트 클리핑, 스케일 확인 |

## 정리

- 1계 조건 $\nabla f=\mathbf{0}$ 은 **내부점에서의 필요조건**일 뿐이다.
- 2계 판정은 **헤시안 고유값 부호**. 2변수는 $D=f_{xx}f_{yy}-f_{xy}^2$ 로 즉시 판정.
- $D<0$ 이면 무조건 안장점, $D=0$ 이면 고차항 확인 필요.
- 고차원에서는 **안장점이 압도적**이며, 이는 탈출 가능하지만 수렴을 느리게 만든다.
- 컴팩트 영역의 전역 최적은 **내부 임계점 + 경계**를 모두 확인해야 한다.
- **볼록이면 국소 최소 = 전역 최소**. 판정은 $H\succeq0$.
- $D=0$ 이면 $x^4+y^4$(극소)와 $x^4-y^4$(안장)처럼 고차항이 성격을 갈라놓는다.
- 손실 진동은 학습률 과대, 정체는 안장, 느린 감소는 조건수 — 증상으로 원인을 읽는다.
