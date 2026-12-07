---
id: aws-map
title: "우리 회사의 AWS 지도"
level: basic
minutes: 32
tags: ["공유책임", "리전", "데이터경로", "Ground Station"]
prereq: []
summary: "서비스 목록이 아니라 데이터가 흐르는 길을 먼저 그린다"
---

> 이 과목을 여는 이유는 자격증이 아니라 **우리 데이터가 AWS 위에서 어떻게 태어나고 쓰이는가**다. 위성 패스가 지상국 콘택이 되고, 콘택이 S3 객체가 되고, 그 객체가 학습 작업과 디지털 트윈을 먹인다. 이 한 줄을 그릴 수 있어야 IAM·VPC·비용을 고를 자리가 생긴다.

## 왜 AWS인가

클라우드를 고른 것이 아니라 **쓸 서비스가 AWS에 있어서** 클라우드 업무가 생긴다. Ground Station, S3, SageMaker, TwinMaker 가 한 계정 안에 붙는 구성이 우리 경로와 맞다. GCP나 Azure로 같은 길을 만들 수는 있지만, 지상국 안테나와 학습 작업과 객체 스토리지가 이미 한 벤더에 모여 있으면 그 벤더의 권한·네트워크·청구서를 배우는 것이 업무다.

리눅스마스터에서 본 IaaS/PaaS/SaaS 구분은 여기서 이렇게 쓰인다.

| 우리가 손대는 것 | 모델 | 예 |
|---|---|---|
| 가상 머신·GPU·VPC | IaaS | EC2, 직접 올린 학습 클러스터 |
| 학습 작업·트윈 워크스페이스 | 관리형 (PaaS에 가까움) | SageMaker Training, TwinMaker |
| 그대로 쓰는 완성품 | SaaS | 사내 메일·협업 도구. AWS 업무 범위 밖 |

> **관리형이라고 책임이 사라지지 않는다.** 공유 책임 모델에서 AWS는 안테나·데이터센터·하이퍼바이저를 지키고, 버킷 정책·암호화 키·누가 객체를 읽는지·학습 데이터가 어느 리전에 있는지는 우리 몫이다. 제약·의약 데이터가 섞이면 이 경계가 감사가 된다.

## 리전 · AZ · 계정

**리전**은 데이터가 사는 나라고, **AZ**는 그 안의 독립된 건물 묶음이다. 학습 GPU와 버킷을 다른 리전에 두면 매 에폭마다 대륙을 건너는 이그레스 비용이 나온다. Ground Station 안테나는 위성이 보이는 **그 위치의 리전**에 있고, 우리 버킷은 보통 서울(`ap-northeast-2`)에 둔다. 이 두 리전이 다르면 “콘택은 성공했는데 객체가 늦게, 비싸게 도착한다”.

**계정**은 청구와 권한의 벽이다. 연구용 학습 계정과 운영용 지상국 계정을 나누면 실수로 원본을 지우는 반경이 줄어든다. 처음부터 Organizations 로 나누지 못해도, “이 버킷은 원본, 저 버킷은 파생물”만이라도 계정 또는 프리픽스로 갈라 둔다.

## 한 줄로 그리는 데이터 경로

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="am1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="am2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<rect x="400" y="22" width="270" height="150" rx="10" fill="none" stroke="#3D4A8C" stroke-dasharray="5 4"/><text x="660" y="38" text-anchor="end" font-size="10" font-weight="700" fill="#3D4A8C">VPC (프라이빗 서브넷)</text>
<rect x="14" y="60" width="100" height="52" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="64" y="83" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">위성</text><text x="64" y="98" text-anchor="middle" font-size="10" fill="#3D4A8C">패스 · 텔레메트리</text><rect x="146" y="60" width="110" height="52" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="201" y="83" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">Ground Station</text><text x="201" y="98" text-anchor="middle" font-size="10" fill="#8A4B12">콘택 · 다운링크</text>
<rect x="288" y="46" width="96" height="40" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="336" y="63" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">S3 raw</text><text x="336" y="78" text-anchor="middle" font-size="10" fill="#166B3A">원본</text><rect x="288" y="104" width="96" height="40" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="336" y="121" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">S3 curated</text><text x="336" y="136" text-anchor="middle" font-size="10" fill="#166B3A">전처리 결과</text>
<rect x="420" y="50" width="110" height="52" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="475" y="73" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">학습</text><text x="475" y="88" text-anchor="middle" font-size="10" fill="#8B3DBE">SageMaker / GPU</text><rect x="560" y="50" width="100" height="52" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="610" y="73" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">트윈</text><text x="610" y="88" text-anchor="middle" font-size="10" fill="#D6455D">상태 · 장면</text>
<rect x="420" y="118" width="110" height="40" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="475" y="135" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">S3 artifacts</text><text x="475" y="150" text-anchor="middle" font-size="10" fill="#166B3A">모델 · 스냅샷</text>
<path d="M114,86 L144,86" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#am1)"/><path d="M256,78 L286,68" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#am1)"/><path d="M336,86 L336,102" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#am1)"/><path d="M384,124 L418,86" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#am1)"/><path d="M475,102 L475,116" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#am1)"/><path d="M530,138 L580,104" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#am1)"/>
<rect x="14" y="170" width="100" height="46" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="64" y="190" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">실험실·공정</text><text x="64" y="205" text-anchor="middle" font-size="10" fill="#22303C">계측기 · 센서</text><path d="M114,186 L300,146" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#am1)"/>
<text x="203" y="56" text-anchor="middle" font-size="9" fill="#B7791F">gs-delivery</text><text x="484" y="113" font-size="9" fill="#B7791F">train-job</text><text x="566" y="132" font-size="9" fill="#B7791F">twin-reader</text>
<text x="344" y="98" font-size="9" fill="#5E6B78">전처리 잡</text>
<text x="20" y="240" font-size="10" fill="#5E6B78">주황 글씨 = 그 화살표를 허용하는 IAM 역할 · 점선 상자 = VPC 가 감싸는 구간 · 원본(raw)과 파생물(curated·artifacts)은 처음부터 다른 버킷</text>
</svg>
<figcaption>우리 업무의 뼈대. 위성 패스가 Ground Station 콘택을 거쳐 원본 버킷에 떨어지고, 전처리 잡이 학습용 데이터를 만들고, 학습이 모델을, 트윈이 그 결과와 텔레메트리를 읽는다. 화살표 하나하나를 IAM 역할이 허용하고, 계산이 일어나는 구간은 VPC 안에 있다. 새 서비스는 이 길에 칸을 더하는 것이지 길을 대체하지 않는다.</figcaption>
</figure>

네 갈래가 한 버킷 체계에서 만난다.

1. **위성** — 페이로드 이미지, 하우스킵핑, 궤도 요소
2. **지상국** — AWS Ground Station 콘택. 성공하면 객체가 S3에 생긴다
3. **실험실·공정** — 샘플 측정, 환경 센서. 위성보다 파일은 작지만 규제가 무겁다
4. **파생물** — 전처리 결과, 모델 아티팩트, 트윈 스냅샷

> **원본은 다시 찍을 수 없다.** 위성 패스는 지나간 창이고, 샘플은 소비된다. 원본 버킷은 삭제보다 보존이 기본이다. 학습이 만든 체크포인트와 원본을 같은 폴더에 섞지 않는다.

## 이 과목에서 다루지 않는 것

- 위성 자체 설계, RF 라이선스 취득 절차의 법률 세부는 현업 문서에 맡긴다. 다만 Ground Station 은 **안테나만 빌려 주는 서비스**라서 위성과 주파수 라이선스는 우리가 갖고 있어야 한다는 사실은 알아야 한다
- SageMaker의 모든 알고리즘 카탈로그. 모델 선택은 AI 실무·딥러닝 과목
- 멀티클라우드 비교표. 지금 일은 AWS 계정 안에서 터진다

## 첫 주에 그릴 그림

콘솔을 열기 전에 종이에 다섯 칸만 적는다.

| 칸 | 오늘 적을 것 |
|---|---|
| 원본이 어디서 태어나는가 | 콘택 / 랩 PC / 계측기 |
| 어느 버킷·프리픽스에 떨어지는가 | 이름 규칙이 없으면 지금 정한다 |
| 누가 읽는가 | 학습 역할, 트윈 커넥터, 사람 |
| 어느 리전인가 | 안테나와 버킷이 같은가 |
| 지워지면 재현되는가 | 원본은 대개 아니오 |

이 표가 비어 있으면 다음 장의 IAM은 “관리자 키 하나”로 줄어든다. 표가 있으면 역할 이름이 표에서 나온다.

## 정리

- 우리 클라우드 업무의 이유는 AWS 서비스(지상국·S3·학습·트윈)가 한 경로에 붙기 때문이다.
- 공유 책임: AWS는 시설, 우리는 권한·암호화·데이터 위치.
- 리전을 가르면 돈과 지연이 생긴다. 안테나와 버킷 리전을 항상 같이 본다.
- 원본과 파생물을 버킷 또는 프리픽스로 분리한다. 원본은 재촬영이 안 된다.
- 서비스를 추가하기 전에 데이터가 흐르는 다섯 칸을 적는다.
