---
id: aws-iam
title: "IAM — 누가 무엇을 하는가"
level: core
minutes: 37
tags: ["IAM", "역할", "정책", "시크릿"]
prereq: [aws-map]
summary: "사람 계정에 키를 주지 말고, 작업에 역할을 붙인다"
---

> 클라우드 사고의 대부분은 “누가 이 버킷을 지울 수 있었는가”에서 시작한다. IAM 을 서비스 하나처럼 보면 안 된다. **경로의 모든 화살표가 IAM 허용이다.**

## 사람 ≠ 작업

| 주체 | 쓰는 것 | 하지 말 것 |
|---|---|---|
| **사람** (IAM Identity Center / 사용자) | 콘솔, 짧은 수명 세션 | 액세스 키를 노트북에 영구 저장 |
| **작업** (IAM 역할) | Ground Station 이 S3에 쓰고, SageMaker 가 읽고, 트윈이 조회 | 사람 키를 인스턴스에 복사 |

역할(role)은 “이 작업이 지금은 이 권한으로 행동한다”는 임시 신분증이다. EC2·SageMaker·Ground Station 데이터 전송은 **실행 역할**을 맡는다. 사람 액세스 키를 AMI에 굽는 순간, 그 키가 유출되면 원본 버킷까지 열린다.

> **최소 권한은 처음부터 완벽한 정책이 아니다.** 처음엔 읽기 전용으로 시작하고, Access Analyzer 와 CloudTrail 로 “실제로 호출한 API”만 남긴다. `s3:*` 를 학습 역할에 주는 것은 편의가 아니라 원본 삭제 권한을 학습 잡에 주는 것이다.

## 정책의 세 층

1. **자격 증명 정책** — 역할/사용자에 붙는 허용·거부
2. **리소스 정책** — 버킷 정책, KMS 키 정책. “이 객체는 저 계정 역할만”
3. **권한 경계·SCP** — Organizations 에서 “어떤 계정도 이 리전 밖으로 못 나간다”

지상국이 데이터를 **우리 버킷**에 쓰는 구조는 이렇다. S3 recording config 에 역할 하나(`gs-delivery`)를 지정하면, Ground Station 서비스(`groundstation.amazonaws.com`)가 그 역할을 **맡아(assume)** 버킷에 쓴다. 그래서 두 가지가 필요하다.

- 역할의 **신뢰 정책**: `groundstation.amazonaws.com` 이 이 역할을 맡을 수 있다
- 역할의 **권한 정책**: 버킷에 `s3:GetBucketLocation`, 객체에 `s3:PutObject`

같은 계정이라면 버킷 정책이 따로 허용하지 않아도 역할 정책만으로 쓸 수 있다. 다만 버킷 정책에 **명시적 Deny**(예: 특정 VPC 엔드포인트만 허용, 특정 KMS 키 강제)가 있으면 Deny 가 이긴다. 버킷을 다른 계정에 두면 그때는 역할 정책과 버킷 정책이 **둘 다** 허용해야 한다. 어느 경우든 막히면 콘택은 성공인데 객체가 없다.

> **Ground Station 이 직접 쓰는 버킷은 이름이 `aws-groundstation` 으로 시작해야 한다.** 이 과목에서 `org-raw` 는 역할을 설명하려고 붙인 이름이다. 실제 위성 원본 버킷은 `aws-groundstation-org-raw` 처럼 짓는다. 랩·계측 원본은 이 제약이 없으므로 별도 버킷으로 둘 수 있다.

```json
{
  "Effect": "Allow",
  "Action": ["s3:PutObject", "s3:GetBucketLocation"],
  "Resource": [
    "arn:aws:s3:::aws-groundstation-org-raw",
    "arn:aws:s3:::aws-groundstation-org-raw/sat/*"
  ]
}
```

학습 역할에는 `sat/` 가 아니라 **전처리된 프리픽스**와 아티팩트 버킷만 준다. 원본 삭제는 사람 중에서도 보관 담당 역할만.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ai1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="20" y="22" font-size="11" font-weight="700" fill="#22303C">요청 하나가 허용되는 조건 (gs-delivery → PutObject)</text>
<rect x="20" y="40" width="150" height="36" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="95" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">어디든 명시적 Deny?</text><rect x="210" y="40" width="150" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="285" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">같은 계정?</text><rect x="400" y="40" width="260" height="36" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="530" y="62" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">역할 정책 Allow 또는 버킷 정책 Allow</text>
<rect x="400" y="120" width="260" height="36" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="530" y="142" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">역할 정책 Allow 그리고 버킷 정책 Allow</text>
<path d="M170,58 L208,58" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#ai1)"/><text x="189" y="52" text-anchor="middle" font-size="9" fill="#5E6B78">없음</text>
<path d="M360,58 L398,58" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#ai1)"/><text x="379" y="52" text-anchor="middle" font-size="9" fill="#5E6B78">예</text>
<path d="M285,76 V138 H398" fill="none" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#ai1)"/><text x="292" y="110" font-size="9" fill="#5E6B78">아니오 (교차 계정)</text>
<path d="M95,76 V200" stroke="#D6455D" stroke-width="1.5" marker-end="url(#ai1)"/><text x="102" y="120" font-size="9" fill="#D6455D">있음</text>
<rect x="30" y="202" width="130" height="30" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="95" y="221" text-anchor="middle" font-size="10" font-weight="700" fill="#D6455D">거부 — 무엇도 못 뒤집음</text>
<text x="530" y="98" text-anchor="middle" font-size="9.5" fill="#166B3A">둘 중 하나면 허용</text><text x="530" y="176" text-anchor="middle" font-size="9.5" fill="#3D4A8C">양쪽 모두 필요</text>
<text x="200" y="208" font-size="9.5" fill="#5E6B78">Deny 를 만드는 흔한 곳: 버킷 정책의 aws:SourceVpce · aws:SecureTransport 조건,</text><text x="200" y="224" font-size="9.5" fill="#5E6B78">KMS 키 정책에 역할이 없음, SCP 의 리전 제한, 권한 경계</text>
</svg>
<figcaption>IAM 평가 순서를 단순화한 그림. 어느 정책이든 명시적 Deny 가 있으면 그것으로 끝이다. Deny 가 없을 때 같은 계정이면 역할 정책과 버킷 정책 중 하나만 허용해도 되고, 버킷이 다른 계정에 있으면 양쪽이 모두 허용해야 한다. "역할에는 Allow 가 있는데 객체가 안 생긴다"면 대개 버킷 정책이나 KMS 키 정책의 조건이 Deny 를 만들고 있다. (SCP·권한 경계·세션 정책은 허용 범위의 상한으로 함께 걸린다.)</figcaption>
</figure>

## 우리 경로의 역할 이름

| 역할 | 하는 일 | 주면 안 되는 것 |
|---|---|---|
| `gs-delivery` | 콘택 결과를 원본 버킷에 기록 | 객체 삭제, 다른 버킷 |
| `train-job` | 큐레이트 버킷 읽기, 아티팩트 쓰기 | 원본 버킷 쓰기·삭제 |
| `twin-reader` | 스냅샷·시계열 읽기 | 원본 일괄 다운로드 |
| `human-ops` | 콘솔에서 콘택 스케줄, 알람 확인 | 장기 액세스 키 |
| `human-science` | 큐레이트 데이터 조회 | 프로덕션 트윈 쓰기 |

교차 계정으로 운영 계정과 연구 계정을 나누면, 연구는 원본을 **복사본 또는 공유 읽기**로만 본다. 한 계정에 모두 있어도 역할만 이렇게 갈라 두면 사고 반경이 줄어든다.

## 시크릿

DB 암호, API 키, Hugging Face 토큰을 환경변수 파일에 두면 이미지가 유출될 때 같이 나간다.

| 둘 곳 | 쓸 때 |
|---|---|
| **Secrets Manager / SSM Parameter Store** | 런타임에 역할이 읽는다 |
| **KMS** | S3·EBS·시크릿을 암호화하는 키. 키 정책이 진짜 자물쇠 |
| 환경변수 | 비밀이 아닌 설정 (`AWS_REGION`, 버킷 이름) |

SageMaker 추정기에도 시크릿을 코드에 넣지 말고, 실행 역할이 Secrets Manager 를 읽게 한다.

## 흔한 사고

- **루트 계정 로그인**으로 일상 작업. 루트는 잠그고 MFA, 일상은 Identity Center
- 노트북에 묻어 있는 예전 액세스 키. `aws iam list-access-keys` 로 찾아 주기적으로 비활성화·삭제한다
- 버킷을 퍼블릭으로 열고 “링크가 편해서”. 위성·샘플 원본은 인터넷 객체가 아니다
- 학습 잡이 `AdministratorAccess` 를 가정. 잡이 탈취되면 계정이 탈취된다

## 정리

- 사람은 세션, 작업은 역할. 키를 인스턴스에 복사하지 않는다.
- 원본 쓰기(지상국)와 원본 읽기(학습)와 원본 삭제(보관)를 역할로 가른다.
- 같은 계정이면 역할 정책으로 충분하고, 버킷 정책의 명시적 Deny 가 이긴다. 교차 계정이면 둘 다 허용해야 한다.
- Ground Station 이 쓰는 버킷 이름은 `aws-groundstation` 으로 시작한다.
- 시크릿은 Secrets Manager, 암호화 키 정책이 마지막 자물쇠다.
- 최소 권한은 로그를 보고 줄인다. `s3:*` 는 학습 역할의 기본값이 아니다.
