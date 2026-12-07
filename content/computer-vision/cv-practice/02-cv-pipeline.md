---
id: cv-pipeline
title: "실전 비전 파이프라인 — 데이터·학습·배포"
level: core
minutes: 31
tags: ["데이터중심", "증강", "라벨링", "추론최적화", "모니터링"]
prereq: [cv-robustness]
summary: "성능 개선의 대부분은 모델이 아니라 데이터와 파이프라인에서 나온다"
---

## 1. 어디에 시간을 쓸 것인가

실무 프로젝트의 경험칙은 일관된다. 아키텍처 교체가 주는 개선은 보통 1~2%p 인 반면, 데이터 문제(라벨 오류, 클래스 정의 모호, 분포 불일치) 하나를 고치면 5~20%p 가 움직인다.

작업 순서로 옮기면 다음과 같다.

1. 평가셋을 먼저 신뢰할 수 있게 만든다(라벨 검수, 그룹 단위 분할)
2. 강한 기준선을 빠르게 세운다(사전학습 모델 + 표준 레시피)
3. **오류를 직접 본다** — 100장을 눈으로 확인하고 유형별로 분류
4. 가장 큰 오류 유형에 맞는 처방(데이터 추가, 라벨 수정, 증강, 손실 변경)
5. 마지막에 모델·하이퍼파라미터

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="190" y="44" text-anchor="end" font-size="11" fill="#22303C">라벨 오류 (정답이 틀림)</text><rect x="200" y="30" width="217" height="22" fill="#D6455D" opacity="0.8"/><text x="423" y="46" font-size="10.5" font-weight="700" fill="#D6455D">31</text><text x="453" y="46" font-size="10" fill="#5E6B78">→ 라벨 수정 · 가이드라인 보완</text><text x="190" y="76" text-anchor="end" font-size="11" fill="#22303C">작은 물체 (&lt; 16px)</text><rect x="200" y="62" width="168" height="22" fill="#B7791F" opacity="0.8"/><text x="374" y="78" font-size="10.5" font-weight="700" fill="#B7791F">24</text><text x="404" y="78" font-size="10" fill="#5E6B78">→ 입력 해상도 ↑ · 타일 추론</text><text x="190" y="108" text-anchor="end" font-size="11" fill="#22303C">가려짐</text><rect x="200" y="94" width="126" height="22" fill="#3D4A8C" opacity="0.8"/><text x="332" y="110" font-size="10.5" font-weight="700" fill="#3D4A8C">18</text><text x="362" y="110" font-size="10" fill="#5E6B78">→ Copy-Paste · 가려진 예시 추가</text><text x="190" y="140" text-anchor="end" font-size="11" fill="#22303C">야간·역광</text><rect x="200" y="126" width="84" height="22" fill="#8B3DBE" opacity="0.8"/><text x="290" y="142" font-size="10.5" font-weight="700" fill="#8B3DBE">12</text><text x="320" y="142" font-size="10" fill="#5E6B78">→ 색·감마 증강 · 야간 데이터 수집</text><text x="190" y="172" text-anchor="end" font-size="11" fill="#22303C">기타</text><rect x="200" y="158" width="105" height="22" fill="#9AAAB8" opacity="0.8"/><text x="311" y="174" font-size="10.5" font-weight="700" fill="#9AAAB8">15</text><text x="341" y="174" font-size="10" fill="#5E6B78">→ —</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">검증셋 오류 100장을 직접 보고 유형별로 센 결과 (예시) — 처방은 가장 큰 막대부터</text>
</svg>
<figcaption>오류 분석의 산출물. 오류를 직접 보고 원인별로 세면, 어디에 시간을 써야 하는지가 숫자로 드러난다. 이 예시에서는 오류의 약 3분의 1 이 모델이 아니라 라벨 문제여서, 아키텍처를 바꾸기 전에 라벨을 고치는 것이 가장 큰 개선을 준다. 반대로 "기타" 15% 를 줄이려고 모델을 갈아엎는 것은 가장 비싸고 효과가 작은 선택이다.</figcaption>
</figure>

3번을 건너뛰고 4~5번으로 가는 것이 가장 흔한 낭비다.

## 2. 라벨링

- **가이드라인이 성능 상한을 정한다.** 애매한 경계 사례(부분 가려짐은 라벨링하는가, 반사된 상은 물체인가)를 명문화하지 않으면 어노테이터 간 불일치가 라벨 노이즈가 된다.
- **일치도 측정**: 일부를 중복 라벨링해 어노테이터 간 일치도(Cohen's κ, 마스크 IoU)를 재라. 이 값이 모델 성능의 현실적 천장이다.
- **능동 학습**: 불확실한 샘플, 다양성이 높은 샘플을 우선 라벨링. 다만 불확실성만 쓰면 이상치와 라벨 불가 샘플에 예산이 몰린다. 다양성 항과 함께 써야 한다.
- **모델 보조 라벨링**: 사전 라벨을 모델이 만들고 사람이 수정하면 처리량이 몇 배 오른다. SAM 같은 프롬프트 분할이 이 용도로 특히 유용하다. 주의: 모델 편향이 라벨에 각인되어 **확증 순환**이 생길 수 있으므로 무작위 표본 감사가 필요하다.

## 3. 증강

증강은 **불변성에 대한 주장**이다. 데이터에 실제로 존재하는 변동만 넣어야 한다.

| 증강 | 언제 유효한가 | 주의 |
|---|---|---|
| 좌우 반전 | 대부분의 자연 영상 | 글자, 좌/우 구분 클래스에서 금물 |
| 상하 반전 | 위성·현미경 영상 | 일반 사진에서는 해로움 |
| 색 지터·감마 | 조명 변동이 있는 환경 | 색이 클래스 단서면 약하게 |
| RandAugment | 범용 강한 정규화 | 소규모 데이터에서 과할 수 있음 |
| **Mixup/CutMix** | 분류, 캘리브레이션 개선 | 검출·분할에서는 라벨 처리 주의 |
| **Copy-Paste** | 인스턴스 분할, 희소 클래스 | 맥락 부자연스러움 |
| 모자이크 | 검출(YOLO 계열) | 작은 물체 통계 왜곡 |

기하 증강을 쓸 때는 라벨도 함께 변환해야 하며, 회전 시 박스가 팽창하는 문제 등 과제별 함정이 있다. **증강 파이프라인의 시각적 검증**(변환된 이미지와 라벨을 겹쳐 그려 보기)은 매번 해야 하는 기본 점검이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="115" y="88" width="110" height="44" fill="none" stroke="#9AAAB8" stroke-dasharray="4 3"/>
<polygon points="133,63 229,118 207,157 111,102" fill="#1F8A4C" opacity="0.35" stroke="#1F8A4C" stroke-width="2"/>
<rect x="111" y="63" width="117" height="93" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<text x="170" y="175" text-anchor="middle" font-size="10.5" fill="#D6455D">회전 후 축 정렬 박스 117×93</text>
<g font-size="10.5" fill="#22303C"><text x="330" y="50" font-weight="700">물체 (초록) 110×44 을 30° 회전</text><text x="330" y="74">새 정답 박스(빨강)는 꼭짓점을 감싸야 하므로</text><text x="330" y="94">넓이 4840 → 10918 (×2.26)</text>
<text x="330" y="126" fill="#D6455D">박스 안 절반 이상이 배경 → 박스 회귀 목표가 부정확</text><text x="330" y="150" fill="#166B3A">대책: 작은 각도만, 또는 마스크가 있으면</text><text x="330" y="168" fill="#166B3A">마스크를 회전한 뒤 박스를 다시 계산</text></g>
</svg>
<figcaption>기하 증강에서 라벨이 망가지는 전형적인 예. 박스 라벨만 있는 데이터를 회전하면 새 박스는 회전된 원래 박스의 네 꼭짓점을 감싸야 해서, 실제 물체보다 훨씬 큰 박스가 정답이 된다(여기서는 넓이 2.2배 이상). 이런 문제는 지표로는 늦게 드러나므로, 증강된 이미지에 라벨을 겹쳐 그려 눈으로 확인하는 것이 가장 빠른 점검이다.</figcaption>
</figure>

## 4. 학습 레시피

성능의 상당 부분이 여기서 결정되지만 논문에서는 부록으로 밀려나 있다.

- **사전학습 선택**: 도메인이 다르면(위성, 의료, 산업) ImageNet 사전학습의 이득이 줄어든다. 도메인 내 자기지도 사전학습이 대안이다.
- **학습률**: 워밍업 + 코사인 감쇠가 표준. 배치 크기를 $k$ 배 하면 학습률도 대략 $k$ 배(선형 스케일링 규칙).
- **판별적 학습률**: 백본은 낮게, 헤드는 높게. 소규모 데이터 파인튜닝에서 특히 효과적이다.
- **EMA(가중치 이동평균)**: 거의 공짜로 안정성과 성능을 얻는다. 검출·분할에서 표준.
- **혼합 정밀도**: bf16 이 fp16 보다 안정적(지수 범위가 넓어 손실 스케일링이 덜 필요).
- **재현성**: 시드, 데이터 순서, cudnn 결정성. 완전한 결정성은 비용이 크므로 **여러 시드의 분산을 보고**하는 편이 정직하다.

## 5. 추론 최적화

배포에서는 정확도가 아니라 **지연시간·처리량·메모리**가 제약이다.

| 기법 | 효과 | 주의 |
|---|---|---|
| ONNX/TensorRT 변환 | 그래프 최적화, 커널 융합 | 연산자 미지원 시 폴백 발생 |
| FP16/INT8 양자화 | 2~4배 속도, 메모리 감소 | INT8 은 **캘리브레이션 데이터** 필요, 검출 정확도 확인 필수 |
| 가지치기·증류 | 모델 축소 | 재학습 비용 |
| 동적 배칭 | 처리량 향상 | 지연시간 분산 증가 |
| 해상도 조정 | 가장 직접적인 지연시간 노브 | 작은 물체 성능 급락 |

실측 원칙: **FLOPs 가 아니라 실제 장치에서의 지연시간을 재라.** 메모리 대역폭, 커널 실행 오버헤드, 전처리(리사이즈·정규화)와 후처리(NMS)가 종종 모델보다 큰 비중을 차지한다. 전체 파이프라인을 프로파일링하지 않으면 엉뚱한 곳을 최적화한다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="46" text-anchor="end" font-size="11" fill="#22303C">FP32 (PyTorch)</text><rect x="170" y="30" width="72" height="24" fill="#9AAAB8" opacity="0.85"/><text x="206" y="46" text-anchor="middle" font-size="10" fill="#FFF">6</text><rect x="242" y="30" width="216" height="24" fill="#3D4A8C" opacity="0.85"/><text x="350" y="46" text-anchor="middle" font-size="10" fill="#FFF">18</text><rect x="458" y="30" width="48" height="24" fill="#B7791F" opacity="0.85"/><text x="482" y="46" text-anchor="middle" font-size="10" fill="#FFF">4</text><text x="512" y="46" font-size="10.5" font-weight="700" fill="#22303C">28 ms</text><text x="558" y="46" font-size="10" fill="#5E6B78">(모델 비중 64%)</text><text x="160" y="82" text-anchor="end" font-size="11" fill="#22303C">FP16 TensorRT</text><rect x="170" y="66" width="72" height="24" fill="#9AAAB8" opacity="0.85"/><text x="206" y="82" text-anchor="middle" font-size="10" fill="#FFF">6</text><rect x="242" y="66" width="96" height="24" fill="#3D4A8C" opacity="0.85"/><text x="290" y="82" text-anchor="middle" font-size="10" fill="#FFF">8</text><rect x="338" y="66" width="48" height="24" fill="#B7791F" opacity="0.85"/><text x="362" y="82" text-anchor="middle" font-size="10" fill="#FFF">4</text><text x="392" y="82" font-size="10.5" font-weight="700" fill="#22303C">18 ms</text><text x="438" y="82" font-size="10" fill="#5E6B78">(모델 비중 44%)</text><text x="160" y="118" text-anchor="end" font-size="11" fill="#22303C">INT8 TensorRT</text><rect x="170" y="102" width="72" height="24" fill="#9AAAB8" opacity="0.85"/><text x="206" y="118" text-anchor="middle" font-size="10" fill="#FFF">6</text><rect x="242" y="102" width="60" height="24" fill="#3D4A8C" opacity="0.85"/><text x="272" y="118" text-anchor="middle" font-size="10" fill="#FFF">5</text><rect x="302" y="102" width="48" height="24" fill="#B7791F" opacity="0.85"/><text x="326" y="118" text-anchor="middle" font-size="10" fill="#FFF">4</text><text x="356" y="118" font-size="10.5" font-weight="700" fill="#22303C">15 ms</text><text x="402" y="118" font-size="10" fill="#5E6B78">(모델 비중 33%)</text><text x="160" y="154" text-anchor="end" font-size="11" fill="#22303C">INT8 + GPU 전처리</text><rect x="170" y="138" width="24" height="24" fill="#9AAAB8" opacity="0.85"/><rect x="194" y="138" width="60" height="24" fill="#3D4A8C" opacity="0.85"/><text x="224" y="154" text-anchor="middle" font-size="10" fill="#FFF">5</text><rect x="254" y="138" width="48" height="24" fill="#B7791F" opacity="0.85"/><text x="278" y="154" text-anchor="middle" font-size="10" fill="#FFF">4</text><text x="308" y="154" font-size="10.5" font-weight="700" fill="#22303C">11 ms</text><text x="354" y="154" font-size="10" fill="#5E6B78">(모델 비중 45%)</text>
<g font-size="10.5"><rect x="170" y="182" width="12" height="12" fill="#9AAAB8"/><text x="186" y="192" fill="#22303C">전처리 (디코딩·리사이즈·정규화)</text><rect x="370" y="182" width="12" height="12" fill="#3D4A8C"/><text x="386" y="192" fill="#22303C">모델</text><rect x="440" y="182" width="12" height="12" fill="#B7791F"/><text x="456" y="192" fill="#22303C">후처리 (NMS 등)</text></g>
<text x="340" y="214" text-anchor="middle" font-size="10" fill="#9AAAB8">검출 모델 한 프레임의 지연시간 분해 (예시 수치)</text>
</svg>
<figcaption>모델만 빠르게 하면 생기는 일. 양자화로 모델 시간을 18ms 에서 5ms 로 줄이자 전체 지연시간에서 모델이 차지하는 비중이 64% 에서 33% 로 떨어지고, 이제는 CPU 전처리와 후처리가 병목이 된다. FLOPs 가 아니라 전체 파이프라인을 장치에서 프로파일링해야 다음에 무엇을 고칠지 보인다.</figcaption>
</figure>

## 6. 운영과 모니터링

- **입력 분포 모니터링**: 밝기·대비 통계, 임베딩 분포 이동 탐지. 라벨 없이도 시프트를 조기 감지할 수 있다.
- **예측 분포 모니터링**: 클래스 비율, 신뢰도 분포, 검출 개수의 급변은 문제의 신호다.
- **피드백 루프**: 사용자 수정·거부 데이터를 수집해 재학습에 사용. 단, 모델이 놓친 것은 피드백에도 안 잡히므로 **무작위 표본 감사**를 병행해야 한다.
- **버전 관리**: 데이터셋 버전, 모델 버전, 전처리 설정을 함께 고정한다. 전처리 불일치는 가장 자주 발생하고 가장 늦게 발견되는 배포 버그다.
- **섀도 배포**: 새 모델을 실제 트래픽에 병렬로 돌려 비교한 뒤 전환한다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="570" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<line x1="70" y1="105" x2="570" y2="105" stroke="#D6455D" stroke-dasharray="5 3"/><text x="574" y="109" font-size="10.5" fill="#D6455D">경보 임계</text>
<polyline points="70,141 78,148 87,146 95,135 104,131 112,140 121,135 129,135 138,158 146,136 155,143 163,153 172,158 180,159 189,146 197,137 206,136 214,134 223,134 231,137 239,129 248,145 256,141 265,142 273,155 282,141 290,152 299,145 307,142 316,135 324,149 333,136 341,140 350,150 358,147 367,130 375,139 384,146 392,142 401,142 409,133 417,123 426,134 434,134 443,132 451,117 460,111 468,120 477,106 485,103 494,119 502,111 511,91 519,85 528,91 536,99 545,91 553,78 562,85 570,87" fill="none" stroke="#3D4A8C" stroke-width="2"/>
<line x1="392" y1="30" x2="392" y2="180" stroke="#B7791F" stroke-dasharray="3 3"/><text x="388" y="44" text-anchor="end" font-size="10.5" fill="#8A4B12">카메라 펌웨어 업데이트</text>
<circle cx="485" cy="103" r="5" fill="#D6455D"/><text x="477" y="87" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">11일 뒤 경보</text>
<text x="320" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">일 (배포 후) · 세로: 오늘 입력 임베딩과 기준 분포 사이 거리 (예시)</text>
</svg>
<figcaption>라벨 없이도 할 수 있는 시프트 감시. 매일 들어오는 입력의 임베딩 분포를 배포 시점의 기준 분포와 비교해 거리를 추적하면, 정답 라벨이 쌓이기 전에 변화를 알아챌 수 있다. 예시처럼 ISP 를 바꾸는 카메라 펌웨어 업데이트는 사람 눈에는 차이가 없어도 입력 통계를 바꾸며, 성능 하락보다 먼저 이 지표에 나타난다.</figcaption>
</figure>

## 정리

- 개선의 대부분은 데이터에서 온다. **오류 100장을 직접 보는 것**이 가장 효율적인 진단이다.
- 어노테이터 간 일치도가 모델 성능의 **현실적 천장**이다. 가이드라인이 먼저다.
- 증강은 **실제 존재하는 변동**의 모사여야 하며, 라벨 변환을 시각적으로 검증하라.
- 레시피 요소(워밍업·EMA·판별적 학습률·bf16)가 아키텍처보다 큰 차이를 만드는 일이 흔하다.
- 지연시간은 FLOPs 가 아니라 **장치에서 측정**하고, 전·후처리를 포함한 전체를 프로파일링하라.
- 운영에서는 입력·예측 분포를 모니터링하고, **전처리 버전 고정**과 무작위 감사를 유지한다.
- 박스 라벨만 있는 데이터를 30° 회전하면 정답 박스 넓이가 **2.26배** — 기하 증강은 라벨 품질을 함께 바꾼다.
- 모델을 18→5ms 로 줄이면 전·후처리가 병목이 된다 — **전체 파이프라인**을 프로파일링하라.
