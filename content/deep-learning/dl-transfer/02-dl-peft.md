---
id: dl-peft
title: "LoRA와 파라미터 효율적 파인튜닝"
level: advanced
minutes: 32
tags: ["LoRA", "QLoRA", "어댑터", "프롬프팅"]
prereq: [dl-pretrain-finetune]
summary: "70억 파라미터 모델을 GPU 한 장에서 조정하기"
---

## 1. 전체 파인튜닝의 비용

70억 파라미터 모델을 AdamW 로 fp32 학습하면:

| 항목 | 메모리 |
|---|---|
| 가중치 | 28 GB |
| 기울기 | 28 GB |
| Adam 모멘트 2개 | 56 GB |
| 활성값 | 수 GB~ |
| **합계** | **110 GB 이상** |

파라미터 하나에 4바이트이므로 가중치만 28GB 이고, 학습하려면 파라미터마다 기울기가 하나씩 더 필요하다. 게다가 Adam 은 파라미터별로 기울기의 이동평균과 제곱의 이동평균을 따로 들고 있어 두 벌이 추가된다. 여기서 **활성값(activation)** 이란 순전파 도중 각 층이 내놓은 중간 출력으로, 역전파에서 다시 써야 하므로 버리지 못하고 쌓아 둔 것이다. 결국 가중치의 네 배가 필요한 데다 과제마다 전체 사본을 저장해야 한다. 과제 10개면 280GB. **명백히 지속 불가능하다.**

<figure>
<svg width="680" viewBox="0 0 680 196" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">7B 모델 학습 메모리 (활성값 제외, GB)</text>
<text x="160" y="58" text-anchor="end" font-size="11.5" fill="#22303C">전체 FT (fp32 + Adam)</text><rect x="170" y="40" width="118" height="26" fill="#3D4A8C"/><text x="229" y="57" text-anchor="middle" font-size="10.5" fill="#FFF">가중치 28</text><rect x="288" y="40" width="118" height="26" fill="#8FA8D8"/><text x="346" y="57" text-anchor="middle" font-size="10.5" fill="#FFF">기울기 28</text><rect x="405" y="40" width="235" height="26" fill="#B7791F"/><text x="523" y="57" text-anchor="middle" font-size="10.5" fill="#FFF">Adam m, v 56</text><text x="648" y="58" font-size="11.5" font-weight="700" fill="#22303C">≈ 112</text><text x="160" y="102" text-anchor="end" font-size="11.5" fill="#22303C">LoRA (기저 bf16)</text><rect x="170" y="84" width="59" height="26" fill="#3D4A8C"/><rect x="229" y="84" width="3" height="26" fill="#D6455D"/><text x="240" y="102" font-size="11.5" font-weight="700" fill="#22303C">≈ 15</text><text x="160" y="146" text-anchor="end" font-size="11.5" fill="#22303C">QLoRA (기저 NF4)</text><rect x="170" y="128" width="16" height="26" fill="#3D4A8C"/><rect x="186" y="128" width="3" height="26" fill="#D6455D"/><text x="197" y="146" font-size="11.5" font-weight="700" fill="#22303C">≈ 4.4</text>
<line x1="271" y1="30" x2="271" y2="176" stroke="#1F8A4C" stroke-dasharray="4 3"/><text x="275" y="186" font-size="10.5" fill="#166B3A">24 GB 소비자용 GPU</text>
</svg>
<figcaption>파라미터 70억 개 기준. 전체 파인튜닝은 가중치 외에 같은 크기의 기울기와 두 배 크기의 Adam 상태가 붙어 가중치의 4배가 필요하다. LoRA 는 기저 가중치를 얼려 그 기울기와 상태를 없애고, QLoRA 는 그 기저 가중치까지 4비트로 저장해 소비자용 GPU 한 장에 들어오게 만든다(실제로는 활성값 메모리가 추가된다).</figcaption>
</figure>

## 2. LoRA — 저계수 업데이트

핵심 가설: **파인튜닝으로 인한 가중치 변화 $\Delta W$ 는 내재적으로 저계수(low intrinsic rank)다.** 여기서 **계수(rank)** 란 행렬이 실제로 몇 개의 독립된 방향으로만 작용하는지를 나타내는 수다. $4096\times4096$ 행렬이라도 계수가 8 이면 그 안에 담긴 정보는 사실상 8차원짜리이고, 훨씬 작은 두 행렬의 곱으로 정확히 표현할 수 있다. 파인튜닝은 모델을 새로 만드는 게 아니라 살짝 비트는 일이므로 그 변화량이 이렇게 얇을 것이라는 가설이다.

$$W' = W_0 + \Delta W = W_0 + BA,\qquad B\in\mathbb{R}^{d\times r},\ A\in\mathbb{R}^{r\times k},\ r\ll\min(d,k)$$

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="30" y="30" width="170" height="170" fill="#E1E7EC" stroke="#9AAAB8"/>
<text x="115" y="108" text-anchor="middle" font-size="14" font-weight="700" fill="#5E6B78">W₀</text><text x="115" y="128" text-anchor="middle" font-size="11" fill="#5E6B78">4096 × 4096 · 동결</text><text x="115" y="146" text-anchor="middle" font-size="10.5" fill="#5E6B78">1,677만 개</text>
<text x="225" y="122" text-anchor="middle" font-size="22" fill="#22303C">+</text>
<rect x="255" y="30" width="20" height="170" fill="#F6C9D1" stroke="#D6455D"/><text x="265" y="218" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">B</text><text x="265" y="232" text-anchor="middle" font-size="10" fill="#D6455D">4096×8</text>
<text x="292" y="122" text-anchor="middle" font-size="16" fill="#22303C">×</text>
<rect x="308" y="105" width="170" height="20" fill="#F6C9D1" stroke="#D6455D"/><text x="393" y="98" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">A <tspan font-size="10" font-weight="400">8×4096</tspan></text>
<text x="393" y="150" text-anchor="middle" font-size="11" fill="#D6455D">학습: 8 × (4096 + 4096) = 65,536 개 (0.4%)</text>
<text x="393" y="168" text-anchor="middle" font-size="10.5" fill="#5E6B78">B = 0 으로 시작 → 원래 모델과 같은 출력</text>
<line x1="500" y1="20" x2="500" y2="216" stroke="#E1E7EC"/>
<g font-size="11" fill="#22303C"><text x="514" y="44" font-weight="700">학습 중</text><text x="514" y="62">y = W₀x + (α/r)·B(Ax)</text><text x="514" y="80" fill="#5E6B78" font-size="10.5">W₀ 의 기울기·Adam 상태 불필요</text>
<text x="514" y="116" font-weight="700">배포 시</text><text x="514" y="134">W′ = W₀ + (α/r)·BA</text><text x="514" y="152" fill="#5E6B78" font-size="10.5">한 행렬로 합침 → 추가 지연 0</text>
<text x="514" y="188" font-weight="700">과제 전환</text><text x="514" y="206" fill="#5E6B78" font-size="10.5">어댑터 파일(수십 MB)만 교체</text></g>
</svg>
<figcaption>LoRA 는 큰 행렬의 변화량 ΔW 를 직접 배우지 않고, 얇은 두 행렬 B(세로로 긴)와 A(가로로 긴)의 곱으로 표현한다. 두 행렬 사이의 폭 r 이 ΔW 의 계수 상한이다. 파인튜닝이 원래 능력을 "조금 비트는" 일이라면 그 변화는 소수의 방향으로 충분하다는 가설에 기대고, 실험적으로 r = 8~64 면 전체 파인튜닝에 근접한다.</figcaption>
</figure>

- $W_0$ 는 **동결**. 기울기·옵티마이저 상태가 필요 없다
- $A,B$ 만 학습 → 파라미터가 $dk$ 에서 $r(d+k)$ 로
- $d=k=4096,\ r=8$ 이면 1,678만 → 6.6만 (**0.4%**)

초기화: $A\sim\mathcal{N}(0,\sigma^2)$, **$B=0$** → 시작 시 $\Delta W=0$ 이라 사전학습 모델과 정확히 동일한 출력에서 출발한다.

스케일링: 실제로는 $\Delta W=\frac{\alpha}{r}BA$ 를 쓴다. $\alpha$ 를 고정하면 $r$ 을 바꿔도 학습률을 다시 튜닝할 필요가 줄어든다.

### 결정적 장점

> **추론 시 $W_0+BA$ 를 미리 계산해 하나의 행렬로 합쳐 버리면 추가 지연시간이 정확히 0 이다.** 원래 가중치와 크기가 같은 행렬이 되므로 구조상 아무것도 늘어나지 않기 때문이다. 어댑터 계열은 층을 새로 끼워 넣으므로 합칠 수 없어 지연이 늘지만 LoRA 는 그렇지 않다. 이것이 LoRA 가 사실상 표준이 된 이유다.

또한 어댑터 파일이 수십 MB 라 **과제별로 수백 개를 보관하고 즉시 교체**할 수 있다.

### 하이퍼파라미터

| 항목 | 관례 |
|---|---|
| $r$ | 8~64. 과제가 어려울수록 크게 |
| $\alpha$ | 보통 $2r$ 또는 16/32 |
| 적용 대상 | 초기에는 Q,V 만. 최근에는 **모든 선형층**(Q,K,V,O,FFN)이 더 좋다고 보고 |
| 학습률 | 전체 파인튜닝보다 크게 (1e-4 ~ 3e-4) |
| 드롭아웃 | 0.05~0.1 |

## 3. QLoRA — 한 장의 GPU로

여기서 **양자화(quantization)** 란 가중치를 16비트나 32비트 실수 대신 더 적은 비트 수로 표현해 메모리를 줄이는 것이다. QLoRA 는 세 가지를 결합한다.

1. **4비트 NF4 양자화**로 기저 모델 저장. 4비트로는 16가지 값밖에 못 쓰는데, 그 16개 눈금을 균등 간격이 아니라 **가중치가 실제로 많이 몰려 있는 정규분포 모양에 맞춰** 배치한 것이 NF4 다
2. **이중 양자화**: 양자화할 때는 블록마다 "원래 범위가 얼마였는지"를 기록한 상수가 함께 필요한데, 그 상수들 자체도 양이 적지 않아 한 번 더 양자화한다
3. **페이지 옵티마이저**: 순간적으로 메모리가 튈 때 옵티마이저 상태를 CPU 메모리로 잠시 밀어냈다가 다시 가져온다(운영체제의 페이징과 같은 발상)

기울기는 4비트 가중치를 통과해 흐르되 실제로 갱신되는 **LoRA 어댑터는 16비트**로 유지한다. 저장은 4비트로 하되 학습의 정밀도가 필요한 부분만 제 정밀도로 남기는 것이다. 결과적으로 65B 모델을 48GB GPU 한 장에서 파인튜닝할 수 있고, 성능은 16비트 전체 파인튜닝에 근접한다.

## 4. 다른 PEFT 계열

| 방법 | 아이디어 | 특징 |
|---|---|---|
| **어댑터** | 층 사이에 작은 병목 MLP 삽입 | 원조. 추론 지연 증가 |
| **프리픽스 튜닝** | 각 층의 K,V 앞에 학습 가능한 벡터 | 문맥 길이 소모 |
| **프롬프트 튜닝** | 입력에 소프트 토큰 추가 | 가장 가벼움, 큰 모델에서만 잘 됨 |
| **(IA)³** | 활성값에 학습된 스케일 벡터 곱 | 극소 파라미터 |
| **BitFit** | 편향만 학습 | 극단적으로 단순 |
| **DoRA** | 크기와 방향을 분리해 LoRA 개선 | 최근 변형 |

**PEFT(Parameter-Efficient Fine-Tuning)** 란 이렇게 전체 가중치 대신 극히 일부만 학습하는 방법들을 통칭한다. **프리픽스 튜닝**과 **프롬프트 튜닝**의 **소프트 토큰**은 사람이 읽을 수 있는 단어가 아니라 경사하강으로 직접 최적화되는 벡터다. 말로 지시문을 짜는 대신 "지시문 자리에 들어갈 벡터"를 학습으로 찾는 셈이며, 그 벡터가 입력 앞자리를 차지하므로 그만큼 문맥 길이를 소모한다.

## 5. 파인튜닝 없이 — 문맥 학습

**문맥 학습(in-context learning)** 이란 가중치를 전혀 바꾸지 않고, 입력 프롬프트 안에 넣어 준 정보만으로 모델이 과제를 익히는 현상이다. **퓨샷(few-shot) 프롬프팅**은 그 대표로, 프롬프트에 입출력 예시 몇 개를 보여 주면 그 패턴을 따라 답한다. 여기서 **창발(emergence)** 이란 작은 모델에는 없다가 규모가 어느 선을 넘으면 갑자기 나타나는 능력을 뜻하는데, 문맥 학습이 그 대표적 예다.

| 방식 | 가중치 변경 | 데이터 요구 | 지연시간 | 품질 |
|---|---|---|---|---|
| 제로샷 | 없음 | 0 | 낮음 | 기본 |
| 퓨샷 | 없음 | 예시 몇 개 | **문맥 소비** | 중간 |
| RAG | 없음 | 문서 코퍼스 | 검색 지연 | 지식 과제에 강함 |
| LoRA | 어댑터만 | 수백~수만 | 없음 | 형식·스타일에 강함 |
| 전체 FT | 전부 | 수만~ | 없음 | 최고(비쌈) |

여기서 **RAG(Retrieval-Augmented Generation, 검색 증강 생성)** 란 질문이 들어오면 먼저 문서 저장소에서 관련 대목을 찾아 프롬프트에 붙여 넣고, 모델이 그것을 읽고 답하게 하는 방식이다. 모델은 그대로 두고 참고 자료만 갈아 끼우므로, 지식이 바뀌면 문서만 갱신하면 된다. **환각(hallucination)**, 즉 모르는 것을 그럴듯하게 지어내는 문제를 줄이는 데도 유리하다. 근거가 눈앞에 있기 때문이다.

**선택 원칙**

> **지식이 부족하면 RAG, 행동·형식이 부족하면 파인튜닝.**
>
> 모델이 사실을 모르는 문제를 파인튜닝으로 풀려 하면 비효율적이고 환각을 오히려 늘릴 수 있다. 반대로 "항상 JSON 으로 답하라", "이 도메인 말투를 써라" 같은 요구는 파인튜닝이 압도적으로 효율적이다.

<figure>
<svg width="680" viewBox="0 0 680 214" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="160" y="20" width="240" height="80" fill="#E4E8F8"/><rect x="400" y="20" width="240" height="80" fill="#F3E9FB"/><rect x="160" y="100" width="240" height="80" fill="#F4F7F9"/><rect x="400" y="100" width="240" height="80" fill="#E7F5EC"/>
<g font-size="12" font-weight="700" text-anchor="middle"><text x="280" y="54" fill="#3D4A8C">RAG</text><text x="520" y="54" fill="#8B3DBE">RAG + 파인튜닝</text><text x="280" y="134" fill="#5E6B78">프롬프트만으로 충분</text><text x="520" y="134" fill="#166B3A">파인튜닝 (LoRA)</text></g>
<g font-size="10.5" text-anchor="middle" fill="#22303C"><text x="280" y="74">사내 문서·최신 정보에 답하기</text><text x="520" y="74">사내 규정을 정해진 양식으로 답하기</text><text x="280" y="154">일반 질의응답·요약</text><text x="520" y="154">항상 JSON · 특정 말투 · 분류 라벨</text></g>
<text x="400" y="200" text-anchor="middle" font-size="11" fill="#5E6B78">형식·행동을 바꿔야 하는가 →</text>
<text x="140" y="100" text-anchor="middle" font-size="11" fill="#5E6B78" transform="rotate(-90 140 100)">모델이 모르는 지식이 필요한가 →</text>
<g font-size="10" fill="#5E6B78"><text x="160" y="196">아니오</text><text x="636" y="196" text-anchor="end">예</text></g>
</svg>
<figcaption>두 질문으로 고르는 기준. 사실을 알려 줘야 하면 검색해서 문맥에 넣고(RAG), 답하는 방식을 바꿔야 하면 가중치를 조정한다(파인튜닝). 지식을 파인튜닝으로 주입하려 하면 비용이 크고, 갱신이 어렵고, 학습하지 않은 세부까지 지어내는 환각이 늘기 쉽다.</figcaption>
</figure>

## 6. 정렬 파인튜닝

**정렬(alignment)** 이란 모델이 "다음 단어를 잘 맞히는 것"을 넘어 사람이 실제로 원하는 방식으로 답하게 만드는 과정이다. 인터넷 텍스트로 학습한 모델은 질문을 받으면 답하는 대신 비슷한 질문을 더 나열하는 것이 통계적으로 자연스럽기 때문에, 별도의 단계가 필요하다.

1. **SFT(지도 파인튜닝)**: 고품질 지시-응답 쌍으로 학습해 "질문에는 답한다"는 형식을 익히게 한다
2. **선호 최적화** — 정답이 하나로 정해지지 않는 영역(어느 답이 더 친절한가, 더 안전한가)은 정답을 쓰는 대신 두 응답 중 어느 쪽이 나은지 사람이 고르게 하고 그 비교를 학습한다
   - **RLHF(사람 피드백 기반 강화학습)**: 사람의 선택을 흉내 내는 **보상모델**을 먼저 학습한 뒤, 그 보상을 높이는 방향으로 PPO 로 정책을 최적화한다 (강화학습 7장)
   - **DPO(Direct Preference Optimization)**: 보상모델을 따로 만들지 않고 선호 쌍에서 곧바로 정책을 최적화한다. 강화학습 절차가 통째로 사라져 단순하고 안정적이라 널리 쓰인다

$$\mathcal{L}_{\text{DPO}}=-\log\sigma\!\left(\beta\log\frac{\pi_\theta(y_w|x)}{\pi_{ref}(y_w|x)}-\beta\log\frac{\pi_\theta(y_l|x)}{\pi_{ref}(y_l|x)}\right)$$

$y_w$ 는 선호된 응답, $y_l$ 은 거부된 응답이다. 여기서 **참조 모델 $\pi_{ref}$** 란 SFT 를 마친 시점의 모델을 그대로 복사해 얼려 둔 것으로, "원래는 이 응답에 이 정도 확률을 줬다"는 기준선 역할을 한다. 절대 확률이 아니라 그 기준선 대비 얼마나 올랐는지를 비교하기 때문에, 선호 응답 쪽으로만 밀되 원래 모델에서 지나치게 멀어지지는 않게 된다.

**데이터 품질이 양보다 중요**하다는 것이 SFT 단계의 반복된 관찰이다(LIMA 등). 수천 개의 잘 만든 예시가 수십만 개의 잡음 섞인 데이터보다 낫다.

## 정리

- 전체 파인튜닝은 가중치의 **4배 메모리**(기울기+Adam 상태)를 요구해 대형 모델에 비현실적이다.
- 7B 기준 전체 FT ≈ 112GB, LoRA ≈ 15GB, QLoRA ≈ 4GB (활성값 제외).
- **LoRA**: $\Delta W=BA$ 저계수 분해. 파라미터 0.1~1%, **$B=0$ 초기화**, 추론 시 병합하면 **지연 0**.
- **QLoRA**: 4비트 NF4 기저 + 16비트 어댑터 → 단일 GPU 로 대형 모델 파인튜닝.
- 프롬프트 튜닝·어댑터·(IA)³ 등 다양한 PEFT 가 있으나 LoRA 가 사실상 표준.
- **지식 부족 → RAG, 행동·형식 → 파인튜닝**이 선택 원칙.
- 정렬은 SFT → 선호 최적화(RLHF/**DPO**), 그리고 **데이터 품질이 양보다 중요**하다.
