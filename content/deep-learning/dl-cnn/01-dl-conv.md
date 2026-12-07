---
id: dl-conv
title: "합성곱 — 지역성과 가중치 공유"
level: core
minutes: 35
tags: ["합성곱", "수용영역", "풀링", "등변성"]
prereq: [dl-perceptron]
summary: "MLP에 공간 구조를 제약으로 넣으면 CNN이 된다"
---

## 1. 세 가지 아이디어

**CNN(합성곱 신경망)** 이란 MLP 에 세 가지 제약을 건 신경망이다. 제약을 건다는 말이 성능을 깎는 것처럼 들리지만, 여기서는 "이미지는 이런 성질을 가진다"는 사전 지식을 구조에 새겨 넣는다는 뜻이다.

| 아이디어 | 내용 | 이득 |
|---|---|---|
| **지역 연결** | 뉴런이 인접 픽셀만 본다 | 파라미터 급감 |
| **가중치 공유** | 같은 필터를 모든 위치에 적용 | 파라미터 급감 + 평행이동 등변성 |
| **풀링/스트라이드** | 해상도를 점차 줄임 | 계층적 추상화, 계산 절약 |

여기서 **필터(filter, 커널이라고도 한다)** 란 이미지 위를 훑고 지나가는 작은 가중치 판이다. 예를 들어 $3\times3$ 필터는 픽셀 아홉 개를 한 번에 보면서 "여기에 세로 엣지가 있는가"를 검사하는 도장 같은 것이고, **가중치 공유**란 그 도장 하나를 이미지 전체에 똑같이 찍는다는 뜻이다. 왼쪽 위에서 세로 엣지를 찾던 도장은 오른쪽 아래에서도 똑같이 세로 엣지를 찾는다.

$224\times224\times3$ 이미지를 1000 뉴런 완전연결층에 넣으면 1.5억 개 파라미터다. $3\times3\times3\times64$ 합성곱은 **1,728개**로 끝난다.

## 2. 연산 정의

$$y[i,j,c_{out}]=\sum_{c_{in}}\sum_{u,v} w[u,v,c_{in},c_{out}]\cdot x[i{\cdot}s+u,\ j{\cdot}s+v,\ c_{in}] + b[c_{out}]$$

(엄밀히는 상호상관이지만 학습되는 필터라 구분이 무의미하다.)

식이 복잡해 보이지만 하는 일은 단순하다. 출력의 한 칸 $y[i,j]$ 를 만들 때, 입력에서 대응되는 자리의 $K\times K$ 구역을 잘라내 필터와 자리별로 곱한 뒤 전부 더하는 것이 전부다. 이걸 위치를 옮겨 가며 반복한다.

<figure>
<svg width="680" viewBox="0 0 680 254" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="105" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">입력 5×5 (왼쪽 어둡고 오른쪽 밝음)</text>
<rect x="20" y="32" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="37" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="54" y="32" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="71" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="88" y="32" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="105" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="122" y="32" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="139" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="156" y="32" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="173" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="20" y="66" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="37" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="54" y="66" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="71" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="88" y="66" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="105" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="122" y="66" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="139" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="156" y="66" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="173" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="20" y="100" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="37" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="54" y="100" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="71" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="88" y="100" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="105" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="122" y="100" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="139" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="156" y="100" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="173" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="20" y="134" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="37" y="156" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="54" y="134" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="71" y="156" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="88" y="134" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="105" y="156" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="122" y="134" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="139" y="156" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="156" y="134" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="173" y="156" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="20" y="168" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="37" y="190" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="54" y="168" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="71" y="190" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="88" y="168" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="105" y="190" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="122" y="168" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="139" y="190" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text><rect x="156" y="168" width="34" height="34" fill="#5E6B78" stroke="#FFF"/><text x="173" y="190" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">9</text>
<rect x="54" y="32" width="102" height="102" fill="none" stroke="#D6455D" stroke-width="3"/>
<text x="260" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">필터 3×3</text>
<rect x="209" y="32" width="34" height="34" fill="#E4E8F8" stroke="#FFF"/><text x="226" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">-1</text><rect x="243" y="32" width="34" height="34" fill="#FFF" stroke="#FFF"/><text x="260" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="277" y="32" width="34" height="34" fill="#FDF1F3" stroke="#FFF"/><text x="294" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">1</text><rect x="209" y="66" width="34" height="34" fill="#E4E8F8" stroke="#FFF"/><text x="226" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">-1</text><rect x="243" y="66" width="34" height="34" fill="#FFF" stroke="#FFF"/><text x="260" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="277" y="66" width="34" height="34" fill="#FDF1F3" stroke="#FFF"/><text x="294" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">1</text><rect x="209" y="100" width="34" height="34" fill="#E4E8F8" stroke="#FFF"/><text x="226" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">-1</text><rect x="243" y="100" width="34" height="34" fill="#FFF" stroke="#FFF"/><text x="260" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="277" y="100" width="34" height="34" fill="#FDF1F3" stroke="#FFF"/><text x="294" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">1</text>
<text x="260" y="152" text-anchor="middle" font-size="10.5" fill="#5E6B78">왼쪽 −1, 오른쪽 +1</text><text x="260" y="166" text-anchor="middle" font-size="10.5" fill="#5E6B78">= "세로 엣지 검출기"</text>
<text x="540" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">출력 3×3 (stride 1, padding 0)</text>
<rect x="489" y="32" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="506" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="523" y="32" width="34" height="34" fill="#1F8A4C" stroke="#FFF"/><text x="540" y="54" text-anchor="middle" font-size="12.5" font-weight="700" fill="#FFF">27</text><rect x="557" y="32" width="34" height="34" fill="#1F8A4C" stroke="#FFF"/><text x="574" y="54" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">27</text><rect x="489" y="66" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="506" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="523" y="66" width="34" height="34" fill="#1F8A4C" stroke="#FFF"/><text x="540" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">27</text><rect x="557" y="66" width="34" height="34" fill="#1F8A4C" stroke="#FFF"/><text x="574" y="88" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">27</text><rect x="489" y="100" width="34" height="34" fill="#F4F7F9" stroke="#FFF"/><text x="506" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#22303C">0</text><rect x="523" y="100" width="34" height="34" fill="#1F8A4C" stroke="#FFF"/><text x="540" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">27</text><rect x="557" y="100" width="34" height="34" fill="#1F8A4C" stroke="#FFF"/><text x="574" y="122" text-anchor="middle" font-size="12.5" font-weight="400" fill="#FFF">27</text>
<rect x="523" y="32" width="34" height="34" fill="none" stroke="#D6455D" stroke-width="3"/>
<text x="340" y="224" text-anchor="middle" font-size="11.5" fill="#22303C">빨간 창: (−1·0 + 0·0 + 1·9) × 3행 = <tspan font-weight="700" fill="#D6455D">27</tspan> → 출력의 빨간 칸</text>
<text x="340" y="244" text-anchor="middle" font-size="11" fill="#5E6B78">엣지가 걸친 열에서만 큰 값, 평평한 영역은 0. 같은 필터를 모든 위치에 찍는 것이 가중치 공유다</text>
<text x="540" y="152" text-anchor="middle" font-size="10.5" fill="#5E6B78">출력 크기 (5 + 0 − 3)/1 + 1 = 3</text>
</svg>
<figcaption>합성곱 한 번의 계산. 필터를 창처럼 한 칸씩 밀면서 겹친 9칸을 곱해 더한다. 이 필터는 "오른쪽이 왼쪽보다 밝은 곳"에서만 크게 반응하므로, 출력 지도는 원본에서 세로 엣지가 있는 위치를 표시한 지도가 된다. 학습은 이런 필터 값을 데이터로부터 찾는 일이다.</figcaption>
</figure>

**출력 크기**

$$H_{out}=\left\lfloor\frac{H_{in}+2P-K}{S}\right\rfloor+1$$

여기서 **$S$(스트라이드, stride)** 란 필터를 한 번에 몇 칸씩 옮길지를 정하는 보폭이다. $S=1$ 이면 한 칸씩 촘촘히 훑고, $S=2$ 면 한 칸씩 건너뛰므로 출력이 절반 크기가 된다. **$P$(패딩, padding)** 란 이미지 테두리에 0 을 몇 겹 둘러 줄지를 뜻한다. 패딩이 없으면 가장자리 픽셀은 필터 중앙에 놓일 기회가 없어 매 층 이미지가 조금씩 줄고 테두리 정보도 덜 쓰이는데, 이를 막는 장치다. $K$ 는 필터의 한 변 길이다.

| 설정 | 효과 |
|---|---|
| $P=\lfloor K/2\rfloor,\ S=1$ | 'same' — 크기 유지 |
| $P=0$ | 'valid' — 매 층 $K-1$ 씩 감소 |
| $S=2$ | 해상도 절반 |

**파라미터 수** $= K\times K\times C_{in}\times C_{out} + C_{out}$ — **입력 해상도와 무관**하다. 그래서 같은 CNN 을 다른 크기 이미지에 쓸 수 있다.

**연산량(FLOPs)** $\approx H_{out}W_{out}\cdot K^2C_{in}C_{out}$ — 이쪽은 해상도에 비례한다. 여기서 **FLOPs** 란 부동소수점 연산 횟수, 즉 곱셈과 덧셈을 몇 번 해야 하는지를 센 값이다. 필터 하나를 모든 위치에 찍어야 하니 위치 수만큼 계산이 늘어나는 것이다. 파라미터는 적은데 계산은 무거운 것이 CNN 의 특징이며, 그래서 CNN 은 메모리보다 연산 성능에 먼저 부딪힌다.

## 3. 등변성 vs 불변성

- **등변성(equivariance)**: 입력이 이동하면 출력도 같이 이동한다. → **합성곱의 성질**
- **불변성(invariance)**: 입력이 이동해도 출력이 같다. → 풀링·전역풀링이 만든다

$$f(T(x))=T(f(x))\ \text{(등변)},\qquad f(T(x))=f(x)\ \text{(불변)}$$

분류에는 불변성이 필요하고(고양이가 어디 있든 고양이), 분할·검출에는 등변성이 필요하다(위치가 답이다). **아키텍처가 어느 쪽을 얼마나 만드는지가 과제 적합성을 결정한다.**

주의: CNN 은 평행이동에는 (근사적으로) 등변이지만 **회전·스케일에는 그렇지 않다.** 그래서 회전 증강이 필요하다.

## 4. 수용영역

**수용영역(receptive field)** 이란 출력의 한 칸이 최종적으로 원본 이미지의 어느 범위를 보고 결정되었는지를 뜻한다. 첫 층에서는 $3\times3$ 밖에 못 보지만, 그 출력을 다시 $3\times3$ 으로 묶는 층을 쌓으면 원본 기준으로는 $5\times5$ 를 본 셈이 된다. 층을 쌓을수록 한 뉴런이 보는 입력 범위가 이렇게 넓어진다.

$$R_{l}=R_{l-1}+(K_l-1)\prod_{i<l}S_i$$

$3\times3$ 을 스트라이드 1로 $n$ 층 쌓으면 $R=2n+1$ — **선형 증가**라 느리다. 이미지 전체를 보려면 수십 층이 필요하다.

빠르게 키우는 방법:
- **스트라이드/풀링**: 해상도를 줄이면 다음 층의 한 칸이 원본에서는 두 칸 몫을 차지하므로, 이후 층의 수용영역 증가폭이 배로 뛴다 → 곱셈적 증가
- **팽창 합성곱(dilated convolution)**: 여기서 팽창이란 필터의 원소들을 서로 붙여 놓지 않고 한 칸씩 띄워서 찍는 것이다. $3\times3$ 필터를 한 칸 띄워 찍으면 원소는 아홉 개 그대로인데 $5\times5$ 범위를 훑는다. 파라미터·해상도를 유지하면서 $R$ 을 지수적으로 키울 수 있어 분할·오디오(WaveNet)에 핵심
- 큰 커널: 파라미터 비용이 $K^2$

<figure>
<svg width="680" viewBox="0 0 680 226" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="186" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">일반 합성곱 (커널 3, 팽창 1·1·1)</text><rect x="50" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="66" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="82" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="98" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="114" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="130" y="172" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="146" y="172" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="162" y="172" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="178" y="172" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="194" y="172" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="210" y="172" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="226" y="172" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="242" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="258" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="274" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="290" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="306" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><text x="44" y="183" text-anchor="end" font-size="10" fill="#5E6B78">입력</text><rect x="50" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="66" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="82" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="98" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="114" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="130" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="146" y="128" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="162" y="128" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="178" y="128" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="194" y="128" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="210" y="128" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="226" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="242" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="258" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="274" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="290" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="306" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><text x="44" y="139" text-anchor="end" font-size="10" fill="#5E6B78">층1</text><rect x="50" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="66" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="82" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="98" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="114" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="130" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="146" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="162" y="84" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="178" y="84" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="194" y="84" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="210" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="226" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="242" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="258" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="274" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="290" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="306" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><text x="44" y="95" text-anchor="end" font-size="10" fill="#5E6B78">층2</text><rect x="50" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="66" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="82" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="98" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="114" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="130" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="146" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="162" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="178" y="40" width="14" height="14" rx="2" fill="#3D4A8C" opacity="0.85"/><rect x="194" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="210" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="226" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="242" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="258" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="274" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="290" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="306" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><text x="44" y="51" text-anchor="end" font-size="10" fill="#5E6B78">출력</text><line x1="185" y1="54" x2="169" y2="84" stroke="#3D4A8C" opacity=".35"/><line x1="185" y1="54" x2="185" y2="84" stroke="#3D4A8C" opacity=".35"/><line x1="185" y1="54" x2="201" y2="84" stroke="#3D4A8C" opacity=".35"/><line x1="169" y1="98" x2="153" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="169" y1="98" x2="169" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="169" y1="98" x2="185" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="185" y1="98" x2="169" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="185" y1="98" x2="185" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="185" y1="98" x2="201" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="201" y1="98" x2="185" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="201" y1="98" x2="201" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="201" y1="98" x2="217" y2="128" stroke="#3D4A8C" opacity=".35"/><line x1="153" y1="142" x2="137" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="153" y1="142" x2="153" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="153" y1="142" x2="169" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="169" y1="142" x2="153" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="169" y1="142" x2="169" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="169" y1="142" x2="185" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="185" y1="142" x2="169" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="185" y1="142" x2="185" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="185" y1="142" x2="201" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="201" y1="142" x2="185" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="201" y1="142" x2="201" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="201" y1="142" x2="217" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="217" y1="142" x2="201" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="217" y1="142" x2="217" y2="172" stroke="#3D4A8C" opacity=".35"/><line x1="217" y1="142" x2="233" y2="172" stroke="#3D4A8C" opacity=".35"/><text x="186" y="214" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">수용영역 7칸 · 파라미터 동일</text><text x="516" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">팽창 합성곱 (커널 3, 팽창 1·2·4)</text><rect x="380" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="396" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="412" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="428" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="444" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="460" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="476" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="492" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="508" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="524" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="540" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="556" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="572" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="588" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="604" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="620" y="172" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="636" y="172" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><text x="374" y="183" text-anchor="end" font-size="10" fill="#5E6B78">입력</text><rect x="380" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="396" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="412" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="428" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="444" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="460" y="128" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="476" y="128" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="492" y="128" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="508" y="128" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="524" y="128" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="540" y="128" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="556" y="128" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="572" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="588" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="604" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="620" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="636" y="128" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><text x="374" y="139" text-anchor="end" font-size="10" fill="#5E6B78">층1</text><rect x="380" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="396" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="412" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="428" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="444" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="460" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="476" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="492" y="84" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="508" y="84" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="524" y="84" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="540" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="556" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="572" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="588" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="604" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="620" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="636" y="84" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><text x="374" y="95" text-anchor="end" font-size="10" fill="#5E6B78">층2</text><rect x="380" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="396" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="412" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="428" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="444" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="460" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="476" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="492" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="508" y="40" width="14" height="14" rx="2" fill="#1F8A4C" opacity="0.85"/><rect x="524" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="540" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="556" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="572" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="588" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="604" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="620" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><rect x="636" y="40" width="14" height="14" rx="2" fill="#F4F7F9" opacity="1"/><text x="374" y="51" text-anchor="end" font-size="10" fill="#5E6B78">출력</text><line x1="515" y1="54" x2="499" y2="84" stroke="#1F8A4C" opacity=".35"/><line x1="515" y1="54" x2="515" y2="84" stroke="#1F8A4C" opacity=".35"/><line x1="515" y1="54" x2="531" y2="84" stroke="#1F8A4C" opacity=".35"/><line x1="499" y1="98" x2="467" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="499" y1="98" x2="499" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="499" y1="98" x2="531" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="515" y1="98" x2="483" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="515" y1="98" x2="515" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="515" y1="98" x2="547" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="531" y1="98" x2="499" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="531" y1="98" x2="531" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="531" y1="98" x2="563" y2="128" stroke="#1F8A4C" opacity=".35"/><line x1="467" y1="142" x2="403" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="467" y1="142" x2="467" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="467" y1="142" x2="531" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="499" y1="142" x2="435" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="499" y1="142" x2="499" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="499" y1="142" x2="563" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="531" y1="142" x2="467" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="531" y1="142" x2="531" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="531" y1="142" x2="595" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="483" y1="142" x2="419" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="483" y1="142" x2="483" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="483" y1="142" x2="547" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="515" y1="142" x2="451" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="515" y1="142" x2="515" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="515" y1="142" x2="579" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="547" y1="142" x2="483" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="547" y1="142" x2="547" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="547" y1="142" x2="611" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="563" y1="142" x2="499" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="563" y1="142" x2="563" y2="172" stroke="#1F8A4C" opacity=".35"/><line x1="563" y1="142" x2="627" y2="172" stroke="#1F8A4C" opacity=".35"/><text x="516" y="214" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F8A4C">수용영역 15칸 · 파라미터 동일</text>
</svg>
<figcaption>1차원으로 그린 수용영역. 출력 한 칸(맨 위)이 아래로 내려가며 어느 입력 칸들에 의존하는지 따라갔다. 일반 합성곱은 층마다 양쪽으로 한 칸씩만 넓어져 3층이면 7칸, 팽창을 1·2·4 로 키우면 같은 파라미터로 15칸을 본다. 팽창이 2배씩 늘면 수용영역은 층 수에 지수적으로 커진다.</figcaption>
</figure>

**$3\times3$ 두 층 = $5\times5$ 한 층**(수용영역 기준)이지만 파라미터는 $2\times9=18$ vs $25$ 로 적고, 비선형이 하나 더 들어간다. VGG 가 확립한 이 원칙이 이후 표준이 되었다.

> 다만 **유효 수용영역(effective receptive field)** 은 이론값보다 훨씬 작고 가우시안 형태로 중심에 집중된다는 연구가 있다. 이론적으로 전체를 본다고 실제로 전체를 활용하는 것은 아니다.

## 5. 풀링과 그 대안

**풀링(pooling)** 이란 인접한 몇 칸을 하나로 요약해 해상도를 줄이는 연산이다. $2\times2$ 구역의 최댓값 하나만 남기면(맥스 풀링) 크기가 절반이 되면서 "이 근처 어딘가에 강한 반응이 있었다"는 정보만 살아남는다. 학습되는 가중치가 없다는 점에서 합성곱과 다르다.

| 방식 | 특징 |
|---|---|
| 맥스 풀링 | 가장 강한 반응 유지, 작은 이동에 불변 |
| 평균 풀링 | 부드러움 |
| **스트라이드 합성곱** | 다운샘플링을 학습 — 현대적 선호 |
| **전역 평균 풀링(GAP)** | 마지막에 $H\times W$ 전체 평균 → FC 층 제거, 파라미터 대폭 감소, 과적합 완화 |

여기서 **FC 층(fully connected, 완전연결층)** 이란 앞 층의 모든 값을 다음 층의 모든 뉴런에 연결하는 보통의 신경망 층이다. GAP 는 NIN(2013)에서 제안되어 ResNet 이후 표준이 되었는데, AlexNet/VGG 파라미터의 대부분이 마지막 FC 층에 몰려 있던 것을 GAP 가 통째로 없앴기 때문이다.

## 6. 효율적 합성곱 변형

여기서 **채널(channel)** 이란 같은 위치에 겹쳐 쌓인 특징 지도의 장 수다. 입력 이미지는 R·G·B 3채널이고, 중간 층에서는 "세로 엣지 지도", "질감 지도"처럼 필터 개수만큼 채널이 생긴다.

| 변형 | 아이디어 | 용도 |
|---|---|---|
| $1\times1$ 합성곱 | 채널 방향 선형결합 | 채널 수 조절(병목), 계산 절감 |
| **깊이별 분리(depthwise separable)** | 공간 합성곱 + $1\times1$ 분리 | MobileNet — 계산 8~9배 절감 |
| 그룹 합성곱 | 채널을 그룹으로 나눠 독립 처리 | ResNeXt, 병렬화 |
| 팽창 합성곱 | 커널 간격 확대 | 분할, 오디오 |
| 전치 합성곱 | 업샘플링 | 생성모델, 분할 디코더 |

**깊이별 분리 합성곱**은 보통의 합성곱이 한 번에 하던 두 가지 일을 쪼갠 것이다. 원래는 "주변 픽셀을 섞는 일"과 "채널들을 섞는 일"을 한 필터가 동시에 처리하는데, 이를 채널별로 따로 공간만 훑는 단계와 위치별로 채널만 섞는 $1\times1$ 단계로 나눈다. **전치 합성곱(transposed convolution)** 은 반대로 해상도를 키우는 연산으로, 입력 한 칸을 필터 크기만큼 퍼뜨려 겹쳐 더한다.

<figure>
<svg width="680" viewBox="0 0 680 212" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlc3" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="14" y="34" font-size="12" font-weight="700" fill="#D6455D">일반 3×3 합성곱</text>
<g font-size="11" text-anchor="middle">
<rect x="150" y="18" width="80" height="34" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="190" y="40" fill="#3D4A8C">입력 C=64</text>
<rect x="260" y="18" width="190" height="34" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="355" y="34" fill="#D6455D">공간 + 채널을 한 번에 섞음</text><text x="355" y="47" fill="#D6455D" font-size="10">3×3×64 필터 × 128개</text>
<rect x="480" y="18" width="80" height="34" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="520" y="40" fill="#3D4A8C">출력 C=128</text>
</g>
<text x="580" y="40" font-size="11.5" font-weight="700" fill="#D6455D">73,728</text>
<g stroke="#5E6B78" marker-end="url(#dlc3)"><line x1="230" y1="35" x2="258" y2="35"/><line x1="450" y1="35" x2="478" y2="35"/></g>
<line x1="14" y1="76" x2="666" y2="76" stroke="#E1E7EC"/>
<text x="14" y="122" font-size="12" font-weight="700" fill="#166B3A">깊이별 분리</text>
<g font-size="11" text-anchor="middle">
<rect x="150" y="104" width="80" height="34" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="190" y="126" fill="#3D4A8C">입력 C=64</text>
<rect x="250" y="96" width="120" height="50" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="310" y="114" fill="#166B3A">① 깊이별 3×3</text><text x="310" y="128" fill="#166B3A" font-size="10">채널마다 따로, 공간만</text><text x="310" y="140" fill="#166B3A" font-size="10">3×3 × 64 = 576</text>
<rect x="390" y="96" width="120" height="50" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="450" y="114" fill="#166B3A">② 점별 1×1</text><text x="450" y="128" fill="#166B3A" font-size="10">위치마다 채널만 섞음</text><text x="450" y="140" fill="#166B3A" font-size="10">64 × 128 = 8,192</text>
<rect x="530" y="104" width="80" height="34" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="570" y="126" fill="#3D4A8C">출력 C=128</text>
</g>
<g stroke="#5E6B78" marker-end="url(#dlc3)"><line x1="230" y1="121" x2="248" y2="121"/><line x1="370" y1="121" x2="388" y2="121"/><line x1="510" y1="121" x2="528" y2="121"/></g>
<text x="340" y="176" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">576 + 8,192 = 8,768 → 일반 합성곱의 약 1/8.4</text>
<text x="340" y="196" text-anchor="middle" font-size="11" fill="#5E6B78">비율 = 1/C_out + 1/K² = 1/128 + 1/9 ≈ 0.119 · 연산량(FLOPs)도 같은 비율로 준다</text>
</svg>
<figcaption>일반 합성곱은 "주변 픽셀 섞기"와 "채널 섞기"를 큰 필터 하나로 동시에 한다. 깊이별 분리 합성곱은 이를 두 단계로 쪼갠다. 표현력은 조금 줄지만 파라미터와 계산이 한 자릿수 줄어, MobileNet·EfficientNet·ConvNeXt 의 기본 부품이 되었다.</figcaption>
</figure>

**깊이별 분리 합성곱**의 계산량 비교:

$$\frac{K^2C_{in}+C_{in}C_{out}}{K^2C_{in}C_{out}}=\frac{1}{C_{out}}+\frac{1}{K^2}$$

$K=3$ 이면 약 $1/9$. 모바일 추론의 핵심 기법이다.

**$1\times1$ 합성곱**은 처음 보면 무의미해 보이지만, 채널 축의 완전연결층이다. 공간적으로는 픽셀 하나만 보되 그 자리의 256개 채널 값을 섞어 64개로 줄이는 식이다. Inception 과 ResNet 의 **병목 블록**에서 이를 활용하는데, 여기서 병목이란 무거운 $3\times3$ 연산 앞뒤로 $1\times1$ 을 두어 채널을 잠깐 줄였다가 다시 늘리는 구조다. 비싼 연산이 좁은 통로에서만 일어나므로 계산이 크게 준다.

## 7. 왜 CNN 이 이미지에 잘 맞는가

자연 이미지의 통계적 성질과 CNN 의 편향이 일치한다.

- **지역성**: 인접 픽셀의 상관이 높다
- **정상성(stationarity)**: 여기서 정상성이란 통계적 성질이 위치에 따라 달라지지 않는다는 뜻이다. 엣지나 질감 같은 패턴은 이미지의 왼쪽 위든 오른쪽 아래든 똑같은 모습으로 나타난다 → 그러니 위치마다 다른 필터를 둘 이유가 없고, 가중치 공유가 타당해진다
- **계층적 구성**: 엣지 → 부품 → 물체

> 반대로 이 성질이 없는 데이터(표 형식, 순서 없는 특징)에 CNN 을 쓰면 이득이 없다. **아키텍처 선택은 데이터의 구조적 성질에 대한 가설이다.**

## 정리

- CNN = MLP + **지역 연결 + 가중치 공유 + 다운샘플링**.
- 파라미터는 해상도와 무관하지만 **FLOPs 는 해상도에 비례**한다.
- 합성곱은 평행이동 **등변**, 풀링/GAP 가 **불변**을 만든다. 과제에 따라 필요한 쪽이 다르다.
- 같은 필터를 모든 위치에 찍는 것이 가중치 공유이고, 출력 지도는 "그 패턴이 어디 있는가"의 지도다.
- 수용영역은 층 수에 선형 — **스트라이드·팽창**으로 빠르게 키운다. $3\times3$ 두 층이 $5\times5$ 보다 낫다.
- **$1\times1$ 합성곱**(채널 조절)과 **깊이별 분리 합성곱**(계산 $1/9$)이 효율화의 핵심.
- CNN 이 잘 되는 이유는 자연 이미지의 **지역성·정상성·계층성**과 편향이 일치하기 때문이다.
