---
id: dl-pretrain-finetune
title: "사전학습과 전이학습"
level: core
minutes: 32
tags: ["전이학습", "자기지도", "파인튜닝", "표현학습"]
prereq: [dl-cnn-architectures, dl-transformer]
summary: "왜 아무도 처음부터 학습하지 않는가"
---

## 1. 왜 전이가 되는가

**전이학습(transfer learning)** 이란 큰 데이터로 미리 학습해 둔 모델(**사전학습 모델**)을 가져와 내 과제에 맞게 고쳐 쓰는 것이다. 이것이 통하는 이유는 **초기 층은 일반적, 후기 층은 과제 특화적**이기 때문이다.

```
CNN:  엣지 → 질감 → 부품 → 물체        (앞쪽은 어느 이미지 과제에나 유용)
LLM:  토큰 통계 → 구문 → 의미 → 과제    (앞쪽은 어느 언어 과제에나 유용)
```

첫 층 필터는 데이터셋과 무관하게 거의 항상 **가버(Gabor) 필터**와 색 대비 검출기로 수렴한다. 여기서 가버 필터란 특정 방향과 굵기의 줄무늬에 강하게 반응하는 형태의 필터로, 사람 시각피질의 초기 세포가 하는 일과 같다. **일반적인 저수준 특징을 다시 배울 이유가 없다.**

## 2. 자기지도 학습 — 라벨 없이 배우기

**자기지도 학습(self-supervised learning)** 이란 사람이 붙인 라벨 없이, 데이터 자체를 가리거나 변형해 만들어 낸 문제를 풀게 하는 학습이다. 라벨은 비싸지만 원데이터는 인터넷에 얼마든지 있으므로, 감독 신호를 데이터 자신에서 만들어 내는 것이다.

| 방식 | 과제 | 예 |
|---|---|---|
| **자기회귀** | 다음 토큰 예측 | GPT 계열 |
| **마스킹 복원** | 가린 부분 복원 | BERT, MAE |
| **대조학습** | 같은 이미지의 두 증강본을 가깝게 | SimCLR, MoCo, CLIP |
| 자기증류 | 교사-학생 일관성 | DINO, BYOL |

**대조학습(InfoNCE)**

$$\mathcal{L}=-\log\frac{\exp(\text{sim}(z_i,z_j)/\tau)}{\sum_{k}\exp(\text{sim}(z_i,z_k)/\tau)}$$

**대조학습**의 발상은 "같은 것끼리는 붙이고 다른 것끼리는 떼어 놓는다"이다. 한 이미지를 두 가지 방식으로 증강한 두 장은 **양성 쌍**(같은 것), 배치 안의 다른 이미지들은 **음성 쌍**(다른 것)으로 두고, 양성끼리의 유사도만 높아지게 학습한다. 라벨 없이도 "무엇이 같은 대상인가"를 가르칠 수 있는 것이다. 여기서 **온도 $\tau$** 란 유사도 점수를 나누는 값으로, 작을수록 softmax 가 뾰족해져 헷갈리는 음성 하나에 집중하고 크면 두루뭉술하게 본다. 음성이 많을수록 문제가 어려워지므로 배치 크기가 성능에 크게 영향을 준다.

**CLIP**: 이미지-텍스트 쌍 4억 개로 이미지 인코더와 텍스트 인코더를 함께 대조학습한다. 짝이 맞는 사진과 설명문은 같은 자리로, 엉뚱한 조합은 멀리 보내면 결국 두 종류의 데이터가 하나의 좌표계를 공유하게 되는데, 이것이 **공통 임베딩 공간**이다. 그러면 학습 때 본 적 없는 클래스라도 "a photo of a {클래스명}"이라는 문장을 벡터로 만들어 이미지 벡터와 가장 가까운 것을 고르면 분류가 된다. 이렇게 해당 과제 데이터를 한 장도 보지 않고 푸는 것을 **제로샷(zero-shot)** 이라 한다. 텍스트-이미지 생성모델의 조건 인코더로도 쓰인다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="345" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">배치 N = 5 의 이미지 × 텍스트 코사인 유사도</text>
<text x="190" y="67" text-anchor="end" font-size="11.5" fill="#22303C">🐱 사진</text><text x="190" y="97" text-anchor="end" font-size="11.5" fill="#22303C">🐶 사진</text><text x="190" y="127" text-anchor="end" font-size="11.5" fill="#22303C">🚗 사진</text><text x="190" y="157" text-anchor="end" font-size="11.5" fill="#22303C">🍎 사진</text><text x="190" y="187" text-anchor="end" font-size="11.5" fill="#22303C">🌲 사진</text>
<text x="227" y="42" text-anchor="middle" font-size="11" fill="#22303C">"고양이"</text><text x="285" y="42" text-anchor="middle" font-size="11" fill="#22303C">"개"</text><text x="343" y="42" text-anchor="middle" font-size="11" fill="#22303C">"자동차"</text><text x="401" y="42" text-anchor="middle" font-size="11" fill="#22303C">"사과"</text><text x="459" y="42" text-anchor="middle" font-size="11" fill="#22303C">"나무"</text>
<rect x="200" y="50" width="54" height="26" rx="3" fill="rgba(31,138,76,0.85)"/><text x="227" y="67" text-anchor="middle" font-size="10.5" fill="#FFF">0.85</text><rect x="258" y="50" width="54" height="26" rx="3" fill="rgba(214,69,93,0.28)"/><text x="285" y="67" text-anchor="middle" font-size="10.5" fill="#22303C">0.28</text><rect x="316" y="50" width="54" height="26" rx="3" fill="rgba(214,69,93,0.16)"/><text x="343" y="67" text-anchor="middle" font-size="10.5" fill="#22303C">0.16</text><rect x="374" y="50" width="54" height="26" rx="3" fill="rgba(214,69,93,0.33999999999999997)"/><text x="401" y="67" text-anchor="middle" font-size="10.5" fill="#22303C">0.34</text><rect x="432" y="50" width="54" height="26" rx="3" fill="rgba(214,69,93,0.22)"/><text x="459" y="67" text-anchor="middle" font-size="10.5" fill="#22303C">0.22</text><rect x="200" y="80" width="54" height="26" rx="3" fill="rgba(214,69,93,0.22)"/><text x="227" y="97" text-anchor="middle" font-size="10.5" fill="#22303C">0.22</text><rect x="258" y="80" width="54" height="26" rx="3" fill="rgba(31,138,76,0.88)"/><text x="285" y="97" text-anchor="middle" font-size="10.5" fill="#FFF">0.88</text><rect x="316" y="80" width="54" height="26" rx="3" fill="rgba(214,69,93,0.28)"/><text x="343" y="97" text-anchor="middle" font-size="10.5" fill="#22303C">0.28</text><rect x="374" y="80" width="54" height="26" rx="3" fill="rgba(214,69,93,0.16)"/><text x="401" y="97" text-anchor="middle" font-size="10.5" fill="#22303C">0.16</text><rect x="432" y="80" width="54" height="26" rx="3" fill="rgba(214,69,93,0.33999999999999997)"/><text x="459" y="97" text-anchor="middle" font-size="10.5" fill="#22303C">0.34</text><rect x="200" y="110" width="54" height="26" rx="3" fill="rgba(214,69,93,0.33999999999999997)"/><text x="227" y="127" text-anchor="middle" font-size="10.5" fill="#22303C">0.34</text><rect x="258" y="110" width="54" height="26" rx="3" fill="rgba(214,69,93,0.22)"/><text x="285" y="127" text-anchor="middle" font-size="10.5" fill="#22303C">0.22</text><rect x="316" y="110" width="54" height="26" rx="3" fill="rgba(31,138,76,0.9099999999999999)"/><text x="343" y="127" text-anchor="middle" font-size="10.5" fill="#FFF">0.91</text><rect x="374" y="110" width="54" height="26" rx="3" fill="rgba(214,69,93,0.28)"/><text x="401" y="127" text-anchor="middle" font-size="10.5" fill="#22303C">0.28</text><rect x="432" y="110" width="54" height="26" rx="3" fill="rgba(214,69,93,0.16)"/><text x="459" y="127" text-anchor="middle" font-size="10.5" fill="#22303C">0.16</text><rect x="200" y="140" width="54" height="26" rx="3" fill="rgba(214,69,93,0.16)"/><text x="227" y="157" text-anchor="middle" font-size="10.5" fill="#22303C">0.16</text><rect x="258" y="140" width="54" height="26" rx="3" fill="rgba(214,69,93,0.33999999999999997)"/><text x="285" y="157" text-anchor="middle" font-size="10.5" fill="#22303C">0.34</text><rect x="316" y="140" width="54" height="26" rx="3" fill="rgba(214,69,93,0.22)"/><text x="343" y="157" text-anchor="middle" font-size="10.5" fill="#22303C">0.22</text><rect x="374" y="140" width="54" height="26" rx="3" fill="rgba(31,138,76,0.94)"/><text x="401" y="157" text-anchor="middle" font-size="10.5" fill="#FFF">0.94</text><rect x="432" y="140" width="54" height="26" rx="3" fill="rgba(214,69,93,0.28)"/><text x="459" y="157" text-anchor="middle" font-size="10.5" fill="#22303C">0.28</text><rect x="200" y="170" width="54" height="26" rx="3" fill="rgba(214,69,93,0.28)"/><text x="227" y="187" text-anchor="middle" font-size="10.5" fill="#22303C">0.28</text><rect x="258" y="170" width="54" height="26" rx="3" fill="rgba(214,69,93,0.16)"/><text x="285" y="187" text-anchor="middle" font-size="10.5" fill="#22303C">0.16</text><rect x="316" y="170" width="54" height="26" rx="3" fill="rgba(214,69,93,0.33999999999999997)"/><text x="343" y="187" text-anchor="middle" font-size="10.5" fill="#22303C">0.34</text><rect x="374" y="170" width="54" height="26" rx="3" fill="rgba(214,69,93,0.22)"/><text x="401" y="187" text-anchor="middle" font-size="10.5" fill="#22303C">0.22</text><rect x="432" y="170" width="54" height="26" rx="3" fill="rgba(31,138,76,0.97)"/><text x="459" y="187" text-anchor="middle" font-size="10.5" fill="#FFF">0.97</text>
<g font-size="11"><text x="500" y="70" fill="#166B3A" font-weight="700">대각선 = 짝 (양성)</text><text x="500" y="88" fill="#166B3A">→ 올리도록 학습</text><text x="500" y="118" fill="#D6455D" font-weight="700">나머지 = 비짝 (음성)</text><text x="500" y="136" fill="#D6455D">→ 내리도록 학습</text></g>
<text x="345" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">각 행에 softmax 를 걸어 "정답 열을 고르는 N 지선다"로 학습 (열 방향도 똑같이) — 배치가 클수록 오답 보기가 많아져 어렵고 유익하다</text>
</svg>
<figcaption>CLIP 의 학습은 배치 안에서 "이 사진의 설명은 N 개 문장 중 어느 것인가"를 맞히는 분류 문제다. 정답 레이블을 따로 만들 필요 없이 사진과 함께 수집된 설명문이 곧 정답이다. 학습이 끝나면 새 클래스도 그 이름을 문장으로 만들어 이미지와의 유사도로 분류할 수 있다(제로샷).</figcaption>
</figure>

> 자기지도의 진짜 의미: **감독 신호를 라벨이 아니라 데이터 구조 자체에서 얻는다.** 인터넷 규모 학습이 가능해진 이유다.

## 3. 파인튜닝 전략

| 전략 | 방법 | 언제 |
|---|---|---|
| **선형 프로빙** | 백본 동결 + 마지막 층만 학습 | 데이터 극소량, 도메인 유사 |
| **전체 파인튜닝** | 모두 학습, 작은 학습률 | 데이터 충분 |
| **점진적 해동** | 위층부터 순차 해동 | 중간 규모, 안정적 |
| **층별 학습률 감쇠(LLRD)** | 아래층일수록 작은 학습률 | 트랜스포머 파인튜닝 표준 |
| **어댑터/LoRA** | 소수 파라미터만 추가 학습 | 대형 모델 (다음 절) |

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="70" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">선형 프로빙</text><rect x="20" y="188" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="70" y="202" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="20" y="164" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="70" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="20" y="140" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="70" y="154" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="20" y="116" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="70" y="130" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="20" y="92" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="70" y="106" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="20" y="68" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="70" y="82" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="20" y="44" width="100" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="70" y="58" text-anchor="middle" font-size="9.5" fill="#8A4B12">헤드</text><text x="202" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">점진적 해동 (중간)</text><rect x="152" y="188" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="202" y="202" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="152" y="164" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="202" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="152" y="140" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="202" y="154" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="152" y="116" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="202" y="130" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="152" y="92" width="100" height="20" rx="3" fill="#1F8A4C" stroke="none"/><rect x="152" y="68" width="100" height="20" rx="3" fill="#1F8A4C" stroke="none"/><rect x="152" y="44" width="100" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="202" y="58" text-anchor="middle" font-size="9.5" fill="#8A4B12">헤드</text><text x="334" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">전체 파인튜닝</text><rect x="284" y="188" width="100" height="20" rx="3" fill="#1F8A4C" stroke="none"/><rect x="284" y="164" width="100" height="20" rx="3" fill="#1F8A4C" stroke="none"/><rect x="284" y="140" width="100" height="20" rx="3" fill="#1F8A4C" stroke="none"/><rect x="284" y="116" width="100" height="20" rx="3" fill="#1F8A4C" stroke="none"/><rect x="284" y="92" width="100" height="20" rx="3" fill="#1F8A4C" stroke="none"/><rect x="284" y="68" width="100" height="20" rx="3" fill="#1F8A4C" stroke="none"/><rect x="284" y="44" width="100" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="334" y="58" text-anchor="middle" font-size="9.5" fill="#8A4B12">헤드</text><text x="466" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">층별 LR 감쇠</text><rect x="416" y="188" width="100" height="20" rx="3" fill="rgba(31,138,76,0.31000000000000005)" stroke="none"/><rect x="416" y="164" width="100" height="20" rx="3" fill="rgba(31,138,76,0.41400000000000003)" stroke="none"/><rect x="416" y="140" width="100" height="20" rx="3" fill="rgba(31,138,76,0.518)" stroke="none"/><rect x="416" y="116" width="100" height="20" rx="3" fill="rgba(31,138,76,0.6220000000000001)" stroke="none"/><rect x="416" y="92" width="100" height="20" rx="3" fill="rgba(31,138,76,0.726)" stroke="none"/><rect x="416" y="68" width="100" height="20" rx="3" fill="rgba(31,138,76,0.8300000000000002)" stroke="none"/><rect x="416" y="44" width="100" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="466" y="58" text-anchor="middle" font-size="9.5" fill="#8A4B12">헤드</text><text x="598" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">LoRA</text><rect x="548" y="188" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="598" y="202" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="626" y="191" width="18" height="14" rx="2" fill="#D6455D"/><rect x="548" y="164" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="598" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="626" y="167" width="18" height="14" rx="2" fill="#D6455D"/><rect x="548" y="140" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="598" y="154" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="626" y="143" width="18" height="14" rx="2" fill="#D6455D"/><rect x="548" y="116" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="598" y="130" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="626" y="119" width="18" height="14" rx="2" fill="#D6455D"/><rect x="548" y="92" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="598" y="106" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="626" y="95" width="18" height="14" rx="2" fill="#D6455D"/><rect x="548" y="68" width="100" height="20" rx="3" fill="#E1E7EC" stroke="none"/><text x="598" y="82" text-anchor="middle" font-size="9.5" fill="#5E6B78">동결</text><rect x="626" y="71" width="18" height="14" rx="2" fill="#D6455D"/><rect x="548" y="44" width="100" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="598" y="58" text-anchor="middle" font-size="9.5" fill="#8A4B12">헤드</text>
<g font-size="10.5"><rect x="20" y="218" width="12" height="12" fill="#1F8A4C"/><text x="36" y="228" fill="#22303C">학습 (진할수록 큰 학습률)</text><rect x="200" y="218" width="12" height="12" fill="#E1E7EC"/><text x="216" y="228" fill="#22303C">동결</text><rect x="270" y="218" width="12" height="12" fill="#D6455D"/><text x="286" y="228" fill="#22303C">LoRA 어댑터 (층마다 작은 행렬 쌍)</text><text x="660" y="228" text-anchor="end" fill="#5E6B78">아래 = 입력 쪽 층</text></g>
</svg>
<figcaption>같은 사전학습 모델(아래 6층 + 위 헤드)을 쓰는 다섯 가지 방법. 왼쪽으로 갈수록 바꾸는 양이 적어 데이터가 적어도 안전하고, 오른쪽 셋은 모든 층을 조정한다. LoRA 는 원래 가중치를 전부 얼려 두고 층마다 붙인 작은 행렬만 학습해, 전체 파인튜닝에 가까운 적응력을 아주 적은 파라미터로 얻는다.</figcaption>
</figure>

여기서 **백본(backbone)** 이란 특징을 뽑는 몸통 부분, 즉 마지막 분류층을 뗀 나머지 전체를 말한다. **동결(freeze)** 은 그 부분의 가중치를 갱신하지 않도록 잠가 두는 것이고, **선형 프로빙(linear probing)** 은 동결한 백본이 뽑아 준 특징 위에 선형 분류기 하나만 새로 얹어 학습하는 방식이다. **점진적 해동**은 반대로 잠가 둔 층을 위에서부터 하나씩 풀어 주는 것으로, 과제와 가까운 상위층부터 적응시키고 일반적인 하위층은 나중에 건드린다. **층별 학습률 감쇠(LLRD)** 는 이를 연속적으로 한 것이라 볼 수 있다. 위층에는 큰 학습률, 아래층으로 갈수록 작은 학습률을 주어 일반적인 표현일수록 덜 흔들리게 한다.

**결정 기준**

| 데이터 양 | 도메인 유사 | 도메인 상이 |
|---|---|---|
| 적음 | 선형 프로빙 | 앞쪽 층 동결 + 뒤쪽 파인튜닝 |
| 많음 | 전체 파인튜닝 | 전체 파인튜닝(또는 처음부터) |

## 4. 파인튜닝 실무 규칙

- **학습률을 사전학습 때보다 10~100배 작게.** 크면 사전학습된 표현이 첫 스텝에 파괴된다.
- **웜업 필수** — 여기서 웜업이란 학습률을 처음부터 목표값으로 두지 않고 0 에서 서서히 올리는 것이다. 새로 붙인 **헤드**(과제용 출력층)는 무작위 초기값이라 처음엔 엉터리 예측을 하고 그만큼 기울기가 큰데, 그 충격이 잘 학습된 백본까지 흘러 들어가 망가뜨리는 것을 막아 준다.
- **에폭 수 적게**(2~5). 대형 모델은 금세 과적합한다.
- **BatchNorm 통계 주의** — BatchNorm 은 가중치 외에 데이터의 평균·분산을 따로 기억해 두는데, 이 값은 학습률과 무관하게 갱신되므로 "동결했다"고 생각한 층이 실제로는 계속 변할 수 있다. 갱신 여부를 명시적으로 결정해야 한다
- **전처리를 사전학습과 동일하게** — 정규화 평균/표준편차, 이미지 크기, 토크나이저. 이 불일치는 조용히 성능을 깎는 흔한 실수다.

**치명적 망각(catastrophic forgetting)**: 새 과제를 배우며 이전 능력을 잃는 현상이다. 사람처럼 지식이 쌓이는 것이 아니라, 같은 가중치를 새 목표에 맞게 덮어써 버리기 때문에 일어난다.
- 낮은 학습률, 조기종료
- **재생(rehearsal/replay)**: 원래 데이터 일부를 새 데이터에 섞어 함께 학습해 옛 과제를 계속 상기시킨다
- **EWC(Elastic Weight Consolidation)**: 옛 과제에 중요했던 파라미터가 얼마나 중요한지를 측정해 두고, 그 파라미터가 크게 변하면 벌점을 준다. 중요한 것은 단단히, 덜 중요한 것은 느슨하게 묶어 두는 셈이다
- **파라미터 격리**: 원본 가중치는 아예 건드리지 않고 새로 추가한 소수 파라미터에만 새 과제를 담는다(어댑터/LoRA)

## 5. 도메인 적응과 사전학습 선택

**도메인 적응 사전학습(DAPT/TAPT)**: 목표 도메인 원데이터로 자기지도 사전학습을 **한 번 더** 한 뒤 파인튜닝하면 대개 이득이 크다. 의료·법률·금융처럼 일반 코퍼스와 어휘가 다른 분야에서 특히 효과적이다.

**사전학습 모델 선택 기준**
1. 도메인 근접성 (일반 이미지 vs 의료 영상 vs 위성)
2. 사전학습 데이터의 크기·품질
3. 라이선스와 데이터 출처
4. 추론 예산에 맞는 크기
5. **평가 오염(contamination) 여부** — 여기서 오염이란 평가에 쓸 벤치마크의 문제와 정답이 사전학습 데이터에 이미 섞여 들어간 상태를 말한다. 인터넷을 통째로 긁어 학습하면 공개된 시험지도 함께 딸려 온다

> 5번은 갈수록 중요하다. 공개 벤치마크 점수가 실제 능력이 아니라 **암기**를 재고 있을 가능성을 항상 의심해야 한다.

## 6. 전이가 실패하는 경우

- 도메인 격차가 클 때(자연 이미지 → 전자현미경, 레이더)
- 입력 통계가 근본적으로 다를 때(채널 수, 비트 심도)
- 목표 과제가 사전학습이 버린 정보를 필요로 할 때(예: 색 불변으로 학습했는데 색이 답인 과제)
- 목표 데이터가 충분히 많을 때 — 이때는 처음부터 학습이 더 나을 수 있다

**항상 베이스라인으로 "처음부터 학습"을 함께 비교**해야 판단이 선다.

## 정리

- 초기 층의 특징은 **일반적**이라 재사용 가치가 크다.
- 자기지도 학습(자기회귀·마스킹·대조)이 라벨 없는 대규모 사전학습을 가능하게 했다.
- CLIP 은 이미지-텍스트 **공통 임베딩**으로 제로샷 능력을 만든다.
- 파인튜닝은 **작은 학습률 + 웜업 + 적은 에폭**, 트랜스포머는 **층별 학습률 감쇠**.
- 전처리를 사전학습과 동일하게 맞추는 것이 조용한 성능 손실을 막는다.
- **치명적 망각**은 낮은 학습률·재생·EWC·어댑터로 대응한다.
- 벤치마크 **오염 가능성**을 항상 의심하고, 처음부터 학습을 베이스라인으로 둔다.
