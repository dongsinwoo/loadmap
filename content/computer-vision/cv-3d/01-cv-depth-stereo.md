---
id: cv-depth-stereo
title: "깊이 추정 — 스테레오, MVS, 그리고 단안의 편법"
level: advanced
minutes: 33
tags: ["스테레오", "코스트볼륨", "MVS", "단안깊이", "스케일모호성"]
prereq: [cv-epipolar]
summary: "기하가 주는 답, 학습이 주는 답, 그리고 둘의 신뢰 구간이 다르다는 것"
---

## 1. 밀집 스테레오

정류된 두 영상에서 각 픽셀의 시차 $d$ 를 찾는다. 고전 파이프라인은 네 단계다.

1. **정합 비용 계산**: 시차 후보마다 유사도(SAD, 센서스 변환, NCC)
2. **비용 집계**: 이웃 정보로 평활
3. **시차 선택**: WTA 또는 전역 최적화
4. **정련**: 부픽셀 보간, 좌우 일관성 검사

**센서스 변환**이 실무에서 널리 쓰인 이유가 시사적이다. 중심 화소보다 밝은지 여부만 비트로 기록하므로, 두 카메라의 노출·게인 차이 같은 **단조 밝기 변화에 불변**이다. 밝기 항등성 가정을 약화시켜 강건성을 얻는 전형적 설계다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="90" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">왼쪽 카메라</text><rect x="30" y="28" width="38" height="38" fill="rgb(52,52,52)" stroke="#C9D3DD" stroke-width="1"/><text x="49" y="52" text-anchor="middle" font-size="11" fill="#FFF">52</text><rect x="70" y="28" width="38" height="38" fill="rgb(80,80,80)" stroke="#C9D3DD" stroke-width="1"/><text x="89" y="52" text-anchor="middle" font-size="11" fill="#FFF">80</text><rect x="110" y="28" width="38" height="38" fill="rgb(61,61,61)" stroke="#C9D3DD" stroke-width="1"/><text x="129" y="52" text-anchor="middle" font-size="11" fill="#FFF">61</text><rect x="30" y="68" width="38" height="38" fill="rgb(40,40,40)" stroke="#C9D3DD" stroke-width="1"/><text x="49" y="92" text-anchor="middle" font-size="11" fill="#FFF">40</text><rect x="70" y="68" width="38" height="38" fill="rgb(70,70,70)" stroke="#D6455D" stroke-width="2.4"/><text x="89" y="92" text-anchor="middle" font-size="11" fill="#FFF">70</text><rect x="110" y="68" width="38" height="38" fill="rgb(95,95,95)" stroke="#C9D3DD" stroke-width="1"/><text x="129" y="92" text-anchor="middle" font-size="11" fill="#FFF">95</text><rect x="30" y="108" width="38" height="38" fill="rgb(33,33,33)" stroke="#C9D3DD" stroke-width="1"/><text x="49" y="132" text-anchor="middle" font-size="11" fill="#FFF">33</text><rect x="70" y="108" width="38" height="38" fill="rgb(58,58,58)" stroke="#C9D3DD" stroke-width="1"/><text x="89" y="132" text-anchor="middle" font-size="11" fill="#FFF">58</text><rect x="110" y="108" width="38" height="38" fill="rgb(88,88,88)" stroke="#C9D3DD" stroke-width="1"/><text x="129" y="132" text-anchor="middle" font-size="11" fill="#FFF">88</text><text x="90" y="170" text-anchor="middle" font-size="12" font-family="monospace" fill="#3D4A8C">01001001</text><text x="310" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B7791F">오른쪽 카메라 (게인 ×1.6 +20)</text><rect x="250" y="28" width="38" height="38" fill="rgb(103,103,103)" stroke="#C9D3DD" stroke-width="1"/><text x="269" y="52" text-anchor="middle" font-size="11" fill="#FFF">103</text><rect x="290" y="28" width="38" height="38" fill="rgb(148,148,148)" stroke="#C9D3DD" stroke-width="1"/><text x="309" y="52" text-anchor="middle" font-size="11" fill="#22303C">148</text><rect x="330" y="28" width="38" height="38" fill="rgb(118,118,118)" stroke="#C9D3DD" stroke-width="1"/><text x="349" y="52" text-anchor="middle" font-size="11" fill="#FFF">118</text><rect x="250" y="68" width="38" height="38" fill="rgb(84,84,84)" stroke="#C9D3DD" stroke-width="1"/><text x="269" y="92" text-anchor="middle" font-size="11" fill="#FFF">84</text><rect x="290" y="68" width="38" height="38" fill="rgb(132,132,132)" stroke="#D6455D" stroke-width="2.4"/><text x="309" y="92" text-anchor="middle" font-size="11" fill="#22303C">132</text><rect x="330" y="68" width="38" height="38" fill="rgb(172,172,172)" stroke="#C9D3DD" stroke-width="1"/><text x="349" y="92" text-anchor="middle" font-size="11" fill="#22303C">172</text><rect x="250" y="108" width="38" height="38" fill="rgb(73,73,73)" stroke="#C9D3DD" stroke-width="1"/><text x="269" y="132" text-anchor="middle" font-size="11" fill="#FFF">73</text><rect x="290" y="108" width="38" height="38" fill="rgb(113,113,113)" stroke="#C9D3DD" stroke-width="1"/><text x="309" y="132" text-anchor="middle" font-size="11" fill="#FFF">113</text><rect x="330" y="108" width="38" height="38" fill="rgb(161,161,161)" stroke="#C9D3DD" stroke-width="1"/><text x="349" y="132" text-anchor="middle" font-size="11" fill="#22303C">161</text><text x="310" y="170" text-anchor="middle" font-size="12" font-family="monospace" fill="#B7791F">01001001</text>
<text x="160" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">가운데보다 밝으면 1 — 이웃 8개를 행 순서로</text>
<rect x="470" y="40" width="200" height="120" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="570" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">비트열 해밍 거리 = 0</text>
<text x="570" y="86" text-anchor="middle" font-size="10.5" fill="#22303C">화소값 차이(SAD)는</text><text x="570" y="102" text-anchor="middle" font-size="10.5" fill="#22303C">527 로 크게 나오지만</text><text x="570" y="124" text-anchor="middle" font-size="10.5" fill="#22303C">대소 관계는 그대로라</text><text x="570" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">같은 점으로 판정</text>
</svg>
<figcaption>센서스 변환. 이웃 화소가 가운데보다 밝은지만 비트로 기록하므로, 두 카메라의 노출·게인이 달라 화소값이 전부 바뀌어도 밝기 순서가 같으면 비트열은 그대로다. 화소값 차이로 비교하는 SAD 는 같은 점을 "매우 다르다"고 판정하는 상황에서, 센서스는 정확히 같은 점으로 본다.</figcaption>
</figure>

**SGM(semi-global matching)** 은 2D 전역 최적화가 NP-난해이므로 여러 방향의 1D 동적계획법을 합산해 근사한다. 정확도와 속도의 절충이 뛰어나 지금도 임베디드·실시간 시스템의 기본값이다.

## 2. 학습 기반 스테레오와 코스트 볼륨

핵심 구조는 **코스트 볼륨(cost volume)** 이다. 시차 후보 $D$ 개마다 오른쪽 특징을 이동시켜 왼쪽과 결합해 $H\times W\times D\times C$ 텐서를 만들고, 3D 합성곱으로 정규화한다(GC-Net, PSMNet).

이 설계가 좋은 이유는 **기하 구조를 명시적으로 넣었기 때문**이다. 두 이미지를 이어붙여 흐름을 회귀하게 하면 망이 대응 탐색까지 스스로 배워야 하지만, 코스트 볼륨은 "정류된 영상에서 대응은 수평 이동"이라는 아는 사실을 구조로 준다. 결과적으로 데이터 효율과 일반화가 좋다. **아는 기하는 학습시키지 말고 넣어라** — 이 장 전체를 관통하는 원칙이다.

시차를 회귀할 때는 확률 가중합(soft-argmax)을 쓴다.

$$\hat d=\sum_{k} k\cdot \mathrm{softmax}(-c_k)$$

미분 가능하고 부픽셀 정밀도를 주지만, 분포가 **다봉(multimodal)** 일 때 두 봉우리 사이의 존재하지 않는 값을 내는 결함이 있다(가림 경계에서 전형적). 단봉성 유도 손실이나 분류 방식 예측으로 완화한다.

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="175" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">평탄한 영역: 봉우리 하나</text><line x1="40" y1="170" x2="310" y2="170" stroke="#9AAAB8"/><rect x="38" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="42" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="47" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="51" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="55" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="59" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="64" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="68" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="72" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="77" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="81" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="85" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="89" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="94" y="169" width="4" height="1" fill="#3D4A8C" opacity="0.7"/><rect x="98" y="167" width="4" height="3" fill="#3D4A8C" opacity="0.7"/><rect x="102" y="163" width="4" height="7" fill="#3D4A8C" opacity="0.7"/><rect x="107" y="155" width="4" height="15" fill="#3D4A8C" opacity="0.7"/><rect x="111" y="143" width="4" height="27" fill="#3D4A8C" opacity="0.7"/><rect x="115" y="126" width="4" height="44" fill="#3D4A8C" opacity="0.7"/><rect x="119" y="104" width="4" height="66" fill="#3D4A8C" opacity="0.7"/><rect x="124" y="83" width="4" height="87" fill="#3D4A8C" opacity="0.7"/><rect x="128" y="68" width="4" height="102" fill="#3D4A8C" opacity="0.7"/><rect x="132" y="62" width="4" height="108" fill="#3D4A8C" opacity="0.7"/><rect x="137" y="68" width="4" height="102" fill="#3D4A8C" opacity="0.7"/><rect x="141" y="83" width="4" height="87" fill="#3D4A8C" opacity="0.7"/><rect x="145" y="104" width="4" height="66" fill="#3D4A8C" opacity="0.7"/><rect x="149" y="126" width="4" height="44" fill="#3D4A8C" opacity="0.7"/><rect x="154" y="143" width="4" height="27" fill="#3D4A8C" opacity="0.7"/><rect x="158" y="155" width="4" height="15" fill="#3D4A8C" opacity="0.7"/><rect x="162" y="163" width="4" height="7" fill="#3D4A8C" opacity="0.7"/><rect x="167" y="167" width="4" height="3" fill="#3D4A8C" opacity="0.7"/><rect x="171" y="169" width="4" height="1" fill="#3D4A8C" opacity="0.7"/><rect x="175" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="179" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="184" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="188" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="192" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="197" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="201" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="205" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="209" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="214" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="218" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="222" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="227" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="231" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="235" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="239" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="244" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="248" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="252" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="257" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="261" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="265" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="269" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="274" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="278" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="282" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="287" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="291" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="295" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="299" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="304" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><rect x="308" y="170" width="4" height="0" fill="#3D4A8C" opacity="0.7"/><line x1="134" y1="30" x2="134" y2="170" stroke="#D6455D" stroke-width="2" stroke-dasharray="4 3"/><text x="138" y="40" font-size="10.5" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">soft-argmax = 22.0</text><text x="40" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="109" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">16</text><text x="177" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">32</text><text x="246" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">48</text><text x="310" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">63</text><text x="175" y="206" text-anchor="middle" font-size="10.5" fill="#22303C">정답 22 근처 — 부픽셀까지 정확</text><text x="505" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B7791F">가림 경계: 봉우리 둘 (전경 14 / 배경 46)</text><line x1="370" y1="170" x2="640" y2="170" stroke="#9AAAB8"/><rect x="368" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="372" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="377" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="381" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="385" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="389" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="394" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="398" y="169" width="4" height="1" fill="#B7791F" opacity="0.7"/><rect x="402" y="166" width="4" height="4" fill="#B7791F" opacity="0.7"/><rect x="407" y="160" width="4" height="10" fill="#B7791F" opacity="0.7"/><rect x="411" y="150" width="4" height="20" fill="#B7791F" opacity="0.7"/><rect x="415" y="135" width="4" height="35" fill="#B7791F" opacity="0.7"/><rect x="419" y="118" width="4" height="52" fill="#B7791F" opacity="0.7"/><rect x="424" y="104" width="4" height="66" fill="#B7791F" opacity="0.7"/><rect x="428" y="99" width="4" height="71" fill="#B7791F" opacity="0.7"/><rect x="432" y="104" width="4" height="66" fill="#B7791F" opacity="0.7"/><rect x="437" y="118" width="4" height="52" fill="#B7791F" opacity="0.7"/><rect x="441" y="135" width="4" height="35" fill="#B7791F" opacity="0.7"/><rect x="445" y="150" width="4" height="20" fill="#B7791F" opacity="0.7"/><rect x="449" y="160" width="4" height="10" fill="#B7791F" opacity="0.7"/><rect x="454" y="166" width="4" height="4" fill="#B7791F" opacity="0.7"/><rect x="458" y="169" width="4" height="1" fill="#B7791F" opacity="0.7"/><rect x="462" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="467" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="471" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="475" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="479" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="484" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="488" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="492" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="497" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="501" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="505" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="509" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="514" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="518" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="522" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="527" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="531" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="535" y="169" width="4" height="1" fill="#B7791F" opacity="0.7"/><rect x="539" y="167" width="4" height="3" fill="#B7791F" opacity="0.7"/><rect x="544" y="162" width="4" height="8" fill="#B7791F" opacity="0.7"/><rect x="548" y="154" width="4" height="16" fill="#B7791F" opacity="0.7"/><rect x="552" y="142" width="4" height="28" fill="#B7791F" opacity="0.7"/><rect x="557" y="128" width="4" height="42" fill="#B7791F" opacity="0.7"/><rect x="561" y="116" width="4" height="54" fill="#B7791F" opacity="0.7"/><rect x="565" y="112" width="4" height="58" fill="#B7791F" opacity="0.7"/><rect x="569" y="116" width="4" height="54" fill="#B7791F" opacity="0.7"/><rect x="574" y="128" width="4" height="42" fill="#B7791F" opacity="0.7"/><rect x="578" y="142" width="4" height="28" fill="#B7791F" opacity="0.7"/><rect x="582" y="154" width="4" height="16" fill="#B7791F" opacity="0.7"/><rect x="587" y="162" width="4" height="8" fill="#B7791F" opacity="0.7"/><rect x="591" y="167" width="4" height="3" fill="#B7791F" opacity="0.7"/><rect x="595" y="169" width="4" height="1" fill="#B7791F" opacity="0.7"/><rect x="599" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="604" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="608" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="612" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="617" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="621" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="625" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="629" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="634" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><rect x="638" y="170" width="4" height="0" fill="#B7791F" opacity="0.7"/><line x1="492" y1="30" x2="492" y2="170" stroke="#D6455D" stroke-width="2" stroke-dasharray="4 3"/><text x="496" y="40" font-size="10.5" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">soft-argmax = 28.4</text><text x="370" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="439" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">16</text><text x="507" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">32</text><text x="576" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">48</text><text x="640" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">63</text><text x="505" y="206" text-anchor="middle" font-size="10.5" fill="#22303C">둘 다 아닌 값 — 허공에 뜬 점이 생긴다</text>
</svg>
<figcaption>시차 후보별 확률(코스트 볼륨의 softmax)과 soft-argmax 결과. 분포가 하나로 뾰족하면 가중평균이 부픽셀 정밀도의 좋은 답이지만, 전경과 배경이 섞인 가림 경계에서는 봉우리 두 개의 가운데인 28 근처를 낸다. 실제로 그 깊이에는 아무것도 없어서, 점구름으로 바꾸면 물체 가장자리에 "날아다니는 픽셀"이 생긴다.</figcaption>
</figure>

## 3. MVS — 여러 장에서

**MVS(multi-view stereo)** 는 임의 자세의 여러 영상으로 밀집 3D 를 복원한다. 학습 기반 표준(MVSNet)은 스테레오와 같은 발상을 일반화한다.

- 참조 뷰의 깊이 가설마다 다른 뷰 특징을 **미분 가능 호모그래피**로 워핑
- 뷰 간 분산 등으로 비용 집계 → 3D CNN 정규화 → 깊이 회귀

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cvp" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<polygon points="70,190 60,205 80,205" fill="#3D4A8C"/><text x="70" y="222" text-anchor="middle" font-size="10.5" fill="#3D4A8C">참조 뷰</text>
<polygon points="300,200 290,215 310,215" fill="#B7791F"/><text x="300" y="228" text-anchor="middle" font-size="10" fill="#8A4B12">이웃 뷰 1</text><polygon points="470,190 460,205 480,205" fill="#B7791F"/><text x="470" y="222" text-anchor="middle" font-size="10" fill="#8A4B12">이웃 뷰 2</text>
<line x1="20" y1="60" x2="420" y2="60" stroke="#C9D3DD" stroke-width="1.4"/><text x="424" y="64" font-size="10" fill="#5E6B78">깊이 가설 d4</text><line x1="20" y1="90" x2="420" y2="90" stroke="#1F8A4C" stroke-width="2.4"/><text x="424" y="94" font-size="10" fill="#166B3A">깊이 가설 d3 ← 일치</text><line x1="20" y1="120" x2="420" y2="120" stroke="#C9D3DD" stroke-width="1.4"/><text x="424" y="124" font-size="10" fill="#5E6B78">깊이 가설 d2</text><line x1="20" y1="150" x2="420" y2="150" stroke="#C9D3DD" stroke-width="1.4"/><text x="424" y="154" font-size="10" fill="#5E6B78">깊이 가설 d1</text>
<path d="M70,190 L230,40" stroke="#9AAAB8" stroke-dasharray="3 3"/>
<circle cx="209" cy="60" r="4" fill="#FFF" stroke="#9AAAB8" stroke-width="1.5"/><line x1="209" y1="60" x2="300" y2="200" stroke="#E1E7EC" stroke-width="1"/><line x1="209" y1="60" x2="470" y2="190" stroke="#E1E7EC" stroke-width="1"/><circle cx="177" cy="90" r="4" fill="#1F8A4C" stroke="#1F8A4C" stroke-width="1.5"/><line x1="177" y1="90" x2="300" y2="200" stroke="#1F8A4C" stroke-width="1"/><line x1="177" y1="90" x2="470" y2="190" stroke="#1F8A4C" stroke-width="1"/><circle cx="145" cy="120" r="4" fill="#FFF" stroke="#9AAAB8" stroke-width="1.5"/><line x1="145" y1="120" x2="300" y2="200" stroke="#E1E7EC" stroke-width="1"/><line x1="145" y1="120" x2="470" y2="190" stroke="#E1E7EC" stroke-width="1"/><circle cx="113" cy="150" r="4" fill="#FFF" stroke="#9AAAB8" stroke-width="1.5"/><line x1="113" y1="150" x2="300" y2="200" stroke="#E1E7EC" stroke-width="1"/><line x1="113" y1="150" x2="470" y2="190" stroke="#E1E7EC" stroke-width="1"/>
<rect x="520" y="40" width="150" height="130" rx="8" fill="#F4F7F9" stroke="#9AAAB8"/><text x="595" y="62" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22303C">깊이 가설마다</text><text x="595" y="82" text-anchor="middle" font-size="10" fill="#22303C">이웃 뷰 특징을</text><text x="595" y="98" text-anchor="middle" font-size="10" fill="#22303C">그 평면으로 워핑(호모그래피)</text><text x="595" y="120" text-anchor="middle" font-size="10" fill="#22303C">뷰 간 특징이 비슷하면</text><text x="595" y="136" text-anchor="middle" font-size="10" fill="#22303C">= 그 깊이에 표면이 있다</text><text x="595" y="158" text-anchor="middle" font-size="10" fill="#166B3A">→ D 개 가설의 코스트 볼륨</text>
</svg>
<figcaption>평면 스윕. 참조 뷰의 한 픽셀 광선 위에 여러 깊이 가설을 놓고, 각 가설 위치를 이웃 뷰에 투영해 특징을 비교한다. 진짜 표면 깊이(초록)에서는 모든 뷰가 같은 지점을 보므로 특징이 일치하고, 다른 가설에서는 서로 다른 곳을 본다. MVSNet 은 이 과정을 미분 가능한 워핑으로 구현해 깊이 가설 × 픽셀의 코스트 볼륨을 만든다.</figcaption>
</figure>

가설 평면을 정면평행으로 두는 이 구조는 **평면 스윕(plane sweep)** 이라는 고전 기법 그대로다. 메모리가 병목이라 거친-정밀 계단식(CasMVSNet)이나 순환 정규화(R-MVSNet)로 완화한다.

전통 MVS(COLMAP 의 PatchMatch)는 여전히 강력하며, 특히 **정확도와 일반화**에서 학습 기반을 앞서는 영역이 있다. 반면 무텍스처 영역에서는 학습 기반이 우세하다. 이 상보성이 실무에서 두 방식을 결합하게 만든다.

## 4. 단안 깊이 — 무엇을 학습하는가

단안 깊이는 원리적으로 스케일이 결정되지 않는다(1장). 그래서 실제 방법들은 목표를 바꾼다.

| 출력 | 결정되지 않는 것 | 대표 |
|---|---|---|
| 상대 깊이 | 스케일 | MiDaS |
| 아핀 불변 역깊이 | 스케일 + 오프셋 | DPT, Depth Anything |
| 미터법 깊이 | (초점거리 가정 필요) | ZoeDepth, Metric3D |

**아핀 불변 학습**이 핵심 기법이다. 데이터셋마다 스케일·오프셋이 제각각이므로, 예측과 정답을 각각 중앙값·평균편차로 정규화한 뒤 손실을 계산한다. 그러면 성질이 다른 수십 개 데이터셋(스테레오 영화, 3D 스캔, SfM 결과)을 함께 쓸 수 있다. **손실 설계로 데이터 통합의 장벽을 없앤 것**이 MiDaS 계열 성공의 실질적 이유다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">정규화 전: 데이터셋마다 스케일·오프셋 다름</text><text x="510" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">중앙값 빼고 평균편차로 나눈 뒤</text>
<line x1="30" y1="170" x2="310" y2="170" stroke="#9AAAB8"/>
<polyline points="40,109 49,98 58,87 67,76 76,67 85,59 94,52 103,46 112,43 121,41 130,41 139,43 148,47 157,53 166,60 175,68 184,78 193,88 202,100 211,107 220,96 229,85 238,75 247,66 256,57 265,51 274,46 283,42 292,41 301,41" fill="none" stroke="#3D4A8C" stroke-width="2"/><polyline points="40,162 49,161 58,159 67,157 76,155 85,154 94,153 103,152 112,151 121,151 130,151 139,151 148,152 157,153 166,154 175,156 184,157 193,159 202,161 211,162 220,160 229,158 238,157 247,155 256,154 265,153 274,152 283,151 292,151 301,151" fill="none" stroke="#B7791F" stroke-width="2"/>
<text x="238" y="67" font-size="10.5" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">데이터셋 A (스테레오 영화)</text><text x="166" y="144" font-size="10.5" fill="#8A4B12" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">데이터셋 B (SfM)</text>
<line x1="370" y1="110" x2="650" y2="110" stroke="#9AAAB8"/>
<polyline points="380,154 389,143 398,132 407,122 416,113 425,105 434,98 443,93 452,90 461,88 470,88 479,90 488,94 497,99 506,106 515,114 524,124 533,134 542,145 551,152 560,141 569,131 578,121 587,112 596,104 605,97 614,93 623,89 632,88 641,88" fill="none" stroke="#3D4A8C" stroke-width="4" opacity="0.5"/><polyline points="380,154 389,143 398,132 407,122 416,113 425,105 434,98 443,93 452,90 461,88 470,88 479,90 488,94 497,99 506,106 515,114 524,124 533,134 542,145 551,152 560,141 569,131 578,121 587,112 596,104 605,97 614,93 623,89 632,88 641,88" fill="none" stroke="#B7791F" stroke-width="1.8" stroke-dasharray="5 3"/>
<text x="510" y="196" text-anchor="middle" font-size="10.5" fill="#166B3A">두 곡선이 완전히 겹친다 → 같은 손실로 함께 학습 가능</text>
</svg>
<figcaption>아핀 불변 손실의 원리. 같은 장면 구조라도 데이터셋마다 깊이의 단위·기준점이 달라(왼쪽) 그대로는 함께 학습할 수 없다. 예측과 정답을 각각 중앙값과 평균 절대편차로 정규화한 뒤 비교하면 스케일과 오프셋 차이가 사라져(오른쪽), 성격이 다른 수십 개 데이터셋을 한 모델에 쏟아부을 수 있다. 대가로 모델의 출력은 "상대적 깊이"가 된다.</figcaption>
</figure>

미터법 깊이를 내려면 초점거리를 알아야 한다. 같은 이미지라도 카메라 화각이 다르면 실제 거리가 다르기 때문이다. Metric3D 계열은 이미지를 표준 화각으로 정규화(canonical camera)해 이 모호성을 다룬다.

**자기지도 단안 깊이**(Monodepth2)는 라벨 없이 학습한다. 깊이와 자세를 함께 예측해 인접 프레임을 워핑하고 광도 오차를 최소화한다. 실무 요령이 성능을 좌우한다: 여러 프레임 재구성 오차의 **최소값**을 취해 가림을 처리하고, 정지 물체 마스킹으로 무한대 깊이 문제를 막는다.

## 5. 신뢰도 — 언제 믿을 것인가

깊이는 하위 시스템(장애물 회피, 로봇 파지)에 들어가므로 **틀렸을 때 알 수 있어야** 한다.

- 스테레오: 좌우 일관성, 비용 곡선의 봉우리 뾰족함(peak ratio), 텍스처 유무
- 학습 기반: 앙상블 분산, 테스트 시 증강 분산, 명시적 불확실성 회귀($\sigma$ 예측)
- MVS: 뷰 간 기하 일관성 검사(여러 뷰에서 재투영 일치 확인) — 실무에서 가장 신뢰도 높은 필터

단안 깊이는 **매끄럽고 그럴듯하지만 틀린** 출력을 내는 성질이 있다. 유리·거울·인쇄된 이미지에서 특히 그렇다. 안전이 걸린 응용에서 단안 깊이를 단독으로 쓰지 않는 이유다.

## 6. 센서 관점

| 센서 | 원리 | 강점 | 약점 |
|---|---|---|---|
| 패시브 스테레오 | 삼각측량 | 저비용, 실외 | 무텍스처, 원거리 오차 $Z^2$ |
| 구조광 | 패턴 투사 | 실내 정밀 | 햇빛에 취약, 근거리 |
| ToF/LiDAR | 비행시간 | 절대 거리, 원거리 | 해상도·비용, 반사 문제 |
| 단안 학습 | 사전분포 | 하드웨어 불필요 | 스케일 모호, 신뢰 어려움 |

실제 시스템은 융합한다. 라이다의 희소 깊이를 이미지로 조밀화하는 **깊이 완성(depth completion)** 이 대표적이며, 여기서는 기하(정확한 희소 측정)와 학습(조밀한 사전분포)이 각자의 강점으로 결합된다.

## 정리

- 고전 스테레오의 **센서스 변환**은 밝기 항등성 가정을 약화해 강건성을 얻는 설계다.
- **코스트 볼륨**은 아는 기하(정류 후 수평 대응)를 구조로 넣어 데이터 효율을 높인다.
- soft-argmax 는 **다봉 분포**에서 존재하지 않는 중간값을 낸다 — 가림 경계의 전형적 오류.
- MVS 는 평면 스윕 + 미분가능 워핑이며, 전통 방식이 정확도·일반화에서 여전히 경쟁력 있다.
- 단안 깊이는 **아핀 불변 손실**로 이종 데이터셋을 통합해 발전했다. 미터법에는 화각 정보가 필요하다.
- 깊이는 **신뢰도와 함께** 소비해야 한다. 단안은 그럴듯하게 틀리는 성질이 있다.
- 게인 ×1.6+20 으로 화소값이 SAD 527 만큼 달라져도 **센서스 비트열은 동일**하다.
- 전경 14·배경 46 의 이봉 분포에서 soft-argmax 는 **28** — 실재하지 않는 깊이를 낸다.
