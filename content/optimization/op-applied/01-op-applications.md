---
id: op-applications
title: "응용 — MPC · 궤적 최적화 · 자원 배분"
level: advanced
minutes: 34
tags: ["MPC", "궤적최적화", "강건최적화"]
prereq: [op-problem-classes, op-constrained-methods]
summary: "이론을 실제 시스템에 붙이는 방법"
---

> 최적화가 실제로 쓰이는 세 가지 큰 영역을 본다. 공통점은 **"제약이 진짜 물리적 한계"** 라는 것이고, 그래서 제약 처리가 알고리즘 선택을 지배한다.

## 모델 예측 제어 (MPC)

매 시각마다 **미래 $N$ 스텝을 예측해 최적 입력열을 계산하고, 첫 입력만 적용한 뒤 다시 계산**한다.

$$\min_{\mathbf{u}_0,\dots,\mathbf{u}_{N-1}}\ \sum_{k=0}^{N-1}\left(\mathbf{x}_k^TQ\mathbf{x}_k+\mathbf{u}_k^TR\mathbf{u}_k\right)+\mathbf{x}_N^TP\mathbf{x}_N$$

$$\text{s.t.}\quad \mathbf{x}_{k+1}=A\mathbf{x}_k+B\mathbf{u}_k, \quad \mathbf{u}_{\min}\le\mathbf{u}_k\le\mathbf{u}_{\max}, \quad \mathbf{x}\in\mathcal{X}$$

여기서 $\mathbf{x}$ 는 시스템의 상태(위치·속도 등), $\mathbf{u}$ 는 우리가 넣는 입력(조향각·추력 등)이다. $Q$ 는 상태가 목표에서 벗어난 것에, $R$ 은 입력을 크게 쓴 것에 각각 매기는 벌점의 무게이며, 둘의 비율이 "얼마나 공격적으로 제어할 것인가"를 정한다. 마지막 $P$ 항은 예측 구간이 끝난 뒤의 몫을 대신 반영하는 **종말 비용**이다.

**선형 모델 + 이차 비용 + 선형 제약 = QP

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="16" y="40" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="91" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">예측 N스텝</text><text x="91" y="80" text-anchor="middle" font-size="10" fill="#3D4A8C">미래 창</text>
<rect x="182" y="40" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="257" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">QP 한 번</text><text x="257" y="80" text-anchor="middle" font-size="10" fill="#8A4B12">입력열 계산</text>
<rect x="348" y="40" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="423" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">첫 입력만</text><text x="423" y="80" text-anchor="middle" font-size="10" fill="#166B3A">적용</text>
<rect x="514" y="40" width="150" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="589" y="65" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">다시</text><text x="589" y="80" text-anchor="middle" font-size="10" fill="#22303C">되돌이 지평</text>
<text x="340" y="122" text-anchor="middle" font-size="11" fill="#22303C">선형 모델 + 이차 비용 + 선형 제약 = 매 주기 QP</text>
<text x="340" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">매번 실제 상태를 다시 재므로 모델 오차가 누적되지 않는다</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#166B3A">웜스타트가 실시간성의 열쇠. 이전 해를 다음 초기값으로</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#8A4B12">10ms 주리면 10ms 안에 QP 를 풀어야 한다</text>
</svg>
<figcaption>MPC는 미래 N스텝을 예측해 최적 입력열을 구하고 첫 입력만 적용한 뒤 창을 밀어 다시 푼다. 선형 동역학과 이차 비용이면 매 주기가 QP다. 실제 상태를 매번 다시 재므로 모델 오차가 쌓이지 않고, 웜스타트가 실시간성을 만든다.</figcaption>
</figure>

**. 매 제어 주기마다 QP 를 하나씩 푸는 셈이다.

### 왜 강력한가

| 특징 | 의미 |
|---|---|
| **제약을 명시적으로 처리** | 액추에이터 한계, 안전 영역을 직접 표현 |
| 다변수 시스템에 자연스러움 | 결합된 입출력을 함께 최적화 |
| 미래를 내다봄 | 예측 가능한 외란에 선제 대응 |
| **되돌이 지평(receding horizon)** | 계산한 입력열 중 첫 개만 쓰고 다음 주기에 처음부터 다시 계산한다. 내다보는 창이 시간과 함께 계속 밀려나므로 붙은 이름이며, 매번 실제 상태를 다시 재기 때문에 모델 오차가 누적되지 않는다 |

전통적 **PID 제어**(오차의 현재·누적·변화율에 비례해 입력을 정하는 고전 제어기)는 제약을 다룰 수 없다. 입력이 한계에 걸려 **포화(saturation)** 되면 적분항만 계속 쌓이는 **와인드업** 현상이 생겨 임시방편이 필요한데

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="40" y="40" width="280" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="180" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">PID</text><text x="180" y="87" text-anchor="middle" font-size="10" fill="#D6455D">제약 불가 · 포화 와인드업</text>
<rect x="360" y="40" width="280" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="500" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">MPC</text><text x="500" y="87" text-anchor="middle" font-size="10" fill="#166B3A">한계를 제약으로 넣음</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">제약이 진짜 물리적 한계일 때 알고리즘 선택이 갈린다</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">궤적 최적화는 직접 콜로케이션 + SQP. 희소성이 성능</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">iLQR/DDP 는 시간 구조로 O(N). 로봇·모델 기반 RL</text>
</svg>
<figcaption>PID는 제약을 다루지 못해 입력이 한계에 걸리면 적분항이 쌓이는 와인드업이 생긴다. MPC는 액추에이터 한계와 안전 영역을 제약으로 넣어 근본적으로 처리한다. 궤적 최적화는 희소 구조를 살린 SQP/내부점이 표준이다.</figcaption>
</figure>

, MPC 는 그 한계를 애초에 제약으로 넣어 근본적으로 처리한다.

### 실시간 요구

제어 주기가 10ms 면 **10ms 안에 QP 를 풀어야 한다.**

| 기법 | 효과 |
|---|---|
| **웜스타트** | 이전 해에서 시작 → 활성집합법이 몇 반복이면 수렴 |
| 명시적 MPC | 상태에 따른 최적 입력이 사실 **조각별 아핀 함수**(영역마다 다른 1차식) 임을 이용해, 그 영역 분할을 오프라인에서 미리 계산해 둔다. 실행 시에는 지금 상태가 어느 영역인지 찾아 대입만 하면 되므로 QP 를 풀 필요가 없다 |
| 전용 솔버 | OSQP, qpOASES — 임베디드용 경량 QP 솔버 |
| 지평 축소 | $N$ 을 줄여 문제 크기 감소 |

**웜스타트가 결정적**이다. 연속된 두 문제가 거의 같으므로, 이전 활성집합에서 출발하면 대부분 수렴한다.

### 안정성 보장

$N$ 스텝까지만 내다보므로 그 너머에서 시스템이 발산해도 최적화는 알 수 없다. 그래서 안정성이 자동으로 보장되지 않는다. **종말 비용 $P$ 와 종말 제약**(마지막 상태가 안전한 영역 안에 들어오도록 강제하는 것)을 적절히 설계하면, 그 비용이 리아푸노프 함수 역할을 하며 매 주기 감소함을 보일 수 있어 **폐루프**(제어기를 붙인 실제 시스템) 안정성이 증명된다.

## 궤적 최적화

로봇·드론·우주선의 경로를 계획한다.

$$\min\int_0^T \ell(\mathbf{x}(t),\mathbf{u}(t))\,dt \quad\text{s.t.}\quad \dot{\mathbf{x}}=\mathbf{f}(\mathbf{x},\mathbf{u}),\ \text{경로·종말 제약}$$

### 두 가지 접근

| 방식 | 설명 | 특징 |
|---|---|---|
| **직접법 (direct)** | 시간을 잘게 쪼개 유한 개 변수로 만든 뒤 일반 비선형 최적화(**NLP**)로 푼다 | 구현이 쉽고 제약 처리에 강함. 표준 |
| 간접법 (indirect) | **폰트랴긴 최대 원리**(제약 있는 최적제어의 필요조건을 주는 정리)로 방정식을 유도해 경계값 문제로 푼다 | 정확하지만 초기 추정에 민감 |

**직접법 세부**:

- **직접 슈팅(shooting)**: 입력만 변수로 두고 상태는 그 입력으로 시뮬레이션해 얻는다. 대포를 쏘아 착탄점을 보고 각도를 고치는 것과 같아 붙은 이름이며, 변수는 적지만 초기 입력의 작은 변화가 나중 상태를 크게 바꿔 민감하다.
- **다중 슈팅**: 구간을 여러 토막으로 나눠 각각 따로 쏘고, 이음매가 맞아야 한다는 제약을 건다. 오차가 멀리 전파되지 않아 수치적으로 안정하다.
- **직접 콜로케이션**: 상태와 입력을 전부 변수로 두고, 동역학은 "이웃한 시점끼리 이 관계를 만족하라"는 제약으로 넣는다. 각 제약이 인접 시점만 건드리므로 야코비안이 **블록 대각**의 희소 구조가 되어 대규모에 유리하다.

$$\text{동역학 제약}: \mathbf{x}_{k+1}-\mathbf{x}_k=\frac{h}{2}(\mathbf{f}_k+\mathbf{f}_{k+1}) \quad \text{(사다리꼴)}$$

**SQP 나 내부점법**으로 푼다. 희소성이 핵심이며, 제대로 활용하면 수천 개 변수도 실시간에 가깝게 풀린다.

### 미분동적계획법 (DDP/iLQR)

시간 구조를 활용해 **동적계획법 + 뉴턴법**을 결합한다.

- 후방 패스: 각 시점에서 이차 근사로 최적 제어 게인 계산
- 전방 패스: 게인을 적용해 새 궤적 생성

전체를 하나의 거대한 문제로 풀지 않고 "마지막 시점부터 거꾸로 한 스텝씩" 처리하기 때문에, 시간 스텝 수에 **선형인 $O(N)$** 으로 끝난다. 여기서 **게인(gain)** 이란 "상태가 계획에서 이만큼 벗어났으면 입력을 이만큼 고쳐라"는 되먹임 계수로, 궤적뿐 아니라 그 주변에서의 대응 규칙까지 함께 얻는다는 점이 강점이다. **모델 기반 강화학습과 로봇 실시간 제어**에서 널리 쓰인다.

## 자원 배분

$$\max\ \sum_i U_i(x_i) \quad\text{s.t.}\quad \sum_i x_i\le C,\ x_i\ge0$$

여기서 **효용함수 $U_i$** 는 사용자 $i$ 가 자원 $x_i$ 를 받았을 때 얻는 만족도다. 이것이 오목하다는 것은 **한계효용 체감**, 즉 이미 많이 가진 쪽에 하나 더 주는 것보다 적게 가진 쪽에 주는 것이 총합에 더 보탬이 된다는 뜻이다. 오목함수의 최대화는 볼록 문제이므로 전역 최적이 보장된다.

### 쌍대 분해와 분산 구현

라그랑주 승수 $\lambda$ 는 **자원의 가격**이다.

$$\text{각 사용자: } \max U_i(x_i)-\lambda x_i \qquad \text{중앙: } \lambda \leftarrow \lambda+\alpha\left(\sum x_i - C\right)$$

**중앙은 가격만 방송하고, 각 사용자는 자기 문제만 푼다.** 수요가 용량을 넘으면 가격이 오르고, 그러면 각자 알아서 사용량을 줄인다. 중앙이 개별 사용자의 효용함수를 알 필요조차 없어 정보 교환이 최소화되므로 분산 시스템에 이상적이다.

이 구조가 실제로 쓰이는 곳:

- **TCP 혼잡 제어** — 네트워크 유틸리티 최대화의 분산 해법으로 해석된다
- 전력망 실시간 가격 (LMP)
- 무선 자원 할당
- 클라우드 스케줄링

### 공정성 — 목적함수가 정책이다

| 효용 $U_i$ | 결과 |
|---|---|
| $x_i$ (선형) | 총합 최대 — 효율적이지만 자원을 잘 쓰는 한 명에게 몰아주는 결과가 나올 수 있다 |
| $\log x_i$ | **비례 공정(proportional fair)** — 로그는 0 근처에서 급격히 떨어지므로 아무도 굶기지 않으면서 효율도 챙긴다. 누군가의 몫을 1% 늘리려면 다른 누군가가 1% 넘게 잃어야 하는 균형점이다 |
| $-1/x_i$ | 적게 받은 쪽의 벌점이 훨씬 커져 지연 최소화 쪽으로 기운다 |
| $\min_i x_i$ | **최대최소 공정** — 가장 적게 받은 사람의 몫을 최대화한다. 가장 평등하지만 총량은 가장 적을 수 있다 |

**공정성 개념이 효용함수 선택으로 표현된다.** 정책적 판단이 수식 하나로 인코딩되는 것이다.

## 강건 최적화 — 불확실성 대응

데이터가 정확하지 않을 때 **최악의 경우를 보장**한다.

$$\min_\mathbf{x}\ \max_{\mathbf{a}\in\mathcal{U}}\ f(\mathbf{x},\mathbf{a})$$

불확실성 집합 $\mathcal{U}$ 가 타원체면 **SOCP**, 다면체면 **LP** 로 환원된다(앞 장 참조).

| 접근 | 특징 |
|---|---|
| **강건 최적화** | 최악의 경우 보장. 보수적일 수 있음 |
| **확률적 계획** | 최악이 아니라 **평균적으로** 좋은 답을 구한다. 대신 불확실성의 분포를 알아야 한다 |
| **기회 제약** | $P(\text{제약 만족})\ge1-\epsilon$. 최악까지는 아니어도 대부분의 경우 지키면 된다는 절충 |
| 분포적 강건 | 분포조차 정확히 모를 때, "추정한 분포에서 일정 거리 안의 모든 분포"에 대해 대비한다. 그 거리를 재는 데 쓰는 것이 **Wasserstein 거리**(한 분포를 다른 분포 모양으로 옮기는 최소 운반비)다 |

**강건 최적화가 필요한 이유**는 최적해가 추정 오차에 민감하기 때문이다. 최적화는 "가장 좋아 보이는 것"을 극단적으로 밀어붙이는데, 그 "좋아 보임"이 추정 오차 때문이라면 오차를 최대한 활용한 답이 나온다. 포트폴리오에서 기대수익 추정 오차를 무시하면 최적해가 몇몇 자산에 극단적으로 쏠리는 것이 그 예다. 강건 최적화는 이를 완화해 실무적으로 훨씬 안정적인 배분을 준다.

## 실무 조언

1. **모델링 언어부터 시도한다

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">자원 배분</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">쌍대 분해 · 가격=승수</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">효용 선택</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">공정성 정책</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">불확실성</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">강건 · 기회 제약</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">TCP 혼잡 신호와 전력망 LMP 가 같은 가격 구조</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">실행 불가능을 설계한다. 슬랙 + 벌점으로 항상 답이 나오게</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">모델링 언어부터. 희소성을 파괴하지 않는다</text>
</svg>
<figcaption>자원 배분은 쌍대 분해로 분산화되고 승수가 가격 역할을 한다. 효용함수 선택이 곧 공정성 정책이다. 불확실성은 강건 최적화와 기회 제약으로 다루고, 실무는 소프트 제약으로 실행 불가능을 설계한 뒤 모델링 언어부터 시도한다.</figcaption>
</figure>

** — CVXPY/JuMP 로 표준형에 들어가는지 확인
2. **웜스타트를 쓸 수 있는 구조인지 본다** — 반복해 푸는 문제라면 큰 차이
3. **희소성을 파괴하지 않는다** — 궤적 최적화의 블록 대각 구조가 성능의 핵심
4. **실행 불가능 상황을 설계한다** — 소프트 제약(슬랙 + 벌점)으로 항상 답이 나오게
5. **스케일링** — 변수·제약의 단위를 맞춰야 수치적으로 안정

## 정리

- **MPC = 매 주기 QP**. 제약을 명시적으로 다루는 것이 PID 대비 근본적 장점이며, **웜스타트**가 실시간성의 열쇠다.
- 궤적 최적화는 **직접 콜로케이션 + SQP/내부점**이 표준. 희소성 활용이 성능을 좌우한다.
- **iLQR/DDP** 는 시간 구조를 이용해 $O(N)$ 으로 푼다 — 로봇·모델 기반 RL 의 주력.
- 자원 배분은 **쌍대 분해로 분산화**되며, 승수가 가격 역할을 한다(TCP·전력망).
- **효용함수 선택이 공정성 정책**을 결정한다.
- 불확실성은 강건 최적화(SOCP/LP)·기회 제약·분포적 강건으로 다룬다.
- 효용함수 선택이 곧 공정성 정책이다. 무엇을 최대로 하느냐가 배분을 정한다.
- 불확실성은 강건 최적화(SOCP/LP), 기회 제약, 분포적 강건으로 다룬다.
