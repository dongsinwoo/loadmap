---
id: cv-detectors
title: "객체 검출 — 개수를 모르는 출력을 어떻게 학습시키는가"
level: advanced
minutes: 36
tags: ["앵커", "FPN", "라벨할당", "NMS", "포컬로스"]
prereq: [cv-backbone]
summary: "가변 개수 출력, 극단적 클래스 불균형, 다중 스케일 — 검출의 세 난제와 그 해법"
---

## 1. 분류와 다른 점

분류는 고정 크기 출력이지만 검출은 **몇 개가 나올지 모른다**. 여기서 세 가지 구조적 난제가 파생된다.

1. **집합 예측**: 순서 없는 가변 개수 출력에 손실을 어떻게 정의하는가
2. **극단적 불균형**: 배경 후보가 물체보다 $10^3\sim10^4$ 배 많다
3. **다중 스케일**: 같은 이미지에 10px 와 500px 물체가 공존한다

전통적 검출기는 이를 **후보를 촘촘히 깔고 각각을 분류·회귀**하는 방식으로 우회했다. 후보 개수가 고정되므로 문제가 분류 문제로 환원된다. 대신 후보 중복이 생겨 NMS 라는 후처리가 필요해진다.

## 2. 2단계와 1단계

**2단계(Faster R-CNN)**: RPN 이 클래스 무관 후보를 뽑고 → RoIAlign 으로 특징을 잘라 → 분류·회귀. 후보 단계에서 배경 대부분을 걸러 두 번째 단계의 불균형이 완화된다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cve" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="20" y="22" font-size="12" font-weight="700" fill="#3D4A8C">2단계 (Faster R-CNN)</text>
<rect x="20" y="32" width="100" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="70" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">백본+FPN</text><rect x="150" y="32" width="120" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="210" y="51" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">RPN</text><text x="210" y="66" text-anchor="middle" font-size="10" fill="#3D4A8C">후보 ~1000개</text><rect x="300" y="32" width="110" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="355" y="51" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">RoIAlign</text><text x="355" y="66" text-anchor="middle" font-size="10" fill="#3D4A8C">후보별 7×7 특징</text><rect x="440" y="32" width="120" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="500" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">분류·박스 정련</text><rect x="590" y="32" width="80" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="630" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">NMS</text>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#cve)"><path d="M120,54 H148"/><path d="M270,54 H298"/><path d="M410,54 H438"/><path d="M560,54 H588"/></g>
<text x="210" y="92" text-anchor="middle" font-size="10" fill="#166B3A">배경 대부분을 여기서 걸러냄</text>
<text x="20" y="128" font-size="12" font-weight="700" fill="#1F8A4C">1단계 (RetinaNet · FCOS · YOLO)</text>
<rect x="20" y="138" width="100" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="70" y="164" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">백본+FPN</text><rect x="150" y="138" width="410" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="355" y="157" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">모든 위치에서 바로 분류 + 박스 회귀</text><text x="355" y="172" text-anchor="middle" font-size="10" fill="#166B3A">레벨 P3~P7 × 위치 수만 개 — 배경 불균형을 포컬 로스로</text><rect x="590" y="138" width="80" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="630" y="164" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">NMS</text>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#cve)"><path d="M120,160 H148"/><path d="M560,160 H588"/></g>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">2단계: 정확·느림 · 1단계: 빠르고 단순, 대신 불균형과 할당 규칙이 성능을 좌우</text>
</svg>
<figcaption>두 계열의 구조 차이. 2단계 검출기는 "물체가 있을 법한 곳"을 먼저 추려 두 번째 단계가 균형 잡힌 소수 후보만 다루게 한다. 1단계 검출기는 그 걸러내기를 생략하고 모든 위치에서 바로 예측하므로, 수만 개의 쉬운 배경을 어떻게 다룰지(포컬 로스)와 어떤 위치를 어떤 정답에 책임지울지(라벨 할당)가 핵심 설계가 된다.</figcaption>
</figure>

**RoIAlign** 이 중요한 이유는 정밀도다. 이전의 RoIPool 은 후보 좌표를 특징맵 격자에 **반올림**해 최대 0.5 특징픽셀(스트라이드 16이면 8 원본픽셀)의 오정렬을 만들었다. RoIAlign 은 이중선형 보간으로 이를 제거해 분할 성능을 크게 올렸다. **양자화 오차 하나가 마스크 품질을 지배**한 사례다.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="30" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="56" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="82" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="108" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="134" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="160" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="186" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="30" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="56" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="82" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="108" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="134" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="160" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="186" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="30" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="56" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="82" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="108" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="134" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="160" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="186" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="30" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="56" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="82" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="108" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="134" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="160" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="186" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="30" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="56" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="82" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="108" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="134" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="160" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="186" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="30" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="56" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="82" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="108" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="134" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="160" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="186" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="30" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="56" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="82" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="108" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="134" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="160" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="186" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="71.6" y="63.800000000000004" width="96.2" height="88.39999999999999" fill="none" stroke="#1F8A4C" stroke-width="2.4"/><rect x="82" y="56" width="104" height="78" fill="#D6455D" opacity="0.18" stroke="#D6455D" stroke-width="2" stroke-dasharray="5 3"/><rect x="380" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="406" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="432" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="458" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="484" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="510" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="536" y="30" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="380" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="406" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="432" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="458" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="484" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="510" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="536" y="56" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="380" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="406" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="432" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="458" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="484" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="510" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="536" y="82" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="380" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="406" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="432" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="458" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="484" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="510" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="536" y="108" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="380" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="406" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="432" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="458" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="484" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="510" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="536" y="134" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="380" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="406" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="432" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="458" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="484" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="510" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="536" y="160" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="380" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="406" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="432" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="458" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="484" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="510" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="536" y="186" width="26" height="26" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="421.6" y="63.800000000000004" width="96.2" height="88.39999999999999" fill="none" stroke="#1F8A4C" stroke-width="2.4"/><rect x="421.6" y="63.800000000000004" width="48.1" height="44.199999999999996" fill="none" stroke="#3D4A8C" stroke-dasharray="3 2"/><circle cx="433.6" cy="74.9" r="3" fill="#3D4A8C"/><circle cx="433.6" cy="97.0" r="3" fill="#3D4A8C"/><circle cx="457.7" cy="74.9" r="3" fill="#3D4A8C"/><circle cx="457.7" cy="97.0" r="3" fill="#3D4A8C"/><rect x="421.6" y="108" width="48.1" height="44.199999999999996" fill="none" stroke="#3D4A8C" stroke-dasharray="3 2"/><circle cx="433.6" cy="119.0" r="3" fill="#3D4A8C"/><circle cx="433.6" cy="141.2" r="3" fill="#3D4A8C"/><circle cx="457.7" cy="119.0" r="3" fill="#3D4A8C"/><circle cx="457.7" cy="141.2" r="3" fill="#3D4A8C"/><rect x="469.70000000000005" y="63.800000000000004" width="48.1" height="44.199999999999996" fill="none" stroke="#3D4A8C" stroke-dasharray="3 2"/><circle cx="481.7" cy="74.9" r="3" fill="#3D4A8C"/><circle cx="481.7" cy="97.0" r="3" fill="#3D4A8C"/><circle cx="505.8" cy="74.9" r="3" fill="#3D4A8C"/><circle cx="505.8" cy="97.0" r="3" fill="#3D4A8C"/><rect x="469.70000000000005" y="108" width="48.1" height="44.199999999999996" fill="none" stroke="#3D4A8C" stroke-dasharray="3 2"/><circle cx="481.7" cy="119.0" r="3" fill="#3D4A8C"/><circle cx="481.7" cy="141.2" r="3" fill="#3D4A8C"/><circle cx="505.8" cy="119.0" r="3" fill="#3D4A8C"/><circle cx="505.8" cy="141.2" r="3" fill="#3D4A8C"/>
<text x="121" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">RoIPool: 격자로 반올림</text><text x="471" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">RoIAlign: 반올림 없이 보간</text>
<text x="121" y="230" text-anchor="middle" font-size="10.5" fill="#22303C">초록 = 실제 후보, 빨강 = 반올림된 영역</text><text x="121" y="246" text-anchor="middle" font-size="10" fill="#5E6B78">격자 1칸 = 스트라이드 16 → 원본 최대 ±8px 어긋남</text>
<text x="471" y="230" text-anchor="middle" font-size="10.5" fill="#22303C">2×2 출력 칸마다 4개 표본점(●)</text><text x="471" y="246" text-anchor="middle" font-size="10" fill="#5E6B78">각 점은 주변 4 셀의 이중선형 보간</text>
<text x="235" y="130" font-size="10.5" fill="#5E6B78">특징맵</text><text x="235" y="144" font-size="10.5" fill="#5E6B78">7×7 셀</text>
</svg>
<figcaption>RoIPool 은 후보 박스 좌표를 특징맵 격자에 맞춰 반올림하므로, 실제 후보(초록)와 잘라낸 영역(빨강)이 어긋난다. 분류에는 별 문제가 없지만 픽셀 단위 마스크에는 치명적이다. RoIAlign 은 좌표를 그대로 두고 칸마다 표본점의 값을 이중선형 보간으로 읽어, 이 양자화 오차를 없앴다.</figcaption>
</figure>

**1단계(RetinaNet, YOLO, FCOS)**: 특징맵 위치마다 직접 예측. 빠르지만 배경 불균형을 정면으로 맞는다. **포컬 로스**가 그 해법이다.

$$FL(p_t)=-(1-p_t)^\gamma\log p_t$$

쉬운 배경 예제($p_t\to1$)의 손실을 $(1-p_t)^\gamma$ 로 눌러, 수만 개의 쉬운 음성이 소수 양성을 압도하는 현상을 막는다. $\gamma=2$ 가 표준이다. 문제를 데이터 샘플링(하드 네거티브 마이닝)이 아니라 **손실 재가중**으로 푼 것이 발상의 요점이며, 이 아이디어는 검출 밖에서도 널리 재사용된다.

## 3. 다중 스케일 — FPN

작은 물체는 고해상도 얕은 층에서 잘 보이지만 얕은 층에는 의미 정보가 부족하다. **FPN(feature pyramid network)** 은 상향 경로의 고해상도 특징과 하향 경로의 강한 의미를 가로 연결로 합쳐, **모든 레벨을 의미적으로 강하게** 만든다.

$$P_l = \mathrm{Conv}_{1\times1}(C_l) + \mathrm{Upsample}(P_{l+1})$$

<figure>
<svg width="680" viewBox="0 0 680 270" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="cvf" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="210" width="160" height="40" fill="#E4E8F8" stroke="#3D4A8C"/><text x="100" y="234" text-anchor="middle" font-size="10.5" fill="#3D4A8C">C2</text>
<rect x="320" y="210" width="160" height="40" fill="#E7F5EC" stroke="#1F8A4C"/><text x="400" y="234" text-anchor="middle" font-size="10.5" fill="#166B3A">P2</text>
<path d="M184,230 H314" stroke="#B7791F" stroke-width="1.5" marker-end="url(#cvf)"/><text x="250" y="225" text-anchor="middle" font-size="10" fill="#8A4B12">1×1 conv</text>
<path d="M100,210 V192" stroke="#5E6B78" stroke-width="1.3" marker-end="url(#cvf)"/><path d="M400,190 V208" stroke="#1F8A4C" stroke-width="1.5" marker-end="url(#cvf)"/><text x="406" y="204" font-size="10" fill="#166B3A">×2 업샘플 후 더함</text>
<text x="490" y="234" font-size="10" fill="#5E6B78">작은 물체 담당</text><rect x="45" y="158" width="110" height="32" fill="#E4E8F8" stroke="#3D4A8C"/><text x="100" y="178" text-anchor="middle" font-size="10.5" fill="#3D4A8C">C3</text>
<rect x="345" y="158" width="110" height="32" fill="#E7F5EC" stroke="#1F8A4C"/><text x="400" y="178" text-anchor="middle" font-size="10.5" fill="#166B3A">P3</text>
<path d="M159,174 H339" stroke="#B7791F" stroke-width="1.5" marker-end="url(#cvf)"/><text x="250" y="169" text-anchor="middle" font-size="10" fill="#8A4B12">1×1 conv</text>
<path d="M100,158 V132" stroke="#5E6B78" stroke-width="1.3" marker-end="url(#cvf)"/><path d="M400,130 V156" stroke="#1F8A4C" stroke-width="1.5" marker-end="url(#cvf)"/><text x="406" y="148" font-size="10" fill="#166B3A">×2 업샘플 후 더함</text>
<rect x="65" y="105" width="70" height="25" fill="#E4E8F8" stroke="#3D4A8C"/><text x="100" y="121.5" text-anchor="middle" font-size="10.5" fill="#3D4A8C">C4</text>
<rect x="365" y="105" width="70" height="25" fill="#E7F5EC" stroke="#1F8A4C"/><text x="400" y="121.5" text-anchor="middle" font-size="10.5" fill="#166B3A">P4</text>
<path d="M139,117.5 H359" stroke="#B7791F" stroke-width="1.5" marker-end="url(#cvf)"/><text x="250" y="112.5" text-anchor="middle" font-size="10" fill="#8A4B12">1×1 conv</text>
<path d="M100,105 V72" stroke="#5E6B78" stroke-width="1.3" marker-end="url(#cvf)"/><path d="M400,70 V103" stroke="#1F8A4C" stroke-width="1.5" marker-end="url(#cvf)"/><text x="406" y="91.5" font-size="10" fill="#166B3A">×2 업샘플 후 더함</text>
<rect x="80" y="51" width="40" height="19" fill="#E4E8F8" stroke="#3D4A8C"/><text x="100" y="64.5" text-anchor="middle" font-size="10.5" fill="#3D4A8C">C5</text>
<rect x="380" y="51" width="40" height="19" fill="#E7F5EC" stroke="#1F8A4C"/><text x="400" y="64.5" text-anchor="middle" font-size="10.5" fill="#166B3A">P5</text>
<path d="M124,60.5 H374" stroke="#B7791F" stroke-width="1.5" marker-end="url(#cvf)"/><text x="250" y="55.5" text-anchor="middle" font-size="10" fill="#8A4B12">1×1 conv</text>

<text x="430" y="64.5" font-size="10" fill="#5E6B78">큰 물체 담당</text>
<text x="100" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">상향 (백본)</text><text x="400" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">하향 + 가로 연결</text>
<text x="560" y="110" font-size="10.5" fill="#22303C">고해상도 레벨도</text><text x="560" y="126" font-size="10.5" fill="#22303C">위에서 내려온</text><text x="560" y="142" font-size="10.5" fill="#22303C">의미 정보를 받는다</text>
</svg>
<figcaption>FPN 의 구조. 백본의 얕은 단계(C2)는 해상도는 높지만 "무엇인지"에 대한 정보가 약하고, 깊은 단계(C5)는 그 반대다. 하향 경로가 깊은 층의 의미를 업샘플해 내려보내고 가로 연결로 같은 해상도의 세부를 더하면, 모든 레벨 P2~P5 가 해상도와 의미를 함께 갖게 된다. 각 레벨은 자기 크기대의 물체만 담당한다.</figcaption>
</figure>

레벨별로 담당 물체 크기를 나누어 각 레벨이 좁은 스케일 범위만 책임진다. 앞 장의 이미지 피라미드를 특징 공간에서, 한 번의 순전파로 수행하는 셈이다. 이후 PANet(하향 경로 추가), BiFPN(가중 융합) 등으로 확장되었다.

## 4. 라벨 할당 — 조용한 핵심

"어떤 예측을 어떤 정답에 책임지울 것인가"가 검출 성능을 가르는, 그러나 논문 제목에는 잘 드러나지 않는 요소다.

| 방식 | 규칙 | 특징 |
|---|---|---|
| 앵커 기반 IoU | IoU>0.5 양성, <0.4 음성 | 앵커 크기·비율 하이퍼파라미터 필요 |
| **FCOS(앵커프리)** | 정답 박스 안 위치, 레벨은 크기로 | 하이퍼파라미터 감소 |
| ATSS | 통계로 IoU 임계 자동 결정 | 앵커/앵커프리 격차 대부분 해소 |
| OTA/SimOTA | **최적수송**으로 전역 할당 | YOLOX 등 채택, 성능 우수 |

ATSS 논문의 결론이 시사적이다. 앵커 기반과 앵커프리의 성능 차이는 구조가 아니라 **할당 규칙의 차이**에서 거의 전부 나왔다. 아키텍처를 바꾸기 전에 할당을 점검하는 것이 비용 대비 효과가 크다.

**중심성(centerness)** 이나 IoU 예측 분기를 두어 분류 점수와 지역화 품질의 불일치를 보정하는 것도 표준 관행이다. 분류 확신도가 높다고 박스가 정확한 것은 아니기 때문이다.

## 5. 박스 회귀 손실

$L_1$ 손실은 스케일에 의존하고 평가 지표(IoU)와 어긋난다. 그래서 IoU 계열 손실이 표준이 되었다.

- **IoU 손실**: 겹치지 않으면 기울기 0 → 학습 불가
- **GIoU**: 최소 포함 박스를 이용해 비겹침에도 기울기 제공
- **DIoU/CIoU**: 중심 거리와 종횡비를 추가해 수렴 가속

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="470" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<rect x="203" y="30" width="267" height="150" fill="#FDF1F3" opacity="0.6"/><text x="337" y="46" text-anchor="middle" font-size="10.5" fill="#D6455D">겹침 없음</text>
<polyline points="70,180 73,176 77,173 80,170 83,166 87,163 90,160 93,158 97,155 100,152 103,150 107,148 110,145 113,143 117,141 120,139 123,137 127,135 130,133 133,132 137,130 140,128 143,127 147,125 150,124 153,122 157,121 160,120 163,118 167,117 170,116 173,115 177,113 180,112 183,111 187,110 190,109 193,108 197,107 200,106 203,105 207,105 210,105 213,105 217,105 220,105 223,105 227,105 230,105 233,105 237,105 240,105 243,105 247,105 250,105 253,105 257,105 260,105 263,105 267,105 270,105 273,105 277,105 280,105 283,105 287,105 290,105 293,105 297,105 300,105 303,105 307,105 310,105 313,105 317,105 320,105 323,105 327,105 330,105 333,105 337,105 340,105 343,105 347,105 350,105 353,105 357,105 360,105 363,105 367,105 370,105 373,105 377,105 380,105 383,105 387,105 390,105 393,105 397,105 400,105 403,105 407,105 410,105 413,105 417,105 420,105 423,105 427,105 430,105 433,105 437,105 440,105 443,105 447,105 450,105 453,105 457,105 460,105 463,105 467,105 470,105" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<polyline points="70,180 73,176 77,173 80,170 83,166 87,163 90,160 93,158 97,155 100,152 103,150 107,148 110,145 113,143 117,141 120,139 123,137 127,135 130,133 133,132 137,130 140,128 143,127 147,125 150,124 153,122 157,121 160,120 163,118 167,117 170,116 173,115 177,113 180,112 183,111 187,110 190,109 193,108 197,107 200,106 203,105 207,104 210,103 213,102 217,101 220,101 223,100 227,99 230,98 233,97 237,97 240,96 243,95 247,95 250,94 253,93 257,93 260,92 263,91 267,91 270,90 273,89 277,89 280,88 283,88 287,87 290,87 293,86 297,86 300,85 303,85 307,84 310,84 313,83 317,83 320,82 323,82 327,81 330,81 333,80 337,80 340,80 343,79 347,79 350,78 353,78 357,78 360,77 363,77 367,77 370,76 373,76 377,75 380,75 383,75 387,74 390,74 393,74 397,73 400,73 403,73 407,73 410,72 413,72 417,72 420,71 423,71 427,71 430,71 433,70 437,70 440,70 443,69 447,69 450,69 453,69 457,68 460,68 463,68 467,68 470,68" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<text x="363" y="97" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">1 − IoU: 평평 → 기울기 0</text><text x="297" y="64" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">1 − GIoU: 계속 증가</text>
<text x="64" y="184" text-anchor="end" font-size="10" fill="#5E6B78">0</text><text x="64" y="109" text-anchor="end" font-size="10" fill="#5E6B78">1</text><text x="64" y="34" text-anchor="end" font-size="10" fill="#5E6B78">2</text><text x="70" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="203" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">1</text><text x="337" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">2</text><text x="470" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">3</text>
<text x="270" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">예측 박스를 정답에서 오른쪽으로 민 거리 (박스 너비 단위)</text>
<rect x="510" y="70" width="50" height="50" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><rect x="600" y="70" width="50" height="50" fill="none" stroke="#D6455D" stroke-width="2"/><rect x="506" y="66" width="148" height="58" fill="none" stroke="#8B3DBE" stroke-dasharray="4 3"/>
<text x="580" y="144" text-anchor="middle" font-size="10" fill="#8B3DBE">최소 포함 박스 C</text><text x="580" y="158" text-anchor="middle" font-size="10" fill="#5E6B78">GIoU = IoU − 빈 공간/C</text>
</svg>
<figcaption>IoU 손실과 GIoU 손실을 박스를 밀어 가며 계산한 결과. 두 박스가 떨어지는 순간 IoU 는 0 으로 고정되어 "얼마나 멀리 떨어졌는지"를 전혀 알려 주지 못하고 기울기도 사라진다. GIoU 는 두 박스를 감싸는 최소 박스 C 안의 빈 공간을 벌점으로 더해, 떨어져 있어도 가까워지는 방향으로 기울기를 준다.</figcaption>
</figure>

여기서도 원칙은 하나다. **평가 지표와 손실을 정렬하라.** 대리 손실을 쓸수록 지표와의 간극이 성능 상한을 만든다.

## 6. NMS 와 그 이후

**NMS(non-maximum suppression)**: 점수 순으로 정렬해 최고 점수 박스를 취하고, IoU 가 임계 이상인 나머지를 제거한다. 문제는 명확하다.

- 밀집 장면(군중)에서 진짜 물체를 지운다
- IoU 임계가 하이퍼파라미터이며 데이터셋마다 다르다
- 미분 불가능해 학습에 포함되지 않는다 — **모델은 중복을 만들도록 학습되고, 후처리가 치운다**

<figure>
<svg width="680" viewBox="0 0 680 246" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="60" y="60" width="90" height="140" fill="none" stroke="#1F8A4C" stroke-width="2.2" /><text x="62" y="54" text-anchor="start" font-size="10.5" font-weight="700" fill="#166B3A">A 0.95</text><rect x="85" y="58" width="90" height="140" fill="none" stroke="#D6455D" stroke-width="2.2" /><text x="177" y="52" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D">B 0.9</text><rect x="68" y="66" width="88" height="140" fill="none" stroke="#9AAAB8" stroke-width="2.2" stroke-dasharray="4 3"/><text x="76" y="222" text-anchor="start" font-size="10.5" font-weight="700" fill="#5E6B78">A′ 0.7</text><rect x="260" y="70" width="80" height="130" fill="none" stroke="#1F8A4C" stroke-width="2.2" /><text x="262" y="64" text-anchor="start" font-size="10.5" font-weight="700" fill="#166B3A">C 0.85</text>
<text x="200" y="236" text-anchor="middle" font-size="10.5" fill="#5E6B78">A, B = 서로 겹쳐 선 두 사람, A′ = A 의 중복 예측</text>
<g font-size="10.5" fill="#22303C"><text x="380" y="50" font-weight="700">NMS (IoU 임계 0.5)</text>
<text x="380" y="72">1. 최고 점수 A(0.95) 채택</text>
<text x="380" y="92">2. IoU(A, B) = 0.55 → <tspan fill="#D6455D" font-weight="700">B 제거 ✗</tspan></text>
<text x="380" y="112">3. IoU(A, A′) = 0.79 → A′ 제거 ✓</text>
<text x="380" y="132">4. C(0.85) 채택 (A 와 겹침 0.00)</text>
<text x="380" y="164" fill="#D6455D">진짜 사람 B 를 중복으로 오인해 지웠다</text>
<text x="380" y="184" fill="#5E6B78">임계를 0.6 으로 올리면 B 는 살지만</text><text x="380" y="200" fill="#5E6B78">다른 장면에서 중복이 남는다</text></g>
</svg>
<figcaption>밀집 장면에서 NMS 가 실패하는 전형. NMS 는 "많이 겹치면 같은 물체"라고 가정하는데, 군중 속 사람들은 실제로 많이 겹친다. 이 판단은 학습되지 않는 고정 규칙이라 임계 하나로 두 오류(중복 남김 vs 진짜 지움)를 동시에 줄일 수 없다 — DETR 류 집합 예측이 NMS 를 없애려는 이유다.</figcaption>
</figure>

Soft-NMS(제거 대신 점수 감쇠), 학습형 NMS 등이 완화책이지만 근본 해결은 다음 절의 집합 예측이다.

## 7. 평가 지표

**AP(average precision)** 는 정밀도-재현율 곡선 아래 면적이다. COCO 의 mAP 는 IoU 임계 0.5:0.05:0.95 의 10개 값을 평균한다. 이 설계 때문에 mAP 는 **지역화 정밀도에 매우 민감**하며, AP50 만 보면 박스가 엉성해도 높게 나온다.

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="56" font-size="11" font-weight="700" fill="#B7791F">엉성한 박스 IoU 0.62</text><rect x="180" y="40" width="40" height="24" rx="3" fill="#B7791F" opacity="0.85" stroke="#B7791F"/><text x="200" y="56" text-anchor="middle" font-size="10" fill="#FFF">0.50</text><rect x="224" y="40" width="40" height="24" rx="3" fill="#B7791F" opacity="0.85" stroke="#B7791F"/><text x="244" y="56" text-anchor="middle" font-size="10" fill="#FFF">0.55</text><rect x="268" y="40" width="40" height="24" rx="3" fill="#B7791F" opacity="0.85" stroke="#B7791F"/><text x="288" y="56" text-anchor="middle" font-size="10" fill="#FFF">0.60</text><rect x="312" y="40" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="332" y="56" text-anchor="middle" font-size="10" fill="#9AAAB8">0.65</text><rect x="356" y="40" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="376" y="56" text-anchor="middle" font-size="10" fill="#9AAAB8">0.70</text><rect x="400" y="40" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="420" y="56" text-anchor="middle" font-size="10" fill="#9AAAB8">0.75</text><rect x="444" y="40" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="464" y="56" text-anchor="middle" font-size="10" fill="#9AAAB8">0.80</text><rect x="488" y="40" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="508" y="56" text-anchor="middle" font-size="10" fill="#9AAAB8">0.85</text><rect x="532" y="40" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="552" y="56" text-anchor="middle" font-size="10" fill="#9AAAB8">0.90</text><rect x="576" y="40" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="596" y="56" text-anchor="middle" font-size="10" fill="#9AAAB8">0.95</text><text x="672" y="56" text-anchor="end" font-size="11" font-weight="700" fill="#B7791F">3/10</text><text x="20" y="116" font-size="11" font-weight="700" fill="#1F8A4C">정밀한 박스 IoU 0.88</text><rect x="180" y="100" width="40" height="24" rx="3" fill="#1F8A4C" opacity="0.85" stroke="#1F8A4C"/><text x="200" y="116" text-anchor="middle" font-size="10" fill="#FFF">0.50</text><rect x="224" y="100" width="40" height="24" rx="3" fill="#1F8A4C" opacity="0.85" stroke="#1F8A4C"/><text x="244" y="116" text-anchor="middle" font-size="10" fill="#FFF">0.55</text><rect x="268" y="100" width="40" height="24" rx="3" fill="#1F8A4C" opacity="0.85" stroke="#1F8A4C"/><text x="288" y="116" text-anchor="middle" font-size="10" fill="#FFF">0.60</text><rect x="312" y="100" width="40" height="24" rx="3" fill="#1F8A4C" opacity="0.85" stroke="#1F8A4C"/><text x="332" y="116" text-anchor="middle" font-size="10" fill="#FFF">0.65</text><rect x="356" y="100" width="40" height="24" rx="3" fill="#1F8A4C" opacity="0.85" stroke="#1F8A4C"/><text x="376" y="116" text-anchor="middle" font-size="10" fill="#FFF">0.70</text><rect x="400" y="100" width="40" height="24" rx="3" fill="#1F8A4C" opacity="0.85" stroke="#1F8A4C"/><text x="420" y="116" text-anchor="middle" font-size="10" fill="#FFF">0.75</text><rect x="444" y="100" width="40" height="24" rx="3" fill="#1F8A4C" opacity="0.85" stroke="#1F8A4C"/><text x="464" y="116" text-anchor="middle" font-size="10" fill="#FFF">0.80</text><rect x="488" y="100" width="40" height="24" rx="3" fill="#1F8A4C" opacity="0.85" stroke="#1F8A4C"/><text x="508" y="116" text-anchor="middle" font-size="10" fill="#FFF">0.85</text><rect x="532" y="100" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="552" y="116" text-anchor="middle" font-size="10" fill="#9AAAB8">0.90</text><rect x="576" y="100" width="40" height="24" rx="3" fill="#F4F7F9" opacity="1" stroke="#E1E7EC"/><text x="596" y="116" text-anchor="middle" font-size="10" fill="#9AAAB8">0.95</text><text x="672" y="116" text-anchor="end" font-size="11" font-weight="700" fill="#1F8A4C">8/10</text>
<text x="420" y="152" text-anchor="middle" font-size="10.5" fill="#5E6B78">COCO mAP 는 IoU 임계 0.50 ~ 0.95 열 개에서 각각 정답 여부를 판정해 평균 낸다</text>
</svg>
<figcaption>같은 물체를 "찾기는 했지만" 박스 정밀도가 다른 두 예측. AP50 기준으로는 둘 다 정답이지만, COCO mAP 에서는 엉성한 박스가 10개 임계 중 3개에서만 정답으로 인정된다. mAP 가 지역화 품질에 민감한 이유이며, AP50 과 mAP 의 차이가 크다면 박스 정밀도가 병목이라는 신호다.</figcaption>
</figure>

읽을 때 주의할 점:

- $\text{AP}_S/\text{AP}_M/\text{AP}_L$ 를 분리해 보라. 총 mAP 개선이 큰 물체에서만 왔을 수 있다.
- mAP 는 **점수 캘리브레이션을 반영하지 않는다**. 순위만 본다. 실제 배포에서는 임계를 골라야 하므로 임계에서의 정밀도/재현율을 따로 봐야 한다.
- 클래스 불균형이 심하면 클래스별 AP 분포를 봐야 한다. 평균은 소수 클래스의 붕괴를 가린다.

## 정리

- 검출의 세 난제는 **가변 개수 출력, 배경 불균형, 다중 스케일**이며 각 해법이 구조를 결정했다.
- **포컬 로스**는 불균형을 샘플링이 아닌 손실 재가중으로 해결한다.
- **FPN** 은 모든 레벨을 의미적으로 강하게 만들어 다중 스케일을 한 번의 순전파로 처리한다.
- 앵커/앵커프리 성능 차이의 대부분은 **라벨 할당 규칙**에서 온다(ATSS). 할당을 먼저 점검하라.
- 박스 손실은 평가 지표와 정렬되어야 한다 → **GIoU/CIoU**.
- **NMS** 는 밀집 장면에서 실패하고 학습에 포함되지 않는 후처리다.
- mAP 는 지역화 정밀도에 민감하고 캘리브레이션을 무시한다 — 크기별·클래스별로 쪼개 보라.
- RoIPool 의 반올림은 스트라이드 16 에서 원본 **최대 ±8px** 오정렬 — RoIAlign 은 보간으로 이를 없앤다.
- 떨어진 박스에서 IoU 손실은 기울기 0, **GIoU 는 최소 포함 박스로 거리 신호**를 준다.
- IoU 0.62 박스는 AP50 에선 정답이지만 COCO mAP 에선 10개 임계 중 3개에서만 인정된다.
