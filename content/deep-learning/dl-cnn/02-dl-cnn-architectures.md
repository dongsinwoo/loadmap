---
id: dl-cnn-architectures
title: "대표 구조 — LeNet에서 ConvNeXt까지"
level: advanced
minutes: 32
tags: ["ResNet", "Inception", "EfficientNet", "ViT"]
prereq: [dl-conv, dl-init-norm]
summary: "각 구조가 해결하려던 문제를 따라가면 설계 원리가 보인다"
---

> 아키텍처 목록을 외우는 것은 무의미하다. **각 구조가 어떤 병목을 만났고 무엇으로 뚫었는지**의 계보를 따라가면, 새 구조를 만났을 때도 읽어낼 수 있다.

## 1. 계보

| 연도 | 구조 | 해결한 문제 | 도입 |
|---|---|---|---|
| 1998 | LeNet-5 | 손글씨 인식 | 합성곱+풀링 기본형 |
| 2012 | AlexNet | 대규모 학습 | ReLU, 드롭아웃, GPU, 증강 |
| 2014 | VGG | 설계 원칙 | $3\times3$ 반복, 단순 규칙 |
| 2014 | Inception | 스케일 다양성·계산 | 다중 커널 병렬, $1\times1$ 병목 |
| 2015 | **ResNet** | **깊이의 벽** | 잔차 연결 |
| 2016 | DenseNet | 특징 재사용 | 전 층 연결 |
| 2017 | MobileNet | 모바일 추론 | 깊이별 분리 합성곱 |
| 2019 | EfficientNet | 스케일링 법칙 | 복합 스케일링 |
| 2020 | ViT | 전역 문맥 | 순수 어텐션 |
| 2022 | ConvNeXt | ViT 대비 재설계 | 현대 학습 레시피 + 큰 커널 |

## 2. ResNet — 가장 중요한 전환점

**관찰된 역설**: 56층 망이 20층 망보다 **훈련오차**가 높았다. 훈련오차가 높다는 것은 시험 성적이 나쁜 게 아니라 **외우는 것조차 못 했다**는 뜻이므로, 과적합이 아니라 **최적화 실패**다. 깊은 망은 최소한 얕은 망을 흉내낼 수 있어야 한다. 20층 뒤에 붙은 36개 층이 입력을 그대로 내보내기만 하면(**항등함수(identity)**, 즉 $f(x)=x$ 인 아무것도 하지 않는 함수) 20층 망과 똑같아지기 때문이다. 그런데 실제로는 이 "아무것도 하지 않기"를 학습하는 것조차 어려웠다.

$$\mathcal{H}(x)=\mathcal{F}(x)+x$$

그래서 목표 함수 $\mathcal{H}$ 를 통째로 학습하는 대신 **잔차 $\mathcal{F}=\mathcal{H}-x$ 를 학습**하도록 바꾼다. 여기서 **잔차(residual)** 란 입력과 원하는 출력의 차이, 즉 "입력에서 얼마나 바꿔야 하는가"다. 블록의 출력에 입력을 그대로 더해 주는 지름길(**잔차 연결/스킵 연결**)을 놓으면 된다. 이제 항등이 필요할 때는 $\mathcal{F}=0$ 으로 만들면 되는데, 가중치를 0 쪽으로 보내는 것은 경사하강법이 가장 쉽게 하는 일이다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlr1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="170" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">기본 잔차 블록</text><text x="510" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#22303C">병목 블록 (ResNet-50 이상)</text>
<line x1="340" y1="8" x2="340" y2="228" stroke="#E1E7EC"/>
<g font-size="11.5" text-anchor="middle">
<rect x="110" y="140" width="120" height="28" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="170" y="159" fill="#3D4A8C">3×3 conv · BN · ReLU</text>
<rect x="110" y="96" width="120" height="28" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="170" y="115" fill="#3D4A8C">3×3 conv · BN</text>
<circle cx="170" cy="62" r="12" fill="#FFF" stroke="#22303C"/><text x="170" y="67" fill="#22303C" font-size="15">+</text>
<text x="170" y="34" fill="#22303C">ReLU → 다음 블록</text><text x="170" y="214" fill="#22303C">x</text>
</g>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#dlr1)"><line x1="170" y1="200" x2="170" y2="170"/><line x1="170" y1="140" x2="170" y2="126"/><line x1="170" y1="96" x2="170" y2="76"/><line x1="170" y1="50" x2="170" y2="40"/></g>
<path d="M170,190 H70 V62 H156" fill="none" stroke="#1F8A4C" stroke-width="2.6" marker-end="url(#dlr1)"/>
<text x="62" y="120" text-anchor="end" font-size="11" font-weight="700" fill="#166B3A">x</text><text x="66" y="140" text-anchor="end" font-size="10" fill="#166B3A">항등</text>
<text x="250" y="114" font-size="11" fill="#3D4A8C">F(x)</text>
<text x="256" y="66" font-size="11" fill="#22303C">H(x) = F(x) + x</text>
<g font-size="11" text-anchor="middle">
<rect x="430" y="162" width="160" height="26" rx="5" fill="#FBF7EE" stroke="#B7791F"/><text x="510" y="179" fill="#8A4B12">1×1 conv: 256 → 64 (축소)</text>
<rect x="430" y="124" width="160" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="510" y="141" fill="#3D4A8C">3×3 conv: 64 → 64</text>
<rect x="430" y="86" width="160" height="26" rx="5" fill="#FBF7EE" stroke="#B7791F"/><text x="510" y="103" fill="#8A4B12">1×1 conv: 64 → 256 (복원)</text>
<circle cx="510" cy="56" r="12" fill="#FFF" stroke="#22303C"/><text x="510" y="61" fill="#22303C" font-size="15">+</text><text x="510" y="214" fill="#22303C">x (256채널)</text>
</g>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#dlr1)"><line x1="510" y1="200" x2="510" y2="190"/><line x1="510" y1="162" x2="510" y2="152"/><line x1="510" y1="124" x2="510" y2="114"/><line x1="510" y1="86" x2="510" y2="70"/></g>
<path d="M510,196 H410 V56 H496" fill="none" stroke="#1F8A4C" stroke-width="2.6" marker-end="url(#dlr1)"/>
<text x="604" y="141" font-size="10" fill="#5E6B78">약 3.7만</text><text x="604" y="179" font-size="10" fill="#5E6B78">약 1.6만</text><text x="604" y="103" font-size="10" fill="#5E6B78">약 1.6만</text>
<text x="510" y="34" text-anchor="middle" font-size="10.5" fill="#5E6B78">합 ≈ 7만 (256→256 3×3 두 개면 ≈ 118만)</text>
</svg>
<figcaption>잔차 블록은 층들이 출력 전체 H(x) 대신 "입력에서 바꿀 양" F(x) 만 배우게 한다. 초록 지름길로 x 가 그대로 더해지므로, F 가 0 이면 블록은 아무것도 하지 않고 통과시키며 역전파 기울기도 이 길로 감쇠 없이 흐른다. 병목 블록은 비싼 3×3 을 좁은 64채널에서만 돌려 같은 깊이를 훨씬 싸게 쌓는다.</figcaption>
</figure>

야코비안 관점: $\frac{\partial h^{(l)}}{\partial h^{(l-1)}}=I+\frac{\partial F}{\partial h^{(l-1)}}$ — 여기서 **야코비안(Jacobian)** 이란 한 층의 출력이 입력 변화에 얼마나 반응하는지를 모아 놓은 미분 행렬이고, 역전파는 이 행렬들을 층 수만큼 곱해 나간다. 잔차 연결이 있으면 항등행렬 $I$ 가 더해지므로 곱해도 값이 죽지 않아 기울기가 감쇠 없이 아래층까지 전달된다. **깊이가 152층, 1000층까지 열렸다.**

**병목 블록**: $1\times1$(축소) → $3\times3$ → $1\times1$(복원). 예를 들어 256채널을 64로 줄이고 연산한 뒤 되돌리면 계산이 크게 줄어 더 깊게 쌓을 수 있다.

> ResNet 은 **"앙상블의 암묵적 학습"** 으로 해석되기도 한다. $L$ 개 블록이 있으면 $2^L$ 개 경로가 존재하고, 실제로 학습되는 유효 경로는 짧은 것들이 다수라는 분석(Veit et al., 2016)이 있다.

## 3. Inception — 폭과 다중 스케일

같은 층에서 $1\times1$, $3\times3$, $5\times5$, 풀링을 **병렬로** 적용하고 채널 방향으로 이어붙인다. 물체가 사진에서 크게 찍힐지 작게 찍힐지 미리 알 수 없으니 "커널 크기를 고르지 말고 다 쓰고, 어느 것을 중시할지는 학습이 고르게 하자"는 발상이다.

계산 폭발을 막기 위해 큰 커널 앞에 $1\times1$ 로 채널을 줄인다. 이 **병목 아이디어**가 이후 모든 효율적 설계의 기본이 되었다.

## 4. EfficientNet — 스케일링을 원리로

모델을 키울 때 깊이(층 수)·너비(층당 채널 수)·해상도(입력 이미지 크기) 중 무엇을 늘릴까? 하나만 늘리면 금세 **수확 체감**이 온다. 층만 계속 쌓아 봐야 채널이 좁으면 표현할 것이 없고, 해상도만 키워 봐야 수용영역이 못 따라가기 때문이다. **복합 스케일링(compound scaling)** 은 그래서 셋을 일정 비율로 함께 늘린다.

$$d=\alpha^\phi,\quad w=\beta^\phi,\quad r=\gamma^\phi,\qquad \alpha\beta^2\gamma^2\approx2$$

$\phi$ 는 "얼마나 키울지"를 정하는 손잡이 하나이고, $\alpha,\beta,\gamma$ 는 그 예산을 깊이·너비·해상도에 나누는 비율이다. 너비와 해상도에 제곱이 붙는 것은 채널이 2배면 연산이 4배, 해상도가 2배면 픽셀 수가 4배가 되기 때문이다. FLOPs 가 $2^\phi$ 로 늘도록 제약을 두고, 작은 **격자 탐색**(후보 값들을 격자처럼 늘어놓고 전부 돌려 보는 것)으로 $\alpha,\beta,\gamma$ 를 한 번만 정한 뒤 $\phi$ 로 확장한다. 같은 정확도에서 파라미터를 수 배 절감했다.

**교훈**: 스케일링은 감이 아니라 **측정 가능한 법칙**의 문제다. 이 사고방식이 LLM 의 스케일링 법칙(Chinchilla 등)으로 이어진다.

## 5. ViT — 합성곱 없는 비전

**ViT(Vision Transformer)** 는 이미지를 $16\times16$ 크기의 조각(**패치**)으로 잘라 바둑판처럼 늘어놓고, 각 패치를 하나의 벡터로 눌러 **토큰**으로 만든 뒤 **트랜스포머 인코더**에 넣는다. 여기서 토큰이란 원래 문장을 이루는 단어 조각을 뜻하는데, ViT 는 이미지 패치를 단어처럼 취급해 "그림을 문장처럼 읽는" 셈이다. 이 과정에서 패치를 벡터로 만드는 것이 **선형사영(linear projection)**, 즉 행렬 하나를 곱해 원하는 차원으로 옮기는 연산이다.

<figure>
<svg width="680" viewBox="0 0 680 224" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlv1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="100" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">이미지 → 16×16 패치</text><rect x="30" y="40" width="34" height="34" fill="hsl(200,45%,70%)"/><text x="47" y="61" text-anchor="middle" font-size="10" fill="#22303C">1</text><rect x="66" y="40" width="34" height="34" fill="hsl(208,45%,70%)"/><text x="83" y="61" text-anchor="middle" font-size="10" fill="#22303C">2</text><rect x="102" y="40" width="34" height="34" fill="hsl(216,45%,70%)"/><text x="119" y="61" text-anchor="middle" font-size="10" fill="#22303C">3</text><rect x="138" y="40" width="34" height="34" fill="hsl(224,45%,70%)"/><text x="155" y="61" text-anchor="middle" font-size="10" fill="#22303C">4</text><rect x="30" y="76" width="34" height="34" fill="hsl(220,45%,64%)"/><text x="47" y="97" text-anchor="middle" font-size="10" fill="#22303C">5</text><rect x="66" y="76" width="34" height="34" fill="hsl(228,45%,64%)"/><text x="83" y="97" text-anchor="middle" font-size="10" fill="#22303C">6</text><rect x="102" y="76" width="34" height="34" fill="hsl(236,45%,64%)"/><text x="119" y="97" text-anchor="middle" font-size="10" fill="#22303C">7</text><rect x="138" y="76" width="34" height="34" fill="hsl(244,45%,64%)"/><text x="155" y="97" text-anchor="middle" font-size="10" fill="#22303C">8</text><rect x="30" y="112" width="34" height="34" fill="hsl(240,45%,58%)"/><text x="47" y="133" text-anchor="middle" font-size="10" fill="#22303C">9</text><rect x="66" y="112" width="34" height="34" fill="hsl(248,45%,58%)"/><text x="83" y="133" text-anchor="middle" font-size="10" fill="#22303C">10</text><rect x="102" y="112" width="34" height="34" fill="hsl(256,45%,58%)"/><text x="119" y="133" text-anchor="middle" font-size="10" fill="#22303C">11</text><rect x="138" y="112" width="34" height="34" fill="hsl(264,45%,58%)"/><text x="155" y="133" text-anchor="middle" font-size="10" fill="#22303C">12</text><rect x="30" y="148" width="34" height="34" fill="hsl(260,45%,52%)"/><text x="47" y="169" text-anchor="middle" font-size="10" fill="#22303C">13</text><rect x="66" y="148" width="34" height="34" fill="hsl(268,45%,52%)"/><text x="83" y="169" text-anchor="middle" font-size="10" fill="#22303C">14</text><rect x="102" y="148" width="34" height="34" fill="hsl(276,45%,52%)"/><text x="119" y="169" text-anchor="middle" font-size="10" fill="#22303C">15</text><rect x="138" y="148" width="34" height="34" fill="hsl(284,45%,52%)"/><text x="155" y="169" text-anchor="middle" font-size="10" fill="#22303C">16</text>
<text x="100" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">224×224 면 14×14 = 196개</text>
<line x1="186" y1="115" x2="222" y2="115" stroke="#5E6B78" marker-end="url(#dlv1)"/>
<rect x="226" y="98" width="20" height="34" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="236" y="119" text-anchor="middle" font-size="8.5" fill="#8A4B12">CLS</text>
<rect x="250" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="259" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">1</text><rect x="271" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="280" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">2</text><rect x="292" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="301" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">3</text><rect x="313" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="322" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">4</text><rect x="334" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="343" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">5</text><rect x="355" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="364" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">6</text><rect x="376" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="385" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">7</text><rect x="397" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="406" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">8</text><rect x="418" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="427" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">9</text><rect x="439" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="448" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">10</text><rect x="460" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="469" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">11</text><rect x="481" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="490" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">12</text><rect x="502" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="511" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">13</text><rect x="523" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="532" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">14</text><rect x="544" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="553" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">15</text><rect x="565" y="98" width="18" height="34" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="574" y="119" text-anchor="middle" font-size="9" fill="#3D4A8C">16</text>
<text x="420" y="84" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">패치를 펼쳐 선형사영 → 토큰 벡터 + 위치 임베딩</text>
<rect x="226" y="150" width="440" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="446" y="172" text-anchor="middle" font-size="12" fill="#166B3A">트랜스포머 인코더 — 1층부터 모든 패치가 모든 패치를 본다</text>
<line x1="446" y1="134" x2="446" y2="148" stroke="#5E6B78" marker-end="url(#dlv1)"/>
<text x="446" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">분류는 CLS 토큰(또는 전체 평균)의 최종 벡터로</text>
</svg>
<figcaption>ViT 는 이미지를 겹치지 않는 패치로 잘라 각 패치를 하나의 "단어"로 취급한다. 패치 안의 픽셀 배치는 선형사영 한 번으로 압축되고, 패치들 사이의 관계는 전부 어텐션이 데이터로부터 배운다. 위치 임베딩이 없으면 패치를 섞어도 결과가 같아지므로 위치 정보는 따로 더해 준다.</figcaption>
</figure>

| | CNN | ViT |
|---|---|---|
| 귀납편향 | 지역성·평행이동 등변성 **강함** | 거의 없음(위치 임베딩만) |
| 데이터 요구 | 적어도 됨 | **매우 많음**(또는 강한 증강·사전학습) |
| 수용영역 | 층 수에 따라 점진 확대 | **1층부터 전역** |
| 소규모 데이터 | 우수 | 열세 |

여기서 **귀납편향(inductive bias)** 이란 모델이 데이터를 보기 전부터 갖고 있는 "세상은 이럴 것이다"라는 가정이다. CNN 은 지역성과 가중치 공유를 구조에 못 박아 두었으니 강한 편향을 갖고 태어나는 반면, ViT 는 모든 패치가 처음부터 서로를 볼 수 있어 가정이 거의 없다. 편향이 맞으면 적은 데이터로도 빨리 배우고, 편향이 없으면 데이터로 직접 배워야 하지만 그만큼 자유롭다.

> ViT 의 교훈: **데이터가 충분하면 편향을 데이터로 대체할 수 있다.** ImageNet-1k 만으로는 CNN 에 뒤지지만 JFT-300M 으로 사전학습하면 앞선다. "귀납편향은 데이터가 부족할 때의 보조 장치"라는 관점이 여기서 명확해진다.

절충안으로 Swin Transformer(지역 윈도 어텐션 + 계층 구조)처럼 CNN 의 편향을 되돌려 넣은 설계가 실용적으로 강하다.

## 6. ConvNeXt — 반격이 알려준 것

ViT 의 성공이 어텐션 덕분인지 **학습 레시피** 덕분인지 묻는 실험이다. ResNet 에 ViT 의 요소들을 하나씩 이식했다.

- 학습 레시피(AdamW, 긴 학습, 강한 증강, Mixup, DropPath)
- 큰 커널($7\times7$ 깊이별 합성곱)
- LayerNorm, GELU
- **역병목(inverted bottleneck)** 구조 — 병목과 반대로 가운데에서 채널을 오히려 늘렸다가 줄인다. 깊이별 분리 합성곱은 원래 값이 싸서, 넓은 곳에서 돌려도 부담이 적기 때문이다
- 스테이지 비율 조정 — 여기서 스테이지란 같은 해상도를 유지하는 층들의 묶음이며, 어느 해상도에 블록을 몇 개씩 배치할지의 비율을 ViT 에 맞춰 바꿨다

결과는 ViT 와 대등하거나 우세했다. **결론: 성능 향상의 상당 부분은 아키텍처가 아니라 학습 방법에서 왔다.** 논문 비교에서 아키텍처만 보고 판단하면 안 된다는 강력한 교훈이다.

## 7. 과제별 확장

여기서 **검출(detection)** 이란 "무엇이 어디에 있는지"를 상자로 찍어 내는 과제이고, **분할(segmentation)** 은 픽셀 하나하나에 클래스를 붙이는 더 촘촘한 과제다.

| 과제 | 구조 |
|---|---|
| 검출 | Faster R-CNN(2단계), YOLO/SSD(1단계), DETR(집합 예측) |
| 분할 | U-Net(스킵 연결 인코더-디코더), DeepLab(팽창 합성곱+ASPP) |
| 자세 추정 | 히트맵 회귀, HRNet |
| 의료·위성 | U-Net 계열이 여전히 강세 |

검출에서 **2단계**란 후보 영역을 먼저 뽑고 그 후보들만 분류하는 방식으로 정확하지만 느리고, **1단계**는 영역 제안 없이 한 번에 상자와 클래스를 뱉어 빠르다. **인코더-디코더**란 해상도를 줄여 가며 의미를 압축하는 전반부와, 다시 원래 크기로 키워 가며 픽셀 답을 복원하는 후반부로 이루어진 구조다.

<figure>
<svg width="680" viewBox="0 0 680 226" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlu1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="40" y="30" width="46" height="60" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="554" y="30" width="46" height="60" fill="#E7F5EC" stroke="#1F8A4C"/><path d="M86,60 H554" stroke="#B7791F" stroke-width="2" stroke-dasharray="6 3" marker-end="url(#dlu1)"/><line x1="63" y1="90" x2="128" y2="70" stroke="#5E6B78" marker-end="url(#dlu1)"/><line x1="512" y1="70" x2="577" y2="90" stroke="#5E6B78" marker-end="url(#dlu1)"/><rect x="110" y="70" width="36" height="46" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="494" y="70" width="36" height="46" fill="#E7F5EC" stroke="#1F8A4C"/><path d="M146,93 H494" stroke="#B7791F" stroke-width="2" stroke-dasharray="6 3" marker-end="url(#dlu1)"/><line x1="128" y1="116" x2="193" y2="110" stroke="#5E6B78" marker-end="url(#dlu1)"/><line x1="447" y1="110" x2="512" y2="116" stroke="#5E6B78" marker-end="url(#dlu1)"/><rect x="180" y="110" width="26" height="34" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="434" y="110" width="26" height="34" fill="#E7F5EC" stroke="#1F8A4C"/><path d="M206,127 H434" stroke="#B7791F" stroke-width="2" stroke-dasharray="6 3" marker-end="url(#dlu1)"/><line x1="193" y1="144" x2="259" y2="150" stroke="#5E6B78" marker-end="url(#dlu1)"/><line x1="381" y1="150" x2="447" y2="144" stroke="#5E6B78" marker-end="url(#dlu1)"/><rect x="250" y="150" width="18" height="22" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="372" y="150" width="18" height="22" fill="#E7F5EC" stroke="#1F8A4C"/><line x1="268" y1="161" x2="370" y2="161" stroke="#5E6B78" marker-end="url(#dlu1)"/>
<g font-size="11.5" font-weight="700"><text x="40" y="20" fill="#3D4A8C">인코더: 해상도↓ 의미↑</text><text x="640" y="20" text-anchor="end" fill="#166B3A">디코더: 해상도↑ 픽셀별 답</text></g>
<text x="340" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">스킵 연결 — 같은 해상도의 특징을 그대로 넘겨 이어붙임</text>
<text x="330" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">맨 아래(병목): "무엇인가"는 알지만 "정확히 어디인가"는 흐릿</text>
</svg>
<figcaption>U 자 모양의 인코더-디코더. 인코더는 해상도를 줄이며 넓은 문맥을 얻지만 정확한 경계 위치를 잃는다. 디코더가 해상도를 다시 키울 때, 스킵 연결로 같은 해상도의 인코더 특징을 받아 경계를 선명하게 복원한다. 분할·의료영상·확산모델의 잡음 예측망이 모두 이 골격을 쓴다.</figcaption>
</figure>

**U-Net 의 스킵 연결**이 중요한 이유: 인코더에서 잃은 고해상도 위치 정보를 디코더로 직접 전달한다. 분할에는 "무엇"뿐 아니라 "어디"가 필요하므로 등변성 정보를 보존해야 한다.

## 정리

- ResNet 의 잔차 연결은 **최적화 문제**를 푼 것이며, 딥러닝에서 가장 영향력 큰 구조 혁신이다.
- $1\times1$ 병목(Inception), 깊이별 분리(MobileNet)가 효율 설계의 기본 어휘.
- EfficientNet 의 **복합 스케일링**은 스케일링을 측정 가능한 법칙으로 만들었다.
- ViT 는 편향을 데이터로 대체할 수 있음을 보였고, 소규모 데이터에서는 여전히 CNN 이 유리하다.
- ConvNeXt 는 **학습 레시피의 기여가 아키텍처만큼 크다**는 것을 보였다.
- 분할·검출에는 등변성(위치 정보) 보존이 핵심 — **U-Net 스킵 연결**.
