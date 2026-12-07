---
id: aws-vpc
title: "VPC — 학습과 트윈이 사는 망"
level: core
minutes: 35
tags: ["VPC", "서브넷", "보안그룹", "엔드포인트"]
prereq: [aws-s3]
summary: "접속이 안 되면 모델이 틀린 게 아니라 라우트가 틀린 것이다"
---

> 학습 GPU 와 트윈 API 를 퍼블릭 서브넷에 올리면 편하다. 그 편의가 원본 경로를 인터넷에 올려 둔다. VPC 는 보안 상품이 아니라 **학습 트래픽이 S3 로 가는 길의 요금표**이기도 하다.

## 최소 토폴로지

한 VPC, 두 종류의 서브넷이면 시작된다.

| 서브넷 | 두는 것 | 인터넷 |
|---|---|---|
| **프라이빗** | SageMaker 훈련 잡, GPU EC2, 트윈 워커 | NAT 또는 엔드포인트만. 인바운드 없음 |
| **퍼블릭** | NAT 게이트웨이, 로드밸런서, 배스천 | 필요 최소 |

보안 그룹은 상태 있는 방화벽이다. NACL 은 서브넷 단위의 추가 층. 실무 사고는 거의 **SG 인바운드가 22를 세상에 연 것** 아니면 **아웃바운드가 S3를 못 나가는 것**이다. 학습 잡 SG 는 인바운드 비우고, 아웃바운드는 VPC 엔드포인트와 로그 그룹만.

리눅스 장의 서브넷·라우팅과 같은 그림이다. 클라우드에서만 다른 점은 **게이트웨이 엔드포인트**다.

## S3 게이트웨이 엔드포인트

프라이빗 서브넷의 학습 노드가 `s3://org-curated` 를 읽으려면 패킷이 어디로 가야 하는가.

| 경로 | 결과 |
|---|---|
| NAT → 인터넷 → S3 퍼블릭 엔드포인트 | 동작한다. **데이터 처리 요금 + 느림** |
| **S3 게이트웨이 엔드포인트** | VPC 라우트 테이블에 prefix list 가 생긴다. 트래픽이 AWS 백본으로만 간다 |

큐레이트 데이터가 테라바이트면 이 한 칸이 월 청구를 가른다. Gateway endpoint 는 리전 내 S3/DynamoDB 전용이고 요금이 없다. SageMaker 잡을 VPC 에 붙일 때는 서브넷과 보안 그룹만 지정한다. 그 서브넷의 라우트 테이블에 게이트웨이 엔드포인트가 연결돼 있어야 잡이 S3 에 닿는다. 엔드포인트가 없으면 잡은 입력을 내려받지 못한 채 실패한다.

<figure>
<svg width="680" viewBox="0 0 680 270" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="av1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="av2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker><marker id="av3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="14" y="14" width="456" height="226" rx="10" fill="#F4F7F9" stroke="#9AAAB8"/><text x="26" y="32" font-size="10.5" font-weight="700" fill="#22303C">VPC 10.0.0.0/16 · ap-northeast-2</text>
<rect x="30" y="42" width="380" height="84" rx="8" fill="#FFF" stroke="#C9D3DD"/><text x="40" y="58" font-size="10" font-weight="700" fill="#5E6B78">퍼블릭 서브넷</text>
<rect x="60" y="68" width="90" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="105" y="87" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">ALB</text><text x="105" y="102" text-anchor="middle" font-size="10" fill="#22303C">트윈 API</text><rect x="300" y="68" width="90" height="44" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="345" y="87" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">NAT GW</text><text x="345" y="102" text-anchor="middle" font-size="10" fill="#8A4B12">시간·GB 과금</text>
<rect x="30" y="138" width="380" height="94" rx="8" fill="#FFF" stroke="#3D4A8C"/><text x="40" y="154" font-size="10" font-weight="700" fill="#3D4A8C">프라이빗 서브넷</text>
<rect x="44" y="162" width="110" height="48" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="99" y="183" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">학습 잡</text><text x="99" y="198" text-anchor="middle" font-size="10" fill="#8B3DBE">SG: 인바운드 없음</text>
<text x="176" y="198" font-size="9.5" font-weight="700" fill="#22303C">라우트 테이블</text><text x="176" y="212" font-size="9.5" fill="#22303C">pl-xxxx (S3) → vpce · 0.0.0.0/0 → nat</text><text x="176" y="225" font-size="9" fill="#5E6B78">더 구체적인 S3 경로가 이긴다</text>
<rect x="404" y="160" width="112" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="460" y="179" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">S3 게이트웨이</text><text x="460" y="194" text-anchor="middle" font-size="10" fill="#166B3A">엔드포인트 · 무료</text>
<rect x="544" y="150" width="124" height="60" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="606" y="177" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">S3 (같은 리전)</text><text x="606" y="192" text-anchor="middle" font-size="10" fill="#166B3A">curated · artifacts</text><rect x="544" y="60" width="124" height="52" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="606" y="83" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">인터넷</text><text x="606" y="98" text-anchor="middle" font-size="10" fill="#22303C">패키지 저장소 등</text>
<path d="M154,182 H402" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#av3)"/><path d="M516,182 H542" stroke="#1F8A4C" stroke-width="2.2" marker-end="url(#av3)"/>
<path d="M110,162 C110,138 330,140 340,114" fill="none" stroke="#D6455D" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#av2)"/>
<path d="M390,102 C470,104 500,150 542,162" fill="none" stroke="#D6455D" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#av2)"/>
<path d="M390,82 H542" stroke="#9AAAB8" stroke-width="1.3" marker-end="url(#av1)"/>
<text x="270" y="176" text-anchor="middle" font-size="9.5" fill="#166B3A">엔드포인트 있음: 내부망 · 요금 없음</text>
<text x="20" y="260" font-size="10" fill="#D6455D">빨간 점선 = 엔드포인트가 없을 때 S3 트래픽이 NAT 를 거쳐 가는 길 (GB 당 처리 요금) · 회색 = 정말 인터넷이 필요한 트래픽</text>
</svg>
<figcaption>프라이빗 서브넷의 학습 잡이 S3 에 닿는 두 길. 라우트 테이블에 S3 게이트웨이 엔드포인트가 연결돼 있으면 S3 행 트래픽은 그 경로(초록)로 가고, 요금 없이 AWS 내부망만 지난다. 엔드포인트가 없으면 같은 트래픽이 기본 경로인 NAT 게이트웨이(빨간 점선)를 타서 GB 당 처리 요금이 붙는다. 테라바이트 단위 학습 데이터에서는 이 한 줄이 월 청구서를 가른다. NAT 는 패키지 설치처럼 정말 인터넷이 필요한 트래픽(회색)에만 쓴다.</figcaption>
</figure>

인터페이스 엔드포인트(PrivateLink)는 Secrets Manager, CloudWatch, ECR 에 쓴다. 여기에는 시간당·처리량 요금이 있으므로 “모든 서비스에 엔드포인트”는 낭비다. **매일 쓰는 관리형 API + S3** 만 넣는다.

## 지상국과 VPC

Ground Station 데이터 플로는 두 갈래다.

1. **S3 기록** — 안테나가 우리 버킷에 직접 쓴다. VPC 가 필요 없다. 버킷 정책이 벽이다
2. **EC2 데이터플로 엔드포인트** — 광대역/실시간 처리. 엔드포인트가 **특정 VPC·서브넷·SG** 에 산다. 콘택 시간에 그 ENI 로 스트림이 들어온다

실시간 복조를 우리가 하면 2번이 필요하고, 대부분의 저장·학습 경로는 1번으로 충분하다. “일단 EC2 엔드포인트를 만들자”는 운영 면적을 늘린다.

## 트윈 API

트윈 조회를 사내 도구에 붙이면 ALB 를 퍼블릭에 두고 워커는 프라이빗에 둔다. 인증은 IAM·Cognito·사내 IdP. 보안 그룹은 ALB → 워커 포트만. 워커가 raw 버킷을 읽게 하지 말고 artifacts 의 스냅샷만.

## 접속이 안 될 때

1. 라우트 테이블에 `0.0.0.0/0 → NAT` 또는 S3 prefix list 가 있는가
2. SG 아웃바운드가 443 을 막았는가
3. 버킷 정책이 `aws:SourceVpce` 를 강제하는데 엔드포인트를 안 붙였는가
4. 학습 잡과 버킷 리전이 다른가

모델 코드를 의심하기 전에 이 네 줄을 본다.

## 정리

- GPU·워커는 프라이빗, NAT/ALB 만 퍼블릭.
- 학습이 S3 를 읽을 때는 게이트웨이 엔드포인트가 기본이다. NAT 로 테라바이트를 빼지 않는다.
- Ground Station S3 전송은 VPC 밖 경로. EC2 데이터플로는 필요할 때만.
- 버킷 정책의 `SourceVpce` 와 엔드포인트는 한 쌍이다.
- 학습 실패의 상당수는 권한 다음으로 라우트다.
