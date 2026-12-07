---
id: pr-markov
title: "확률과정과 마르코프 연쇄"
level: advanced
minutes: 38
tags: ["마르코프연쇄", "정상분포", "포아송과정", "MCMC"]
prereq: [pr-joint, pr-limit-theorems]
summary: "시간에 따라 변하는 확률 — 그리고 미래가 현재에만 의존할 때"
---

> 지금까지는 정지된 확률변수를 다뤘다. 이제 **시간에 따라 변하는** 확률변수의 모임을 본다. 그중 "미래가 과거 전체가 아니라 현재에만 의존"하는 마르코프 성질을 가진 과정이 다루기 쉽고, 놀랍도록 많은 현상을 설명한다.

## 확률과정

$$\{X_t : t\in T\}$$

**확률과정(stochastic process)** 이란 시각마다 하나씩 붙어 있는 확률변수들의 모임이다. 확률변수 하나가 "주사위 한 번"이라면 확률과정은 "시간에 따라 계속 굴러가는 주사위들"이고, 실제로 한 번 관측해 얻는 것은 시간에 따른 값의 궤적 하나다.

| 분류 | 예 |
|---|---|
| 이산시간·이산상태 | 마르코프 연쇄, 랜덤워크 |
| 이산시간·연속상태 | AR 모델, 시계열 |
| 연속시간·이산상태 | 포아송 과정, 출생-사망 과정 |
| 연속시간·연속상태 | 브라운 운동, 확률미분방정식 |

## 마르코프 성질

$$P(X_{n+1}=j\mid X_n=i, X_{n-1},\dots,X_0)=P(X_{n+1}=j\mid X_n=i)$$

> **"미래는 현재가 주어지면 과거와 독립이다."**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="prm1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="40" y="50" width="140" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="110" y="79" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">과거</text>
<rect x="270" y="50" width="140" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="340" y="79" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">현재</text>
<rect x="500" y="50" width="140" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="570" y="79" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">미래</text>
<path d="M180,75 H268" stroke="#9AAAB8" stroke-dasharray="5 4"/>
<path d="M410,75 H498" stroke="#1F8A4C" stroke-width="1.8" marker-end="url(#prm1)"/>
<text x="340" y="128" text-anchor="middle" font-size="11" fill="#22303C">현재가 주어지면 과거는 미래를 못 바꾼다</text>
<text x="340" y="152" text-anchor="middle" font-size="10.5" fill="#5E6B78">위치만으로는 부족하면 (위치, 속도) 로 상태를 확장한다</text>
<text x="340" y="174" text-anchor="middle" font-size="10.5" fill="#166B3A">RL 이 최근 프레임을 쌓는 이유 — 한 장으로는 방향을 모른다</text>
<text x="340" y="194" text-anchor="middle" font-size="10.5" fill="#8A4B12">n 단계 전이 = 행렬 거듭제곱 P^n. 대각화가 곧장 쓰인다</text>
</svg>
<figcaption>마르코프 성질: 미래는 현재가 주어지면 과거와 독립이다. 정보가 부족하면 상태를 확장해 마르코프로 만든다. 강화학습이 화면 한 장이 아니라 최근 프레임을 쌓는 이유다. n 단계 전이는 행렬 거듭제곱이고, 정상분포는 고유값 1 의 고유벡터다.</figcaption>
</figure>

현재 상태가 필요한 정보를 모두 담고 있다는 뜻이다.

**상태를 확장하면 마르코프로 만들 수 있다.** 공의 위치만 알면 다음에 어디로 갈지 알 수 없지만, (위치, 속도)를 함께 상태로 잡으면 과거를 더 볼 필요가 없어진다. 강화학습에서 게임 화면 한 장이 아니라 최근 프레임 여러 장을 쌓아 상태로 쓰는 이유가 정확히 이것이다. 한 장으로는 물체가 어느 방향으로 움직이는지 알 수 없기 때문이다.

## 전이행렬

$$P_{ij}=P(X_{n+1}=j\mid X_n=i), \qquad \sum_j P_{ij}=1$$

각 **행**의 합이 1인 행렬(행 확률벡터 관례). 열 관례를 쓰기도 하므로 문헌마다 전치 여부를 확인해야 한다.

### $n$단계 전이 — 채프먼-콜모고로프

$$P^{(n)}=P^n$$

**행렬 거듭제곱**이 곧 $n$단계 전이확률이다. 선형대수의 대각화가 여기서 직접 쓰인다.

$$P^n = QD^nQ^{-1}$$

## 상태 분류

| 용어 | 뜻 |
|---|---|
| 도달가능 | $i\to j$ 로 갈 수 있음 |
| **기약(irreducible)** | 모든 상태가 서로 도달 가능 |
| **주기** | 돌아오는 시점들의 최대공약수 |
| 비주기적 | 주기 = 1 |
| 재귀적 | 확률 1로 돌아옴 |
| 일시적 | 영영 안 돌아올 수 있음 |
| **흡수 상태** | 한 번 들어가면 못 나옴 |

**주기**가 2 라는 것은 짝수 스텝에만 제자리로 돌아올 수 있다는 뜻으로, 이런 연쇄는 두 무리 사이를 영원히 오가며 한 분포로 정착하지 않는다. 그래서 수렴 정리에 비주기 조건이 붙는다. **흡수 상태**의 예로는 게임의 종료 상태나 파산이 있다.

## 정상분포

$$\boldsymbol\pi P=\boldsymbol\pi, \qquad \sum_i\pi_i=1$$

**정상분포(stationary distribution)** 란 한 스텝 더 진행해도 변하지 않는 분포다. 개별 상태는 계속 옮겨 다니지만 전체 비율은 그대로인 평형 상태이며, 수식으로는 $P^T$ 의 고유값 1에 대응하는 고유벡터(합이 1 이 되도록 정규화한 것)다.

### 항상 $\lambda=1$ 이 존재하는 이유

행의 합이 1이므로 $P\mathbf{1}=\mathbf{1}$, 즉 $\mathbf{1}$ 이 고유값 1의 우고유벡터다. 고유값은 전치에서 보존되므로 $P^T$ 도 $\lambda=1$ 을 갖고, 그 고유벡터가 정상분포다.

### 수렴 정리

**기약이고 비주기적**이면 초기분포와 무관하게

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">π P = π</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">한 스텝 후에도 같은 분포</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">기약+비주기</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#166B3A">유일 · 초기값 무관 수렴</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">|λ2|</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">스펙트럼 갭 = 속도</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">행의 합이 1 이라 λ=1 은 항상 있다. 전치의 고유벡터가 π</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">주기가 2 면 두 무리 사이를 오가며 한 분포에 안 앉는다</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">MCMC 혼합 속도가 |λ2| 로 재진다</text>
</svg>
<figcaption>정상분포는 한 스텝을 더해도 변하지 않는 분포다. 기약이고 비주기면 유일하고 어디서 시작해도 거기로 간다. 수렴 속도는 두 번째 고유값 |λ2| 가 정하며 이것이 MCMC 의 혼합 속도 지표다. 주기 2 연쇄는 두 집합을 오가 정착하지 못한다.</figcaption>
</figure>



$$\boldsymbol\pi_n \to \boldsymbol\pi \quad \text{(유일한 정상분포)}$$

### 수렴 속도 — 스펙트럼 갭

페론-프로베니우스 정리에 의해 $\lambda_1=1$ 이 유일한 최대 고유값이고 나머지는 $|\lambda_i|<1$ 이다.

$$\|\boldsymbol\pi_n-\boldsymbol\pi\|=O(|\lambda_2|^n)$$

**두 번째 고유값이 섞이는 속도를 결정한다.** 여기서 **믹싱 타임(mixing time)** 이란 초기 상태의 흔적이 지워지고 정상분포에 충분히 가까워지기까지 걸리는 스텝 수다. $|\lambda_2|$ 가 1 에 가까우면 그 성분이 좀처럼 사그라들지 않아 수렴이 매우 느리다. 상태 공간이 좁은 통로로 나뉘어 있어 한쪽에서 다른 쪽으로 건너가기 어려울 때 이런 일이 벌어진다.

$$t_{mix}\approx\frac{1}{1-|\lambda_2|}$$

MCMC 샘플러의 성능 지표가 정확히 이것이며, "체인이 섞이지 않는다"는 말은 $|\lambda_2|\approx1$ 이라는 뜻이다.

### 세부 균형 — MCMC 의 설계 원리

$$\pi_iP_{ij}=\pi_jP_{ji} \quad \forall i,j$$

**세부 균형(detailed balance)** 이란 $i$ 에서 $j$ 로 흘러가는 양과 $j$ 에서 $i$ 로 흘러오는 양이 쌍마다 정확히 맞아떨어진다는 조건이다. 전체 총량만 맞는 것보다 훨씬 강한 요구이며, 이를 만족하는 연쇄를 **가역(reversible)** 이라 한다. 쌍마다 균형이 맞으면 전체도 당연히 균형이므로 $\boldsymbol\pi$ 가 자동으로 정상분포가 된다.

> **MCMC 는 이 조건을 거꾸로 이용한다.** 원하는 분포 $\pi$ 를 정해놓고 세부 균형을 만족하는 전이확률을 설계하면, 그 연쇄를 돌리는 것만으로 $\pi$ 에서 샘플링할 수 있다.

**메트로폴리스-헤이스팅스 수락 확률**:

$$\alpha=\min\left(1,\frac{\pi(x')q(x\mid x')}{\pi(x)q(x'\mid x)}\right)$$

여기서 $q$ 는 다음 후보를 제안하는 분포이고, $\alpha$ 는 그 후보를 받아들일 확률이다. 밀도가 높은 곳으로 가는 제안은 항상 받아들이고 낮은 곳으로 가는 제안은 확률적으로만 받아들여, 결과적으로 $\pi$ 에 비례하는 빈도로 머물게 된다. 결정적인 것은 분자와 분모에 $\pi$ 가 비율로만 들어가 **정규화 상수가 약분되어 사라진다**는 점이다. 베이지안 사후분포처럼 분모의 적분을 계산할 수 없는 분포에서도 샘플링할 수 있는 이유가 이것이다.

## 포아송 과정

연속시간에서 사건이 무작위로 발생하는 과정. 세 가지 동등한 정의가 있다.

1. $N(t)\sim\text{Poisson}(\lambda t)$ 이고 **독립증분** — 겹치지 않는 시간 구간에서 일어난 사건 수가 서로 독립이라는 뜻이다
2. **사건 간격이 $\text{Exp}(\lambda)$ 이고 독립**
3. 미소 구간 $h$ 에서 사건 1개 확률 $\lambda h+o(h)$, 2개 이상은 $o(h)$

### 성질

- **중첩**: 독립 포아송 과정 $\lambda_1,\lambda_2$ 를 합치면 $\lambda_1+\lambda_2$
- **분할**: 각 사건을 확률 $p$ 로 분류하면 $\lambda p$ 인 독립 포아송 과정
- **조건부 균등**: $[0,t]$ 에 $n$개 발생했다면, 그 시각들은 균등분포한 $n$개의 순서통계량과 같다

### 응용

대기행렬 이론 M/M/1 (도착 포아송, 서비스 지수):

$$\rho=\frac{\lambda}{\mu} < 1 \implies L=\frac{\rho}{1-\rho} \text{ (평균 대기 인원)}$$

**M/M/1** 은 도착이 포아송(Markov), 서비스 시간이 지수(Markov), 창구가 1개라는 뜻의 표기다. $\rho$ 는 **이용률**(도착률 ÷ 처리율)이고, $\rho\ge1$ 이면 들어오는 속도가 처리 속도를 넘어 줄이 무한히 길어진다. 문제는 그 전부터인데, $\rho=0.9$ 면 평균 대기 인원이 9명이지만 $\rho=0.99$ 면 99명으로 뛴다. 이용률을 100% 가까이 올릴수록 지연시간이 급격히 치솟으므로, 시스템 설계에서 여유(headroom)를 두는 것이다.

## 랜덤워크와 브라운 운동

### 단순 랜덤워크

$$S_n=\sum_{i=1}^n X_i, \qquad X_i=\pm1 \text{ (확률 } \tfrac12)$$

$$E[S_n]=0, \qquad \text{Var}(S_n)=n \implies |S_n|\sim\sqrt n$$

**확산 거리가 $\sqrt{\text{시간}}$ 에 비례**한다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="40" width="200" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="120" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">랜덤워크</text><text x="120" y="87" text-anchor="middle" font-size="10" fill="#3D4A8C">위치 ~ √n 확산</text>
<rect x="240" y="40" width="200" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">브라운 운동</text><text x="340" y="87" text-anchor="middle" font-size="10" fill="#8A4B12">연속 · 미분 불가</text>
<rect x="460" y="40" width="200" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">확산 모델</text><text x="560" y="87" text-anchor="middle" font-size="10" fill="#166B3A">브라운을 되돌린다</text>
<text x="340" y="136" text-anchor="middle" font-size="11" fill="#22303C">포아송 과정: 개수는 포아송, 간격은 지수. ρ→1 이면 대기 폭발</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">세부 균형만 맞추면 정규화 상수 없이 원하는 분포에서 샘플링 (MH)</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#166B3A">이미지 확산 모델의 순방향이 곧 브라운 운동</text>
</svg>
<figcaption>랜덤워크의 위치는 √n 으로 퍼지고, 그 연속 극한이 브라운 운동이다. 경로는 연속이지만 미분 불가능하다. 확산 모델은 이 잡음 추가를 되돌리도록 학습한다. 포아송 과정은 개수와 간격의 이중 얼굴이고, 점유율 ρ→1 에서 대기가 폭발한다.</figcaption>
</figure>

확산 현상의 보편적 특징이다.

$\sqrt n$ 인 이유는 각 걸음이 독립이라 분산이 더해지기 때문이다. 잉크가 물에 퍼지는 속도가 시간에 비례하지 않고 그 제곱근에 비례하는 것도 같은 이유다.

1·2차원 랜덤워크는 확률 1로 원점에 돌아오지만(재귀적), **3차원 이상은 돌아오지 않을 수 있다**(일시적). 차원이 높을수록 갈 수 있는 방향이 많아 한번 멀어지면 되찾아오기 어렵기 때문이다. "술 취한 사람은 집에 돌아오지만 술 취한 새는 못 돌아온다"는 유명한 표현이 이것이다.

### 브라운 운동 (위너 과정)

랜덤워크의 연속 극한.

$$W(0)=0, \quad W(t)-W(s)\sim N(0,t-s), \quad \text{독립증분}$$

- 연속이지만 **어디서도 미분 불가능**하다. 아무리 확대해도 매끄러워지지 않고 여전히 들쭉날쭉하기 때문에 접선을 그을 수 없다. 그래서 "속도"가 정의되지 않고, 보통의 미분방정식 대신 확률미분방정식이 필요해진다
- **프랙탈(자기 유사성)** — 어느 배율로 확대해도 통계적으로 같은 모습이 나온다
- 확률미분방정식·금융 모델(블랙-숄즈)·확산 모델(생성 AI)의 기반

> 최근 이미지 생성의 **확산 모델(diffusion model)** 이 정확히 이 과정을 역으로 되돌리는 방식으로 동작한다. 잡음을 점진적으로 더하는 순방향 과정이 브라운 운동이고, 그것을 되돌리는 법을 학습한다.

## 정리

- 마르코프 성질 = **미래는 현재만 알면 된다**. 상태를 확장하면 마르코프로 만들 수 있다.
- $n$단계 전이 = **행렬 거듭제곱** → 대각화가 직접 쓰인다.
- 정상분포 = $\lambda=1$ 의 고유벡터. **기약 + 비주기** 이면 유일하고 수렴한다.
- **수렴 속도는 $|\lambda_2|$**(스펙트럼 갭)가 결정한다 — MCMC 성능 지표.
- 세부 균형을 만족하도록 설계하면 원하는 분포에서 샘플링할 수 있다(MH 알고리즘, 정규화 상수 불필요).
- 포아송 과정: 개수는 포아송, **간격은 지수**. 중첩·분할 성질. $\rho\to1$ 에서 대기가 폭발.
- 랜덤워크는 $\sqrt n$ 확산. 브라운 운동은 연속이지만 미분 불가능하며 확산 모델의 기반.
- 상태를 (위치, 속도)처럼 확장하면 비마르코프도 마르코프가 된다.
- 3차원 이상 랜덤워크는 원점으로 안 돌아올 수 있다. 술 취한 새는 못 돌아온다.
