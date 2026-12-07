---
id: mc-line-integral
title: "벡터장과 선적분 · 보존장"
level: core
minutes: 38
tags: ["벡터장", "선적분", "보존장", "퍼텐셜"]
prereq: [mc-gradient]
summary: "경로를 따라 한 일 — 그리고 경로가 상관없어지는 특별한 경우"
---

> 벡터장은 공간의 각 점에 벡터를 대응시킨다. 유체의 속도, 전기장, 중력장, 그리고 **손실함수의 기울기장**이 전부 벡터장이다. 선적분은 "그 장을 따라 이동하며 받은 총량"을 재고, 어떤 장에서는 그 값이 **경로와 무관**해진다.

## 벡터장

$$\mathbf{F}(x,y)=P(x,y)\mathbf{i}+Q(x,y)\mathbf{j}$$

| 예 | 의미 |
|---|---|
| $\mathbf{F}=(-y,x)$ | 반시계 회전 (소용돌이) |
| $\mathbf{F}=(x,y)$ | 원점에서 방사 (샘) |
| $\mathbf{F}=-\nabla U$ | 보존력장 (중력, 전기력) |
| $\mathbf{F}=-\nabla L$ | **경사하강 방향장** |

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mlv1r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="mlv1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mlv1b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker></defs>
<text x="110" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">회전 (−y, x)</text>
<line x1="74" y1="154" x2="81" y2="161" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="74" y1="136" x2="78" y2="145" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="74" y1="118" x2="74" y2="128" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="74" y1="100" x2="70" y2="109" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="74" y1="82" x2="67" y2="89" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="92" y1="154" x2="101" y2="158" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="92" y1="136" x2="99" y2="143" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="92" y1="118" x2="92" y2="128" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="92" y1="100" x2="85" y2="107" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="92" y1="82" x2="83" y2="86" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="110" y1="154" x2="120" y2="154" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="110" y1="136" x2="120" y2="136" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="110" y1="100" x2="100" y2="100" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="110" y1="82" x2="100" y2="82" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="128" y1="154" x2="137" y2="150" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="128" y1="136" x2="135" y2="129" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="128" y1="118" x2="128" y2="108" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="128" y1="100" x2="121" y2="93" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="128" y1="82" x2="119" y2="78" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="146" y1="154" x2="153" y2="147" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="146" y1="136" x2="150" y2="127" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="146" y1="118" x2="146" y2="108" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="146" y1="100" x2="142" y2="91" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/><line x1="146" y1="82" x2="139" y2="75" stroke="#D6455D" stroke-width="1.25" marker-end="url(#mlv1r)"/>
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">샘 (x, y)</text>
<line x1="304" y1="154" x2="297" y2="161" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="304" y1="136" x2="295" y2="140" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="304" y1="118" x2="294" y2="118" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="304" y1="100" x2="295" y2="96" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="304" y1="82" x2="297" y2="75" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="322" y1="154" x2="318" y2="163" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="322" y1="136" x2="315" y2="143" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="322" y1="118" x2="312" y2="118" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="322" y1="100" x2="315" y2="93" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="322" y1="82" x2="318" y2="73" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="340" y1="154" x2="340" y2="164" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="340" y1="136" x2="340" y2="146" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="340" y1="100" x2="340" y2="90" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="340" y1="82" x2="340" y2="72" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="358" y1="154" x2="362" y2="163" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="358" y1="136" x2="365" y2="143" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="358" y1="118" x2="368" y2="118" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="358" y1="100" x2="365" y2="93" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="358" y1="82" x2="362" y2="73" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="376" y1="154" x2="383" y2="161" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="376" y1="136" x2="385" y2="140" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="376" y1="118" x2="386" y2="118" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="376" y1="100" x2="385" y2="96" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/><line x1="376" y1="82" x2="383" y2="75" stroke="#1F8A4C" stroke-width="1.25" marker-end="url(#mlv1g)"/>
<text x="570" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">보존장 −∇U</text>
<line x1="534" y1="154" x2="541" y2="147" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="534" y1="136" x2="543" y2="132" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="534" y1="118" x2="544" y2="118" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="534" y1="100" x2="543" y2="104" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="534" y1="82" x2="541" y2="89" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="552" y1="154" x2="556" y2="145" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="552" y1="136" x2="559" y2="129" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="552" y1="118" x2="562" y2="118" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="552" y1="100" x2="559" y2="107" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="552" y1="82" x2="556" y2="91" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="570" y1="154" x2="570" y2="144" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="570" y1="136" x2="570" y2="126" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="570" y1="100" x2="570" y2="110" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="570" y1="82" x2="570" y2="92" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="588" y1="154" x2="584" y2="145" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="588" y1="136" x2="581" y2="129" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="588" y1="118" x2="578" y2="118" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="588" y1="100" x2="581" y2="107" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="588" y1="82" x2="584" y2="91" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="606" y1="154" x2="599" y2="147" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="606" y1="136" x2="597" y2="132" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="606" y1="118" x2="596" y2="118" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="606" y1="100" x2="597" y2="104" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/><line x1="606" y1="82" x2="599" y2="89" stroke="#3D4A8C" stroke-width="1.25" marker-end="url(#mlv1b)"/>
<text x="110" y="198" text-anchor="middle" font-size="10.5" fill="#5E6B78">소용돌이</text>
<text x="570" y="198" text-anchor="middle" font-size="10.5" fill="#5E6B78">위치에너지 골</text>
<text x="340" y="216" text-anchor="middle" font-size="11" fill="#22303C">유체 속도 · 전기장 · 중력 · 손실의 기울기장이 전부 벡터장</text>
</svg>
<figcaption>벡터장의 세 얼굴. (−y,x) 는 반시계 회전, (x,y) 는 원점에서 퍼지는 샘, −∇U 는 퍼텐셜이 있는 보존장이다. 손실함수의 기울기장 −∇L 이 경사하강 방향장이다. 선적분은 이 장을 따라 이동하며 받은 총량(일)을 잰다.</figcaption>
</figure>



## 스칼라 선적분 — 곡선 위의 총량

$$\int_C f\,ds = \int_a^b f(\mathbf{r}(t))\|\mathbf{r}'(t)\|\,dt$$

여기서 $\mathbf{r}(t)$ 는 곡선을 **매개화**한 것, 즉 시간 $t$ 에 따라 곡선 위를 움직이는 점의 위치다. $\mathbf{r}'(t)$ 는 그 속도벡터이고 $\|\mathbf{r}'(t)\|$ 는 속력이므로, $ds=\|\mathbf{r}'(t)\|dt$ 는 **그 순간 실제로 이동한 거리**, 곧 호의 길이 요소가 된다. 매개변수를 얼마나 빨리 흘리든 실제 길이는 같아지도록 보정하는 항인 셈이다. 철사의 질량($f$=선밀도), 곡선의 길이($f=1$)를 이렇게 구한다.

## 벡터 선적분 — 일(work)

$$\int_C\mathbf{F}\cdot d\mathbf{r}=\int_a^b\mathbf{F}(\mathbf{r}(t))\cdot\mathbf{r}'(t)\,dt$$

**힘 · 변위**를 경로를 따라 누적한 것이 물리에서 말하는 **일(work)** 이다.

$\mathbf{F}\cdot\mathbf{T}$ ($\mathbf{T}$ 는 진행 방향을 가리키는 **단위접벡터**)의 적분이므로 **경로 방향 성분만** 기여한다. 짐을 들고 수평으로 걸을 때 중력이 일을 하지 않는 것처럼, 이동 방향과 수직인 힘은 아무것도 하지 않는다.

### 중요한 성질 — 방향 의존

$$\int_{-C}\mathbf{F}\cdot d\mathbf{r}=-\int_C\mathbf{F}\cdot d\mathbf{r}$$

**벡터 선적분은 방향을 뒤집으면 부호가 바뀐다.** 반면 스칼라 선적분 $\int_C f\,ds$ 는 방향과 무관하다(길이는 항상 양수). 자주 혼동되는 지점이다.

### 계산 예

$\mathbf{F}=(y,-x)$, $C$: 단위원 반시계.

$$\mathbf{r}(t)=(\cos t,\sin t),\quad \mathbf{r}'=(-\sin t,\cos t)$$

$$\int_0^{2\pi}(\sin t,-\cos t)\cdot(-\sin t,\cos t)\,dt=\int_0^{2\pi}(-\sin^2t-\cos^2t)dt=-2\pi$$

0이 아니다 — 이 장은 **보존장이 아니다.**

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mlv2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="mlv2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mlv2r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">일 = 경로 방향 성분만 누적  F·T</text>
<path d="M80,168 C 180,88 320,88 420,168" fill="none" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#mlv2)"/>
<line x1="220" y1="96" x2="220" y2="52" stroke="#9AAAB8" stroke-width="1.4" stroke-dasharray="4 3"/>
<line x1="220" y1="96" x2="305" y2="96" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#mlv2g)"/>
<text x="312" y="92" font-size="11" fill="#166B3A">접선 성분</text>
<line x1="220" y1="96" x2="252" y2="54" stroke="#D6455D" stroke-width="2.2" marker-end="url(#mlv2r)"/>
<text x="258" y="52" font-size="11" fill="#D6455D">F</text>
<text x="500" y="80" font-size="11" fill="#22303C">수직 성분은 일 0</text>
<text x="500" y="102" font-size="10.5" fill="#5E6B78">짐을 수평으로 들 때 중력</text>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">벡터 선적분은 방향을 뒤집으면 부호가 바뀐다</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">스칼라 선적분 ∫ f ds 는 길이라 방향과 무관 — 자주 혼동</text>
</svg>
<figcaption>벡터 선적분은 힘의 경로 방향 성분만 더한다. 이동에 수직인 힘은 일을 하지 않는다. 그래서 진행 방향을 뒤집으면 부호가 바뀐다. 스칼라 선적분은 호의 길이를 재므로 방향과 무관하다. 단위원을 따라 (−y,x) 를 적분하면 −2π 가 나와 이 장은 보존장이 아니다.</figcaption>
</figure>



## 보존장

$$\mathbf{F}=\nabla f \quad \text{인 } f \text{ 가 존재} \iff \mathbf{F} \text{ 는 보존장}$$

**보존장(conservative field)** 이란 어떤 스칼라 함수의 기울기로 쓸 수 있는 벡터장이고, 그 함수 $f$ 를 **퍼텐셜 함수(potential)** 라 한다. 물리에서는 위치에너지가 낮은 쪽으로 힘이 작용하므로 $\mathbf{F}=-\nabla U$ 로 음부호를 붙이며, 이때 $U$ 가 곧 위치에너지다. 즉 보존장이란 "지형도가 존재하는 힘의 장"이다.

### 선적분의 기본정리

$$\int_C\nabla f\cdot d\mathbf{r}=f(\text{끝점})-f(\text{시작점})$$

**1변수 미적분학의 기본정리 $\int_a^b F'=F(b)-F(a)$ 의 확장**이다.

**따라서 보존장에서는**:

- 선적분이 **경로와 무관**하다 (끝점만 중요)
- **닫힌 경로 적분이 0** $\oint_C\mathbf{F}\cdot d\mathbf{r}=0$

에너지 보존이 정확히 이 이야기다 — 어떤 경로로 돌아와도 위치에너지 변화는 0이다.

### 보존장 판정법

**필요조건** (2D):

$$\frac{\partial P}{\partial y}=\frac{\partial Q}{\partial x}$$

**유도**: $\mathbf{F}=\nabla f$ 면 $P=f_x$, $Q=f_y$ 이므로 $P_y=f_{xy}=f_{yx}=Q_x$ (클레로 정리).

3D 에서는

$$\nabla\times\mathbf{F}=\mathbf{0} \qquad \text{(회전이 0)}$$

**충분조건이 되려면 정의역이 단순연결(simply connected)** 이어야 한다. 여기서 단순연결이란 그 영역 안의 어떤 닫힌 고리든 영역을 벗어나지 않고 한 점으로 오므릴 수 있다는 뜻, 쉽게 말해 **구멍이 없다**는 뜻이다.

### 반례 — 구멍이 뚫린 영역

$$\mathbf{F}=\left(\frac{-y}{x^2+y^2},\frac{x}{x^2+y^2}\right)$$

$P_y=Q_x$ 를 만족하지만, 원점을 감싸는 단위원을 따라 적분하면 $2\pi \ne 0$ 이다.

원인은 분모가 0 이 되는 **원점이 정의역에서 빠져 있어 단순연결이 아니기 때문**이다. 원점을 감싼 고리는 그 구멍에 걸려 한 점으로 오므릴 수 없다.

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mlv3r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">Pᵧ=Qₓ 여도 구멍이 있으면 보존장이 아니다</text>
<circle cx="340" cy="118" r="78" fill="none" stroke="#D6455D" stroke-width="2.2"/>
<circle cx="340" cy="118" r="10" fill="#FBFCFD" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/>
<text x="340" y="122" text-anchor="middle" font-size="9" fill="#22303C">구멍</text>
<line x1="418" y1="112" x2="418" y2="126" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="411" y1="152" x2="404" y2="164" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="384" y1="183" x2="372" y2="190" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="346" y1="196" x2="332" y2="196" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="306" y1="189" x2="294" y2="182" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="275" y1="162" x2="268" y2="150" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="262" y1="124" x2="262" y2="110" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="269" y1="84" x2="276" y2="72" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="296" y1="53" x2="308" y2="46" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="334" y1="40" x2="348" y2="40" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="374" y1="47" x2="386" y2="54" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/><line x1="405" y1="74" x2="412" y2="86" stroke="#D6455D" stroke-width="1.6" marker-end="url(#mlv3r)"/>
<text x="340" y="214" text-anchor="middle" font-size="11" fill="#22303C">원점을 한 바퀴 = 2π ≠ 0. 단순연결에서만 회전 0 ⇒ 보존장</text>
</svg>
<figcaption>구멍이 뚫린 영역의 반례. F=(−y,x)/(x²+y²) 는 원점 밖에서 Pᵧ=Qₓ 를 만족하지만, 원점을 감싼 단위원 적분은 2π 다. 원점이 빠져 단순연결이 아니라 고리를 한 점으로 오므릴 수 없다. 국소적으로는 비회전인데 전역 순환이 쌓인다. 유수정리·호모토피의 원형이다.</figcaption>
</figure>

국소적으로는 어디서나 회전이 0 인데도 전체적으로는 한 바퀴 돌 때마다 값이 쌓이는 것이다. 이 예가 복소해석의 유수정리, 위상수학의 호모토피(고리를 연속적으로 변형할 수 있는가를 따지는 이론), 전자기학의 자기 단극자 논의로 이어진다.

### 퍼텐셜 함수 구하기

$\mathbf{F}=(2xy+3, x^2-2y)$ 의 퍼텐셜:

$$f_x=2xy+3 \implies f=x^2y+3x+g(y)$$

$$f_y=x^2+g'(y)=x^2-2y \implies g'(y)=-2y \implies g=-y^2+C$$

$$f=x^2y+3x-y^2+C$$

**한 변수로 적분한 뒤 나머지 변수로 미분해 맞추는** 절차다.

## 발산과 회전

$$\text{div}\,\mathbf{F}=\nabla\cdot\mathbf{F}=P_x+Q_y+R_z$$

$$\text{curl}\,\mathbf{F}=\nabla\times\mathbf{F}=\begin{vmatrix}\mathbf{i}&\mathbf{j}&\mathbf{k}\\ \partial_x&\partial_y&\partial_z\\ P&Q&R\end{vmatrix}$$

| 연산 | 의미 |
|---|---|
| $\text{div}>0$ | 그 점이 **샘(source)** — 흘러나감 |
| $\text{div}<0$ | **싱크(sink)** — 빨려 들어감 |
| $\text{div}=0$ | **비압축성** — 들어온 만큼 나가서 어디에도 쌓이지 않는다. 물처럼 압축되지 않는 유체의 흐름이 그렇다 |
| $\text{curl}\ne\mathbf{0}$ | **소용돌이** — 작은 바람개비가 돈다 |
| $\text{curl}=\mathbf{0}$ | 비회전(irrotational) |

### 두 개의 항등식

$$\nabla\times(\nabla f)=\mathbf{0}, \qquad \nabla\cdot(\nabla\times\mathbf{F})=0$$

**"기울기의 회전은 0, 회전의 발산은 0."** 둘 다 클레로 정리(편미분 순서 교환)의 결과다.

첫 번째가 "보존장은 비회전"의 근거다. 두 번째는 회전으로 만들어진 장에는 샘이 없다는 뜻인데, 자기장이 $\mathbf{B}=\nabla\times\mathbf{A}$ 로 쓰이므로 $\nabla\cdot\mathbf{B}=0$ 이 되고, 이는 곧 **자기 단극자**(N극만 있고 S극이 없는 입자)가 존재하지 않는다는 맥스웰 방정식이 된다.

### 라플라시안

$$\nabla^2f=\nabla\cdot(\nabla f)=f_{xx}+f_{yy}+f_{zz}$$

**"주변 평균과 자기 값의 차이"** 를 잰다.

- $\nabla^2f=0$ (라플라스 방정식) → 모든 점의 값이 주변 평균과 정확히 같은 함수로, 이를 **조화함수(harmonic function)** 라 한다. 더 이상 흐를 이유가 없는 평형 상태다
- $\partial_tu=\alpha\nabla^2u$ → **열/확산 방정식**. "주변보다 뜨거우면 식는다"를 그대로 적은 식이다
- $\partial_t^2u=c^2\nabla^2u$ → **파동 방정식**. 여기서는 속도가 아니라 가속도가 그 차이에 비례해, 사그라들지 않고 넘어갔다 되돌아오며 진동한다
- 이미지 처리: 주변 픽셀 평균과의 차이가 큰 자리가 곧 경계이므로, 라플라시안 필터가 엣지 검출기가 된다
- 그래프 라플라시안 $L=D-A$ → 이웃 노드들의 값과 자기 값의 차이를 재는 같은 구조이며, 스펙트럼 클러스터링의 토대가 된다

## 정리

- 스칼라 선적분($ds$)은 방향 무관, **벡터 선적분($d\mathbf{r}$)은 방향에 따라 부호가 바뀐다**.
- **보존장** $\mathbf{F}=\nabla f$ ⟺ 경로 무관 ⟺ 닫힌 경로 적분 0.
- 판정: $P_y=Q_x$ (2D) 또는 $\nabla\times\mathbf{F}=\mathbf{0}$ (3D). **단, 단순연결 영역에서만 충분조건.**
- 구멍이 있으면 반례가 존재한다 (원점을 감싸는 회전장).
- div = 샘/싱크, curl = 소용돌이. $\nabla\times\nabla f=\mathbf{0}$, $\nabla\cdot(\nabla\times\mathbf{F})=0$.
- 라플라시안은 열·파동·이미지·그래프 전반의 핵심 연산자다.
- 보존장 판정 $P_y=Q_x$ 는 단순연결에서만 충분이다. 구멍이 있으면 국소적으로 맞아도 전역이 아니다.
- 기울기의 회전은 0, 회전의 발산은 0. 자기 단극자가 없는 이유가 두 번째 항등식이다.
