---
id: ml-tree
title: "결정트리 — 불순도로 공간을 자르기"
level: core
minutes: 33
tags: ["결정트리", "지니", "엔트로피", "가지치기"]
prereq: [ml-formulation]
summary: "해석 가능하지만 혼자서는 약한, 앙상블의 기본 블록"
---

## 1. 모델의 형태

결정트리는 입력공간을 **축에 평행한 사각형 영역** $R_1,\dots,R_M$ 으로 분할하고 각 영역에 상수를 할당한다.

$$f(x)=\sum_{m=1}^M c_m\,\mathbb{1}[x\in R_m]$$

<figure>
<svg width="680" viewBox="0 0 680 226" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<g stroke="#9AAAB8" stroke-width="1.4"><line x1="170" y1="44" x2="90" y2="92"/><line x1="170" y1="44" x2="250" y2="92"/><line x1="250" y1="112" x2="200" y2="160"/><line x1="250" y1="112" x2="300" y2="160"/></g>
<g font-size="11.5" text-anchor="middle">
<rect x="110" y="20" width="120" height="26" rx="6" fill="#FFF" stroke="#22303C"/><text x="170" y="38" fill="#22303C">소득 &lt; 5천만?</text>
<text x="118" y="70" font-size="10.5" fill="#5E6B78">예</text><text x="222" y="70" font-size="10.5" fill="#5E6B78">아니오</text>
<rect x="40" y="92" width="100" height="40" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="90" y="110" fill="#D6455D" font-weight="700">R₁: 거절</text><text x="90" y="125" fill="#5E6B78" font-size="10">승인율 12%</text>
<rect x="190" y="92" width="120" height="26" rx="6" fill="#FFF" stroke="#22303C"/><text x="250" y="110" fill="#22303C">부채비율 &lt; 40%?</text>
<rect x="150" y="160" width="100" height="40" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="200" y="178" fill="#166B3A" font-weight="700">R₂: 승인</text><text x="200" y="193" fill="#5E6B78" font-size="10">승인율 91%</text>
<rect x="260" y="160" width="100" height="40" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="310" y="178" fill="#8A4B12" font-weight="700">R₃: 심사</text><text x="310" y="193" fill="#5E6B78" font-size="10">승인율 48%</text>
</g>
<line x1="380" y1="14" x2="380" y2="216" stroke="#E1E7EC"/>
<rect x="420" y="24" width="100" height="160" fill="#FDF1F3"/><rect x="520" y="24" width="140" height="80" fill="#FBF7EE"/><rect x="520" y="104" width="140" height="80" fill="#E7F5EC"/>
<rect x="420" y="24" width="240" height="160" fill="none" stroke="#9AAAB8"/>
<line x1="520" y1="24" x2="520" y2="184" stroke="#22303C" stroke-width="2"/><line x1="520" y1="104" x2="660" y2="104" stroke="#22303C" stroke-width="2"/>
<g font-size="12.5" font-weight="700" text-anchor="middle"><text x="470" y="108" fill="#D6455D">R₁</text><text x="590" y="68" fill="#8A4B12">R₃</text><text x="590" y="148" fill="#166B3A">R₂</text></g>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="620" y="202">소득 →</text><text x="520" y="200" fill="#22303C">5천만</text></g>
<text x="412" y="108" text-anchor="end" font-size="10.5" fill="#5E6B78" transform="rotate(-90 404 104)">부채비율 →</text>
<text x="656" y="98" text-anchor="end" font-size="10" fill="#22303C">40%</text>
</svg>
<figcaption>왼쪽 트리의 각 질문은 오른쪽 특징공간에서 축에 평행한 직선 하나다. 첫 분할(소득)은 전체를 가로지르고, 두 번째 분할(부채비율)은 오른쪽 절반 안에서만 긋는다. 잎 하나가 사각형 영역 하나이고, 그 안에서는 예측이 상수다. "소득이 높을 때만 부채비율이 중요하다"는 상호작용이 구조에 자연스럽게 담겨 있다.</figcaption>
</figure>

- 회귀: $c_m$ = 영역 내 평균
- 분류: $c_m$ = 영역 내 최빈 클래스(확률은 클래스 비율)

여기서 **구분상수 함수(piecewise constant)** 란 영역마다 하나의 값으로 고정된, 계단처럼 생긴 함수를 말한다. 이 점이 트리의 모든 장단점을 결정한다. 매끄러운 직선(예: $y=x$)을 계단으로 흉내 내야 해서 비효율적이지만, **상호작용**(두 특징이 함께 작용해야 의미가 생기는 관계)과 비선형성은 자연스럽게 잡는다.

## 2. 학습 — 탐욕적 분할

가능한 모든 트리 중 최적을 찾는 것은 **NP-난해**하다. 이는 "경우의 수가 너무 많아 현실적인 시간 안에 정답을 보장할 수 없는 문제"라는 뜻이다.

그래서 **탐욕법(greedy)** 을 쓴다. 전체를 내다보지 않고 **지금 이 순간 가장 좋아 보이는 분할 하나**를 고르고 넘어가는 방식이다. 전체 최적을 보장하지는 않지만 빠르고 실용적이다.

$$\min_{j,s}\left[\min_{c_1}\sum_{x_i\in R_1(j,s)}(y_i-c_1)^2 + \min_{c_2}\sum_{x_i\in R_2(j,s)}(y_i-c_2)^2\right]$$

특징 $j$ 와 분할점 $s$ 를 전부 훑는다. 연속형 특징은 정렬 후 인접값 사이 중점만 보면 되므로 $O(nd\log n)$.

### 불순도 측도

"좋은 분할"이란 무엇일까? 나눈 뒤 각 쪽이 **한 가지 클래스로 순수해질수록** 좋은 분할이다. 이 섞인 정도를 재는 값이 **불순도(impurity)** 다. 한 클래스만 있으면 0, 반반씩 섞여 있으면 최대가 된다.

| 측도 | 식 | 성질 |
|---|---|---|
| 지니 | $1-\sum_k p_k^2$ | 계산 빠름, CART 기본 |
| 엔트로피 | $-\sum_k p_k\log p_k$ | 정보이론적 해석, 약간 더 균형 분할 |
| 오분류율 | $1-\max_k p_k$ | **미분 불가·둔감** → 성장에 부적합 |

**정보이득(information gain)** 이란 나누기 전의 불순도에서 나눈 뒤의 불순도 평균을 뺀 값, 즉 "이 분할로 얼마나 깨끗해졌는가"다.

$$\text{정보이득} = H(\text{부모}) - \sum_m \frac{n_m}{n}H(\text{자식})$$

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="190" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">이진 분류의 불순도 (양성 비율 p)</text>
<line x1="60" y1="190" x2="320" y2="190" stroke="#9AAAB8"/><line x1="60" y1="30" x2="60" y2="190" stroke="#9AAAB8"/>
<path d="M60,190 65,169 70,154 76,141 81,130 86,120 91,111 96,102 102,95 107,88 112,82 117,76 122,71 128,66 133,62 138,58 143,54 148,51 154,49 159,46 164,44 169,43 174,42 180,41 185,40 190,40 195,40 200,41 206,42 211,43 216,44 221,46 226,49 232,51 237,54 242,58 247,62 252,66 258,71 263,76 268,82 273,88 278,95 284,102 289,111 294,120 299,130 304,141 310,154 315,169 320,190" fill="none" stroke="#3D4A8C" stroke-width="2.2"/>
<path d="M60,190 65,178 70,167 76,156 81,146 86,136 91,127 96,118 102,109 107,101 112,94 117,87 122,81 128,75 133,69 138,64 143,59 148,55 154,52 159,49 164,46 169,44 174,42 180,41 185,40 190,40 195,40 200,41 206,42 211,44 216,46 221,49 226,52 232,55 237,59 242,64 247,69 252,75 258,81 263,87 268,94 273,101 278,109 284,118 289,127 294,136 299,146 304,156 310,167 315,178 320,190" fill="none" stroke="#1F8A4C" stroke-width="2.2"/>
<path d="M60,190 190,40 320,190" fill="none" stroke="#D6455D" stroke-width="2.2"/>
<g font-size="11" font-weight="700"><line x1="70" y1="218" x2="84" y2="218" stroke="#3D4A8C" stroke-width="2.2"/><text x="88" y="222" fill="#3D4A8C">엔트로피/2</text><line x1="166" y1="218" x2="180" y2="218" stroke="#1F8A4C" stroke-width="2.2"/><text x="184" y="222" fill="#1F8A4C">지니</text><line x1="230" y1="218" x2="244" y2="218" stroke="#D6455D" stroke-width="2.2"/><text x="248" y="222" fill="#D6455D">오분류율</text></g>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="60" y="206">0</text><text x="190" y="206">0.5</text><text x="320" y="206">1</text></g>
<text x="190" y="166" text-anchor="middle" font-size="10.5" fill="#D6455D">직선 두 개 — 오목하지 않다</text>
<line x1="350" y1="10" x2="350" y2="222" stroke="#E1E7EC"/>
<text x="515" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">부모 (40+, 40−) 를 나누는 두 후보</text>
<g font-size="11.5">
<text x="366" y="48" font-weight="700" fill="#22303C">분할 ①</text><text x="430" y="48" fill="#22303C">(30+,10−) | (10+,30−)</text>
<text x="366" y="68" fill="#D6455D">오분류율 0.25</text><text x="490" y="68" fill="#1F8A4C">지니 0.375</text>
<text x="366" y="104" font-weight="700" fill="#22303C">분할 ②</text><text x="430" y="104" fill="#22303C">(20+,40−) | (20+,0−)</text>
<text x="366" y="124" fill="#D6455D">오분류율 0.25</text><text x="490" y="124" fill="#1F8A4C" font-weight="700">지니 0.333 ✓</text>
</g>
<rect x="364" y="146" width="302" height="62" rx="8" fill="#FFF" stroke="#E1E7EC"/>
<text x="515" y="168" text-anchor="middle" font-size="11" fill="#D6455D">오분류율: 두 분할이 똑같다 (둘 다 0.5 → 0.25)</text>
<text x="515" y="188" text-anchor="middle" font-size="11" fill="#166B3A">지니: ② 가 낫다 — 완전히 순수한 잎 (20+,0−) 을 만들었다</text>
<text x="515" y="204" text-anchor="middle" font-size="10" fill="#5E6B78">순수한 잎은 더 이상 나눌 필요가 없어 다음 단계가 쉬워진다</text>
</svg>
<figcaption>지니와 엔트로피는 위로 볼록(오목 함수)이라, 자식의 가중평균이 부모보다 항상 낮게 나와 "순도 개선"을 민감하게 잡는다. 오분류율은 꺾인 직선이라 다수 클래스가 바뀌지 않는 분할의 개선을 0 으로 본다.</figcaption>
</figure>

> 지니와 엔트로피의 실제 성능 차이는 거의 없다(둘 다 오목함수라 순수한 분할을 선호). 반면 **오분류율은 안 된다**: 자식 노드의 다수 클래스가 안 바뀌면 개선이 0으로 보이지만 실제로는 확률이 개선된 경우가 있다. 오목성이 강할수록 "순도 향상"을 민감하게 잡는다.

## 3. 과적합과 가지치기

여기서 **가지치기(pruning)** 란 너무 자란 트리의 가지를 잘라 단순하게 만드는 작업이다. 끝까지 키운 트리는 **잎**(더 이상 나뉘지 않는 맨 끝 노드)마다 샘플이 하나씩 남아 훈련 데이터를 통째로 외운 상태가 된다. 훈련오차는 0 이지만 완전한 과적합이다. 두 가지 억제책이 있다.

**사전 가지치기(early stopping)**: `max_depth`, `min_samples_leaf`, `min_impurity_decrease`. 빠르지만 근시안적이다 — 지금은 이득이 없어도 두 단계 뒤에 큰 이득이 나는 분할을 놓친다(XOR 구조가 대표적).

**사후 가지치기(cost-complexity pruning)**: 크게 키운 뒤 잘라낸다.

$$C_\alpha(T)=\sum_{m=1}^{|T|}\sum_{x_i\in R_m}(y_i-c_m)^2 + \alpha|T|$$

$\alpha$ 를 키우며 **약한 링크(가장 이득이 적은 서브트리)** 를 순서대로 잘라내면 중첩된 트리 열이 생기고, 그중 CV 최적을 고른다. 이론적으로 더 낫지만 실무에서는 앙상블이 이 역할을 대체하는 경우가 많다.

## 4. 트리의 장단점

**장점**
- 스케일링·정규화 불필요 — 값의 크기가 아니라 **대소 순서만** 쓰기 때문
- **단조변환에 불변**. 여기서 단조변환이란 순서를 바꾸지 않는 변환($\log$, 제곱근 등)으로, $x$ 를 쓰든 $\log x$ 를 쓰든 분할 결과가 같다
- 결측치 처리 내장 가능(대리 분할, 또는 XGBoost 의 기본 방향 학습)
- 범주형·수치형 혼합 자연스러움
- 상호작용을 자동 포착
- 규칙으로 읽을 수 있음(얕을 때만)

**단점**
- **고분산**: 데이터 몇 개가 바뀌면 최상단 분할이 바뀌고 트리 전체가 달라짐
- 축평행 분할만 → 대각선 경계에 계단이 필요
- 외삽 불가: 훈련 범위 밖은 상수 (시계열 추세 예측에 치명적)
- 매끄러운 함수 근사가 비효율

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="492" y="20" width="186" height="190" fill="#FDF1F3" opacity=".7"/>
<text x="585" y="36" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">훈련 범위 밖 (미래)</text>
<line x1="40" y1="200" x2="678" y2="200" stroke="#9AAAB8"/>
<line x1="40" y1="200" x2="678" y2="-11" stroke="#9AAAB8" stroke-dasharray="5 4"/>
<circle cx="52" cy="206" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="63" cy="194" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="74" cy="193" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="86" cy="187" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="97" cy="179" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="108" cy="174" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="119" cy="181" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="131" cy="179" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="142" cy="175" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="153" cy="157" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="165" cy="165" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="176" cy="154" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="187" cy="151" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="199" cy="155" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="210" cy="150" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="221" cy="138" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="232" cy="146" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="244" cy="142" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="255" cy="136" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="266" cy="131" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="278" cy="126" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="289" cy="126" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="300" cy="109" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="312" cy="105" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="323" cy="106" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="334" cy="101" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="345" cy="103" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="357" cy="86" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="368" cy="96" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="379" cy="95" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="391" cy="79" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="402" cy="84" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="413" cy="71" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="425" cy="80" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="436" cy="75" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="447" cy="56" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="458" cy="54" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="470" cy="62" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="481" cy="45" r="2.8" fill="#3D4A8C" opacity=".7"/><circle cx="492" cy="58" r="2.8" fill="#3D4A8C" opacity=".7"/>
<path d="M52,192 L107,192 L107,173 L162,173 L162,155 L217,155 L217,138 L272,138 L272,114 L327,114 L327,96 L382,96 L382,78 L437,78 L437,55 L492,55 L678,55" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<text x="585" y="73" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">마지막 잎의 값 그대로</text>
<text x="632" y="-6" text-anchor="end" font-size="11" fill="#5E6B78">실제 추세</text>
<text x="156" y="60" font-size="11" fill="#166B3A">잎 8개 = 계단 8칸</text>
<text x="156" y="78" font-size="10.5" fill="#5E6B78">직선 y = 1.2x 를 흉내 내려면 칸이 계속 필요하다</text>
<text x="340" y="228" text-anchor="middle" font-size="10.5" fill="#5E6B78">x (예: 시간) →</text>
</svg>
<figcaption>트리(그리고 트리 앙상블)는 영역마다 상수를 내므로 매끄러운 추세를 계단으로만 근사하고, 훈련 데이터의 x 범위를 넘어서면 마지막 잎의 값을 끝없이 유지한다. 매출처럼 추세가 있는 시계열에서는 추세를 먼저 빼고(차분·선형 추세 제거) 남은 부분을 트리에 맡긴다.</figcaption>
</figure>

> 이 **고분산**이 결정적이다. 편향은 낮은데 분산이 크다 → 평균을 내면 크게 좋아진다. 배깅과 랜덤포레스트가 트리를 기본 블록으로 삼는 이유가 정확히 이것이다.

## 5. 특징 중요도의 함정

트리 계열이 제공하는 기본 중요도는 **MDI(불순도 감소량의 합)** 다. 그 특징으로 분할했을 때 불순도가 줄어든 양을 트리 전체에서 더한 값이다. 직관적이지만 알려진 편향이 있다.

| 편향 | 내용 |
|---|---|
| 고카디널리티 선호 | **카디널리티**란 그 특징이 가질 수 있는 값의 가짓수다. 주민번호처럼 값이 많은 특징은 나눌 지점이 많아 우연히 좋아 보이는 분할을 찾기 쉽다 |
| 상관 특징 분산 | 동일 정보를 가진 두 특징이 중요도를 나눠 가져 둘 다 낮아 보임 |
| 훈련 데이터 기반 | 일반화와 무관한 과적합 분할도 중요도로 집계됨 |

대안이 두 가지 있다.

- **순열 중요도(permutation importance)**: 검증셋에서 한 특징의 값만 무작위로 섞어 버리고 성능이 얼마나 떨어지는지 본다. 많이 떨어지면 중요한 특징이다. 훈련이 아니라 검증에서 재기 때문에 훨씬 믿을 만하다.
- **SHAP**: 게임이론의 **섀플리 값**(여러 명이 협력해 얻은 성과를 각자의 기여도에 따라 공정하게 나누는 방법)을 특징에 적용한 것이다. 각 예측에 대해 "이 특징이 결과를 얼마나 밀었는지"를 알려 준다.

> 무작위 난수 열을 특징에 추가해 학습해 보라. MDI 상 그 난수가 중간 이상 순위에 오르는 경우가 흔하다. 이것이 "중요도 상위 특징만 남긴다"는 절차가 위험한 이유다.

## 정리

- 트리는 축평행 분할 + 구분상수 함수. 최적 트리 탐색은 NP-난해라 **탐욕적**으로 키운다.
- 불순도는 지니/엔트로피를 쓴다. **오분류율은 둔감해서 성장에 부적합.**
- 사전 가지치기는 근시안적, 사후(비용복잡도) 가지치기가 이론적으로 우수.
- 스케일 불변·단조변환 불변·상호작용 자동 포착이 강점, **고분산과 외삽 불가**가 약점.
- 지니·엔트로피는 오목해서 **순수한 잎을 만드는 분할**을 알아본다. 오분류율은 못 본다.
- 트리는 훈련 범위 밖에서 **마지막 잎 값으로 평평**해진다 — 추세는 먼저 빼고 맡긴다.
- 고분산이라는 성질이 곧 **앙상블로 크게 개선될 여지**를 뜻한다.
- MDI 중요도는 고카디널리티 편향이 있다 → **순열 중요도·SHAP** 를 쓴다.
