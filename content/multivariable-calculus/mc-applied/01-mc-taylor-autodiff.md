---
id: mc-taylor-autodiff
title: "다변수 테일러 전개와 자동미분"
level: advanced
minutes: 36
tags: ["테일러전개", "자동미분", "뉴턴법"]
prereq: [mc-extrema, mc-chain-rule]
summary: "함수를 다항식으로 근사하고, 그 미분을 기계가 정확히 계산하는 법"
---

> 최적화 알고리즘은 전부 "함수를 근사한 뒤 그 근사를 푸는" 방식이다. 근사의 언어가 테일러 전개이고, 그 계수(도함수)를 얻는 방법이 자동미분이다. 이 레슨이 다변수 미적분학과 실제 계산을 잇는다.

## 다변수 테일러 전개

$$f(\mathbf{a}+\mathbf{h})=f(\mathbf{a})+\nabla f(\mathbf{a})^T\mathbf{h}+\frac12\mathbf{h}^TH(\mathbf{a})\mathbf{h}+O(\|\mathbf{h}\|^3)$$

| 차수 | 항 | 기하 |
|---|---|---|
| 0차 | $f(\mathbf{a})$ | 상수 (수평면) |
| 1차 | $\nabla f^T\mathbf{h}$ | **접평면** (선형근사) |
| 2차 | $\frac12\mathbf{h}^TH\mathbf{h}$ | **곡률** (이차형식) |

1차까지가 "미분가능"의 정의였고, 2차까지가 극값 판정의 근거였다. 최적화 알고리즘의 계보도 이 차수로 나뉜다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="48" width="140" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">0차 상수</text><text x="90" y="95" text-anchor="middle" font-size="10" fill="#22303C">수평면 · 블랙박스</text><rect x="188" y="48" width="140" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="258" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">1차 접평면</text><text x="258" y="95" text-anchor="middle" font-size="10" fill="#3D4A8C">경사하강 · Adam</text><rect x="356" y="48" width="140" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="426" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">2차 곡률</text><text x="426" y="95" text-anchor="middle" font-size="10" fill="#166B3A">뉴턴 · BFGS</text><rect x="524" y="48" width="140" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="594" y="80" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">3차+ 나머지</text><text x="594" y="95" text-anchor="middle" font-size="10" fill="#8A4B12">O(‖h‖³)</text>
<text x="340" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">f(a+h)=f + ∇fᵀh + ½ hᵀHh + O(‖h‖³)</text>
<text x="340" y="146" text-anchor="middle" font-size="11" fill="#22303C">최적화 알고리즘은 쓰는 테일러 차수로 계보가 갈린다</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#5E6B78">1차까지가 미분가능의 정의, 2차까지가 극값 판정의 근거</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#166B3A">미분을 못 구하면 0차(CMA-ES, 베이지안 최적화)로 내려간다</text>
</svg>
<figcaption>다변수 테일러 전개. 0차는 수평면, 1차는 접평면(선형근사), 2차는 헤시안이 만드는 곡률이다. 최적화는 이 근사를 푼 뒤 그 방향으로 움직이는 일의 반복이다. 1차 정보만 쓰면 경사하강·Adam, 2차까지 쓰면 뉴턴·BFGS다. 도함수를 못 얻으면 0차 방법으로 내려간다.</figcaption>
</figure>



| 사용 정보 | 알고리즘 |
|---|---|
| 0차 (함수값만) | 유전 알고리즘, 베이지안 최적화, CMA-ES — 미분을 구할 수 없거나 함수가 블랙박스일 때 쓴다 |
| **1차 (기울기)** | 경사하강, SGD, Adam |
| **2차 (헤시안)** | 뉴턴법, BFGS, 신뢰영역 |

## 뉴턴법 — 2차 근사를 정확히 푼다

이차 근사를 최소화하는 $\mathbf{h}$ 를 구하면

$$\nabla f+H\mathbf{h}=\mathbf{0} \implies \mathbf{h}=-H^{-1}\nabla f$$

$$\mathbf{x}_{k+1}=\mathbf{x}_k-H^{-1}\nabla f(\mathbf{x}_k)$$

**수렴이 이차(quadratic)** 라는 것은 오차가 매 스텝 제곱으로 줄어든다는 뜻이다. 오차가 $10^{-2}$ 이면 다음은 $10^{-4}$, 그다음은 $10^{-8}$ 이 되므로 맞는 자릿수가 매번 두 배가 된다. 오차가 일정 비율씩만 줄어드는 경사하강의 **선형 수렴**과 비교할 수 없이 빠르다.

### 왜 빠른가 — 좌표계를 구형으로 만든다

$H^{-1}$ 을 곱하는 것은 등위면을 **원(구)으로 바꾸는 좌표 변환**이다. 조건수가 1이 되므로 지그재그가 사라진다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mta2r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="mta2g" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">경사하강 · 선형 수렴</text>
<ellipse cx="170" cy="112" rx="140" ry="34" fill="none" stroke="#B7791F" stroke-width="1.2"/><ellipse cx="170" cy="112" rx="100" ry="24" fill="none" stroke="#B7791F" stroke-width="1.2"/><ellipse cx="170" cy="112" rx="62" ry="15" fill="none" stroke="#B7791F" stroke-width="1.2"/><ellipse cx="170" cy="112" rx="30" ry="8" fill="none" stroke="#B7791F" stroke-width="1.2"/>
<path d="M300,82 L 270,140 L 238,84 L 208,134 L 180,90 L 170,112" fill="none" stroke="#D6455D" stroke-width="2" marker-end="url(#mta2r)"/>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">뉴턴 · H⁻¹ 로 원이 됨</text>
<ellipse cx="510" cy="112" rx="68" ry="68" fill="none" stroke="#1F8A4C" stroke-width="1.2"/><ellipse cx="510" cy="112" rx="46" ry="46" fill="none" stroke="#1F8A4C" stroke-width="1.2"/><ellipse cx="510" cy="112" rx="26" ry="26" fill="none" stroke="#1F8A4C" stroke-width="1.2"/>
<line x1="572" y1="72" x2="518" y2="108" stroke="#1F8A4C" stroke-width="2.3" marker-end="url(#mta2g)"/>
<text x="340" y="188" text-anchor="middle" font-size="11" fill="#22303C">h = −H⁻¹∇f  는 이차 근사의 꼭짓점으로 한 번에 점프</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">오차 10^-2 → 10^-4 → 10^-8. 부정부호면 (H+μI) 또는 신뢰영역</text>
</svg>
<figcaption>뉴턴법이 빠른 이유는 “곡률을 반영해서”가 아니라 등위면을 원으로 바꾸기 때문이다. H⁻¹를 곱하면 조건수가 1 이 되어 지그재그가 사라진다. 수렴은 이차라 맞는 자릿수가 매번 두 배가 된다. 대가는 헤시안 비용과 부정부호일 때의 발산이며, L-BFGS·신뢰영역·무행렬 Hv 가 그 대응이다.</figcaption>
</figure>

"곡률을 반영해서"보다 이 설명이 정확하다.

### 실전 문제와 대응

| 문제 | 대응 |
|---|---|
| $H$ 계산·저장 비용 $O(n^2)$~$O(n^3)$ | **준뉴턴(quasi-Newton; BFGS, L-BFGS)** — 헤시안을 직접 구하지 않고, 스텝을 밟을 때마다 "이만큼 움직였더니 기울기가 이만큼 변했다"는 정보로 $H^{-1}$ 을 조금씩 다듬어 간다 |
| $H$ 가 부정부호면 발산 | 부정부호면 이차 근사가 위로 열린 방향을 갖고 있어 "최소점"을 찾으랬더니 오히려 올라가 버린다. **신뢰영역**으로 이동 거리를 제한하거나 $(H+\mu I)$ 로 고유값을 밀어 올려 수정한다 (레벤버그-마쿼트) |
| 초기값이 나쁘면 발산 | 방향은 뉴턴법으로 정하되 얼마나 갈지는 실제로 값이 줄어드는지 확인하며 정하는 **라인서치**를 붙인다(감쇠 뉴턴) |
| 딥러닝: $n=10^9$ | $H$ 를 만들지 않고 **$H\mathbf{v}$ 만** 계산 (무행렬 + CG) |

**L-BFGS** 는 최근 $m$개(보통 10~20) 기울기 차이만 저장해 $H^{-1}\nabla f$ 를 근사한다. 메모리가 $O(mn)$ 이라 대규모 문제에서 실용적이며, 전통적 머신러닝의 표준 옵티마이저다.

## 자동미분 (AD)

미분을 계산하는 방법은 네 가지다.

| 방법 | 정확도 | 비용 | 비고 |
|---|---|---|---|
| 손으로 유도 | 정확 | 사람이 고생 | 실수 위험 |
| 기호 미분 (SymPy) | 정확 | **식 폭발** | 곱의 미분법을 쓸 때마다 항이 둘로 갈라져, 합성이 깊어지면 표현식이 지수적으로 커진다 |
| 수치 미분 | **부정확** | $O(n)$ 번 평가 | 상쇄 오차 |
| **자동미분** | **기계 정밀도까지 정확** | 함수 평가의 상수배 | 딥러닝의 기반 |

### 수치 미분의 한계

$$f'(x)\approx\frac{f(x+h)-f(x)}{h}$$

- $h$ 가 크면 **절단 오차** $O(h)$ — 접선 대신 할선을 쓴 데서 오는 근사 오차다
- $h$ 가 작으면 **상쇄 오차** — $f(x+h)$ 와 $f(x)$ 가 거의 같은 수가 되어, 빼면 유효숫자가 통째로 날아간다
- 두 오차가 반대 방향으로 움직이므로 절충점이 생기는데, 최적 $h\approx\sqrt\epsilon\approx10^{-8}$ 에서도 유효숫자가 **8자리만** 남는다
- 파라미터가 $n$ 개면 $n+1$ 번 함수 평가 → $n=10^9$ 이면 불가능

**중심차분** $\frac{f(x+h)-f(x-h)}{2h}$ 은 오차가 $O(h^2)$ 로 개선되지만 근본 문제는 남는다.

### 자동미분의 원리 — 연쇄법칙의 기계적 적용

프로그램은 결국 기본 연산($+,\times,\sin,\exp,\dots$)의 합성이다. 각 기본 연산의 도함수는 알려져 있으므로, **연쇄법칙을 기계적으로 적용**하면 정확한 도함수가 나온다.

### 두 가지 모드

$$J=J_L J_{L-1}\cdots J_1$$

| 모드 | 곱하는 순서 | 유리한 경우 | 비용 |
|---|---|---|---|
| **순방향(forward)** | 오른쪽부터 | 입력 적고 출력 많음 | 입력 수에 비례 |
| **역방향(reverse)** | 왼쪽부터 | **입력 많고 출력 적음** | 출력 수에 비례 |

딥러닝은 파라미터 $10^9$ 개 → 손실 스칼라 1개이므로 **역방향이 압도적으로 유리**하다. 이것이 역전파다.

<figure>
<svg width="680" viewBox="0 0 680 216" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="140" height="64" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="69" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">손 유도</text><text x="90" y="84" text-anchor="middle" font-size="10" fill="#22303C">정확 · 실수</text><rect x="188" y="40" width="140" height="64" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="258" y="69" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">기호 미분</text><text x="258" y="84" text-anchor="middle" font-size="10" fill="#8A4B12">식 폭발</text><rect x="356" y="40" width="140" height="64" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="426" y="69" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">수치 미분</text><text x="426" y="84" text-anchor="middle" font-size="10" fill="#D6455D">유효숫자 8자리</text><rect x="524" y="40" width="140" height="64" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="594" y="69" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">자동미분</text><text x="594" y="84" text-anchor="middle" font-size="10" fill="#166B3A">기계 정밀도</text>
<rect x="20" y="122" width="300" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="170" y="147" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">순방향  입력 적고 출력 많음</text><text x="170" y="162" text-anchor="middle" font-size="10" fill="#3D4A8C">이중수 ε²=0</text>
<rect x="360" y="122" width="300" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="147" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">역방향  입력 많고 출력 하나</text><text x="510" y="162" text-anchor="middle" font-size="10" fill="#166B3A">역전파 · 비용 2~4×f</text>
<text x="340" y="202" text-anchor="middle" font-size="11" fill="#22303C">파라미터가 몇 개든 기울기 전체를 함수 평가 상수 배에 얻는다</text>
</svg>
<figcaption>미분을 얻는 네 가지 길. 손과 기호는 정확하지만 사람이 고생하거나 식이 폭발하고, 수치 미분은 절단·상쇄 오차로 유효숫자 8자리가 한계다. 자동미분은 기본 연산의 연쇄법칙을 기계가 적용해 기계 정밀도까지 정확하다. 딥러닝은 입력이 억 개·출력이 스칼라여서 역방향 모드가 압도적으로 유리하다.</figcaption>
</figure>



$$\text{비용}(\nabla f) \approx 2\sim4\times\text{비용}(f)$$

**파라미터가 몇 개든 기울기 전체를 함수 평가 몇 배의 비용으로 얻는다** — 딥러닝을 가능하게 만든 사실이다.

역방향은 거꾸로 올라가면서 순전파 때의 중간 값들을 다시 써야 하므로 그것들을 전부 들고 있어야 하고, 그만큼 **메모리를 쓴다**. 그래서 **그래디언트 체크포인팅**(일부 지점만 저장해 두고, 나머지는 역전파 도중 그 지점부터 다시 계산하는 것)이라는 기법이 나왔다. 계산을 더 하는 대신 메모리를 아끼는 맞바꿈이다.

### 순방향 모드의 구현 — 이중수

$$\epsilon^2=0, \quad \epsilon\ne0$$

**이중수(dual number)** 란 제곱하면 0 이 되지만 자신은 0 이 아닌 가상의 수 $\epsilon$ 을 도입해 $a+b\epsilon$ 꼴로 만든 수다. 허수 $i$ 를 $i^2=-1$ 로 정의해 쓰는 것과 같은 발상이며, "무한히 작은 양"을 대수적으로 다루는 장치라고 보면 된다. $x$ 자리에 $x+\epsilon$ 를 대입하면

$$f(x+\epsilon)=f(x)+f'(x)\epsilon$$

**$\epsilon$ 의 계수가 도함수**다. 테일러 전개에서 2차 이상이 자동으로 사라지므로 정확하다. 코드를 거의 그대로 두고 자료형만 바꿔 구현할 수 있다.

## 실무 팁

### 그래디언트 체크

자동미분 구현을 검증할 때는 수치 미분과 비교한다.

$$\text{상대오차}=\frac{\|\nabla_{AD}-\nabla_{num}\|}{\|\nabla_{AD}\|+\|\nabla_{num}\|} < 10^{-6}$$

중심차분을 쓰고 $h\approx10^{-5}$ 정도가 무난하다.

### 미분 불가능 지점

ReLU 의 원점, `abs`, `max` 는 꺾인 지점에서 미분이 정의되지 않는다. 그 자리에서는 접선이 하나로 정해지지 않고 여러 개가 가능한데, 그 후보들을 **하위미분(subgradient)** 이라 한다. 프레임워크는 그중 하나를 관례적으로 반환한다(보통 0 또는 한쪽 값). 실수 연산에서 정확히 그 점에 걸릴 확률이 거의 0 이라 실무에서는 문제되지 않지만, 이론적으로는 하위기울기법의 영역이다.

### 수치적으로 안전한 구현

```python
# 나쁨: exp 오버플로우
p = np.exp(x) / np.sum(np.exp(x))

# 좋음: 최댓값을 빼도 결과가 같다
x = x - np.max(x)
p = np.exp(x) / np.sum(np.exp(x))
```

분자와 분모에 같은 상수를 곱한 셈이라 결과는 수학적으로 동일한데, $\exp$ 의 입력이 0 이하로 내려가 넘침(**오버플로**)이 사라진다. `logsumexp`, `log1p`(1에 아주 가까운 수의 로그를 정확히), `expm1`(0 에 가까운 지수에서 1을 뺀 값을 정확히) 같은 안정화 함수가 라이브러리에 따로 있는 이유다.

## 정리

- 테일러 전개: 1차 = **접평면**, 2차 = **곡률(헤시안)**. 최적화 알고리즘이 이 차수로 분류된다.
- 뉴턴법은 이차 근사를 정확히 풀며 **이차 수렴**. 본질은 등위면을 구형으로 만드는 좌표 변환.
- 실전에서는 L-BFGS(메모리 절약), 신뢰영역·$(H+\mu I)$(부정부호 대응), 무행렬 $H\mathbf{v}$(대규모).
- 수치 미분은 상쇄 오차로 **유효숫자 8자리**가 한계이고 $n$번 평가가 필요하다.
- **자동미분은 정확하고, 기울기 비용이 함수 평가의 상수배**다. 역방향 모드 = 역전파.
- 순방향 모드는 이중수($\epsilon^2=0$)로 간단히 구현된다.
- 수치 미분은 $h$ 가 크면 절단, 작으면 상쇄. 최선이어도 유효숫자 8자리다.
- ReLU·abs·max 의 꺾인 점은 하위미분 중 하나를 관례로 반환한다. 실무에서는 그 점에 거의 안 걸린다.
