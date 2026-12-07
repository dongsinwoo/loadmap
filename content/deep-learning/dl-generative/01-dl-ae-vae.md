---
id: dl-ae-vae
title: "오토인코더와 VAE"
level: advanced
minutes: 35
tags: ["오토인코더", "VAE", "ELBO", "재파라미터화"]
prereq: [dl-backprop]
summary: "압축에서 생성으로 — 잠재공간에 구조를 넣는 법"
---

## 1. 오토인코더

**오토인코더(autoencoder)** 란 입력을 좁은 통로로 밀어 넣었다가 다시 원래대로 복원하도록 학습시키는 신경망이다. 라벨이 필요 없고 정답이 곧 입력 자신이다.

$$x \xrightarrow{\ \text{encoder } f\ } z \xrightarrow{\ \text{decoder } g\ } \hat x,\qquad \min\ \|x-g(f(x))\|^2$$

여기서 **잠재변수(latent) $z$** 란 그 좁은 통로를 지나는 압축된 표현이다. $z$ 의 차원이 입력보다 충분히 작으면 정보를 그대로 복사해 갈 수 없으므로, 네트워크는 "무엇을 버려도 복원할 수 있는가"를 스스로 알아내야 한다. 이것이 병목이 학습을 강제하는 방식이다.

> 선형 활성 + 제곱손실 오토인코더는 **PCA 와 같은 부분공간**을 학습한다(축은 다를 수 있음). 여기서 **PCA(주성분분석)** 란 데이터의 분산이 가장 큰 방향들을 찾아 그 축으로만 데이터를 표현하는 선형 압축법이다. 즉 오토인코더는 그 축을 곧은 직선이 아니라 휘어진 면으로 확장한 PCA 의 비선형 일반화다.

**변형들**

| 변형 | 제약 | 목적 |
|---|---|---|
| 희소 AE | $z$ 에 $L_1$ 벌점 | 해석 가능한 부품 표현 |
| 잡음제거 AE(DAE) | 오염된 입력 → 깨끗한 출력 | 견고한 표현, 매니폴드 학습 |
| 수축 AE | 야코비안 노름 벌점 | 국소 불변성 |
| VQ-VAE | 이산 코드북 | 이산 잠재, 생성모델의 토큰화 |

**잡음제거 AE** 는 입력에 일부러 잡음을 섞어 넣고 원본을 복원시키는데, 이 과정에서 모델은 "실제 데이터가 놓여 있는 면"으로 되돌아오는 방향을 배우게 된다. 여기서 **매니폴드(manifold)** 란 고차원 공간 안에서 실제 데이터가 몰려 있는 훨씬 저차원의 휘어진 면을 뜻한다. 얼굴 사진은 픽셀 공간에서는 수십만 차원이지만, 실제 얼굴들은 그 안의 아주 얇은 껍질 위에만 존재한다. **VQ-VAE** 의 **코드북(codebook)** 은 미리 정해진 벡터 목록으로, 인코더가 뱉은 연속 벡터를 그중 가장 가까운 항목으로 갈아 끼워 잠재를 정수 번호(=토큰)로 만든다.

**결정적 한계**: 오토인코더는 **생성모델이 아니다.** 잠재공간에서 아무 점 $z$ 를 뽑아 디코딩하면 대개 쓰레기가 나온다. 학습 데이터가 매핑된 위치 외에는 아무 구조도 보장되지 않기 때문이다.

## 2. VAE — 잠재공간에 확률 구조를 넣기

인코더가 점이 아니라 **분포**를 출력하게 한다.

$$q_\phi(z\mid x)=\mathcal{N}(\mu_\phi(x),\ \operatorname{diag}\sigma^2_\phi(x))$$

즉 "이 이미지는 잠재공간의 이 지점"이 아니라 "이 근방 어딘가, 퍼짐은 이 정도"라고 답한다. 그리고 그 분포들이 **사전분포(prior)** $p(z)=\mathcal{N}(0,I)$ 에 가깝도록 강제한다. 여기서 사전분포란 데이터를 보기 전에 "잠재변수는 대략 이렇게 생겼을 것"이라고 정해 둔 표준 분포다. 모든 입력의 분포가 이 표준 분포를 함께 채우도록 학습되면 잠재공간에 빈 구멍이 없어지고, 그제야 $\mathcal{N}(0,I)$ 에서 아무 점이나 뽑아 디코딩하는 것이 의미를 갖는다 — **생성이 가능해진다.**

<figure>
<svg width="680" viewBox="0 0 680 252" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="150" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">오토인코더 잠재공간</text><rect x="20" y="30" width="260" height="180" fill="#FFF" stroke="#E1E7EC"/><circle cx="85" cy="79" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="72" cy="50" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="78" cy="67" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="57" cy="61" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="55" cy="58" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="59" cy="69" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="49" cy="56" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="80" cy="67" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="71" cy="57" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="78" cy="63" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="53" cy="57" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="75" cy="63" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="69" cy="59" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="78" cy="66" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="224" cy="66" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="230" cy="32" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="210" cy="55" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="216" cy="54" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="211" cy="57" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="220" cy="58" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="217" cy="65" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="235" cy="70" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="215" cy="65" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="232" cy="40" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="224" cy="36" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="222" cy="66" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="232" cy="59" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="222" cy="47" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="73" cy="198" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="75" cy="205" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="96" cy="175" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="82" cy="212" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="85" cy="195" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="90" cy="188" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="86" cy="205" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="90" cy="197" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="86" cy="199" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="91" cy="175" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="84" cy="193" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="59" cy="197" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="86" cy="204" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="84" cy="207" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="230" cy="195" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="235" cy="192" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="233" cy="184" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="248" cy="176" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="245" cy="176" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="228" cy="174" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="230" cy="176" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="233" cy="186" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="228" cy="188" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="234" cy="180" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="233" cy="189" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="233" cy="178" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="223" cy="173" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="225" cy="154" r="3.2" fill="#8B3DBE" opacity=".8"/><path d="M147,109 L159,121 M159,109 L147,121" stroke="#D6455D" stroke-width="2.4"/><text x="490" y="18" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">VAE 잠재공간</text><rect x="360" y="30" width="260" height="180" fill="#FFF" stroke="#E1E7EC"/><circle cx="490" cy="120" r="104" fill="#E7F5EC" opacity=".5" stroke="#1F8A4C" stroke-dasharray="4 3"/><circle cx="490" cy="120" r="52" fill="none" stroke="#1F8A4C" stroke-dasharray="4 3"/><circle cx="415" cy="95" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="465" cy="85" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="491" cy="79" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="406" cy="97" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="432" cy="93" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="424" cy="86" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="464" cy="76" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="385" cy="86" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="472" cy="111" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="468" cy="72" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="426" cy="94" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="450" cy="97" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="456" cy="57" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="456" cy="46" r="3.2" fill="#3D4A8C" opacity=".8"/><circle cx="527" cy="57" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="518" cy="83" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="523" cy="92" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="502" cy="73" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="530" cy="89" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="510" cy="86" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="528" cy="95" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="567" cy="46" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="554" cy="82" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="532" cy="110" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="541" cy="75" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="522" cy="26" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="561" cy="85" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="516" cy="110" r="3.2" fill="#1F8A4C" opacity=".8"/><circle cx="412" cy="151" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="441" cy="151" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="402" cy="138" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="463" cy="112" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="452" cy="145" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="430" cy="137" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="448" cy="127" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="435" cy="147" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="456" cy="166" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="442" cy="190" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="440" cy="168" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="464" cy="215" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="463" cy="124" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="447" cy="142" r="3.2" fill="#B7791F" opacity=".8"/><circle cx="520" cy="126" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="536" cy="104" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="529" cy="160" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="523" cy="166" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="513" cy="173" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="559" cy="169" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="534" cy="148" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="514" cy="164" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="506" cy="134" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="508" cy="166" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="551" cy="140" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="506" cy="167" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="522" cy="159" r="3.2" fill="#8B3DBE" opacity=".8"/><circle cx="514" cy="180" r="3.2" fill="#8B3DBE" opacity=".8"/><path d="M487,109 L499,121 M499,109 L487,121" stroke="#D6455D" stroke-width="2.4"/>
<text x="150" y="232" text-anchor="middle" font-size="11" fill="#D6455D">✕ 처럼 빈 곳을 디코딩하면 학습한 적 없는 영역 → 쓰레기</text>
<text x="490" y="232" text-anchor="middle" font-size="11" fill="#166B3A">각 입력이 퍼진 분포로 들어가 N(0, I) 안을 빈틈없이 채움</text>
<text x="490" y="248" text-anchor="middle" font-size="10.5" fill="#5E6B78">✕ 를 디코딩하면 근처 클래스들이 섞인 그럴듯한 샘플</text>
</svg>
<figcaption>색 = 데이터의 종류(예: 숫자 0~3). 오토인코더는 각 입력을 한 점으로 보내므로 덩어리 사이에 빈 공간이 생기고, 그곳에는 디코더가 배운 것이 없다. VAE 는 KL 항이 모든 덩어리를 원점 근처(초록 점선 = 표준정규의 1σ, 2σ)로 끌어당기고 각 점을 퍼진 분포로 만들어, 잠재공간 어디를 뽑아도 디코더가 의미 있는 출력을 내게 한다.</figcaption>
</figure>

### ELBO 유도

우리가 정말 최대화하고 싶은 것은 데이터의 **우도(likelihood)** $\log p(x)$, 즉 "이 모델이 실제 데이터를 만들어 낼 확률"이다. 그런데 이를 구하려면 가능한 모든 잠재값에 대해 $\int p(x|z)p(z)dz$ 를 적분해야 하는데, $z$ 가 수백 차원이면 계산이 불가능하다. 대신 **항상 그보다 작거나 같은 값**을 하나 만들어 그것을 대신 올린다. 이것이 **ELBO(Evidence Lower BOund, 증거 하한)** 다.

$$\log p_\theta(x) = \underbrace{\mathbb{E}_{q_\phi}\!\left[\log p_\theta(x\mid z)\right] - \text{KL}\!\left(q_\phi(z\mid x)\,\|\,p(z)\right)}_{\text{ELBO}} + \underbrace{\text{KL}(q_\phi\|p_\theta(z\mid x))}_{\ge0}$$

$$\mathcal{L}_{\text{VAE}} = \underbrace{-\mathbb{E}_{q}[\log p(x\mid z)]}_{\text{재구성 손실}} + \underbrace{\text{KL}(q(z\mid x)\|\mathcal{N}(0,I))}_{\text{정규화}}$$

위 식에서 마지막 항이 항상 0 이상이므로 ELBO 는 언제나 $\log p_\theta(x)$ 이하다. 여기서 **KL(쿨백-라이블러 발산)** 이란 두 확률분포가 얼마나 다른지를 재는 값으로, 같으면 0 이고 멀어질수록 커진다. 거리와 비슷하지만 방향에 따라 값이 달라 대칭이 아니다.

이제 손실은 **재구성 + KL** 두 항이 되고, 이 **두 항의 긴장 관계**가 VAE 의 전부다.
- 재구성만 보면 → 오토인코더가 되어 잠재공간이 흩어짐
- KL 만 보면 → 모든 $q$ 가 사전분포와 같아져 $z$ 가 정보를 담지 않음(**사후 붕괴**)

두 분포가 모두 가우시안이면 KL 은 **닫힌형(closed form)**, 즉 적분이나 샘플링 없이 공식 한 줄로 바로 계산되는 형태로 나온다. VAE 가 인코더 출력을 굳이 가우시안으로 잡는 실용적 이유가 이것이다.

$$\text{KL}=\frac12\sum_j\left(\mu_j^2+\sigma_j^2-\log\sigma_j^2-1\right)$$

### 재파라미터화 트릭

$z\sim\mathcal{N}(\mu,\sigma^2)$ 에서 **샘플링은 미분 불가능**하다. 주사위를 굴리는 연산에는 "$\mu$ 를 조금 키우면 결과가 얼마나 변하는가"라는 도함수가 정의되지 않기 때문이다. 그래서 **재파라미터화(reparameterization)**, 즉 확률성을 식 바깥으로 빼내는 방식으로 바꿔 쓴다.

$$z=\mu_\phi(x)+\sigma_\phi(x)\odot\epsilon,\qquad \epsilon\sim\mathcal{N}(0,I)$$

이제 $\epsilon$ 은 파라미터와 무관한 상수 취급이고, $z$ 는 $\mu,\sigma$ 의 **미분 가능한 함수**다. 기울기가 인코더까지 흐른다.

<figure>
<svg width="680" viewBox="0 0 680 232" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dlg2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="dlg2r" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<g font-size="11.5" text-anchor="middle">
<rect x="14" y="96" width="50" height="34" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="39" y="118" fill="#22303C">x</text>
<rect x="86" y="90" width="90" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="131" y="110" fill="#3D4A8C">인코더 q_φ</text><text x="131" y="126" fill="#3D4A8C" font-size="10">신경망</text>
<rect x="206" y="62" width="50" height="30" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="231" y="82" fill="#3D4A8C">μ</text>
<rect x="206" y="134" width="50" height="30" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="231" y="154" fill="#3D4A8C">σ</text>
<rect x="206" y="186" width="50" height="30" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="231" y="206" fill="#8A4B12">ε</text>
<text x="231" y="228" fill="#8A4B12" font-size="10">~ N(0, I) 외부 잡음</text>
<rect x="290" y="96" width="120" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="350" y="118" fill="#166B3A" font-weight="700">z = μ + σ ⊙ ε</text>
<rect x="440" y="90" width="90" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="485" y="110" fill="#3D4A8C">디코더 p_θ</text><text x="485" y="126" fill="#3D4A8C" font-size="10">신경망</text>
<rect x="560" y="96" width="50" height="34" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="585" y="118" fill="#22303C">x̂</text>
</g>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#dlg2)"><line x1="64" y1="113" x2="84" y2="113"/><path d="M176,105 L204,80"/><path d="M176,122 L204,146"/><path d="M256,77 L288,106"/><path d="M256,149 L288,120"/><path d="M256,201 Q280,190 296,132"/><line x1="410" y1="113" x2="438" y2="113"/><line x1="530" y1="113" x2="558" y2="113"/></g>
<g stroke="#D6455D" stroke-width="2" fill="none" marker-end="url(#dlg2r)" stroke-dasharray="5 3"><path d="M585,90 Q585,40 350,40 Q240,40 236,58"/></g>
<text x="420" y="34" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">기울기: 재구성 손실 → 디코더 → z → μ, σ → 인코더</text>
<text x="300" y="186" font-size="10.5" fill="#8A4B12">ε 쪽으로는 기울기가 갈 필요가 없다</text>
<text x="300" y="200" font-size="10.5" fill="#8A4B12">(학습 대상이 아님)</text>
<text x="262" y="72" font-size="10.5" fill="#5E6B78">← KL(𝒩(μ,σ²) ‖ 𝒩(0, I))</text>
</svg>
<figcaption>"z 를 분포에서 뽑는다"를 "고정된 잡음 ε 를 뽑아 μ, σ 로 늘리고 옮긴다"로 바꾸면, 무작위성은 학습과 무관한 입력 ε 로 밀려나고 z 는 μ, σ 의 평범한 미분 가능한 식이 된다. 그래서 디코더의 오차 신호가 z 를 지나 인코더까지 그대로 흐른다.</figcaption>
</figure>

> 이 트릭이 없으면 **점수함수 추정량(REINFORCE)** 을 써야 한다. 이는 미분 대신 "여러 번 뽑아 보고 결과가 좋았던 쪽의 확률을 올린다"는 시행착오식 추정인데, 운에 따라 값이 크게 출렁여 **분산이 훨씬 크다**. 재파라미터화는 VAE 를 실용화한 핵심 기술이며, 강화학습의 정책경사(6장)와 흥미로운 대조를 이룬다.

## 3. 실전 문제와 해법

**사후 붕괴(posterior collapse)**: 디코더가 강력하면 $z$ 를 무시하고도 잘 복원해서, KL 항이 $q$ 를 사전분포로 밀어붙여 $z$ 가 무의미해진다.

| 해법 | 내용 |
|---|---|
| KL 어닐링 | 여기서 어닐링이란 가중치를 처음에 0 으로 두었다가 서서히 올리는 것. 초반에는 재구성만 시켜 $z$ 가 정보를 담게 한 뒤 규제를 건다 |
| Free bits | KL 이 정해 둔 값 아래로 내려가면 더는 벌점을 주지 않아, 잠재 차원마다 최소한의 정보량을 보장한다 |
| $\beta$-VAE | KL 가중치 $\beta$ 조절 — $\beta>1$ 이면 **분리된(disentangled) 표현**, 즉 잠재변수 한 축을 움직이면 얼굴 각도만, 다른 축은 머리색만 바뀌도록 요인이 갈라진 표현이 얻어진다 |
| 디코더 약화 | 디코더 용량 제한 |
| VQ-VAE | 이산 잠재로 붕괴 회피 |

**흐릿한 샘플**: 가우시안 우도(=MSE)를 쓰면 여러 가능한 출력의 평균을 예측하게 되어 흐려진다. 같은 잠재값에 대해 그럴듯한 이미지가 여럿 있을 때, 제곱오차를 가장 줄이는 답은 그중 하나를 고르는 것이 아니라 전부를 평균 낸 흐릿한 이미지이기 때문이다. 이를 **모드 평균화(mode averaging)** 라 하며 — 여기서 **모드**란 확률분포에서 봉우리를 이루는 지점, 즉 그럴듯한 답 하나하나를 말한다 — GAN 의 선명함과 대비되는 VAE 의 고질적 특성이다.

## 4. VAE vs GAN vs 확산모델

| | VAE | GAN | 확산 |
|---|---|---|---|
| 학습 | 안정 | 불안정 | 안정 |
| 샘플 품질 | 흐릿함 | 선명 | **최고** |
| 다양성(모드 커버) | 좋음 | 나쁨(모드 붕괴) | 좋음 |
| 우도 평가 | 하한 제공 | 불가 | 가능 |
| 잠재공간 | 구조적·조작 가능 | 구조적 | 있음(잡음 스케줄) |
| 샘플링 속도 | 1회 | 1회 | **느림**(다단계) |

**모드 붕괴(mode collapse)** 란 생성기가 통과가 쉬운 몇 가지 결과만 반복해 내놓고 데이터의 나머지 다양성을 통째로 버리는 현상으로, GAN 의 대표적 실패 양상이다.

> **VAE 의 현재 위치**: 단독 생성모델로는 확산모델에 밀렸지만, **Stable Diffusion 의 잠재공간을 만드는 것이 VAE** 다. 픽셀 공간 대신 8배 압축된 잠재공간에서 확산을 돌려 계산을 수십 배 줄이는 구조(Latent Diffusion)의 핵심 부품이다. 또 VQ-VAE 의 이산 토큰화는 이미지·음성을 언어모델로 다루는 다리 역할을 한다.

## 5. 활용

- **표현 학습**: 여기서 **하류 과제(downstream task)** 란 이렇게 학습해 둔 표현을 가져다 푸는 실제 목적 과제(분류, 검색 등)를 말한다
- **이상탐지**: 정상 데이터로만 학습한 모델은 처음 보는 이상 샘플을 잘 복원하지 못하므로, 재구성 오차가 크거나 우도 하한이 낮으면 이상으로 판정한다
- **결측 대치·잡음 제거**
- **잠재공간 조작**: $z$ 산술로 속성 편집(안경 방향 벡터 더하기)
- **분자·단백질 설계**: 연속 잠재공간에서 최적화 후 디코딩

## 정리

- 오토인코더는 PCA 의 비선형 일반화이며, **생성모델이 아니다**(잠재공간에 구조가 없다).
- VAE 는 인코더가 **분포**를 출력하고 사전분포 $\mathcal{N}(0,I)$ 로 끌어당겨 샘플링을 가능하게 한다.
- 목적함수 ELBO = **재구성 + KL**, 두 항의 긴장이 전부다.
- 오토인코더 잠재공간은 **빈틈투성이**, VAE 는 KL 로 원점 근처를 빈틈없이 채운다.
- **재파라미터화 트릭** $z=\mu+\sigma\odot\epsilon$ 이 기울기를 인코더로 흘려보낸다.
- **사후 붕괴**(KL 어닐링·free bits·$\beta$-VAE)와 **흐릿함**(모드 평균화)이 두 고질병.
- 오늘날 VAE 는 **잠재확산모델의 압축기**와 **VQ 토크나이저**로 핵심 역할을 한다.
