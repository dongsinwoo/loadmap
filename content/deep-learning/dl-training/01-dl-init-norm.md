---
id: dl-init-norm
title: "초기화와 정규화층"
level: core
minutes: 35
tags: ["He초기화", "배치정규화", "층정규화", "RMSNorm"]
prereq: [dl-optimizer]
summary: "활성값 분포를 층마다 유지하는 두 가지 장치"
---

## 1. 초기화가 왜 중요한가

**0 으로 초기화하면**: 같은 층의 뉴런들이 전부 똑같은 값을 갖게 되고, 받는 기울기도 똑같아서 영원히 구분되지 않는다. 뉴런이 100 개여도 실질적으로 1 개짜리 층이 된다. 이를 **대칭성 파괴(symmetry breaking) 실패**라 한다. 무작위 초기화의 첫 번째 목적은 크기 조절이 아니라 이 대칭을 깨는 것이다.

**너무 크면**: 활성값이 층마다 커져 포화되거나 발산.
**너무 작으면**: 활성값이 0 으로 수축해 신호가 사라진다.

목표는 **층을 지나도 활성값과 기울기의 분산이 유지되는 것**이다.

## 2. Xavier 와 He

여기서 $n_{in}$ 은 그 층에 들어오는 입력의 개수, $n_{out}$ 은 나가는 출력의 개수다. 왜 이 숫자가 중요할까? 입력이 많을수록 더하는 항이 많아져 결과가 커지기 때문이다. 100 개를 더하면 1 개일 때보다 값이 훨씬 커진다. 그래서 **입력 개수가 많을수록 가중치를 작게** 시작해야 균형이 맞는다.

$$\operatorname{Var}(z)=n_{in}\operatorname{Var}(w)\operatorname{Var}(x)$$

**분산 보존**을 원하면 $\operatorname{Var}(w)=1/n_{in}$. 역방향까지 고려하면 조화평균을 써서

$$\text{Xavier/Glorot: }\operatorname{Var}(w)=\frac{2}{n_{in}+n_{out}}$$

ReLU 는 입력의 절반을 0 으로 만들어 분산을 절반으로 줄인다. 이를 보상하면

$$\text{He/Kaiming: }\operatorname{Var}(w)=\frac{2}{n_{in}}$$

| 활성 | 초기화 |
|---|---|
| tanh, 시그모이드 | Xavier |
| ReLU 계열 | **He** |
| SELU | LeCun ($1/n_{in}$) |
| 트랜스포머 | 보통 $\mathcal{N}(0,0.02)$ + 잔차 층 스케일링 |

<figure>
<svg width="680" viewBox="0 0 680 252" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="80" y1="20" x2="80" y2="240" stroke="#9AAAB8"/>
<line x1="80" y1="46" x2="580" y2="46" stroke="#F4F7F9"/><text x="74" y="50" text-anchor="end" font-size="10" fill="#5E6B78">1e4</text><line x1="80" y1="78" x2="580" y2="78" stroke="#F4F7F9"/><text x="74" y="82" text-anchor="end" font-size="10" fill="#5E6B78">1e2</text><line x1="80" y1="110" x2="580" y2="110" stroke="#F4F7F9"/><text x="74" y="114" text-anchor="end" font-size="10" fill="#5E6B78">1e0</text><line x1="80" y1="142" x2="580" y2="142" stroke="#F4F7F9"/><text x="74" y="146" text-anchor="end" font-size="10" fill="#5E6B78">1e-2</text><line x1="80" y1="174" x2="580" y2="174" stroke="#F4F7F9"/><text x="74" y="178" text-anchor="end" font-size="10" fill="#5E6B78">1e-4</text><line x1="80" y1="206" x2="580" y2="206" stroke="#F4F7F9"/><text x="74" y="210" text-anchor="end" font-size="10" fill="#5E6B78">1e-6</text><line x1="80" y1="238" x2="580" y2="238" stroke="#F4F7F9"/><text x="74" y="242" text-anchor="end" font-size="10" fill="#5E6B78">1e-8</text>
<rect x="80" y="102" width="500" height="16" fill="#E7F5EC" opacity=".6"/>
<polyline points="80,128 106,145 133,162 159,180 185,197 212,216 238,235 264,238 291,238 317,238 343,238 369,238 396,238 422,238 448,238 475,238 501,238 527,238 554,238 580,238" fill="none" stroke="#9AAAB8" stroke-width="2.4"/><text x="588" y="242" font-size="11" font-weight="700" fill="#5E6B78">작게 N(0, 0.01²)</text><polyline points="80,112 106,115 133,118 159,120 185,122 212,125 238,127 264,129 291,131 317,132 343,135 369,138 396,140 422,141 448,143 475,145 501,148 527,151 554,153 580,156" fill="none" stroke="#B7791F" stroke-width="2.4"/><text x="588" y="160" font-size="11" font-weight="700" fill="#B7791F">Xavier √(1/n)</text><polyline points="80,110 106,109 133,110 159,109 185,109 212,109 238,109 264,109 291,110 317,109 343,109 369,109 396,109 422,109 448,108 475,108 501,108 527,107 554,107 580,106" fill="none" stroke="#1F8A4C" stroke-width="2.4"/><text x="588" y="110" font-size="11" font-weight="700" fill="#1F8A4C">He √(2/n)</text><polyline points="80,107 106,105 133,102 159,100 185,98 212,96 238,93 264,90 291,88 317,86 343,83 369,80 396,78 422,75 448,74 475,71 501,69 527,66 554,63 580,61" fill="none" stroke="#D6455D" stroke-width="2.4"/><text x="588" y="65" font-size="11" font-weight="700" fill="#D6455D">크게 √(4/n)</text>
<g font-size="10" fill="#5E6B78" text-anchor="middle"><text x="80" y="250">1</text><text x="317" y="250">10</text><text x="580" y="250">20층</text></g>
<text x="20" y="130" font-size="10.5" fill="#5E6B78" transform="rotate(-90 20 130)" text-anchor="middle">활성값 RMS (로그)</text>
</svg>
<figcaption>폭 128, ReLU, 20층 MLP 에 무작위 입력을 넣고 층마다 활성값의 크기(RMS)를 실제로 잰 결과. 표준편차를 √(2/n) 로 맞춘 He 초기화만 크기가 층을 지나도 거의 그대로이고(초록 띠), Xavier 는 ReLU 가 절반을 0 으로 만드는 만큼 층마다 √2 배씩 줄어든다. 너무 작으면 몇 층 만에 0 으로, 너무 크면 지수적으로 폭발한다.</figcaption>
</figure>

**편향은 0** 으로 초기화하는 것이 표준이다(ReLU 에서 작은 양수를 쓰기도 한다).

> 매우 깊은 잔차망에서는 각 블록의 **마지막 층만 0 으로 초기화**하는 기법이 쓰인다. 그러면 처음에는 블록이 아무 일도 하지 않아 입력이 그대로 통과하고(**항등함수**, 즉 넣은 값을 그대로 내보내는 함수), 학습이 진행되며 점차 자기 역할을 찾아간다. 100 층짜리 망이 처음부터 얌전하게 시작할 수 있어 안정성에 크게 기여한다.

## 3. 배치 정규화

**배치 정규화(Batch Normalization)** 란 각 층의 출력을 다음 층으로 넘기기 전에 **평균 0, 퍼짐 1 로 다시 맞춰 주는** 장치다. 층을 지나며 값의 크기가 제멋대로 커지거나 작아지는 것을 매번 바로잡는 셈이다.

이때 평균과 퍼짐을 **지금 미니배치 안의 데이터들로부터** 계산한다는 것이 이름의 유래다.

$$\hat x=\frac{x-\mu_\mathcal{B}}{\sqrt{\sigma^2_\mathcal{B}+\epsilon}},\qquad y=\gamma\hat x+\beta$$

다만 무조건 평균 0·퍼짐 1 로 강제하면 모델이 표현할 수 있는 폭이 줄어든다. 그래서 뒤에 $\gamma$(크기)와 $\beta$(위치)를 곱하고 더하는데, 이 둘은 **학습되는 값**이라 필요하면 모델이 스스로 정규화를 되돌릴 수 있다.

### 왜 효과가 있는가 — 설명의 변천

원 논문은 **내부 공변량 이동**(앞 층이 학습되며 뒤 층에 들어오는 값의 분포가 계속 바뀌는 현상) 때문이라고 설명했지만, 이후 연구(Santurkar et al., 2018)는 그것이 주된 이유가 아님을 실험으로 보였다. 현재 받아들여지는 설명은 다음과 같다.

- **손실 지형을 매끄럽게** 만든다. 울퉁불퉁한 산길이 완만한 길로 바뀌는 셈이라, 큰 보폭으로 걸어도 넘어지지 않는다
- **가중치 크기에 둔감**해진다. 가중치를 전부 2 배 해도 정규화 후 출력이 같아지므로, 크기가 어긋나도 알아서 보정된다
- 배치마다 평균·퍼짐이 조금씩 달라 **잡음이 생기고**, 이것이 정규화 효과를 준다

### 실전 함정

| 함정 | 설명 |
|---|---|
| **학습/추론 모드** | 학습은 배치 통계, 추론은 이동평균. `model.eval()` 누락은 최다 버그 |
| **작은 배치** | 배치 4 이하면 통계가 불안정 → 성능 급락 |
| 분산 학습 | 장치별 통계가 달라짐 → SyncBN 필요 |
| 배치 내 상관 | 같은 이미지 증강본이 한 배치에 → 통계 왜곡 |
| 순서 | Conv → BN → 활성 (BN 이 편향 역할을 하므로 **Conv 의 bias 는 불필요**) |
| RNN/가변길이 | 시점마다 통계가 달라 적용 곤란 |

## 4. 층 정규화와 그 후예들

**층 정규화(LayerNorm)** 는 정규화의 기준을 바꾼 것이다. BatchNorm 이 "여러 데이터를 가로로 모아" 평균을 냈다면, LayerNorm 은 **데이터 하나 안에서 특징들끼리 세로로** 평균을 낸다. 다른 데이터를 전혀 참고하지 않는다는 것이 핵심이다.

$$\mu=\frac{1}{d}\sum_j x_j,\quad \sigma^2=\frac{1}{d}\sum_j(x_j-\mu)^2$$

- **샘플마다 독립** → 배치 크기 무관, 학습/추론 동작 동일
- 가변 길이 시퀀스에 자연스러움
- **트랜스포머의 표준**

| 정규화 | 정규화 축 | 주 용처 |
|---|---|---|
| BatchNorm | (N, H, W) 배치별 채널 | CNN |
| LayerNorm | (C, H, W) 샘플별 전체 | 트랜스포머, RNN |
| InstanceNorm | (H, W) 샘플·채널별 | 스타일 변환 |
| GroupNorm | 채널 그룹별 | 작은 배치 CNN(검출·분할) |
| **RMSNorm** | 평균 빼기 생략, RMS 로만 나눔 | 현대 LLM (더 빠름) |

<figure>
<svg width="680" viewBox="0 0 680 196" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="75" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">BatchNorm</text><rect x="15" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="15" y="53.599999999999994" width="27.2" height="14" fill="#3D4A8C" opacity="0.75" stroke="#FFF"/><rect x="15" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="15" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="15" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="15" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="47" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="47" y="53.599999999999994" width="27.2" height="14" fill="#3D4A8C" opacity="0.75" stroke="#FFF"/><rect x="47" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="47" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="47" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="47" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="79" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="79" y="53.599999999999994" width="27.2" height="14" fill="#3D4A8C" opacity="0.75" stroke="#FFF"/><rect x="79" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="79" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="79" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="79" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="111" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="111" y="53.599999999999994" width="27.2" height="14" fill="#3D4A8C" opacity="0.75" stroke="#FFF"/><rect x="111" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="111" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="111" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="111" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><text x="245" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">LayerNorm</text><rect x="185" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="185" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="185" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="185" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="185" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="185" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="217" y="34" width="27.2" height="14" fill="#1F8A4C" opacity="0.75" stroke="#FFF"/><rect x="217" y="53.599999999999994" width="27.2" height="14" fill="#1F8A4C" opacity="0.75" stroke="#FFF"/><rect x="217" y="73.19999999999999" width="27.2" height="14" fill="#1F8A4C" opacity="0.75" stroke="#FFF"/><rect x="217" y="92.8" width="27.2" height="14" fill="#1F8A4C" opacity="0.75" stroke="#FFF"/><rect x="217" y="112.39999999999999" width="27.2" height="14" fill="#1F8A4C" opacity="0.75" stroke="#FFF"/><rect x="217" y="132" width="27.2" height="14" fill="#1F8A4C" opacity="0.75" stroke="#FFF"/><rect x="249" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="249" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="249" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="249" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="249" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="249" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="281" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="281" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="281" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="281" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="281" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="281" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><text x="415" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#B7791F">InstanceNorm</text><rect x="355" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="355" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="355" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="355" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="355" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="355" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="387" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="387" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="387" y="73.19999999999999" width="27.2" height="14" fill="#B7791F" opacity="0.75" stroke="#FFF"/><rect x="387" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="387" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="387" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="419" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="419" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="419" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="419" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="419" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="419" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="451" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="451" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="451" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="451" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="451" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="451" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><text x="585" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#8B3DBE">GroupNorm</text><rect x="525" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="525" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="525" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="525" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="525" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="525" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="557" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="557" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="557" y="73.19999999999999" width="27.2" height="14" fill="#8B3DBE" opacity="0.75" stroke="#FFF"/><rect x="557" y="92.8" width="27.2" height="14" fill="#8B3DBE" opacity="0.75" stroke="#FFF"/><rect x="557" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="557" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="589" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="589" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="589" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="589" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="589" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="589" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="621" y="34" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="621" y="53.599999999999994" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="621" y="73.19999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="621" y="92.8" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="621" y="112.39999999999999" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/><rect x="621" y="132" width="27.2" height="14" fill="#F4F7F9" opacity="1" stroke="#FFF"/>
<g font-size="10" fill="#5E6B78"><text x="15" y="166">← 샘플 N (배치) →</text><text x="150" y="80" transform="rotate(90 150 80)">채널 C ↓</text></g>
<g font-size="10.5" text-anchor="middle" fill="#22303C"><text x="75" y="184">한 채널을 배치 전체에서</text><text x="245" y="184">한 샘플의 모든 채널</text><text x="415" y="184">한 샘플의 한 채널</text><text x="585" y="184">한 샘플의 채널 묶음</text></g>
</svg>
<figcaption>각 칸은 (샘플, 채널) 하나이고, 칸마다 그 안에 공간 위치(H×W) 또는 토큰 위치가 들어 있다고 보면 된다. 칠한 칸들을 하나로 묶어 평균·분산을 계산한다. BatchNorm 만 다른 샘플을 함께 보므로 배치 크기와 학습/추론 모드에 영향을 받고, 나머지는 샘플 하나 안에서 끝난다.</figcaption>
</figure>

**RMSNorm**: LayerNorm 에서 **평균을 빼는 단계를 아예 생략**하고, 값의 크기(제곱평균제곱근, RMS)로만 나누는 방식이다. 평균 중심화를 없애도 성능이 유지되면서 계산이 줄어, LLaMA 계열 등 현대 LLM 에서 채택되었다.

## 5. Pre-LN vs Post-LN

트랜스포머 블록에서 정규화층의 위치가 학습 안정성을 좌우한다.

```
Post-LN (원 논문):  x + Sublayer(x)  →  LayerNorm
Pre-LN (현대 표준): x + Sublayer(LayerNorm(x))
```

차이는 정규화를 **잔차 덧셈 뒤에 하느냐(Post-LN), 서브층에 들어가기 전에 하느냐(Pre-LN)** 다.

<figure>
<svg width="680" viewBox="0 0 680 214" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlpn" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="170" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">Post-LN (원 논문)</text><text x="170" y="206" text-anchor="middle" font-size="11" fill="#5E6B78">x</text><rect x="110" y="140" width="120" height="30" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="170" y="160" text-anchor="middle" font-size="12" fill="#3D4A8C">어텐션 / FFN</text><circle cx="170" cy="110" r="11" fill="#FFF" stroke="#22303C"/><text x="170" y="115" text-anchor="middle" font-size="14" fill="#22303C">+</text><rect x="110" y="56" width="120" height="30" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="170" y="76" text-anchor="middle" font-size="12" fill="#D6455D">LayerNorm</text><line x1="170" y1="196" x2="170" y2="172" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dlpn)"/><line x1="170" y1="140" x2="170" y2="123" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dlpn)"/><line x1="170" y1="99" x2="170" y2="88" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dlpn)"/><line x1="170" y1="56" x2="170" y2="30" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dlpn)"/><path d="M170,186 H90 V110 H157" fill="none" stroke="#B7791F" stroke-width="2" marker-end="url(#dlpn)"/><text x="84" y="150" font-size="10.5" fill="#8A4B12" text-anchor="end">지름길이</text><text x="84" y="164" font-size="10.5" fill="#8A4B12" text-anchor="end">LN 을 통과</text><text x="470" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">Pre-LN (현대 표준)</text><text x="470" y="206" text-anchor="middle" font-size="11" fill="#5E6B78">x</text><rect x="410" y="140" width="120" height="30" rx="6" fill="#E7F5EC" stroke="#166B3A"/><text x="470" y="160" text-anchor="middle" font-size="12" fill="#166B3A">LayerNorm</text><rect x="410" y="90" width="120" height="30" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="470" y="110" text-anchor="middle" font-size="12" fill="#3D4A8C">어텐션 / FFN</text><circle cx="470" cy="58" r="11" fill="#FFF" stroke="#22303C"/><text x="470" y="63" text-anchor="middle" font-size="14" fill="#22303C">+</text><line x1="470" y1="196" x2="470" y2="172" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dlpn)"/><line x1="470" y1="140" x2="470" y2="122" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dlpn)"/><line x1="470" y1="90" x2="470" y2="71" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dlpn)"/><line x1="470" y1="47" x2="470" y2="30" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#dlpn)"/><path d="M470,186 H390 V58 H457" fill="none" stroke="#1F8A4C" stroke-width="3" marker-end="url(#dlpn)"/><text x="384" y="120" font-size="10.5" fill="#166B3A" text-anchor="end">순수한 지름길</text>
<text x="590" y="100" font-size="10.5" fill="#22303C">층 L 의 출력 =</text><text x="590" y="116" font-size="10.5" fill="#22303C">x + Σ Fₗ(…)</text><text x="590" y="136" font-size="10.5" fill="#166B3A">입력이 끝까지</text><text x="590" y="150" font-size="10.5" fill="#166B3A">그대로 더해진다</text>
</svg>
<figcaption>Post-LN 은 잔차를 더한 뒤 정규화하므로 지름길 신호도 매 블록 LayerNorm 을 통과하며 다시 스케일된다. 블록이 수십 개 쌓이면 출력 쪽 기울기가 커지고 입력 쪽이 작아져 웜업 없이는 초반에 발산하기 쉽다. Pre-LN 은 정규화를 서브층 입구로 옮겨 지름길을 순수한 덧셈으로 남긴다.</figcaption>
</figure>

**Pre-LN** 에서는 입력이 아무 처리 없이 그대로 더해지는 지름길이 유지된다. 그 덕에 기울기가 위에서 아래까지 막힘없이 흘러 **웜업 없이도(또는 짧은 웜업으로) 깊은 모델이 안정적으로 학습**된다. Post-LN 은 최종 성능이 약간 더 좋다는 보고가 있지만 학습이 까다로워, 대형 모델은 거의 모두 Pre-LN 을 쓴다.

## 6. 정규화가 하는 일의 통합적 관점

세 장치가 같은 목표를 다르게 공격한다.

| 장치 | 시점 | 방식 |
|---|---|---|
| 초기화 | 학습 시작 시 1회 | 분산을 맞춰 출발 |
| 정규화층 | 매 순전파 | 분산을 강제로 유지 |
| 잔차 연결 | 매 순전파 | 기울기 경로를 우회 확보 |

세 가지가 함께 있어야 100층 이상이 학습된다. 하나라도 빠지면 깊이의 벽에 부딪힌다.

## 정리

- 초기화의 목표는 **층을 지나도 분산 유지**. 0 초기화는 대칭성을 깨지 못해 실패한다.
- tanh→Xavier, **ReLU→He**($2/n_{in}$). ReLU 에 Xavier 를 쓰면 층마다 √2 배씩 줄어 20층이면 1/1000 이 된다. 깊은 잔차망은 마지막 층 0 초기화가 유용.
- BatchNorm 의 효과는 공변량 이동보다 **손실면 평활화와 스케일 불변성**으로 설명된다.
- BatchNorm 은 **학습/추론 모드 차이**와 **작은 배치**가 최대 함정.
- LayerNorm 은 샘플 단위라 배치 무관 — **트랜스포머 표준**, 최근에는 RMSNorm.
- **Pre-LN** 이 깊은 트랜스포머의 안정적 학습을 가능하게 한다.
