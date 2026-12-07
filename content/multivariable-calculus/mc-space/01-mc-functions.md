---
id: mc-functions
title: "다변수 함수와 극한"
level: basic
minutes: 33
tags: ["다변수함수", "등위집합", "극한"]
summary: "입력이 여러 개면 '접근하는 길'이 무한히 많아진다"
---

> 1변수에서는 좌극한·우극한 두 방향만 확인하면 됐다. 다변수에서는 **점에 접근하는 경로가 무한히 많다.** 이 차이 하나가 극한·연속·미분가능성의 정의를 전부 바꾼다.

## 다변수 함수의 종류

| 형태 | 이름 | 예 |
|---|---|---|
| $f:\mathbb{R}^n\to\mathbb{R}$ | 스칼라장 | 온도 분포, 손실함수 |
| $\mathbf{r}:\mathbb{R}\to\mathbb{R}^n$ | 벡터값 함수 (곡선) | 궤적 $\mathbf{r}(t)$ |
| $\mathbf{F}:\mathbb{R}^n\to\mathbb{R}^m$ | 벡터장 / 사상 | 속도장, 신경망 층 |

여기서 **장(field)** 이란 공간의 각 점마다 값이 하나씩 붙어 있는 것을 말한다. 점마다 숫자 하나면 **스칼라장**(방 안의 온도 분포), 점마다 화살표 하나면 **벡터장**(바람의 방향과 세기)이다. $\mathbb{R}^n\to\mathbb{R}$ 이라는 표기는 "$n$개의 수를 받아 하나의 수를 내놓는다"는 뜻이다.

딥러닝의 손실함수는 $f:\mathbb{R}^{10^9}\to\mathbb{R}$ 인 스칼라장이고, 각 층은 $\mathbb{R}^n\to\mathbb{R}^m$ 사상이다. **이 과목의 도구가 그대로 쓰인다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcf1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="mcf1g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="mcf1b" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="mcf1p" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#8B3DBE"/></marker></defs>
<text x="110" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">스칼라장  ℝⁿ→ℝ</text>
<ellipse cx="110" cy="108" rx="52" ry="34" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.2"/>
<ellipse cx="110" cy="108" rx="34" ry="22" fill="#C8EBD4" stroke="#1F8A4C" stroke-width="1.2"/>
<ellipse cx="110" cy="108" rx="16" ry="10" fill="#8FCF9E" stroke="#1F8A4C" stroke-width="1.2"/>
<text x="110" y="162" text-anchor="middle" font-size="10.5" fill="#5E6B78">점마다 숫자 · 온도·손실</text>
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">곡선  ℝ→ℝⁿ</text>
<line x1="278" y1="110" x2="402" y2="110" stroke="#9AAAB8"/><line x1="340" y1="172" x2="340" y2="48" stroke="#9AAAB8"/>
<path d="M290,140 C 310,60 360,70 390,90" fill="none" stroke="#3D4A8C" stroke-width="2.2" marker-end="url(#mcf1b)"/>
<circle cx="290" cy="140" r="3.2" fill="#3D4A8C"/>
<text x="400" y="86" font-size="11" fill="#3D4A8C">r(t)</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#5E6B78">시간 → 위치 · 궤적</text>
<text x="570" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#8B3DBE">벡터장  ℝⁿ→ℝᵐ</text>
<line x1="534" y1="146" x2="527" y2="153" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="534" y1="128" x2="525" y2="132" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="534" y1="110" x2="524" y2="110" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="534" y1="92" x2="525" y2="88" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="534" y1="74" x2="527" y2="67" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="552" y1="146" x2="548" y2="155" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="552" y1="128" x2="545" y2="135" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="552" y1="110" x2="542" y2="110" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="552" y1="92" x2="545" y2="85" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="552" y1="74" x2="548" y2="65" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="570" y1="146" x2="570" y2="156" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="570" y1="128" x2="570" y2="138" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="570" y1="92" x2="570" y2="82" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="570" y1="74" x2="570" y2="64" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="588" y1="146" x2="592" y2="155" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="588" y1="128" x2="595" y2="135" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="588" y1="110" x2="598" y2="110" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="588" y1="92" x2="595" y2="85" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="588" y1="74" x2="592" y2="65" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="606" y1="146" x2="613" y2="153" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="606" y1="128" x2="615" y2="132" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="606" y1="110" x2="616" y2="110" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="606" y1="92" x2="615" y2="88" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/><line x1="606" y1="74" x2="613" y2="67" stroke="#8B3DBE" stroke-width="1.25" marker-end="url(#mcf1p)"/>
<text x="570" y="182" text-anchor="middle" font-size="10.5" fill="#5E6B78">점마다 화살표 · 속도·층</text>
<text x="340" y="208" text-anchor="middle" font-size="11" fill="#22303C">같은 미적분 도구가 손실·궤적·신경망 층에 그대로 쓰인다</text>
</svg>
<figcaption>다변수 함수의 세 종류. 스칼라장은 점마다 숫자(온도, 손실), 곡선은 시간에 따른 위치, 벡터장은 점마다 화살표(속도, 신경망 층)다. 딥러닝 손실은 차원이 큰 스칼라장이고 각 층은 ℝⁿ→ℝᵐ 사상이다. 이름이 달라도 미분·적분의 규칙은 같다.</figcaption>
</figure>

**

## 시각화 — 등위집합

$n\ge3$ 이면 그래프를 그릴 수 없다. 2변수 함수만 해도 그래프는 3차원 곡면인데, 변수가 하나 더 늘면 4차원이 필요하기 때문이다. 대신 차원을 하나 낮춰 **등위집합**을 본다.

$$L_c = \{\mathbf{x} : f(\mathbf{x})=c\}$$

- 2변수 → **등위선(level curve)**: 등고선 지도, 손실함수 등고선
- 3변수 → **등위면(level surface)**

### 등위선 읽는 법

| 등위선 모양 | 의미 |
|---|---|
| 촘촘함 | 기울기가 가파름 |
| 성김 | 완만함 |
| 동심원 | 극값 (봉우리 또는 분지) |
| 쌍곡선 모양 | **안장점** |
| 길쭉한 타원 | **조건수가 나쁨** — 경사하강이 지그재그 |

마지막 줄이 실용적으로 중요하다. 최적화 그림에서 등고선이 길쭉하면 그 문제는 학습이 느리다.

<figure>
<svg width="680" viewBox="0 0 680 228" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="110" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">동심원 · 극값</text>
<ellipse cx="110" cy="108" rx="56" ry="56" fill="none" stroke="#1F8A4C" stroke-width="1.3"/><ellipse cx="110" cy="108" rx="38" ry="38" fill="none" stroke="#1F8A4C" stroke-width="1.3"/><ellipse cx="110" cy="108" rx="20" ry="20" fill="#C8EBD4" stroke="#1F8A4C" stroke-width="1.3"/>
<text x="110" y="178" text-anchor="middle" font-size="10.5" fill="#5E6B78">조건수 ≈ 1 · 하강이 곧장</text>
<text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#8A4B12">길쭉한 타원 · 나쁜 κ</text>
<ellipse cx="340" cy="108" rx="80" ry="28" fill="none" stroke="#B7791F" stroke-width="1.3"/><ellipse cx="340" cy="108" rx="56" ry="20" fill="none" stroke="#B7791F" stroke-width="1.3"/><ellipse cx="340" cy="108" rx="32" ry="12" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.3"/>
<text x="340" y="178" text-anchor="middle" font-size="10.5" fill="#8A4B12">경사하강이 지그재그</text>
<text x="570" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">쌍곡선 · 안장점</text>
<path d="M510,70 Q 570,108 630,70" fill="none" stroke="#D6455D" stroke-width="1.8"/>
<path d="M510,146 Q 570,108 630,146" fill="none" stroke="#D6455D" stroke-width="1.8"/>
<path d="M520,60 Q 570,108 520,156" fill="none" stroke="#D6455D" stroke-width="1.2" opacity="0.55"/>
<path d="M620,60 Q 570,108 620,156" fill="none" stroke="#D6455D" stroke-width="1.2" opacity="0.55"/>
<text x="570" y="178" text-anchor="middle" font-size="10.5" fill="#D6455D">한 축은 오르막, 한 축은 내리막</text>
<text x="340" y="206" text-anchor="middle" font-size="11" fill="#22303C">등위선이 촘촘하면 가파르다. 길쭉하면 학습이 느리다</text>
<text x="340" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">변수 3개부터는 그래프를 못 그리니 등위집합으로 한 차원을 낮춘다</text>
</svg>
<figcaption>등위선 읽는 법. 동심원은 극값이고 조건수가 좋다. 길쭉한 타원은 축마다 곡률이 달라 경사하강이 벽면을 향해 진동한다. 쌍곡선은 안장점이다. 최적화 그림에서 등고선 모양만 봐도 학습이 느릴지 바로 알 수 있다.</figcaption>
</figure>



### 대표 곡면

| 식 | 곡면 |
|---|---|
| $z=x^2+y^2$ | 원포물면 (그릇) |
| $z=x^2-y^2$ | 쌍곡포물면 (**말안장**) |
| $x^2+y^2+z^2=r^2$ | 구 |
| $\frac{x^2}{a^2}+\frac{y^2}{b^2}+\frac{z^2}{c^2}=1$ | 타원체 |
| $z=xy$ | 안장면 ($45°$ 회전한 $x^2-y^2$) |

## 극한 — 경로 의존성

$$\lim_{(x,y)\to(a,b)}f(x,y)=L$$

의 정의는 1변수와 형식적으로 같다.

$$\forall\epsilon>0,\ \exists\delta>0: 0<\|(x,y)-(a,b)\|<\delta \implies |f(x,y)-L|<\epsilon$$

이 **엡실론-델타 정의**는 "얼마나 정확하게 맞추라고 요구하든($\epsilon$), 충분히 가까이만 가면($\delta$) 그 정확도를 맞출 수 있다"는 뜻이다. 1변수에서는 $|x-a|<\delta$ 가 좌우 두 방향의 구간이었지만, 여기서는 $\|(x,y)-(a,b)\|<\delta$ 가 **점 주위의 원판 전체**라는 것이 결정적 차이다.

**결정적 차이**: 극한이 존재하려면 **모든 경로**를 따라 같은 값에 가야 한다.

### 극한이 없음을 보이는 법 — 두 경로 비교

$$f(x,y)=\frac{xy}{x^2+y^2}$$

원점에서의 극한을 보자.

- $y=0$ 을 따라: $f(x,0)=0 \to 0$
- $y=x$ 를 따라: $f(x,x)=\dfrac{x^2}{2x^2}=\dfrac12 \to \dfrac12$

값이 다르므로 **극한이 존재하지 않는다.** 극한이 없음을 보일 때는 이렇게 두 경로만 찾으면 충분하다.

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mcf3r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="mcf3g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<line x1="268" y1="125" x2="412" y2="125" stroke="#9AAAB8"/><line x1="340" y1="197" x2="340" y2="53" stroke="#9AAAB8"/>
<circle cx="340" cy="125" r="3.5" fill="#22303C"/>
<text x="300" y="148" font-size="11" fill="#22303C">(0,0)</text>
<line x1="430" y1="125" x2="348" y2="125" stroke="#D6455D" stroke-width="2.2" marker-end="url(#mcf3r)"/>
<text x="470" y="122" font-size="11" fill="#D6455D">y=0 → f=0</text>
<line x1="410" y1="55" x2="348" y2="117" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#mcf3g)"/>
<text x="430" y="52" font-size="11" fill="#166B3A">y=x → f=1/2</text>
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">f = xy / (x^2+y^2)  원점 극한</text>
<text x="340" y="188" text-anchor="middle" font-size="11" fill="#D6455D">두 경로의 값이 다르면 극한은 없다 — 반례 두 개면 충분</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">직선이 모두 같아도 부족하다. y=x² 같은 포물선이 다른 값을 줄 수 있다</text>
</svg>
<figcaption>경로 의존성. xy/(x²+y²) 는 x축을 따라가면 0, 대각선을 따라가면 1/2 이라 원점 극한이 없다. 없음을 보일 때는 값이 다른 두 경로만 찾으면 된다. 존재를 주장하려면 직선만이 아니라 극좌표에서 θ가 사라지는지, 또는 압축 정리를 봐야 한다.</figcaption>
</figure>



### 더 교묘한 예 — 직선으로는 부족하다

$$g(x,y)=\frac{x^2y}{x^4+y^2}$$

모든 **직선** $y=mx$ 를 따라가면 0으로 간다.

$$g(x,mx)=\frac{mx^3}{x^4+m^2x^2}=\frac{mx}{x^2+m^2}\to 0$$

그런데 **포물선** $y=x^2$ 을 따라가면

$$g(x,x^2)=\frac{x^4}{x^4+x^4}=\frac12$$

**직선만 확인해서는 안 된다.** 극한이 존재한다고 주장하려면 경로별 확인이 아니라 아래의 방법을 써야 한다.

### 극한이 존재함을 보이는 법

**① 극좌표 변환** — 가장 유용한 도구

$x=r\cos\theta$, $y=r\sin\theta$ 로 두면 $(x,y)\to(0,0)$ 은 $r\to0$ 과 같다.

$$\lim_{(x,y)\to(0,0)}\frac{x^2y}{x^2+y^2} = \lim_{r\to0}\frac{r^3\cos^2\theta\sin\theta}{r^2}=\lim_{r\to0} r\cos^2\theta\sin\theta = 0$$

여기서 $r$ 은 원점까지의 거리, $\theta$ 는 접근하는 방향(각도)이다. 즉 극좌표로 바꾸면 "얼마나 가까운가"와 "어느 방향에서 오는가"가 변수로 분리된다. $|\cos^2\theta\sin\theta|\le1$ 로 **$\theta$ 와 무관하게 유계**(어떤 값 이하로 묶여 있음)이므로, 방향이 무엇이든 $r\to0$ 이면 0 으로 간다. **$\theta$ 가 남아 있으면 안 된다** — 남으면 경로 의존이라 극한이 없다.

**② 압축 정리(squeeze)**

$$|f(x,y)-L| \le g(x,y) \to 0$$

**압축 정리**란 어떤 값이 0 으로 가는 두 값 사이에 끼어 있으면 그것도 0 으로 갈 수밖에 없다는 원리다. 위처럼 0 으로 가는 것이 확실한 $g$ 로 위를 눌러 주면 된다. $|x|\le\sqrt{x^2+y^2}$ (한 성분은 전체 길이보다 클 수 없다) 같은 부등식을 자주 쓴다.

## 연속성

$$f \text{ 가 } \mathbf{a} \text{ 에서 연속} \iff \lim_{\mathbf{x}\to\mathbf{a}}f(\mathbf{x})=f(\mathbf{a})$$

다항식·유리함수(분모≠0)·지수·삼각함수, 그리고 이들의 합성은 정의역에서 연속이다. 실무에서는 대부분 연속이고, **불연속은 분모가 0이 되는 곳이나 조각별 정의의 경계**에서만 신경 쓰면 된다.

> ReLU 는 연속이지만 원점에서 미분 불가능하다. 연속과 미분가능은 다른 개념이며, 다음 레슨에서 다변수의 미분가능성이 얼마나 까다로운지 보게 된다.

## 열린집합·닫힌집합·유계

최적화 정리에서 반드시 쓰이는 개념이다.

| 용어 | 뜻 |
|---|---|
| 열린집합 | 모든 점이 내부점 (경계를 포함하지 않음) |
| 닫힌집합 | 경계를 모두 포함 |
| 유계 | 어떤 큰 공 안에 들어감 |
| **컴팩트** | 닫혀 있고 유계 |

여기서 **내부점**이란 그 점을 중심으로 아주 작은 원판을 그렸을 때 그 원판이 통째로 집합 안에 들어가는 점이다. 즉 사방이 여유로운 점이다. 반대로 **경계**란 아무리 작게 원판을 그려도 집합 안과 밖이 함께 들어오는 자리를 말한다.

**극값 정리**: 연속함수는 **컴팩트 집합** 위에서 최댓값과 최솟값을 반드시 가진다. 두 조건이 각각 다른 실패를 막는다.

$$f(x)=x \text{ on } (0,1) \quad \text{— 열린구간(닫혀 있지 않음)이라 1에 한없이 가까워지지만 최댓값이 없음}$$

$$f(x)=x \text{ on } [0,\infty) \quad \text{— 유계가 아니라 그냥 발산}$$

제약 최적화에서 "실행가능 영역이 컴팩트인가"를 확인하는 이유가 이것이다. 아니라면 최적해가 아예 존재하지 않을 수 있다.

## 정리

- 다변수 함수는 등위집합으로 본다. **길쭉한 등고선 = 나쁜 조건수 = 느린 최적화**.
- 극한은 **모든 경로**에서 같아야 한다. 없음을 보이려면 두 경로면 충분하다.
- 직선 경로만으로는 불충분하다 — $\frac{x^2y}{x^4+y^2}$ 가 반례.
- 존재를 보이려면 **극좌표 변환**($\theta$ 가 사라지는지 확인) 또는 압축 정리.
- 컴팩트(닫힘 + 유계) 집합 위의 연속함수는 최대·최소를 반드시 갖는다.
- 등위선이 촘촘하면 가파르고 길쭉하면 조건수가 나쁘다. 안장은 쌍곡선 등위선이다.
- 컴팩트가 아니면 최적해가 없을 수 있다. 열린구간과 비유계가 각각 다른 실패를 만든다.
