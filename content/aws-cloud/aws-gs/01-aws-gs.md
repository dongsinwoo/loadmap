---
id: aws-gs
title: "Ground Station — 콘택이 버킷이 되는 순간"
level: advanced
minutes: 38
tags: ["Ground Station", "콘택", "미션프로파일", "다운링크"]
prereq: [aws-s3, aws-vpc]
summary: "안테나를 빌리는 것이지, 위성과 라이선스를 사는 것이 아니다"
---

> AWS Ground Station 은 세계 곳곳의 안테나를 **시간 단위로 빌리는 서비스**다. 위성을 올려 주는 서비스가 아니고, 주파수 허가도 대신 받아 주지 않는다. 우리가 가진 것(위성, 궤도, 라이선스, 변조 방식)을 미션 프로파일에 넣어야 콘택이 열린다.

## 한 콘택의 생애

1. **위성·위치·시각**을 고른다. 위성이 그 안테나 시야에 들어오는 창만 예약할 수 있다
2. **미션 프로파일**이 주파수, 대역폭, 데이터 흐름(안테나 → 복조 → S3 또는 EC2)을 정한다
3. 예약이 **콘택(Contact)** 이다. 상태가 SCHEDULED → COMPLETED 또는 FAILED
4. 성공하면 recording config 에 지정한 버킷·프리픽스에 객체가 생긴다. 버킷 이름은 `aws-groundstation` 으로 시작해야 하고, 프리픽스에는 위성 ID·날짜 같은 템플릿 값을 넣을 수 있다
5. S3 이벤트가 전처리 잡을 깨운다

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ag1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="ag2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<rect x="14" y="30" width="120" height="52" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="74" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">시야 창</text><text x="74" y="68" text-anchor="middle" font-size="10" fill="#3D4A8C">궤도 · 안테나 위치</text><rect x="160" y="30" width="120" height="52" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="220" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">콘택 예약</text><text x="220" y="68" text-anchor="middle" font-size="10" fill="#8A4B12">미션 프로파일</text><rect x="306" y="30" width="120" height="52" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="366" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">다운링크</text><text x="366" y="68" text-anchor="middle" font-size="10" fill="#166B3A">S3 recording</text><rect x="452" y="30" width="100" height="52" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="502" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">S3 객체</text><text x="502" y="68" text-anchor="middle" font-size="10" fill="#166B3A">aws-groundstation-*</text><rect x="578" y="30" width="90" height="52" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="623" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">이벤트</text><text x="623" y="68" text-anchor="middle" font-size="10" fill="#8B3DBE">전처리 잡</text>
<path d="M134,56 L158,56" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#ag1)"/><path d="M280,56 L304,56" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#ag1)"/><path d="M426,56 L450,56" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#ag1)"/><path d="M552,56 L576,56" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#ag1)"/>
<path d="M220,82 L220,124" stroke="#D6455D" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ag2)"/><rect x="155" y="126" width="130" height="44" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="220" y="144" text-anchor="middle" font-size="10" font-weight="700" fill="#D6455D">예약 실패</text><text x="220" y="160" text-anchor="middle" font-size="9.5" fill="#D6455D">슬롯 경합</text><path d="M366,82 L366,124" stroke="#D6455D" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ag2)"/><rect x="301" y="126" width="130" height="44" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="366" y="144" text-anchor="middle" font-size="10" font-weight="700" fill="#D6455D">FAILED</text><text x="366" y="160" text-anchor="middle" font-size="9.5" fill="#D6455D">기상 · 간섭 · 낡은 궤도</text><path d="M502,82 L502,124" stroke="#D6455D" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ag2)"/><rect x="437" y="126" width="130" height="44" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="502" y="144" text-anchor="middle" font-size="10" font-weight="700" fill="#D6455D">COMPLETED · 객체 0</text><text x="502" y="160" text-anchor="middle" font-size="9.5" fill="#D6455D">역할 · Deny · 버킷 이름</text>
<rect x="140" y="196" width="440" height="30" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="360" y="215" text-anchor="middle" font-size="10" fill="#22303C">contacts.jsonl — 실패도 contact-id · 상태 · 원인을 한 줄로 기록</text>
<path d="M220,170 L260,194" stroke="#9AAAB8" stroke-width="1.2" marker-end="url(#ag1)"/><path d="M366,170 L366,194" stroke="#9AAAB8" stroke-width="1.2" marker-end="url(#ag1)"/><path d="M502,170 L462,194" stroke="#9AAAB8" stroke-width="1.2" marker-end="url(#ag1)"/>
</svg>
<figcaption>콘택 하나의 생애와 갈림길. 위성이 안테나 시야에 들어오는 창을 골라 미션 프로파일로 예약하면, 콘택 시간에 다운링크가 지정한 버킷에 기록되고 새 객체 이벤트가 전처리를 깨운다. 실패는 세 지점에서 생기는데, 특히 마지막처럼 무선은 성공했는데 저장이 막힌 경우는 기록을 남기지 않으면 "데이터가 안 왔다"와 구분되지 않는다. 지나간 패스는 다시 오지 않으므로 실패도 데이터로 남긴다.</figcaption>
</figure>

## AWS 가 하는 일 / 우리가 하는 일

| AWS | 우리 |
|---|---|
| 안테나, 추적, 예약 슬롯 | 위성 NORAD/에페메리스, 주파수 허가 |
| 선택적 복조·디코드 구성 | 미션에 맞는 구성 값, 암호화 키 |
| 지정 버킷·ENI 로 전송 | 버킷 정책, 프리픽스, 다음 잡 |
| 콘택 상태 API | 스케줄과 궤도 계획의 일치, 실패 대응 |

Wideband Digital IF 를 받아 우리가 소프트웨어 무선으로 복조하는 흐름은 EC2 + Ground Station Agent 다. 저장만 필요하면 S3 recording config 가 운영이 훨씬 작다.

> **패스를 놓치면 그 궤도 데이터는 없다.** 재전송을 위성이 지원하지 않으면 raw 는 영원히 빈 칸이다. 그래서 콘택 알람은 학습 잡 알람보다 우선순위가 높다.

## 스케줄과 리전

안테나는 오레건·아일랜드·케이프 등 **위성이 보이는 곳**에 있다. 버킷을 서울에 두면 다운링크 직후 리전 복사가 발생한다. 선택지는 셋이다.

1. 안테나 리전에 raw 를 받고, 복제 규칙으로 서울 curated 이전 (원본은 수신 리전에 보존)
2. 전송 대상을 처음부터 서울 버킷으로 (전송 시간·비용 감수)
3. 학습도 수신 리전에서 돌리고 모델만 서울로

“항상 서울”이 규제(데이터가 국내에 있어야 함)면 2 또는 1의 국내 복제 완료를 게이트로 둔다. 학습 잡이 복제 전에 빈 프리픽스를 읽지 않게 **복제 완료 이벤트**를 기다린다.

## 실패를 데이터로 남긴다

COMPLETED 가 아닌 콘택도 `org-raw/sat/<id>/contacts.jsonl` 같은 운영 로그에 한 줄로 남긴다. 원인 예:

- 기상·간섭으로 링크 품질 저하
- 에페메리스가 낡아 안테나가 빈 하늘을 추적
- 역할·버킷 정책 오류 (무선은 성공, 저장 실패)
- 슬롯 경합으로 예약 실패

학습 파이프라인은 “오늘 패스 목록”이 아니라 **실제로 도착한 contact-id 매니페스트**를 입력으로 쓴다.

## 정리

- Ground Station 은 안테나 시간이다. 위성과 주파수 허가는 전제 조건이다.
- 기본 경로는 콘택 → S3 raw → 이벤트 → 전처리. EC2 데이터플로는 실시간 필요가 있을 때.
- 안테나 리전과 버킷 리전을 한 쌍으로 설계한다.
- 실패한 콘택도 기록한다. 빈 데이터와 무선 실패를 가른다.
- `gs-delivery` 역할과 버킷 정책이 안 맞으면 하늘에선 성공, 디스크엔 없다.
