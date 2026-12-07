---
id: mc-partial-derivative
title: "편미분과 전미분"
level: basic
minutes: 38
tags: ["편미분", "미분가능성", "선형근사"]
prereq: [mc-functions]
summary: "편미분이 존재해도 미분가능하지 않을 수 있다 — 진짜 미분은 선형근사다"
---

> 편미분은 "다른 변수를 상수로 고정하고 미분"이라는 간단한 계산이다. 그런데 **편미분이 모두 존재해도 함수가 미분가능하지 않을 수 있다.** 다변수 미분의 진짜 정의는 "선형함수로 근사된다"는 것이며, 이 관점이 딥러닝의 야코비안·역전파로 곧장 이어진다.

## 편도함수

$$\frac{\partial f}{\partial x}(a,b) = \lim_{h\to0}\frac{f(a+h,b)-f(a,b)}{h}$$

**계산법**: 다른 변수를 상수 취급하고 1변수처럼 미분한다.

$$f(x,y)=x^2y+\sin(xy) \implies \begin{cases} f_x = 2xy + y\cos(xy)\\ f_y = x^2 + x\cos(xy)\end{cases}$$

기호 $\partial$ 는 "여러 변수 중 이것 하나에 대해서만"이라는 표시로, 1변수의 $d$ 와 구분해 쓴다.

**기하적 의미**: $f_x(a,b)$ 는 곡면을 $y=b$ 라는 벽으로 잘랐을 때 드러나는 단면 곡선의 접선 기울기다. 산비탈에서 정확히 동쪽만 바라보고 잰 경사에 해당하며, **좌표축 방향의 변화율**만 알려 준다.

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcp1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="mcp1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="mcp1b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker></defs>
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">편미분 = 한 축으로만 자른 단면의 접선 기울기</text>
<path d="M80,160 C 160,40 280,40 360,160" fill="none" stroke="#3D4A8C" stroke-width="2"/>
<path d="M200,160 C 280,70 400,70 500,160" fill="none" stroke="#3D4A8C" stroke-width="1.4" opacity="0.45"/>
<path d="M320,160 C 400,90 520,90 600,160" fill="none" stroke="#3D4A8C" stroke-width="1.4" opacity="0.35"/>
<rect x="248" y="48" width="8" height="128" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.2"/>
<text x="268" y="64" font-size="11" fill="#D6455D">y=b 벽</text>
<line x1="180" y1="128" x2="340" y2="72" stroke="#D6455D" stroke-width="2.2" marker-end="url(#mcp1r)"/>
<circle cx="252" cy="100" r="4" fill="#22303C"/>
<text x="340" y="80" font-size="12" fill="#D6455D">기울기 = fₓ</text>
<text x="340" y="188" text-anchor="middle" font-size="11" fill="#22303C">동쪽만 보고 잰 경사 — 다른 방향의 변화율은 알려 주지 않는다</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">fᵧ 는 x=a 벽으로 자른 단면. 두 축만으로는 산 전체를 모른다</text>
</svg>
<figcaption>편미분의 기하. fₓ(a,b) 는 곡면을 y=b 벽으로 잘랐을 때 드러나는 곡선에 그은 접선 기울기다. 산비탈에서 동쪽만 보고 잰 경사와 같다. 축 방향 두 개의 변화율만 알 뿐, 대각선 등 나머지 무한히 많은 방향은 편미분이 말해 주지 않는다.</figcaption>
</figure>



## 편미분만으로는 부족하다

$$f(x,y)=\begin{cases}\dfrac{xy}{x^2+y^2} & (x,y)\ne(0,0)\\ 0 & (x,y)=(0,0)\end{cases}$$

원점에서:

- $f_x(0,0)=\lim_{h\to0}\dfrac{f(h,0)-0}{h}=\lim\dfrac{0}{h}=0$
- $f_y(0,0)=0$ (대칭)

**두 편미분이 모두 존재하고 0이다.** 그런데 앞 레슨에서 봤듯 이 함수는 원점에서 **극한조차 없어 연속이 아니다.**

> **핵심**: 편미분은 축 방향 두 개만 본다. 나머지 무한히 많은 방향에서 무슨 일이 벌어지는지 전혀 모른다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcp2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mcp2r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<line x1="270" y1="115" x2="410" y2="115" stroke="#9AAAB8"/><line x1="340" y1="185" x2="340" y2="45" stroke="#9AAAB8"/>
<circle cx="340" cy="115" r="4" fill="#22303C"/>
<line x1="268" y1="115" x2="412" y2="115" stroke="#1F8A4C" stroke-width="2.4"/>
<line x1="340" y1="45" x2="340" y2="185" stroke="#1F8A4C" stroke-width="2.4"/>
<text x="420" y="112" font-size="11" fill="#166B3A">축 · f_x=f_y=0</text>
<line x1="278" y1="53" x2="402" y2="177" stroke="#D6455D" stroke-width="2.2" stroke-dasharray="6 4" marker-end="url(#mcp2r)"/>
<line x1="278" y1="177" x2="402" y2="53" stroke="#D6455D" stroke-width="2.2" stroke-dasharray="6 4"/>
<text x="410" y="48" font-size="11" fill="#D6455D">대각 · 극한 없음</text>
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">편미분이 있어도 연속이 아닐 수 있다</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">xy/(x²+y²) : 축에서는 0 인데 원점 극한이 없어 연속조차 아니다</text>
</svg>
<figcaption>편미분만으로는 부족하다. xy/(x²+y²) 는 원점에서 두 편미분이 모두 0 이지만, 대각선 경로의 값이 달라 극한 자체가 없다. 1변수의 “미분가능 ⇒ 연속”이 다변수에서는 편미분 존재만으로 성립하지 않는다. 축 두 개만 본 것이 원인이다.</figcaption>
</figure>



1변수에서 "미분가능 ⟹ 연속"이었던 함의가 다변수에서는 **편미분 존재만으로는 성립하지 않는다.**

## 진짜 미분 — 선형근사

$f$ 가 $\mathbf{a}$ 에서 **미분가능**하다는 것은, 어떤 선형사상 $L$ 이 존재해

$$\lim_{\mathbf{h}\to\mathbf{0}}\frac{f(\mathbf{a}+\mathbf{h})-f(\mathbf{a})-L\mathbf{h}}{\|\mathbf{h}\|}=0$$

을 만족한다는 뜻이다. 분모가 $\|\mathbf{h}\|$ 라는 점이 핵심이다. 오차가 그냥 0 으로 가는 정도로는 부족하고 **거리보다 더 빨리** 0 으로 가야 한다는 요구다. 그래야 확대해서 볼수록 함수가 평면에 가까워진다.

$$f(\mathbf{a}+\mathbf{h}) = f(\mathbf{a}) + L\mathbf{h} + o(\|\mathbf{h}\|)$$

여기서 $o(\|\mathbf{h}\|)$(**소문자 오** 표기)는 "$\|\mathbf{h}\|$ 보다 훨씬 빨리 사라지는 나머지"를 뜻한다.

이때 $L$ 은 유일하고, 그 성분이 편도함수다.

$$L = \nabla f(\mathbf{a})^T = \begin{bmatrix} f_x & f_y & \cdots\end{bmatrix}$$

> **미분 = 최선의 선형근사.** 1변수의 $f(a+h)\approx f(a)+f'(a)h$ 가 그대로 확장된 것이다. 곡면을 **접평면**으로 대체하는 것과 같다.

### 미분가능성의 충분조건

정의를 매번 확인하는 것은 번거롭다. 실용적인 판정법:

> **편도함수들이 존재하고 그 근방에서 연속이면 미분가능하다.** 이렇게 도함수까지 연속인 함수를 **연속미분가능**, 기호로 $C^1$ 이라 한다. 위 첨자는 몇 번까지 미분해도 연속인지를 나타내며, $C^2$ 는 이계 도함수까지 연속이라는 뜻이다.

역은 성립하지 않지만, 실무에서 만나는 함수는 거의 전부 $C^1$ 이므로 이 조건으로 충분하다.

### 함의 관계 정리

$$C^1 \implies \text{미분가능} \implies \begin{cases}\text{연속}\\ \text{모든 방향도함수 존재} \implies \text{편미분 존재}\end{cases}$$

여기서 **방향도함수(directional derivative)** 란 좌표축이 아니라 임의의 방향으로 걸어갈 때의 변화율이다. 편미분은 그중 축 방향만 골라 본 특수한 경우이므로, 모든 방향도함수가 있으면 편미분은 당연히 있다.

**역방향은 어느 것도 성립하지 않는다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="48" width="148" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="90" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">C¹ 편도함수 연속</text><path d="M164,76 H184" stroke="#5E6B78" marker-end="url(#mcp3)"/><rect x="186" y="48" width="148" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="260" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">미분가능 = 선형근사</text><path d="M334,76 H354" stroke="#5E6B78" marker-end="url(#mcp3)"/><rect x="356" y="48" width="148" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="430" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">연속</text><path d="M504,76 H524" stroke="#5E6B78" marker-end="url(#mcp3)"/><rect x="526" y="48" width="148" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="600" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">모든 방향도함수</text>
<defs><marker id="mcp3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="mcp3r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="340" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">함의는 한쪽으로만 간다</text>
<path d="M95,128 L 95,148 L 563,148 L 563,128" fill="none" stroke="#D6455D" stroke-width="1.4" marker-start="url(#mcp3r)" marker-end="url(#mcp3r)"/>
<text x="340" y="170" text-anchor="middle" font-size="11" fill="#D6455D">역방향은 전부 반례가 있다</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#5E6B78">실무 판정: 편도함수가 근방에서 연속이면(C¹) 미분가능. 거의 이걸로 충분</text>
</svg>
<figcaption>다변수 미분의 함의. 편도함수가 연속(C¹)이면 미분가능하고, 미분가능이면 연속이며 모든 방향도함수가 있다. 편미분은 방향도함수의 축 방향 특례다. 화살표를 거꾸로 타는 함의는 성립하지 않는다. 실무 함수는 거의 C¹ 이라 “편도함수가 연속인가”만 보면 된다.</figcaption>
</figure>

**

## 전미분

$$df = \frac{\partial f}{\partial x}dx+\frac{\partial f}{\partial y}dy = \nabla f\cdot d\mathbf{x}$$

**오차 전파 계산**에 직접 쓰인다. 측정 오차 $\Delta x, \Delta y$ 가 결과에 미치는 영향은

$$\Delta f \approx |f_x|\Delta x + |f_y|\Delta y$$

예: 원기둥 부피 $V=\pi r^2h$ 에서

$$\frac{\Delta V}{V} \approx 2\frac{\Delta r}{r}+\frac{\Delta h}{h}$$

**반지름 오차가 2배로 증폭**된다. $r$ 이 제곱으로 들어가 있기 때문이며, 지수가 곧 **상대오차**(값 대비 오차의 비율) 의 가중치가 된다. 그래서 정밀하게 재야 할 양이 무엇인지가 식만 보고 결정된다 — 실험 설계의 기본 감각이다.

## 접평면과 선형화

$z=f(x,y)$ 의 $(a,b)$ 에서의 접평면:

$$z = f(a,b)+f_x(a,b)(x-a)+f_y(a,b)(y-b)$$

등위면 $F(x,y,z)=c$ 의 접평면은 기울기가 **법선벡터**(그 면에 수직인 벡터)다. 면 위에서 움직이면 함수값이 변하지 않으므로, 그 방향과 기울기의 내적이 0 이 되기 때문이다.

$$\nabla F(\mathbf{p})\cdot(\mathbf{x}-\mathbf{p})=0$$

**선형화(linearization)** 란 곡면을 접평면으로, 굽은 함수를 직선으로 바꿔치기해 다루기 쉬운 문제로 만드는 것이며 공학의 핵심 도구다. 비선형 시스템 $\dot{\mathbf{x}}=\mathbf{f}(\mathbf{x})$ 를 **평형점**(변화가 멈추는 점) 근처에서

$$\dot{\mathbf{x}} \approx J\,\delta\mathbf{x}$$

로 바꾸면 선형대수(고유값)로 안정성을 판정할 수 있다. 동역학과 제어에서 반복해서 만난다.

## 고계 편미분과 클레로 정리

$$f_{xy}=\frac{\partial}{\partial y}\left(\frac{\partial f}{\partial x}\right), \qquad f_{yx}=\frac{\partial}{\partial x}\left(\frac{\partial f}{\partial y}\right)$$

**클레로(슈바르츠) 정리**: $f_{xy}$ 와 $f_{yx}$ 가 연속이면

$$f_{xy}=f_{yx}$$

**미분 순서를 바꿔도 된다.**

이 정리의 귀결이 크다.

- **헤시안**(이계 편도함수를 모아 놓은 행렬)이 대칭행렬이 된다 → 고유값이 실수라는 스펙트럼 정리를 쓸 수 있고 → 극값 판정이 가능해진다
- 벡터장이 **보존장**(어떤 함수의 기울기로 쓸 수 있는 장, 즉 위치에너지가 존재하는 장)일 조건 $\partial_y P = \partial_x Q$ 의 근거
- 열역학의 맥스웰 관계식 — 서로 달라 보이는 물리량의 편미분들이 같다는 관계도 결국 "미분 순서를 바꿔도 된다"에서 나온다

$$H = \begin{bmatrix} f_{xx} & f_{xy}\\ f_{yx} & f_{yy}\end{bmatrix} = H^T$$

> 선형대수에서 "대칭행렬이 왜 그렇게 자주 나오는가"의 답 하나가 여기 있다. **이계 도함수는 구조적으로 대칭이다.**

### 반례 (연속 조건이 필요한 이유)

$$f(x,y)=\frac{xy(x^2-y^2)}{x^2+y^2}$$

는 원점에서 $f_{xy}(0,0)=-1 \ne 1 = f_{yx}(0,0)$ 이다. 이계 편도함수가 원점에서 연속이 아니기 때문이다. 실무에서는 거의 만나지 않지만, 정리에 조건이 붙는 이유를 보여준다.

## 정리

- 편미분 = 다른 변수 고정, **축 방향 변화율만** 본다.
- **편미분 존재 ⇏ 연속 ⇏ 미분가능.** 다변수에서 함의가 끊긴다.
- 진짜 미분 = **선형근사**: $f(\mathbf{a}+\mathbf{h})=f(\mathbf{a})+\nabla f\cdot\mathbf{h}+o(\|\mathbf{h}\|)$.
- 실용 판정: **편도함수가 연속($C^1$)이면 미분가능**.
- 전미분은 오차 전파 계산에 그대로 쓰인다 (지수 = 상대오차 가중치).
- **클레로 정리 → 헤시안이 대칭** → 극값 판정에 스펙트럼 정리를 쓸 수 있다.
- 접평면은 선형근사를 기하로 쓴 것이고, 평형점 근처 선형화가 공학의 기본 도구다.
- 클레로가 깨지는 반례는 이계가 불연속일 때뿐이다. 실무 함수의 헤시안은 거의 항상 대칭이다.
