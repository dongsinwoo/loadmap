---
id: la-conditioning
title: "조건수와 수치 안정성"
level: advanced
minutes: 34
tags: ["조건수", "수치안정성", "부동소수점"]
prereq: [la-svd]
summary: "이론적으로 맞는 답과 컴퓨터가 주는 답은 다르다"
---

> 종이 위에서 옳은 알고리즘이 컴퓨터에서 완전히 틀린 답을 내놓을 수 있다. 그 원인은 두 가지 — **문제 자체가 나쁜가(조건수)**, **알고리즘이 나쁜가(안정성)**. 둘을 구분하는 것이 수치선형대수의 출발점이다.

## 문제의 조건 vs 알고리즘의 안정성

| 개념 | 대상 | 의미 |
|---|---|---|
| **조건수 (conditioning)** | 문제 | 입력이 조금 바뀌면 답이 얼마나 바뀌는가 |
| **안정성 (stability)** | 알고리즘 | 반올림 오차를 얼마나 증폭시키는가 |

> **핵심**: ill-conditioned 문제는 어떤 알고리즘으로도 정확히 풀 수 없다. 반대로 well-conditioned 문제인데 답이 틀렸다면 **알고리즘 탓**이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="300" height="80" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="170" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">조건수 — 문제</text><text x="170" y="92" text-anchor="middle" font-size="10" fill="#8A4B12">입력이 흔들리면 답이 얼마나 변하나</text>
<rect x="360" y="40" width="300" height="80" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="510" y="77" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">안정성 — 알고리즘</text><text x="510" y="92" text-anchor="middle" font-size="10" fill="#3D4A8C">반올림을 얼마나 키우나</text>
<text x="340" y="150" text-anchor="middle" font-size="12" fill="#22303C">ill-conditioned 문제는 어떤 알고리즘으로도 정확히 못 푼다</text>
<text x="340" y="174" text-anchor="middle" font-size="10.5" fill="#D6455D">well-conditioned 인데 답이 틀리면 알고리즘 탓 — 작은 피벗 LU 가 그 예</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">κ = σ_max/σ_min. κ≈10ᵏ 이면 유효숫자 k 자리를 잃는다</text>
</svg>
<figcaption>수치선형대수의 출발점은 문제의 조건과 알고리즘의 안정성을 가르는 것이다. 조건수는 입력이 흔들릴 때 답이 얼마나 변하는지(σ_max/σ_min)이고, 안정성은 반올림을 알고리즘이 키우는지다. 악조건 문제는 어떤 방법으로도 정확히 못 풀고, 양조건 문제를 망치면 알고리즘 탓이다.</figcaption>
</figure>



## 조건수

$$\kappa(A) = \|A\|\|A^{-1}\| = \frac{\sigma_{\max}}{\sigma_{\min}} \ge 1$$

### 오차 증폭 부등식

$$\frac{\|\delta\mathbf{x}\|}{\|\mathbf{x}\|} \le \kappa(A)\,\frac{\|\delta\mathbf{b}\|}{\|\mathbf{b}\|}$$

입력의 상대오차가 $\kappa$ 배까지 증폭된다.

**경험칙**: $\kappa \approx 10^k$ 이면 유효숫자 $k$ 자리를 잃는다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="36" width="150" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="95" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">κ 10²</text><text x="95" y="83" text-anchor="middle" font-size="10" fill="#166B3A">14자리 남음</text><text x="95" y="128" text-anchor="middle" font-size="10.5" fill="#5E6B78">좋음</text><rect x="180" y="36" width="150" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="255" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">10⁸</text><text x="255" y="83" text-anchor="middle" font-size="10" fill="#8A4B12">8자리</text><text x="255" y="128" text-anchor="middle" font-size="10.5" fill="#5E6B78">주의</text><rect x="340" y="36" width="150" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="415" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">10¹⁴</text><text x="415" y="83" text-anchor="middle" font-size="10" fill="#D6455D">2자리</text><text x="415" y="128" text-anchor="middle" font-size="10.5" fill="#5E6B78">위험</text><rect x="500" y="36" width="150" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="575" y="68" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">&gt;10¹⁶</text><text x="575" y="83" text-anchor="middle" font-size="10" fill="#22303C">0자리</text><text x="575" y="128" text-anchor="middle" font-size="10.5" fill="#5E6B78">무의미</text>
<text x="340" y="156" text-anchor="middle" font-size="11" fill="#22303C">double 유효숫자 ≈ 16. det 로 판단하지 말 것</text>
<text x="340" y="178" text-anchor="middle" font-size="10.5" fill="#5E6B78">0.1 I₁₀₀ 은 det=10⁻¹⁰⁰ 이지만 κ=1. 최소 특이값이 실질 지표</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#166B3A">전처리는 스케일링·중심화로 κ 를 줄이는 일이기도 하다</text>
</svg>
<figcaption>경험칙: κ ≈ 10ᵏ 이면 유효숫자 k 자리를 잃는다. double 에서 κ&gt;10¹⁶ 이면 해가 무의미하다. 행렬식은 지표가 아니다. 전처리(스케일링)가 조건수를 줄이는 가장 싼 방법이기도 하다.</figcaption>
</figure>

`double` 은 약 16자리이므로

| $\kappa$ | 남는 유효숫자 | 평가 |
|---|---|---|
| $10^2$ | 14자리 | 좋음 |
| $10^8$ | 8자리 | 주의 |
| $10^{14}$ | 2자리 | 위험 |
| $>10^{16}$ | 0자리 | **의미 없음** |

### 악명 높은 예 — 힐베르트 행렬

$$H_{ij}=\frac{1}{i+j-1}$$

| $n$ | $\kappa(H_n)$ |
|---|---|
| 5 | $\approx 4.8\times10^5$ |
| 10 | $\approx 1.6\times10^{13}$ |
| 15 | $\approx 10^{17}$ |

$n=15$ 면 `double` 로는 어떤 알고리즘도 무의미하다. 이런 일이 벌어지는 이유는 $x^5$ 와 $x^6$ 처럼 차수가 높은 항들의 그래프 모양이 서로 거의 구별되지 않아, 열들이 사실상 평행해지기 때문이다. 다항식 회귀에서 $1, x, x^2, \dots$ 를 기저로 쓰면 정확히 이 힐베르트 행렬이 나오므로, 서로 직교하도록 미리 설계된 **직교 다항식(체비쇼프·르장드르)을 기저로 쓰는 것**이 표준 해법이다.

### 조건수를 판단하는 흔한 오해

$$A = 0.1\,I_{100}: \quad \det A = 10^{-100} \text{ 이지만 } \kappa(A)=1$$

**행렬식은 조건수의 지표가 아니다.**

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">불안정</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#D6455D">작은 피벗 소거, CGS, AᵀA</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">안정</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">PLU, 하우스홀더, SVD</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">우회</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">정규화, 더 많은 데이터, 다른 기저</text>
<text x="340" y="140" text-anchor="middle" font-size="11" fill="#22303C">안정한 알고리즘은 문제의 κ 이상으로 오차를 키우지 않는다</text>
<text x="340" y="164" text-anchor="middle" font-size="10.5" fill="#5E6B78">직교 변환(κ=1)을 쓰는 이유가 여기 있다</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#166B3A">문제가 나쁘면 알고리즘이 아니라 문제 자체를 바꿔야 한다</text>
</svg>
<figcaption>안정한 알고리즘(부분 피벗 LU, 하우스홀더 QR, SVD)은 문제의 조건수 이상으로 오차를 키우지 않는다. 고전 그람-슈미트와 정규방정식은 양조건 문제도 망칠 수 있다. 문제가 원래 나쁘면 정규화·데이터·기저를 바꿔 조건수 자체를 줄인다.</figcaption>
</figure>

$\det$ 은 스케일에 $n$제곱으로 반응하지만 조건수는 스케일 불변($\kappa(cA)=\kappa(A)$)이다.

## 부동소수점의 함정

### 반올림 오차

**기계 엡실론(machine epsilon)** 이란 1 에 더했을 때 결과가 1 과 달라지는 가장 작은 수다. `double` 에서는 $\epsilon \approx 2.2\times10^{-16}$ 이며, 그보다 작은 값을 1 에 더하면 표현할 자릿수가 없어 그냥 삼켜진다($1 + \epsilon/2 = 1$).

### 상쇄(catastrophic cancellation)

비슷한 크기의 두 수를 빼면 **유효숫자가 통째로 사라진다.**

$$1.23456789 - 1.23456788 = 0.00000001$$

9자리였던 유효숫자가 1자리가 된다. 값 자체는 작지만 **상대오차는 $10^8$ 배** 커진다.

**실전 회피 예** — 이차방정식의 근:

```c
// 나쁨: b가 크고 4ac가 작으면 -b + sqrt(b²-4ac) 에서 상쇄
x1 = (-b + sqrt(b*b - 4*a*c)) / (2*a);

// 좋음: 상쇄가 없는 근을 먼저 구하고 비에타 관계로 나머지
q  = -0.5 * (b + copysign(sqrt(b*b - 4*a*c), b));
x1 = q / a;
x2 = c / q;
```

분산 계산에서도 같은 일이 벌어진다.

$$\text{Var} = E[X^2]-(E[X])^2 \quad \text{(위험)} \qquad \text{vs} \qquad \frac{1}{n}\sum(x_i-\bar{x})^2 \quad \text{(안전)}$$

평균이 크고 분산이 작으면 $E[X^2]$ 과 $(E[X])^2$ 이 거의 같은 큰 수가 되어, 그 차이인 분산이 상쇄에 통째로 묻힌다. 실제로 **음수 분산**이 나오기도 한다. 데이터를 한 번만 훑으면서도 안전하게 갱신하는 **웰포드(Welford) 알고리즘**이 표준 해법이다.

### 결합법칙이 성립하지 않는다

$$(a+b)+c \ne a+(b+c) \quad \text{(부동소수점에서)}$$

큰 수부터 더하면 작은 수가 흡수되어 사라진다. 정확도가 중요하면 **카한 합산(Kahan summation)** 을 쓴다 — 손실된 하위 비트를 별도 변수에 누적해 되돌린다.

여기서 **리덕션(reduction)** 이란 배열의 값을 전부 합치거나 최댓값을 구하는 등 여러 값을 하나로 줄이는 연산을 말한다. GPU 에서는 이를 여러 스레드가 나눠 처리하는데 어느 조각이 먼저 끝나는지가 매번 달라 더하는 순서가 바뀌고, 결합법칙이 성립하지 않으니 결과의 마지막 자리가 실행마다 미세하게 달라진다. 딥러닝 학습의 비재현성 원인 중 하나다.

## 알고리즘 안정성

### 후방 안정(backward stable)

계산된 답 $\hat{\mathbf{x}}$ 가 **살짝 다른 문제의 정확한 해**이면 후방 안정이라 한다.

$$(A+\delta A)\hat{\mathbf{x}} = \mathbf{b}, \qquad \|\delta A\| = O(\epsilon)\|A\|$$

**후방(backward)** 이라는 말은 오차를 답 쪽에서 재지 않고 거꾸로 문제 쪽으로 떠넘겨 잰다는 뜻이다. "이 답은 진짜 답과 얼마나 다른가"가 아니라 "이 답을 정답으로 갖는 문제는 원래 문제와 얼마나 다른가"를 본다. 입력 데이터 자체에 이미 측정 오차가 있으므로, 그 오차 수준만큼만 문제를 흔든 것이라면 나무랄 데가 없다. 이것이 수치 알고리즘에 요구하는 현실적인 최선이며, "정확한 답"은 애초에 불가능하다.

### 안정성 비교

| 알고리즘 | 안정성 | 비고 |
|---|---|---|
| 부분 피벗팅 LU | 실용상 안정 | 이론적 최악 사례는 존재하나 실무에서 안 나옴 |
| 피벗팅 없는 LU | **불안정** | 작은 피벗에서 폭발 |
| **하우스홀더 QR** | 후방 안정 | 직교 변환 → $\kappa=1$ |
| 촐레스키 | 안정 | 양정치가 보장해줌 |
| **SVD** | 가장 안정 | 가장 비쌈 |
| 고전 그람-슈미트 | 불안정 | 직교성 손실 |
| 정규방정식 | 조건수 제곱 | $\kappa(A^TA)=\kappa(A)^2$ |

> **직교 변환은 오차를 증폭하지 않는다**($\|Q\mathbf{x}\|=\|\mathbf{x}\|$). 수치선형대수가 직교성에 집착하는 이유가 이 한 줄이다.

## 실무 체크리스트

1. **역행렬을 명시적으로 구하지 않는다** → `solve` 사용
2. **최소제곱에 정규방정식을 쓰지 않는다** → QR 또는 SVD (`lstsq`)
3. **부동소수점 동등 비교 금지** → `abs(a-b) < tol`
4. **비슷한 수의 뺄셈을 피한다** → 수식을 대수적으로 재배치
5. **조건수를 확인한다** → `np.linalg.cond(A)`
6. **ill-conditioned 라면 정규화** → 릿지 $(A^TA+\lambda I)$, 절단 SVD
7. **스케일링** → 열마다 단위가 다르면 표준화해 조건수를 낮춘다

```python
import numpy as np
print(np.linalg.cond(A))          # 조건수 확인
x = np.linalg.solve(A, b)         # inv(A) @ b 대신
x, *_ = np.linalg.lstsq(A, b, rcond=None)  # 최소제곱
```

## 정리

- **문제의 조건수**와 **알고리즘의 안정성**은 다른 개념이다. ill-conditioned 는 알고리즘으로 못 고친다.
- $\kappa=\sigma_{\max}/\sigma_{\min}$, $10^k$ 이면 유효숫자 $k$ 자리 손실. **행렬식은 지표가 아니다.**
- 상쇄는 유효숫자를 통째로 날린다 — 이차방정식·분산 계산이 대표 사례.
- 부동소수점 덧셈은 결합법칙이 성립하지 않는다 (카한 합산).
- 후방 안정성이 현실적 목표이며, **직교 변환 기반 알고리즘(QR·SVD)이 가장 안전**하다.
- 실무 규칙: `solve`/`lstsq` 사용, 조건수 확인, 필요하면 정규화·스케일링.
- 문제의 $\kappa$ 와 알고리즘 안정성은 다른 축이다. 양조건을 망치면 알고리즘 탓.
- $\kappa\approx 10^k$ 이면 유효숫자 $k$ 자리를 잃는다. $\det$ 로 판단하지 말 것.
