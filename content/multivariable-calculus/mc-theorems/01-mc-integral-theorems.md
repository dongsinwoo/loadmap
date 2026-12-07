---
id: mc-integral-theorems
title: "그린 · 스토크스 · 발산 정리"
level: advanced
minutes: 38
tags: ["그린정리", "스토크스정리", "발산정리"]
prereq: [mc-line-integral, mc-multiple-integral]
summary: "세 정리는 사실 하나다 — 안쪽의 미분 총합 = 경계에서의 값"
---

> 그린·스토크스·발산 정리는 따로 외울 것이 아니다. 셋 다 **"영역 내부의 미분을 다 더하면 경계에서의 값만 남는다"** 는 한 가지 원리의 차원별 표현이고, 1변수 미적분학의 기본정리가 그 원형이다.

## 통합 원리

$$\int_\Omega d\omega = \oint_{\partial\Omega}\omega$$

(일반화된 스토크스 정리)

| 차원 | 정리 | 내부 | 경계 |
|---|---|---|---|
| 1D | 미적분학 기본정리 | $\int_a^b f'dx$ | $f(b)-f(a)$ |
| 2D | **그린 정리** | 평면 영역의 회전 | 경계 곡선의 순환 |
| 3D 곡면 | **스토크스 정리** | 곡면의 회전 | 경계 곡선의 순환 |
| 3D 입체 | **발산 정리** | 입체의 발산 | 경계 곡면의 유량 |

여기서 $\partial\Omega$ 는 영역 $\Omega$ 의 **경계**를 나타내는 기호다(편미분의 $\partial$ 와 모양만 같을 뿐 다른 뜻이다). **"안쪽에서 상쇄되고 경계만 남는다"** 가 공통 증명 아이디어인데, 영역을 잘게 쪼개 각 조각에 정리를 적용하면 이웃한 두 조각이 맞닿은 면을 서로 반대 방향으로 지나가므로 그 기여가 지워지고, 맞닿을 짝이 없는 바깥 경계만 살아남기 때문이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="44" width="140" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">1D 기본정리</text><text x="90" y="91" text-anchor="middle" font-size="10" fill="#22303C">끝점 f(b)−f(a)</text><rect x="188" y="44" width="140" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="258" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">그린 2D</text><text x="258" y="91" text-anchor="middle" font-size="10" fill="#3D4A8C">경계 순환</text><rect x="356" y="44" width="140" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="426" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">스토크스 곡면</text><text x="426" y="91" text-anchor="middle" font-size="10" fill="#166B3A">경계 순환</text><rect x="524" y="44" width="140" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="594" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">발산 입체</text><text x="594" y="91" text-anchor="middle" font-size="10" fill="#8A4B12">경계 유량</text>
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">∫_Ω dω = ∮_∂Ω ω  · 안쪽은 상쇄되고 경계만 남는다</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">조각을 맞대면 공유 변은 반대 방향으로 지나가 지워진다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">세 정리는 외울 목록이 아니라 미적분학 기본정리의 차원별 얼굴</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">물리 법칙의 적분형 ↔ 미분형을 오가는 다리가 이것이다</text>
</svg>
<figcaption>통합 원리. 그린·스토크스·발산은 모두 “내부의 미분을 다 더하면 경계의 값만 남는다”는 한 문장이다. 영역을 잘게 쪼개면 이웃 조각이 맞닿은 면을 서로 반대로 지나가 상쇄되고, 짝이 없는 바깥 경계만 살아남는다. 1변수 ∫f′=f(b)−f(a) 가 그 원형이다.</figcaption>
</figure>



## 그린 정리 (2D)

$C$ 가 영역 $D$ 의 경계이고 **반시계 방향**(양의 방향)일 때

$$\oint_C P\,dx+Q\,dy=\iint_D\left(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)dA$$

우변의 $Q_x-P_y$ 가 2D 에서의 **회전(curl)**, 즉 그 점에 작은 바람개비를 두었을 때 돌아가는 정도다. 좌변의 $\oint$ 는 닫힌 경로를 한 바퀴 도는 적분이고 이를 **순환(circulation)** 이라 한다. 정리의 내용은 "안쪽 곳곳의 작은 소용돌이를 전부 더하면 바깥을 한 바퀴 도는 순환이 된다"는 것이다.

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mth2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">작은 소용돌이를 다 더하면 바깥 순환</text>
<rect x="160" y="50" width="90" height="70" fill="#E4E8F8" stroke="#C9D3F0"/><path d="M219,75 A16,16 0 1 1 218.2,73.8" fill="none" stroke="#3D4A8C" stroke-width="1.4" marker-end="url(#mth2)"/><rect x="160" y="120" width="90" height="70" fill="#E4E8F8" stroke="#C9D3F0"/><path d="M219,145 A16,16 0 1 1 218.2,143.8" fill="none" stroke="#3D4A8C" stroke-width="1.4" marker-end="url(#mth2)"/><rect x="250" y="50" width="90" height="70" fill="#E4E8F8" stroke="#C9D3F0"/><path d="M309,75 A16,16 0 1 1 308.2,73.8" fill="none" stroke="#3D4A8C" stroke-width="1.4" marker-end="url(#mth2)"/><rect x="250" y="120" width="90" height="70" fill="#E4E8F8" stroke="#C9D3F0"/><path d="M309,145 A16,16 0 1 1 308.2,143.8" fill="none" stroke="#3D4A8C" stroke-width="1.4" marker-end="url(#mth2)"/>
<rect x="160" y="50" width="180" height="140" fill="none" stroke="#1F8A4C" stroke-width="2.6"/>
<text x="480" y="90" font-size="11" fill="#3D4A8C">안쪽 변은 상쇄</text>
<text x="480" y="112" font-size="11" fill="#166B3A">초록 = 살아남은 경계</text>
<text x="480" y="140" font-size="11" fill="#22303C">∮ Pdx+Qdy</text>
<text x="480" y="162" font-size="11" fill="#22303C">= ∬ (Qₓ−Pᵧ) dA</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">넓이 공식 A=½∮(x dy−y dx) · 신발끈 공식의 원형</text>
</svg>
<figcaption>그린 정리. 평면 각 점의 작은 회전 Qₓ−Pᵧ 를 다 더하면 경계를 한 바퀴 도는 순환이 된다. 격자 내부의 변은 양쪽으로 지나가 지워지고 바깥만 남는다. 보존장이면 우변이 0 이라 닫힌 경로 적분이 0 이다. P=−y/2, Q=x/2 로 두면 테두리만 훑어 넓이를 구하는 공식이 나온다.</figcaption>
</figure>



### 즉시 나오는 결과

$\mathbf{F}$ 가 보존장이면 $Q_x-P_y=0$ 이므로 $\oint=0$. 앞 레슨의 "닫힌 경로 적분 0"이 그린 정리의 특수한 경우다.

### 넓이 공식

$P=-y/2$, $Q=x/2$ 로 두면 $Q_x-P_y=1$ 이므로

$$A=\frac12\oint_C(x\,dy-y\,dx)$$

**안을 들여다보지 않고 테두리만 훑어서 넓이를 구한다.** 지도 위 도형의 둘레를 따라 바늘을 굴리면 면적이 나오는 **플래니미터(구적기)** 라는 기계가 이 원리로 작동했고, 컴퓨터 그래픽스에서 다각형 넓이를 구하는 **신발끈 공식**(꼭짓점 좌표를 엇갈려 곱한다고 해서 붙은 이름)도 이 식의 이산 버전이다.

$$A=\frac12\left|\sum_i (x_iy_{i+1}-x_{i+1}y_i)\right|$$

## 스토크스 정리 (3D)

$$\oint_{\partial S}\mathbf{F}\cdot d\mathbf{r}=\iint_S(\nabla\times\mathbf{F})\cdot\mathbf{n}\,dS$$

**경계 곡선을 따라 한 일 = 곡면을 통과하는 회전의 유량.** 여기서 $\mathbf{n}$ 은 곡면에 수직인 단위법선벡터이고, $(\nabla\times\mathbf{F})\cdot\mathbf{n}$ 은 그 소용돌이 중 곡면을 뚫고 나가는 성분만 골라낸 것이다. 이렇게 어떤 양이 면을 얼마나 통과하는지를 잰 적분을 **유량(flux)** 이라 한다.

그린 정리를 평면에서 곡면으로 올린 것이다($S$ 가 평면이면 그린 정리).

### 방향 규칙 — 오른손 법칙

경계 곡선의 방향과 법선 $\mathbf{n}$ 의 방향은 오른손 법칙으로 맞춰야 한다. 오른손 엄지가 $\mathbf{n}$, 나머지 손가락이 경계 진행 방향이다. **부호 실수의 대부분이 여기서 나온다.**

### 핵심 통찰 — 곡면은 아무거나 잡아도 된다

우변은 **경계가 같은 어떤 곡면을 잡아도 값이 같다.** 철사 고리를 비눗물에 담갔을 때 막이 평평하게 펴지든 불룩하게 부풀든, 그 막을 통과하는 회전의 유량은 똑같다는 뜻이다.

$\nabla\cdot(\nabla\times\mathbf{F})=0$ 이므로 두 곡면 사이에 갇힌 입체에 발산 정리를 적용하면 차이가 0이기 때문이다. **계산하기 쉬운 곡면을 고르면 된다**는 실용적 자유를 준다.

### 물리 — 패러데이 법칙

$$\oint_C\mathbf{E}\cdot d\mathbf{r}=-\frac{d}{dt}\iint_S\mathbf{B}\cdot d\mathbf{S}$$

"자기장이 변하면 그 둘레에 전압이 생긴다"는 발전기의 원리인데, 좌변은 고리를 따라 잰 기전력이고 우변은 고리를 통과하는 자속의 변화율이다. 이 **적분형**과 각 점에서의 진술인 **미분형**($\nabla\times\mathbf{E}=-\partial_t\mathbf{B}$)이 스토크스 정리로 연결된다. **맥스웰 방정식이 두 가지 모습으로 쓰이면서도 같은 내용인 이유**가 이 정리다.

## 발산 정리 (가우스 정리)

$$\oiint_{\partial E}\mathbf{F}\cdot\mathbf{n}\,dS=\iiint_E(\nabla\cdot\mathbf{F})\,dV$$

**경계면을 통과해 나가는 총 유량 = 내부 샘의 총합.**

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mth3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mth3r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="340" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">나가는 총 유량 = 내부 샘의 합</text>
<rect x="220" y="58" width="240" height="112" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/>
<circle cx="300" cy="112" r="8" fill="#D6455D"/>
<circle cx="380" cy="94" r="8" fill="#D6455D"/>
<circle cx="360" cy="134" r="8" fill="#1F8A4C"/>
<text x="300" y="96" font-size="10" fill="#D6455D">샘</text>
<text x="374" y="150" font-size="10" fill="#166B3A">싱크</text>
<line x1="220" y1="114" x2="196" y2="114" stroke="#1F8A4C" stroke-width="2" marker-end="url(#mth3g)"/><line x1="460" y1="114" x2="484" y2="114" stroke="#1F8A4C" stroke-width="2" marker-end="url(#mth3g)"/><line x1="340" y1="58" x2="340" y2="42" stroke="#1F8A4C" stroke-width="2" marker-end="url(#mth3g)"/><line x1="340" y1="170" x2="340" y2="186" stroke="#1F8A4C" stroke-width="2" marker-end="url(#mth3g)"/>
<text x="340" y="200" text-anchor="middle" font-size="11" fill="#22303C">연속 방정식: 내부 감소율 = 경계로 나간 양</text>
<text x="340" y="216" text-anchor="middle" font-size="10.5" fill="#5E6B78">곡면적분이 지저분하면 발산 정리로 부피적분. F=(x,y,z) 유량 = 4πR³</text>
</svg>
<figcaption>발산 정리. 경계면을 통과해 나가는 유량은 내부 발산(샘에서 싱크를 뺀 값)의 총합이다. 질량·전하·확률이 사라지지 않고 흘러 나갈 뿐이라는 연속 방정식이 이 언어다. 곡면적분이 어려울 때 부피적분으로 바꾸면 상수가 되어 끝나는 경우가 많다. 법선은 바깥쪽이다.</figcaption>
</figure>



법선 $\mathbf{n}$ 은 **바깥쪽**으로 잡는다.

### 계산 요령

곡면적분이 어려울 때 부피적분으로 바꾸면 훨씬 쉬운 경우가 많다.

$\mathbf{F}=(x,y,z)$ 가 반지름 $R$ 인 구를 통과하는 유량:

$$\nabla\cdot\mathbf{F}=3 \implies \iiint 3\,dV=3\cdot\frac43\pi R^3=4\pi R^3$$

곡면적분으로 직접 하려면 훨씬 복잡하다.

### 물리 — 보존 법칙의 언어

$$\frac{\partial\rho}{\partial t}+\nabla\cdot(\rho\mathbf{v})=0 \qquad \text{(연속 방정식)}$$

여기서 $\rho$ 는 밀도, $\rho\mathbf{v}$ 는 흐르는 양(**플럭스**)이다. **"내부 물질의 감소율 = 경계를 통해 나간 양"**, 즉 물질은 사라지지 않고 오직 흘러 나갈 뿐이라는 질량 보존이다. 같은 형태가 전하 보존, 확률 보존(양자역학에서 입자가 어딘가에는 반드시 있다는 것), 유체역학 전반에 나타난다.

가우스 법칙 $\oiint\mathbf{E}\cdot d\mathbf{S}=Q/\epsilon_0$ 도 발산 정리로 미분형 $\nabla\cdot\mathbf{E}=\rho/\epsilon_0$ 과 연결된다.

## 세 정리 비교표

| | 그린 | 스토크스 | 발산 |
|---|---|---|---|
| 좌변 | 곡선 적분 | 곡선 적분 | 곡면 적분 |
| 우변 | 면적분 | 면적분 | 부피적분 |
| 연산자 | $Q_x-P_y$ (2D curl) | $\nabla\times\mathbf{F}$ | $\nabla\cdot\mathbf{F}$ |
| 방향 | 반시계 | 오른손 법칙 | 바깥 법선 |
| 직관 | 순환 | 순환 | 유량 |

## 문제 풀이 전략

1. **어느 쪽이 쉬운가**를 먼저 판단한다. 곡면적분이 지저분하면 발산 정리로, 선적분이 복잡하면 스토크스로 바꾼다.
2. **닫힌 경계인지** 확인한다. 닫혀 있지 않으면 뚜껑을 덮어 닫고 그 기여를 빼준다.
3. **방향 규칙**을 반드시 확인한다 (부호 실수 방지).
4. $\nabla\cdot\mathbf{F}$ 나 $\nabla\times\mathbf{F}$ 가 **0이거나 상수**면 계산이 극적으로 쉬워진다.

## 왜 배우는가 — 미분형과 적분형

물리 법칙은 두 형태로 쓸 수 있다.

| 적분형 | 미분형 |
|---|---|
| 유한한 영역에 대한 진술 | 각 점에서의 진술 |
| 실험 측정과 직접 대응 | 미분방정식으로 풀기 좋음 |
| 불연속(충격파, 경계면)도 다룸 | 매끄러움 가정 필요 |

**이 두 형태를 오가는 다리가 세 정리**다. **유한체적법(FVM)** 은 공간을 작은 상자로 나눈 뒤 각 상자에 적분형을 그대로 적용하는 수치해석 기법인데, 이웃한 상자가 맞닿은 면의 유량을 하나의 값으로 공유하므로 한쪽에서 나간 만큼 다른 쪽으로 정확히 들어간다. 그래서 반올림이 있어도 총량이 새지 않는다.

## 정리

- 세 정리는 **$\int_\Omega d\omega=\oint_{\partial\Omega}\omega$** 의 차원별 사례이며 원형은 미적분학 기본정리다.
- **그린**: 평면 순환 ↔ 회전의 면적분. 넓이 공식 $A=\frac12\oint(x\,dy-y\,dx)$.
- **스토크스**: 경계 순환 ↔ 곡면 위 회전 유량. **경계가 같으면 곡면은 아무거나** 잡아도 된다.
- **발산**: 경계면 유량 ↔ 내부 발산 총합. 보존 법칙(연속 방정식)의 언어.
- 방향 규칙(반시계 / 오른손 / 바깥 법선)이 부호 실수의 주원인.
- 물리 법칙의 적분형↔미분형 전환이 이 정리들로 이루어진다.
- 경계가 열린 곡면이면 뚜껑을 덮어 닫고 그 기여를 빼는 것이 표준 수법이다.
- 유한체적법은 상자마다 적분형을 써서 이웃 면의 유량을 공유하므로 총량이 새지 않는다.
