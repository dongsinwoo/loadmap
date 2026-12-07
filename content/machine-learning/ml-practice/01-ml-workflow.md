---
id: ml-workflow
title: "실전 워크플로 — 실험 관리부터 배포까지"
level: advanced
minutes: 37
tags: ["하이퍼파라미터", "실험관리", "MLOps", "모니터링"]
prereq: [ml-validation, ml-ensemble, ml-feature-engineering]
summary: "모델을 만드는 일보다 유지하는 일이 길다"
---

## 1. 순서를 지키는 것이 실력이다

1. **문제와 지표 확정** — 무엇을 결정하는가, 틀리면 비용이 얼마인가
2. **베이스라인** 만들기. 여기서 **베이스라인(baseline)** 이란 "이것보다는 나아야 한다"는 최소 기준이 되는 아주 단순한 모델이다. 항상 최빈값을 찍거나, 평균을 답하거나, 간단한 규칙을 쓰는 수준이면 된다. **이걸 못 이기면 문제 설정 자체가 잘못된 것**이다
3. **데이터 분할 봉인** — 시험용 데이터를 처음에 떼어 놓고 끝까지 건드리지 않는 것. 시간/그룹 구조를 반영해 나눈다
4. **강한 단순 모델** — 표 데이터면 그래디언트 부스팅
5. **오차 분석** — 어디서 틀리는지 사람이 직접 본다
6. **개선**(특징 > 모델 > 하이퍼파라미터 순으로 효과가 크다)
7. **배포와 모니터링**

> 실무 실패의 대부분은 6번을 정교하게 하다가 1·3번을 틀린 경우다. **하이퍼파라미터 튜닝은 성능 향상 순위에서 거의 항상 꼴찌**다.

## 2. 하이퍼파라미터 탐색

| 방법 | 성질 |
|---|---|
| **그리드 서치** | 후보 값을 격자처럼 모두 조합해 전부 시험. 파라미터 3 개×5 값이면 125 회로 금세 폭발한다 |
| **랜덤 서치** | 격자 대신 무작위로 뽑아 시험. 같은 횟수라도 각 파라미터에서 더 다양한 값을 보게 되어 보통 더 좋다(Bergstra & Bengio) |
| **베이지안 최적화** | 지금까지의 결과를 보고 "다음엔 여기가 유망하다"를 추론해 고른다. 한 번 시험이 비쌀 때 유리 |
| **Hyperband / ASHA** | 여러 설정을 조금씩 학습시켜 보고 **가망 없는 것을 일찍 중단**한 뒤, 남은 것에 자원을 몰아준다. 딥러닝 표준 |
| 진화 알고리즘 | 좋은 설정끼리 섞고 변형시켜 세대를 이어 감. 병렬 자원이 많을 때 |

<figure>
<svg width="680" viewBox="0 0 680 262" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#D6455D">그리드 9회 — 중요한 축에서 3가지 값만</text><rect x="50" y="40" width="220" height="150" fill="#FFF" stroke="#9AAAB8"/>
 <rect x="160" y="40" width="53" height="150" fill="#E7F5EC" opacity=".7"/>
 <circle cx="87" cy="165" r="5" fill="#D6455D"/><line x1="87" y1="196" x2="87" y2="204" stroke="#D6455D" stroke-width="2"/><circle cx="87" cy="115" r="5" fill="#D6455D"/><line x1="87" y1="196" x2="87" y2="204" stroke="#D6455D" stroke-width="2"/><circle cx="87" cy="65" r="5" fill="#D6455D"/><line x1="87" y1="196" x2="87" y2="204" stroke="#D6455D" stroke-width="2"/><circle cx="160" cy="165" r="5" fill="#D6455D"/><line x1="160" y1="196" x2="160" y2="204" stroke="#D6455D" stroke-width="2"/><circle cx="160" cy="115" r="5" fill="#D6455D"/><line x1="160" y1="196" x2="160" y2="204" stroke="#D6455D" stroke-width="2"/><circle cx="160" cy="65" r="5" fill="#D6455D"/><line x1="160" y1="196" x2="160" y2="204" stroke="#D6455D" stroke-width="2"/><circle cx="233" cy="165" r="5" fill="#D6455D"/><line x1="233" y1="196" x2="233" y2="204" stroke="#D6455D" stroke-width="2"/><circle cx="233" cy="115" r="5" fill="#D6455D"/><line x1="233" y1="196" x2="233" y2="204" stroke="#D6455D" stroke-width="2"/><circle cx="233" cy="65" r="5" fill="#D6455D"/><line x1="233" y1="196" x2="233" y2="204" stroke="#D6455D" stroke-width="2"/>
 <path d="M50,232 52,232 54,232 57,232 59,232 61,232 63,232 65,232 68,232 70,232 72,232 74,232 76,232 79,232 81,232 83,232 85,232 87,232 90,232 92,232 94,232 96,232 98,232 101,232 103,232 105,232 107,232 109,232 112,232 114,232 116,232 118,232 120,232 123,232 125,232 127,232 129,232 131,232 134,232 136,232 138,232 140,232 142,232 145,232 147,231 149,231 151,231 153,230 156,230 158,229 160,227 162,226 164,224 167,222 169,219 171,217 173,214 175,211 178,209 180,207 182,205 184,204 186,204 189,204 191,205 193,207 195,209 197,211 200,214 202,217 204,219 206,222 208,224 211,226 213,227 215,229 217,230 219,230 222,231 224,231 226,231 228,232 230,232 233,232 235,232 237,232 239,232 241,232 244,232 246,232 248,232 250,232 252,232 255,232 257,232 259,232 261,232 263,232 266,232 268,232 270,232" fill="none" stroke="#1F8A4C" stroke-width="2"/><text x="276" y="118" font-size="10.5" fill="#5E6B78" transform="rotate(90 276 118)" text-anchor="middle">덜 중요한 파라미터</text><text x="160" y="248" text-anchor="middle" font-size="10.5" fill="#5E6B78">중요한 파라미터 (아래 곡선 = 성능)</text><text x="500" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3D4A8C">랜덤 9회 — 중요한 축에서 9가지 값</text><rect x="390" y="40" width="220" height="150" fill="#FFF" stroke="#9AAAB8"/>
 <rect x="500" y="40" width="53" height="150" fill="#E7F5EC" opacity=".7"/>
 <circle cx="390" cy="84" r="5" fill="#3D4A8C"/><line x1="390" y1="196" x2="390" y2="204" stroke="#3D4A8C" stroke-width="2"/><circle cx="571" cy="46" r="5" fill="#3D4A8C"/><line x1="571" y1="196" x2="571" y2="204" stroke="#3D4A8C" stroke-width="2"/><circle cx="594" cy="63" r="5" fill="#3D4A8C"/><line x1="594" y1="196" x2="594" y2="204" stroke="#3D4A8C" stroke-width="2"/><circle cx="525" cy="66" r="5" fill="#3D4A8C"/><line x1="525" y1="196" x2="525" y2="204" stroke="#3D4A8C" stroke-width="2"/><circle cx="573" cy="167" r="5" fill="#3D4A8C"/><line x1="573" y1="196" x2="573" y2="204" stroke="#3D4A8C" stroke-width="2"/><circle cx="607" cy="77" r="5" fill="#3D4A8C"/><line x1="607" y1="196" x2="607" y2="204" stroke="#3D4A8C" stroke-width="2"/><circle cx="567" cy="123" r="5" fill="#3D4A8C"/><line x1="567" y1="196" x2="567" y2="204" stroke="#3D4A8C" stroke-width="2"/><circle cx="543" cy="57" r="5" fill="#3D4A8C"/><line x1="543" y1="196" x2="543" y2="204" stroke="#3D4A8C" stroke-width="2"/><circle cx="549" cy="175" r="5" fill="#3D4A8C"/><line x1="549" y1="196" x2="549" y2="204" stroke="#3D4A8C" stroke-width="2"/>
 <path d="M390,232 392,232 394,232 397,232 399,232 401,232 403,232 405,232 408,232 410,232 412,232 414,232 416,232 419,232 421,232 423,232 425,232 427,232 430,232 432,232 434,232 436,232 438,232 441,232 443,232 445,232 447,232 449,232 452,232 454,232 456,232 458,232 460,232 463,232 465,232 467,232 469,232 471,232 474,232 476,232 478,232 480,232 482,232 485,232 487,231 489,231 491,231 493,230 496,230 498,229 500,227 502,226 504,224 507,222 509,219 511,217 513,214 515,211 518,209 520,207 522,205 524,204 526,204 529,204 531,205 533,207 535,209 537,211 540,214 542,217 544,219 546,222 548,224 551,226 553,227 555,229 557,230 559,230 562,231 564,231 566,231 568,232 570,232 573,232 575,232 577,232 579,232 581,232 584,232 586,232 588,232 590,232 592,232 595,232 597,232 599,232 601,232 603,232 606,232 608,232 610,232" fill="none" stroke="#1F8A4C" stroke-width="2"/><text x="616" y="118" font-size="10.5" fill="#5E6B78" transform="rotate(90 616 118)" text-anchor="middle">덜 중요한 파라미터</text><text x="500" y="248" text-anchor="middle" font-size="10.5" fill="#5E6B78">중요한 파라미터 (아래 곡선 = 성능)</text>
</svg>
<figcaption>성능이 가로축 파라미터에 크게 좌우되고(초록 곡선의 좁은 봉우리) 세로축은 거의 상관없는 상황. 그리드는 9번을 써도 가로축에서 세 값만 시험해 봉우리(초록 띠)를 건너뛴다. 랜덤은 같은 9번으로 가로축에서 9개의 서로 다른 값을 시험한다. 실제 문제에서 중요한 파라미터는 소수이므로 랜덤 탐색이 같은 예산으로 더 자주 좋은 값을 찾는다.</figcaption>
</figure>

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="100" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">27개 × 1 epoch</text><rect x="40" y="30" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="36.4" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="42.8" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="49.2" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="55.6" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="62" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="68.4" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="74.80000000000001" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="81.2" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="87.6" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="94" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="100.4" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="106.80000000000001" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="113.2" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="119.60000000000001" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="126" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="132.4" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="138.8" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="145.2" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="151.60000000000002" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="158" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="164.4" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="170.8" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="177.20000000000002" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="183.60000000000002" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="190" width="4.4" height="4.6" fill="#3D4A8C"/><rect x="40" y="196.4" width="4.4" height="4.6" fill="#3D4A8C"/><text x="260" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">9개 × 3 epoch</text><rect x="200" y="30" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="36.4" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="42.8" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="49.2" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="55.6" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="62" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="68.4" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="74.80000000000001" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="81.2" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="87.6" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="94" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="100.4" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="106.80000000000001" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="113.2" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="119.60000000000001" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="126" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="132.4" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="138.8" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="145.2" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="151.60000000000002" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="158" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="164.4" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="170.8" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="177.20000000000002" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="183.60000000000002" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><rect x="200" y="190" width="13.200000000000001" height="4.6" fill="#3D4A8C"/><rect x="200" y="196.4" width="13.200000000000001" height="4.6" fill="#F4F7F9"/><text x="420" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">3개 × 9 epoch</text><rect x="360" y="30" width="39.6" height="4.6" fill="#3D4A8C"/><rect x="360" y="36.4" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="42.8" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="49.2" width="39.6" height="4.6" fill="#3D4A8C"/><rect x="360" y="55.6" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="62" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="68.4" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="74.80000000000001" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="81.2" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="87.6" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="94" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="100.4" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="106.80000000000001" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="113.2" width="39.6" height="4.6" fill="#3D4A8C"/><rect x="360" y="119.60000000000001" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="126" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="132.4" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="138.8" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="145.2" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="151.60000000000002" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="158" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="164.4" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="170.8" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="177.20000000000002" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="183.60000000000002" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="190" width="39.6" height="4.6" fill="#F4F7F9"/><rect x="360" y="196.4" width="39.6" height="4.6" fill="#F4F7F9"/><text x="580" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">1개 × 27 epoch</text><rect x="520" y="30" width="118.80000000000001" height="4.6" fill="#1F8A4C"/><rect x="520" y="36.4" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="42.8" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="49.2" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="55.6" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="62" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="68.4" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="74.80000000000001" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="81.2" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="87.6" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="94" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="100.4" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="106.80000000000001" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="113.2" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="119.60000000000001" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="126" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="132.4" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="138.8" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="145.2" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="151.60000000000002" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="158" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="164.4" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="170.8" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="177.20000000000002" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="183.60000000000002" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="190" width="118.80000000000001" height="4.6" fill="#F4F7F9"/><rect x="520" y="196.4" width="118.80000000000001" height="4.6" fill="#F4F7F9"/>
<text x="340" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">한 줄 = 하이퍼파라미터 설정 하나 · 막대 길이 = 그 단계까지 쓴 학습 예산 · 회색 = 중단된 설정</text>
</svg>
<figcaption>연속 반감(successive halving). 27개 설정을 아주 짧게 학습시켜 상위 1/3 만 남기고, 남은 설정에 3배 예산을 주는 것을 반복한다. 끝까지 학습하는 것은 1개뿐이라 전체 비용은 "27개 × 1 epoch"의 4배 정도인데, 27개를 모두 27 epoch 씩 학습하는 것의 약 1/7 이다. Hyperband 는 이 과정을 시작 개수를 달리해 여러 번 돌려 "초반 성능이 최종 성능을 잘 예측하지 못하는" 경우에 대비한다.</figcaption>
</figure>

실무 규칙:
- **로그 스케일**로 탐색한다(학습률, $C$, $\lambda$)
- 중요한 파라미터부터: 부스팅이면 학습률·트리 수 → 깊이 → 정규화 → 서브샘플링
- **탐색도 과적합한다.** 시도 횟수가 많을수록 검증 최고점이 낙관 편향된다 → 최종 테스트셋 필수
- 예산의 절반은 **특징과 데이터 품질**에 쓰는 편이 보통 이득이 크다

## 3. 오차 분석 — 가장 저평가된 기법

틀린 예측 100건을 직접 훑어보고 원인별로 분류한다.

| 원인 유형 | 대응 |
|---|---|
| 라벨 오류 | 라벨 정제 (놀랍도록 흔하다) |
| 특정 부분집단 실패 | 해당 데이터 보강, 그룹별 지표 추가 |
| 특징 부족 | 새 특징 |
| 본질적 모호성 | 베이즈 오차 — 포기하거나 문제 재정의 |
| 전처리 버그 | 파이프라인 수정 |

여기서 **슬라이스(slice)** 란 데이터를 의미 있는 기준으로 잘라 낸 부분집합을 말한다. **슬라이스 기반 평가**는 전체 평균 하나가 아니라 지역·기기·연령대·시간대별로 나눠 각각 성능을 보는 것이다.

전체 지표는 소수 집단의 실패를 평균 속에 숨긴다. 전체 AUC 0.92 뒤에 특정 그룹만 0.61 인 경우가 흔하며, 이는 공정성 문제이자 품질 문제다.

## 4. 재현성

```
데이터 버전 + 코드 버전 + 환경 + 난수 시드 = 실험
```

- 난수 시드 고정(단, **하나의 시드 결과만 보고하는 것은 위험** — 여러 시드의 평균±표준편차로 보고)
- 데이터 스냅샷 해시 기록 (DVC, 델타 테이블)
- 의존성 고정(lockfile, 컨테이너)
- **실험 추적**: 설정·지표·산출물을 자동 기록(MLflow, W&B). 스프레드시트 수기 관리는 반드시 무너진다

> "3주 전 그 모델이 왜 좋았는지 모르겠다"는 상황을 피하는 것이 실험 관리의 유일한 목적이다.

## 5. 배포 관점의 설계

**모델 크기와 지연시간이 처음부터 제약 조건**이다. 정확도 0.5%p 를 위해 추론 시간이 10배가 되면 대개 채택되지 않는다.

| 형태 | 특징 |
|---|---|
| 배치 예측 | 주기적 일괄 계산, 저장 후 조회. 단순·저렴 |
| 온라인 추론 | 실시간 API. 지연시간·가용성 관리 필요 |
| 임베디드/온디바이스 | 양자화·경량화 필수 |

여기서 **서빙(serving)** 이란 학습이 끝난 모델을 실제 서비스에서 예측에 사용하는 단계를 말한다.

문제는 **train/serve skew** 다. 이는 학습할 때 만든 특징과 서빙할 때 만든 특징이 미세하게 달라지는 현상으로, 성능 저하의 흔한 원인이다. 예를 들어 학습은 SQL 배치로, 서빙은 애플리케이션 코드로 특징을 만들면 결측 처리나 반올림 같은 사소한 차이가 쌓인다.

**피처 스토어(feature store)** 는 특징을 계산·저장하는 창구를 하나로 통일해 이 문제를 막는 시스템이다.

## 6. 모니터링 — 배포는 끝이 아니라 시작

| 감시 대상 | 신호 |
|---|---|
| 입력 분포 | **PSI**(학습 때와 지금의 분포가 얼마나 벌어졌는지 재는 지표), KL 발산, 결측률 급변 |
| 예측 분포 | 양성 예측률 급변 |
| 성능 | 라벨이 늦게 도착 → 지연 평가 파이프라인 |
| 보정 | 예측확률 대비 실제 발생률 |
| 시스템 | 지연시간, 오류율, 처리량 |

**라벨 지연**이 핵심 난점이다. 대출 부도는 6개월 뒤에나 확인된다. 그동안은 입력·출력 분포와 대리지표로 감시하고, 소량의 즉시 라벨(사람 검수)을 확보해 두는 것이 실질적 해법이다.

**피드백 루프(feedback loop) 주의**: 모델의 예측이 세상에 영향을 주고, 그 결과가 다시 학습 데이터가 되는 순환을 말한다. 추천 모델이 무엇을 보여 줄지 결정하면 사용자는 보여 준 것만 클릭할 수 있고, 그 클릭 기록이 다음 학습 데이터가 된다. 모델이 자기 과거 결정을 정답으로 배우는 셈이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="mlw3" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="mlw3g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<g font-size="12" text-anchor="middle">
<rect x="40" y="30" width="150" height="48" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="115" y="51" fill="#3D4A8C" font-weight="700">모델 v1</text><text x="115" y="68" fill="#3D4A8C" font-size="10.5">A·B 상품을 추천</text>
<rect x="260" y="30" width="160" height="48" rx="8" fill="#FBF7EE" stroke="#B7791F"/><text x="340" y="51" fill="#8A4B12" font-weight="700">사용자 노출</text><text x="340" y="68" fill="#8A4B12" font-size="10.5">A·B 만 보인다</text>
<rect x="490" y="30" width="150" height="48" rx="8" fill="#FBF7EE" stroke="#B7791F"/><text x="565" y="51" fill="#8A4B12" font-weight="700">클릭 로그</text><text x="565" y="68" fill="#8A4B12" font-size="10.5">A·B 클릭만 쌓인다</text>
<rect x="260" y="130" width="160" height="48" rx="8" fill="#FDF1F3" stroke="#D6455D"/><text x="340" y="151" fill="#D6455D" font-weight="700">재학습 → v2</text><text x="340" y="168" fill="#D6455D" font-size="10.5">"A·B 가 인기 있다"를 더 확신</text>
</g>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#mlw3)"><line x1="190" y1="54" x2="258" y2="54"/><line x1="420" y1="54" x2="488" y2="54"/><path d="M565,78 V154 H422"/><path d="M260,154 H115 V80"/></g>
<text x="432" y="112" font-size="10.5" fill="#5E6B78">C·D 는 노출된 적이 없어</text><text x="432" y="126" font-size="10.5" fill="#5E6B78">클릭될 기회도 없다</text>
<rect x="20" y="186" width="640" height="20" rx="4" fill="#E7F5EC"/>
<text x="340" y="200" text-anchor="middle" font-size="11" fill="#166B3A">탐험: 트래픽의 일부(예: 5%)에 무작위 상품을 노출 → 모델이 보지 못한 쪽의 데이터를 확보</text>
</svg>
<figcaption>추천 모델의 피드백 루프. 모델이 보여 준 것만 클릭 기록이 되고, 그 기록으로 다시 학습하므로 모델은 자신의 과거 선택을 정답으로 배운다. 루프를 돌수록 추천이 좁아지고, 한 번도 노출되지 않은 상품의 실제 가치는 영원히 측정되지 않는다.</figcaption>
</figure>

대처는 **탐험(exploration)** 이다. 소량은 일부러 무작위로 노출해, 모델의 편향이 섞이지 않은 데이터를 확보해 둔다.

## 7. 언제 재학습하나

- **정기**: 주/월 단위로 무조건 다시 학습 (단순하고 예측 가능)
- **트리거**: **드리프트**(시간이 지나며 데이터나 관계가 서서히 변하는 것) 지표가 기준을 넘으면 재학습
- **온라인 학습**: 데이터가 들어올 때마다 즉시 조금씩 갱신 — 반응이 빠르지만 잘못된 데이터 하나가 모델을 망가뜨릴 위험이 크다

여기서 **자동 검증 게이트**란 새 모델이 배포되기 전에 반드시 통과해야 하는 자동 검사 관문이다. 성능 하한, 슬라이스별 성능, 확률 보정 등을 확인해 하나라도 미달이면 배포를 막는다. 자동 재학습 파이프라인이 나쁜 모델을 자동 배포하는 사고가 실제로 흔하다.

## 8. 체크리스트

- [ ] 지표가 비즈니스 의사결정과 연결되는가
- [ ] 분할이 시간·그룹 구조를 반영하는가
- [ ] 모든 전처리가 파이프라인 안에 있는가
- [ ] 베이스라인 대비 개선폭이 신뢰구간을 넘는가
- [ ] 슬라이스별 성능을 확인했는가
- [ ] 예측이 보정되어 있는가
- [ ] 지연시간·비용 제약을 만족하는가
- [ ] 롤백 계획과 모니터링이 준비되었는가

## 정리

- 순서가 실력이다: **문제·지표 → 베이스라인 → 분할 봉인 → 단순 강모델 → 오차분석 → 개선.**
- 하이퍼파라미터 탐색은 **랜덤/베이지안/Hyperband**, 로그 스케일로. 랜덤은 중요한 축을 더 촘촘히 보고, 연속 반감은 가망 없는 설정을 일찍 끊는다. 그리고 **탐색도 과적합한다.**
- 오차 분석과 **슬라이스 평가**가 전체 지표보다 많은 것을 알려준다.
- 재현성 = 데이터·코드·환경·시드. 실험 추적 도구는 필수.
- **train/serve skew** 와 **피드백 루프**가 배포 후 성능 저하의 주범.
- 모니터링은 입력·출력·성능·보정·시스템 다섯 층위로, 재학습에는 자동 검증 게이트를 둔다.
