---
id: nlp-word-vectors
title: "단어 벡터 — 분포 가설을 목적함수로 옮기기"
level: core
minutes: 33
tags: ["분포가설", "word2vec", "네거티브샘플링", "GloVe", "편향"]
prereq: [nlp-ngram]
summary: "함께 나타나는 것들이 비슷하다는 가설을 어떻게 학습 신호로 바꾸는가"
---

## 1. 분포 가설

> "단어의 의미는 그것이 함께 나타나는 단어들에 의해 특징지어진다." (Firth, 1957)

이 가설이 강력한 이유는 **라벨 없이 의미를 근사할 수 있게** 해 주기 때문이다. 사전을 만들 필요 없이 텍스트만 있으면 된다.

가장 단순한 구현은 동시출현 행렬이다. 단어 $\times$ 문맥 카운트 행렬을 만들고 각 행을 그 단어의 표현으로 삼는다. 문제는 차원(어휘 크기)과 희소성, 그리고 빈도 편중이다. **PPMI(양의 점별 상호정보량)** 로 가중하고 SVD 로 차원을 줄이면 꽤 쓸 만한 벡터가 나온다.

$$\text{PMI}(w,c)=\log\frac{P(w,c)}{P(w)P(c)}$$

이는 "함께 나타나는 것이 우연보다 얼마나 많은가"를 재는 것으로, 앞 장 WordPiece 의 병합 점수와 같은 형태다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">동시출현 횟수</text><text x="510" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">PMI = log₂ P(w,c) / P(w)P(c)</text>
<text x="119" y="44" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">마시다</text><text x="197" y="44" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">뜨거운</text><text x="275" y="44" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">카페</text><text x="72" y="70" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">커피</text><rect x="80" y="50" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="119" y="70" text-anchor="middle" font-size="11.5" fill="#22303C">40</text><rect x="158" y="50" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="197" y="70" text-anchor="middle" font-size="11.5" fill="#22303C">20</text><rect x="236" y="50" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="275" y="70" text-anchor="middle" font-size="11.5" fill="#22303C">30</text><text x="72" y="100" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">차</text><rect x="80" y="80" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="119" y="100" text-anchor="middle" font-size="11.5" fill="#22303C">30</text><rect x="158" y="80" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="197" y="100" text-anchor="middle" font-size="11.5" fill="#22303C">15</text><rect x="236" y="80" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="275" y="100" text-anchor="middle" font-size="11.5" fill="#22303C">5</text><text x="72" y="130" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">의</text><rect x="80" y="110" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="119" y="130" text-anchor="middle" font-size="11.5" fill="#22303C">60</text><rect x="158" y="110" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="197" y="130" text-anchor="middle" font-size="11.5" fill="#22303C">50</text><rect x="236" y="110" width="78" height="30" fill="#FFF" stroke="#E1E7EC"/><text x="275" y="130" text-anchor="middle" font-size="11.5" fill="#22303C">40</text><text x="469" y="44" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">마시다</text><text x="547" y="44" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">뜨거운</text><text x="625" y="44" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">카페</text><text x="422" y="70" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">커피</text><rect x="430" y="50" width="78" height="30" fill="#F4F7F9" stroke="#E1E7EC"/><text x="469" y="70" text-anchor="middle" font-size="11.5" fill="#5E6B78">-0.01</text><rect x="508" y="50" width="78" height="30" fill="#FDF1F3" stroke="#E1E7EC"/><text x="547" y="70" text-anchor="middle" font-size="11.5" fill="#D6455D">-0.40</text><rect x="586" y="50" width="78" height="30" fill="#E7F5EC" stroke="#E1E7EC"/><text x="625" y="70" text-anchor="middle" font-size="11.5" fill="#166B3A">+0.37</text><text x="422" y="100" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">차</text><rect x="430" y="80" width="78" height="30" fill="#E7F5EC" stroke="#E1E7EC"/><text x="469" y="100" text-anchor="middle" font-size="11.5" fill="#166B3A">+0.42</text><rect x="508" y="80" width="78" height="30" fill="#F4F7F9" stroke="#E1E7EC"/><text x="547" y="100" text-anchor="middle" font-size="11.5" fill="#5E6B78">+0.03</text><rect x="586" y="80" width="78" height="30" fill="#FDF1F3" stroke="#E1E7EC"/><text x="625" y="100" text-anchor="middle" font-size="11.5" fill="#D6455D">-1.37</text><text x="422" y="130" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">의</text><rect x="430" y="110" width="78" height="30" fill="#FDF1F3" stroke="#E1E7EC"/><text x="469" y="130" text-anchor="middle" font-size="11.5" fill="#D6455D">-0.16</text><rect x="508" y="110" width="78" height="30" fill="#E7F5EC" stroke="#E1E7EC"/><text x="547" y="130" text-anchor="middle" font-size="11.5" fill="#166B3A">+0.19</text><rect x="586" y="110" width="78" height="30" fill="#F4F7F9" stroke="#E1E7EC"/><text x="625" y="130" text-anchor="middle" font-size="11.5" fill="#5E6B78">+0.04</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#22303C">"의"는 모든 문맥과 가장 자주 나오지만(원 횟수 최대) PMI 는 0 근처 — 특별한 관계가 없다</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#22303C">"차–카페"는 우연 기대보다 덜 나와 음수, "커피–카페"는 더 나와 양수 (예시 수치)</text>
</svg>
<figcaption>PMI 손계산. 원 동시출현 횟수는 "의"처럼 어디에나 나오는 단어가 지배해 의미를 가린다. PMI 는 "두 단어가 독립이라면 기대되는 횟수"와 비교하므로, 흔하기만 한 단어는 0 근처로 눌리고 의미적으로 묶인 쌍만 양수로 떠오른다. 음수 값은 추정이 불안정해 0 으로 자른 것이 PPMI 다.</figcaption>
</figure>

## 2. word2vec

word2vec 은 행렬을 만들지 않고 **예측 과제로 바꿔** 벡터를 학습한다.

- **Skip-gram**: 중심 단어로 문맥 단어를 예측
- **CBOW**: 문맥으로 중심 단어를 예측

Skip-gram 의 목적은 원래 소프트맥스지만 어휘 전체에 대한 정규화가 너무 비싸다. **네거티브 샘플링**이 이를 우회한다.

$$\log\sigma(v_c^\top v_w)+\sum_{i=1}^{k}\mathbb{E}_{c_i\sim P_n}\big[\log\sigma(-v_{c_i}^\top v_w)\big]$$

실제 (단어, 문맥) 쌍과 무작위로 만든 가짜 쌍을 구분하는 **이진 분류**로 문제를 바꾼 것이다. 정규화 상수를 계산할 필요가 사라진다. 이 발상 — 정규화가 비싼 확률 모델을 대조적 이진 분류로 대체 — 은 이후 대조 학습 전반의 원형이 되었다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nlb" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="40" y="30" width="86" height="34" rx="6" fill="#F4F7F9" stroke="#E1E7EC"/><text x="83" y="52" text-anchor="middle" font-size="11.5" font-weight="400" fill="#22303C">나는</text><rect x="140" y="30" width="86" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="183" y="52" text-anchor="middle" font-size="11.5" font-weight="400" fill="#22303C">아침에</text><rect x="240" y="30" width="86" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="283" y="52" text-anchor="middle" font-size="11.5" font-weight="400" fill="#22303C">뜨거운</text><rect x="340" y="30" width="86" height="34" rx="6" fill="#3D4A8C" stroke="#3D4A8C"/><text x="383" y="52" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFF">커피를</text><rect x="440" y="30" width="86" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="483" y="52" text-anchor="middle" font-size="11.5" font-weight="400" fill="#22303C">천천히</text><rect x="540" y="30" width="86" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="583" y="52" text-anchor="middle" font-size="11.5" font-weight="400" fill="#22303C">마셨다</text>
<text x="340" y="84" text-anchor="middle" font-size="10.5" fill="#166B3A">창 크기 ±2 — 중심어 "커피를" 의 양성 문맥 4개</text>
<rect x="20" y="110" width="152" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="30" y="131" font-size="10.5" fill="#22303C">(커피를, 아침에)</text><text x="162" y="131" text-anchor="end" font-size="10.5" font-weight="700" fill="#166B3A">진짜 → 1</text><rect x="185" y="110" width="152" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="195" y="131" font-size="10.5" fill="#22303C">(커피를, 뜨거운)</text><text x="327" y="131" text-anchor="end" font-size="10.5" font-weight="700" fill="#166B3A">진짜 → 1</text><rect x="350" y="110" width="152" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="360" y="131" font-size="10.5" fill="#22303C">(커피를, 천천히)</text><text x="492" y="131" text-anchor="end" font-size="10.5" font-weight="700" fill="#166B3A">진짜 → 1</text><rect x="515" y="110" width="152" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="525" y="131" font-size="10.5" fill="#22303C">(커피를, 마셨다)</text><text x="657" y="131" text-anchor="end" font-size="10.5" font-weight="700" fill="#166B3A">진짜 → 1</text><rect x="20" y="160" width="152" height="34" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="30" y="181" font-size="10.5" fill="#22303C">(커피를, 정당)</text><text x="162" y="181" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D">가짜 → 0</text><rect x="185" y="160" width="152" height="34" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="195" y="181" font-size="10.5" fill="#22303C">(커피를, 미분)</text><text x="327" y="181" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D">가짜 → 0</text><rect x="350" y="160" width="152" height="34" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="360" y="181" font-size="10.5" fill="#22303C">(커피를, 고래)</text><text x="492" y="181" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D">가짜 → 0</text>
<text x="595" y="174" text-anchor="middle" font-size="10.5" fill="#D6455D">음성 k 개는</text><text x="595" y="190" text-anchor="middle" font-size="10.5" fill="#D6455D">빈도^¾ 분포에서 무작위</text>
<text x="340" y="220" text-anchor="middle" font-size="10.5" fill="#5E6B78">각 쌍에 σ(v_c · v_w) 로 "진짜인가" 이진 분류 — 어휘 전체 softmax 정규화가 필요 없다</text>
</svg>
<figcaption>네거티브 샘플링으로 본 skip-gram. 문장에서 창 안에 실제로 함께 나온 쌍은 1, 잡음 분포에서 뽑은 무작위 쌍은 0 으로 두고 이진 분류를 학습한다. 어휘 10만 개 전체에 대한 softmax 대신 쌍 몇 개의 시그모이드만 계산하면 되므로 빠르고, 이렇게 "진짜와 가짜를 구분"하며 배우는 방식이 이후 대조 학습의 원형이 되었다.</figcaption>
</figure>

두 가지 실무 세부가 성능을 좌우한다.

- **잡음 분포** $P_n(w)\propto U(w)^{3/4}$: 빈도의 3/4 승. 흔한 단어를 덜, 드문 단어를 더 뽑는 절충으로 경험적으로 정해졌다.
- **빈발어 서브샘플링**: "the", "의" 같은 고빈도 기능어를 확률적으로 버린다. 계산이 줄 뿐 아니라 유효 문맥 창이 넓어져 품질이 오른다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="90" y="52" text-anchor="end" font-size="11.5" font-weight="700" fill="#22303C">의</text><text x="100" y="44" font-size="9.5" fill="#5E6B78">빈도</text><rect x="140" y="34" width="413" height="12" fill="#9AAAB8"/><text x="559" y="44" font-size="10" fill="#22303C">98%</text><text x="100" y="60" font-size="9.5" fill="#D6455D">^¾</text><rect x="140" y="50" width="402" height="12" fill="#D6455D" opacity="0.8"/><text x="548" y="60" font-size="10" fill="#D6455D">96%</text><text x="90" y="92" text-anchor="end" font-size="11.5" font-weight="700" fill="#22303C">커피</text><text x="100" y="84" font-size="9.5" fill="#5E6B78">빈도</text><rect x="140" y="74" width="7" height="12" fill="#9AAAB8"/><text x="153" y="84" font-size="10" fill="#22303C">1.6%</text><text x="100" y="100" font-size="9.5" fill="#D6455D">^¾</text><rect x="140" y="90" width="18" height="12" fill="#D6455D" opacity="0.8"/><text x="164" y="100" font-size="10" fill="#D6455D">4.3%</text><text x="90" y="132" text-anchor="end" font-size="11.5" font-weight="700" fill="#22303C">쿼카</text><text x="100" y="124" font-size="9.5" fill="#5E6B78">빈도</text><rect x="140" y="114" width="2" height="12" fill="#9AAAB8"/><text x="148" y="124" font-size="10" fill="#22303C">0.0039%</text><text x="100" y="140" font-size="9.5" fill="#D6455D">^¾</text><rect x="140" y="130" width="2" height="12" fill="#D6455D" opacity="0.8"/><text x="148" y="140" font-size="10" fill="#D6455D">0.048%</text>
<text x="340" y="168" text-anchor="middle" font-size="10.5" fill="#5E6B78">세 단어만 있다고 가정한 정규화 결과 — ¾ 승은 흔한 단어 몫을 덜고 드문 단어 몫을 몇 배 키운다</text>
</svg>
<figcaption>잡음 분포의 3/4 승 효과. 빈도 그대로 음성 표본을 뽑으면 "의"처럼 흔한 기능어만 계속 나와, 모델이 이미 아는 것만 반복해 구분하게 된다. 3/4 승은 분포를 평평하게 만들어 드문 단어(쿼카)가 음성으로 뽑힐 확률을 크게 올린다. 1(빈도 그대로)과 0(균등) 사이의 절충으로, 이론이 아니라 실험으로 정해진 값이다.</figcaption>
</figure>

**중요한 사실**: Levy & Goldberg 는 네거티브 샘플링 skip-gram 이 암묵적으로 **시프트된 PMI 행렬을 분해**하고 있음을 보였다. 신경망 방식과 고전적 카운트 방식이 실은 같은 것을 다른 방법으로 하고 있었다는 이 결과는, 방법의 참신함과 실질적 내용을 구분해서 보아야 한다는 교훈을 준다.

## 3. GloVe 와 FastText

**GloVe** 는 카운트를 명시적으로 쓴다. 동시출현 비율이 의미를 담는다는 관찰에서 출발해

$$\sum_{i,j} f(X_{ij})\big(v_i^\top \tilde v_j + b_i+\tilde b_j-\log X_{ij}\big)^2$$

가중 최소제곱으로 $\log$ 동시출현을 근사한다. $f$ 는 고빈도 쌍의 지배를 막는 가중함수다. 전역 통계를 한 번에 쓰므로 학습이 효율적이다.

**FastText** 는 단어를 문자 n-그램의 합으로 표현한다.

$$v_w=\sum_{g\in G(w)} z_g$$

- 미등록 단어도 벡터를 만들 수 있다
- 형태론적 규칙성을 포착한다 — 교착어인 **한국어·터키어·핀란드어에서 특히 유효**하다

## 4. 유추와 그 한계

$$v_{king}-v_{man}+v_{woman}\approx v_{queen}$$

이 결과가 준 인상은 컸지만 이후 비판적 분석이 뒤따랐다. 평가에서 입력 세 단어를 후보에서 제외하는 관행이 결과를 상당히 부풀린다는 지적, 그리고 성공하는 유추 유형이 편향되어 있다는 관찰이 있다. **인상적인 예시 몇 개가 아니라 통제된 평가를 봐야 한다**는 일반적 교훈으로 읽는 것이 좋다.

## 5. 편향

정적 단어 벡터는 코퍼스의 사회적 편향을 그대로 담는다. 직업-성별 연관, 인종-감성 연관이 벡터 기하에 측정 가능한 형태로 나타난다(WEAT). 채용 필터링 같은 하류 시스템에 그대로 전이되므로 실무적 문제다.

디바이어싱 기법(성별 부분공간 사영 제거 등)이 제안되었으나, 이후 연구는 **표면적 지표만 개선될 뿐 편향 정보가 기하 구조에 남아 있음**을 보였다. 표현 수준의 사후 수정으로 해결되지 않는다는 점, 그리고 **평가 지표를 만족시키는 것과 문제를 해결하는 것이 다르다**는 점을 함께 기억할 필요가 있다.

## 6. 정적 벡터의 근본 한계

한 단어에 벡터 하나를 준다는 설계 자체가 한계다.

- **다의성**: "배"(신체/과일/선박)가 하나의 벡터로 뭉개진다. 실제로는 여러 의미의 가중 평균 근처에 놓인다.
- **문맥 무시**: "먹다"의 의미가 "밥을 먹다"와 "마음을 먹다"에서 같게 취급된다.
- **합성 불가**: 구·문장의 의미를 단어 벡터의 평균으로 만들면 어순이 사라진다. "개가 사람을 물었다"와 "사람이 개를 물었다"가 같아진다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="20" width="320" height="180" fill="#F4F7F9" stroke="#E1E7EC"/>
<circle cx="69" cy="90" r="3" fill="#D6455D" opacity="0.6"/><circle cx="68" cy="77" r="3" fill="#D6455D" opacity="0.6"/><circle cx="31" cy="62" r="3" fill="#D6455D" opacity="0.6"/><circle cx="76" cy="78" r="3" fill="#D6455D" opacity="0.6"/><circle cx="73" cy="58" r="3" fill="#D6455D" opacity="0.6"/><circle cx="84" cy="47" r="3" fill="#D6455D" opacity="0.6"/><circle cx="89" cy="71" r="3" fill="#D6455D" opacity="0.6"/><circle cx="66" cy="74" r="3" fill="#D6455D" opacity="0.6"/><circle cx="51" cy="77" r="3" fill="#D6455D" opacity="0.6"/><circle cx="93" cy="76" r="3" fill="#D6455D" opacity="0.6"/><circle cx="24" cy="61" r="3" fill="#D6455D" opacity="0.6"/><circle cx="82" cy="53" r="3" fill="#D6455D" opacity="0.6"/><text x="68" y="39" text-anchor="middle" font-size="10.5" font-weight="700" fill="#D6455D">신체 (배가 아프다)</text><circle cx="294" cy="59" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="297" cy="57" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="283" cy="45" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="270" cy="50" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="286" cy="46" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="289" cy="46" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="324" cy="81" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="299" cy="74" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="300" cy="85" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="266" cy="83" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="283" cy="44" r="3" fill="#1F8A4C" opacity="0.6"/><circle cx="290" cy="59" r="3" fill="#1F8A4C" opacity="0.6"/><text x="292" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F8A4C">과일 (배를 깎다)</text><circle cx="155" cy="168" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="180" cy="184" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="152" cy="190" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="186" cy="156" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="188" cy="197" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="180" cy="174" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="181" cy="170" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="187" cy="176" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="181" cy="182" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="168" cy="177" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="200" cy="239" r="3" fill="#3D4A8C" opacity="0.6"/><circle cx="200" cy="179" r="3" fill="#3D4A8C" opacity="0.6"/><text x="180" y="212" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">선박 (배를 타다)</text>
<circle cx="176" cy="96" r="7" fill="#22303C"/><text x="186" y="100" font-size="11" font-weight="700" fill="#22303C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">정적 벡터 "배"</text>
<g font-size="10.5" fill="#22303C"><text x="370" y="50" font-weight="700">word2vec: 단어당 벡터 1개</text><text x="370" y="68">→ 세 의미의 빈도 가중 평균 근처,</text><text x="370" y="86">어느 의미와도 가깝지 않은 자리</text>
<text x="370" y="124" font-weight="700" fill="#166B3A">BERT 류: 문맥마다 다른 벡터</text><text x="370" y="142">"배를 깎다" 의 "배" → 과일 군집</text><text x="370" y="160">"배를 타다" 의 "배" → 선박 군집</text>
<text x="370" y="192" fill="#5E6B78">(점 = 문맥 임베딩, 개념도)</text></g>
</svg>
<figcaption>다의어와 정적 벡터. 문맥 임베딩으로 보면 "배"의 쓰임은 의미별로 뚜렷한 군집을 이룬다. 단어마다 벡터를 하나만 주는 정적 임베딩은 이 군집들을 하나로 평균내야 하므로, 어느 의미도 제대로 대표하지 못하는 중간 지점에 놓인다. 표현이 문맥의 함수여야 하는 가장 직관적인 이유다.</figcaption>
</figure>

세 한계가 모두 같은 곳을 가리킨다. **표현이 문맥의 함수여야 한다.** 다음 절과 다음 장들이 그 답이다.

## 7. 문맥 임베딩으로

ELMo 가 전환점이었다. 양방향 LSTM 언어모델의 은닉 상태를 표현으로 쓰면 같은 단어라도 문맥마다 다른 벡터를 갖는다. 이후 BERT 가 이를 트랜스포머와 대규모 사전학습으로 확장했다.

성질의 차이가 크다.

| | 정적(word2vec) | 문맥(BERT류) |
|---|---|---|
| 단어당 벡터 | 1개 | 문맥마다 다름 |
| 다의어 | 뭉개짐 | 구분됨 |
| 계산 | 조회 | 순전파 필요 |
| 용도 | 경량 시스템, 초기화 | 대부분의 현대 과제 |

다만 정적 벡터는 여전히 쓰인다. 조회가 $O(1)$ 이라 대규모 검색의 1차 필터, 임베디드 환경, 어휘 분석 도구에서 실용적이다.

**문장 임베딩**은 별도의 문제다. BERT 의 [CLS] 토큰이나 평균 풀링은 문장 유사도에 잘 맞지 않는다 — 사전학습 목적이 그것을 요구하지 않았기 때문이다. **Sentence-BERT** 는 문장 쌍 데이터로 대조 학습해 이를 고친다. 이 사례의 교훈은 일반적이다: **모델은 목적함수가 요구한 것만 배운다.**

## 정리

- 분포 가설은 라벨 없이 의미를 근사하게 해 주며, PMI 행렬 분해가 그 고전적 구현이다.
- word2vec 의 **네거티브 샘플링**은 비싼 정규화를 대조적 이진 분류로 바꾼 것으로, 이후 대조 학습의 원형이다.
- skip-gram 은 암묵적으로 **시프트된 PMI 를 분해**한다 — 신경망 방식과 카운트 방식은 같은 것을 하고 있었다.
- FastText 의 문자 n-그램 합성은 **교착어에서 특히 유효**하다.
- 편향은 벡터 기하에 남으며, 사후 디바이어싱은 표면 지표만 개선하는 경우가 많다.
- 정적 벡터의 한계(다의성·문맥·합성)는 모두 **표현이 문맥의 함수여야 함**을 가리킨다.
- 문장 유사도가 필요하면 그 목적으로 학습해야 한다(Sentence-BERT) — 모델은 목적함수가 요구한 것만 배운다.
- PMI 는 "의"처럼 흔하기만 한 단어를 0 근처로 누르고 **의미적으로 묶인 쌍**만 띄운다.
- 잡음 분포 ¾ 승은 드문 단어가 음성으로 뽑힐 확률을 크게 올린다(예: 0.004% → 0.05%).
