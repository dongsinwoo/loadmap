---
id: aws-s3
title: "S3 — 회사의 척추"
level: core
minutes: 36
tags: ["S3", "프리픽스", "수명주기", "암호화"]
prereq: [aws-iam]
summary: "모든 경로가 버킷에서 만나고, 버킷에서 갈라진다"
---

> Ground Station 도, 학습도, 트윈도 결국 **객체 하나**를 쓴다. 버킷 설계가 허술하면 위 서비스는 전부 경로를 잃어버린다. S3 는 스토리지 상품이 아니라 우리 회사의 파일 시스템이다.

## 세 버킷으로 시작

한 버킷에 모든 것을 넣으면 권한과 수명주기를 객체마다 예외로 쓰게 된다. 처음에는 셋이면 충분하다.

```
s3://org-raw/          원본. 삭제 거의 금지 (위성 원본은 실제로 aws-groundstation-* 이름)
s3://org-curated/      전처리·라벨·정규화 결과
s3://org-artifacts/    모델, 로그, 트윈 스냅샷, 장면
```

프리픽스는 **시간보다 출처가 먼저**다. 날짜를 앞에 두면 위성·랩·트윈이 한 날에 섞여 권한을 줄 수 없다.

```
s3://org-raw/sat/<sat-id>/<yyyy>/<mm>/<dd>/<contact-id>/
s3://org-raw/lab/<site>/<instrument>/<yyyy>/<mm>/<dd>/
s3://org-curated/sat/<sat-id>/l1/<yyyy>/<mm>/<dd>/
s3://org-artifacts/models/<name>/<version>/
s3://org-artifacts/twin/<entity>/<snapshot-id>/
```

`<contact-id>` 가 들어가면 실패한 콘택과 성공한 콘택을 가릴 수 있다. 학습 잡의 입력은 `org-curated` 만.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="as1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="30" width="190" height="64" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="115" y="59" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">org-raw</text><text x="115" y="74" text-anchor="middle" font-size="10" fill="#D6455D">다시 찍을 수 없음</text><rect x="245" y="30" width="190" height="64" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="340" y="59" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">org-curated</text><text x="340" y="74" text-anchor="middle" font-size="10" fill="#166B3A">학습이 읽는 곳</text><rect x="470" y="30" width="190" height="64" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="565" y="59" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">org-artifacts</text><text x="565" y="74" text-anchor="middle" font-size="10" fill="#3D4A8C">모델 · 트윈 · 로그</text>
<path d="M210,62 L243,62" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#as1)"/><path d="M435,62 L468,62" stroke="#5E6B78" stroke-width="1.5"  marker-end="url(#as1)"/>
<text x="227" y="54" text-anchor="middle" font-size="9" fill="#5E6B78">전처리</text><text x="452" y="54" text-anchor="middle" font-size="9" fill="#5E6B78">학습</text>
<text x="115" y="118" text-anchor="middle" font-size="10" fill="#22303C">버전 관리 ON</text><text x="115" y="138" text-anchor="middle" font-size="10" fill="#22303C">Object Lock (규제)</text><text x="115" y="158" text-anchor="middle" font-size="10" fill="#22303C">삭제 규칙 없음 · Glacier 로만 이동</text><text x="115" y="178" text-anchor="middle" font-size="10" fill="#8A4B12">쓰기: gs-delivery · 계측</text><text x="340" y="118" text-anchor="middle" font-size="10" fill="#22303C">버전 관리 ON</text><text x="340" y="138" text-anchor="middle" font-size="10" fill="#22303C">Standard (매일 읽음)</text><text x="340" y="158" text-anchor="middle" font-size="10" fill="#22303C">재생성 가능 → 오래된 판 만료</text><text x="340" y="178" text-anchor="middle" font-size="10" fill="#8A4B12">읽기: train-job · twin-reader</text><text x="565" y="118" text-anchor="middle" font-size="10" fill="#22303C">체크포인트 30~90일 만료</text><text x="565" y="138" text-anchor="middle" font-size="10" fill="#22303C">모델 버전은 보존</text><text x="565" y="158" text-anchor="middle" font-size="10" fill="#22303C">트윈 스냅샷은 새 버전으로</text><text x="565" y="178" text-anchor="middle" font-size="10" fill="#8A4B12">쓰기: train-job</text>
<text x="340" y="212" text-anchor="middle" font-size="10" fill="#5E6B78">데이터는 왼쪽에서 오른쪽으로만 흐른다 — 학습이 raw 에 쓰거나, 모델을 raw 에 섞지 않는다</text>
</svg>
<figcaption>세 버킷은 권한 경계이자 수명주기 경계다. 원본은 지우지 않는 것이 기본이고, 큐레이트는 원본에서 다시 만들 수 있으며, 아티팩트의 체크포인트는 기간이 지나면 지워도 된다. 버킷을 나눠 두면 이 규칙을 객체마다 예외로 쓰지 않고 버킷 단위로 한 번만 적으면 된다.</figcaption>
</figure>

## 객체 스토리지가 디스크가 아닌 이유

S3 는 파일을 경로로 쓰는 것처럼 보이지만 **키-값 객체**다. 이름 바꾸기는 복사+삭제고, 작은 파일을 수백만 개 나열하면 LIST 비용과 시간이 폭발한다. 위성 다운링크는 큰 객체(멀티파트 업로드)가 맞고, 센서 로그를 파일 하나에 줄마다 이어 쓰는 패턴은 디스크 습관이다. 로그는 일정 크기로 롤링해 객체를 닫는다.

| 성질 | 실무 함의 |
|---|---|
| 내구성 높음, 가용성은 클래스에 따름 | 원본은 여러 AZ 에 저장되는 Standard 계열. **One Zone-IA 는 AZ 하나**에만 있으니 재현 불가 원본에 쓰지 않는다. 콜드 원본의 클래스는 **복구 시간**(Instant 는 ms, Flexible 은 분~시간, Deep Archive 는 최대 수십 시간)을 보고 고른다 |
| 강한 일관성 (2020년 12월부터) | 새 객체·덮어쓰기·삭제·LIST 모두 쓰기 직후 바로 반영된다. 그래도 학습 입력은 **버전 ID** 로 고정해야 나중에 누가 덮어써도 같은 데이터로 재현된다 |
| LIST 는 비싸다 | 인벤토리는 S3 Inventory, 학습 입력 목록은 매니페스트 파일 |

## 수명주기 · 버전 · 잠금

의약·시료 기록과 위성 원본은 성격이 같다. **지워지면 실험이 재현되지 않는다.**

- **Versioning** 을 raw 에 켠다. 덮어쓰기가 새 버전이지 소멸이 아니다
- 규제 데이터는 **Object Lock**(거버넌스/컴플라이언스)을 검토한다. 컴플라이언스 모드는 루트도 잠금 기간 중 삭제를 못 한다
- 수명주기: `org-artifacts/checkpoints/` 는 30~90일 후 삭제. `org-raw` 는 Glacier 로만 내리고, 삭제 규칙은 비워 둔다
- Intelligent-Tiering 은 접근 패턴을 모를 때. 매일 학습이 읽는 큐레이트는 Standard 가 더 싸다

## 암호화와 이벤트

- **SSE-S3** 는 기본, **SSE-KMS** 는 키별 감사와 역할 제한이 필요할 때. 의약 원본·식별 가능 데이터는 KMS
- 버킷 키(Bucket Key)를 켜면 KMS API 비용이 내려간다
- **S3 Event / EventBridge**: 객체가 `sat/...` 에 생기면 전처리 잡을 건다. Ground Station 성공의 “다음 동작”이 여기다. 폴링하지 않는다

VPC 에서 학습 노드가 S3 를 인터넷 NAT 로 나가면 이그레스가 청구서를 먹는다. 다음 장 게이트웨이 엔드포인트가 이 장의 짝이다.

## 정리

- 버킷 셋: raw / curated / artifacts. 출처가 날짜보다 앞선 프리픽스.
- 학습은 curated 만 읽는다. 원본 직접 학습은 권한과 재현을 동시에 망친다.
- 원본은 버전 관리, 필요하면 Object Lock. 체크포인트만 만료시킨다.
- 새 객체는 이벤트로 다음 잡을 깨운다. LIST 로 세상을 훑지 않는다.
- 큰 파일은 멀티파트, 작은 로그는 롤링해서 객체 수를 줄인다.
- S3 는 2020년부터 덮어쓰기·삭제·LIST 까지 강한 일관성이다. 그래도 학습 입력은 버전 ID 로 고정해 재현성을 지킨다.
