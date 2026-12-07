---
id: aws-train
title: "학습 작업 — GPU 를 켜기 전에 데이터가 어디 있는가"
level: core
minutes: 36
tags: ["SageMaker", "EC2", "Spot", "학습"]
prereq: [aws-s3, aws-vpc]
summary: "유휴 GPU 가 지상국 다음으로 비싼 실수다"
---

> 우리 학습의 입력은 노트북 폴더가 아니라 `s3://org-curated/...` 다. 프레임워크 선택보다 먼저 정할 것은 **누가, 어느 리전에서, 얼마나 오래 GPU 를 붙잡고 있는가**다.

## 세 가지 실행기

| 방식 | 맞을 때 | 비쌀 때 |
|---|---|---|
| **SageMaker Training** | 잡 하나가 시작-종료로 닫히고, 메트릭·체크포인트를 S3 에 자동으로 남기고 싶을 때 | 잡 밖에서 장시간 디버깅, 특수 드라이버 |
| **EC2 GPU** (p4/p5/g5) | 커널·네트워크·멀티노드를 직접 조일 때, 상시 실험실 | 인스턴스를 끄는 습관이 없을 때 |
| **Batch / SageMaker 파이프라인** | 콘택이 올 때마다 같은 전처리·학습을 반복 | 한 번 돌려 보는 탐색 |

처음부터 EKS 학습 클러스터를 올리지 않는다. 데이터 매니페스트 → 한 잡 → 아티팩트 버킷이 닫히면 SageMaker Training 이면 충분하다. 클러스터는 “항상 켜진 실험실”이 필요할 때.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="at1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="20" width="170" height="52" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="105" y="43" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">org-curated</text><text x="105" y="58" text-anchor="middle" font-size="10" fill="#166B3A">매니페스트로 입력</text><rect x="255" y="20" width="170" height="52" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="340" y="43" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">훈련 잡 (Spot)</text><text x="340" y="58" text-anchor="middle" font-size="10" fill="#8A4B12">VPC + S3 엔드포인트</text><rect x="490" y="20" width="170" height="52" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="575" y="43" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">org-artifacts</text><text x="575" y="58" text-anchor="middle" font-size="10" fill="#3D4A8C">체크포인트 · 모델</text>
<path d="M190,46 H253" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#at1)"/><path d="M425,46 H488" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#at1)"/>
<text x="221" y="40" text-anchor="middle" font-size="9" fill="#B7791F">읽기</text><text x="456" y="40" text-anchor="middle" font-size="9" fill="#B7791F">30분마다 쓰기</text>
<text x="20" y="104" font-size="10.5" font-weight="700" fill="#22303C">10시간 학습 · Spot 중단 2회</text>
<text x="60" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">0h</text><text x="176" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">2h</text><text x="292" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">4h</text><text x="408" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">6h</text><text x="524" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">8h</text><text x="640" y="178" text-anchor="middle" font-size="9.5" fill="#5E6B78">10h</text>
<rect x="60" y="122" width="186" height="24" rx="4" fill="#E6C98F"/><rect x="234" y="122" width="12" height="24" fill="#F6C9D1"/>
<rect x="254" y="122" width="212" height="24" rx="4" fill="#E6C98F"/><rect x="457" y="122" width="9" height="24" fill="#F6C9D1"/>
<rect x="475" y="122" width="185" height="24" rx="4" fill="#E6C98F"/>
<line x1="60" y1="118" x2="60" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="89" y1="118" x2="89" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="118" y1="118" x2="118" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="147" y1="118" x2="147" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="176" y1="118" x2="176" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="205" y1="118" x2="205" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="234" y1="118" x2="234" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="263" y1="118" x2="263" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="292" y1="118" x2="292" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="321" y1="118" x2="321" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="350" y1="118" x2="350" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="379" y1="118" x2="379" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="408" y1="118" x2="408" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="437" y1="118" x2="437" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="466" y1="118" x2="466" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="495" y1="118" x2="495" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="524" y1="118" x2="524" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="553" y1="118" x2="553" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="582" y1="118" x2="582" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="611" y1="118" x2="611" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/><line x1="640" y1="118" x2="640" y2="150" stroke="#3D4A8C" stroke-width="1" opacity="0.5"/>
<path d="M246,112 l-5,-8 h10 z" fill="#D6455D"/><path d="M466,112 l-5,-8 h10 z" fill="#D6455D"/>
<text x="246" y="100" text-anchor="middle" font-size="9.5" fill="#D6455D">중단</text><text x="466" y="100" text-anchor="middle" font-size="9.5" fill="#D6455D">중단</text>
<text x="666" y="138" font-size="9.5" fill="#166B3A">완료</text>
<text x="60" y="200" font-size="10" fill="#22303C">세로선 = 체크포인트 · 빨강 = 중단으로 잃은 구간 (마지막 체크포인트 이후, 최대 30분)</text>
<text x="60" y="218" font-size="10" fill="#22303C">재시작 대기 ~10분 포함 총 10.7h · 체크포인트가 로컬 디스크에만 있었다면 3.2h·3.7h 를 통째로 다시 돈다</text>
<text x="60" y="238" font-size="10" fill="#5E6B78">SageMaker 관리형 Spot 은 checkpoint_s3_uri 를 주면 /opt/ml/checkpoints 를 S3 와 동기화한다</text>
</svg>
<figcaption>Spot 학습이 중단을 견디는 방식. 학습 잡은 정해진 간격으로 체크포인트를 아티팩트 버킷에 남기고, 인스턴스가 회수되면 새 인스턴스에서 마지막 체크포인트부터 이어 간다. 중단 한 번에 잃는 것은 체크포인트 간격만큼이므로, 간격을 짧게 할수록 손실은 줄고 저장 비용·시간은 는다. 체크포인트를 인스턴스 디스크에만 두면 중단될 때마다 처음부터 다시 돈다.</figcaption>
</figure>

## 데이터가 GPU 보다 먼저다

위성 원본을 잡 안에서 전처리하면 GPU 가 디코드를 기다린다. 콘택 이벤트 직후 **CPU 잡**이 curated 를 만들고, 학습은 그 매니페스트만 읽는다.

- 입력은 명시적 목록(매니페스트). `ListBucket` 으로 그날 폴더를 긁지 않는다. 늦게 도착한 콘택이 섞인다
- 리전이 같아야 한다. 서울 잡이 오레건 raw 를 매 배치 스트리밍하면 학습이 아니라 네트워크 벤치마크가 된다
- 작은 파일이 수백만이면 S3 지연이 모델을 지배한다. WebDataset· tar · parquet 로 묶는다
- FSx for Lustre 는 같은 데이터를 여러 잡이 반복 읽을 때. 한 번 읽고 끝나는 잡은 S3 로 충분하다

## Spot 과 유휴

Spot 은 가격이 내려가는 대신 **중단**된다. 체크포인트를 `org-artifacts/models/<run>/` 에 두고 재개 가능하게 짠다. Spot 할인은 인스턴스·시점에 따라 대략 50~90% 라서, 중단이 두려워 온디맨드만 쓰면 같은 예산으로 돌릴 수 있는 실험 수가 몇 분의 1로 준다. 체크포인트가 있으면 중단은 재시작 몇 분으로 끝난다.

더 비싼 실수는 **실험이 끝났는데 g5 가 켜져 있는 것**이다. SageMaker 잡은 종료 시 인스턴스를 죽인다. EC2 실험실은 알람(일일 비용, idle GPU)과 자동 stop 이 없으면 지상국 예산을 먹는다.

## SageMaker 에 넣을 것 / 넣지 말 것

넣을 것: 학습 스크립트, 컨테이너 이미지(버전 고정), 하이퍼파라미터, 입력/출력 S3 URI, VPC 설정, 실행 역할.

넣지 말 것: 액세스 키, 원본 버킷 ARN, “일단 전체 `s3:*`”. 데이터 식별이 필요한 의약 피처는 전처리 단계에서 제거되거나 토큰화된 채 curated 에만 존재해야 한다.

모델 아티팩트는 AI 실무 장의 규칙과 같다. 가중치 + 전처리 + 데이터 버전(어느 contact-id 집합인지) + git SHA. 위성 모델은 **어떤 패스로 학습했는지**가 재현의 전부다.

## 정리

- 실행기는 SageMaker 잡 → 필요하면 EC2. EKS 는 상시 실험실이 있을 때.
- 학습은 curated 매니페스트만 읽는다. GPU 앞에서 원본을 풀지 않는다.
- 게이트웨이 엔드포인트 + 동일 리전. 스트리밍 이그레스를 학습으로 착각하지 않는다.
- Spot 은 S3 체크포인트와 한 쌍. 유휴 GPU 알람이 없으면 EC2 를 쓰지 않는다.
- 아티팩트에 contact-id 집합을 남긴다. 패스 목록이 곧 데이터 버전이다.
