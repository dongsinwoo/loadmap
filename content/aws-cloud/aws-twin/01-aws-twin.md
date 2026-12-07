---
id: aws-twin
title: "디지털 트윈 — 상태 모델이지 3D 뷰어가 아니다"
level: advanced
minutes: 36
tags: ["TwinMaker", "시계열", "엔티티", "스냅샷"]
prereq: [aws-s3, aws-train]
summary: "위성과 공정과 샘플을 같은 시각에 물어보는 방법"
---

> 디지털 트윈을 화면으로 시작하면 데모가 되고, **엔티티와 시간**으로 시작하면 운영이 된다. 우리가 트윈에 묻는 질문은 “위성이 지금 어디 있고, 그 패스에서 받은 샘플 공정은 어제 대비 무엇이 달랐는가”다. 3D 장면은 그 답의 껍질이다.

## 트윈에 들어가는 세 세계

우주 의약에서 한 트윈이 먹는 데이터는 출처가 셋이다.

| 세계 | 예 | AWS 로 들어오는 길 |
|---|---|---|
| **위성** | 궤도, 전력, 열, 페이로드 상태 | Ground Station → `org-raw/sat` → curated 텔레메트리 |
| **지상·공정** | 배양·정제·환경 챔버 | 계측기 → IoT Core 또는 직접 S3 `lab/` |
| **모델** | 예측 궤도, 공정 이상 점수 | SageMaker 배치 추론 → `org-artifacts` |

TwinMaker 는 이 셋을 **엔티티-컴포넌트**로 묶는 작업실이다. 엔티티 `sat-07`, 컴포넌트 `power`, `thermal`, `payload`. 엔티티 `reactor-a`, 컴포넌트 `temp`, `ph`, `batch-id`. 관계는 “이 배치가 이 패스의 다운링크 원본을 썼다”.

AWS IoT TwinMaker 가 맞지 않으면 같은 모델을 직접 짜도 된다. 핵심은 제품 이름이 아니라 **시간으로 정렬된 상태**다.

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="aw1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="20" y="44" font-size="10.5" font-weight="700" fill="#22303C">위성 텔레메트리</text><text x="20" y="58" font-size="9" fill="#5E6B78">스트림 · 초 단위</text><line x1="150" y1="40" x2="450" y2="40" stroke="#E1E7EC"/><circle cx="150" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="153" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="156" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="159" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="162" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="165" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="168" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="171" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="174" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="177" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="180" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="183" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="186" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="189" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="192" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="195" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="198" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="201" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="204" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="207" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="210" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="213" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="216" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="219" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="222" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="225" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="228" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="231" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="234" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="237" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="240" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="243" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="246" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="249" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="252" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="255" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="258" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="261" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="264" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="267" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="270" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="273" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="276" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="279" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="282" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="285" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="288" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="291" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="294" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="297" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="300" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="303" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="306" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="309" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="312" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="315" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="318" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="321" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="324" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="327" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="330" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="333" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="336" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="339" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="342" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="345" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="348" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="351" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="354" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="357" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="360" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="363" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="366" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="369" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="372" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="375" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="378" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="381" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="384" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="387" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="390" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="393" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="396" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="399" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="402" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="405" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="408" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="411" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="414" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="417" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="420" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="423" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="426" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="429" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="432" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="435" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="438" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="441" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="444" cy="40" r="1.6" fill="#3D4A8C"/><circle cx="447" cy="40" r="1.6" fill="#3D4A8C"/><text x="458" y="44" font-size="9.5" fill="#3D4A8C">2초 전</text><text x="20" y="96" font-size="10.5" font-weight="700" fill="#22303C">공정 배치 기록</text><text x="20" y="110" font-size="9" fill="#5E6B78">S3 스냅샷 · 수 시간</text><line x1="150" y1="92" x2="450" y2="92" stroke="#E1E7EC"/><rect x="190" y="86" width="10" height="12" rx="2" fill="#B7791F"/><rect x="280" y="86" width="10" height="12" rx="2" fill="#B7791F"/><rect x="355" y="86" width="10" height="12" rx="2" fill="#B7791F"/><path d="M366,92 H447" stroke="#B7791F" stroke-dasharray="3 3"/><text x="458" y="96" font-size="9.5" fill="#B7791F">3시간 전</text><text x="20" y="148" font-size="10.5" font-weight="700" fill="#22303C">모델 이상 점수</text><text x="20" y="162" font-size="9" fill="#5E6B78">배치 추론 · 콘택 뒤</text><line x1="150" y1="144" x2="450" y2="144" stroke="#E1E7EC"/><rect x="205" y="138" width="10" height="12" rx="2" fill="#8B3DBE"/><rect x="301" y="138" width="10" height="12" rx="2" fill="#8B3DBE"/><path d="M312,144 H447" stroke="#8B3DBE" stroke-dasharray="3 3"/><text x="458" y="148" font-size="9.5" fill="#8B3DBE">4.8시간 전</text>
<line x1="450" y1="20" x2="450" y2="160" stroke="#D6455D" stroke-width="2"/><text x="450" y="176" text-anchor="middle" font-size="10" fill="#D6455D">질의 시각 t</text>
<text x="150" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">0h</text><text x="210" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">2h</text><text x="270" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">4h</text><text x="330" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">6h</text><text x="390" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">8h</text><text x="450" y="176" text-anchor="middle" font-size="9" fill="#5E6B78"></text>
<rect x="520" y="34" width="150" height="124" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="595" y="56" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">sat-07 @ t</text>
<text x="532" y="84" font-size="9.5" fill="#3D4A8C">temp 21.4 °C · 2초 전</text><text x="532" y="110" font-size="9.5" fill="#8A4B12">batch-041 성적 · 3h 전</text><text x="532" y="136" font-size="9.5" fill="#8B3DBE">이상 점수 0.12 · 4.8h 전</text>
<text x="20" y="206" font-size="10" fill="#22303C">각 줄에서 t 이전의 마지막 값을 가져와 한 엔티티 상태로 합친다 — 값마다 "언제 값인가"를 함께 보여야 한다</text>
<text x="20" y="226" font-size="10" fill="#D6455D">나이를 숨기고 모두 "현재"로 보이면 4.8시간 전 점수가 실시간처럼 읽힌다 (가짜 실시간)</text>
</svg>
<figcaption>트윈 조회의 실제 동작. 운영자가 "지금 sat-07 상태"를 물으면 트윈은 갱신 주기가 전혀 다른 세 출처에서 각각 질의 시각 이전의 마지막 값을 꺼내 하나로 합친다. 텔레메트리는 몇 초 전 값이지만 공정 기록과 모델 점수는 몇 시간 전 값이다. 그래서 화면과 API 모두 값마다 기준 시각을 같이 내보내야 하고, 이것이 엔티티와 timestamp 로 설계를 시작하는 이유다.</figcaption>
</figure>

## 실시간과 배치를 섞지 않는다

위성 하우스킵핑은 초 단위, 공정 배치는 시간 단위, 학습 점수는 콘택 이후 몇 시간 뒤다. 전부 “라이브”로 만들면 빈 값을 실시간인 척하게 된다.

| 갱신 | 쓰는 곳 |
|---|---|
| **스트림** (IoT, Timestream) | 지금 추적 중인가, 챔버 온도가 벗어났는가 |
| **배치 스냅샷** (S3) | 어제 패스의 요약, 배치 성적서, 모델 점수 |
| **느리게 변하는 속성** | 위성 사양, 장비 교정일, 규제 문서 링크 |

TwinMaker 커넥터는 시계열 저장소와 S3 를 함께 가리킬 수 있다. 속성을 어디에 둘지는 **얼마나 자주 변하고, 얼마나 오래 보관하는가**로 고른다. 성적서는 S3 객체 하나가 맞고, 초당 온도는 시계열이다.

## 의약이 트윈에 요구하는 것

공간 트윈과 달리 배치 기록이 **감사 대상**이다. 트윈이 보여 준 값이 어느 curated 객체·어느 모델 버전에서 왔는지 링크가 있어야 한다. 화면 캡처는 증거가 아니다.

- 엔티티 `batch-2026-041` 에 `sourceObjects[]`, `modelVersion`, `contactIds[]`
- 원본 raw 는 링크로만. 트윈 역할은 raw 를 나열할 권한이 없다
- 수정은 덮어쓰기가 아니라 새 스냅샷. S3 버전이 곧 이력

## 만들지 말아야 할 트윈

- 센서가 아직 안 붙었는데 3D 공장부터 발주
- 위성마다 다른 속성 이름을 커넥터에서 매핑하지 않고 화면에 하드코딩
- 학습 모델이 내는 점수를 “현재 상태” 칸에 넣어 텔레메트리와 구분되지 않게 함

먼저 적을 문장: **“운영자가 월요일 아침에 무엇을 묻는가.”** 그 질문 세 개가 엔티티 목록이다.

## 정리

- 트윈은 엔티티+시간이다. TwinMaker 는 구현체 중 하나.
- 위성·랩·모델 점수를 같은 ID 체계로 맞춘다. 화면은 나중.
- 스트림과 배치 스냅샷을 섞어 “가짜 실시간”을 만들지 않는다.
- 규제 데이터는 출처 객체와 모델 버전을 스냅샷에 남긴다.
- 트윈 역할은 curated/artifacts 만. raw 를 열지 않는다.
