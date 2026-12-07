---
id: cv-optical-flow
title: "광류와 추적 — 시간축 대응이라는 오래된 문제"
level: advanced
minutes: 33
tags: ["광류", "밝기항등성", "Lucas-Kanade", "RAFT", "MOT"]
prereq: [cv-filtering-scale, cv-local-features]
summary: "픽셀의 움직임 추정과 개체의 동일성 유지는 다른 문제다"
---

## 1. 광류의 정의와 그 함정

**광류(optical flow)** 는 연속 프레임 사이 픽셀의 겉보기 이동장이다. "겉보기"라는 단서가 중요하다. 광류는 실제 3D 운동의 투영(**모션 필드**)과 다를 수 있다.

- 회전하는 무늬 없는 구: 3D 운동은 있으나 광류는 0
- 정지한 물체 위를 지나가는 그림자: 3D 운동은 없으나 광류는 존재

즉 광류는 **밝기 패턴의 이동**이지 물체의 이동이 아니다. 이 구분이 실패 사례의 절반을 설명한다.

기본 가정은 **밝기 항등성(brightness constancy)** 이다.

$$I(x,y,t)=I(x+u,\,y+v,\,t+1)$$

테일러 전개로 선형화하면 광류 구속 방정식이 나온다.

$$I_x u + I_y v + I_t = 0$$

미지수 2개에 방정식 1개 — **개구 문제**가 여기서 수식으로 드러난다. 에지에서는 법선 방향 성분만 결정되고 접선 방향은 알 수 없다. 추가 가정 없이는 풀리지 않는다.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cvk" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="cvk2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="cvk3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><clipPath id="cvap"><circle cx="130" cy="125" r="70"/></clipPath></defs>
<text x="130" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">작은 창으로 본 에지</text>
<g clip-path="url(#cvap)"><rect x="40" y="40" width="200" height="200" fill="#F4F7F9"/><polygon points="40,240 240,40 240,240" fill="#3D4A8C" opacity="0.5"/></g><circle cx="130" cy="125" r="70" fill="none" stroke="#22303C" stroke-width="2"/>
<line x1="130" y1="125" x2="172" y2="125" stroke="#5E6B78" stroke-width="1.6" stroke-dasharray="4 3"/><line x1="130" y1="125" x2="130" y2="167" stroke="#5E6B78" stroke-width="1.6" stroke-dasharray="4 3"/><line x1="130" y1="125" x2="151" y2="146" stroke="#D6455D" stroke-width="2.6" marker-end="url(#cvk)"/>
<text x="130" y="214" text-anchor="middle" font-size="10.5" fill="#22303C">→, ↓, ↘ 세 움직임이 창 안에서는 똑같이 보인다</text><text x="130" y="230" text-anchor="middle" font-size="10.5" fill="#D6455D">에지에 수직인 성분(빨강)만 측정 가능</text>
<text x="490" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">(u, v) 공간의 구속</text>
<line x1="340" y1="125" x2="640" y2="125" stroke="#E1E7EC"/><line x1="490" y1="35" x2="490" y2="215" stroke="#E1E7EC"/><text x="636" y="140" font-size="10" fill="#5E6B78">u</text><text x="496" y="44" font-size="10" fill="#5E6B78">v</text>
<line x1="380" y1="200" x2="620" y2="40" stroke="#3D4A8C" stroke-width="2"/><text x="612" y="34" text-anchor="end" font-size="10.5" font-weight="700" fill="#3D4A8C">에지 픽셀: Iₓu + I_yv + Iₜ = 0</text>
<line x1="380" y1="60" x2="620" y2="170" stroke="#B7791F" stroke-width="2"/><text x="560" y="182" font-size="10.5" font-weight="700" fill="#8A4B12">다른 방향 에지</text>
<circle cx="504" cy="117" r="6" fill="#1F8A4C"/><text x="494" y="105" text-anchor="end" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">코너: 교점 = 해</text>
<text x="470" y="232" text-anchor="middle" font-size="10.5" fill="#5E6B78">그래디언트 방향이 하나면 해는 직선 위 어디든 — 둘 이상이면 교점</text>
</svg>
<figcaption>개구 문제를 두 가지로 본 것. 왼쪽: 원형 창으로 직선 에지만 보이면 에지를 따라 미끄러지는 성분은 보이지 않아, 여러 움직임이 같은 관측을 낳는다. 오른쪽: 픽셀 하나의 광류 구속식은 (u, v) 평면의 직선 하나라 해가 정해지지 않는다. 창 안에 방향이 다른 그래디언트(코너)가 있으면 여러 직선이 한 점에서 만나 움직임이 결정된다 — 이것이 "추적하기 좋은 점 = 코너"인 이유다.</figcaption>
</figure>

## 2. 고전 해법

| 방법 | 추가 가정 | 특징 |
|---|---|---|
| **Lucas-Kanade** | 작은 윈도우 안에서 흐름이 일정 | 희소, 코너에서 잘 동작, 구조 텐서 재등장 |
| **Horn-Schunck** | 흐름장이 전역적으로 매끄럽다 | 밀집, 경계에서 과평활 |
| TV-L1 | 전변동 정규화 + L1 데이터항 | 경계 보존, 이상치에 강함 |

LK 는 윈도우 내 여러 화소의 구속을 모아 $2\times2$ 정규방정식을 푸는데, 그 행렬이 바로 Harris 의 **구조 텐서**다. 그래서 "추적하기 좋은 점"은 코너이고(Shi-Tomasi 의 제목이 *Good Features to Track* 인 이유), 평탄 영역에서는 해가 불안정하다.

**큰 변위 문제**: 테일러 선형화는 작은 움직임을 전제하므로 빠른 움직임에서 깨진다. 표준 해법은 **거친-정밀(coarse-to-fine) 피라미드** — 저해상도에서 큰 움직임을 작은 움직임으로 만들어 풀고 점차 정련한다. 다만 작고 빠른 물체는 저해상도에서 사라져 버려 여전히 실패한다(피라미드의 근본 한계).

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cvl" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="30" width="180" height="120" fill="#F4F7F9" stroke="#9AAAB8"/><text x="110" y="94" text-anchor="middle" font-size="10.5" fill="#22303C">원해상도</text><text x="110" y="170" text-anchor="middle" font-size="10.5" fill="#D6455D">이동 16px — 테일러 근사 붕괴</text><rect x="260" y="60" width="90" height="60" fill="#F4F7F9" stroke="#9AAAB8"/><text x="305" y="94" text-anchor="middle" font-size="10.5" fill="#22303C">½</text><text x="305" y="170" text-anchor="middle" font-size="10.5" fill="#5E6B78">8px</text><rect x="400" y="75" width="45" height="30" fill="#F4F7F9" stroke="#9AAAB8"/><text x="422.5" y="94" text-anchor="middle" font-size="10.5" fill="#22303C">¼</text><text x="422.5" y="170" text-anchor="middle" font-size="10.5" fill="#5E6B78">4px</text><rect x="500" y="82.5" width="22.5" height="15" fill="#E7F5EC" stroke="#1F8A4C"/><text x="511.25" y="94" text-anchor="middle" font-size="10.5" fill="#22303C">⅛</text><text x="511.25" y="170" text-anchor="middle" font-size="10.5" fill="#166B3A">2px — 선형화 OK</text>
<path d="M575,190 Q330,215 110,190" fill="none" stroke="#3D4A8C" stroke-width="1.6" marker-end="url(#cvl)"/><text x="340" y="214" text-anchor="middle" font-size="10.5" fill="#3D4A8C">가장 작은 레벨에서 풀고 → 2배씩 키워 초기값으로 → 잔차만 정련</text>
<text x="560" y="44" font-size="10.5" fill="#D6455D">작고 빠른 물체는</text><text x="560" y="60" font-size="10.5" fill="#D6455D">저해상도에서 사라진다</text>
</svg>
<figcaption>거친-정밀 피라미드. 광류 구속식은 움직임이 1~2 픽셀 정도일 때만 유효한 선형 근사라, 16 픽셀 움직임은 원해상도에서 직접 풀 수 없다. 영상을 줄이면 같은 움직임이 작아지므로 가장 작은 레벨에서 먼저 풀고, 그 답을 키워 다음 레벨의 출발점으로 쓴다. 다만 축소 과정에서 지워질 만큼 작은 물체의 큰 움직임은 끝까지 잡지 못한다.</figcaption>
</figure>

## 3. 학습 기반 — RAFT 의 구조

FlowNet 이 회귀로 문을 열었고, **RAFT** 가 설계 원형을 확립했다.

1. 두 프레임의 특징 추출
2. **모든 픽셀 쌍의 상관 볼륨** 구축 (4D, 다중 스케일 풀링)
3. GRU 기반 **반복 갱신**: 현재 흐름 추정으로 상관 볼륨을 조회(lookup)하고 잔차를 더한다

RAFT 가 잘 되는 이유는 고전 최적화의 구조를 신경망으로 옮겼기 때문이다. 상관 볼륨은 데이터항, 반복 갱신은 최적화 스텝에 해당한다. 피라미드식 거친-정밀 대신 **고해상도 상관을 유지한 채 반복**하므로 작고 빠른 물체에 강하다. **가중치 공유 반복**은 파라미터를 늘리지 않고 정련 횟수를 추론 시 조절하게 해 준다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cvm" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="10" y="30" width="100" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="60" y="49" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">프레임 1, 2</text><text x="60" y="64" text-anchor="middle" font-size="10" fill="#22303C">특징 추출</text><rect x="140" y="30" width="160" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="220" y="49" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">4D 상관 볼륨</text><text x="220" y="64" text-anchor="middle" font-size="10" fill="#3D4A8C">모든 픽셀 쌍 · 4 스케일</text>
<rect x="340" y="100" width="120" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="400" y="122" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">조회 (lookup)</text><text x="400" y="137" text-anchor="middle" font-size="10" fill="#8A4B12">현재 흐름 위치 주변</text><rect x="500" y="100" width="120" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="560" y="122" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">GRU 갱신</text><text x="560" y="137" text-anchor="middle" font-size="10" fill="#166B3A">Δf 예측</text>
<rect x="400" y="20" width="120" height="40" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="460" y="44" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">흐름 f_k</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#cvm)"><path d="M110,52 H138"/><path d="M300,52 H320 V125 H338"/><path d="M460,125 H498"/><path d="M560,100 V40 H522"/><path d="M400,40 H380 V98"/></g>
<text x="590" y="74" font-size="10.5" fill="#166B3A">f_{k+1} = f_k + Δf</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#22303C">고전 최적화의 대응: 상관 볼륨 = 데이터항, 반복 갱신 = 최적화 스텝</text>
<text x="340" y="200" text-anchor="middle" font-size="10" fill="#5E6B78">가중치 공유 반복 → 추론 때 반복 횟수(예: 12 → 32)를 늘려 정확도를 더 얻을 수 있다</text>
</svg>
<figcaption>RAFT 의 구조. 모든 픽셀 쌍의 유사도를 미리 계산해 둔 상관 볼륨에서, 현재 추정한 흐름이 가리키는 위치 주변만 조회해 GRU 에 넣고 흐름의 잔차를 예측한다. 이 루프를 같은 가중치로 여러 번 돌리므로 반복 최적화와 같은 성격을 갖고, 고해상도 상관을 유지하므로 피라미드에서 사라지던 작은 물체도 놓치지 않는다.</figcaption>
</figure>

이후 트랜스포머 기반(GMFlow, FlowFormer)은 상관을 어텐션으로 대체하고, 가림 영역에서 전역 매칭의 이점을 얻는다.

학습 데이터는 대부분 **합성**(FlyingChairs, Sintel)이다. 실제 광류 정답을 사람이 라벨링할 수 없기 때문이다. 이 때문에 sim-to-real 격차가 이 분야의 상시 과제이며, 사전학습 후 실제 데이터로 자기지도 파인튜닝하는 관행이 있다.

## 4. 가림과 신뢰도

가려진 픽셀은 대응이 **존재하지 않는다**. 흐름을 억지로 내면 틀린 값이 된다. 표준 검사는 **전후방 일관성(forward-backward consistency)** 이다.

$$\|\mathbf{f}_{t\to t+1}(\mathbf{x}) + \mathbf{f}_{t+1\to t}(\mathbf{x}+\mathbf{f})\| < \tau$$

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cvn" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="cvn2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">보이는 점: 왕복 후 제자리</text><text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">가려지는 점: 돌아오지 못함</text>
<rect x="30" y="40" width="120" height="110" fill="#F4F7F9" stroke="#9AAAB8"/><rect x="190" y="40" width="120" height="110" fill="#F4F7F9" stroke="#9AAAB8"/><text x="90" y="165" text-anchor="middle" font-size="10.5" fill="#5E6B78">프레임 t</text><text x="250" y="165" text-anchor="middle" font-size="10.5" fill="#5E6B78">프레임 t+1</text>

<circle cx="80" cy="90" r="5" fill="#22303C"/><path d="M85,86 Q160,60 226,88" fill="none" stroke="#3D4A8C" stroke-width="1.8" marker-end="url(#cvn)"/>
<path d="M226,96 Q160,120 86,96" fill="none" stroke="#B7791F" stroke-width="1.8" marker-end="url(#cvn2)"/><circle cx="80" cy="90" r="4" fill="none" stroke="#B7791F" stroke-width="2"/><rect x="370" y="40" width="120" height="110" fill="#F4F7F9" stroke="#9AAAB8"/><rect x="530" y="40" width="120" height="110" fill="#F4F7F9" stroke="#9AAAB8"/><text x="430" y="165" text-anchor="middle" font-size="10.5" fill="#5E6B78">프레임 t</text><text x="590" y="165" text-anchor="middle" font-size="10.5" fill="#5E6B78">프레임 t+1</text>
<rect x="550" y="60" width="50" height="80" fill="#3D4A8C" opacity="0.25"/><text x="575" y="104" text-anchor="middle" font-size="9.5" fill="#3D4A8C">가리는 물체</text>
<circle cx="420" cy="90" r="5" fill="#22303C"/><path d="M425,86 Q500,60 566,88" fill="none" stroke="#3D4A8C" stroke-width="1.8" marker-end="url(#cvn)"/>
<path d="M566,96 Q500,140 450,124" fill="none" stroke="#B7791F" stroke-width="1.8" marker-end="url(#cvn2)"/><circle cx="450" cy="126" r="4" fill="none" stroke="#B7791F" stroke-width="2"/>
<g font-size="10.5"><text x="20" y="190" fill="#3D4A8C">파랑: 정방향 흐름 f(t→t+1)</text><text x="230" y="190" fill="#8A4B12">주황: 그 지점에서의 역방향 흐름 f(t+1→t)</text><text x="520" y="190" fill="#D6455D">어긋남 &gt; τ → 마스크</text></g>
</svg>
<figcaption>전후방 일관성 검사. 정방향 흐름으로 다음 프레임에 간 뒤 그 지점의 역방향 흐름으로 되돌아왔을 때, 보이는 점은 원래 자리로 돌아오지만 다음 프레임에서 가려진 점은 대응이 없으므로 엉뚱한 곳으로 간다. 이 어긋남이 큰 픽셀을 마스킹해야 흐름을 이용한 전파·보간·시간 일관성 손실이 틀린 대응을 학습하지 않는다.</figcaption>
</figure>

두 방향 흐름을 따라갔다 돌아왔을 때 제자리가 아니면 가림이나 실패로 판정한다. 흐름을 이용하는 모든 하위 과제(비디오 분할 전파, 프레임 보간, 시간적 일관성 손실)는 이 마스킹 없이는 오차가 전파된다. **흐름을 쓸 때 신뢰도 마스크를 함께 쓰지 않는 것은 흔한 설계 결함이다.**

## 5. 다중 객체 추적

추적은 광류와 다른 문제다. 광류는 픽셀 대응, 추적은 **개체 동일성(identity)** 유지다. 프레임 간 큰 간격, 완전한 가림 후 재등장, 유사 외형 개체 구분이 요구된다.

지배적 패러다임은 **검출 기반 추적(tracking-by-detection)** 이다.

1. 프레임마다 검출
2. 기존 트랙과 새 검출을 **연관(association)**
3. 트랙 생성·유지·소멸 관리

연관 비용은 보통 두 축이다.

- **모션**: 칼만 필터로 예측한 위치와의 IoU 또는 마할라노비스 거리
- **외형(Re-ID)**: 외형 임베딩의 코사인 유사도

**SORT** 는 칼만 + IoU + 헝가리 매칭만으로 놀랍도록 강하다. **DeepSORT** 는 Re-ID 를 추가해 가림 후 재식별을 개선했다. **ByteTrack** 의 통찰이 특히 실용적이다 — 낮은 점수 검출을 버리지 말고 **2단계로 다시 매칭**하라. 가려진 물체는 점수가 낮을 뿐 실제로 거기 있다. 아키텍처 변경 없이 연관 전략만 바꿔 큰 개선을 얻은 사례다.

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="60" y1="150" x2="600" y2="150" stroke="#9AAAB8"/>
<line x1="60" y1="84" x2="600" y2="84" stroke="#D6455D" stroke-dasharray="5 3"/><text x="604" y="88" font-size="10.5" fill="#D6455D">높은 임계 0.6</text>
<rect x="238" y="30" width="192" height="120" fill="#F3E9FB" opacity="0.5"/><text x="334" y="44" text-anchor="middle" font-size="10.5" fill="#8B3DBE">다른 사람에게 일부 가려짐</text>
<polyline points="70,49 118,51 166,53 214,84 262,104 310,116 358,112 406,90 454,55 502,50 550,48" fill="none" stroke="#3D4A8C" stroke-width="2"/><circle cx="70" cy="49" r="4" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="118" cy="51" r="4" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="166" cy="53" r="4" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="214" cy="84" r="4" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="262" cy="104" r="4" fill="#FFF" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="310" cy="116" r="4" fill="#FFF" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="358" cy="112" r="4" fill="#FFF" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="406" cy="90" r="4" fill="#FFF" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="454" cy="55" r="4" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="502" cy="50" r="4" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.6"/><circle cx="550" cy="48" r="4" fill="#3D4A8C" stroke="#3D4A8C" stroke-width="1.6"/>
<text x="70" y="39" font-size="10.5" fill="#3D4A8C">검출 점수</text>
<text x="56" y="186" text-anchor="end" font-size="10" font-weight="700" fill="#D6455D"></text><text x="60" y="172" font-size="10.5" font-weight="700" fill="#D6455D">SORT/DeepSORT: 높은 점수만 연관</text><rect x="50" y="176" width="40" height="16" rx="3" fill="#D6455D" opacity="0.8"/><text x="70" y="188" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="98" y="176" width="40" height="16" rx="3" fill="#D6455D" opacity="0.8"/><text x="118" y="188" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="146" y="176" width="40" height="16" rx="3" fill="#D6455D" opacity="0.8"/><text x="166" y="188" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="194" y="176" width="40" height="16" rx="3" fill="#D6455D" opacity="0.8"/><text x="214" y="188" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="434" y="176" width="40" height="16" rx="3" fill="#D6455D" opacity="0.45"/><text x="454" y="188" text-anchor="middle" font-size="9.5" fill="#FFF">ID 12</text><rect x="482" y="176" width="40" height="16" rx="3" fill="#D6455D" opacity="0.45"/><text x="502" y="188" text-anchor="middle" font-size="9.5" fill="#FFF">ID 12</text><rect x="530" y="176" width="40" height="16" rx="3" fill="#D6455D" opacity="0.45"/><text x="550" y="188" text-anchor="middle" font-size="9.5" fill="#FFF">ID 12</text><text x="56" y="220" text-anchor="end" font-size="10" font-weight="700" fill="#1F8A4C"></text><text x="60" y="206" font-size="10.5" font-weight="700" fill="#1F8A4C">ByteTrack: 낮은 점수도 2차 연관</text><rect x="50" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="70" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="98" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="118" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="146" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="166" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="194" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="214" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="242" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="262" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="290" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="310" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="338" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="358" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="386" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="406" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="434" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="454" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="482" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="502" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text><rect x="530" y="210" width="40" height="16" rx="3" fill="#1F8A4C" opacity="0.8"/><text x="550" y="222" text-anchor="middle" font-size="9.5" fill="#FFF">ID 7</text>
</svg>
<figcaption>ByteTrack 의 핵심 관찰. 가려지는 동안 검출 점수는 떨어질 뿐 물체는 여전히 그 자리에 있다. 높은 점수 검출만 연관에 쓰면(SORT 계열) 트랙이 끊기고, 다시 나타났을 때 새 번호(ID 12)가 붙어 신원이 바뀐다. ByteTrack 은 높은 점수로 먼저 연관한 뒤 남은 트랙을 낮은 점수 검출과 한 번 더 연관해, 같은 검출기로도 신원을 유지한다.</figcaption>
</figure>

평가 지표도 알아야 한다. **MOTA** 는 검출 오류에 지배되어 id 전환에 둔감하고, **IDF1** 은 신원 일관성을, **HOTA** 는 검출과 연관을 균형 있게 분해해 최근 표준이 되었다. 어떤 지표를 보느냐에 따라 방법의 순위가 바뀐다.

## 정리

- 광류는 **밝기 패턴의 이동**이지 3D 운동의 투영이 아니다. 그림자·무텍스처가 반례다.
- 광류 구속식은 미지수 2·식 1 → **개구 문제**. LK(국소 일정)와 HS(전역 평활)는 서로 다른 추가 가정이다.
- RAFT 는 **상관 볼륨 + 반복 갱신**으로 고전 최적화 구조를 신경망에 옮겼고, 피라미드의 한계를 우회한다.
- 가림 영역 처리에는 **전후방 일관성** 마스크가 필수다.
- 추적은 픽셀 대응이 아니라 **신원 유지** 문제이며, 검출 기반 추적에서는 **연관 전략**이 성능을 좌우한다(ByteTrack).
- MOTA/IDF1/**HOTA** 는 다른 것을 재며, 지표 선택이 결론을 바꾼다.
- (u, v) 평면에서 픽셀 하나의 구속은 **직선**, 코너에서는 여러 직선의 **교점**이 해가 된다.
- 가려지는 동안 점수가 떨어진 검출을 2차로 연관하면 **ID 전환**을 막을 수 있다(ByteTrack).
