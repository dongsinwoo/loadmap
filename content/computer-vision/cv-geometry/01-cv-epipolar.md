---
id: cv-epipolar
title: "에피폴라 기하 — 두 장의 사진이 서로에게 거는 제약"
level: advanced
minutes: 36
tags: ["에피폴라", "기본행렬", "필수행렬", "호모그래피", "삼각측량"]
prereq: [cv-camera-model, cv-local-features]
summary: "대응점 탐색이 2차원에서 1차원으로 줄어드는 순간, 3D 복원이 가능해진다"
---

## 1. 문제의 축소

두 시점의 이미지에서 같은 물리점을 찾는 것이 스테레오의 핵심이다. 순진하게는 두 번째 이미지 전체(2D)를 뒤져야 한다. 그러나 첫 이미지의 점 $\mathbf{x}$ 는 3D 상에서 하나의 **광선**을 정의하고, 그 광선이 두 번째 카메라에 투영되면 **직선**이 된다. 대응점은 반드시 그 직선 위에 있다.

- 탐색 공간: 2D → **1D**
- 계산량과 오매칭 확률이 극적으로 감소

이 직선이 **에피폴라 선**이고, 모든 에피폴라 선이 만나는 점이 **에피폴(epipole)** — 다른 카메라 중심이 상에 맺힌 위치다. 카메라가 정면으로 전진하면 에피폴이 이미지 중앙에 오고, 에피폴라 선은 중심에서 방사한다(전진 광류의 확장 초점).

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<polygon points="90,190 330,40 560,200" fill="#F3E9FB" opacity="0.6"/>
<polygon points="60,90 200,70 210,150 70,165" fill="#E4E8F8" stroke="#3D4A8C" opacity="0.9"/><polygon points="440,70 590,90 600,165 450,150" fill="#E4E8F8" stroke="#3D4A8C" opacity="0.9"/>
<line x1="90" y1="190" x2="560" y2="200" stroke="#22303C" stroke-width="1.6"/><text x="325" y="214" text-anchor="middle" font-size="10.5" fill="#22303C">기저선 B</text>
<line x1="90" y1="190" x2="390" y2="3" stroke="#D6455D" stroke-width="1.6"/>
<circle cx="246" cy="93" r="5" fill="#FFF" stroke="#D6455D" stroke-width="1.6"/><line x1="246" y1="93" x2="560" y2="200" stroke="#D6455D" stroke-width="1" stroke-dasharray="3 3"/><circle cx="330" cy="40" r="5" fill="#D6455D" stroke="#D6455D" stroke-width="1.6"/><line x1="330" y1="40" x2="560" y2="200" stroke="#D6455D" stroke-width="1" stroke-dasharray="3 3"/><circle cx="378" cy="10" r="5" fill="#FFF" stroke="#D6455D" stroke-width="1.6"/><line x1="378" y1="10" x2="560" y2="200" stroke="#D6455D" stroke-width="1" stroke-dasharray="3 3"/>
<text x="340" y="44" font-size="11" font-weight="700" fill="#D6455D">X (깊이 모름)</text>
<line x1="459" y1="198" x2="545" y2="60" stroke="#1F8A4C" stroke-width="2.6"/><circle cx="476" cy="171" r="3.5" fill="#1F8A4C"/><circle cx="489" cy="150" r="3.5" fill="#1F8A4C"/><circle cx="498" cy="135" r="3.5" fill="#1F8A4C"/>
<circle cx="176" cy="136" r="5" fill="#D6455D"/><text x="168" y="140" text-anchor="end" font-size="11" font-weight="700" fill="#D6455D">x</text>
<circle cx="179" cy="192" r="4" fill="#8B3DBE"/><text x="179" y="184" text-anchor="middle" font-size="10.5" fill="#8B3DBE">e</text>
<circle cx="459" cy="198" r="4" fill="#8B3DBE"/><text x="451" y="192" text-anchor="middle" font-size="10.5" fill="#8B3DBE">e′</text>
<circle cx="90" cy="190" r="5" fill="#22303C"/><text x="90" y="210" text-anchor="middle" font-size="10.5" fill="#22303C">카메라 1</text>
<circle cx="560" cy="200" r="5" fill="#22303C"/><text x="560" y="220" text-anchor="middle" font-size="10.5" fill="#22303C">카메라 2</text>
<text x="604" y="120" font-size="11" font-weight="700" fill="#166B3A">에피폴라 선 l′</text><text x="604" y="136" font-size="10.5" fill="#166B3A">= F x</text>
<text x="420" y="36" font-size="10.5" fill="#8B3DBE">보라 면 = 에피폴라 평면</text>
</svg>
<figcaption>에피폴라 기하. 첫 영상의 점 x 는 3D 에서 빨간 광선 하나를 정할 뿐 깊이는 모른다. 그 광선 위의 후보들(○)을 두 번째 카메라로 투영하면 모두 한 직선 l′ 위에 떨어지므로, 대응점은 이 직선만 뒤지면 된다. 모든 에피폴라 선은 상대 카메라 중심의 상인 에피폴 e′ 를 지난다.</figcaption>
</figure>

## 2. 필수행렬과 기본행렬

**동일평면 조건**: 두 카메라 중심과 3D 점은 한 평면(에피폴라 평면) 위에 있다. 정규화 좌표 $\hat{\mathbf{x}}=K^{-1}\mathbf{x}$ 에서 이를 쓰면

$$\hat{\mathbf{x}}'^\top E \hat{\mathbf{x}}=0,\qquad E=[t]_\times R$$

**필수행렬(essential matrix)** $E$ 는 캘리브레이션된 두 카메라의 상대 자세를 담는다. 픽셀 좌표에서는

$$\mathbf{x}'^\top F \mathbf{x}=0,\qquad F=K'^{-\top}EK^{-1}$$

**기본행렬(fundamental matrix)** $F$ 는 내부 파라미터를 모를 때도 쓸 수 있다.

| | 자유도 | 필요 대응 | 필요 정보 |
|---|---|---|---|
| $F$ | 7 (3×3, 스케일·rank2 제약) | 7 또는 8쌍 | 없음 |
| $E$ | 5 (R:3 + t:2, 스케일 미정) | 5쌍 | $K$ 알아야 함 |
| $H$ | 8 | 4쌍 | 평면 또는 순수회전 |

$E$ 의 자유도가 5 인 것은 **평행이동 스케일을 알 수 없기 때문**이다(앞 장의 스케일 모호성이 여기서 다시 나타난다). $E$ 의 특이값은 $(\sigma,\sigma,0)$ 형태여야 하고, 이 제약을 강제하는 것이 추정 품질을 좌우한다.

**가장 단순한 경우를 직접 계산** — 두 카메라가 같은 방향을 보고 $x$ 축으로만 떨어져 있다($R=I$, $t=(1,0,0)$).

$$[t]_\times=\begin{bmatrix}0&0&0\\0&0&-1\\0&1&0\end{bmatrix}=E,\qquad \hat{\mathbf{x}}'^\top E\hat{\mathbf{x}}=\begin{bmatrix}x'&y'&1\end{bmatrix}\begin{bmatrix}0\\-1\\y\end{bmatrix}=-y'+y=0$$

즉 제약은 $y'=y$ — **대응점은 같은 행에 있다.** 6절의 정류는 임의의 두 카메라를 바로 이 상태로 "만들어 주는" 변환이다. 에피폴은 $E\mathbf{e}=0$ 의 해 $(1,0,0)$, 즉 수평 방향 무한원점이라 에피폴라 선들이 모두 평행하다.

## 3. 추정 — 정규화의 결정적 역할

**8점 알고리즘**은 $\mathbf{x}'^\top F\mathbf{x}=0$ 을 $F$ 의 원소에 대한 선형식으로 펴서 SVD 로 푼다. 그런데 원본 픽셀 좌표를 그대로 쓰면 결과가 쓸모없을 정도로 나쁘다. 이유는 조건수다. 좌표가 $(1000, 800, 1)$ 이면 행렬 원소 간 크기 차가 $10^6$ 배까지 벌어져 수치적으로 붕괴한다.

**Hartley 정규화**: 각 이미지의 점들을 중심이 원점, 원점까지 평균 거리가 $\sqrt2$ 가 되도록 상사변환한 뒤 풀고, 결과를 역변환한다. 이 한 단계가 실용성을 만들었다. **좌표계 선택이 알고리즘의 성패를 가른다**는 교훈은 수치 최적화 전반에 통한다.

이후 SVD 로 가장 작은 특이값을 0 으로 만들어 rank 2 를 강제한다. 실무에서는 이 선형 해를 RANSAC 안에서 초기값으로 쓰고, 산드손 거리(1차 근사 기하 오차) 최소화로 정련한다.

캘리브레이션이 있다면 **5점 알고리즘**(Nistér)이 정석이다. 최소 표본이 작아 RANSAC 반복이 크게 줄고, 평면 장면에서도 퇴화하지 않는다.

## 4. 자세 복원과 퇴화

$E=U\,\mathrm{diag}(1,1,0)\,V^\top$ 에서 $(R,t)$ 를 뽑으면 **네 가지 해**가 나온다. 부호 조합에서 생기는 모호성이며, 삼각측량한 점이 **두 카메라 앞에 있는가**(cheirality) 를 검사해 유일한 해를 고른다.

<figure>
<svg width="680" viewBox="0 0 680 244" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="10" y="20" width="155" height="190" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/>
<g><polygon points="85,124 75,140 95,140" fill="#3D4A8C"/><polygon points="140,124 130,140 150,140" fill="#B7791F"/></g>
<line x1="85" y1="140" x2="112.5" y2="70" stroke="#9AAAB8" stroke-dasharray="3 3"/><line x1="140" y1="140" x2="112.5" y2="70" stroke="#9AAAB8" stroke-dasharray="3 3"/>
<circle cx="112.5" cy="70" r="6" fill="#1F8A4C"/>
<text x="87" y="230" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">두 카메라 앞 ✓</text><rect x="180" y="20" width="155" height="190" rx="6" fill="#F4F7F9" stroke="#E1E7EC"/>
<g><polygon points="255,124 245,140 265,140" fill="#3D4A8C"/><polygon points="200,124 190,140 210,140" fill="#B7791F"/></g>
<line x1="255" y1="140" x2="227.5" y2="190" stroke="#9AAAB8" stroke-dasharray="3 3"/><line x1="200" y1="140" x2="227.5" y2="190" stroke="#9AAAB8" stroke-dasharray="3 3"/>
<circle cx="227.5" cy="190" r="6" fill="#D6455D"/>
<text x="257" y="230" text-anchor="middle" font-size="10.5" font-weight="700" fill="#D6455D">적어도 한 카메라 뒤 ✗</text><rect x="350" y="20" width="155" height="190" rx="6" fill="#F4F7F9" stroke="#E1E7EC"/>
<g><polygon points="425,124 415,140 435,140" fill="#3D4A8C"/><polygon points="480,156 470,140 490,140" fill="#B7791F"/></g>
<line x1="425" y1="140" x2="452.5" y2="190" stroke="#9AAAB8" stroke-dasharray="3 3"/><line x1="480" y1="140" x2="452.5" y2="190" stroke="#9AAAB8" stroke-dasharray="3 3"/>
<circle cx="452.5" cy="190" r="6" fill="#D6455D"/>
<text x="427" y="230" text-anchor="middle" font-size="10.5" font-weight="700" fill="#D6455D">적어도 한 카메라 뒤 ✗</text><rect x="520" y="20" width="155" height="190" rx="6" fill="#F4F7F9" stroke="#E1E7EC"/>
<g><polygon points="595,124 585,140 605,140" fill="#3D4A8C"/><polygon points="540,156 530,140 550,140" fill="#B7791F"/></g>
<line x1="595" y1="140" x2="567.5" y2="70" stroke="#9AAAB8" stroke-dasharray="3 3"/><line x1="540" y1="140" x2="567.5" y2="70" stroke="#9AAAB8" stroke-dasharray="3 3"/>
<circle cx="567.5" cy="70" r="6" fill="#D6455D"/>
<text x="597" y="230" text-anchor="middle" font-size="10.5" font-weight="700" fill="#D6455D">적어도 한 카메라 뒤 ✗</text>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="87" y="36">(R, t)</text><text x="257" y="36">(R, −t)</text><text x="427" y="36">(R′, t)</text><text x="597" y="36">(R′, −t)</text></g>
</svg>
<figcaption>필수행렬 E 를 분해하면 평행이동 부호(±t)와 회전(R, R′ = 180° 꼬인 해)의 조합으로 네 가지 상대 자세가 나온다. 수식상 넷 다 E 를 만족하지만, 대응점을 삼각측량했을 때 점이 두 카메라 모두의 앞에 놓이는 것은 하나뿐이다(cheirality). 실무에서는 여러 점으로 투표해 가장 많은 점이 앞에 오는 해를 고른다. (파랑 = 카메라 1, 주황 = 카메라 2, 삼각형 꼭짓점이 보는 방향)</figcaption>
</figure>

퇴화 상황을 아는 것이 실무에서 더 중요하다.

- **순수 회전**: 평행이동이 없으면 시차가 없어 $F$ 가 결정되지 않는다. 이때는 호모그래피가 정답이다.
- **평면 장면**: 모든 점이 한 평면에 있으면 $F$ 의 해가 유일하지 않다. 벽·바닥만 보이는 실내 SLAM 초기화가 실패하는 전형적 원인이며, 그래서 ORB-SLAM 은 $F$ 와 $H$ 를 동시에 추정해 점수로 모델을 고른다.
- **작은 기저선**: 시차가 작으면 깊이 오차가 폭발한다.

## 5. 삼각측량과 깊이 오차

두 광선의 교점을 구하는 것이 **삼각측량**이다. 잡음 때문에 광선은 실제로 만나지 않으므로 최소제곱으로 푼다. DLT 는 대수적으로 간단하지만 편향되며, 정확도가 필요하면 재투영오차를 직접 최소화한다(최적 삼각측량).

깊이 불확실성은

$$\Delta Z \approx \frac{Z^2}{f\,B}\,\Delta d$$

$B$ = 기저선, $\Delta d$ = 시차 오차. **깊이 오차가 $Z^2$ 에 비례**한다는 것이 핵심이다. 10m 에서 10cm 정확하면 30m 에서는 90cm 다. 스테레오 카메라가 먼 거리에서 쓸모없어지는 이유이고, 자율주행에서 라이다를 함께 쓰는 이유다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="190" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">깊이 오차 ΔZ ≈ Z²·Δd / (f·B)</text>
<line x1="70" y1="190" x2="310" y2="190" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="190" stroke="#9AAAB8"/>
<polyline points="70,190 72,190 75,190 77,189 80,189 82,189 84,189 87,189 89,188 92,188 94,188 96,187 99,187 101,187 104,186 106,186 108,185 111,185 113,184 116,184 118,183 120,183 123,182 125,181 128,181 130,180 132,179 135,178 137,178 140,177 142,176 144,175 147,174 149,173 152,172 154,171 156,171 159,170 161,168 164,167 166,166 168,165 171,164 173,163 176,162 178,161 180,159 183,158 185,157 188,156 190,154 192,153 195,152 197,150 200,149 202,147 204,146 207,144 209,143 212,141 214,140 216,138 219,136 221,135 224,133 226,131 228,130 231,128 233,126 236,124 238,122 240,121 243,119 245,117 248,115 250,113 252,111 255,109 257,107 260,105 262,103 264,101 267,99 269,96 272,94 274,92 276,90 279,88 281,85 284,83 286,81 288,78 291,76 293,74 296,71 298,69 300,66 303,64 305,61 308,59 310,56" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<circle cx="144" cy="175" r="3.5" fill="#D6455D"/><text x="140" y="169" text-anchor="end" font-size="10.5" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">10m → 30cm</text><circle cx="227" cy="130" r="3.5" fill="#D6455D"/><text x="223" y="124" text-anchor="end" font-size="10.5" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">20m → 1.2m</text><circle cx="310" cy="56" r="3.5" fill="#D6455D"/><text x="306" y="50" text-anchor="end" font-size="10.5" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">30m → 2.7m</text>
<text x="64" y="194" text-anchor="end" font-size="10" fill="#5E6B78">0m</text><text x="64" y="144" text-anchor="end" font-size="10" fill="#5E6B78">1m</text><text x="64" y="94" text-anchor="end" font-size="10" fill="#5E6B78">2m</text><text x="64" y="44" text-anchor="end" font-size="10" fill="#5E6B78">3m</text>
<text x="70" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">1</text><text x="144" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="227" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">20</text><text x="310" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">30</text><text x="190" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">거리 Z (m) · f = 700px, B = 12cm, Δd = 0.25px</text>
<text x="510" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">시차 1px 간격이 덮는 깊이</text>
<line x1="390" y1="190" x2="630" y2="190" stroke="#9AAAB8"/>

<line x1="614" y1="120" x2="614" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="558" y1="120" x2="558" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="524" y1="120" x2="524" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="502" y1="120" x2="502" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="486" y1="120" x2="486" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="474" y1="120" x2="474" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="465" y1="120" x2="465" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="457" y1="120" x2="457" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="451" y1="120" x2="451" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="446" y1="120" x2="446" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="442" y1="120" x2="442" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="438" y1="120" x2="438" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="435" y1="120" x2="435" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="432" y1="120" x2="432" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="430" y1="120" x2="430" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="427" y1="120" x2="427" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="425" y1="120" x2="425" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="424" y1="120" x2="424" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="422" y1="120" x2="422" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="421" y1="120" x2="421" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="419" y1="120" x2="419" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="418" y1="120" x2="418" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="417" y1="120" x2="417" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="416" y1="120" x2="416" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="415" y1="120" x2="415" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="414" y1="120" x2="414" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="413" y1="120" x2="413" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="412" y1="120" x2="412" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="412" y1="120" x2="412" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="411" y1="120" x2="411" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="410" y1="120" x2="410" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="410" y1="120" x2="410" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="409" y1="120" x2="409" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="409" y1="120" x2="409" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="408" y1="120" x2="408" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="408" y1="120" x2="408" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="407" y1="120" x2="407" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="407" y1="120" x2="407" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="406" y1="120" x2="406" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="406" y1="120" x2="406" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="406" y1="120" x2="406" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="405" y1="120" x2="405" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="405" y1="120" x2="405" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="405" y1="120" x2="405" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="404" y1="120" x2="404" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="404" y1="120" x2="404" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="404" y1="120" x2="404" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="403" y1="120" x2="403" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="403" y1="120" x2="403" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="403" y1="120" x2="403" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="403" y1="120" x2="403" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="402" y1="120" x2="402" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="402" y1="120" x2="402" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="402" y1="120" x2="402" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="402" y1="120" x2="402" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="402" y1="120" x2="402" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="401" y1="120" x2="401" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="401" y1="120" x2="401" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="401" y1="120" x2="401" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="401" y1="120" x2="401" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="401" y1="120" x2="401" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="401" y1="120" x2="401" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="400" y1="120" x2="400" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="400" y1="120" x2="400" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="400" y1="120" x2="400" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="400" y1="120" x2="400" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="400" y1="120" x2="400" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="400" y1="120" x2="400" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="399" y1="120" x2="399" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="398" y1="120" x2="398" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="398" y1="120" x2="398" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="398" y1="120" x2="398" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="398" y1="120" x2="398" y2="160" stroke="#3D4A8C" stroke-width="1"/><line x1="398" y1="120" x2="398" y2="160" stroke="#3D4A8C" stroke-width="1"/>
<text x="390" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="470" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="550" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">20</text><text x="630" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">30</text>
<text x="510" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">Z = fB / d 에서 d = 1, 2, 3, … px 가 대응하는 깊이</text>
<text x="392" y="112" font-size="10.5" fill="#166B3A">가까이: 빽빽</text><text x="630" y="90" text-anchor="end" font-size="10.5" fill="#D6455D">멀리: 듬성 (d = 3 → 28m, d = 2 → 42m)</text>
</svg>
<figcaption>스테레오 깊이의 본질적 한계. 왼쪽: 시차를 0.25px 정확도로 재도 깊이 오차는 거리의 제곱으로 커져, 10m 에서 30cm 수준이던 것이 30m 에서는 2.7m 가 된다. 오른쪽: 시차 정수값 하나하나가 대응하는 깊이를 찍어 보면, 가까운 곳은 촘촘하고 먼 곳은 몇 미터 간격으로 듬성듬성하다 — 시차와 깊이가 역수 관계이기 때문이다.</figcaption>
</figure>

기저선을 늘리면 정확도가 오르지만 시야 겹침과 매칭 난도가 나빠진다. **정확도와 매칭 가능성의 교환**이 스테레오 설계의 근본 제약이다.

## 6. 정류(rectification)

에피폴라 선이 임의 방향이면 탐색이 번거롭다. 두 이미지를 호모그래피로 변형해 **에피폴라 선을 수평 주사선과 일치**시키면 대응점 탐색이 같은 행 위의 1D 탐색이 된다. 이것이 **정류**이며, 밀집 스테레오 알고리즘의 전제다. 정류 후 시차 $d=u_L-u_R$ 와 깊이는

$$Z=\frac{fB}{d}$$

로 직결된다. 시차와 깊이가 **역수 관계**이므로, 시차 공간에서 균등한 양자화는 깊이 공간에서 근거리에 촘촘하고 원거리에 성긴 샘플링이 된다. 깊이 추정 신경망이 종종 역깊이(disparity)를 회귀 목표로 삼는 데는 이런 이유가 있다.

<figure>
<svg width="680" viewBox="0 0 680 206" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cv9" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs><rect x="10" y="40" width="140" height="110" fill="#F4F7F9" stroke="#9AAAB8"/><rect x="170" y="40" width="140" height="110" fill="#F4F7F9" stroke="#9AAAB8"/><line x1="10" y1="46" x2="150" y2="72" stroke="#D6455D" stroke-width="1.4"/><line x1="170" y1="74" x2="310" y2="42" stroke="#D6455D" stroke-width="1.4"/><line x1="10" y1="72" x2="150" y2="98" stroke="#D6455D" stroke-width="1.4"/><line x1="170" y1="100" x2="310" y2="65" stroke="#D6455D" stroke-width="1.4"/><line x1="10" y1="98" x2="150" y2="124" stroke="#D6455D" stroke-width="1.4"/><line x1="170" y1="126" x2="310" y2="88" stroke="#D6455D" stroke-width="1.4"/><line x1="10" y1="124" x2="150" y2="150" stroke="#D6455D" stroke-width="1.4"/><line x1="170" y1="152" x2="310" y2="111" stroke="#D6455D" stroke-width="1.4"/><rect x="370" y="40" width="140" height="110" fill="#F4F7F9" stroke="#9AAAB8"/><rect x="530" y="40" width="140" height="110" fill="#F4F7F9" stroke="#9AAAB8"/><line x1="370" y1="58" x2="510" y2="58" stroke="#1F8A4C" stroke-width="1.4"/><line x1="530" y1="58" x2="670" y2="58" stroke="#1F8A4C" stroke-width="1.4"/><line x1="370" y1="84" x2="510" y2="84" stroke="#1F8A4C" stroke-width="1.4"/><line x1="530" y1="84" x2="670" y2="84" stroke="#1F8A4C" stroke-width="1.4"/><line x1="370" y1="110" x2="510" y2="110" stroke="#1F8A4C" stroke-width="1.4"/><line x1="530" y1="110" x2="670" y2="110" stroke="#1F8A4C" stroke-width="1.4"/><line x1="370" y1="136" x2="510" y2="136" stroke="#1F8A4C" stroke-width="1.4"/><line x1="530" y1="136" x2="670" y2="136" stroke="#1F8A4C" stroke-width="1.4"/>
<text x="160" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">정류 전: 에피폴라 선이 비스듬</text><text x="520" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">정류 후: 같은 행 = 같은 에피폴라 선</text>
<path d="M322,95 H364" stroke="#5E6B78" stroke-width="1.6" marker-end="url(#cv9)"/><text x="343" y="86" text-anchor="middle" font-size="10" fill="#5E6B78">H, H′</text>
<text x="160" y="174" text-anchor="middle" font-size="10.5" fill="#5E6B78">점마다 다른 기울기의 선을 따라 탐색</text><text x="520" y="174" text-anchor="middle" font-size="10.5" fill="#5E6B78">왼쪽 (u, v) 의 짝은 오른쪽 (u − d, v)</text>
<text x="520" y="192" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">→ 비용 볼륨 = 높이 × 너비 × 시차</text>
</svg>
<figcaption>정류는 두 영상을 각각 호모그래피로 비틀어, 두 카메라가 같은 방향을 보며 옆으로만 떨어져 있는 것처럼 만든다. 그러면 모든 에피폴라 선이 수평 주사선과 일치해 대응 탐색이 "같은 행에서 왼쪽으로 d 만큼"이라는 1차원 문제가 되고, 밀집 스테레오 알고리즘(SGM, 학습 기반 비용 볼륨)이 모두 이 형태를 전제로 한다.</figcaption>
</figure>

## 정리

- 에피폴라 기하는 대응 탐색을 **2D→1D** 로 줄이며, 이것이 다중시점 3D 의 출발점이다.
- $F$(7 자유도, 미캘리브레이션) 와 $E$(5 자유도, 캘리브레이션)의 차이는 무엇을 아느냐에서 온다.
- 8점 알고리즘은 **Hartley 정규화** 없이는 수치적으로 무의미하다.
- $E$ 에서 나온 네 자세 후보는 **cheirality**(점이 카메라 앞) 검사로 하나를 고른다.
- **순수 회전·평면 장면**에서 $F$ 는 퇴화한다 → $H$ 와 함께 추정하고 모델 선택.
- 깊이 오차는 $Z^2/(fB)$ — 원거리에서 제곱으로 악화되며, 이것이 스테레오의 본질적 한계다.
- 순수 $x$ 축 이동이면 $E=[t]_\times$ 가 $y'=y$ 를 강제한다 — **정류된 스테레오**가 바로 이 경우다.
- $f=700$px, $B=12$cm, $\Delta d=0.25$px 에서 깊이 오차는 10m 30cm → 30m 2.7m.
