---
id: dl-regularization
title: "정규화 기법 — 드롭아웃, 증강, 조기종료"
level: core
minutes: 31
tags: ["드롭아웃", "데이터증강", "라벨스무딩", "조기종료"]
prereq: [dl-init-norm]
summary: "과잉파라미터 모델이 일반화하도록 만드는 장치들"
---

## 1. 드롭아웃

**드롭아웃(dropout)** 이란 학습할 때마다 뉴런 일부를 무작위로 골라 **잠시 꺼 버리는** 기법이다. 매 스텝마다 다른 뉴런이 꺼지므로 모델은 특정 뉴런에 의존할 수 없게 된다.

$$\tilde h = h\odot m,\qquad m_i\sim\text{Bernoulli}(1-p)$$

추론 시에는 전부 켜되 기댓값을 맞춰야 한다. 구현은 **역스케일 드롭아웃(inverted dropout)** 이 표준으로, 학습 시에 $1/(1-p)$ 를 곱해 추론 코드를 그대로 둔다.

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="105" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">스텝 t — 마스크 A</text><line x1="30" y1="59" x2="85" y2="53" stroke="#C9D3F0"/><line x1="30" y1="59" x2="85" y2="103" stroke="#C9D3F0"/><line x1="30" y1="59" x2="85" y2="128" stroke="#C9D3F0"/><line x1="30" y1="59" x2="85" y2="178" stroke="#C9D3F0"/><line x1="30" y1="96" x2="85" y2="53" stroke="#C9D3F0"/><line x1="30" y1="96" x2="85" y2="103" stroke="#C9D3F0"/><line x1="30" y1="96" x2="85" y2="128" stroke="#C9D3F0"/><line x1="30" y1="96" x2="85" y2="178" stroke="#C9D3F0"/><line x1="30" y1="134" x2="85" y2="53" stroke="#C9D3F0"/><line x1="30" y1="134" x2="85" y2="103" stroke="#C9D3F0"/><line x1="30" y1="134" x2="85" y2="128" stroke="#C9D3F0"/><line x1="30" y1="134" x2="85" y2="178" stroke="#C9D3F0"/><line x1="30" y1="171" x2="85" y2="53" stroke="#C9D3F0"/><line x1="30" y1="171" x2="85" y2="103" stroke="#C9D3F0"/><line x1="30" y1="171" x2="85" y2="128" stroke="#C9D3F0"/><line x1="30" y1="171" x2="85" y2="178" stroke="#C9D3F0"/><line x1="85" y1="53" x2="140" y2="78" stroke="#C9D3F0"/><line x1="85" y1="53" x2="140" y2="103" stroke="#C9D3F0"/><line x1="85" y1="53" x2="140" y2="153" stroke="#C9D3F0"/><line x1="85" y1="103" x2="140" y2="78" stroke="#C9D3F0"/><line x1="85" y1="103" x2="140" y2="103" stroke="#C9D3F0"/><line x1="85" y1="103" x2="140" y2="153" stroke="#C9D3F0"/><line x1="85" y1="128" x2="140" y2="78" stroke="#C9D3F0"/><line x1="85" y1="128" x2="140" y2="103" stroke="#C9D3F0"/><line x1="85" y1="128" x2="140" y2="153" stroke="#C9D3F0"/><line x1="85" y1="178" x2="140" y2="78" stroke="#C9D3F0"/><line x1="85" y1="178" x2="140" y2="103" stroke="#C9D3F0"/><line x1="85" y1="178" x2="140" y2="153" stroke="#C9D3F0"/><line x1="140" y1="78" x2="195" y2="78" stroke="#C9D3F0"/><line x1="140" y1="78" x2="195" y2="153" stroke="#C9D3F0"/><line x1="140" y1="103" x2="195" y2="78" stroke="#C9D3F0"/><line x1="140" y1="103" x2="195" y2="153" stroke="#C9D3F0"/><line x1="140" y1="153" x2="195" y2="78" stroke="#C9D3F0"/><line x1="140" y1="153" x2="195" y2="153" stroke="#C9D3F0"/><circle cx="30" cy="59" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="30" cy="96" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="30" cy="134" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="30" cy="171" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="85" cy="53" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="85" cy="78" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M80,73 L90,83 M90,73 L80,83" stroke="#D6455D" stroke-width="1.5"/><circle cx="85" cy="103" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="85" cy="128" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="85" cy="153" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M80,148 L90,158 M90,148 L80,158" stroke="#D6455D" stroke-width="1.5"/><circle cx="85" cy="178" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="140" cy="53" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M135,48 L145,58 M145,48 L135,58" stroke="#D6455D" stroke-width="1.5"/><circle cx="140" cy="78" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="140" cy="103" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="140" cy="128" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M135,123 L145,133 M145,123 L135,133" stroke="#D6455D" stroke-width="1.5"/><circle cx="140" cy="153" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="140" cy="178" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M135,173 L145,183 M145,173 L135,183" stroke="#D6455D" stroke-width="1.5"/><circle cx="195" cy="78" r="8" fill="#E7F5EC" stroke="#1F8A4C"/><circle cx="195" cy="153" r="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="325" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">스텝 t+1 — 마스크 B</text><line x1="250" y1="59" x2="305" y2="78" stroke="#C9D3F0"/><line x1="250" y1="59" x2="305" y2="128" stroke="#C9D3F0"/><line x1="250" y1="59" x2="305" y2="153" stroke="#C9D3F0"/><line x1="250" y1="96" x2="305" y2="78" stroke="#C9D3F0"/><line x1="250" y1="96" x2="305" y2="128" stroke="#C9D3F0"/><line x1="250" y1="96" x2="305" y2="153" stroke="#C9D3F0"/><line x1="250" y1="134" x2="305" y2="78" stroke="#C9D3F0"/><line x1="250" y1="134" x2="305" y2="128" stroke="#C9D3F0"/><line x1="250" y1="134" x2="305" y2="153" stroke="#C9D3F0"/><line x1="250" y1="171" x2="305" y2="78" stroke="#C9D3F0"/><line x1="250" y1="171" x2="305" y2="128" stroke="#C9D3F0"/><line x1="250" y1="171" x2="305" y2="153" stroke="#C9D3F0"/><line x1="305" y1="78" x2="360" y2="53" stroke="#C9D3F0"/><line x1="305" y1="78" x2="360" y2="78" stroke="#C9D3F0"/><line x1="305" y1="78" x2="360" y2="128" stroke="#C9D3F0"/><line x1="305" y1="78" x2="360" y2="178" stroke="#C9D3F0"/><line x1="305" y1="128" x2="360" y2="53" stroke="#C9D3F0"/><line x1="305" y1="128" x2="360" y2="78" stroke="#C9D3F0"/><line x1="305" y1="128" x2="360" y2="128" stroke="#C9D3F0"/><line x1="305" y1="128" x2="360" y2="178" stroke="#C9D3F0"/><line x1="305" y1="153" x2="360" y2="53" stroke="#C9D3F0"/><line x1="305" y1="153" x2="360" y2="78" stroke="#C9D3F0"/><line x1="305" y1="153" x2="360" y2="128" stroke="#C9D3F0"/><line x1="305" y1="153" x2="360" y2="178" stroke="#C9D3F0"/><line x1="360" y1="53" x2="415" y2="78" stroke="#C9D3F0"/><line x1="360" y1="53" x2="415" y2="153" stroke="#C9D3F0"/><line x1="360" y1="78" x2="415" y2="78" stroke="#C9D3F0"/><line x1="360" y1="78" x2="415" y2="153" stroke="#C9D3F0"/><line x1="360" y1="128" x2="415" y2="78" stroke="#C9D3F0"/><line x1="360" y1="128" x2="415" y2="153" stroke="#C9D3F0"/><line x1="360" y1="178" x2="415" y2="78" stroke="#C9D3F0"/><line x1="360" y1="178" x2="415" y2="153" stroke="#C9D3F0"/><circle cx="250" cy="59" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="250" cy="96" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="250" cy="134" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="250" cy="171" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="305" cy="53" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M300,48 L310,58 M310,48 L300,58" stroke="#D6455D" stroke-width="1.5"/><circle cx="305" cy="78" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="305" cy="103" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M300,98 L310,108 M310,98 L300,108" stroke="#D6455D" stroke-width="1.5"/><circle cx="305" cy="128" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="305" cy="153" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="305" cy="178" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M300,173 L310,183 M310,173 L300,183" stroke="#D6455D" stroke-width="1.5"/><circle cx="360" cy="53" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="360" cy="78" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="360" cy="103" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M355,98 L365,108 M365,98 L355,108" stroke="#D6455D" stroke-width="1.5"/><circle cx="360" cy="128" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="360" cy="153" r="8" fill="#FFF" stroke="#D6455D" stroke-dasharray="2 2"/><path d="M355,148 L365,158 M365,148 L355,158" stroke="#D6455D" stroke-width="1.5"/><circle cx="360" cy="178" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="415" cy="78" r="8" fill="#E7F5EC" stroke="#1F8A4C"/><circle cx="415" cy="153" r="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="545" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">추론 — 전부 켬</text><line x1="470" y1="59" x2="525" y2="53" stroke="#C9D3F0"/><line x1="470" y1="59" x2="525" y2="78" stroke="#C9D3F0"/><line x1="470" y1="59" x2="525" y2="103" stroke="#C9D3F0"/><line x1="470" y1="59" x2="525" y2="128" stroke="#C9D3F0"/><line x1="470" y1="59" x2="525" y2="153" stroke="#C9D3F0"/><line x1="470" y1="59" x2="525" y2="178" stroke="#C9D3F0"/><line x1="470" y1="96" x2="525" y2="53" stroke="#C9D3F0"/><line x1="470" y1="96" x2="525" y2="78" stroke="#C9D3F0"/><line x1="470" y1="96" x2="525" y2="103" stroke="#C9D3F0"/><line x1="470" y1="96" x2="525" y2="128" stroke="#C9D3F0"/><line x1="470" y1="96" x2="525" y2="153" stroke="#C9D3F0"/><line x1="470" y1="96" x2="525" y2="178" stroke="#C9D3F0"/><line x1="470" y1="134" x2="525" y2="53" stroke="#C9D3F0"/><line x1="470" y1="134" x2="525" y2="78" stroke="#C9D3F0"/><line x1="470" y1="134" x2="525" y2="103" stroke="#C9D3F0"/><line x1="470" y1="134" x2="525" y2="128" stroke="#C9D3F0"/><line x1="470" y1="134" x2="525" y2="153" stroke="#C9D3F0"/><line x1="470" y1="134" x2="525" y2="178" stroke="#C9D3F0"/><line x1="470" y1="171" x2="525" y2="53" stroke="#C9D3F0"/><line x1="470" y1="171" x2="525" y2="78" stroke="#C9D3F0"/><line x1="470" y1="171" x2="525" y2="103" stroke="#C9D3F0"/><line x1="470" y1="171" x2="525" y2="128" stroke="#C9D3F0"/><line x1="470" y1="171" x2="525" y2="153" stroke="#C9D3F0"/><line x1="470" y1="171" x2="525" y2="178" stroke="#C9D3F0"/><line x1="525" y1="53" x2="580" y2="53" stroke="#C9D3F0"/><line x1="525" y1="53" x2="580" y2="78" stroke="#C9D3F0"/><line x1="525" y1="53" x2="580" y2="103" stroke="#C9D3F0"/><line x1="525" y1="53" x2="580" y2="128" stroke="#C9D3F0"/><line x1="525" y1="53" x2="580" y2="153" stroke="#C9D3F0"/><line x1="525" y1="53" x2="580" y2="178" stroke="#C9D3F0"/><line x1="525" y1="78" x2="580" y2="53" stroke="#C9D3F0"/><line x1="525" y1="78" x2="580" y2="78" stroke="#C9D3F0"/><line x1="525" y1="78" x2="580" y2="103" stroke="#C9D3F0"/><line x1="525" y1="78" x2="580" y2="128" stroke="#C9D3F0"/><line x1="525" y1="78" x2="580" y2="153" stroke="#C9D3F0"/><line x1="525" y1="78" x2="580" y2="178" stroke="#C9D3F0"/><line x1="525" y1="103" x2="580" y2="53" stroke="#C9D3F0"/><line x1="525" y1="103" x2="580" y2="78" stroke="#C9D3F0"/><line x1="525" y1="103" x2="580" y2="103" stroke="#C9D3F0"/><line x1="525" y1="103" x2="580" y2="128" stroke="#C9D3F0"/><line x1="525" y1="103" x2="580" y2="153" stroke="#C9D3F0"/><line x1="525" y1="103" x2="580" y2="178" stroke="#C9D3F0"/><line x1="525" y1="128" x2="580" y2="53" stroke="#C9D3F0"/><line x1="525" y1="128" x2="580" y2="78" stroke="#C9D3F0"/><line x1="525" y1="128" x2="580" y2="103" stroke="#C9D3F0"/><line x1="525" y1="128" x2="580" y2="128" stroke="#C9D3F0"/><line x1="525" y1="128" x2="580" y2="153" stroke="#C9D3F0"/><line x1="525" y1="128" x2="580" y2="178" stroke="#C9D3F0"/><line x1="525" y1="153" x2="580" y2="53" stroke="#C9D3F0"/><line x1="525" y1="153" x2="580" y2="78" stroke="#C9D3F0"/><line x1="525" y1="153" x2="580" y2="103" stroke="#C9D3F0"/><line x1="525" y1="153" x2="580" y2="128" stroke="#C9D3F0"/><line x1="525" y1="153" x2="580" y2="153" stroke="#C9D3F0"/><line x1="525" y1="153" x2="580" y2="178" stroke="#C9D3F0"/><line x1="525" y1="178" x2="580" y2="53" stroke="#C9D3F0"/><line x1="525" y1="178" x2="580" y2="78" stroke="#C9D3F0"/><line x1="525" y1="178" x2="580" y2="103" stroke="#C9D3F0"/><line x1="525" y1="178" x2="580" y2="128" stroke="#C9D3F0"/><line x1="525" y1="178" x2="580" y2="153" stroke="#C9D3F0"/><line x1="525" y1="178" x2="580" y2="178" stroke="#C9D3F0"/><line x1="580" y1="53" x2="635" y2="78" stroke="#C9D3F0"/><line x1="580" y1="53" x2="635" y2="153" stroke="#C9D3F0"/><line x1="580" y1="78" x2="635" y2="78" stroke="#C9D3F0"/><line x1="580" y1="78" x2="635" y2="153" stroke="#C9D3F0"/><line x1="580" y1="103" x2="635" y2="78" stroke="#C9D3F0"/><line x1="580" y1="103" x2="635" y2="153" stroke="#C9D3F0"/><line x1="580" y1="128" x2="635" y2="78" stroke="#C9D3F0"/><line x1="580" y1="128" x2="635" y2="153" stroke="#C9D3F0"/><line x1="580" y1="153" x2="635" y2="78" stroke="#C9D3F0"/><line x1="580" y1="153" x2="635" y2="153" stroke="#C9D3F0"/><line x1="580" y1="178" x2="635" y2="78" stroke="#C9D3F0"/><line x1="580" y1="178" x2="635" y2="153" stroke="#C9D3F0"/><circle cx="470" cy="59" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="470" cy="96" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="470" cy="134" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="470" cy="171" r="8" fill="#F4F7F9" stroke="#9AAAB8"/><circle cx="525" cy="53" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="525" cy="78" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="525" cy="103" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="525" cy="128" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="525" cy="153" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="525" cy="178" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="580" cy="53" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="580" cy="78" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="580" cy="103" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="580" cy="128" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="580" cy="153" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="580" cy="178" r="8" fill="#3D4A8C" stroke="#3D4A8C"/><circle cx="635" cy="78" r="8" fill="#E7F5EC" stroke="#1F8A4C"/><circle cx="635" cy="153" r="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="340" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">✕ = 이번 스텝에 꺼진 뉴런 (p = 0.5) · 학습 때 살아남은 뉴런 출력에 1/(1−p) = 2 를 곱해 기댓값을 맞춘다</text>
</svg>
<figcaption>스텝마다 다른 뉴런이 꺼지므로, 학습은 사실상 매번 다른 "얇은 망"을 하나씩 훈련시키는 것과 같다. 추론에서는 전부 켜 쓰는데, 이것이 그 수많은 얇은 망들의 평균에 가깝다. 어떤 뉴런도 특정 동료가 항상 있다고 기대할 수 없으므로 혼자서도 쓸모 있는 특징을 배운다.</figcaption>
</figure>

### 왜 효과가 있는가

- **암묵적 앙상블**: 매번 다른 뉴런 조합이 살아남으므로, 사실상 수많은 서로 다른 작은 신경망을 번갈아 학습시키는 셈이다. 추론할 때는 그 모든 망의 의견을 평균 내는 효과가 난다
- **공적응(co-adaptation) 방지**: 여기서 공적응이란 뉴런들이 서로에게 의존해 "너가 이렇게 하면 나는 이렇게"처럼 짝을 이뤄 버리는 현상이다. 짝이 언제 사라질지 모르므로 각 뉴런이 혼자서도 쓸모 있는 특징을 배우게 된다
- 선형 회귀에서는 정확히 $L_2$ 정규화와 등가임을 보일 수 있다

### 현대적 위치

| 상황 | 관행 |
|---|---|
| MLP/완전연결층 | $p=0.5$ 전통적 |
| CNN | 잘 안 씀(배치정규화·증강으로 충분). 쓰면 $p=0.1\sim0.2$ 또는 **DropPath** |
| 트랜스포머 | $p=0.1$ 이 표준(어텐션·FFN·임베딩) |
| 대규모 사전학습 | 데이터가 충분하면 **0** 으로 두기도 함 |

> **BatchNorm 과 드롭아웃을 함께 쓰면 충돌**한다. 드롭아웃이 분산을 바꿔 BN 의 이동평균 통계와 추론 시 통계가 어긋난다(variance shift). 함께 쓴다면 드롭아웃을 BN 뒤에 두거나 비율을 낮춘다.

**DropPath(Stochastic Depth)**: 뉴런 하나가 아니라 **층 블록 전체를 통째로 건너뛰는** 방식이다. 그 블록이 없는 셈 치고 입력을 그대로 다음으로 넘긴다. 매번 신경망의 깊이가 달라지는 효과가 나며, 깊은 ViT·ResNet 에서 드롭아웃보다 효과적이고 건너뛴 만큼 학습도 빨라진다.

## 2. 데이터 증강 — 가장 강력한 정규화

**데이터 증강(data augmentation)** 이란 원본 데이터를 조금씩 변형해 새 학습 데이터로 쓰는 것이다. 사진을 좌우로 뒤집거나 살짝 회전시켜도 "고양이"라는 답은 그대로다.

이렇게 함으로써 모델에게 **"이런 변화가 있어도 답은 같다"** 는 불변성을 가르친다. 사실상 데이터를 무한히 늘리는 효과이며, 이미지 분야에서는 모든 정규화 기법 중 효과가 가장 크다.

| 영역 | 기법 |
|---|---|
| 이미지 | 뒤집기, 크롭, 색조 변형, 회전, **RandAugment**, **Mixup**, **CutMix**, 랜덤 지우기 |
| 텍스트 | 역번역, 동의어 치환, 마스킹, 문장 셔플 |
| 음성 | 시간 신축, 잡음 추가, **SpecAugment**(시간·주파수 마스킹) |
| 표 데이터 | 어려움 — SMOTE, 잡음 추가, VIME |

**Mixup**: 두 샘플과 라벨을 선형 결합한다.

$$\tilde x=\lambda x_i+(1-\lambda)x_j,\qquad \tilde y=\lambda y_i+(1-\lambda)y_j,\quad\lambda\sim\text{Beta}(\alpha,\alpha)$$

**Mixup** 은 고양이 사진과 개 사진을 반투명하게 겹친 뒤, 정답도 "고양이 0.5, 개 0.5"로 준다. 이상해 보이지만 효과가 있다. 두 데이터 사이의 중간 지점에서도 모델이 **어중간하게 답하도록** 강제하기 때문이다. 그 결과 결정경계가 부드러워지고, 아무 데서나 100% 확신하는 버릇(과신)이 줄어 확률 보정도 개선된다.

> **핵심 원칙: 증강은 도메인의 불변성과 일치해야 한다.** 손글씨 숫자에 좌우 뒤집기를 적용하면 6과 그 거울상이 같은 라벨이 되어 오히려 해롭다. 의료 영상에서 좌우 뒤집기는 장기 위치(심장은 왼쪽)를 무너뜨릴 수 있다. **검증·테스트에는 증강을 적용하지 않는다.** 다만 **TTA(Test-Time Augmentation)** 는 예외인데, 이는 추론할 때 일부러 여러 변형본을 만들어 예측을 평균 내 정확도를 높이는 별개의 의도적 기법이다.

## 3. 라벨 스무딩

**라벨 스무딩(label smoothing)** 이란 정답을 "100% 확실하다"고 가르치지 않는 기법이다. 원래는 정답 클래스에 1, 나머지에 0 을 주는데(**원핫**), 이를 0.9 와 나머지에 조금씩으로 완화한다.

$$y^{LS}_k=(1-\epsilon)y_k+\frac{\epsilon}{K}$$

$\epsilon=0.1$ 이 표준. 효과:
- 로짓이 무한대로 커지는 것을 막아 **과신 완화, 보정 개선**
- 클래스 표현이 더 조밀하게 뭉침
- 라벨 잡음에 대한 견고성

부작용도 있다. **지식 증류**(큰 모델이 작은 모델을 가르치는 기법, 9장)에서 가르치는 쪽으로 쓸 때는 오히려 해로울 수 있다. 모든 오답에 똑같은 확률을 나눠 주는 바람에 "고양이와 호랑이는 비슷하고 자동차와는 다르다" 같은 미묘한 정보가 지워지기 때문이다.

## 4. 조기종료

검증 손실이 더 이상 좋아지지 않으면 학습을 멈추는 것이다. 여기서 **patience** 란 "몇 번 연속으로 안 좋아져야 진짜 멈출지"를 정하는 인내심 값이다. 한두 번 나빠진 건 우연일 수 있으므로 바로 멈추지 않는다.

설정이 거의 없는데도 효과가 좋아 가장 실용적인 정규화로 꼽힌다. 학습을 도중에 자르는 것이 곧 가중치가 너무 커지기 전에 멈추는 것이라 **$L_2$ 정규화와 비슷한 효과**를 낸다.

<figure>
<svg width="680" viewBox="0 0 680 226" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="60" y1="190" x2="620" y2="190" stroke="#9AAAB8"/><line x1="60" y1="20" x2="60" y2="190" stroke="#9AAAB8"/>
<rect x="340" y="20" width="93" height="170" fill="#FBF7EE"/>
<path d="M60,33 65,38 69,43 74,48 79,52 83,57 88,61 93,65 97,69 102,73 107,76 111,80 116,83 121,87 125,90 130,93 135,96 139,99 144,101 149,104 153,107 158,109 163,112 167,114 172,116 177,118 181,120 186,122 191,124 195,126 200,128 205,130 209,131 214,133 219,134 223,136 228,137 233,139 237,140 242,141 247,143 251,144 256,145 261,146 265,147 270,148 275,149 279,150 284,151 289,152 293,153 298,154 303,155 307,156 312,156 317,157 321,158 326,158 331,159 335,160 340,160 345,161 349,161 354,162 359,163 363,163 368,164 373,164 377,165 382,165 387,165 391,166 396,166 401,167 405,167 410,167 415,168 419,168 424,168 429,169 433,169 438,169 443,169 447,170 452,170 457,170 461,171 466,171 471,171 475,171 480,171 485,172 489,172 494,172 499,172 503,172 508,173 513,173 517,173 522,173 527,173 531,173 536,173 541,174 545,174 550,174 555,174 559,174 564,174 569,174 573,174 578,174 583,175 587,175 592,175 597,175 601,175 606,175 611,175 615,175 620,175" fill="none" stroke="#3D4A8C" stroke-width="2.4"/><path d="M60,19 65,24 69,28 74,33 79,37 83,41 88,45 93,49 97,53 102,56 107,60 111,63 116,66 121,69 125,72 130,75 135,78 139,81 144,83 149,86 153,88 158,91 163,93 167,95 172,97 177,99 181,101 186,103 191,105 195,107 200,108 205,110 209,111 214,113 219,114 223,116 228,117 233,119 237,120 242,121 247,122 251,123 256,124 261,126 265,127 270,127 275,128 279,128 284,129 289,129 293,130 298,130 303,130 307,131 312,131 317,131 321,131 326,131 331,131 335,131 340,131 345,131 349,131 354,131 359,131 363,131 368,131 373,131 377,130 382,130 387,130 391,130 396,129 401,129 405,129 410,128 415,128 419,127 424,127 429,127 433,126 438,126 443,125 447,125 452,124 457,124 461,123 466,123 471,122 475,122 480,121 485,121 489,120 494,119 499,119 503,118 508,118 513,117 517,116 522,116 527,115 531,114 536,114 541,113 545,112 550,111 555,111 559,110 564,109 569,109 573,108 578,107 583,106 587,106 592,105 597,104 601,103 606,102 611,102 615,101 620,100" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<line x1="340" y1="20" x2="340" y2="190" stroke="#1F8A4C" stroke-width="2"/><circle cx="340" cy="131" r="5" fill="#1F8A4C"/>
<text x="334" y="119" text-anchor="end" font-size="11.5" font-weight="700" fill="#166B3A">최고 검증 = 복원할 가중치</text>
<text x="387" y="36" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8A4B12">patience 10</text>
<line x1="433" y1="20" x2="433" y2="190" stroke="#B7791F" stroke-dasharray="4 3"/><text x="439" y="60" font-size="11" fill="#8A4B12">여기서 멈춤</text>
<g font-size="11.5" font-weight="700"><text x="527" y="105" fill="#D6455D">검증 손실</text><text x="527" y="191" fill="#3D4A8C">훈련 손실</text></g>
<text x="340" y="212" text-anchor="middle" font-size="10.5" fill="#5E6B78">에폭 →</text>
</svg>
<figcaption>검증 손실이 바닥을 찍은 뒤 patience(여기서는 10 에폭) 동안 개선이 없으면 학습을 멈추고, 멈춘 시점이 아니라 바닥 시점의 가중치로 되돌린다. 그 사이 훈련 손실은 계속 내려가지만 그것은 훈련 데이터를 외우는 중이라는 신호다.</figcaption>
</figure>

구현 주의:
- **최고 검증 성능 시점의 가중치를 복원**해야 한다(마지막 가중치가 아니라)
- 검증 지표는 잡음이 있으므로 patience 를 충분히(5~20 에폭)
- 학습률 스케줄과 상호작용 — 코사인 감쇠 도중에 멈추면 최적점이 아닐 수 있다

## 5. 가중치 감쇠와 그 외

| 기법 | 내용 |
|---|---|
| 가중치 감쇠 | AdamW 의 $\lambda$. 정규화층·편향은 제외 |
| 기울기 클리핑 | 폭발 방지. RNN·트랜스포머에서 `max_norm=1.0` 흔함 |
| 앙상블 | 시드만 바꾼 딥 앙상블이 실전에서 매우 강함 |
| **EMA(가중치 평균)** | 파라미터의 지수이동평균을 추론에 사용 → 안정·성능 향상 |
| SWA | 학습 후반 가중치들의 평균 — 평탄한 최소점으로 |
| 사전학습 | 사실상 가장 강한 정규화(8장) |

## 6. 무엇부터 시도할 것인가

과적합이 관찰될 때의 우선순위:

```
1. 데이터를 더 모은다 (가능하다면 항상 1위)
2. 데이터 증강을 강화한다
3. 사전학습 모델을 쓴다
4. 가중치 감쇠 / 드롭아웃을 올린다
5. 모델을 줄인다  ← 의외로 마지막
6. 조기종료
```

**모델 축소가 마지막인 이유**: 현대 딥러닝에서는 큰 모델 + 강한 정규화가 작은 모델보다 거의 항상 낫다(이중하강, 과잉파라미터의 암묵적 정규화). 모델을 줄이면 편향이 늘어 되돌리기 어렵다.

## 정리

- 드롭아웃은 **암묵적 앙상블 + 공적응 방지**. 역스케일 구현이 표준이며 BN 과의 충돌에 주의.
- **데이터 증강이 가장 강력한 정규화**다. 단, 도메인의 불변성과 일치해야 한다.
- Mixup/CutMix 는 경계를 부드럽게 하고 보정을 개선한다.
- 라벨 스무딩($\epsilon=0.1$)은 과신을 줄이지만 증류 교사로는 불리할 수 있다.
- 조기종료는 **최고 시점 가중치 복원**이 핵심.
- 과적합 대응 순서에서 **모델 축소는 마지막**이다.
