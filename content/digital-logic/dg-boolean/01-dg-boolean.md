---
id: dg-boolean
title: "불 대수와 논리 게이트 — 대수 법칙이 곧 회로 변형이다"
level: basic
minutes: 28
tags: ["불대수", "드모르간", "SOP", "POS", "NAND완전성"]
prereq: [dg-number]
summary: "식을 줄이는 것과 트랜지스터를 줄이는 것이 같은 일인 이유"
---

## 1. 불 대수는 왜 보통 대수와 다른가

두 값 $\{0, 1\}$ 위에서 정의된 대수다. 익숙한 산술과 결정적으로 다른 지점이 있다.

$$x + x = x, \qquad x \cdot x = x \qquad (\text{멱등})$$

$$x + 1 = 1, \qquad x \cdot 0 = 0 \qquad (\text{지배})$$

$x + x = 2x$ 가 아니다. 여기서 $+$ 는 OR 이고 값은 두 개뿐이기 때문이다. **이 차이가 논리식을 산술식보다 훨씬 공격적으로 줄일 수 있게 해 준다.**

### 반드시 손에 익혀야 할 정리

| 이름 | 식 |
|---|---|
| 교환 | $x+y = y+x$ |
| 결합 | $(x+y)+z = x+(y+z)$ |
| 분배 | $x(y+z) = xy + xz$ |
| **분배(OR 쪽)** | $x + yz = (x+y)(x+z)$ |
| 흡수 | $x + xy = x$ |
| **흡수(변형)** | $x + \overline{x}y = x + y$ |
| 합의 | $xy + \overline{x}z + yz = xy + \overline{x}z$ |
| 드모르간 | $\overline{x+y} = \overline{x}\,\overline{y}$ |

$x + yz = (x+y)(x+z)$ 는 보통 대수에서 성립하지 않는다. 불 대수에서만 되는 이 성질 덕분에 SOP 와 POS 를 자유롭게 오갈 수 있다.

> **합의 정리(consensus)** 는 시험에서 자주 놓치는 항목이다. $yz$ 는 이미 앞의 두 항이 덮고 있어 논리적으로는 없어도 된다. 다만 3장에서 보듯 **이 잉여항이 글리치를 막는 데 필요한 경우**가 있다. 논리적 잉여와 물리적 잉여는 다르다.

## 2. 드모르간 — 회로도를 뒤집는 도구

$$\overline{x + y} = \overline{x} \cdot \overline{y}, \qquad \overline{x \cdot y} = \overline{x} + \overline{y}$$

말로 옮기면 **"버블을 게이트 통과시키면 AND ↔ OR 이 바뀐다"** 이다.

```
NAND                        =  버블 달린 OR
 x ──┐                          x ──o┐
     │AND ──o── out    ≡            │OR ── out
 y ──┘                          y ──o┘
```

실무에서 이 등가 변형이 중요한 이유는, CMOS 에서 **NAND/NOR 가 AND/OR 보다 싸기** 때문이다. AND 게이트는 사실상 NAND 뒤에 인버터를 붙여 만든다. 그래서 합성 도구는 AND-OR 로 쓴 설계를 NAND-NAND 로 바꿔 게이트 단수와 트랜지스터 수를 줄인다.

## 3. 진리표에서 식으로 — SOP 와 POS

3변수 함수 $F$ 가 이렇게 주어졌다고 하자.

| $A$ | $B$ | $C$ | $F$ |
|---|---|---|---|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 0 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 |

**SOP (최소항의 합)** — 출력이 1 인 행을 모은다.

$$F = \sum m(1, 3, 6, 7) = \overline{A}\,\overline{B}C + \overline{A}BC + AB\overline{C} + ABC$$

**POS (최대항의 곱)** — 출력이 0 인 행을 모으되 **변수를 반전**시킨다.

$$F = \prod M(0, 2, 4, 5) = (A+B+C)(A+\overline{B}+C)(\overline{A}+B+C)(\overline{A}+B+\overline{C})$$

| | 최소항 $m_i$ | 최대항 $M_i$ |
|---|---|---|
| 모으는 행 | $F=1$ 인 행 | $F=0$ 인 행 |
| 변수 표기 | 0 이면 반전 | **1 이면 반전** |
| 결합 방식 | 항끼리 OR | 항끼리 AND |

$$m_i = \overline{M_i}$$

두 표현은 **같은 함수**다. 어느 쪽이 더 짧은지는 함수마다 다르므로, 1 이 적으면 SOP 를, 0 이 적으면 POS 를 쓰는 편이 유리하다.

## 4. 게이트와 물리적 비용

| 게이트 | CMOS 트랜지스터 수 | 비고 |
|---|---|---|
| NOT | 2 | |
| NAND2 | 4 | 가장 싸다 |
| NOR2 | 4 | PMOS 직렬이라 NAND 보다 느린 편 |
| AND2 | 6 | NAND + NOT |
| OR2 | 6 | NOR + NOT |
| XOR2 | 8~12 | 구현 방식에 따라 다름 |

**CMOS 는 본질적으로 반전 논리다.** 풀업(PMOS)과 풀다운(NMOS)이 상보적으로 동작하므로 자연스럽게 나오는 것이 NAND/NOR 이고, AND/OR 는 거기에 인버터를 덧붙인 형태다. 논리식에서 항 하나를 줄이면 실제로 트랜지스터 수와 면적, 전력이 줄어든다. **식을 줄이는 일이 곧 칩을 줄이는 일이다.**

## 5. 기능적 완전성 — NAND 하나면 충분하다

어떤 게이트 집합으로 **모든 불 함수**를 만들 수 있으면 기능적으로 완전하다고 한다. $\{\text{AND}, \text{OR}, \text{NOT}\}$ 이 완전한 것은 SOP 로 어떤 진리표든 쓸 수 있으니 당연하다.

놀라운 것은 **NAND 하나만으로도 완전**하다는 사실이다.

$$\text{NOT}: \quad \overline{x} = \overline{x \cdot x}$$

$$\text{AND}: \quad xy = \overline{\overline{xy}} = \text{NAND}(\text{NAND}(x,y),\ \text{NAND}(x,y))$$

$$\text{OR}: \quad x+y = \overline{\overline{x}\cdot\overline{y}} = \text{NAND}(\overline{x},\ \overline{y})$$

NOR 도 마찬가지로 완전하다. 반면 $\{\text{AND}, \text{OR}\}$ 은 **완전하지 않다** — 반전을 만들 수 없어 단조 함수만 표현된다.

> 이 성질은 이론적 호기심이 아니다. 초기 표준 로직 IC(7400 시리즈)가 NAND 를 기본으로 삼았고, 지금도 게이트 어레이나 표준 셀 라이브러리가 NAND/NOR 중심으로 구성되는 근거다.

## 6. XOR — 따로 기억해 둘 만한 게이트

$$x \oplus y = x\overline{y} + \overline{x}y$$

| 성질 | 식 |
|---|---|
| 항등원 | $x \oplus 0 = x$ |
| 반전 | $x \oplus 1 = \overline{x}$ |
| 자기소거 | $x \oplus x = 0$ |
| 결합·교환 | 성립 |

$x \oplus x = 0$ 이라는 성질에서 **XOR 은 되돌릴 수 있는 연산**이 된다. $a \oplus k \oplus k = a$ 이므로 같은 회로가 암호화와 복호화를 겸한다. 패리티 계산, LFSR, 가산기의 합 비트가 모두 XOR 위에 서 있다.

$$\text{패리티}(x_1 \ldots x_n) = x_1 \oplus x_2 \oplus \cdots \oplus x_n$$

## 7. 정리

- 불 대수의 **멱등·흡수·합의** 정리가 식을 줄이는 실질적 도구다
- **드모르간은 회로도 변형 규칙**이다 — AND-OR 를 NAND-NAND 로 바꾸는 근거
- SOP 는 1 인 행, POS 는 0 인 행에서 나오며 **같은 함수의 두 얼굴**이다
- CMOS 에서는 NAND/NOR 가 가장 싸다. **식의 항 하나 = 실제 트랜지스터**
- NAND 또는 NOR 하나면 모든 논리를 만들 수 있다
