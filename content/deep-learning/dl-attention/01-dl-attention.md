---
id: dl-attention
title: "어텐션 — 필요한 곳을 골라 보기"
level: advanced
minutes: 38
tags: ["어텐션", "QKV", "스케일링", "멀티헤드"]
prereq: [dl-lstm]
summary: "고정 크기 병목을 없앤 미분 가능한 검색"
---

## 1. 왜 나왔는가

여기서 **seq2seq** 란 시퀀스를 입력받아 시퀀스를 출력하는 인코더-디코더 구조를 말한다. 번역에서 인코더는 원문 전체를 읽어 **벡터 하나**로 압축하고, 디코더는 그 벡터만 보고 번역문을 처음부터 끝까지 만들어 낸다. 문장이 길수록 성능이 급락했는데, 30단어짜리 문장이든 3단어짜리든 똑같은 크기의 벡터에 밀어 넣어야 하기 때문이다 — **고정 크기 병목**.

발상: 디코더가 매 시점 **인코더의 모든 상태를 보되, 지금 필요한 곳에 가중치를 몰아주자.** 그리고 그 가중치를 미분 가능하게 만들어 학습시키자.

## 2. Query-Key-Value

어텐션은 데이터베이스 검색의 미분 가능한 버전이다. 사전에서 단어를 찾는 상황을 떠올리면 된다. 내가 찾으려는 말이 **질의(Query)**, 각 항목에 붙은 표제어가 **키(Key)**, 그 항목의 뜻풀이가 **값(Value)** 이다.

| 요소 | 의미 |
|---|---|
| **Query** | 내가 찾는 것 |
| **Key** | 각 항목의 색인 |
| **Value** | 실제로 가져올 내용 |

$$\text{Attention}(Q,K,V)=\operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V$$

1. $QK^\top$ — 질의와 각 키의 **유사도**. 여기서 **내적(inner product)** 이란 두 벡터를 자리별로 곱해 더한 값으로, 두 벡터가 같은 방향을 가리킬수록 커지므로 "얼마나 비슷한가"의 척도가 된다
2. $/\sqrt{d_k}$ — **스케일링**(아래에서 설명)
3. **softmax** — 유사도 점수들을 모두 양수로 만들고 합이 1 이 되게 정규화해, "각 항목에 주의를 몇 퍼센트 줄지"의 비율로 바꾼다
4. $\times V$ — 그 비율로 값들을 섞은 **가중 평균**

<figure>
<svg width="680" viewBox="0 0 680 246" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dla1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="149" y="32" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">① QKᵀ/√d</text><text x="76" y="59" text-anchor="end" font-size="10" fill="#5E6B78">고양이가</text><rect x="80" y="40" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="102" y="59" text-anchor="middle" font-size="11" fill="#22303C">0.71</text><rect x="126" y="40" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="148" y="59" text-anchor="middle" font-size="11" fill="#22303C">0.07</text><rect x="172" y="40" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="194" y="59" text-anchor="middle" font-size="11" fill="#22303C">0.57</text><text x="76" y="89" text-anchor="end" font-size="10" fill="#5E6B78">밥을</text><rect x="80" y="70" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="102" y="89" text-anchor="middle" font-size="11" fill="#22303C">0.14</text><rect x="126" y="70" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="148" y="89" text-anchor="middle" font-size="11" fill="#22303C">0.71</text><rect x="172" y="70" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="194" y="89" text-anchor="middle" font-size="11" fill="#22303C">0.42</text><text x="76" y="119" text-anchor="end" font-size="10" fill="#5E6B78">먹었다</text><rect x="80" y="100" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="102" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.85</text><rect x="126" y="100" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="148" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.78</text><rect x="172" y="100" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="194" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.99</text><text x="103" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">고양</text><text x="149" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">밥</text><text x="195" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">먹</text>
<text x="329" y="32" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">② 인과 마스크</text><rect x="260" y="40" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="282" y="59" text-anchor="middle" font-size="11" fill="#22303C">0.71</text><rect x="306" y="40" width="44" height="28" rx="3" fill="#FDF1F3"/><text x="328" y="59" text-anchor="middle" font-size="11" fill="#D6455D">−∞</text><rect x="352" y="40" width="44" height="28" rx="3" fill="#FDF1F3"/><text x="374" y="59" text-anchor="middle" font-size="11" fill="#D6455D">−∞</text><rect x="260" y="70" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="282" y="89" text-anchor="middle" font-size="11" fill="#22303C">0.14</text><rect x="306" y="70" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="328" y="89" text-anchor="middle" font-size="11" fill="#22303C">0.71</text><rect x="352" y="70" width="44" height="28" rx="3" fill="#FDF1F3"/><text x="374" y="89" text-anchor="middle" font-size="11" fill="#D6455D">−∞</text><rect x="260" y="100" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="282" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.85</text><rect x="306" y="100" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="328" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.78</text><rect x="352" y="100" width="44" height="28" rx="3" fill="#FBF7EE"/><text x="374" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.99</text><text x="283" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">고양</text><text x="329" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">밥</text><text x="375" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">먹</text>
<text x="489" y="32" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">③ softmax (행 합 = 1)</text><rect x="420" y="40" width="44" height="28" rx="3" fill="rgba(61,74,140,0.92)"/><text x="442" y="59" text-anchor="middle" font-size="11" fill="#FFF">1.00</text><rect x="466" y="40" width="44" height="28" rx="3" fill="rgba(61,74,140,0.12)"/><text x="488" y="59" text-anchor="middle" font-size="11" fill="#22303C">0.00</text><rect x="512" y="40" width="44" height="28" rx="3" fill="rgba(61,74,140,0.12)"/><text x="534" y="59" text-anchor="middle" font-size="11" fill="#22303C">0.00</text><rect x="420" y="70" width="44" height="28" rx="3" fill="rgba(61,74,140,0.4097863883099244)"/><text x="442" y="89" text-anchor="middle" font-size="11" fill="#22303C">0.36</text><rect x="466" y="70" width="44" height="28" rx="3" fill="rgba(61,74,140,0.6302136116900756)"/><text x="488" y="89" text-anchor="middle" font-size="11" fill="#FFF">0.64</text><rect x="512" y="70" width="44" height="28" rx="3" fill="rgba(61,74,140,0.12)"/><text x="534" y="89" text-anchor="middle" font-size="11" fill="#22303C">0.00</text><rect x="420" y="100" width="44" height="28" rx="3" fill="rgba(61,74,140,0.3794335441301262)"/><text x="442" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.32</text><rect x="466" y="100" width="44" height="28" rx="3" fill="rgba(61,74,140,0.36172238535613854)"/><text x="488" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.30</text><rect x="512" y="100" width="44" height="28" rx="3" fill="rgba(61,74,140,0.4188440705137353)"/><text x="534" y="119" text-anchor="middle" font-size="11" fill="#22303C">0.37</text><text x="443" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">고양</text><text x="489" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">밥</text><text x="535" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">먹</text>
<text x="620" y="32" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">④ A·V</text><rect x="580" y="40" width="38" height="28" rx="3" fill="#E7F5EC"/><text x="599" y="59" text-anchor="middle" font-size="11" fill="#166B3A">1.00</text><rect x="620" y="40" width="38" height="28" rx="3" fill="#E7F5EC"/><text x="639" y="59" text-anchor="middle" font-size="11" fill="#166B3A">0.00</text><rect x="580" y="70" width="38" height="28" rx="3" fill="#E7F5EC"/><text x="599" y="89" text-anchor="middle" font-size="11" fill="#166B3A">0.36</text><rect x="620" y="70" width="38" height="28" rx="3" fill="#E7F5EC"/><text x="639" y="89" text-anchor="middle" font-size="11" fill="#166B3A">0.64</text><rect x="580" y="100" width="38" height="28" rx="3" fill="#E7F5EC"/><text x="599" y="119" text-anchor="middle" font-size="11" fill="#166B3A">0.51</text><rect x="620" y="100" width="38" height="28" rx="3" fill="#E7F5EC"/><text x="639" y="119" text-anchor="middle" font-size="11" fill="#166B3A">0.49</text><text x="600" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">v₁</text><text x="640" y="142" text-anchor="middle" font-size="9.5" fill="#5E6B78">v₂</text>
<g stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dla1)"><line x1="222" y1="85" x2="256" y2="85"/><line x1="402" y1="85" x2="416" y2="85"/><line x1="562" y1="85" x2="576" y2="85"/></g>
<g font-size="10.5" fill="#22303C">
<text x="20" y="176">Q = [[1,0],[0,1],[1,1]] · K = [[1,0.2],[0.1,1],[0.8,0.6]] · V = [[1,0],[0,1],[0.5,0.5]] · d = 2</text>
<text x="20" y="198">셋째 행(먹었다): 점수 (1.2, 1.1, 1.4)/√2 → softmax → (0.32, 0.30, 0.37)</text>
<text x="20" y="218">→ 출력 = 0.32·v(고양이) + 0.30·v(밥) + 0.37·v(먹었다) = (0.51, 0.49)</text>
</g>
<text x="340" y="240" text-anchor="middle" font-size="10.5" fill="#5E6B78">첫 행은 자기 자신만 볼 수 있어 가중치가 1.00 — 인과 마스크가 미래(오른쪽 위)를 −∞ 로 지웠기 때문</text>
</svg>
<figcaption>토큰 3개, 차원 2 짜리 장난감 예시로 따라간 셀프 어텐션. 각 행이 "그 토큰이 질의일 때" 다른 토큰들에 준 점수다. 마스크로 미래를 −∞ 로 만든 뒤 행마다 softmax 를 하면 "어디를 얼마나 볼지"의 비율이 되고, 그 비율로 값 벡터 V 를 섞은 것이 그 토큰의 새 표현이다.</figcaption>
</figure>

> **하드 검색은 argmax, 어텐션은 softmax.** 여기서 **argmax** 란 가장 점수가 높은 항목 하나만 고르는 연산인데, 이는 계단처럼 뚝 끊기는 선택이라 미분이 불가능하다. 조금 바꿔도 답이 그대로이거나 갑자기 다른 항목으로 튀므로 "어느 방향으로 조정해야 더 나은가"를 알 수 없다. softmax 는 모든 항목에 조금씩 가중치를 나눠 주기 때문에 매끄럽게 미분되고, 그래서 "어디를 볼지"까지 경사하강으로 학습할 수 있게 된다. 이것이 핵심 트릭이다.

### $\sqrt{d_k}$ 로 나누는 이유

$q,k$ 의 성분이 독립이고 평균 0, 분산 1이면

$$\operatorname{Var}(q^\top k)=\sum_{i=1}^{d_k}\operatorname{Var}(q_ik_i)=d_k$$

$d_k=64$ 면 표준편차가 8이다. 이런 큰 값이 softmax 에 들어가면 **거의 원핫으로 포화**된다. 여기서 포화란 한 항목의 가중치가 1 에 붙고 나머지가 전부 0 이 되어, 점수를 조금 바꿔도 결과가 꿈쩍하지 않는 상태다. 그렇게 되면 미분값이 0 에 가까워져 학습 신호가 흐르지 않는다. 표준편차를 1로 되돌리는 것이 $\sqrt{d_k}$ 나눗셈이다. **한 줄의 상수가 학습 가능 여부를 가른다.**

<figure>
<svg width="680" viewBox="0 0 680 224" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">나누지 않음 — 점수 표준편차 ≈ 8</text>
<text x="510" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">√d (= 8) 로 나눔 — 표준편차 ≈ 1</text>
<line x1="40" y1="170" x2="300" y2="170" stroke="#9AAAB8"/><line x1="380" y1="170" x2="640" y2="170" stroke="#9AAAB8"/>
<rect x="42" y="170" width="20" height="0" fill="#D6455D"/><rect x="68" y="170" width="20" height="0" fill="#D6455D"/><rect x="94" y="41" width="20" height="129" fill="#D6455D"/><rect x="120" y="170" width="20" height="0" fill="#D6455D"/><rect x="146" y="170" width="20" height="0" fill="#D6455D"/><rect x="172" y="169" width="20" height="1" fill="#D6455D"/><rect x="198" y="170" width="20" height="0" fill="#D6455D"/><rect x="224" y="170" width="20" height="0" fill="#D6455D"/><rect x="250" y="170" width="20" height="0" fill="#D6455D"/><rect x="276" y="170" width="20" height="0" fill="#D6455D"/><rect x="382" y="167" width="20" height="3" fill="#1F8A4C"/><rect x="408" y="162" width="20" height="8" fill="#1F8A4C"/><rect x="434" y="129" width="20" height="41" fill="#1F8A4C"/><rect x="460" y="158" width="20" height="12" fill="#1F8A4C"/><rect x="486" y="165" width="20" height="5" fill="#1F8A4C"/><rect x="512" y="147" width="20" height="23" fill="#1F8A4C"/><rect x="538" y="163" width="20" height="7" fill="#1F8A4C"/><rect x="564" y="168" width="20" height="2" fill="#1F8A4C"/><rect x="590" y="160" width="20" height="10" fill="#1F8A4C"/><rect x="616" y="151" width="20" height="19" fill="#1F8A4C"/>
<text x="170" y="192" text-anchor="middle" font-size="11" fill="#22303C">최대 가중치 0.99 — 사실상 원핫</text>
<text x="510" y="192" text-anchor="middle" font-size="11" fill="#22303C">최대 가중치 0.32 — 여러 키에 분산</text>
<text x="170" y="210" text-anchor="middle" font-size="10.5" fill="#D6455D">softmax 미분 ≈ 0 → 다른 키로 옮겨 갈 학습 신호가 없다</text>
<text x="510" y="210" text-anchor="middle" font-size="10.5" fill="#166B3A">점수를 바꾸면 가중치가 반응한다 → 학습 가능</text>
</svg>
<figcaption>같은 10개의 점수(d=64, 성분 분산 1 인 q·k 의 내적)를 softmax 에 그대로 넣은 경우와 √64 로 나눈 경우. 나누지 않으면 가장 큰 점수 하나가 거의 모든 확률을 가져가고, 이 상태에서는 점수를 조금 바꿔도 출력이 움직이지 않아 기울기가 0 에 가깝다.</figcaption>
</figure>

## 3. 셀프 어텐션

**셀프 어텐션(self-attention)** 이란 질의도, 키도, 값도 전부 **같은 시퀀스**에서 만들어 내는 것이다. 밖에서 찾아올 사전이 따로 있는 게 아니라, 문장이 자기 자신을 사전 삼아 찾아본다.

$$Q=XW_Q,\quad K=XW_K,\quad V=XW_V$$

같은 입력 $X$ 에 서로 다른 행렬 세 개를 곱해, 토큰마다 "내가 찾는 것", "내가 가진 표제어", "내가 줄 수 있는 내용" 세 역할의 벡터를 따로 만들어 낸다. 각 토큰이 "다른 모든 토큰 중 나에게 필요한 것"을 스스로 고른다. 대명사 해소("그것"이 무엇을 가리키나), 주어-동사 일치, 문맥 의미 결정이 이 메커니즘으로 학습된다.

**RNN 대비 결정적 이점**

| | RNN | 셀프 어텐션 |
|---|---|---|
| 두 토큰 간 경로 길이 | $O(T)$ | **$O(1)$** |
| 병렬화 | 불가 | **완전 병렬** |
| 계산 복잡도 | $O(T d^2)$ | $O(T^2d)$ |
| 메모리 | $O(Td)$ | $O(T^2)$ |

여기서 **경로 길이**란 두 토큰의 정보가 서로에게 닿기까지 거쳐야 하는 연산의 수다. RNN 에서 100단어 떨어진 두 단어는 100번의 상태 갱신을 통과해야 하지만(그 사이에 기울기가 소실된다), 셀프 어텐션에서는 한 번의 내적으로 직접 연결된다. 이 $O(1)$ 이 장기의존성 문제를 구조적으로 해소한다. 대가는 모든 토큰 쌍을 다 계산하는 **길이의 제곱** 비용이다.

## 4. 멀티헤드 어텐션

$$\text{head}_i=\text{Attention}(XW_Q^i, XW_K^i, XW_V^i),\quad \text{MHA}=[\text{head}_1;\dots;\text{head}_h]W_O$$

**멀티헤드 어텐션**이란 어텐션을 한 번 크게 하는 대신 여러 번 작게 나눠 하는 것이다. 토큰 벡터의 차원 $d_{model}$ 을 $h$ 개로 쪼개, 각 **헤드**가 $d_k=d_{model}/h$ 차원의 좁은 공간에서 독립적으로 어텐션을 수행하고, 결과를 다시 이어 붙여 $W_O$ 로 섞는다. 차원을 나눠 쓰므로 **전체 계산량은 단일 헤드와 비슷하다.**

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlm" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="90" width="80" height="40" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="60" y="108" text-anchor="middle" font-size="11.5" fill="#22303C">X</text><text x="60" y="123" text-anchor="middle" font-size="10" fill="#5E6B78">T × 512</text>
<line x1="100" y1="110" x2="146" y2="42" stroke="#5E6B78" marker-end="url(#dlm)"/><rect x="150" y="24" width="150" height="36" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="225" y="40" text-anchor="middle" font-size="11" fill="#3D4A8C">헤드 1: W_Q,W_K,W_V</text><text x="225" y="54" text-anchor="middle" font-size="10" fill="#3D4A8C">512 → 64 · 어텐션</text><line x1="300" y1="42" x2="356" y2="110" stroke="#5E6B78" marker-end="url(#dlm)"/><text x="180" y="0"></text><line x1="100" y1="110" x2="146" y2="90" stroke="#5E6B78" marker-end="url(#dlm)"/><rect x="150" y="72" width="150" height="36" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="225" y="88" text-anchor="middle" font-size="11" fill="#1F8A4C">헤드 2: W_Q,W_K,W_V</text><text x="225" y="102" text-anchor="middle" font-size="10" fill="#1F8A4C">512 → 64 · 어텐션</text><line x1="300" y1="90" x2="356" y2="110" stroke="#5E6B78" marker-end="url(#dlm)"/><text x="180" y="0"></text><line x1="100" y1="110" x2="146" y2="138" stroke="#5E6B78" marker-end="url(#dlm)"/><rect x="150" y="120" width="150" height="36" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="225" y="136" text-anchor="middle" font-size="11" fill="#B7791F">헤드 3: W_Q,W_K,W_V</text><text x="225" y="150" text-anchor="middle" font-size="10" fill="#B7791F">512 → 64 · 어텐션</text><line x1="300" y1="138" x2="356" y2="110" stroke="#5E6B78" marker-end="url(#dlm)"/><text x="180" y="0"></text><line x1="100" y1="110" x2="146" y2="186" stroke="#5E6B78" marker-end="url(#dlm)"/><rect x="150" y="168" width="150" height="36" rx="6" fill="#F3E9FB" stroke="#8B3DBE"/><text x="225" y="184" text-anchor="middle" font-size="11" fill="#8B3DBE">헤드 4: W_Q,W_K,W_V</text><text x="225" y="198" text-anchor="middle" font-size="10" fill="#8B3DBE">512 → 64 · 어텐션</text><line x1="300" y1="186" x2="356" y2="110" stroke="#5E6B78" marker-end="url(#dlm)"/><text x="180" y="0"></text>
<text x="225" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">… h = 8 개 (그림은 4개만)</text>
<rect x="360" y="90" width="100" height="40" rx="6" fill="#FFF" stroke="#22303C"/><text x="410" y="108" text-anchor="middle" font-size="11.5" fill="#22303C">이어붙이기</text><text x="410" y="123" text-anchor="middle" font-size="10" fill="#5E6B78">8 × 64 = 512</text>
<line x1="460" y1="110" x2="496" y2="110" stroke="#5E6B78" marker-end="url(#dlm)"/>
<rect x="500" y="90" width="70" height="40" rx="6" fill="#FFF" stroke="#22303C"/><text x="535" y="114" text-anchor="middle" font-size="11.5" fill="#22303C">W_O</text>
<line x1="570" y1="110" x2="600" y2="110" stroke="#5E6B78" marker-end="url(#dlm)"/><text x="634" y="114" text-anchor="middle" font-size="11.5" fill="#22303C">T × 512</text>
<text x="490" y="170" text-anchor="middle" font-size="11" fill="#22303C">헤드마다 다른 사영 → 서로 다른 "무엇을 볼지"</text>
<text x="490" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">예: 한 헤드는 바로 앞 토큰, 한 헤드는 주어-동사, 한 헤드는 따옴표 짝</text>
</svg>
<figcaption>d_model = 512, 헤드 8개면 각 헤드는 64차원 부분공간에서 따로 어텐션을 한다. 헤드 하나의 softmax 는 결국 한 가지 가중평균이지만, 여러 헤드는 같은 토큰에서 서로 다른 관계를 동시에 끌어올 수 있다. 차원을 나눠 쓰므로 계산량은 512차원 단일 헤드와 거의 같다.</figcaption>
</figure>

왜 여러 개인가:
- 하나의 softmax 는 결국 **하나의 평균**이라 표현이 제한된다
- 헤드마다 다른 관계 유형을 포착할 수 있다(구문 의존, 위치적 인접, 지시 관계 등)
- 앙상블·다중 부분공간 효과

> 다만 학습된 헤드의 상당수가 **중복이거나 제거해도 성능이 거의 안 떨어진다**는 연구가 많다(head pruning). "각 헤드가 해석 가능한 언어학적 역할을 한다"는 이야기는 낭만화된 면이 있으며, 어텐션 가중치를 곧 설명(explanation)으로 읽는 것도 논쟁적이다.

## 5. 마스킹

| 마스크 | 목적 |
|---|---|
| **패딩 마스크** | 패딩 토큰을 무시 |
| **인과 마스크(causal)** | 미래 토큰 차단 — 자기회귀 생성에 필수 |
| 커스텀 | 문서 경계, 희소 패턴 |

여기서 **자기회귀(autoregressive) 생성**이란 앞서 만든 토큰을 다시 입력에 넣어 다음 토큰을 하나씩 만들어 가는 방식이다. 학습할 때 $t$ 번째 토큰을 맞히는 모델이 뒤에 오는 정답을 볼 수 있으면 답을 베끼는 셈이 되므로, **인과 마스크**로 각 위치가 자기보다 뒤를 못 보게 막는다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="96" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">패딩 마스크</text><rect x="30" y="30" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="30" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="82" y="30" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="108" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="120" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="134" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="146" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="30" y="56" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="56" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="82" y="56" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="108" y="56" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="120" y="72" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="134" y="56" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="146" y="72" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="30" y="82" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="82" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="82" y="82" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="108" y="82" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="120" y="98" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="134" y="82" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="146" y="98" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="30" y="108" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="108" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="82" y="108" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="108" y="108" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="120" y="124" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="134" y="108" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="146" y="124" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="30" y="134" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="134" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="82" y="134" width="24" height="24" rx="3" fill="#3D4A8C" opacity="0.75"/><rect x="108" y="134" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="120" y="150" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="134" y="134" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="146" y="150" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><text x="336" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">인과 마스크</text><rect x="270" y="30" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="296" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="308" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="322" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="334" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="348" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="360" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="374" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="386" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="270" y="56" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="296" y="56" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="322" y="56" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="334" y="72" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="348" y="56" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="360" y="72" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="374" y="56" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="386" y="72" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="270" y="82" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="296" y="82" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="322" y="82" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="348" y="82" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="360" y="98" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="374" y="82" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="386" y="98" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="270" y="108" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="296" y="108" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="322" y="108" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="348" y="108" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="374" y="108" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="386" y="124" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="270" y="134" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="296" y="134" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="322" y="134" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="348" y="134" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><rect x="374" y="134" width="24" height="24" rx="3" fill="#1F8A4C" opacity="0.75"/><text x="576" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#8B3DBE">인과 + 패딩</text><rect x="510" y="30" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="536" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="548" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="562" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="574" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="588" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="600" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="614" y="30" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="626" y="46" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="510" y="56" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="536" y="56" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="562" y="56" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="574" y="72" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="588" y="56" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="600" y="72" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="614" y="56" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="626" y="72" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="510" y="82" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="536" y="82" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="562" y="82" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="588" y="82" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="600" y="98" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="614" y="82" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="626" y="98" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="510" y="108" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="536" y="108" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="562" y="108" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="588" y="108" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="600" y="124" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="614" y="108" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="626" y="124" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="510" y="134" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="536" y="134" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="562" y="134" width="24" height="24" rx="3" fill="#8B3DBE" opacity="0.75"/><rect x="588" y="134" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="600" y="150" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text><rect x="614" y="134" width="24" height="24" rx="3" fill="#FDF1F3" opacity="1"/><text x="626" y="150" text-anchor="middle" font-size="9" fill="#D6455D">−∞</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="96" y="176">뒤 2칸이 패딩 — 아무도 보지 않음</text><text x="336" y="176">행 = 질의 위치, 열 = 키 위치</text><text x="576" y="176">GPT 배치 학습의 실제 모양</text></g>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">색칠 = 볼 수 있음 · −∞ 칸은 softmax 후 정확히 0</text>
</svg>
<figcaption>마스크는 softmax 전에 점수 행렬의 일부를 −∞ 로 바꾸는 표다. 인과 마스크는 대각선 위(미래)를 모두 지워 i 번째 토큰이 1~i 번째만 보게 한다. 덕분에 길이 T 문장 하나로 "1번째 다음 맞히기, 2번째 다음 맞히기, …" T 개의 문제를 한 번의 순전파로 동시에 학습한다.</figcaption>
</figure>

구현은 softmax **이전에** 해당 위치의 점수를 $-\infty$(실제로는 $-10^9$)로 만든다. softmax 이후에 0을 곱하면 정규화가 이미 끝난 뒤라 틀린다 — 흔한 버그다.

인과 마스크 덕분에 GPT 는 길이 $T$ 시퀀스의 $T$ 개 예측을 **한 번의 순전파로 병렬 학습**한다. RNN 대비 학습 효율의 결정적 차이다.

## 6. $O(T^2)$ 문제와 대응

문맥 4096 이면 어텐션 행렬이 1600만 개 원소다. 문맥 확장이 곧 이차 비용이다.

| 접근 | 방법 |
|---|---|
| **희소 어텐션** | Longformer, BigBird — 모든 쌍 대신 가까운 이웃 몇 개(국소)와 모두가 보는 특별 토큰 몇 개(전역)만 계산 |
| **저계수 근사** | Linformer, Performer — 어텐션 행렬이 사실상 낮은 차원으로 표현된다고 보고 $T\times T$ 를 더 작은 두 행렬의 곱으로 대체 |
| **IO 최적화** | **FlashAttention** — 근사 없이 타일링으로 HBM 접근 최소화. 정확도 동일, 속도·메모리 대폭 개선 |
| **KV 캐시 압축** | MQA/GQA — 키·밸류 헤드를 공유해 추론 메모리 절감 |
| 대안 구조 | 상태공간모델(Mamba), 선형 어텐션 |

> **FlashAttention 이 특히 중요하다.** GPU 에서 실제 병목은 계산 횟수가 아니라 **메모리 대역폭**, 즉 값을 큰 메모리와 연산 유닛 사이에서 실어 나르는 속도라는 관찰에서 출발한다. 여기서 **HBM** 이란 GPU 에 붙은 크지만 상대적으로 느린 메모리이고, 연산 유닛 바로 옆에는 작고 훨씬 빠른 SRAM 이 있다. 어텐션 행렬 전체를 HBM 에 썼다가 다시 읽는 대신, 행렬을 작은 **타일**로 쪼개 SRAM 안에서 계산을 끝내고 필요하면 역전파 때 다시 계산해 버린다. 알고리즘을 바꾸지 않고 하드웨어 특성에 맞춘 구현만으로 몇 배의 이득을 얻은 사례다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">표준 구현</text><text x="510" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">FlashAttention</text>
<line x1="340" y1="8" x2="340" y2="222" stroke="#E1E7EC"/>
<rect x="20" y="34" width="300" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8"/><text x="30" y="52" font-size="11" font-weight="700" fill="#5E6B78">HBM (크고 느림)</text>
<g font-size="10.5" text-anchor="middle"><rect x="40" y="62" width="50" height="30" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="65" y="81" fill="#3D4A8C">Q, K, V</text>
<rect x="120" y="58" width="80" height="38" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="160" y="74" fill="#D6455D">S = QKᵀ</text><text x="160" y="88" fill="#D6455D" font-size="9.5">T×T 저장</text>
<rect x="220" y="58" width="80" height="38" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="260" y="74" fill="#D6455D">P = softmax</text><text x="260" y="88" fill="#D6455D" font-size="9.5">T×T 저장</text></g>
<rect x="60" y="140" width="220" height="40" rx="8" fill="#FBF7EE" stroke="#B7791F"/><text x="170" y="164" text-anchor="middle" font-size="11" fill="#8A4B12">연산 유닛 (SRAM 작고 빠름)</text>
<g stroke="#D6455D" stroke-width="1.5" fill="none"><path d="M100,104 V138"/><path d="M160,138 V104"/><path d="M200,104 V138"/><path d="M260,138 V104"/></g>
<text x="170" y="204" text-anchor="middle" font-size="11" fill="#D6455D">T×T 행렬을 HBM 에 썼다 읽었다 반복 → 메모리 대역폭이 병목</text>
<rect x="360" y="34" width="300" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8"/><text x="370" y="52" font-size="11" font-weight="700" fill="#5E6B78">HBM</text>
<g font-size="10.5" text-anchor="middle"><rect x="380" y="62" width="50" height="30" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="405" y="81" fill="#3D4A8C">Q, K, V</text><rect x="590" y="62" width="50" height="30" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="615" y="81" fill="#166B3A">출력 O</text></g>
<rect x="400" y="130" width="220" height="60" rx="8" fill="#FBF7EE" stroke="#B7791F"/><text x="510" y="146" text-anchor="middle" font-size="10.5" fill="#8A4B12">SRAM: 타일 하나씩 S·P 계산 후 바로 버림</text>
<rect x="420" y="156" width="40" height="26" rx="3" fill="#BFE3CD"/><rect x="468" y="156" width="40" height="26" rx="3" fill="#1F8A4C"/><rect x="516" y="156" width="40" height="26" rx="3" fill="#BFE3CD"/><rect x="564" y="156" width="40" height="26" rx="3" fill="#BFE3CD"/>
<g stroke="#1F8A4C" stroke-width="1.5" fill="none"><path d="M405,92 V128"/><path d="M615,128 V92"/></g>
<text x="510" y="210" text-anchor="middle" font-size="11" fill="#166B3A">T×T 행렬이 HBM 에 한 번도 저장되지 않는다 (온라인 softmax)</text>
</svg>
<figcaption>계산 횟수는 똑같다. 차이는 데이터를 어디에 두느냐다. FlashAttention 은 Q·K·V 를 블록(타일)으로 잘라 빠른 온칩 메모리에서 점수 계산·softmax·가중합을 한 번에 끝내고, softmax 의 분모는 블록을 지나며 누적 갱신한다. 메모리가 O(T²) 에서 O(T) 로 줄고, 느린 메모리 왕복이 사라져 실제 속도가 2~4배 빨라진다.</figcaption>
</figure>

## 7. 어텐션의 여러 형태

| 형태 | Q 출처 | K,V 출처 | 용례 |
|---|---|---|---|
| 셀프 | 자기 시퀀스 | 자기 시퀀스 | 인코더, 디코더 |
| **크로스** | 디코더 | 인코더 | 번역, 멀티모달 |
| 인과 셀프 | 자기(과거만) | 자기(과거만) | GPT 계열 |

**크로스 어텐션**은 질의는 이쪽 시퀀스에서, 키와 값은 저쪽 시퀀스에서 가져오는 형태로, 서로 다른 **모달리티**(이미지·텍스트·음성처럼 종류가 다른 데이터)를 잇는 표준 장치다. 이미지 특징을 K,V 로 두고 텍스트를 Q 로 두면 이미지 캡셔닝, 텍스트를 K,V 로 두고 이미지 잠재를 Q 로 두면 텍스트 조건부 이미지 생성(Stable Diffusion)이 된다.

## 정리

- 어텐션은 **미분 가능한 검색**: $\operatorname{softmax}(QK^\top/\sqrt{d_k})V$.
- $\sqrt{d_k}$ 스케일링이 없으면 softmax 가 포화해 기울기가 죽는다.
- 셀프 어텐션은 임의 두 토큰 간 경로가 **$O(1)$**, 완전 병렬 — RNN 의 두 한계를 동시에 해결.
- 멀티헤드는 여러 부분공간에서 서로 다른 관계를 포착하지만, **헤드의 상당수는 중복**이다.
- 마스킹은 반드시 **softmax 이전**에 $-\infty$ 로. 인과 마스크 덕에 길이 T 문장 하나가 T 개의 학습 문제가 된다.
- FlashAttention 은 계산이 아니라 **메모리 왕복**을 줄인다 — T×T 행렬을 느린 메모리에 쓰지 않는다.
- 대가는 $O(T^2)$ — 희소·저계수·**FlashAttention**·GQA 로 대응한다.
