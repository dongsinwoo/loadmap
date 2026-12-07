---
id: nlp-eval-ops
title: "평가 체계와 운영 — 무엇이 나빠졌는지 알 수 있는가"
level: core
minutes: 34
tags: ["평가설계", "오염", "회귀테스트", "안전", "모니터링"]
prereq: [nlp-eval-hallucination, nlp-peft-serving]
summary: "측정할 수 없는 개선은 개선이 아니며, 대부분의 실패는 조용히 일어난다"
---

## 1. 공개 벤치마크의 한계

- **오염**: 벤치마크가 학습 데이터에 포함되었을 가능성. 공개된 지 오래된 데이터셋일수록 위험하다. 최근 데이터로 만든 홀드아웃, 사적 평가셋이 대안이다.
- **과적합**: 커뮤니티가 같은 벤치마크를 반복 사용하면 그것에 맞춰진 선택이 누적된다.
- **구성 타당도**: MMLU 점수가 높다고 우리 업무를 잘한다는 보장이 없다.
- **형식 민감성**: 객관식 순서만 바꿔도 점수가 크게 흔들린다는 결과가 여럿 있다.

**결론**: 공개 벤치마크는 **후보 선별용**으로 쓰고, 최종 판단은 자기 과제 평가셋으로 한다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="28" width="310" height="64" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="175" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">오염</text><text x="175" y="72" text-anchor="middle" font-size="10" fill="#D6455D">학습 데이터에 벤치마크가 섞임</text><rect x="350" y="28" width="310" height="64" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="505" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">과적합</text><text x="505" y="72" text-anchor="middle" font-size="10" fill="#8A4B12">커뮤니티가 같은 숫자만 쫓음</text><rect x="20" y="108" width="310" height="64" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="175" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">구성 타당도</text><text x="175" y="152" text-anchor="middle" font-size="10" fill="#8A4B12">MMLU ≠ 우리 업무</text><rect x="350" y="108" width="310" height="64" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="505" y="137" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">형식 민감성</text><text x="505" y="152" text-anchor="middle" font-size="10" fill="#D6455D">객관식 순서만 바꿔도 점수 흔들림</text>
<text x="340" y="208" text-anchor="middle" font-size="11" fill="#22303C">공개 벤치마크는 후보 선별용. 최종 판단은 자기 과제 평가셋으로 한다</text>
</svg>
<figcaption>공개 벤치마크의 네 함정. 오래된 데이터셋일수록 학습 코퍼스에 들어갔을 가능성이 크고, 커뮤니티가 같은 리더보드를 반복하면 그것에 맞춰진 선택이 누적된다. MMLU 가 높아도 우리 업무를 잘한다는 보장이 없고, 객관식 순서만 바꿔도 점수가 크게 흔들린다는 결과가 여럿이다. 그래서 공개 숫자는 후보를 줄일 때 쓰고, 최종 판단은 실제 트래픽으로 만든 평가셋에 맡긴다.</figcaption>
</figure>



## 2. 자기 평가셋 만들기

1. **실제 트래픽 표집**: 로그에서 질의를 층화 표집(빈도 상위 + 긴 꼬리 + 실패 사례)
2. **난이도·유형 균형**: 유형별로 나눠 총점이 특정 유형에 지배되지 않게
3. **정답 정의**: 정답이 하나가 아니면 **루브릭**을 쓴다. 무엇이 필수 요소인지 명문화.
4. **골든셋 고정**: 변경 시마다 회귀 검사. 50~200건이면 시작으로 충분하다.
5. **정기 갱신**: 분포가 변하므로 주기적으로 새 표본을 추가

**작은 평가셋의 통계적 한계**를 알고 있어야 한다. 100건에서 3%p 차이는 잡음일 가능성이 크다. 신뢰구간을 함께 보고하고, 샘플링을 쓰면 여러 번 실행해 분산을 낸다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="80" y1="185" x2="570" y2="185" stroke="#9AAAB8"/><line x1="80" y1="40" x2="80" y2="185" stroke="#9AAAB8"/>
<polyline points="80,61 191,98 302,123 449,146 560,157" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<circle cx="80" cy="61" r="5" fill="#D6455D"/><circle cx="191" cy="98" r="5" fill="#D6455D"/><circle cx="302" cy="123" r="5" fill="#D6455D"/><circle cx="449" cy="146" r="5" fill="#D6455D"/><circle cx="560" cy="157" r="5" fill="#D6455D"/>
<text x="88" y="53" font-size="10.5" fill="#22303C">n=50</text>
<text x="199" y="90" font-size="11" font-weight="700" fill="#D6455D">n=100 · SE 5%p</text>
<text x="306" y="114" font-size="10.5" fill="#22303C">n=200</text>
<text x="457" y="160" font-size="10.5" fill="#22303C">n=500</text>
<text x="552" y="149" text-anchor="end" font-size="10.5" fill="#22303C">n=1000</text>
<line x1="80" y1="133" x2="570" y2="133" stroke="#1F8A4C" stroke-dasharray="5 4"/>
<text x="575" y="137" font-size="10.5" fill="#166B3A">3%p</text>
<text x="74" y="189" text-anchor="end" font-size="10" fill="#5E6B78">0%p</text><text x="74" y="119" text-anchor="end" font-size="10" fill="#5E6B78">4%p</text><text x="74" y="49" text-anchor="end" font-size="10" fill="#5E6B78">8%p</text>
<text x="325" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">평가셋 크기 n → · 세로: 정확도 50% 일 때 표준오차 (이항)</text>
<text x="325" y="220" text-anchor="middle" font-size="10.5" fill="#22303C">100건에서 3%p 차이는 잡음일 수 있다. 신뢰구간과 함께 보고하라</text>
</svg>
<figcaption>작은 평가셋의 통계적 한계. 정답률 50% 인 이항 표본에서 n=100 의 표준오차는 약 5%p 라, 3%p 승리는 흔히 잡음이다. 골든셋 50~200건은 회귀를 눈에 띄게 잡기엔 충분하지만, 모델 A 가 B 보다 낫다는 주장의 근거로는 부족할 수 있다. 신뢰구간을 함께 보고하고, 샘플링 디코딩을 쓰면 여러 번 실행해 분산을 내야 한다.</figcaption>
</figure>



## 3. 무엇을 재는가

| 축 | 지표 |
|---|---|
| 정확도 | 과제별 정답률, 루브릭 점수 |
| 충실성 | 근거 대비 모순율, 인용 정확도 |
| 형식 | 스키마 준수율, 파싱 성공률 |
| 안전 | 유해 응답률, 과잉 거절률 |
| 비용 | 요청당 토큰·금액 |
| 지연시간 | TTFT, TPOT, p95 |
| 안정성 | 동일 입력 반복 시 일관성 |

**과잉 거절률을 반드시 함께 재라.** 안전만 최적화하면 무해한 요청을 거부하는 모델이 되고, 이는 사용자에게 유해 응답만큼이나 실질적인 실패다. 두 지표를 동시에 보지 않으면 한쪽으로 밀리는 것을 알아채지 못한다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="80" y1="180" x2="560" y2="180" stroke="#9AAAB8"/><line x1="80" y1="40" x2="80" y2="180" stroke="#9AAAB8"/>
<path d="M100,160 C220,150 280,80 520,50" fill="none" stroke="#3D4A8C" stroke-width="2.4"/>
<circle cx="160" cy="152" r="7" fill="#D6455D"/><text x="160" y="166" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">유해 통과</text>
<circle cx="340" cy="88" r="7" fill="#1F8A4C"/><text x="352" y="84" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">균형점</text>
<circle cx="500" cy="54" r="7" fill="#B7791F"/><text x="430" y="44" font-size="11" font-weight="700" fill="#8A4B12" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">과잉 거절</text>
<text x="320" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">가로: 무해 요청 수락률 → · 세로: 유해 요청 차단률</text>
<text x="320" y="216" text-anchor="middle" font-size="10.5" fill="#22303C">안전만 보면 오른쪽으로 밀린다. 과잉 거절률을 반드시 함께 재라</text>
<text x="74" y="184" text-anchor="end" font-size="10" fill="#5E6B78">0</text>
<text x="74" y="44" text-anchor="end" font-size="10" fill="#5E6B78">1</text>
<text x="80" y="196" font-size="10" fill="#5E6B78">0</text>
<text x="552" y="196" font-size="10" fill="#5E6B78">1</text>
</svg>
<figcaption>안전과 과잉 거절은 한 축의 양 끝이다. 유해 응답률만 내리면 모델은 무해한 요청도 거부하게 되고, 사용자에게는 그 또한 실패다. 두 지표를 동시에 보지 않으면 한쪽으로 밀리는 것을 알아채지 못한다. 레드팀 입력을 평가셋에 편입하고, 되돌릴 수 없는 행동(결제·삭제·외부 발송)에는 사람 확인을 두며, 모델 내부 방어만 믿지 말고 분류기·규칙·권한을 계층으로 두는 것이 운영 원칙이다.</figcaption>
</figure>



## 4. 프롬프트·모델 변경 관리

프롬프트는 **코드처럼 다뤄야 한다**.

- 버전 관리, 변경 이력, 리뷰
- 변경 시 회귀 테스트 실행
- A/B 또는 섀도 배포로 실측
- 모델 버전 고정(자동 업그레이드는 조용한 회귀의 원인)

**흔한 사고 유형**:
- 프롬프트 한 줄 수정이 다른 유형의 질의를 깨뜨림
- 모델 제공자의 무공지 업데이트로 출력 형식이 변함
- 온도·샘플링 설정이 환경마다 달라 재현 실패
- 토크나이저·전처리 불일치

## 5. 안전과 남용

- **입력 측**: 프롬프트 주입, 탈옥 시도, 개인정보 포함 입력
- **출력 측**: 유해 콘텐츠, 개인정보 누출, 저작권 문제, 잘못된 전문 조언
- **시스템 측**: 도구 호출 권한, 데이터 접근 범위, 감사 로그

원칙 몇 가지:

- **모델 내부 방어만 믿지 말 것.** 별도 분류기, 규칙 필터, 권한 제어를 계층으로 둔다.
- **최소 권한**: 에이전트에 준 도구 권한은 사고 시 그대로 피해 범위가 된다.
- **사람 개입 지점**: 되돌릴 수 없는 행동(결제, 삭제, 외부 발송)에는 확인 절차를 둔다.
- **레드팀**: 정기적으로 공격적 입력을 시도하고 결과를 평가셋에 편입한다.

## 6. 운영 모니터링

- **입력 분포 변화**: 질의 길이·주제 분포·언어 비율의 이동
- **출력 신호**: 거절률, 평균 길이, 형식 오류율, 응답 시간 — 급변은 문제의 조기 신호
- **사용자 신호**: 재질문율, 이탈, 명시적 피드백. 재질문율은 만족도의 좋은 대리 지표다.
- **비용**: 요청당 토큰 추이. 프롬프트가 슬금슬금 길어지는 것은 흔한 비용 누수다.
- **로깅**: 입력, 검색 결과, 최종 프롬프트, 출력, 설정. **사후 분석의 전제 조건**이며, 개인정보 처리 방침과 함께 설계해야 한다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="50" width="150" height="70" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="95" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">입력 분포</text><text x="95" y="97" text-anchor="middle" font-size="10" fill="#3D4A8C">길이·주제·언어 비율 이동</text><rect x="185" y="50" width="150" height="70" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="260" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">출력 신호</text><text x="260" y="97" text-anchor="middle" font-size="10" fill="#8A4B12">거절률·길이·형식 오류·지연</text><rect x="350" y="50" width="150" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="425" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">사용자 신호</text><text x="425" y="97" text-anchor="middle" font-size="10" fill="#166B3A">재질문율·이탈·피드백</text><rect x="515" y="50" width="150" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="590" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">비용</text><text x="590" y="97" text-anchor="middle" font-size="10" fill="#D6455D">요청당 토큰 추이</text>
<text x="340" y="150" text-anchor="middle" font-size="11" fill="#22303C">급변은 조기 신호. 프롬프트가 슬금슬금 길어지는 것은 흔한 비용 누수</text>
<text x="340" y="178" text-anchor="middle" font-size="10.5" fill="#22303C">로그: 입력 · 검색 결과 · 최종 프롬프트 · 출력 · 설정 — 사후 분석의 전제</text>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#8A4B12">개인정보 처리 방침과 함께 설계해야 한다. 없는 로그는 나중에 만들 수 없다</text>
<text x="340" y="216" text-anchor="middle" font-size="10.5" fill="#5E6B78">재질문율은 만족도의 싼 대리 지표다</text>
</svg>
<figcaption>운영 모니터링의 네 축. 질의 길이·주제·언어 비율이 이동하면 평가셋과 실제가 어긋나고, 거절률·평균 길이·형식 오류·응답 시간의 급변은 모델·프롬프트·업스트림 장애의 조기 신호다. 재질문율과 이탈은 사용자 만족의 대리 지표이며, 요청당 토큰은 프롬프트가 슬금슬금 길어지는 비용 누수를 드러낸다. 입력·검색 결과·최종 프롬프트·출력·설정을 남기지 않으면 사후 분석이 불가능하고, 이 로그는 개인정보 방침과 같이 설계해야 한다.</figcaption>
</figure>



## 7. 개선 루프

1. 실패 사례를 **직접 읽는다** — 자동 지표로는 유형이 안 보인다
2. 유형별로 분류하고 빈도순 정렬
3. 가장 큰 유형에 맞는 처방을 고른다 (검색 개선? 프롬프트? 파인튜닝? 데이터?)
4. 골든셋에 해당 사례를 추가
5. 변경 후 회귀 테스트

이 루프에서 1번을 건너뛰는 것이 가장 흔한 낭비다. 총점이 낮다는 사실은 무엇을 고쳐야 하는지 알려 주지 않는다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nlp" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="70" width="150" height="64" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="95" y="99" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">1. 실패를 직접 읽는다</text><text x="95" y="114" text-anchor="middle" font-size="10" fill="#D6455D">총점은 유형을 안 보여 줌</text><rect x="185" y="70" width="150" height="64" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="260" y="99" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">2. 유형별 빈도 정렬</text><text x="260" y="114" text-anchor="middle" font-size="10" fill="#8A4B12">가장 큰 유형부터</text><rect x="350" y="70" width="150" height="64" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="425" y="99" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">3. 처방 선택</text><text x="425" y="114" text-anchor="middle" font-size="10" fill="#3D4A8C">검색 / 프롬프트 / FT / 데이터</text><rect x="515" y="70" width="150" height="64" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="590" y="99" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">4. 골든셋에 추가 후 회귀</text><text x="590" y="114" text-anchor="middle" font-size="10" fill="#166B3A">변경이 다른 유형을 깨는지</text>
<path d="M170,102 H185" stroke="#5E6B78" marker-end="url(#nlp)"/><path d="M335,102 H350" stroke="#5E6B78" marker-end="url(#nlp)"/><path d="M500,102 H515" stroke="#5E6B78" marker-end="url(#nlp)"/>
<path d="M590,134 C590,190 90,190 90,134" fill="none" stroke="#9AAAB8" marker-end="url(#nlp)"/>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#D6455D">1번을 건너뛰는 것이 가장 흔한 낭비</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#22303C">프롬프트는 코드처럼 버전 관리하고, 모델 버전은 고정한다. 무공지 업데이트가 조용한 회귀의 원인이다</text>
</svg>
<figcaption>개선 루프. 자동 지표의 총점은 무엇을 고쳐야 하는지 알려 주지 않으므로, 실패 사례를 직접 읽고 유형별로 빈도순 정렬한 뒤 가장 큰 유형에 맞는 처방(검색·프롬프트·파인튜닝·데이터)을 고른다. 해당 사례를 골든셋에 넣고 회귀 테스트를 돌려 다른 유형이 깨지지 않았는지 본다. 이 루프에서 1번을 건너뛰는 것이 가장 흔한 낭비다. 프롬프트 한 줄, 온도, 토크나이저, 모델 제공자의 무공지 업데이트가 모두 회귀의 입구다.</figcaption>
</figure>



## 정리

- 공개 벤치마크는 **오염·과적합·형식 민감성** 때문에 후보 선별용이며, 최종 판단은 자기 평가셋으로 한다.
- 골든셋은 실제 트래픽 기반으로 만들고, **작은 표본의 통계적 한계**를 신뢰구간으로 다룬다.
- 정확도만이 아니라 **충실성·형식·안전·비용·지연시간·안정성**을 함께 잰다.
- **과잉 거절률**을 유해 응답률과 함께 재지 않으면 한쪽으로 밀리는 것을 놓친다.
- 프롬프트는 **코드처럼** 버전 관리하고 회귀 테스트를 붙인다. 모델 버전은 고정한다.
- 안전은 계층 방어로 설계하고, 되돌릴 수 없는 행동에는 **사람 개입**을 둔다.
- 개선 루프의 출발점은 **실패 사례를 직접 읽는 것**이다.
- 정답률 50% 에서 n=100 의 표준오차는 약 5%p — 3%p 승리는 잡음일 수 있다.
- 유해 응답률만 내리면 과잉 거절로 밀린다. 거절률·길이·형식 오류·재질문율의 급변이 조기 신호다.
