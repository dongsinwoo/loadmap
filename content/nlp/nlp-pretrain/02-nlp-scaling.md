---
id: nlp-scaling
title: "스케일링 법칙 — 예산을 어디에 쓸 것인가"
level: advanced
minutes: 31
tags: ["스케일링법칙", "Chinchilla", "창발", "MoE", "계산최적"]
prereq: [nlp-pretrain-objectives]
summary: "손실이 규모의 멱함수로 예측 가능하다는 사실, 그리고 그 예측이 말해 주지 않는 것"
---

## 1. 경험적 규칙성

교차엔트로피 손실이 파라미터 $N$, 데이터 $D$, 계산 $C$ 에 대해 넓은 범위에서 멱법칙을 따른다는 관찰(Kaplan et al., 2020).

$$L(N)\approx \left(\frac{N_c}{N}\right)^{\alpha_N},\qquad L(D)\approx\left(\frac{D_c}{D}\right)^{\alpha_D}$$

이 발견이 실무를 바꾼 지점은 **예측 가능성**이다. 작은 규모에서 여러 점을 찍어 곡선을 맞추면 큰 규모의 성능을 미리 추정할 수 있다. 수천만 달러를 쓰기 전에 하이퍼파라미터와 데이터 배합을 작은 실험으로 결정하는 근거가 된다.

## 2. Chinchilla 의 수정

Kaplan 의 초기 결론은 "모델을 키우는 데 더 투자하라"였고, 그래서 GPT-3(175B, 300B 토큰) 같은 모델이 나왔다. **Chinchilla**(Hoffmann et al., 2022)는 학습률 스케줄 처리 등을 바로잡아 다시 분석했고 결론이 달라졌다.

> 계산 예산이 주어지면 **파라미터와 토큰을 거의 같은 비율로 함께** 키워야 한다. 대략 파라미터당 20 토큰.

Chinchilla(70B, 1.4T 토큰)가 Gopher(280B, 300B 토큰)를 앞섰다. 당시 대형 모델들이 **심하게 과소학습(undertrained)** 되어 있었다는 것이다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="190" x2="510" y2="190" stroke="#9AAAB8"/><line x1="70" y1="25" x2="70" y2="190" stroke="#9AAAB8"/>
<line x1="173" y1="190" x2="510" y2="43" stroke="#1F8A4C" stroke-dasharray="6 4" stroke-width="1.6"/><text x="242" y="175" font-size="10.5" fill="#166B3A" transform="rotate(-23.6 242 175)">D = 20N (학습 계산 최적)</text>
<circle cx="399" cy="159" r="6" fill="#D6455D"/><text x="391" y="177" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">GPT-3 (1.7 tok/param)</text><circle cx="429" cy="159" r="6" fill="#D6455D"/><text x="438" y="163" text-anchor="start" font-size="10.5" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">Gopher (1.1 tok/param)</text><circle cx="341" cy="117" r="6" fill="#1F8A4C"/><text x="350" y="121" text-anchor="start" font-size="10.5" font-weight="700" fill="#1F8A4C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">Chinchilla (20.0 tok/param)</text><circle cx="194" cy="107" r="6" fill="#3D4A8C"/><text x="203" y="111" text-anchor="start" font-size="10.5" font-weight="700" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">Llama 2 7B (286 tok/param)</text><circle cx="202" cy="51" r="6" fill="#3D4A8C"/><text x="211" y="55" text-anchor="start" font-size="10.5" font-weight="700" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">Llama 3 8B (1875 tok/param)</text>
<text x="70" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">1B</text><text x="217" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">10B</text><text x="363" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">100B</text><text x="510" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">1T</text>
<text x="64" y="194" text-anchor="end" font-size="10" fill="#5E6B78">100B</text><text x="64" y="130" text-anchor="end" font-size="10" fill="#5E6B78">1T</text><text x="64" y="66" text-anchor="end" font-size="10" fill="#5E6B78">10T</text>
<text x="290" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">파라미터 N (로그) · 세로: 학습 토큰 D (로그)</text>
<g font-size="10.5"><text x="525" y="80" fill="#D6455D">선 아래: 과소학습</text><text x="525" y="96" fill="#5E6B78">(크기에 비해 데이터 적음)</text><text x="525" y="30" fill="#3D4A8C">선 위: 과대학습 — 학습 비용은</text><text x="525" y="46" fill="#5E6B78">손해지만 작은 모델로 서빙해</text><text x="525" y="62" fill="#5E6B78">추론 비용 절감</text></g>
</svg>
<figcaption>공개된 대표 모델들의 파라미터와 학습 토큰. 2020~21 년의 대형 모델(GPT-3, Gopher)은 파라미터당 1~2 토큰으로, Chinchilla 분석이 말하는 학습 계산 최적선(약 20 토큰/파라미터)보다 훨씬 아래에 있었다. 이후 Llama 계열은 반대로 선을 크게 넘어 작은 모델을 아주 오래 학습했다 — 학습 비용보다 수억 번의 추론 비용을 아끼는 쪽을 택한 것이다.</figcaption>
</figure>

이후 한 가지 실무적 수정이 더해졌다. Chinchilla 최적은 **학습 계산**만 최소화하는 기준이다. 모델이 오래 서빙될 것이라면 **추론 비용**까지 포함해 최적화해야 하고, 그러면 "더 작은 모델을 더 오래 학습"하는 것이 합리적이다. Llama 계열이 파라미터당 수백~수천 토큰을 쓰는 이유다. **최적화 목적을 무엇으로 두느냐가 결론을 바꾼다.**

## 3. 창발 능력 논쟁

일정 규모를 넘으면 없던 능력이 갑자기 나타난다는 주장(다단계 산술, 특정 추론 과제)이 큰 주목을 받았다. 이후 반론이 제기되었다(Schaeffer et al.): **정확 일치처럼 불연속적인 지표**를 쓰면 매끄러운 개선이 급격한 도약처럼 보인다는 것이다. 로그 확률 같은 연속 지표로 재면 곡선이 부드럽다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="530" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<polyline points="70,175 78,174 85,174 93,173 101,173 108,172 116,171 124,170 131,169 139,168 147,166 154,165 162,163 170,161 177,159 185,156 193,154 200,150 208,147 216,143 223,139 231,135 239,130 246,125 254,120 262,115 269,110 277,104 285,99 292,93 300,88 308,83 315,78 323,74 331,69 338,65 346,61 354,58 361,55 369,52 377,50 384,47 392,45 400,44 407,42 415,41 423,39 430,38 438,37 446,37 453,36 461,35 469,35 476,34 484,34 492,34 499,33 507,33 515,33 522,33 530,33" fill="none" stroke="#3D4A8C" stroke-width="2.4"/>
<polyline points="70,180 78,180 85,180 93,180 101,180 108,180 116,180 124,180 131,180 139,180 147,180 154,180 162,180 170,180 177,180 185,180 193,180 200,180 208,180 216,180 223,180 231,180 239,180 246,180 254,180 262,180 269,180 277,180 285,180 292,179 300,179 308,178 315,177 323,175 331,173 338,170 346,166 354,161 361,156 369,150 377,143 384,136 392,129 400,122 407,115 415,108 423,102 430,96 438,90 446,85 453,80 461,76 469,72 476,69 484,65 492,63 499,60 507,58 515,56 522,55 530,53" fill="none" stroke="#D6455D" stroke-width="2.6"/>
<text x="208" y="137" font-size="11" font-weight="700" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">자릿수별 정확도 p (연속 지표)</text>
<text x="401" y="143" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">10자리 정답 일치 = p¹⁰</text>
<line x1="355" y1="57" x2="355" y2="180" stroke="#9AAAB8" stroke-dasharray="3 3"/><text x="359" y="73" font-size="10" fill="#5E6B78">p = 0.82 인데</text><text x="359" y="87" font-size="10" fill="#5E6B78">정답 일치 13%</text>
<text x="64" y="184" text-anchor="end" font-size="10" fill="#5E6B78">0</text><text x="64" y="109" text-anchor="end" font-size="10" fill="#5E6B78">0.5</text><text x="64" y="34" text-anchor="end" font-size="10" fill="#5E6B78">1</text><text x="300" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">모델 규모 (로그, 개념적) →</text>
</svg>
<figcaption>같은 능력을 다른 지표로 잰 결과. 자릿수 하나를 맞힐 확률 p 가 규모에 따라 매끄럽게 오르더라도, 10자리 덧셈을 "통째로 맞혔는가"로 채점하면 정확도는 p¹⁰ 이라 오랫동안 0 근처에 머물다 어느 순간 가파르게 솟는다. 창발처럼 보이는 도약의 상당 부분이 지표의 불연속성에서 나온다는 것이 Schaeffer et al. 의 지적이다.</figcaption>
</figure>

현재의 균형 잡힌 이해는 이렇다. 능력 자체는 대체로 연속적으로 향상되지만, **실용적 유용성은 임계점을 넘어야 나타난다**(20자리 중 19자리를 맞히는 계산기는 쓸모없다). 두 관점이 모순이 아니라 다른 층위를 말한다.

실무 함의: 지표 선택이 결론을 바꾼다. 능력 발전을 추적하려면 연속 지표를, 배포 가능성을 판단하려면 임계 지표를 봐야 한다.

## 4. 계산을 늘리는 다른 축

파라미터·데이터 외에도 계산을 투입할 곳이 있다.

- **MoE(mixture of experts)**: FFN 을 여러 전문가로 나누고 토큰마다 소수만 활성화. **총 파라미터는 크되 토큰당 계산은 작다.** 라우터 학습 불안정, 부하 균형, 메모리 요구가 대가다.
- **추론 시 계산(test-time compute)**: 여러 후보를 생성해 검증하거나 긴 추론 사슬을 두는 것. 학습 규모를 늘리는 것과 추론 계산을 늘리는 것 사이에 교환 관계가 있다는 결과들이 나오고 있다. 같은 예산이면 어디에 쓰는 것이 나은지가 최근의 핵심 질문이다.
- **데이터 품질**: 큐레이션 개선이 스케일링 곡선 자체를 위로 이동시킨다.
- **증류**: 큰 모델의 출력으로 작은 모델을 학습. 배포 비용 관점에서 가장 실용적인 축.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nmo" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="90" width="90" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="65" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">토큰 h</text><rect x="140" y="90" width="90" height="40" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="185" y="107" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">라우터</text><text x="185" y="122" text-anchor="middle" font-size="10" fill="#8A4B12">softmax(W h)</text>
<rect x="290" y="40" width="40" height="120" rx="5" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="310" y="104" text-anchor="middle" font-size="10" fill="#9AAAB8">E1</text><rect x="338" y="40" width="40" height="120" rx="5" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="358" y="104" text-anchor="middle" font-size="10" fill="#9AAAB8">E2</text><rect x="386" y="40" width="40" height="120" rx="5" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="406" y="104" text-anchor="middle" font-size="10" fill="#166B3A">E3</text><path d="M230,110 L384,80" stroke="#1F8A4C" stroke-width="1.8" fill="none" marker-end="url(#nmo)"/><text x="406" y="34" text-anchor="middle" font-size="10" font-weight="700" fill="#166B3A">0.6</text><rect x="434" y="40" width="40" height="120" rx="5" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="454" y="104" text-anchor="middle" font-size="10" fill="#9AAAB8">E4</text><rect x="482" y="40" width="40" height="120" rx="5" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="502" y="104" text-anchor="middle" font-size="10" fill="#9AAAB8">E5</text><rect x="530" y="40" width="40" height="120" rx="5" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="550" y="104" text-anchor="middle" font-size="10" fill="#166B3A">E6</text><path d="M230,110 L528,130" stroke="#1F8A4C" stroke-width="1.8" fill="none" marker-end="url(#nmo)"/><text x="550" y="34" text-anchor="middle" font-size="10" font-weight="700" fill="#166B3A">0.4</text><rect x="578" y="40" width="40" height="120" rx="5" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="598" y="104" text-anchor="middle" font-size="10" fill="#9AAAB8">E7</text><rect x="626" y="40" width="40" height="120" rx="5" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="646" y="104" text-anchor="middle" font-size="10" fill="#9AAAB8">E8</text>
<path d="M110,110 H138" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#nmo)"/>
<text x="480" y="182" text-anchor="middle" font-size="10.5" fill="#22303C">출력 = 0.6·E3(h) + 0.4·E6(h) — 8 개 중 2 개만 계산</text>
<g font-size="10.5" fill="#22303C"><text x="20" y="180">총 파라미터 ≈ 8 × FFN</text><text x="20" y="196">토큰당 계산 ≈ 2 × FFN</text><text x="20" y="212" fill="#D6455D">메모리는 8 개 전부 필요</text></g>
</svg>
<figcaption>MoE 층 하나의 동작. 라우터가 토큰마다 전문가(FFN) 점수를 계산해 상위 k 개(여기서는 2 개)만 골라 가중합한다. 그래서 파라미터 총량은 전문가 수만큼 커지지만 토큰 하나가 거치는 계산은 작다. 대가로 모든 전문가를 메모리에 올려야 하고, 라우터가 몇 전문가에게만 일을 몰아주지 않도록 부하 균형 손실이 필요하다.</figcaption>
</figure>

## 5. 데이터 한계

고품질 텍스트는 유한하다. 웹에서 얻을 수 있는 양이 곧 소진될 것이라는 추정이 있으며, 대응 방향이 논의되고 있다.

- **다중 에폭**: 같은 데이터를 반복. 4 에폭 정도까지는 새 데이터와 큰 차이가 없다는 결과가 있으나 그 이상은 수익이 급감한다.
- **합성 데이터**: 모델이 만든 데이터로 학습. 필터링·검증이 없으면 **모델 붕괴**(분포 꼬리가 사라지고 다양성이 줄어드는 현상) 위험이 지적된다. 검증 가능한 도메인(코드, 수학)에서는 잘 작동한다.
- **다중 모달**: 이미지·오디오·비디오로 데이터 풀 확장
- **데이터 효율 개선**: 커리큘럼, 능동적 데이터 선택

## 6. 스케일링이 답하지 못하는 것

스케일링 법칙은 **사전학습 손실**을 예측한다. 다음 것들은 예측하지 못한다.

- 특정 하류 과제 성능(손실과의 관계가 과제마다 다르다)
- **사실성·정직성·안전성** — 규모로 자동 개선되지 않으며 오히려 그럴듯한 오류가 늘 수 있다
- 분포 밖 일반화
- 지시 따르기·선호 정렬 — 이는 다음 장의 별도 단계가 필요하다

즉 **사전학습 손실은 능력의 필요조건에 가깝지 충분조건이 아니다.** 규모를 키우는 것과 유용하고 안전한 모델을 만드는 것은 다른 작업이며, 후자가 정렬 단계의 존재 이유다.

## 정리

- 손실이 $N, D, C$ 의 멱함수를 따른다는 규칙성이 **대규모 투자의 예측 가능성**을 만들었다.
- **Chinchilla**: 계산 예산 하에서 파라미터와 토큰을 함께 키워야 한다(≈20 토큰/파라미터). 이전 모델들은 과소학습되어 있었다.
- **추론 비용까지 포함하면** 더 작은 모델을 더 오래 학습하는 것이 합리적이다 — 목적 함수가 결론을 바꾼다.
- 창발 논쟁의 핵심은 **지표의 불연속성**이다. 능력은 연속적으로 늘지만 유용성은 임계에서 나타난다.
- **MoE 와 추론 시 계산**은 계산 투입의 다른 축이며, 데이터 한계 대응으로 다중 에폭·합성 데이터가 논의된다.
- 스케일링 법칙은 사전학습 손실을 예측할 뿐, **사실성·안전성·지시 따르기**는 예측하지 않는다.
- GPT-3·Gopher 는 파라미터당 1~2 토큰(과소학습), Chinchilla 는 20, Llama 3 8B 는 약 1,900 토큰이다.
- 자릿수 정확도 0.82 도 10자리 정답 일치로 재면 13% — **창발의 상당 부분은 지표의 불연속성**이다.
