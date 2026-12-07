---
id: ml-feature-engineering
title: "특징공학 — 인코딩, 스케일링, 결측"
level: core
minutes: 35
tags: ["인코딩", "스케일링", "결측치", "파이프라인"]
prereq: [ml-validation]
summary: "모델보다 특징이 성능을 더 많이 좌우하는 경우가 흔하다"
---

> 여기서 **특징공학(feature engineering)** 이란 원본 데이터를 모델이 이해하기 좋은 형태로 다듬고 새로 만들어 내는 작업이다. 표 형식 데이터에서 성능 향상의 대부분은 모델 교체가 아니라 여기서 나온다.
>
> 또 **fit 과 transform** 이라는 말이 자주 나오는데, fit 은 "데이터를 보고 변환에 필요한 값(평균·표준편차 등)을 학습하는 것", transform 은 "그 값으로 실제 변환을 적용하는 것"이다. **어디서 fit 하느냐**가 누수를 좌우한다.

## 1. 스케일링

**스케일링**이란 특징마다 값의 크기 범위가 다른 것을 비슷하게 맞춰 주는 작업이다. 나이(0~100)와 연봉(0~1억)을 그대로 두면 거리를 잴 때 연봉이 모든 것을 지배해 버린다.

| 방법 | 식 | 언제 |
|---|---|---|
| 표준화 | $(x-\mu)/\sigma$ — 평균을 빼고 표준편차로 나눠 평균 0·퍼짐 1 로 | 기본값 |
| Min-Max | $(x-\min)/(\max-\min)$ — 최솟값 0, 최댓값 1 로 | 범위가 정해져야 할 때(이미지, 신경망 입력) |
| 로버스트 | $(x-\text{median})/\text{IQR}$ — 평균·표준편차 대신 중앙값과 사분위 범위(IQR: 상위 25%와 하위 25% 사이 폭)를 씀 | **이상치가 많을 때** |
| 로그/Box-Cox/Yeo-Johnson | 멱변환 | 오른쪽 꼬리가 긴 분포(소득, 조회수) |
| 분위 변환 | 순위 → 균등/정규 | 극단적 비정규 분포 |

**스케일링이 필요한 모델**: 거리 기반(kNN, SVM, k-평균), 정규화 회귀, 경사 기반(신경망), PCA
**불필요한 모델**: 트리 계열(순서만 사용)

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="14" y="38" font-size="12" font-weight="700" fill="#22303C">원본</text><line x1="130" y1="34" x2="610" y2="34" stroke="#E1E7EC"/><circle cx="154" cy="34" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="166" cy="34" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="172" cy="34" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="178" cy="34" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="190" cy="34" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="196" cy="34" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="202" cy="34" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="214" cy="34" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="610" cy="34" r="6" fill="#D6455D" opacity=".8"/><text x="130" y="52" font-size="10" fill="#5E6B78">0</text><text x="610" y="52" text-anchor="end" font-size="10" fill="#5E6B78">40</text><text x="14" y="84" font-size="12" font-weight="700" fill="#22303C">표준화</text><line x1="130" y1="80" x2="610" y2="80" stroke="#E1E7EC"/><circle cx="181" cy="80" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="192" cy="80" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="197" cy="80" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="203" cy="80" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="213" cy="80" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="219" cy="80" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="224" cy="80" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="235" cy="80" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="586" cy="80" r="6" fill="#D6455D" opacity=".8"/><text x="130" y="98" font-size="10" fill="#5E6B78">-1</text><text x="610" y="98" text-anchor="end" font-size="10" fill="#5E6B78">3</text><text x="14" y="130" font-size="12" font-weight="700" fill="#22303C">Min-Max</text><line x1="130" y1="126" x2="610" y2="126" stroke="#E1E7EC"/><circle cx="130" cy="126" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="143" cy="126" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="149" cy="126" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="155" cy="126" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="168" cy="126" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="174" cy="126" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="181" cy="126" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="193" cy="126" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="610" cy="126" r="6" fill="#D6455D" opacity=".8"/><text x="130" y="144" font-size="10" fill="#5E6B78">0</text><text x="610" y="144" text-anchor="end" font-size="10" fill="#5E6B78">1</text><text x="14" y="176" font-size="12" font-weight="700" fill="#22303C">로버스트</text><line x1="130" y1="172" x2="610" y2="172" stroke="#E1E7EC"/><circle cx="154" cy="172" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="166" cy="172" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="172" cy="172" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="178" cy="172" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="190" cy="172" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="196" cy="172" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="202" cy="172" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="214" cy="172" r="4.5" fill="#3D4A8C" opacity=".8"/><circle cx="610" cy="172" r="6" fill="#D6455D" opacity=".8"/><text x="130" y="190" font-size="10" fill="#5E6B78">-2</text><text x="610" y="190" text-anchor="end" font-size="10" fill="#5E6B78">14</text>
<text x="340" y="212" text-anchor="middle" font-size="11" fill="#5E6B78">파란 점 8개는 2~7 사이, 빨간 점 하나가 40 인 데이터 · 각 줄의 가로축 범위는 변환 후 값의 범위</text>
</svg>
<figcaption>Min-Max 는 이상치 40 이 최댓값 1 을 차지해 나머지 8개를 0~0.13 에 몰아넣는다. 표준화도 이상치가 평균과 표준편차를 끌어올려 정상값들을 −0.6~−0.1 근처로 압축한다. 로버스트 스케일러는 중앙값(5)과 IQR(2.5)을 써서 정상값들이 −1.2~0.8 로 고르게 펴지고, 이상치만 14 로 멀리 떨어진다.</figcaption>
</figure>

> Min-Max 는 이상치 하나가 나머지를 좁은 구간에 몰아넣는다. 이상치가 의심되면 로버스트 스케일러가 안전한 기본값이다.

## 2. 범주형 인코딩

모델은 숫자만 다룰 수 있으므로 "서울/부산/대구" 같은 **범주형(categorical)** 값을 숫자로 바꿔야 한다. 이 작업을 **인코딩**이라 한다.

| 방법 | 특징 | 주의 |
|---|---|---|
| **원핫(one-hot)** | 범주마다 열을 하나씩 만들고 해당하면 1, 아니면 0 | 범주가 많으면 열이 폭발하고 대부분 0 인 표가 됨 |
| **순서(ordinal)** | 그냥 0,1,2… 번호를 매김 | 실제로 크기 순서가 있을 때만. 없는데 쓰면 "부산 > 서울"이라는 없는 관계를 만든다 |
| **타깃(mean) 인코딩** | 범주를 그 범주의 정답 평균값으로 치환 | 범주가 많을 때 강력하지만 **누수 위험 최고** |
| 빈도/카운트 | 그 범주가 몇 번 나왔는지로 치환 | 빈도가 같은 서로 다른 범주가 구분되지 않음 |
| 해싱 | 범주명을 해시 함수로 고정된 개수의 칸에 배정 | 메모리가 고정되지만 서로 다른 범주가 같은 칸에 충돌 |
| 학습된 임베딩 | 범주를 의미가 담긴 벡터로 학습 | 데이터와 신경망이 필요 |

### 타깃 인코딩과 누수

범주 $c$ 를 그 범주의 타깃 평균으로 바꾼다. 강력하지만 **자기 자신의 타깃이 특징에 들어간다.** 특히 범주에 샘플이 1개면 그 특징은 곧 정답이다.

방어책:
1. **out-of-fold 인코딩**: 각 폴드의 인코딩을 나머지 폴드로 계산
2. **평활(smoothing)**: $\frac{n_c\bar y_c + m\bar y}{n_c+m}$ — 샘플이 적은 범주는 전체 평균으로 축소(다시 베이지안 축소!)
3. **순서형(ordered) 인코딩**: 시간 순서상 이전 데이터만 사용 (CatBoost 의 방식)

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mlfe3" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="14" y="18" font-size="11.5" font-weight="700" fill="#22303C">범주 (샘플 수)</text><text x="420" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">타깃 인코딩 값 (양성 비율)</text>
<line x1="257" y1="26" x2="257" y2="196" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="257" y="34" text-anchor="middle" font-size="10.5" fill="#5E6B78">전체 평균 0.10</text>
<text x="14" y="54" font-size="12" fill="#22303C">A <tspan fill="#5E6B78" font-size="10.5">(n=5,000)</tspan></text><line x1="220" y1="50" x2="640" y2="50" stroke="#F4F7F9"/><circle cx="261" cy="50" r="5.5" fill="#D6455D"/><circle cx="261" cy="50" r="5.5" fill="#1F8A4C"/><text x="273" y="54" font-size="10.5" fill="#5E6B78">0.11 → 0.11</text><text x="14" y="86" font-size="12" fill="#22303C">B <tspan fill="#5E6B78" font-size="10.5">(n=800)</tspan></text><line x1="220" y1="82" x2="640" y2="82" stroke="#F4F7F9"/><circle cx="242" cy="82" r="5.5" fill="#D6455D"/><circle cx="243" cy="82" r="5.5" fill="#1F8A4C"/><text x="255" y="86" font-size="10.5" fill="#5E6B78">0.06 → 0.06</text><text x="14" y="118" font-size="12" fill="#22303C">C <tspan fill="#5E6B78" font-size="10.5">(n=40)</tspan></text><line x1="220" y1="114" x2="640" y2="114" stroke="#F4F7F9"/><circle cx="313" cy="114" r="5.5" fill="#D6455D"/><line x1="313" y1="114" x2="301" y2="114" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#mlfe3)"/><circle cx="294" cy="114" r="5.5" fill="#1F8A4C"/><text x="325" y="118" font-size="10.5" fill="#5E6B78">0.25 → 0.20</text><text x="14" y="150" font-size="12" fill="#22303C">D <tspan fill="#5E6B78" font-size="10.5">(n=5)</tspan></text><line x1="220" y1="146" x2="640" y2="146" stroke="#F4F7F9"/><circle cx="442" cy="146" r="5.5" fill="#D6455D"/><line x1="442" y1="146" x2="301" y2="146" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#mlfe3)"/><circle cx="294" cy="146" r="5.5" fill="#1F8A4C"/><text x="454" y="150" font-size="10.5" fill="#5E6B78">0.60 → 0.20</text><text x="14" y="182" font-size="12" fill="#22303C">E <tspan fill="#5E6B78" font-size="10.5">(n=1)</tspan></text><line x1="220" y1="178" x2="640" y2="178" stroke="#F4F7F9"/><circle cx="590" cy="178" r="5.5" fill="#D6455D"/><line x1="590" y1="178" x2="280" y2="178" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#mlfe3)"/><circle cx="273" cy="178" r="5.5" fill="#1F8A4C"/><text x="602" y="182" font-size="10.5" fill="#5E6B78">1.00 → 0.14</text>
<g font-size="11" font-weight="700"><circle cx="400" cy="214" r="5" fill="#D6455D"/><text x="410" y="218" fill="#D6455D">원래 평균</text><circle cx="490" cy="214" r="5" fill="#1F8A4C"/><text x="500" y="218" fill="#166B3A">평활 후 (m = 20)</text></g>
</svg>
<figcaption>평활식 (n·ȳ_c + m·ȳ)/(n + m) 의 효과. 샘플이 수천 개인 범주(A, B)는 거의 그대로이고, 샘플이 5개·1개인 범주(D, E)는 전체 평균 쪽으로 강하게 당겨진다. 특히 샘플 1개짜리 E 의 "1.00" 은 그 샘플의 정답 그 자체라, 평활 없이 쓰면 모델이 이 특징으로 정답을 외운다.</figcaption>
</figure>

### 처음 보는 범주

배포 후 반드시 발생한다. `handle_unknown='ignore'` 로 처리하거나, 학습 시 저빈도 범주를 "기타"로 묶어 미리 학습시켜 두는 것이 안전하다.

## 3. 결측치

**먼저 물어야 할 것: 왜 없는가?**

| 메커니즘 | 정의 | 대처 |
|---|---|---|
| **MCAR** | 완전히 무작위로 빠짐. 기계 오류처럼 값과 무관 | 삭제해도 편향 없음 |
| **MAR** | 다른 관측된 변수로 설명 가능. 예: 젊은 층이 소득 응답률이 낮음(나이를 알면 설명됨) | 다른 변수를 이용한 대치가 유효 |
| **MNAR** | **빠진 이유가 그 값 자체에 있음.** 예: 소득이 높을수록 답을 안 함 | 대치만으로는 해결 불가 |

여기서 **대치(imputation)** 란 비어 있는 값을 다른 값으로 채워 넣는 작업이다.

소득 문항에서 고소득자가 답을 안 하면 MNAR 이다. 평균으로 대치하면 소득 분포가 체계적으로 왜곡된다.

**결측 자체가 정보**인 경우가 많다. "검사를 안 받았다"는 건강 상태의 신호일 수 있다. 그래서 대치와 함께 **결측 지시자(is_missing) 열을 추가**하는 것이 표준 관행이다.

| 대치 방법 | 성질 |
|---|---|
| 평균/중앙값 | 간단하지만 모두 같은 값으로 채우므로 **데이터가 실제보다 덜 흩어져 보인다** |
| 최빈값(범주형) | 가장 자주 나온 값으로 채움 |
| KNN 대치 | 비슷한 다른 샘플들의 값을 참고해 채움. 거리를 쓰므로 스케일링 필요 |
| MICE/Iterative | 빈 열을 나머지 열로 예측하는 것을 여러 번 돌려 가며 채움 |
| 다중대치 | 채운 데이터셋을 여러 벌 만들어 각각 분석 → "채운 값이 확실하지 않다"는 점을 결과에 반영 |
| 트리 내장 처리 | LightGBM/XGBoost 는 결측 방향을 학습 |

## 4. 특징 생성

- **상호작용**: $x_1x_2$, 비율 $x_1/x_2$. 선형모델에는 필수, 트리는 자동 포착
- **시간**: 요일·월·공휴일, **주기 인코딩** $\sin(2\pi t/T),\cos(2\pi t/T)$ (23시와 0시가 가까워야 하므로)
- **집계**: 그룹별 평균/분산/최근값. 시계열이면 **반드시 과거만** 사용
- **텍스트**: **TF-IDF**(자주 나오되 모든 문서에 다 나오지는 않는 단어에 큰 값을 주는 방식), **n-gram**(연속한 $n$ 개 단어를 하나로 묶어 "뉴욕" 같은 표현을 살리는 것), 문장 임베딩
- **도메인 지식**: BMI = 체중/키², 채무상환비율 — 실제로 가장 효과가 큰 특징들

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="130" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">(sin, cos) — 시계처럼 원 위에</text>
<circle cx="130" cy="120" r="80" fill="none" stroke="#E1E7EC" stroke-width="2"/><circle cx="130" cy="40" r="6" fill="#D6455D"/><text x="130" y="28" text-anchor="middle" font-size="10.5" fill="#5E6B78">0</text><circle cx="151" cy="43" r="3.5" fill="#9AAAB8"/><circle cx="170" cy="51" r="3.5" fill="#9AAAB8"/><circle cx="187" cy="63" r="3.5" fill="#9AAAB8"/><text x="198" y="56" text-anchor="middle" font-size="10.5" fill="#5E6B78">3</text><circle cx="199" cy="80" r="3.5" fill="#9AAAB8"/><circle cx="207" cy="99" r="3.5" fill="#9AAAB8"/><circle cx="210" cy="120" r="3.5" fill="#9AAAB8"/><text x="226" y="124" text-anchor="middle" font-size="10.5" fill="#5E6B78">6</text><circle cx="207" cy="141" r="3.5" fill="#9AAAB8"/><circle cx="199" cy="160" r="3.5" fill="#9AAAB8"/><circle cx="187" cy="177" r="3.5" fill="#9AAAB8"/><text x="198" y="192" text-anchor="middle" font-size="10.5" fill="#5E6B78">9</text><circle cx="170" cy="189" r="3.5" fill="#9AAAB8"/><circle cx="151" cy="197" r="3.5" fill="#9AAAB8"/><circle cx="130" cy="200" r="6" fill="#3D4A8C"/><text x="130" y="220" text-anchor="middle" font-size="10.5" fill="#5E6B78">12</text><circle cx="109" cy="197" r="3.5" fill="#9AAAB8"/><circle cx="90" cy="189" r="3.5" fill="#9AAAB8"/><circle cx="73" cy="177" r="3.5" fill="#9AAAB8"/><text x="62" y="192" text-anchor="middle" font-size="10.5" fill="#5E6B78">15</text><circle cx="61" cy="160" r="3.5" fill="#9AAAB8"/><circle cx="53" cy="141" r="3.5" fill="#9AAAB8"/><circle cx="50" cy="120" r="3.5" fill="#9AAAB8"/><text x="34" y="124" text-anchor="middle" font-size="10.5" fill="#5E6B78">18</text><circle cx="53" cy="99" r="3.5" fill="#9AAAB8"/><circle cx="61" cy="80" r="3.5" fill="#9AAAB8"/><circle cx="73" cy="63" r="3.5" fill="#9AAAB8"/><text x="62" y="56" text-anchor="middle" font-size="10.5" fill="#5E6B78">21</text><circle cx="90" cy="51" r="3.5" fill="#9AAAB8"/><circle cx="109" cy="43" r="6" fill="#D6455D"/><text x="105" y="31" text-anchor="middle" font-size="10.5" fill="#5E6B78">23</text>
<line x1="109" y1="43" x2="130" y2="40" stroke="#D6455D" stroke-width="2.4"/>
<text x="130" y="226" text-anchor="middle" font-size="11" fill="#166B3A">23시 ↔ 0시 거리 = 0.26 (1시간 차이만큼)</text>
<line x1="270" y1="10" x2="270" y2="226" stroke="#E1E7EC"/>
<text x="470" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">시간을 숫자 0~23 그대로 — 직선 위에</text>
<line x1="300" y1="110" x2="650" y2="110" stroke="#9AAAB8"/>
<circle cx="300" cy="110" r="6" fill="#D6455D"/><circle cx="315" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="330" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="346" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="361" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="376" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="391" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="407" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="422" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="437" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="452" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="467" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="483" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="498" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="513" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="528" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="543" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="559" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="574" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="589" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="604" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="620" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="635" cy="110" r="3.5" fill="#9AAAB8"/><circle cx="650" cy="110" r="6" fill="#D6455D"/>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="300" y="130">0</text><text x="483" y="130">12</text><text x="650" y="130">23</text></g>
<path d="M300,96 C300,50 650,50 650,96" fill="none" stroke="#D6455D" stroke-width="2" stroke-dasharray="5 3"/>
<text x="475" y="48" text-anchor="middle" font-size="11" fill="#D6455D">23시 ↔ 0시 거리 = 23 (가장 먼 쌍)</text>
<text x="470" y="170" text-anchor="middle" font-size="11" fill="#22303C">선형모델·거리 기반 모델은 자정 직전과 직후를</text>
<text x="470" y="188" text-anchor="middle" font-size="11" fill="#22303C">정반대의 시각으로 취급한다</text>
<text x="470" y="216" text-anchor="middle" font-size="11" fill="#5E6B78" font-family="IBM Plex Mono,monospace">hour_sin = sin(2π·h/24), hour_cos = cos(2π·h/24)</text>
</svg>
<figcaption>요일·월·각도·풍향처럼 끝과 처음이 이어지는 변수는 두 개의 열(sin, cos)로 바꿔 원 위의 점으로 표현한다. 하나만 쓰면 sin(1시) = sin(11시) 처럼 서로 다른 시각이 같은 값이 되므로 반드시 둘을 함께 쓴다. 트리 모델은 분할을 여러 번 해서 이 문제를 어느 정도 스스로 해결하지만, 선형·거리 기반 모델에서는 필수다.</figcaption>
</figure>

## 5. 특징 선택

**특징 선택**이란 수많은 특징 중 쓸모 있는 것만 골라내는 작업이다. 접근이 세 가지다.

| 방식 | 방법 | 성질 |
|---|---|---|
| **필터** | 모델과 무관하게 통계적 관련성만으로 거른다(상관계수, 카이제곱, 상호정보) | 빠르지만 특징들이 함께 작용하는 효과를 못 본다 |
| **래퍼** | 특징을 하나씩 넣거나 빼 보며 실제 성능으로 판단한다(전진/후진 선택, RFE) | 정확하지만 학습을 반복해야 해 비싸고 과적합 위험 |
| **임베디드** | 학습 과정에서 자동으로 선택된다(라쏘의 0 계수, 트리 중요도) | 별도 단계가 없어 효율적 |

> 특징 선택도 **학습의 일부**다. 전체 데이터에서 선택한 뒤 CV 하면 심각한 낙관 편향이 생긴다(4장 참고). 반드시 파이프라인 안에 넣는다.

## 6. 파이프라인이라는 규율

여기서 **파이프라인(pipeline)** 이란 전처리부터 모델 학습까지의 여러 단계를 **하나의 덩어리로 묶은 것**이다. 이렇게 묶으면 교차검증을 돌릴 때 모든 fit 이 자동으로 각 폴드 안에서만 일어나므로, 누수가 구조적으로 차단된다.

```python
num = Pipeline([("imp", SimpleImputer(strategy="median")),
                ("sc",  RobustScaler())])
cat = Pipeline([("imp", SimpleImputer(strategy="most_frequent")),
                ("oh",  OneHotEncoder(handle_unknown="ignore"))])

pre = ColumnTransformer([("num", num, num_cols), ("cat", cat, cat_cols)])
model = Pipeline([("pre", pre), ("clf", HistGradientBoostingClassifier())])

cross_val_score(model, X, y, cv=StratifiedKFold(5))   # 모든 fit 이 폴드 안에서
```

파이프라인은 편의 기능이 아니라 **누수 방지 장치**다. 손으로 전처리하면 언젠가 반드시 실수한다. 게다가 학습·배포 코드가 하나가 되어 **train/serve skew** 도 함께 막는다.

## 정리

- 스케일링은 거리·경사 기반 모델에 필수, 트리에는 불필요. 이상치가 있으면 **로버스트** — Min-Max·표준화는 이상치 하나에 나머지가 짓눌린다.
- 타깃 인코딩은 강력하지만 누수 위험이 가장 크다 → **out-of-fold + 평활**.
- 결측은 메커니즘(MCAR/MAR/MNAR)부터 묻고, **결측 지시자 열**을 함께 만든다.
- 주기적 변수는 sin/cos 로, 집계 특징은 반드시 과거 데이터만으로.
- 특징 선택도 학습의 일부 — **파이프라인 안에서.**
- 파이프라인은 누수와 train/serve skew 를 동시에 막는 규율이다.
