---
id: cv-image-formation
title: "빛·센서·색 — 픽셀 값은 무엇의 측정치인가"
level: core
minutes: 32
tags: ["복사측정", "센서", "ISP", "색공간", "잡음모델"]
prereq: [cv-camera-model]
summary: "픽셀은 장면의 물성이 아니라 조명·반사·센서·ISP의 합성 결과다"
---

## 1. 픽셀에 도달하기까지

$$\text{조명} \to \text{표면 반사} \to \text{렌즈} \to \text{센서 적분} \to \text{ISP} \to \text{압축} \to \text{픽셀}$$

<figure>
<svg width="680" viewBox="0 0 680 196" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cv4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="8" y="40" width="100" height="52" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="58" y="63" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">조명</text><text x="58" y="78" text-anchor="middle" font-size="10" fill="#8A4B12">색온도·세기</text><rect x="120" y="40" width="100" height="52" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="170" y="63" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">표면</text><text x="170" y="78" text-anchor="middle" font-size="10" fill="#166B3A">반사율·BRDF</text><rect x="232" y="40" width="100" height="52" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="282" y="63" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">렌즈</text><text x="282" y="78" text-anchor="middle" font-size="10" fill="#3D4A8C">블러·비네팅·왜곡</text><rect x="344" y="40" width="100" height="52" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="394" y="63" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">센서</text><text x="394" y="78" text-anchor="middle" font-size="10" fill="#8B3DBE">샷/읽기 잡음</text><rect x="456" y="40" width="100" height="52" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="506" y="63" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">ISP</text><text x="506" y="78" text-anchor="middle" font-size="10" fill="#D6455D">디모자이크·WB·감마</text><rect x="568" y="40" width="100" height="52" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="618" y="63" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">압축</text><text x="618" y="78" text-anchor="middle" font-size="10" fill="#22303C">JPEG 블록</text>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#cv4)"><path d="M108,66 H118"/><path d="M220,66 H230"/><path d="M332,66 H342"/><path d="M444,66 H454"/><path d="M556,66 H566"/></g>
<g font-size="10.5" fill="#D6455D" text-anchor="middle"><text x="58" y="116">밤 / 실내 조명</text><text x="282" y="116">다른 렌즈</text><text x="394" y="116">저조도 · 고ISO</text><text x="506" y="116">다른 폰 제조사</text><text x="618" y="116">웹 재압축</text></g>
<text x="340" y="150" text-anchor="middle" font-size="11" fill="#22303C">빨간 글씨 = 같은 "의미"의 장면을 다른 픽셀 분포로 바꾸는 도메인 시프트의 출처</text>
<text x="340" y="172" text-anchor="middle" font-size="10.5" fill="#5E6B78">인식 모델은 오른쪽 끝(픽셀)만 보지만, 실패 원인은 대부분 사슬의 중간에 있다</text>
</svg>
<figcaption>이미지 형성 사슬. 픽셀 하나에는 조명·표면·렌즈·센서·ISP·압축의 영향이 모두 곱해져 있다. 검출기가 야간이나 새 카메라에서 무너질 때, 원인을 이 사슬의 어느 고리에서 찾을지 정하면 해법(증강, 정규화, RAW 학습, 잡음 모델링)도 함께 정해진다.</figcaption>
</figure>

인식 모델은 이 사슬의 **맨 끝**만 본다. 그러나 도메인 시프트의 상당 부분은 사슬 중간(다른 조명, 다른 카메라, 다른 ISP 튜닝)에서 발생한다. 야간 데이터에서 성능이 무너지는 검출기는 "야간의 의미론"을 못 배운 것이 아니라 **입력 통계 자체가 다른 분포**를 받은 것이다.

## 2. 반사 모델

관측 밝기는 대략

$$I = \underbrace{\rho}_{\text{반사율}} \cdot \underbrace{L}_{\text{조도}} \cdot \underbrace{\max(0,\ \mathbf{n}\cdot\mathbf{l})}_{\text{기하}}$$

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cv5" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker><marker id="cv6" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="cv7" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="170" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">램버시안 (무광)</text><text x="510" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">정반사 (광택·유리·금속)</text>
<line x1="40" y1="160" x2="300" y2="160" stroke="#22303C" stroke-width="2"/><line x1="170" y1="160" x2="170" y2="60" stroke="#3D4A8C" stroke-width="1.6" marker-end="url(#cv6)"/><text x="176" y="66" font-size="10.5" fill="#3D4A8C">n</text>
<line x1="60" y1="60" x2="166" y2="156" stroke="#B7791F" stroke-width="1.8" marker-end="url(#cv5)"/><text x="56" y="54" font-size="10.5" fill="#8A4B12">빛 l</text>
<line x1="170" y1="160" x2="188" y2="154" stroke="#1F8A4C" stroke-width="1.4"/><line x1="170" y1="160" x2="199" y2="139" stroke="#1F8A4C" stroke-width="1.4"/><line x1="170" y1="160" x2="199" y2="121" stroke="#1F8A4C" stroke-width="1.4"/><line x1="170" y1="160" x2="188" y2="106" stroke="#1F8A4C" stroke-width="1.4"/><line x1="170" y1="160" x2="170" y2="100" stroke="#1F8A4C" stroke-width="1.4"/><line x1="170" y1="160" x2="152" y2="106" stroke="#1F8A4C" stroke-width="1.4"/><line x1="170" y1="160" x2="141" y2="121" stroke="#1F8A4C" stroke-width="1.4"/><line x1="170" y1="160" x2="141" y2="139" stroke="#1F8A4C" stroke-width="1.4"/><line x1="170" y1="160" x2="152" y2="154" stroke="#1F8A4C" stroke-width="1.4"/><path d="M110,160 A60,60 0 0 1 230,160" fill="none" stroke="#1F8A4C" stroke-dasharray="3 3"/>
<text x="170" y="184" text-anchor="middle" font-size="10.5" fill="#22303C">어느 방향에서 봐도 밝기 = ρ · L · max(0, n·l)</text>
<text x="170" y="200" text-anchor="middle" font-size="10" fill="#5E6B78">→ 두 카메라가 같은 점을 같은 밝기로 본다</text><line x1="380" y1="160" x2="640" y2="160" stroke="#22303C" stroke-width="2"/><line x1="510" y1="160" x2="510" y2="60" stroke="#3D4A8C" stroke-width="1.6" marker-end="url(#cv6)"/><text x="516" y="66" font-size="10.5" fill="#3D4A8C">n</text>
<line x1="400" y1="60" x2="506" y2="156" stroke="#B7791F" stroke-width="1.8" marker-end="url(#cv5)"/><text x="396" y="54" font-size="10.5" fill="#8A4B12">빛 l</text>
<line x1="514" y1="156" x2="610" y2="64" stroke="#D6455D" stroke-width="3.5" marker-end="url(#cv7)"/><line x1="510" y1="160" x2="530" y2="150" stroke="#1F8A4C" stroke-width="1.2"/><line x1="510" y1="160" x2="521" y2="141" stroke="#1F8A4C" stroke-width="1.2"/><line x1="510" y1="160" x2="510" y2="138" stroke="#1F8A4C" stroke-width="1.2"/><line x1="510" y1="160" x2="499" y2="141" stroke="#1F8A4C" stroke-width="1.2"/><line x1="510" y1="160" x2="490" y2="150" stroke="#1F8A4C" stroke-width="1.2"/><text x="590" y="58" font-size="10.5" fill="#D6455D">반사 방향에 몰림</text>
<text x="510" y="184" text-anchor="middle" font-size="10.5" fill="#22303C">보는 방향에 따라 밝기가 급변 (하이라이트)</text>
<text x="510" y="200" text-anchor="middle" font-size="10" fill="#5E6B78">→ 두 카메라가 같은 점을 다른 밝기로 본다 (스테레오 실패)</text>
</svg>
<figcaption>반사 모델의 두 극단. 램버시안 표면은 빛을 모든 방향으로 고르게 퍼뜨려 시점이 바뀌어도 밝기가 같고, 이 성질이 스테레오·광류의 "밝기 항상성" 가정을 받쳐 준다. 유리·금속·젖은 표면은 빛이 거울 반사 방향에 몰려 시점마다 밝기가 달라지므로 그 가정이 무너진다.</figcaption>
</figure>

**반사율 $\rho$(albedo)** 는 물체 고유 성질이고 나머지는 상황이다. 우리가 보통 원하는 것은 $\rho$ 인데 측정되는 것은 곱이다. 이 분해 문제를 **내재 영상 분해(intrinsic image decomposition)** 라 하며, 미지수가 방정식보다 많은 전형적 **불량조건(ill-posed)** 문제다.

**램버시안(Lambertian)** 가정 — 모든 방향으로 균등 반사 — 은 위 식의 근거지만, 금속·유리·물은 **정반사(specular)** 성분이 커서 크게 어긋난다. 스테레오 매칭이 유리창에서 실패하는 이유는 알고리즘이 아니라 이 가정의 붕괴다. 일반적으로는 **BRDF**(양방향 반사분포함수)로 입사·반사 방향의 함수를 기술한다.

## 3. 센서와 잡음

센서는 광자를 세는 장치다. 따라서 잡음은 가우시안 하나가 아니라 두 성분의 합이다.

| 성분 | 원인 | 성질 |
|---|---|---|
| **샷 노이즈** | 광자 도달의 포아송 성질 | 분산이 **신호에 비례** |
| **읽기 노이즈** | 회로 | 신호 무관, 가산 가우시안 |

$$\sigma^2(I) = a\,I + b$$

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="190" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">잡음 표준편차 σ(I)</text><text x="510" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">신호대잡음비 I / σ</text>
<line x1="70" y1="180" x2="310" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<polyline points="70,174 72,165 75,159 77,155 80,151 82,148 84,145 87,142 89,140 92,137 94,135 96,133 99,131 101,129 104,127 106,125 108,123 111,121 113,120 116,118 118,116 120,115 123,113 125,112 128,110 130,109 132,108 135,106 137,105 140,104 142,102 144,101 147,100 149,99 152,97 154,96 156,95 159,94 161,93 164,91 166,90 168,89 171,88 173,87 176,86 178,85 180,84 183,83 185,82 188,81 190,80 192,79 195,78 197,77 200,76 202,75 204,74 207,73 209,72 212,71 214,70 216,69 219,68 221,68 224,67 226,66 228,65 231,64 233,63 236,62 238,62 240,61 243,60 245,59 248,58 250,57 252,57 255,56 257,55 260,54 262,53 264,53 267,52 269,51 272,50 274,49 276,49 279,48 281,47 284,46 286,46 288,45 291,44 293,43 296,43 298,42 300,41 303,41 305,40 308,39 310,38" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<polyline points="70,130 72,130 75,130 77,130 80,130 82,130 84,130 87,130 89,130 92,130 94,130 96,130 99,130 101,130 104,130 106,130 108,130 111,130 113,130 116,130 118,130 120,130 123,130 125,130 128,130 130,130 132,130 135,130 137,130 140,130 142,130 144,130 147,130 149,130 152,130 154,130 156,130 159,130 161,130 164,130 166,130 168,130 171,130 173,130 176,130 178,130 180,130 183,130 185,130 188,130 190,130 192,130 195,130 197,130 200,130 202,130 204,130 207,130 209,130 212,130 214,130 216,130 219,130 221,130 224,130 226,130 228,130 231,130 233,130 236,130 238,130 240,130 243,130 245,130 248,130 250,130 252,130 255,130 257,130 260,130 262,130 264,130 267,130 269,130 272,130 274,130 276,130 279,130 281,130 284,130 286,130 288,130 291,130 293,130 296,130 298,130 300,130 303,130 305,130 308,130 310,130" fill="none" stroke="#9AAAB8" stroke-width="1.6" stroke-dasharray="5 3"/>
<text x="142" y="72" font-size="10.5" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">실제: √(aI + b)</text><text x="190" y="146" font-size="10.5" fill="#5E6B78">AWGN 가정: 상수</text>
<line x1="390" y1="180" x2="630" y2="180" stroke="#9AAAB8"/><line x1="390" y1="30" x2="390" y2="180" stroke="#9AAAB8"/><polyline points="392,168 395,162 397,158 400,154 402,151 404,148 407,145 409,143 412,141 414,138 416,136 419,134 421,133 424,131 426,129 428,127 431,126 433,124 436,123 438,121 440,120 443,118 445,117 448,115 450,114 452,113 455,111 457,110 460,109 462,108 464,106 467,105 469,104 472,103 474,102 476,101 479,100 481,98 484,97 486,96 488,95 491,94 493,93 496,92 498,91 500,90 503,89 505,88 508,87 510,86 512,86 515,85 517,84 520,83 522,82 524,81 527,80 529,79 532,78 534,77 536,77 539,76 541,75 544,74 546,73 548,72 551,72 553,71 556,70 558,69 560,68 563,68 565,67 568,66 570,65 572,65 575,64 577,63 580,62 582,62 584,61 587,60 589,59 592,59 594,58 596,57 599,56 601,56 604,55 606,54 608,54 611,53 613,52 616,52 618,51 620,50 623,50 625,49 628,48 630,48" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<rect x="390" y="30" width="24" height="150" fill="#FDF1F3" opacity="0.7"/><text x="402" y="50" text-anchor="middle" font-size="10" fill="#D6455D">어두운</text><text x="402" y="64" text-anchor="middle" font-size="10" fill="#D6455D">영역</text>
<text x="534" y="97" font-size="10.5" fill="#166B3A">∝ √I</text><text x="384" y="184" text-anchor="end" font-size="10" fill="#5E6B78">0</text><text x="384" y="109" text-anchor="end" font-size="10" fill="#5E6B78">4</text><text x="384" y="34" text-anchor="end" font-size="10" fill="#5E6B78">8</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="190" y="198">신호 I (0 → 1)</text><text x="510" y="198">신호 I (0 → 1)</text></g>
<text x="340" y="214" text-anchor="middle" font-size="10" fill="#9AAAB8">a = 0.02, b = 4×10⁻⁵ 로 계산한 예시</text>
</svg>
<figcaption>센서 잡음의 이종분산 구조. 밝을수록 잡음의 절대 크기(σ)는 커지지만, 신호는 그보다 빨리 커져서 SNR 은 √I 에 비례해 좋아진다. 반대로 어두운 영역은 상대적으로 훨씬 시끄럽다. "모든 픽셀에 같은 σ"를 가정한 디노이저가 저조도 RAW 에서 실패하는 이유다.</figcaption>
</figure>

이 **이종분산(heteroscedastic)** 구조가 실무를 바꾼다. 어두운 영역이 밝은 영역보다 상대적으로 훨씬 시끄럽고(SNR $\propto\sqrt{I}$), 따라서 저조도 디노이징에서 균일한 가우시안 잡음 가정은 틀린다. 학습 기반 디노이저를 AWGN(가산 백색 가우시안 잡음)으로만 훈련하면 실제 RAW 에서 성능이 나오지 않는 것이 이 때문이며, 해법은 잡음 모델을 캘리브레이션해 합성하는 **노이즈 모델링**이다.

## 4. ISP — RAW 에서 JPEG 까지

**ISP(image signal processor)** 는 센서 RAW 를 사람이 보기 좋은 sRGB 로 바꾸는 파이프라인이다.

1. 블랙레벨 보정, 잡음 제거
2. **디모자이킹**: 베이어 패턴(픽셀당 R·G·B 중 하나만 측정)에서 3채널 복원 → 즉 **컬러의 2/3 는 보간된 값**이다
3. **화이트밸런스**: 조명색 추정 후 보정
4. 컬러 매트릭스, 렌즈 셰이딩 보정
5. **감마/톤 매핑**: $I^{1/2.2}$ 류의 비선형 압축
6. 샤프닝, JPEG 압축

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="140" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">베이어 컬러 필터 배열</text>
<rect x="56" y="30" width="27" height="27" fill="#E9A3AF"/><text x="69" y="48" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="84" y="30" width="27" height="27" fill="#9FD3B3"/><text x="97" y="48" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="112" y="30" width="27" height="27" fill="#E9A3AF"/><text x="125" y="48" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="140" y="30" width="27" height="27" fill="#9FD3B3"/><text x="153" y="48" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="168" y="30" width="27" height="27" fill="#E9A3AF"/><text x="181" y="48" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="196" y="30" width="27" height="27" fill="#9FD3B3"/><text x="209" y="48" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="56" y="58" width="27" height="27" fill="#9FD3B3"/><text x="69" y="76" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="84" y="58" width="27" height="27" fill="#A9B6E6"/><text x="97" y="76" text-anchor="middle" font-size="10.5" fill="#22303C">B</text><rect x="112" y="58" width="27" height="27" fill="#9FD3B3"/><text x="125" y="76" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="140" y="58" width="27" height="27" fill="#A9B6E6"/><text x="153" y="76" text-anchor="middle" font-size="10.5" fill="#22303C">B</text><rect x="168" y="58" width="27" height="27" fill="#9FD3B3"/><text x="181" y="76" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="196" y="58" width="27" height="27" fill="#A9B6E6"/><text x="209" y="76" text-anchor="middle" font-size="10.5" fill="#22303C">B</text><rect x="56" y="86" width="27" height="27" fill="#E9A3AF"/><text x="69" y="104" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="84" y="86" width="27" height="27" fill="#9FD3B3"/><text x="97" y="104" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="112" y="86" width="27" height="27" fill="#E9A3AF"/><text x="125" y="104" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="140" y="86" width="27" height="27" fill="#9FD3B3"/><text x="153" y="104" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="168" y="86" width="27" height="27" fill="#E9A3AF"/><text x="181" y="104" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="196" y="86" width="27" height="27" fill="#9FD3B3"/><text x="209" y="104" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="56" y="114" width="27" height="27" fill="#9FD3B3"/><text x="69" y="132" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="84" y="114" width="27" height="27" fill="#A9B6E6"/><text x="97" y="132" text-anchor="middle" font-size="10.5" fill="#22303C">B</text><rect x="112" y="114" width="27" height="27" fill="#9FD3B3"/><text x="125" y="132" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="140" y="114" width="27" height="27" fill="#A9B6E6"/><text x="153" y="132" text-anchor="middle" font-size="10.5" fill="#22303C">B</text><rect x="168" y="114" width="27" height="27" fill="#9FD3B3"/><text x="181" y="132" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="196" y="114" width="27" height="27" fill="#A9B6E6"/><text x="209" y="132" text-anchor="middle" font-size="10.5" fill="#22303C">B</text><rect x="56" y="142" width="27" height="27" fill="#E9A3AF"/><text x="69" y="160" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="84" y="142" width="27" height="27" fill="#9FD3B3"/><text x="97" y="160" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="112" y="142" width="27" height="27" fill="#E9A3AF"/><text x="125" y="160" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="140" y="142" width="27" height="27" fill="#9FD3B3"/><text x="153" y="160" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="168" y="142" width="27" height="27" fill="#E9A3AF"/><text x="181" y="160" text-anchor="middle" font-size="10.5" fill="#22303C">R</text><rect x="196" y="142" width="27" height="27" fill="#9FD3B3"/><text x="209" y="160" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="56" y="170" width="27" height="27" fill="#9FD3B3"/><text x="69" y="188" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="84" y="170" width="27" height="27" fill="#A9B6E6"/><text x="97" y="188" text-anchor="middle" font-size="10.5" fill="#22303C">B</text><rect x="112" y="170" width="27" height="27" fill="#9FD3B3"/><text x="125" y="188" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="140" y="170" width="27" height="27" fill="#A9B6E6"/><text x="153" y="188" text-anchor="middle" font-size="10.5" fill="#22303C">B</text><rect x="168" y="170" width="27" height="27" fill="#9FD3B3"/><text x="181" y="188" text-anchor="middle" font-size="10.5" fill="#22303C">G</text><rect x="196" y="170" width="27" height="27" fill="#A9B6E6"/><text x="209" y="188" text-anchor="middle" font-size="10.5" fill="#22303C">B</text>
<text x="140" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">G 50% · R 25% · B 25% — 픽셀당 1색만 측정</text>
<text x="510" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">sRGB 감마 인코딩</text>
<line x1="400" y1="190" x2="620" y2="190" stroke="#9AAAB8"/><line x1="400" y1="30" x2="400" y2="190" stroke="#9AAAB8"/>
<line x1="400" y1="190" x2="620" y2="30" stroke="#C9D3DD" stroke-dasharray="4 3"/>
<polyline points="400,190 402,174 404,166 407,160 409,155 411,150 413,147 415,143 418,140 420,137 422,134 424,132 426,129 429,127 431,124 433,122 435,120 437,118 440,116 442,114 444,112 446,111 448,109 451,107 453,106 455,104 457,103 459,101 462,99 464,98 466,97 468,95 470,94 473,92 475,91 477,90 479,89 481,87 484,86 486,85 488,84 490,82 492,81 495,80 497,79 499,78 501,77 503,76 506,74 508,73 510,72 512,71 514,70 517,69 519,68 521,67 523,66 525,65 528,64 530,63 532,62 534,61 536,60 539,60 541,59 543,58 545,57 547,56 550,55 552,54 554,53 556,52 558,52 561,51 563,50 565,49 567,48 569,47 572,47 574,46 576,45 578,44 580,43 583,43 585,42 587,41 589,40 591,40 594,39 596,38 598,37 600,37 602,36 605,35 607,34 609,34 611,33 613,32 616,31 618,31 620,30" fill="none" stroke="#3D4A8C" stroke-width="2.4"/>
<circle cx="510" cy="72" r="4" fill="#D6455D"/><text x="518" y="88" font-size="10.5" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">광량 50% → 값 0.74</text>
<circle cx="447" cy="110" r="4" fill="#B7791F"/><text x="455" y="104" font-size="10.5" fill="#8A4B12" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">값 0.5 = 광량 21%</text>
<g font-size="10" fill="#5E6B78"><text x="510" y="206" text-anchor="middle">선형 광량 →</text><text x="392" y="34" text-anchor="end">1</text><text x="392" y="194" text-anchor="end">0</text></g>
</svg>
<figcaption>왼쪽: 대부분의 컬러 센서는 픽셀마다 한 가지 색만 측정하고, 나머지 두 색은 이웃에서 보간(디모자이킹)한다. 오른쪽: 저장된 sRGB 값은 광량에 대해 휘어 있다. 픽셀값 0.5 는 빛의 절반이 아니라 약 21% 이고, 반대로 빛의 절반은 0.74 로 저장된다. 그래서 두 이미지를 sRGB 그대로 평균 내면 물리적으로 맞지 않는 결과가 나온다.</figcaption>
</figure>

두 가지 함의가 있다.

- **sRGB 픽셀은 광량에 선형이 아니다.** 감마 때문이다. 노출 합성·HDR·물리 기반 복원은 반드시 **선형화 후** 수행해야 한다. 이미지를 그냥 평균 내어 밝기를 맞추는 코드가 미묘하게 틀리는 이유다.
- **JPEG 아티팩트와 샤프닝은 학습 신호가 된다.** 특정 카메라로만 수집한 데이터셋은 ISP 지문을 함께 학습하고, 다른 기기에서 무너진다.

**감마를 무시한 평균의 오차** — 검은 픽셀(0)과 흰 픽셀(1)을 반반 섞은 영역을 축소하면 물리적으로는 광량 50% 가 되어야 한다.

| 방법 | 계산 | 저장값 | 실제 광량 |
|---|---|---|---|
| sRGB 값 그대로 평균 | $(0+1)/2$ | 0.50 | **약 21%** — 너무 어둡다 |
| 선형화 → 평균 → 재인코딩 | $\text{enc}((0+1)/2)$ | 0.74 | 50% |

체크무늬·가는 선이 많은 영상을 그냥 축소하면 실제보다 어둡게 보이는 이유이며, HDR 합성·블러·노출 보정 같은 "빛을 더하는" 연산은 모두 선형 공간에서 해야 한다.

## 5. 색공간

| 공간 | 성질 | 용도 |
|---|---|---|
| **sRGB** | 기기 표준, 감마 인코딩 | 저장·표시 |
| **선형 RGB** | 광량 비례 | 물리 연산, HDR |
| **HSV** | 색상/채도/명도 분리, 원기둥 | 직관적 임계, 간단한 색 분할 |
| **CIE Lab** | **지각적 균등**에 가깝게 설계 | 색차 측정, 색 기반 손실 |

**지각적 균등(perceptually uniform)** 이란 좌표상 같은 거리가 사람 눈에 같은 정도의 색 차이로 느껴진다는 뜻이다. RGB 는 이 성질이 없어 RGB 유클리드 거리는 색 차이의 좋은 척도가 아니다. Lab 의 $\Delta E$ 를 쓰는 이유다.

**화이트밸런스(색 항등성)** 는 자체로 불량조건이다. 노란 조명 아래 흰 종이와 백색광 아래 노란 종이는 같은 스펙트럼을 낸다. 사람 시각계는 장면 통계로 이를 해소하며(그레이월드 가정 등), 이것이 "드레스 색" 착시의 근원이다.

## 6. 실무 함의

- **증강은 형성 과정을 흉내 내야 한다.** 밝기·대비·색온도·모션블러·JPEG 압축·센서 잡음 증강은 실제로 존재하는 변동을 모사하므로 잘 듣는다. 반면 수직 뒤집기는 대부분의 자연 영상에서 존재하지 않는 변환이라 오히려 해가 될 수 있다(중력 방향은 실제 정보다).
- **전처리 일관성**: 학습과 추론의 리사이즈 보간법·색공간·정규화 통계가 다르면 조용히 성능이 깎인다. 배포 사고의 흔한 원인이다.
- **RAW 로 학습할 것인가**: 저조도·HDR·의료 등에서는 ISP 이전 RAW 가 정보를 더 담고 있어 유리하다. 대신 사전학습 백본의 통계와 맞지 않는다는 대가를 치른다.

## 정리

- 픽셀 = 조명 × 반사율 × 기하 → 센서 → ISP 의 합성 결과이며, 우리가 원하는 물성은 그 안에 뒤섞여 있다.
- 센서 잡음은 **신호 비례 샷 노이즈 + 가산 읽기 노이즈**다. 균일 가우시안 가정은 저조도에서 틀린다.
- ISP 의 **감마** 때문에 sRGB 값은 광량에 선형이 아니다. 물리적 합성은 선형화 후에 해야 한다.
- 컬러의 2/3 는 디모자이킹으로 **보간된 값**이며, ISP 지문은 데이터셋 편향으로 학습된다.
- 색차는 RGB 가 아니라 **Lab** 에서 재고, 화이트밸런스는 원리적으로 불량조건이다.
- 좋은 증강이란 **실제 형성 과정에 존재하는 변동**을 모사하는 증강이다.
- 램버시안 표면은 시점과 무관하게 같은 밝기 → **밝기 항상성** 가정의 근거. 정반사는 이를 깨뜨린다.
- sRGB 값 0.5 는 광량 약 21% — **평균·블러·합성은 선형 공간에서.**
