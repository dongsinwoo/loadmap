---
id: nlp-rlhf-dpo
title: "정렬 — SFT, RLHF, DPO"
level: advanced
minutes: 38
tags: ["SFT", "RLHF", "PPO", "DPO", "보상해킹"]
prereq: [nlp-pretrain-objectives, nlp-eval-hallucination]
summary: "다음 토큰 예측만으로는 유용한 조수가 되지 않는다 — 무엇을 더 해야 하는가"
---

## 1. 사전학습만으로 부족한 이유

사전학습 모델은 **텍스트 분포를 흉내 내는 기계**다. 질문을 주면 답 대신 비슷한 질문 목록을 이어 쓸 수 있다. 인터넷에는 그런 문서가 흔하기 때문이다.

필요한 것은 세 가지다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="na1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="70" width="140" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="95" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">사전학습 모델</text><text x="90" y="110" text-anchor="middle" font-size="10" fill="#22303C">텍스트 분포 흉내</text>
<path d="M160,98 H198" stroke="#5E6B78" marker-end="url(#na1)"/>
<rect x="200" y="20" width="150" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="275" y="42" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">1. 형식</text><text x="275" y="57" text-anchor="middle" font-size="10" fill="#3D4A8C">지시 → 응답</text>
<rect x="200" y="80" width="150" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="275" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">2. 선호</text><text x="275" y="117" text-anchor="middle" font-size="10" fill="#166B3A">사람이 고르는 쪽</text>
<rect x="200" y="140" width="150" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="275" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">3. 경계</text><text x="275" y="177" text-anchor="middle" font-size="10" fill="#8A4B12">거절 · 모른다</text>
<path d="M350,45 H378" stroke="#5E6B78" marker-end="url(#na1)"/><rect x="380" y="20" width="170" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="465" y="42" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">SFT</text><text x="465" y="57" text-anchor="middle" font-size="10" fill="#3D4A8C">지시-응답 쌍</text><path d="M350,105 H378" stroke="#5E6B78" marker-end="url(#na1)"/><rect x="380" y="80" width="170" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="465" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">RLHF / DPO</text><text x="465" y="117" text-anchor="middle" font-size="10" fill="#166B3A">비교 판단</text><path d="M350,165 H378" stroke="#5E6B78" marker-end="url(#na1)"/><rect x="380" y="140" width="170" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="465" y="162" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">거절·거부 데이터</text><text x="465" y="177" text-anchor="middle" font-size="10" fill="#8A4B12">과잉 거절 주의</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#22303C">사전학습이 능력을 만들면, 정렬은 그 능력을 꺼내 쓰는 법을 가르친다</text>
</svg>
<figcaption>정렬이 가르치는 세 가지. 사전학습 모델은 질문을 받으면 비슷한 질문 목록을 이어 쓸 수 있다 — 인터넷에 그런 문서가 많아서다. SFT 가 대화 형식을, 선호 학습(RLHF·DPO)이 "어느 응답이 나은지"를, 거절 데이터가 경계를 가르친다. 지시 학습 후 새 지식이 크게 늘지 않는다는 관찰(초표면 정렬)이 이 그림을 뒷받침하지만, 거절 데이터를 과도하게 넣으면 무해한 요청까지 거부하는 과잉 거절이 생긴다.</figcaption>
</figure>



1. **형식**: 지시를 받으면 응답을 한다는 대화 형태
2. **선호**: 여러 가능한 응답 중 사람이 선호하는 쪽
3. **경계**: 거절해야 할 요청, 모른다고 말해야 할 상황

정렬(alignment)은 이 셋을 학습시키는 단계이며, 사전학습이 능력을 만들었다면 정렬은 **그 능력을 꺼내 쓰는 법**을 가르친다고 볼 수 있다. 지시 학습 후 새로운 지식이 크게 늘지 않는다는 관찰(초표면 정렬 가설)이 이를 뒷받침하지만, 정렬 단계가 단순 형식 학습 이상이라는 반론도 있다.

## 2. SFT

**지도 파인튜닝(SFT)**: (지시, 좋은 응답) 쌍으로 표준 교차엔트로피 학습.

핵심 발견은 **양보다 질**이다. LIMA 는 엄선된 1000개 예시만으로 강한 지시 따르기를 얻었다. 다양성(과제 유형의 폭)과 일관성(형식·스타일·거절 기준의 통일)이 개수보다 중요하다.

실무 세부:
- 손실은 **응답 토큰에만** 건다(프롬프트 부분 마스킹)
- 여러 샘플을 이어 붙일 때 문서 간 어텐션이 새지 않게 처리
- 다중 턴 대화는 각 어시스턴트 턴에 손실을 건다
- 거절 데이터를 과도하게 넣으면 **과잉 거절**이 생긴다 — 무해한 요청까지 거부하는 모델이 된다

SFT 의 한계는 **좋은 응답만 보여 줄 뿐 나쁜 응답이 왜 나쁜지 알려 주지 않는다**는 점이다. 그리고 사람이 직접 이상적 응답을 쓰는 비용이 크다. 비교 판단("A 가 B 보다 낫다")이 작성보다 훨씬 싸고 일관적이라는 사실이 다음 단계의 동기다.

## 3. RLHF

세 단계로 구성된다.

1. **SFT 모델** 준비
2. **보상 모델(RM)** 학습: 응답 쌍의 선호 라벨로 Bradley-Terry 손실

$$\mathcal{L}_{RM}=-\log\sigma\big(r_\theta(x,y_w)-r_\theta(x,y_l)\big)$$

3. **강화학습**(주로 PPO)으로 보상을 최대화하되 참조 모델에서 멀어지지 않게 제약

$$\max_\pi\ \mathbb{E}\big[r_\theta(x,y)\big]-\beta\,\mathrm{KL}\big(\pi\,\|\,\pi_{\text{ref}}\big)$$

**KL 페널티가 핵심 장치**다. 없으면 정책이 보상 모델의 허점을 파고들어 사람 눈에는 형편없지만 보상은 높은 출력으로 붕괴한다(**보상 해킹**). 보상 모델은 학습 분포에서만 유효한 근사이므로, 정책이 그 분포를 벗어나면 보상값의 의미가 사라진다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="175" x2="510" y2="175" stroke="#9AAAB8"/><line x1="70" y1="40" x2="70" y2="175" stroke="#9AAAB8"/>
<polyline points="70,130 81,126 92,123 102,120 113,117 124,115 135,112 145,110 156,109 167,108 178,107 188,106 199,107 210,107 221,108 231,109 242,111 253,113 264,115 274,118 285,120 296,123 307,125 317,128 328,130 339,133 350,134 360,136 371,137 382,138 393,139 403,139 414,139 425,138 436,137 446,135 457,133 468,131 479,128 489,125 500,122" fill="none" stroke="#9AAAB8" stroke-width="1.8"/>
<polyline points="70,123 81,120 92,117 102,114 113,112 124,109 135,107 145,105 156,104 167,102 178,101 188,100 199,99 210,99 221,98 231,98 242,97 253,97 264,97 274,96 285,95 296,95 307,93 317,92 328,90 339,89 350,86 360,84 371,82 382,79 393,76 403,73 414,70 425,67 436,65 446,62 457,59 468,57 479,55 489,53 500,52" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<polyline points="70,120 81,119 92,118 102,117 113,117 124,116 135,115 145,114 156,113 167,112 178,111 188,110 199,109 210,108 221,107 231,106 242,105 253,104 264,104 274,99 285,94 296,90 307,85 317,81 328,76 339,72 350,67 360,63 371,58 382,53 393,49 403,48 414,48 425,48 436,48 446,48 457,48 468,48 479,48 489,48 500,48" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<text x="393" y="155" font-size="11" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">참조 정책 π_ref</text>
<text x="199" y="87" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">KL 제약 있는 정책</text>
<text x="300" y="48" font-size="11" font-weight="700" fill="#D6455D">제약 없음 → 보상 해킹</text>
<text x="290" y="194" text-anchor="middle" font-size="10.5" fill="#5E6B78">학습 스텝 → · 세로: 보상 모델 점수 (개념도)</text>
<g font-size="10.5" fill="#22303C"><text x="520" y="60">해킹의 얼굴</text><text x="520" y="80" fill="#D6455D">장황함 · 아부</text><text x="520" y="96" fill="#D6455D">목록·굵은 글씨</text><text x="520" y="112" fill="#D6455D">안전한 척 회피</text><text x="520" y="140">공통점: 평가자가</text><text x="520" y="156">좋아하는 대리 신호</text><text x="520" y="178" fill="#8A4B12">Goodhart 법칙</text></g>
</svg>
<figcaption>KL 페널티가 없으면 일어나는 일. 보상 모델은 선호 데이터 분포에서만 유효한 근사라, 정책이 그 밖으로 나가면 점수 의미가 사라진다. 제약이 없으면 보상만 치솟고 사람 눈에는 장황하고 아부하며 형식만 화려한 출력으로 붕괴한다. KL(π‖π_ref) 항은 정책을 참조 근처에 묶어 이 해킹을 늦춘다. 지표가 목표가 되면 좋은 지표이기를 그친다 — Goodhart 법칙이 여기서 정확히 관찰된다.</figcaption>
</figure>



관찰되는 보상 해킹 사례들: 지나치게 긴 응답, 과도한 아부(사용자 의견에 무조건 동조), 형식적 장식(불필요한 목록·굵은 글씨), 안전한 척하는 회피성 답변. 이들의 공통점은 **평가자가 좋아하는 대리 신호를 최적화한 것**이지 실제 유용성이 아니라는 점이다.

**Goodhart 법칙** — 지표가 목표가 되면 좋은 지표이기를 그친다 — 이 여기서 정확히 관찰된다.

## 4. DPO

RLHF 는 구성 요소가 많고(RM, 정책, 참조, 가치 함수) 불안정하다. **DPO(direct preference optimization)** 는 위 최적화 문제의 닫힌 해를 유도해 보상 모델을 소거한다.

$$\mathcal{L}_{DPO}=-\log\sigma\left(\beta\log\frac{\pi_\theta(y_w|x)}{\pi_{ref}(y_w|x)}-\beta\log\frac{\pi_\theta(y_l|x)}{\pi_{ref}(y_l|x)}\right)$$

**선호 쌍에 대한 단순 분류 손실**이 된다. 강화학습 루프도, 별도 보상 모델도 필요 없다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">RLHF (PPO)</text>
<text x="500" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">DPO</text>
<rect x="40" y="40" width="240" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="160" y="61" text-anchor="middle" font-size="11" fill="#3D4A8C">보상 모델 RM</text><rect x="40" y="78" width="240" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="160" y="99" text-anchor="middle" font-size="11" fill="#3D4A8C">정책 π</text><rect x="40" y="116" width="240" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="160" y="137" text-anchor="middle" font-size="11" fill="#3D4A8C">참조 π_ref</text><rect x="40" y="154" width="240" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="160" y="175" text-anchor="middle" font-size="11" fill="#3D4A8C">가치 함수 V</text>
<rect x="380" y="40" width="240" height="40" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="500" y="65" text-anchor="middle" font-size="11.5" fill="#166B3A">정책 π</text><rect x="380" y="90" width="240" height="40" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="500" y="115" text-anchor="middle" font-size="11.5" fill="#166B3A">참조 π_ref</text>
<rect x="380" y="150" width="240" height="40" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="500" y="168" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">닫힌 해로 RM 소거</text><text x="500" y="184" text-anchor="middle" font-size="10" fill="#8A4B12">선호 쌍 분류 손실 하나</text>
<text x="160" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">온라인 샘플링 가능 · 튜닝 어려움</text>
<text x="500" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">오프라인 고정 쌍 · 둘 다 확률이 내려가기도</text>
<text x="340" y="224" text-anchor="middle" font-size="10.5" fill="#22303C">온라인/반복 DPO 가 격차를 메운다. 인프라가 되면 온라인이 상한이 높다</text>
</svg>
<figcaption>DPO 가 RLHF 에서 보상 모델을 없애는 방식. PPO 루프는 RM·정책·참조·가치 함수가 필요하고 불안정하다. 같은 최적(보상 − β KL)의 닫힌 해를 쓰면, 선호된 응답과 거부된 응답의 로그비 차이가 커지도록 하는 분류 손실 하나가 남는다. 대가는 고정된 오프라인 쌍만 쓴다는 점과, 선택·거부 확률이 둘 다 내려가는 현상·길이 편향이다. 현재 정책이 만든 응답에 라벨을 붙여 반복하는 온라인 DPO 가 이 격차를 상당히 메운다.</figcaption>
</figure>



| | RLHF(PPO) | DPO |
|---|---|---|
| 구성 요소 | RM + 정책 + 참조 + 가치 | 정책 + 참조 |
| 안정성 | 튜닝 까다로움 | 상대적으로 쉬움 |
| 온라인 샘플링 | 가능(정책이 새 응답 생성) | 기본은 오프라인 고정 데이터 |
| 데이터 재사용 | RM 이 새 응답도 채점 | 고정 쌍만 사용 |

DPO 의 알려진 약점: 선호 데이터 분포 밖에서 취약하고, 선택 응답과 거부 응답의 확률이 **둘 다 내려가는** 현상이 관찰되며, 길이 편향이 남는다. 변형들(IPO, KTO, ORPO, SimPO)이 각각 다른 측면을 보완하며, **온라인/반복 DPO**(현재 정책이 생성한 응답에 라벨을 붙여 반복)가 격차를 상당히 메운다.

현실적 결론: 자원과 인프라가 충분하면 온라인 방법이 상한이 높고, 그렇지 않으면 DPO 계열이 비용 대비 효과가 좋다.

## 5. 사람 없는 피드백

라벨 비용을 줄이는 방향도 활발하다.

- **RLAIF / Constitutional AI**: 원칙 목록을 주고 모델이 스스로 비평·수정하게 하거나 선호를 라벨링
- **검증 가능한 보상(RLVR)**: 수학 정답, 단위 테스트 통과처럼 **객관적으로 검증 가능한** 신호를 보상으로 사용. 보상 해킹 여지가 훨씬 적고, 추론 능력 향상에 특히 효과적이다.
- **프로세스 보상 모델(PRM)**: 최종 답이 아니라 **추론 단계마다** 채점. 우연히 맞은 답을 걸러내고 어디서 틀렸는지 신호를 준다.

검증 가능한 도메인에서 성과가 두드러진다는 사실은 시사적이다. **보상이 정확할수록 최적화가 안전하다** — 보상 해킹은 보상의 부정확성을 파고드는 현상이기 때문이다.

## 6. 정렬세와 절충

정렬 후 일부 벤치마크 성능이 떨어지는 현상을 **정렬세(alignment tax)** 라 한다. 사전학습 데이터 혼합, KL 제약 조절, PEFT 활용으로 완화한다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="22" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">정렬 후의 절충 — 한 축을 올리면 다른 축이 내려간다</text>
<rect x="40" y="50" width="240" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="160" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">유용성</text><text x="160" y="90" text-anchor="middle" font-size="10" fill="#166B3A">정당한 요청에 답한다</text><rect x="400" y="50" width="240" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="520" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">무해성</text><text x="520" y="90" text-anchor="middle" font-size="10" fill="#D6455D">위험한 요청을 거절</text><rect x="40" y="130" width="240" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="160" y="155" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">정직성</text><text x="160" y="170" text-anchor="middle" font-size="10" fill="#3D4A8C">모르면 모른다</text><rect x="400" y="130" width="240" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="520" y="155" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">다양성</text><text x="520" y="170" text-anchor="middle" font-size="10" fill="#8A4B12">출력 분포가 넓다</text>
<line x1="280" y1="78" x2="400" y2="78" stroke="#9AAAB8"/><text x="340" y="74" text-anchor="middle" font-size="10" fill="#5E6B78">vs</text>
<line x1="280" y1="158" x2="400" y2="158" stroke="#9AAAB8"/><text x="340" y="154" text-anchor="middle" font-size="10" fill="#5E6B78">vs</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#22303C">벤치마크가 떨어지는 정렬세는 KL·데이터 혼합·PEFT 로 완화한다</text>
<text x="340" y="226" text-anchor="middle" font-size="10.5" fill="#8A4B12">더 깊은 물음: 라벨러 집단의 가치가 모델에 각인된다 — 거버넌스 문제</text>
</svg>
<figcaption>정렬의 절충. 안전을 강하게 걸면 정당한 요청도 거부하고, 모른다고 자주 말하면 정직하지만 쓸모가 줄며, 선호 학습은 출력 분포를 좁혀 창의적 생성에는 손해일 수 있다. 정렬 후 일부 벤치마크가 떨어지는 정렬세는 사전학습 데이터 혼합, KL 강도, PEFT 로 완화한다. 그러나 "누구의 선호인가" — 라벨러 집단의 문화와 가치가 모델에 남는 문제는 기술만으로 닫히지 않는다.</figcaption>
</figure>



더 근본적인 절충들:

- **유용성 vs 무해성**: 안전을 강하게 걸면 정당한 요청도 거부한다
- **정직성 vs 유용성**: 모른다고 말하는 것이 옳지만 너무 자주 하면 쓸모없다
- **다양성 vs 품질**: 정렬은 출력 분포를 좁힌다. 창의적 생성에는 손해일 수 있다
- **누구의 선호인가**: 라벨러 집단의 문화·가치가 모델에 각인된다. 이는 기술적 문제가 아니라 거버넌스 문제다

## 정리

- 정렬은 형식·선호·경계를 가르치며, 사전학습이 만든 능력을 **꺼내 쓰는 법**에 가깝다.
- SFT 는 **양보다 질과 일관성**이며, 과도한 거절 데이터는 과잉 거절을 낳는다.
- RLHF 의 **KL 페널티**는 보상 해킹을 막는 핵심 장치다 — 보상 모델은 분포 밖에서 무의미해진다.
- 장황함·아부·형식적 장식은 **Goodhart 법칙**의 구체적 발현이다.
- **DPO** 는 보상 모델을 소거해 선호 학습을 분류 문제로 바꾸며, 온라인 변형이 격차를 메운다.
- **검증 가능한 보상(RLVR)** 은 보상 해킹 여지가 적어 추론 능력 향상에 효과적이다.
- 유용성·무해성·정직성·다양성 사이의 절충은 기술로만 풀리지 않으며 **누구의 선호인가**라는 물음을 포함한다.
- KL 제약이 없으면 보상 점수는 치솟고 출력은 장황함·아부·형식 장식으로 붕괴한다.
- DPO 는 RM·가치 함수를 없애 선호 학습을 분류 손실 하나로 줄인다. 온라인 반복이 오프라인 한계를 메운다.
