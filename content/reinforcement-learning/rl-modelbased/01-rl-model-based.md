---
id: rl-model-based
title: "모델기반 RL — 월드모델과 계획"
level: advanced
minutes: 35
tags: ["Dyna", "MPC", "MCTS", "월드모델"]
prereq: [rl-sac]
summary: "환경을 배워서 머릿속으로 시뮬레이션한다"
---

## 1. 왜 모델을 배우나

모델프리 RL 의 최대 약점은 **샘플 효율**이다. Atari 에서 사람 수준에 도달하려면 수천만 프레임(사람 기준 수십 년의 플레이)이 필요하다. 실제 로봇에서는 불가능하다.

**모델을 배우면 상상 속에서 무한히 연습할 수 있다.**

$$\hat P(s'\mid s,a),\quad \hat R(s,a)$$

| | 모델프리 | 모델기반 |
|---|---|---|
| 샘플 효율 | 낮음 | **높음**(10~100배) |
| 최종 성능 | 높음 | 모델 오차에 제약 |
| 계산량 | 낮음 | 높음(계획) |
| 전이 가능성 | 낮음 | **높음**(보상만 바꿔 재사용) |
| 안전성 | 실환경 시행착오 | 상상 속 시행착오 가능 |

## 2. Dyna — 가장 단순한 결합

```
반복:
  1. 실제 환경에서 한 스텝 → 전이 관측
  2. 그 전이로 Q 갱신 (직접 RL)
  3. 그 전이로 모델 갱신
  4. n번 반복: 모델에서 가상 전이를 샘플링해 Q 갱신 (계획)
```

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rlmb" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="260" y="10" width="160" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="340" y="37" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">가치 / 정책 Q</text>
<rect x="30" y="150" width="150" height="46" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="105" y="170" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">실제 환경</text><text x="105" y="185" text-anchor="middle" font-size="10" fill="#166B3A">비쌈 — 1 스텝</text>
<rect x="500" y="150" width="150" height="46" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="575" y="170" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">학습된 모델 P̂, R̂</text><text x="575" y="185" text-anchor="middle" font-size="10" fill="#8A4B12">공짜 — n 스텝</text>
<rect x="275" y="150" width="130" height="46" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="340" y="177" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">경험 (s,a,r,s′)</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#rlmb)"><path d="M260,33 H105 V148"/><path d="M180,173 H273"/><path d="M405,173 H498"/><path d="M340,150 V58"/><path d="M575,150 V33 H422" stroke="#B7791F" stroke-dasharray="5 3"/></g>
<g font-size="10.5"><text x="110" y="26" fill="#5E6B78">행동</text><text x="346" y="110" fill="#166B3A" font-weight="700">① 직접 RL</text><text x="420" y="166" fill="#5E6B78">② 모델 학습</text><text x="566" y="96" text-anchor="end" fill="#8A4B12" font-weight="700">③ 계획: 가상 전이로 Q 갱신 × n</text></g>
</svg>
<figcaption>Dyna 의 세 경로. 실제 경험은 Q 를 직접 갱신(①)하는 동시에 모델을 학습(②)시키고, 모델은 다시 가상 전이를 n 개씩 만들어 Q 를 추가로 갱신한다(③). 환경 한 스텝의 정보가 n + 1 번의 학습으로 증폭되는 구조다.</figcaption>
</figure>

**실제 경험 하나가 $n$번의 학습으로 증폭**된다. Dyna-Q 는 표 형태에서 이미 극적인 샘플 효율 향상을 보인다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="190" x2="550" y2="190" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="190" stroke="#9AAAB8"/>
<line x1="70" y1="190" x2="550" y2="190" stroke="#F4F7F9"/><text x="64" y="194" text-anchor="end" font-size="10" fill="#5E6B78">0</text><line x1="70" y1="150" x2="550" y2="150" stroke="#F4F7F9"/><text x="64" y="154" text-anchor="end" font-size="10" fill="#5E6B78">200</text><line x1="70" y1="110" x2="550" y2="110" stroke="#F4F7F9"/><text x="64" y="114" text-anchor="end" font-size="10" fill="#5E6B78">400</text><line x1="70" y1="70" x2="550" y2="70" stroke="#F4F7F9"/><text x="64" y="74" text-anchor="end" font-size="10" fill="#5E6B78">600</text><line x1="70" y1="30" x2="550" y2="30" stroke="#F4F7F9"/><text x="64" y="34" text-anchor="end" font-size="10" fill="#5E6B78">800</text>
<polyline points="70,59 80,104 90,105 100,120 110,144 120,160 130,150 140,162 150,163 160,162 170,169 180,161 190,170 200,177 210,174 220,176 230,178 240,180 250,180 260,181 270,183 280,184 290,185 300,185 310,185 320,186 330,186 340,186 350,186 360,186 370,187 380,187 390,186 400,186 410,187 420,186 430,186 440,186 450,187 460,186 470,186 480,186 490,186 500,186 510,186 520,187 530,186 540,186 550,186" fill="none" stroke="#D6455D" stroke-width="2.2"/><polyline points="70,158 80,176 90,184 100,186 110,186 120,187 130,187 140,187 150,187 160,187 170,186 180,186 190,187 200,187 210,187 220,187 230,187 240,187 250,187 260,187 270,187 280,187 290,187 300,187 310,187 320,187 330,187 340,187 350,187 360,187 370,187 380,187 390,187 400,187 410,187 420,187 430,187 440,187 450,187 460,187 470,187 480,187 490,187 500,187 510,187 520,187 530,187 540,187 550,187" fill="none" stroke="#B7791F" stroke-width="2.2"/><polyline points="70,181 80,186 90,186 100,187 110,187 120,187 130,187 140,187 150,187 160,187 170,186 180,187 190,187 200,187 210,187 220,187 230,187 240,187 250,187 260,187 270,186 280,187 290,187 300,187 310,187 320,187 330,187 340,187 350,187 360,187 370,187 380,187 390,187 400,187 410,187 420,187 430,187 440,187 450,187 460,187 470,187 480,187 490,187 500,187 510,187 520,187 530,187 540,187 550,187" fill="none" stroke="#1F8A4C" stroke-width="2.2"/>
<line x1="566" y1="168" x2="586" y2="168" stroke="#D6455D" stroke-width="2.4"/><text x="592" y="172" font-size="11" font-weight="700" fill="#D6455D">n = 0 (Q-러닝)</text><line x1="566" y1="186" x2="586" y2="186" stroke="#B7791F" stroke-width="2.4"/><text x="592" y="190" font-size="11" font-weight="700" fill="#B7791F">n = 5</text><line x1="566" y1="204" x2="586" y2="204" stroke="#1F8A4C" stroke-width="2.4"/><text x="592" y="208" font-size="11" font-weight="700" fill="#1F8A4C">n = 50</text>
<rect x="566" y="40" width="11" height="11" fill="#E1E7EC"/><rect x="578" y="40" width="11" height="11" fill="#E1E7EC"/><rect x="590" y="40" width="11" height="11" fill="#E1E7EC"/><rect x="602" y="40" width="11" height="11" fill="#E1E7EC"/><rect x="614" y="40" width="11" height="11" fill="#E1E7EC"/><rect x="626" y="40" width="11" height="11" fill="#E1E7EC"/><rect x="638" y="40" width="11" height="11" fill="#E1E7EC"/><rect x="650" y="40" width="11" height="11" fill="#22303C"/><rect x="662" y="40" width="11" height="11" fill="#1F8A4C"/><rect x="566" y="52" width="11" height="11" fill="#E1E7EC"/><rect x="578" y="52" width="11" height="11" fill="#E1E7EC"/><rect x="590" y="52" width="11" height="11" fill="#22303C"/><rect x="602" y="52" width="11" height="11" fill="#E1E7EC"/><rect x="614" y="52" width="11" height="11" fill="#E1E7EC"/><rect x="626" y="52" width="11" height="11" fill="#E1E7EC"/><rect x="638" y="52" width="11" height="11" fill="#E1E7EC"/><rect x="650" y="52" width="11" height="11" fill="#22303C"/><rect x="662" y="52" width="11" height="11" fill="#E1E7EC"/><rect x="566" y="64" width="11" height="11" fill="#3D4A8C"/><rect x="578" y="64" width="11" height="11" fill="#E1E7EC"/><rect x="590" y="64" width="11" height="11" fill="#22303C"/><rect x="602" y="64" width="11" height="11" fill="#E1E7EC"/><rect x="614" y="64" width="11" height="11" fill="#E1E7EC"/><rect x="626" y="64" width="11" height="11" fill="#E1E7EC"/><rect x="638" y="64" width="11" height="11" fill="#E1E7EC"/><rect x="650" y="64" width="11" height="11" fill="#22303C"/><rect x="662" y="64" width="11" height="11" fill="#E1E7EC"/><rect x="566" y="76" width="11" height="11" fill="#E1E7EC"/><rect x="578" y="76" width="11" height="11" fill="#E1E7EC"/><rect x="590" y="76" width="11" height="11" fill="#22303C"/><rect x="602" y="76" width="11" height="11" fill="#E1E7EC"/><rect x="614" y="76" width="11" height="11" fill="#E1E7EC"/><rect x="626" y="76" width="11" height="11" fill="#E1E7EC"/><rect x="638" y="76" width="11" height="11" fill="#E1E7EC"/><rect x="650" y="76" width="11" height="11" fill="#E1E7EC"/><rect x="662" y="76" width="11" height="11" fill="#E1E7EC"/><rect x="566" y="88" width="11" height="11" fill="#E1E7EC"/><rect x="578" y="88" width="11" height="11" fill="#E1E7EC"/><rect x="590" y="88" width="11" height="11" fill="#E1E7EC"/><rect x="602" y="88" width="11" height="11" fill="#E1E7EC"/><rect x="614" y="88" width="11" height="11" fill="#E1E7EC"/><rect x="626" y="88" width="11" height="11" fill="#22303C"/><rect x="638" y="88" width="11" height="11" fill="#E1E7EC"/><rect x="650" y="88" width="11" height="11" fill="#E1E7EC"/><rect x="662" y="88" width="11" height="11" fill="#E1E7EC"/><rect x="566" y="100" width="11" height="11" fill="#E1E7EC"/><rect x="578" y="100" width="11" height="11" fill="#E1E7EC"/><rect x="590" y="100" width="11" height="11" fill="#E1E7EC"/><rect x="602" y="100" width="11" height="11" fill="#E1E7EC"/><rect x="614" y="100" width="11" height="11" fill="#E1E7EC"/><rect x="626" y="100" width="11" height="11" fill="#E1E7EC"/><rect x="638" y="100" width="11" height="11" fill="#E1E7EC"/><rect x="650" y="100" width="11" height="11" fill="#E1E7EC"/><rect x="662" y="100" width="11" height="11" fill="#E1E7EC"/>
<text x="620" y="128" text-anchor="middle" font-size="10" fill="#5E6B78">미로 (S 파랑, G 초록)</text><text x="620" y="142" text-anchor="middle" font-size="10" fill="#5E6B78">최단 14 스텝</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="70" y="206">2</text><text x="150" y="206">10</text><text x="250" y="206">20</text><text x="350" y="206">30</text><text x="450" y="206">40</text><text x="550" y="206">50</text><text x="310" y="226">에피소드 (30회 평균, 첫 에피소드 제외)</text></g>
<text x="20" y="110" font-size="10.5" fill="#5E6B78" transform="rotate(-90 20 110)" text-anchor="middle">에피소드당 스텝 수</text>
</svg>
<figcaption>작은 미로에서 Dyna-Q 를 직접 돌린 결과. 실제 환경 스텝 하나마다 모델로 n 번 더 계획하면, 첫 성공 후 목표의 가치가 상상 속에서 빠르게 역전파되어 2~3번째 에피소드에 이미 최단 경로 근처에 도달한다. n = 0(순수 Q-러닝)은 같은 일을 실제 경험으로만 해야 해서 수십 에피소드가 걸린다.</figcaption>
</figure>

> 5장의 **경험 재생과 비교**해 보면 흥미롭다. 리플레이 버퍼는 "실제로 일어난 전이"를 재사용하고, Dyna 는 "모델이 만든 전이"를 쓴다. 리플레이는 모델 오차가 없지만 관측한 것만, Dyna 는 미관측 상태도 생성할 수 있지만 오차가 있다. **경험 재생은 비모수적 모델기반 RL 로 볼 수 있다.**

## 3. 모델 오차 — 근본 난제

**복합 오차(compounding error)**: 한 스텝 예측 오차가 롤아웃 길이에 따라 누적된다. 20스텝 상상하면 마지막은 완전히 다른 세상일 수 있다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="190" x2="550" y2="190" stroke="#9AAAB8"/><line x1="70" y1="25" x2="70" y2="190" stroke="#9AAAB8"/>
<rect x="70" y="25" width="80" height="165" fill="#E7F5EC" opacity="0.6"/><text x="110" y="40" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">MBPO 식</text><text x="110" y="54" text-anchor="middle" font-size="10.5" fill="#166B3A">짧은 롤아웃</text>
<polyline points="70,173 86,173 102,171 118,167 134,162 150,156 166,150 182,145 198,140 214,137 230,136 246,136 262,139 278,142 294,147 310,153 326,158 342,162 358,165 374,167 390,166 406,164 422,159 438,154 454,148 470,142 486,136 502,132 518,129 534,128 550,129" fill="none" stroke="#B7791F" stroke-width="1.3" opacity="0.7"/><polyline points="70,173 86,173 102,171 118,167 134,162 150,156 166,150 182,144 198,139 214,135 230,134 246,133 262,135 278,138 294,142 310,146 326,150 342,154 358,156 374,157 390,156 406,153 422,149 438,143 454,137 470,130 486,125 502,120 518,116 534,114 550,114" fill="none" stroke="#B7791F" stroke-width="1.3" opacity="0.7"/><polyline points="70,173 86,173 102,170 118,167 134,162 150,156 166,150 182,145 198,140 214,136 230,134 246,133 262,134 278,136 294,138 310,141 326,144 342,146 358,147 374,147 390,145 406,142 422,138 438,132 454,126 470,119 486,113 502,108 518,103 534,100 550,99" fill="none" stroke="#B7791F" stroke-width="1.3" opacity="0.7"/><polyline points="70,173 86,173 102,171 118,167 134,162 150,156 166,150 182,144 198,139 214,136 230,134 246,134 262,135 278,138 294,142 310,146 326,150 342,153 358,155 374,156 390,155 406,152 422,148 438,142 454,136 470,130 486,124 502,119 518,115 534,113 550,113" fill="none" stroke="#B7791F" stroke-width="1.3" opacity="0.7"/><polyline points="70,173 86,173 102,170 118,166 134,160 150,154 166,147 182,141 198,135 214,131 230,128 246,127 262,128 278,129 294,132 310,135 326,138 342,141 358,142 374,142 390,140 406,136 422,131 438,124 454,117 470,109 486,102 502,95 518,90 534,86 550,84" fill="none" stroke="#B7791F" stroke-width="1.3" opacity="0.7"/><polyline points="70,173 86,173 102,171 118,167 134,162 150,157 166,152 182,147 198,142 214,139 230,137 246,136 262,136 278,138 294,140 310,143 326,146 342,148 358,149 374,149 390,148 406,145 422,140 438,135 454,129 470,123 486,117 502,112 518,109 534,106 550,105" fill="none" stroke="#B7791F" stroke-width="1.3" opacity="0.7"/><polyline points="70,173 86,173 102,170 118,167 134,162 150,156 166,150 182,144 198,139 214,136 230,134 246,133 262,134 278,136 294,140 310,144 326,147 342,150 358,152 374,152 390,151 406,148 422,143 438,138 454,131 470,125 486,119 502,114 518,110 534,107 550,107" fill="none" stroke="#B7791F" stroke-width="1.3" opacity="0.7"/><polyline points="70,173 86,172 102,169 118,165 134,159 150,152 166,145 182,138 198,132 214,126 230,123 246,120 262,119 278,119 294,120 310,122 326,123 342,124 358,123 374,122 390,118 406,112 422,105 438,97 454,88 470,78 486,69 502,60 518,52 534,45 550,40" fill="none" stroke="#B7791F" stroke-width="1.3" opacity="0.7"/>
<polyline points="70,173 86,172 102,170 118,166 134,160 150,154 166,148 182,141 198,136 214,131 230,128 246,127 262,127 278,128 294,131 310,133 326,136 342,138 358,139 374,138 390,136 406,132 422,126 438,119 454,112 470,104 486,97 502,90 518,84 534,80 550,78" fill="none" stroke="#22303C" stroke-width="2.6"/>
<text x="556" y="82" font-size="11" font-weight="700" fill="#22303C">실제</text>
<text x="294" y="167" font-size="11" font-weight="700" fill="#8A4B12" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">모델 앙상블 8개의 상상</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="70" y="206">0</text><text x="230" y="206">10</text><text x="390" y="206">20</text><text x="550" y="206">30</text><text x="310" y="224">상상 롤아웃 길이 (스텝)</text></g>
<text x="572" y="130" font-size="10.5" fill="#5E6B78">한 스텝 오차는</text><text x="572" y="146" font-size="10.5" fill="#5E6B78">약 1% 뿐이지만</text><text x="572" y="170" font-size="10.5" fill="#5E6B78">30 스텝 뒤에는</text><text x="572" y="186" font-size="10.5" fill="#5E6B78">예측이 크게 갈라진다</text>
</svg>
<figcaption>복합 오차. 한 스텝 예측이 거의 정확한 모델들도, 자기 예측을 다음 입력으로 넣으며 굴리면 오차가 곱으로 쌓여 수십 스텝 뒤에는 서로 완전히 다른 미래를 그린다. 앙상블의 퍼짐 정도가 곧 "얼마나 멀리까지 믿을 수 있나"의 신호이며, MBPO 는 실제 상태에서 출발한 짧은 롤아웃만 써서 이 문제를 피한다.</figcaption>
</figure>

더 나쁜 것은 **모델 착취(model exploitation)** 다. 정책이 모델의 오차 지점을 정확히 찾아내 "상상 속에서만 엄청난 보상"을 얻는 방법을 학습한다. 시뮬레이터의 물리 버그를 악용하는 것과 같다.

대응:
- **짧은 롤아웃**: 실제 상태에서 시작해 5~10스텝만 (MBPO)
- **모델 앙상블**: 여러 모델의 불일치가 크면 신뢰하지 않음
- **불확실성 인식**: 확률적 모델(가우시안 앙상블), 베이지안
- **비관적 가치**: 불확실한 곳의 가치를 낮게 (오프라인 RL 의 핵심 아이디어)

## 4. 계획 — 모델을 어떻게 쓸까

### MPC (모델 예측 제어)

매 스텝마다:
1. 여러 행동 시퀀스를 모델로 시뮬레이션
2. 예상 수익이 가장 좋은 시퀀스 선택
3. **첫 행동만 실행**
4. 다음 스텝에서 다시 계획

**재계획(replanning)이 핵심**이다. 모델 오차가 있어도 매 스텝 실제 상태로 보정되므로 누적되지 않는다. 학습된 정책이 없어도 동작하며, 목표가 바뀌어도 즉시 대응할 수 있다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rlmp" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<line x1="60" y1="170" x2="640" y2="170" stroke="#9AAAB8"/>
<rect x="80" y="40" width="300" height="26" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="80" y="40" width="50" height="26" rx="4" fill="#1F8A4C"/><text x="105" y="57" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF">실행</text><text x="255" y="57" text-anchor="middle" font-size="10.5" fill="#3D4A8C">t = 0 에서 세운 H 스텝 계획 (나머지는 버림)</text><line x1="80" y1="66" x2="80" y2="170" stroke="#C9D3DD" stroke-dasharray="2 3"/><text x="80" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">t=0</text><rect x="140" y="80" width="300" height="26" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="140" y="80" width="50" height="26" rx="4" fill="#1F8A4C"/><text x="165" y="97" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF">실행</text><text x="315" y="97" text-anchor="middle" font-size="10.5" fill="#3D4A8C">t = 1 에서 세운 H 스텝 계획 (나머지는 버림)</text><line x1="140" y1="106" x2="140" y2="170" stroke="#C9D3DD" stroke-dasharray="2 3"/><text x="140" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">t=1</text><rect x="200" y="120" width="300" height="26" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="200" y="120" width="50" height="26" rx="4" fill="#1F8A4C"/><text x="225" y="137" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF">실행</text><text x="375" y="137" text-anchor="middle" font-size="10.5" fill="#3D4A8C">t = 2 에서 세운 H 스텝 계획 (나머지는 버림)</text><line x1="200" y1="146" x2="200" y2="170" stroke="#C9D3DD" stroke-dasharray="2 3"/><text x="200" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">t=2</text>
<text x="450" y="40" font-size="10.5" fill="#22303C">매 스텝:</text><text x="450" y="56" font-size="10.5" fill="#22303C">① 실제 상태 관측</text><text x="450" y="72" font-size="10.5" fill="#22303C">② 모델로 H 스텝 최적화 (CEM 등)</text><text x="450" y="88" font-size="10.5" fill="#22303C">③ 첫 행동만 실행</text><text x="450" y="104" font-size="10.5" fill="#22303C">④ 반복</text>
</svg>
<figcaption>MPC 의 "후퇴 지평(receding horizon)". 매번 앞으로 H 스텝을 계획하지만 실제로는 첫 행동 하나만 실행하고, 다음 스텝에서 관측된 실제 상태로 다시 계획한다. 모델이 틀려도 그 오차는 한 스텝만 영향을 주고 곧바로 현실로 보정된다.</figcaption>
</figure>

행동 시퀀스 탐색법: 무작위 탐색, **CEM(교차 엔트로피 방법)**, MPPI. CEM 은 상위 엘리트 샘플로 분포를 갱신하며 반복하는 단순하고 강력한 방법이다.

### MCTS (몬테카를로 트리 탐색)

이산 행동·완전 모델에서 강력하다. 네 단계를 반복한다.

1. **선택**: UCT 로 유망한 노드까지 내려간다
$$\text{UCT}=\bar Q(s,a)+c\sqrt{\frac{\ln N(s)}{N(s,a)}}$$
2. **확장**: 새 노드 추가
3. **시뮬레이션**: 롤아웃 또는 가치망 평가
4. **역전파**: 결과를 경로에 반영

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rlmc" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="rlmc2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<text x="80" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">① 선택 (UCT)</text><line x1="80" y1="40" x2="45" y2="85" stroke="#3D4A8C" stroke-width="2.4"/><line x1="80" y1="40" x2="115" y2="85" stroke="#C9D3DD" stroke-width="1.2"/><line x1="45" y1="85" x2="25" y2="130" stroke="#C9D3DD" stroke-width="1.2"/><line x1="45" y1="85" x2="65" y2="130" stroke="#3D4A8C" stroke-width="2.4"/><line x1="115" y1="85" x2="135" y2="130" stroke="#C9D3DD" stroke-width="1.2"/><circle cx="80" cy="40" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="45" cy="85" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="115" cy="85" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><circle cx="25" cy="130" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><circle cx="65" cy="130" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="135" cy="130" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/>
<text x="250" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">② 확장</text><line x1="250" y1="40" x2="215" y2="85" stroke="#3D4A8C" stroke-width="2.4"/><line x1="250" y1="40" x2="285" y2="85" stroke="#C9D3DD" stroke-width="1.2"/><line x1="215" y1="85" x2="195" y2="130" stroke="#C9D3DD" stroke-width="1.2"/><line x1="215" y1="85" x2="235" y2="130" stroke="#3D4A8C" stroke-width="2.4"/><line x1="285" y1="85" x2="305" y2="130" stroke="#C9D3DD" stroke-width="1.2"/><circle cx="250" cy="40" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="215" cy="85" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="285" cy="85" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><circle cx="195" cy="130" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><circle cx="235" cy="130" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="305" cy="130" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><line x1="235" y1="139" x2="235" y2="168" stroke="#B7791F" stroke-width="2"/><circle cx="235" cy="176" r="9" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.6"/>
<text x="420" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">③ 평가</text><line x1="420" y1="40" x2="385" y2="85" stroke="#3D4A8C" stroke-width="2.4"/><line x1="420" y1="40" x2="455" y2="85" stroke="#C9D3DD" stroke-width="1.2"/><line x1="385" y1="85" x2="365" y2="130" stroke="#C9D3DD" stroke-width="1.2"/><line x1="385" y1="85" x2="405" y2="130" stroke="#3D4A8C" stroke-width="2.4"/><line x1="455" y1="85" x2="475" y2="130" stroke="#C9D3DD" stroke-width="1.2"/><circle cx="420" cy="40" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="385" cy="85" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="455" cy="85" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><circle cx="365" cy="130" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><circle cx="405" cy="130" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="475" cy="130" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><line x1="405" y1="139" x2="405" y2="168" stroke="#B7791F" stroke-width="2"/><circle cx="405" cy="176" r="9" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.6"/><text x="420" y="180" font-size="10.5" font-weight="700" fill="#8A4B12">v = 0.7</text><text x="420" y="196" font-size="10" fill="#8A4B12">(가치망 또는 롤아웃)</text>
<text x="590" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">④ 역전파</text><line x1="590" y1="40" x2="555" y2="85" stroke="#3D4A8C" stroke-width="2.4"/><line x1="590" y1="40" x2="625" y2="85" stroke="#C9D3DD" stroke-width="1.2"/><line x1="555" y1="85" x2="535" y2="130" stroke="#C9D3DD" stroke-width="1.2"/><line x1="555" y1="85" x2="575" y2="130" stroke="#3D4A8C" stroke-width="2.4"/><line x1="625" y1="85" x2="645" y2="130" stroke="#C9D3DD" stroke-width="1.2"/><circle cx="590" cy="40" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="555" cy="85" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="625" cy="85" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><circle cx="535" cy="130" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><circle cx="575" cy="130" r="9" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><circle cx="645" cy="130" r="9" fill="#FFF" stroke="#9AAAB8" stroke-width="1.4"/><line x1="575" y1="139" x2="575" y2="168" stroke="#B7791F" stroke-width="2"/><circle cx="575" cy="176" r="9" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.6"/><path d="M590,170 Q610,150 590,135" fill="none" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#rlmc2)"/><path d="M565,122 Q545,100 556,88" fill="none" stroke="#1F8A4C" stroke-width="1.6" marker-end="url(#rlmc2)"/><text x="598" y="180" font-size="10" fill="#166B3A">N += 1,</text><text x="598" y="194" font-size="10" fill="#166B3A">Q 평균 갱신</text>
<text x="80" y="160" text-anchor="middle" font-size="10" fill="#5E6B78">평균 가치 + 방문이</text><text x="80" y="174" text-anchor="middle" font-size="10" fill="#5E6B78">적은 쪽 보너스로</text><text x="80" y="188" text-anchor="middle" font-size="10" fill="#5E6B78">자식을 고르며 하강</text>
</svg>
<figcaption>MCTS 한 번의 시뮬레이션. UCT 로 유망하면서도 덜 가본 가지를 따라 내려가(①), 잎에 새 노드를 붙이고(②), 그 노드를 가치망이나 무작위 롤아웃으로 평가한 뒤(③), 그 값을 지나온 경로의 방문 수와 평균 가치에 반영한다(④). 이를 수백~수천 번 반복한 뒤 루트에서 가장 많이 방문된 행동을 고른다.</figcaption>
</figure>

**UCT 손계산** — 루트를 $N(s)=100$ 번 방문했고 $c=1.4$ 일 때 세 자식의 점수.

| 자식 | 평균 가치 $\bar Q$ | 방문 $N(s,a)$ | 탐험 보너스 $1.4\sqrt{\ln100/N}$ | UCT |
|---|---|---|---|---|
| $a_1$ | 0.60 | 70 | $1.4\sqrt{4.61/70}=0.36$ | 0.96 |
| $a_2$ | 0.55 | 25 | $0.60$ | **1.15** |
| $a_3$ | 0.20 | 5 | $1.34$ | **1.54** ← 선택 |

평균만 보면 $a_1$ 이 최선이지만, 겨우 5번 가 본 $a_3$ 은 "아직 모른다"는 이유로 보너스가 커서 이번에 선택된다. 방문할수록 보너스는 $1/\sqrt{N}$ 로 줄어 결국 정말 좋은 가지에 방문이 몰린다. AlphaZero 는 여기에 정책망의 사전확률을 곱한 PUCT 를 써서, 사람이 둘 법한 수부터 먼저 살펴본다.

**AlphaGo/AlphaZero**: MCTS + 정책망(탐색 폭 줄이기) + 가치망(깊이 줄이기) + 자기대국. **MuZero** 는 한 걸음 더 나아가 실제 규칙 없이 **가치·정책·보상 예측에 필요한 만큼만의 잠재 동역학**을 학습한다 — 픽셀을 복원하지 않고 계획에 필요한 것만 배운다는 발상이 핵심이다.

## 5. 잠재 공간 월드모델

고차원 관측(픽셀)을 직접 예측하는 것은 낭비다. **잠재 공간에서 동역학을 학습**한다.

$$z_t=\text{Encoder}(o_t),\qquad \hat z_{t+1}=f(z_t,a_t)$$

- **World Models(Ha & Schmidhuber)**: VAE + RNN + 작은 컨트롤러. "꿈속에서 학습"
- **Dreamer 계열**: 잠재 상상 롤아웃에서 액터-크리틱을 학습. DreamerV3 는 하이퍼파라미터 조정 없이 150개 이상 과제에서 작동해 범용성을 보였다
- **MuZero**: 관측 복원을 아예 포기하고 계획에 필요한 양만 예측

> **핵심 통찰**: 좋은 월드모델은 **픽셀을 정확히 예측하는 모델이 아니라, 의사결정에 관련된 것을 예측하는 모델**이다. 나뭇잎의 흔들림을 완벽히 예측할 필요는 없다.

## 6. 오프라인 RL — 상호작용 없이

의료·자율주행처럼 탐험이 위험하거나 불가능한 영역에서는 **고정된 로그 데이터만으로** 학습해야 한다.

핵심 난제는 **분포 외 행동(OOD action)** 이다. 데이터에 없는 행동의 $Q$ 값은 근거 없이 높게 추정될 수 있고, 정책은 정확히 그런 행동을 고른다. 실환경에서 교정할 기회가 없으므로 이 오차가 그대로 실패가 된다.

| 접근 | 아이디어 |
|---|---|
| **정책 제약**(BCQ, BEAR) | 행동 분포에서 벗어나지 않게 |
| **보수적 Q**(CQL) | OOD 행동의 $Q$ 를 명시적으로 낮춤 |
| **불확실성 페널티** | 앙상블 분산으로 벌점 |
| **시퀀스 모델링**(Decision Transformer) | RL 을 조건부 시퀀스 생성으로 재정의 |

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="170" x2="550" y2="170" stroke="#9AAAB8"/>
<polyline points="70,170 72,170 75,170 77,170 80,170 82,170 84,170 87,170 89,170 92,170 94,170 96,170 99,170 101,170 104,170 106,170 108,170 111,170 113,170 116,170 118,170 120,170 123,170 125,170 128,170 130,170 132,170 135,170 137,170 140,170 142,170 144,170 147,170 149,170 152,170 154,170 156,170 159,170 161,170 164,170 166,170 168,170 171,169 173,169 176,169 178,169 180,169 183,169 185,169 188,169 190,169 192,169 195,169 197,168 200,168 202,168 204,168 207,168 209,167 212,167 214,167 216,167 219,167 221,166 224,166 226,166 228,165 231,165 233,165 236,164 238,164 240,163 243,163 245,163 248,162 250,162 252,161 255,161 257,160 260,160 262,159 264,159 267,158 269,158 272,157 274,157 276,156 279,156 281,155 284,155 286,154 288,154 291,153 293,153 296,152 298,152 300,151 303,151 305,150 308,150 310,150 312,149 315,149 317,149 320,149 322,148 324,148 327,148 329,148 332,148 334,148 336,148 339,148 341,148 344,148 346,148 348,149 351,149 353,149 356,149 358,150 360,150 363,150 365,151 368,151 370,152 372,152 375,153 377,153 380,154 382,154 384,155 387,155 389,156 392,156 394,157 396,157 399,158 401,158 404,159 406,159 408,160 411,160 413,161 416,161 418,162 420,162 423,163 425,163 428,163 430,164 432,164 435,165 437,165 440,165 442,166 444,166 447,166 449,167 452,167 454,167 456,167 459,167 461,168 464,168 466,168 468,168 471,168 473,169 476,169 478,169 480,169 483,169 485,169 488,169 490,169 492,169 495,169 497,169 500,170 502,170 504,170 507,170 509,170 512,170 514,170 516,170 519,170 521,170 524,170 526,170 528,170 531,170 533,170 536,170 538,170 540,170 543,170 545,170 548,170 550,170 550,170 70,170" fill="#C9D3DD" opacity="0.7"/>
<text x="334" y="164" text-anchor="middle" font-size="10" fill="#22303C">데이터 분포</text>
<polyline points="70,143 72,142 75,141 77,139 80,138 82,137 84,136 87,135 89,134 92,132 94,131 96,130 99,129 101,128 104,127 106,126 108,125 111,124 113,123 116,122 118,121 120,120 123,119 125,118 128,117 130,116 132,115 135,114 137,113 140,112 142,111 144,110 147,109 149,108 152,107 154,107 156,106 159,105 161,104 164,103 166,103 168,102 171,101 173,100 176,100 178,99 180,98 183,97 185,97 188,96 190,95 192,95 195,94 197,93 200,93 202,92 204,91 207,91 209,90 212,90 214,89 216,89 219,88 221,87 224,87 226,86 228,86 231,85 233,85 236,84 238,84 240,84 243,83 245,83 248,82 250,82 252,82 255,81 257,81 260,80 262,80 264,80 267,79 269,79 272,79 274,79 276,78 279,78 281,78 284,77 286,77 288,77 291,77 293,77 296,76 298,76 300,76 303,76 305,76 308,76 310,76 312,75 315,75 317,75 320,75 322,75 324,75 327,75 329,75 332,75 334,75 336,75 339,75 341,75 344,75 346,75 348,75 351,75 353,75 356,75 358,76 360,76 363,76 365,76 368,76 370,76 372,76 375,77 377,77 380,77 382,77 384,77 387,78 389,78 392,78 394,79 396,79 399,79 401,79 404,80 406,80 408,80 411,81 413,81 416,82 418,82 420,82 423,83 425,83 428,84 430,84 432,84 435,85 437,85 440,86 442,86 444,87 447,87 449,88 452,89 454,89 456,90 459,90 461,91 464,91 466,92 468,93 471,93 473,94 476,95 478,95 480,96 483,97 485,97 488,98 490,99 492,100 495,100 497,101 500,102 502,103 504,103 507,104 509,105 512,106 514,107 516,107 519,108 521,109 524,110 526,111 528,112 531,113 533,114 536,115 538,116 540,117 543,118 545,119 548,120 550,121" fill="none" stroke="#9AAAB8" stroke-width="2" stroke-dasharray="5 3"/>
<polyline points="70,132 72,131 75,130 77,128 80,127 82,126 84,125 87,123 89,122 92,121 94,120 96,119 99,118 101,117 104,117 106,116 108,115 111,114 113,113 116,113 118,112 120,111 123,111 125,110 128,110 130,109 132,109 135,108 137,108 140,107 142,107 144,107 147,106 149,106 152,106 154,105 156,105 159,105 161,105 164,104 166,104 168,104 171,104 173,103 176,103 178,103 180,103 183,102 185,102 188,102 190,102 192,101 195,101 197,101 200,100 202,100 204,100 207,99 209,99 212,98 214,98 216,97 219,97 221,96 224,96 226,95 228,95 231,94 233,93 236,93 238,92 240,91 243,91 245,90 248,89 250,89 252,88 255,87 257,86 260,86 262,85 264,84 267,84 269,83 272,82 274,82 276,81 279,80 281,80 284,79 286,79 288,78 291,78 293,77 296,77 298,77 300,76 303,76 305,76 308,76 310,76 312,75 315,75 317,75 320,75 322,75 324,75 327,75 329,75 332,75 334,75 336,75 339,75 341,75 344,75 346,75 348,75 351,75 353,75 356,75 358,75 360,75 363,75 365,75 368,75 370,75 372,74 375,74 377,74 380,74 382,74 384,74 387,74 389,74 392,74 394,74 396,74 399,74 401,74 404,75 406,75 408,75 411,74 413,74 416,74 418,74 420,73 423,73 425,72 428,72 430,72 432,71 435,71 437,70 440,70 442,69 444,69 447,68 449,68 452,67 454,67 456,67 459,66 461,66 464,65 466,65 468,64 471,64 473,63 476,63 478,62 480,62 483,61 485,61 488,60 490,60 492,59 495,59 497,58 500,58 502,57 504,56 507,56 509,55 512,55 514,54 516,53 519,53 521,52 524,51 526,51 528,50 531,49 533,48 536,47 538,47 540,46 543,45 545,44 548,43 550,42" fill="none" stroke="#D6455D" stroke-width="2.2"/>
<polyline points="70,185 72,183 75,182 77,181 80,179 82,178 84,177 87,176 89,175 92,174 94,173 96,172 99,171 101,170 104,169 106,168 108,167 111,167 113,166 116,165 118,164 120,164 123,163 125,163 128,162 130,162 132,161 135,161 137,160 140,160 142,159 144,159 147,158 149,158 152,158 154,157 156,157 159,157 161,156 164,156 166,156 168,155 171,155 173,154 176,154 178,154 180,153 183,153 185,152 188,152 190,151 192,151 195,150 197,149 200,149 202,148 204,147 207,146 209,145 212,144 214,143 216,142 219,141 221,140 224,139 226,137 228,136 231,135 233,133 236,132 238,130 240,128 243,127 245,125 248,123 250,121 252,120 255,118 257,116 260,114 262,112 264,110 267,108 269,106 272,104 274,102 276,100 279,98 281,97 284,95 286,93 288,91 291,90 293,88 296,87 298,85 300,84 303,83 305,82 308,81 310,80 312,79 315,78 317,77 320,77 322,76 324,76 327,75 329,75 332,75 334,75 336,75 339,75 341,75 344,76 346,76 348,76 351,77 353,78 356,78 358,79 360,80 363,80 365,81 368,82 370,83 372,84 375,85 377,86 380,87 382,89 384,90 387,91 389,92 392,94 394,95 396,96 399,98 401,99 404,100 406,102 408,103 411,104 413,105 416,106 418,106 420,107 423,108 425,108 428,109 430,110 432,110 435,110 437,111 440,111 442,111 444,112 447,112 449,112 452,112 454,112 456,112 459,113 461,113 464,113 466,112 468,112 471,112 473,112 476,112 478,112 480,112 483,111 485,111 488,111 490,110 492,110 495,110 497,109 500,109 502,109 504,108 507,108 509,107 512,106 514,106 516,105 519,105 521,104 524,103 526,103 528,102 531,101 533,101 536,100 538,99 540,98 543,97 545,96 548,95 550,95" fill="none" stroke="#1F8A4C" stroke-width="2.2"/>
<g font-size="11" font-weight="700"><text x="459" y="30" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">Q̂ — 데이터 밖에서 근거 없이 큼</text><text x="430" y="134" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">CQL — 데이터 밖을 눌러 내림</text><text x="339" y="65" text-anchor="middle" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">참 Q</text></g>
<text x="566" y="60" font-size="10.5" fill="#5E6B78">argmax Q̂ 는</text><text x="566" y="76" font-size="10.5" fill="#5E6B78">빨간 봉우리 쪽 —</text><text x="566" y="92" font-size="10.5" fill="#5E6B78">한 번도 해 보지</text><text x="566" y="108" font-size="10.5" fill="#5E6B78">않은 행동이다</text>
<text x="310" y="190" text-anchor="middle" font-size="10.5" fill="#5E6B78">행동 a (개념도)</text>
</svg>
<figcaption>오프라인 RL 의 함정. 로그 데이터가 덮는 행동(회색) 밖에서는 Q 추정에 근거가 없어 아무 값이나 나올 수 있고, max 연산은 바로 그 과대추정된 곳을 고른다. 온라인이라면 해 보고 실망해서 교정되겠지만 오프라인에서는 그럴 기회가 없다. CQL 은 데이터에 없는 행동의 Q 를 일부러 낮춰 정책이 데이터 근처에 머물게 한다.</figcaption>
</figure>

**Decision Transformer** 는 특히 흥미롭다. (목표 수익, 상태, 행동) 시퀀스를 트랜스포머로 자기회귀 학습하고, 추론 시 원하는 수익을 조건으로 주어 행동을 생성한다. **벨만 방정식도 부트스트랩도 없이** RL 문제를 지도학습으로 바꾼 것이다.

## 정리

- 모델기반 RL 은 샘플 효율이 **10~100배** 좋지만 **모델 오차**에 성능이 제약된다.
- **Dyna**: 실제 경험으로 모델을 배우고, 상상 전이로 가치를 추가 학습한다.
- 최대 난제는 **복합 오차**와 **모델 착취** → 짧은 롤아웃·앙상블·불확실성 페널티.
- **MPC**: 매 스텝 재계획하므로 모델 오차가 누적되지 않는다. CEM/MPPI 로 시퀀스 탐색.
- **MCTS**: UCT 기반 트리 탐색. AlphaZero(정책망+가치망), **MuZero**(잠재 동역학).
- 좋은 월드모델은 픽셀이 아니라 **의사결정에 필요한 것**을 예측한다(Dreamer, MuZero).
- **오프라인 RL** 의 핵심은 분포 외 행동 제어 — CQL·정책 제약·Decision Transformer.
- 작은 미로 실험에서 계획 횟수 $n=50$ 인 Dyna-Q 는 **2~3 에피소드** 만에 최단 경로 근처, 순수 Q-러닝은 수십 에피소드가 걸렸다.
- 모델 앙상블의 **퍼짐**은 상상 롤아웃을 어디까지 믿을지의 신호다.
- UCT = 평균 가치 + $c\sqrt{\ln N/N(s,a)}$ — 덜 가 본 가지에 **불확실성 보너스**를 준다.
