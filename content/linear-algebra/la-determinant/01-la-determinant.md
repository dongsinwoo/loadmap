---
id: la-determinant
title: "행렬식 — 부피와 방향"
level: core
minutes: 36
tags: ["행렬식", "여인수", "야코비안"]
prereq: [la-lu]
summary: "행렬식은 계산 규칙이 아니라 '부피 배율'이다"
---

> 행렬식을 사라뤼스 공식으로 외우면 $4\times4$ 부터 무너진다. **행렬식은 사상이 부피를 몇 배로 만드는가**를 재는 수이고, 이 관점에서 모든 성질이 자명해진다.

## 기하적 정의

$A$ 의 열들이 만드는 평행육면체의 **부호 있는 부피**가 $\det A$ 다.

- $2\times2$: 두 열이 만드는 평행사변형의 넓이
- $3\times3$: 세 열이 만드는 평행육면체의 부피
- 부호: **방향(orientation)** — 여기서 방향이란 좌표축들의 상대적 배치가 뒤집혔는지를 뜻한다. 오른손 좌표계가 그대로면 $+$, 거울에 비친 것처럼 왼손 좌표계로 바뀌면 $-$ 다. 반사가 들어간 변환은 부피가 같아도 부호가 음수가 된다

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ldt1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="ldt1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<line x1="70" y1="130" x2="230" y2="130" stroke="#9AAAB8"/><line x1="150" y1="210" x2="150" y2="50" stroke="#9AAAB8"/>
<polygon points="150,130 230,100 270,160 190,190" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/>
<line x1="150" y1="130" x2="230" y2="100" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#ldt1g)"/>
<line x1="150" y1="130" x2="190" y2="190" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#ldt1)"/>
<text x="238" y="96" font-size="11" fill="#166B3A">열1</text>
<text x="196" y="204" font-size="11" fill="#3D4A8C">열2</text>
<g font-size="12" fill="#22303C">
<text x="380" y="70">det = 부호 있는 부피</text>
<text x="380" y="96">2D: 평행사변형 넓이</text>
<text x="380" y="122">3D: 평행육면체 부피</text>
<text x="380" y="154" fill="#166B3A">+ 오른손, − 거울(반사)</text>
<text x="380" y="180" font-size="10.5" fill="#5E6B78">ad−bc 는 이 넓이의 공식일 뿐</text>
</g>
</svg>
<figcaption>행렬식은 열이 만드는 평행육면체의 부호 있는 부피다. 2×2 는 평행사변형 넓이, 부호는 방향이 뒤집혔는지(반사)를 나타낸다. ad−bc 는 그 넓이를 계산하는 식이지 정의가 아니다. 이 관점에서 곱셈 정리 det(AB)=det A det B 는 "부피를 det B 배 한 뒤 det A 배"라 자명하다.</figcaption>
</figure>



**평행육면체**란 세 벡터를 세 변으로 삼아 만든 비스듬한 상자다. 정육면체를 기울여 놓은 모양이라고 보면 된다.

$$\det\begin{bmatrix} a & c \\ b & d\end{bmatrix} = ad - bc$$

$$\det(AB) = \det(A)\det(B)$$

**곱셈 정리가 자명해진다**: 부피를 $\det B$ 배 한 뒤 $\det A$ 배 하면 총 $\det A\det B$ 배.

### 왜 $\det A = 0$ 이면 특이행렬인가

부피가 0이라는 것은 열들이 **더 낮은 차원으로 찌부러졌다**는 뜻이다. 즉 열이 종속이고, 영공간이 자명하지 않으며, 되돌릴 수 없다. 앞서 나온 가역성 조건들이 전부 이 한 문장이다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">det = 0</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#D6455D">부피 0 · 납작해짐</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">열 종속</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">더 낮은 차원으로</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">가역 아님</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#22303C">되돌릴 수 없음</text>
<text x="340" y="140" text-anchor="middle" font-size="11.5" fill="#22303C">가역성 조건들이 전부 이 한 문장이다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">한 변을 c 배 → det 도 c 배. 두 행 교환 → 부호 반전. 삼각 → 대각의 곱</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">야코비안 det 는 변수변환에서 미소 부피의 배율 — 중적분의 무게</text>
</svg>
<figcaption>det A = 0 은 열이 더 낮은 차원으로 찌부러져 부피가 0 이라는 뜻이다. 곧 종속, 영공간 비자명, 비가역. 앞 장의 동치 조건이 부피 한 단어로 다시 모인다. 야코비안 행렬식은 같은 아이디어를 변수변환의 미소 부피에 쓴 것이다.</figcaption>
</figure>



## 성질 — 전부 부피로 설명된다

| 성질 | 부피 해석 |
|---|---|
| 한 행에 $c$ 곱하면 $\det$ 도 $c$ 배 | 한 변을 $c$ 배 늘리면 부피도 $c$ 배 |
| 두 행 교환하면 부호 반전 | 방향이 뒤집힘 |
| **한 행의 배수를 다른 행에 더해도 불변** | 밑면과 높이가 그대로 (기울이기) |
| 같은 행이 둘이면 $\det=0$ | 납작해짐 |
| 삼각행렬은 대각의 곱 | 축에 정렬된 직육면체 |
| $\det(A^T)=\det(A)$ | 행/열 어느 쪽으로 봐도 같은 부피 |
| $\det(cA) = c^n\det(A)$ | $n$개 변이 모두 $c$ 배 |
| $\det(A^{-1}) = 1/\det(A)$ | 되돌리면 역수 배 |

세 번째가 **가우스 소거가 행렬식을 바꾸지 않는 이유**다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">밑면·높이 그대로</text>
<text x="500" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">기울여도 det 불변</text>
<polygon points="90,160 150,160 170,80 110,80" fill="#E4E8F8" stroke="#3D4A8C"/>
<polygon points="430,160 510,160 590,80 450,80" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#22303C">한 행의 배수를 다른 행에 더해도 행렬식이 안 바뀐다</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">가우스 소거가 det 를 보존하는 이유. 실전 계산은 LU: (−1)^교환 Π uᵢᵢ</text>
</svg>
<figcaption>한 행의 배수를 다른 행에 더하는 것은 평행육면체를 기울이는 것이라 밑면과 높이가 그대로여서 부피가 안 변한다. 그래서 가우스 소거는 행렬식을 바꾸지 않고, 실전 계산은 LU 의 대각 곱(행 교환 부호만 반영)이다. 여인수 전개 n! 은 n=20 에서 우주 나이보다 길다.</figcaption>
</figure>

그래서 실전 계산은 LU 로 한다.

$$\det A = (-1)^{(\text{행 교환 횟수})}\prod_i u_{ii}$$

$O(n^3)$ 이다. 여인수 전개는 $O(n!)$ 이라 $n=20$ 만 되어도 우주의 나이보다 오래 걸린다.

> **$\det(A+B) \ne \det A + \det B$** — 행렬식은 덧셈에 대해 아무 성질도 없다. 가장 흔한 실수다.

## 여인수 전개 (이론용)

$$\det A = \sum_{j=1}^n a_{ij}C_{ij}, \qquad C_{ij} = (-1)^{i+j}M_{ij}$$

여기서 $M_{ij}$ 는 $i$행과 $j$열을 통째로 지우고 남은 한 단계 작은 행렬의 행렬식으로, **소행렬식(minor)** 이라 한다. 거기에 위치에 따른 부호를 붙인 것이 **여인수(cofactor)** $C_{ij}$ 이고, 그 부호는 체스판 패턴을 이룬다.

$$\begin{bmatrix} + & - & + \\ - & + & - \\ + & - & +\end{bmatrix}$$

**0이 많은 행/열을 골라 전개**하면 계산이 줄어든다. 손계산에서는 이 요령이 전부다.

### 크래머 공식

$$x_i = \frac{\det(A_i)}{\det(A)}$$

($A_i$ 는 $A$ 의 $i$번째 열을 $\mathbf{b}$ 로 바꾼 것)

**실용성은 없다** ($n+1$ 번의 행렬식 계산). 다만 해를 계수의 함수로 **기호적으로** 표현할 때, 그리고 이론 증명에서 쓰인다.

## 어디에 실제로 쓰이는가

### ① 고유값 — 특성방정식

$$\det(A-\lambda I)=0$$

행렬식의 가장 중요한 용도다. 다만 수치 계산에서는 특성다항식의 근을 구하지 않는다(불안정) — QR 알고리즘을 쓴다.

### ② 다중적분의 변수변환 — 야코비안

$$\iint_R f(x,y)\,dx\,dy = \iint_S f(\cdot)\left|\det J\right|\,du\,dv, \qquad J = \frac{\partial(x,y)}{\partial(u,v)}$$

여기서 **야코비안(Jacobian)** 이란 변수변환의 편도함수를 모아 놓은 행렬로, 각 점 근처에서 그 변환이 하는 일을 선형 근사한 것이다. 좌표계를 바꾸면 같은 영역이라도 잘게 쪼갠 조각의 크기가 달라지므로, 그 배율만큼 곱해 보정해야 한다. **"부피 배율"이라는 정의가 그대로 쓰이는 것**이다. 극좌표 변환에서 $dx\,dy = r\,dr\,d\theta$ 의 $r$ 이 바로 이 야코비안 행렬식이며, 중심에서 멀수록 같은 각도가 더 넓은 부채꼴을 쓸고 지나간다는 사실을 담고 있다.

$$J = \begin{bmatrix}\cos\theta & -r\sin\theta\\ \sin\theta & r\cos\theta\end{bmatrix}, \quad \det J = r(\cos^2\theta+\sin^2\theta)=r$$

다변수 미적분학에서 다시 만난다.

### ③ 확률 — 변수변환과 정규분포

확률밀도 변환에도 야코비안이 들어간다.

$$p_Y(\mathbf{y}) = p_X(\mathbf{x})\left|\det \frac{\partial\mathbf{x}}{\partial\mathbf{y}}\right|$$

확률은 총합이 1 로 정해져 있으므로, 좌표를 늘이면 밀도는 그만큼 묽어져야 한다. 그 보정이 야코비안 행렬식이다. 다변량 정규분포의 **정규화 상수**(전체 적분이 1 이 되도록 맞춰 주는 분모) $\dfrac{1}{\sqrt{(2\pi)^n\det\Sigma}}$ 에도 같은 이유로 등장한다. **정규화 흐름(normalizing flow)** 은 단순한 분포를 여러 변환으로 주물러 복잡한 분포를 만드는 생성모델인데, 매 변환마다 이 행렬식을 계산해야 하므로 "야코비안 행렬식이 싸게 구해지는 변환"만 골라 설계한다.

### ④ 외적과 부피

$$\mathbf{a}\times\mathbf{b} = \det\begin{bmatrix}\mathbf{i}&\mathbf{j}&\mathbf{k}\\a_1&a_2&a_3\\b_1&b_2&b_3\end{bmatrix}, \qquad V = |\mathbf{a}\cdot(\mathbf{b}\times\mathbf{c})| = |\det[\mathbf{a}\,\mathbf{b}\,\mathbf{c}]|$$

## 행렬식으로 조건수를 판단하지 말 것

$$A = 0.1\,I_{100} \implies \det A = 10^{-100}$$

행렬식은 사실상 0이지만 이 행렬은 **완벽하게 잘 조건화**되어 있다($\kappa=1$). 반대로 $\det=1$ 이면서 극도로 ill-conditioned 한 행렬도 만들 수 있다.

> **특이성의 실질적 지표는 행렬식이 아니라 최소 특이값** $\sigma_{\min}$ 이다. 9장 SVD 에서 다룬다.

## 정리

- 행렬식 = **부호 있는 부피 배율**. $\det(AB)=\det A\det B$ 가 이 관점에서 자명하다.
- $\det=0$ ⟺ 차원이 찌부러짐 ⟺ 특이.
- 행연산 중 **덧셈형은 불변** → LU 로 $O(n^3)$ 계산. 여인수 전개는 $O(n!)$ 로 이론용.
- $\det(A+B)\ne\det A+\det B$.
- 실제 용도: 특성방정식 · **야코비안(변수변환)** · 확률밀도 변환 · 외적/부피.
- 수치적 특이성 판단에는 행렬식이 아니라 **조건수/최소 특이값**을 쓴다.
- 기울이기(행의 배수를 다른 행에 더하기)는 밑면·높이가 그대로라 det 가 불변이다.
- $\det=0$ 은 부피 0 = 열이 납작해짐. 가역성 조건이 이 한 문장으로 모인다.
