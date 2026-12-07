---
id: cv-backbone
title: "CNN 백본 설계 — 무엇을 늘릴 것인가"
level: core
minutes: 33
tags: ["ResNet", "잔차연결", "정규화", "스케일링", "ConvNeXt"]
prereq: [dl-conv, dl-cnn-architectures]
summary: "깊이·너비·해상도의 배분과 잔차 연결이 만든 최적화 가능성"
---

## 1. 백본이라는 개념

**백본(backbone)** 이란 이미지를 다층 특징 표현으로 바꾸는 공용 부품이다. 검출·분할·추적은 그 위에 과제별 머리(head)를 얹는다. 이 분업이 성립하는 근거는 **중간 표현의 재사용성** — 엣지·질감·부품 수준 표현은 과제와 무관하게 유용하다는 경험적 사실이다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cvb" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="40.5" y="38.5" width="19" height="143" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="50" y="197.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">입력</text><text x="50" y="212.5" text-anchor="middle" font-size="10.5" fill="#5E6B78">224×224×3</text><path d="M86,110 H140" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#cvb)"/><rect x="151" y="84.5" width="54" height="51" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="178" y="151.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">C2</text><text x="178" y="166.5" text-anchor="middle" font-size="10.5" fill="#5E6B78">56×56×256</text><text x="178" y="180.5" text-anchor="middle" font-size="10" fill="#8A4B12">1/4 해상도</text><path d="M214,110 H268" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#cvb)"/><rect x="276" y="92.5" width="60" height="35" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="306" y="143.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">C3</text><text x="306" y="158.5" text-anchor="middle" font-size="10.5" fill="#5E6B78">28×28×512</text><text x="306" y="172.5" text-anchor="middle" font-size="10" fill="#8A4B12">1/8 해상도</text><path d="M342,110 H396" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#cvb)"/><rect x="401.5" y="96" width="65" height="28" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="434" y="140" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">C4</text><text x="434" y="155" text-anchor="middle" font-size="10.5" fill="#5E6B78">14×14×1024</text><text x="434" y="169" text-anchor="middle" font-size="10" fill="#8A4B12">1/16 해상도</text><path d="M470,110 H524" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#cvb)"/><rect x="526.5" y="98" width="71" height="24" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="562" y="138" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">C5</text><text x="562" y="153" text-anchor="middle" font-size="10.5" fill="#5E6B78">7×7×2048</text><text x="562" y="167" text-anchor="middle" font-size="10" fill="#8A4B12">1/32 해상도</text>
<text x="340" y="18" text-anchor="middle" font-size="11" fill="#22303C">ResNet-50, 224×224 입력 — 단계마다 해상도 ½, 채널 ×2</text>
<g font-size="10.5" font-weight="700"><text x="600" y="36" text-anchor="middle" fill="#D6455D">분류 머리</text><text x="600" y="50" text-anchor="middle" font-size="10" fill="#5E6B78">C5 만 사용</text>
<text x="340" y="36" text-anchor="middle" fill="#166B3A">검출·분할 머리 (FPN)</text><text x="340" y="50" text-anchor="middle" font-size="10" fill="#5E6B78">C2~C5 를 모두 사용</text></g>
</svg>
<figcaption>백본의 단계별 특징 맵. 깊어질수록 공간 해상도는 줄고 채널(의미적 추상도)은 늘어난다. 분류는 마지막 단계의 전역 정보만 있으면 되지만, 검출·분할은 작은 물체의 위치를 위해 해상도가 높은 앞 단계 특징까지 함께 쓴다. 같은 백본이 여러 과제에 재사용되는 이유이자, 과제마다 "어느 단계를 꺼내 쓰느냐"가 다른 이유다.</figcaption>
</figure>

백본 평가는 ImageNet 정확도만으로 하지 않는다. 하위 과제 전이 성능, 해상도 확장성, **지연시간 대비 정확도**가 실제 기준이다. FLOPs 가 적어도 메모리 접근이 많으면 GPU 에서 느리다(MobileNet 계열이 서버 GPU 에서 기대만큼 빠르지 않은 이유).

## 2. 잔차 연결이 실제로 한 일

깊은 망은 표현력이 부족해서가 아니라 **최적화가 안 되어** 성능이 떨어졌다. 56층이 20층보다 학습 오차마저 높았던 관찰이 출발점이다. 항등 함수를 여러 층으로 근사하는 것조차 어렵다면 문제는 표현이 아니라 탐색이다.

$$y = x + F(x)$$

- 기울기가 항등 경로로 **감쇠 없이** 전달된다: $\partial y/\partial x = I + \partial F/\partial x$
- 블록이 항등을 배우기 쉽다(가중치를 0 으로만 보내면 된다)
- 손실 지형이 눈에 띄게 평탄해진다는 시각화 연구가 있다
- 깊은 잔차망은 **얕은 망들의 앙상블**처럼 행동한다는 해석(경로 길이 분포)

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="570" y2="180" stroke="#9AAAB8"/>
<rect x="67" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="76" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="86" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="95" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="104" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="113" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="123" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="132" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="141" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="150" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="160" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="169" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="178" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="187" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="197" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="206" y="179" width="7" height="1" fill="#3D4A8C"/><rect x="215" y="179" width="7" height="1" fill="#3D4A8C"/><rect x="224" y="177" width="7" height="3" fill="#3D4A8C"/><rect x="234" y="173" width="7" height="7" fill="#3D4A8C"/><rect x="243" y="167" width="7" height="13" fill="#3D4A8C"/><rect x="252" y="158" width="7" height="22" fill="#3D4A8C"/><rect x="261" y="144" width="7" height="36" fill="#3D4A8C"/><rect x="271" y="126" width="7" height="54" fill="#3D4A8C"/><rect x="280" y="105" width="7" height="75" fill="#3D4A8C"/><rect x="289" y="83" width="7" height="97" fill="#3D4A8C"/><rect x="298" y="63" width="7" height="117" fill="#3D4A8C"/><rect x="308" y="50" width="7" height="130" fill="#3D4A8C"/><rect x="317" y="45" width="7" height="135" fill="#3D4A8C"/><rect x="326" y="50" width="7" height="130" fill="#3D4A8C"/><rect x="336" y="63" width="7" height="117" fill="#3D4A8C"/><rect x="345" y="83" width="7" height="97" fill="#3D4A8C"/><rect x="354" y="105" width="7" height="75" fill="#3D4A8C"/><rect x="363" y="126" width="7" height="54" fill="#3D4A8C"/><rect x="373" y="144" width="7" height="36" fill="#3D4A8C"/><rect x="382" y="158" width="7" height="22" fill="#3D4A8C"/><rect x="391" y="167" width="7" height="13" fill="#3D4A8C"/><rect x="400" y="173" width="7" height="7" fill="#C9D3DD"/><rect x="410" y="177" width="7" height="3" fill="#C9D3DD"/><rect x="419" y="179" width="7" height="1" fill="#C9D3DD"/><rect x="428" y="179" width="7" height="1" fill="#C9D3DD"/><rect x="437" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="447" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="456" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="465" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="474" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="484" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="493" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="502" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="511" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="521" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="530" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="539" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="548" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="558" y="180" width="7" height="0" fill="#C9D3DD"/><rect x="567" y="180" width="7" height="0" fill="#C9D3DD"/>
<text x="70" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="163" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="255" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">20</text><text x="320" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">27</text><text x="348" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">30</text><text x="440" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">40</text><text x="570" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">54</text>
<text x="320" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">경로가 통과하는 잔차 블록 수 (전체 54개)</text>
<text x="320" y="37" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">평균 27 블록</text>
<text x="584" y="60" font-size="10.5" fill="#22303C">각 블록마다</text><text x="584" y="76" font-size="10.5" fill="#22303C">"건너뛰기 / 통과"</text><text x="584" y="92" font-size="10.5" fill="#22303C">2가지 → 2⁵⁴ 경로</text><text x="584" y="120" font-size="10.5" fill="#D6455D">기울기는 주로</text><text x="584" y="136" font-size="10.5" fill="#D6455D">5~17 블록짜리</text><text x="584" y="152" font-size="10.5" fill="#D6455D">짧은 경로로 흐른다</text>
</svg>
<figcaption>잔차망을 "얕은 망들의 앙상블"로 보는 관점(Veit et al., 2016). 블록 54개짜리 잔차망은 각 블록을 건너뛸지 통과할지에 따라 2⁵⁴ 개의 경로로 펼쳐지고, 경로 길이는 이항분포를 따른다. 실측 결과 학습 기울기의 대부분은 평균보다 훨씬 짧은 경로에서 왔다. 잔차망이 "아주 깊은 망을 학습한다"기보다 "짧은 망 다수를 동시에 학습한다"는 해석이다.</figcaption>
</figure>

**사전 활성화(pre-activation)** 배치 $x + F(\mathrm{BN}\to\mathrm{ReLU}\to\mathrm{Conv}\cdots)$ 는 항등 경로를 완전히 깨끗하게 유지해 더 깊은 망에서 유리하다. 잔차 분기의 마지막 BN 감마를 0 으로 초기화하는 기법은 학습 초기에 망을 항등에 가깝게 만들어 안정성을 높인다 — 널리 쓰이는 실전 트릭이다.

## 3. 병목과 그룹

**병목 블록**: $1\times1$(채널 축소) → $3\times3$ → $1\times1$(복원). 비싼 $3\times3$ 를 좁은 채널에서만 수행해 깊이를 싸게 산다.

| 변형 | 아이디어 | 효과 |
|---|---|---|
| ResNeXt | 그룹 합성곱으로 "카디널리티" 추가 | 같은 FLOPs 에서 정확도 ↑ |
| SE 블록 | 전역 풀링 → 채널별 게이트 | 채널 어텐션, 비용 거의 0 |
| MobileNet | 깊이별 분리 + 역병목 | 모바일 효율 |
| ConvNeXt | ViT 설계 요소를 CNN 에 이식 | 순수 CNN 으로 ViT 급 성능 |

**ConvNeXt** 는 시사적이다. ResNet 에 큰 커널($7\times7$ 깊이별), LayerNorm, GELU, 적은 활성함수, 패치화 스템 등 트랜스포머의 **훈련 레시피와 매크로 설계**를 하나씩 이식했더니 성능이 ViT 를 따라잡았다. 즉 ViT 우위의 상당 부분은 어텐션 자체가 아니라 **학습 방법과 설계 관행**에서 왔다는 뜻이다. 아키텍처 비교 논문을 읽을 때 학습 레시피가 통제되었는지 확인해야 하는 이유다.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="40" y1="190" x2="660" y2="190" stroke="#9AAAB8"/>
<line x1="40" y1="179" x2="660" y2="179" stroke="#F4F7F9"/><text x="36" y="183" text-anchor="end" font-size="10" fill="#5E6B78">76</text><line x1="40" y1="133" x2="660" y2="133" stroke="#F4F7F9"/><text x="36" y="137" text-anchor="end" font-size="10" fill="#5E6B78">78</text><line x1="40" y1="87" x2="660" y2="87" stroke="#F4F7F9"/><text x="36" y="91" text-anchor="end" font-size="10" fill="#5E6B78">80</text><line x1="40" y1="41" x2="660" y2="41" stroke="#F4F7F9"/><text x="36" y="45" text-anchor="end" font-size="10" fill="#5E6B78">82</text>
<rect x="50" y="176" width="50" height="14" fill="#9AAAB8" opacity="0.85"/><text x="75" y="171" text-anchor="middle" font-size="10" fill="#22303C">76.1</text><text x="75" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 75 204)">1</text><rect x="111" y="115" width="50" height="75" fill="#B7791F" opacity="0.85"/><text x="136" y="110" text-anchor="middle" font-size="10" fill="#22303C">78.8</text><text x="136" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 136 204)">2</text><rect x="172" y="101" width="50" height="89" fill="#3D4A8C" opacity="0.85"/><text x="197" y="96" text-anchor="middle" font-size="10" fill="#22303C">79.4</text><text x="197" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 197 204)">3</text><rect x="233" y="99" width="50" height="91" fill="#3D4A8C" opacity="0.85"/><text x="258" y="94" text-anchor="middle" font-size="10" fill="#22303C">79.5</text><text x="258" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 258 204)">4</text><rect x="294" y="76" width="50" height="114" fill="#3D4A8C" opacity="0.85"/><text x="319" y="71" text-anchor="middle" font-size="10" fill="#22303C">80.5</text><text x="319" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 319 204)">5</text><rect x="355" y="73" width="50" height="117" fill="#3D4A8C" opacity="0.85"/><text x="380" y="68" text-anchor="middle" font-size="10" fill="#22303C">80.6</text><text x="380" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 380 204)">6</text><rect x="416" y="73" width="50" height="117" fill="#3D4A8C" opacity="0.85"/><text x="441" y="68" text-anchor="middle" font-size="10" fill="#22303C">80.6</text><text x="441" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 441 204)">7</text><rect x="477" y="55" width="50" height="135" fill="#3D4A8C" opacity="0.85"/><text x="502" y="50" text-anchor="middle" font-size="10" fill="#22303C">81.4</text><text x="502" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 502 204)">8</text><rect x="538" y="53" width="50" height="137" fill="#3D4A8C" opacity="0.85"/><text x="563" y="48" text-anchor="middle" font-size="10" fill="#22303C">81.5</text><text x="563" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 563 204)">9</text><rect x="599" y="41" width="50" height="149" fill="#3D4A8C" opacity="0.85"/><text x="624" y="36" text-anchor="middle" font-size="10" fill="#22303C">82</text><text x="624" y="204" text-anchor="middle" font-size="9.5" fill="#5E6B78" transform="rotate(-0 624 204)">10</text>
<g font-size="10" fill="#5E6B78"><text x="60" y="222" ></text><text x="60" y="222" ></text><text x="60" y="222" ></text><text x="60" y="222" ></text><text x="60" y="222" ></text><text x="370" y="222" ></text><text x="370" y="222" ></text><text x="370" y="222" ></text><text x="370" y="222" ></text><text x="370" y="222" ></text></g>
<text x="350" y="222" text-anchor="middle" font-size="10" fill="#5E6B78">1 ResNet-50 · 2 학습 레시피 · 3 단계 비율 · 4 패치화 스템 · 5 깊이별 합성곱 · 6 역병목</text>
<text x="350" y="238" text-anchor="middle" font-size="10" fill="#5E6B78">7 7×7 커널 · 8 GELU·활성/정규화 축소 · 9 BN→LN · 10 분리 다운샘플 (ImageNet-1K top-1 %, 논문 보고값)</text>
<text x="136" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8A4B12" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">+2.7 — 구조 변화 없음</text>
</svg>
<figcaption>ConvNeXt 논문이 ResNet-50 을 한 단계씩 "현대화"하며 보고한 정확도. 가장 큰 단일 개선(+2.7%p)은 아키텍처가 아니라 학습 레시피(더 긴 학습, AdamW, Mixup·CutMix 등 증강, 정규화)에서 나왔다. ViT 와 CNN 을 비교할 때 학습 레시피를 맞추지 않으면 구조의 차이를 레시피의 차이로 착각하게 된다.</figcaption>
</figure>

## 4. 정규화층 선택

| 층 | 통계 계산 축 | 배치 크기 의존 | 주 용도 |
|---|---|---|---|
| BatchNorm | (N,H,W) | **강함** | 대배치 분류 |
| LayerNorm | (C,H,W) | 없음 | 트랜스포머 |
| GroupNorm | (C/g,H,W) | 없음 | 검출·분할(작은 배치) |
| InstanceNorm | (H,W) | 없음 | 스타일 변환 |

BN 은 학습을 크게 가속하지만 두 가지 함정이 있다. 첫째, 배치가 작으면(검출·분할은 GPU 당 2장인 경우가 흔하다) 통계 추정이 흔들려 성능이 급락한다 → GroupNorm 이나 SyncBN. 둘째, **학습·추론 동작이 다르다**(추론은 이동평균 사용). 파인튜닝 시 BN 통계를 얼릴지 갱신할지는 도메인 차이에 따라 결과가 크게 갈리는 실무 결정 사항이다.

## 5. 스케일링 — 어디에 예산을 쓸 것인가

깊이 $d$, 너비 $w$, 해상도 $r$ 중 하나만 키우면 금방 포화한다. **EfficientNet** 의 복합 스케일링은 셋을 고정 비율로 함께 키운다.

$$d=\alpha^\phi,\quad w=\beta^\phi,\quad r=\gamma^\phi,\qquad \alpha\beta^2\gamma^2\approx2$$

$\beta,\gamma$ 가 제곱으로 들어가는 것은 FLOPs 가 너비의 제곱, 해상도의 제곱에 비례하기 때문이다. 직관은 명확하다. **입력 해상도를 올리면 그만큼 수용영역이 커져야 하므로 깊이가, 세부가 늘어나므로 너비가 함께 필요하다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="150" y="44" text-anchor="end" font-size="11.5" font-weight="700" fill="#3D4A8C">깊이 ×2</text><rect x="160" y="30" width="140" height="22" fill="#3D4A8C" opacity="0.85"/><text x="306" y="46" font-size="11" fill="#22303C">FLOPs ×2.0</text><text x="150" y="82" text-anchor="end" font-size="11.5" font-weight="700" fill="#1F8A4C">너비 ×2</text><rect x="160" y="68" width="280" height="22" fill="#1F8A4C" opacity="0.85"/><text x="446" y="84" font-size="11" fill="#22303C">FLOPs ×4.0</text><text x="150" y="120" text-anchor="end" font-size="11.5" font-weight="700" fill="#B7791F">해상도 ×2</text><rect x="160" y="106" width="280" height="22" fill="#B7791F" opacity="0.85"/><text x="446" y="122" font-size="11" fill="#22303C">FLOPs ×4.0</text><text x="150" y="158" text-anchor="end" font-size="11.5" font-weight="700" fill="#8B3DBE">셋 모두 ×1.26</text><rect x="160" y="144" width="222" height="22" fill="#8B3DBE" opacity="0.85"/><text x="388" y="160" font-size="11" fill="#22303C">FLOPs ×3.2</text>
<line x1="230" y1="22" x2="230" y2="180" stroke="#9AAAB8" stroke-dasharray="3 3"/><text x="234" y="186" font-size="10" fill="#5E6B78">×1 (원래)</text>
<text x="600" y="60" text-anchor="middle" font-size="10.5" fill="#22303C">FLOPs ∝ d · w² · r²</text><text x="600" y="90" text-anchor="middle" font-size="10.5" fill="#5E6B78">EfficientNet:</text><text x="600" y="106" text-anchor="middle" font-size="10.5" fill="#5E6B78">α·β²·γ² ≈ 2 로 맞춰</text><text x="600" y="122" text-anchor="middle" font-size="10.5" fill="#5E6B78">φ 한 단계 = FLOPs ×2</text>
</svg>
<figcaption>같은 "2배"라도 비용은 다르다. 합성곱 FLOPs 는 깊이에 선형, 너비와 해상도에는 제곱으로 비례하기 때문에 너비나 해상도를 2배로 하면 연산이 4배가 된다. 복합 스케일링은 이 비용 구조를 감안해 셋을 조금씩(여기서는 각 1.26배) 함께 키워 같은 예산을 고르게 나눈다.</figcaption>
</figure>

과제별 감도도 다르다. 작은 물체 검출은 **해상도**에 가장 민감하고, 세밀한 분류는 너비에, 복잡한 문맥 추론은 깊이에 민감하다. 예산 배분은 과제 특성에서 나와야지 벤치마크 관행을 따라가서는 안 된다.

## 6. 무엇을 배우는가 — 그리고 무엇을 안 배우는가

CNN 은 계층적 표현(엣지 → 질감 → 부품 → 물체)을 배운다고 오래 설명되었지만, 정밀 분석은 더 미묘하다.

- **질감 편향**: ImageNet 학습 CNN 은 형태보다 **질감**에 크게 의존한다. 고양이 형태에 코끼리 가죽 질감을 입히면 코끼리로 분류한다(Geirhos et al.). 스타일 증강으로 형태 편향을 높이면 강건성이 개선된다.
- **지름길 학습**: 배경, 워터마크, 촬영 기기 특성 등 상관은 있으나 인과가 아닌 신호를 쓴다. 소 이미지의 대부분이 초원에 있으면 초원을 본다.
- **평행이동 불변성의 실제**: 스트라이드로 인한 에일리어싱 때문에 완전하지 않다. 몇 픽셀 이동으로 예측이 바뀌는 현상이 실측된다.

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cvc" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="40" width="140" height="70" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="72" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">형태: 고양이</text><text x="90" y="87" text-anchor="middle" font-size="10" fill="#22303C">실루엣·윤곽</text><rect x="20" y="120" width="140" height="40" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="90" y="144" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">질감: 코끼리 가죽</text>
<text x="190" y="105" font-size="22" fill="#5E6B78">+</text>
<rect x="220" y="60" width="140" height="70" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="290" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">합성 이미지</text><text x="290" y="107" text-anchor="middle" font-size="10" fill="#8B3DBE">고양이 모양 + 코끼리 피부</text>
<path d="M360,95 H398" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#cvc)"/>
<rect x="400" y="30" width="120" height="50" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="460" y="52" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">ImageNet CNN</text><text x="460" y="67" text-anchor="middle" font-size="10" fill="#D6455D">→ "코끼리"</text><rect x="400" y="100" width="120" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="460" y="122" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">사람</text><text x="460" y="137" text-anchor="middle" font-size="10" fill="#166B3A">→ "고양이"</text>
<text x="540" y="52" font-size="10.5" fill="#D6455D">질감 편향</text><text x="540" y="122" font-size="10.5" fill="#166B3A">형태 편향</text>
<text x="540" y="150" font-size="10" fill="#5E6B78">스타일 증강 학습 시</text><text x="540" y="164" font-size="10" fill="#5E6B78">CNN 도 형태 쪽으로 이동</text>
</svg>
<figcaption>단서 충돌 실험(Geirhos et al., 2019). 형태와 질감이 서로 다른 동물을 가리키는 이미지를 주면, 사람은 거의 항상 형태로 답하지만 ImageNet 으로 학습한 CNN 은 대부분 질감으로 답한다. 질감은 국소 필터로 쉽게 잡히는 지름길이기 때문이며, 질감을 무작위로 바꾸는 스타일 증강으로 학습하면 형태 편향과 함께 왜곡·잡음 강건성도 좋아진다.</figcaption>
</figure>

이런 사실들은 "왜 벤치마크는 좋은데 현장에서 무너지는가"의 대부분을 설명한다. **평가 분포가 학습 분포를 닮았을 때만 벤치마크가 성능을 예측한다.**

## 정리

- 백본은 재사용 가능한 특징 추출기이며, 평가 기준은 정확도가 아니라 **지연시간 대비 전이 성능**이다.
- 잔차 연결은 표현력이 아니라 **최적화 가능성**을 해결했고, 손실 지형을 평탄하게 만든다.
- ConvNeXt 는 ViT 의 우위 상당 부분이 **학습 레시피와 매크로 설계**였음을 보여 준다.
- BN 은 **작은 배치**에서 취약하고 학습/추론 동작이 다르다 → 검출·분할은 GroupNorm/SyncBN.
- 복합 스케일링: 깊이·너비·해상도를 함께 키우되 비율은 **과제 감도**에 맞춘다.
- CNN 은 **질감 편향과 지름길**을 학습한다. 벤치마크 성능은 분포가 같을 때만 의미가 있다.
- 54 블록 잔차망은 $2^{54}$ 경로의 앙상블처럼 동작하며, 기울기는 주로 **짧은 경로**로 흐른다.
- ConvNeXt 현대화에서 가장 큰 개선(+2.7%p)은 구조가 아니라 **학습 레시피**였다.
- 너비·해상도 2배는 FLOPs 4배 — 복합 스케일링은 비용 구조에 맞춰 예산을 나눈다.
