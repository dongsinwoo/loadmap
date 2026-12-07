---
id: nlp-decoding
title: "디코딩 전략 — 확률이 높은 것과 좋은 것은 다르다"
level: core
minutes: 33
tags: ["빔서치", "샘플링", "top-p", "온도", "제약디코딩"]
prereq: [nlp-pretrain-objectives]
summary: "같은 모델이라도 디코딩 방식이 출력의 성격을 바꾼다"
---

## 1. 문제 설정

언어모델은 $P(y\mid x)$ 를 준다. 여기서 하나의 출력을 뽑아야 하는데, 가능한 시퀀스가 $|V|^T$ 개라 최댓값을 정확히 찾는 것은 불가능하다. 그래서 모든 디코딩은 근사이거나 샘플링이다.

더 근본적인 문제가 있다. **가장 확률 높은 시퀀스가 가장 좋은 출력이 아니다.**

## 2. 가능도 함정

번역·요약처럼 답이 좁은 과제에서는 빔서치가 잘 듣지만, 열린 생성에서는 이상한 일이 벌어진다.

- 빔 크기를 키우면 **성능이 오히려 떨어진다**(beam search curse)
- 최우도 출력은 짧고 일반적인 문장으로 수렴한다
- 탐욕적·빔 디코딩은 **반복 루프**에 빠진다("그리고 그리고 그리고…")

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="100" y1="110" x2="190" y2="60" stroke="#D6455D" stroke-width="2.4"/><line x1="100" y1="110" x2="190" y2="160" stroke="#1F8A4C" stroke-width="2.4"/><line x1="250" y1="60" x2="360" y2="30" stroke="#D6455D" stroke-width="2.4"/><line x1="250" y1="60" x2="360" y2="70" stroke="#E1E7EC" stroke-width="1"/><line x1="250" y1="60" x2="360" y2="105" stroke="#E1E7EC" stroke-width="1"/><line x1="250" y1="160" x2="360" y2="150" stroke="#1F8A4C" stroke-width="2.4"/><line x1="250" y1="160" x2="360" y2="190" stroke="#E1E7EC" stroke-width="1"/>
<rect x="40" y="97" width="60" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="70" y="114" text-anchor="middle" font-size="10.5" fill="#22303C">&lt;s&gt;</text><rect x="190" y="47" width="60" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="220" y="64" text-anchor="middle" font-size="10.5" fill="#22303C">나는</text><text x="256" y="64" font-size="10" fill="#5E6B78">0.6</text><rect x="190" y="147" width="60" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="220" y="164" text-anchor="middle" font-size="10.5" fill="#22303C">오늘</text><text x="256" y="164" font-size="10" fill="#5E6B78">0.4</text><rect x="360" y="17" width="110" height="26" rx="5" fill="#FDF1F3" stroke="#C9D3DD"/><text x="415" y="34" text-anchor="middle" font-size="10.5" fill="#22303C">밥을</text><text x="476" y="34" font-size="10" fill="#5E6B78">0.24</text><rect x="360" y="57" width="110" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="415" y="74" text-anchor="middle" font-size="10.5" fill="#22303C">학교에</text><text x="476" y="74" font-size="10" fill="#5E6B78">0.21</text><rect x="360" y="92" width="110" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="415" y="109" text-anchor="middle" font-size="10.5" fill="#22303C">너를</text><text x="476" y="109" font-size="10" fill="#5E6B78">0.15</text><rect x="360" y="137" width="110" height="26" rx="5" fill="#E7F5EC" stroke="#C9D3DD"/><text x="415" y="154" text-anchor="middle" font-size="10.5" fill="#22303C">날씨가</text><text x="476" y="154" font-size="10" fill="#5E6B78">0.36</text><rect x="360" y="177" width="110" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="415" y="194" text-anchor="middle" font-size="10.5" fill="#22303C">은</text><text x="476" y="194" font-size="10" fill="#5E6B78">0.04</text>
<g font-size="10.5"><text x="520" y="40" font-weight="700" fill="#D6455D">탐욕적</text><text x="520" y="56" fill="#22303C">매 단계 1위: 나는(0.6)</text><text x="520" y="72" fill="#22303C">→ 밥을 · 결합 0.24</text>
<text x="520" y="112" font-weight="700" fill="#166B3A">빔 크기 2</text><text x="520" y="128" fill="#22303C">2위 "오늘"도 유지했다가</text><text x="520" y="144" fill="#22303C">→ 날씨가 · 결합 0.36</text><text x="520" y="174" fill="#5E6B78">첫 단어 확률은 낮아도</text><text x="520" y="190" fill="#5E6B78">전체 확률이 더 높은 경로</text></g>
</svg>
<figcaption>탐욕적 디코딩과 빔 서치(확률은 예시). 탐욕적 디코딩은 첫 단계에서 0.6 인 "나는"을 고르면 되돌아갈 수 없어, 두 단어 결합 확률 0.24 에 머문다. 빔 서치는 상위 후보 몇 개를 동시에 유지하므로 첫 단어 확률이 낮았던 "오늘" 경로가 다음 단계에서 0.36 으로 역전하는 것을 찾는다. 다만 열린 생성에서는 이렇게 찾은 "최고 확률" 문장이 오히려 지루하고 반복적이라는 것이 다음 그림의 요점이다.</figcaption>
</figure>

원인 분석이 흥미롭다. Holtzman et al.의 관찰에 따르면 **사람이 쓴 텍스트는 매 토큰이 최대 확률을 갖지 않는다.** 사람의 문장은 확률적으로 요동친다. 최대 확률만 쫓으면 사람 텍스트와 통계적으로 다른, 지루하고 반복적인 결과가 나온다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="530" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<polyline points="70,135 78,109 86,124 93,75 101,104 109,157 117,113 125,166 132,179 140,129 148,128 156,97 164,93 171,89 179,121 187,60 195,92 203,134 210,93 218,98 226,107 234,88 242,64 249,154 257,97 265,148 273,48 281,148 288,104 296,91 304,33 312,147 319,96 327,67 335,142 343,47 351,110 358,77 366,139 374,117 382,77 390,179 397,106 405,150 413,76 421,165 429,82 436,168 444,109 452,133 460,77 468,126 475,69 483,110 491,158 499,139 507,72 514,139 522,132 530,134" fill="none" stroke="#1F8A4C" stroke-width="1.8"/>
<polyline points="70,44 78,62 86,59 93,52 101,43 109,60 117,52 125,44 132,47 140,44 148,49 156,64 164,58 171,55 179,61 187,60 195,67 203,38 210,63 218,57 226,66 234,66 242,61 249,49 257,52 265,45 273,50 281,55 288,38 296,48 304,53 312,67 319,39 327,60 335,63 343,57 351,51 358,60 366,46 374,40 382,54 390,60 397,58 405,66 413,65 421,46 429,42 436,63 444,39 452,53 460,53 468,65 475,60 483,44 491,60 499,51 507,55 514,42 522,55 530,57" fill="none" stroke="#D6455D" stroke-width="2"/>
<text x="382" y="39" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">빔 서치 출력: 늘 고확률</text><text x="117" y="171" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">사람이 쓴 글: 들쭉날쭉</text>
<text x="64" y="184" text-anchor="end" font-size="10" fill="#5E6B78">0</text><text x="64" y="109" text-anchor="end" font-size="10" fill="#5E6B78">0.5</text><text x="64" y="34" text-anchor="end" font-size="10" fill="#5E6B78">1</text><text x="300" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">토큰 위치 → · 세로: 모델이 그 토큰에 준 확률 (개념도)</text>
<text x="545" y="80" font-size="10.5" fill="#22303C">사람은 가끔 의외의</text><text x="545" y="96" font-size="10.5" fill="#22303C">단어를 고른다 —</text><text x="545" y="112" font-size="10.5" fill="#22303C">그게 정보다</text>
</svg>
<figcaption>Holtzman et al.(2020)의 관찰을 단순화한 개념도. 언어모델이 사람이 쓴 문장의 각 토큰에 준 확률은 크게 오르내리며 종종 낮다 — 사람은 예측 가능한 말만 하지 않기 때문이다. 반면 빔 서치 출력은 매 토큰이 일관되게 고확률이라 통계적으로 사람 글과 다르고, 그 결과가 밋밋함과 반복이다. 샘플링이 열린 생성의 기본이 된 이유다.</figcaption>
</figure>

즉 목표가 "확률 최대화"가 아니라 **"사람 텍스트의 분포와 닮기"** 라면 샘플링이 옳다.

## 3. 샘플링 방법

| 방법 | 규칙 | 성질 |
|---|---|---|
| 순수 샘플링 | 분포 그대로 | 꼬리의 저확률 토큰이 뽑혀 붕괴 유발 |
| **온도 $T$** | $\text{softmax}(z/T)$ | $T<1$ 뾰족(보수적), $T>1$ 평탄(다양) |
| top-k | 상위 $k$ 개만 | 분포 모양 무시 — 뾰족할 때도 $k$ 개를 남김 |
| **top-p(뉴클리어스)** | 누적확률 $p$ 까지 | **분포에 적응적** — 확신할 땐 좁게, 애매할 땐 넓게 |
| min-p | 최대 확률의 일정 비율 이상 | top-p 의 대안, 극단 상황에 강함 |
| 대조 탐색 | 확률 + 표현 다양성 페널티 | 반복 억제 |

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="20" font-size="11" fill="#22303C">"오늘 날씨가 ___" 다음 토큰 분포</text>
<text x="120" y="44" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">T = 0.5</text><line x1="20" y1="170" x2="220" y2="170" stroke="#9AAAB8"/><rect x="24" y="59" width="20" height="111" fill="#3D4A8C" opacity="0.8"/><rect x="48" y="148" width="20" height="22" fill="#3D4A8C" opacity="0.8"/><rect x="72" y="158" width="20" height="12" fill="#3D4A8C" opacity="0.8"/><rect x="96" y="167" width="20" height="3" fill="#3D4A8C" opacity="0.8"/><rect x="120" y="169" width="20" height="1" fill="#3D4A8C" opacity="0.8"/><rect x="144" y="170" width="20" height="0" fill="#3D4A8C" opacity="0.8"/><rect x="168" y="170" width="20" height="0" fill="#3D4A8C" opacity="0.8"/><rect x="192" y="170" width="20" height="0" fill="#3D4A8C" opacity="0.8"/><text x="120" y="190" text-anchor="middle" font-size="10.5" fill="#22303C">1위 "맑다" 74% · 꼬리 3개 합 0.3%</text><text x="340" y="44" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F8A4C">T = 1</text><line x1="240" y1="170" x2="440" y2="170" stroke="#9AAAB8"/><rect x="244" y="100" width="20" height="70" fill="#1F8A4C" opacity="0.8"/><rect x="268" y="139" width="20" height="31" fill="#1F8A4C" opacity="0.8"/><rect x="292" y="147" width="20" height="23" fill="#1F8A4C" opacity="0.8"/><rect x="316" y="158" width="20" height="12" fill="#1F8A4C" opacity="0.8"/><rect x="340" y="162" width="20" height="8" fill="#1F8A4C" opacity="0.8"/><rect x="364" y="166" width="20" height="4" fill="#1F8A4C" opacity="0.8"/><rect x="388" y="168" width="20" height="2" fill="#1F8A4C" opacity="0.8"/><rect x="412" y="169" width="20" height="1" fill="#1F8A4C" opacity="0.8"/><text x="340" y="190" text-anchor="middle" font-size="10.5" fill="#22303C">1위 "맑다" 46% · 꼬리 3개 합 4.5%</text><text x="560" y="44" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">T = 1.6</text><line x1="460" y1="170" x2="660" y2="170" stroke="#9AAAB8"/><rect x="464" y="120" width="20" height="50" fill="#D6455D" opacity="0.8"/><rect x="488" y="140" width="20" height="30" fill="#D6455D" opacity="0.8"/><rect x="512" y="145" width="20" height="25" fill="#D6455D" opacity="0.8"/><rect x="536" y="154" width="20" height="16" fill="#D6455D" opacity="0.8"/><rect x="560" y="157" width="20" height="13" fill="#D6455D" opacity="0.8"/><rect x="584" y="162" width="20" height="8" fill="#D6455D" opacity="0.8"/><rect x="608" y="164" width="20" height="6" fill="#D6455D" opacity="0.8"/><rect x="632" y="167" width="20" height="3" fill="#D6455D" opacity="0.8"/><text x="560" y="190" text-anchor="middle" font-size="10.5" fill="#22303C">1위 "맑다" 33% · 꼬리 3개 합 11.1%</text>
<text x="340" y="212" text-anchor="middle" font-size="10" fill="#5E6B78">막대 순서: 맑다 · 흐리다 · 좋다 · 춥다 · 덥다 · 이상하다 · 파랗다 · 끈적하다</text>
</svg>
<figcaption>온도가 분포를 바꾸는 방식(같은 로짓에 실제로 적용한 결과). 온도를 낮추면 로짓 차이가 확대되어 1위 토큰에 확률이 몰리고, 높이면 차이가 줄어 "끈적하다" 같은 꼬리 토큰의 몫이 몇 배로 커진다. 온도는 분포의 순위는 그대로 두고 뾰족함만 조절한다.</figcaption>
</figure>

**top-p 가 top-k 보다 나은 이유**가 핵심이다. 다음 토큰이 거의 확정적인 자리(고유명사 중간)에서는 후보가 1~2개여야 하고, 열린 자리(문장 시작)에서는 수백 개여야 한다. 고정 $k$ 는 이 차이를 무시한다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="30" font-size="11" font-weight="700" fill="#22303C">뾰족한 분포 ("대한민국의 수도는 ___")</text><rect x="20" y="40" width="22" height="60" fill="#9AAAB8"/><rect x="46" y="98" width="22" height="2" fill="#9AAAB8"/><rect x="72" y="99" width="22" height="1" fill="#9AAAB8"/><rect x="98" y="99" width="22" height="1" fill="#9AAAB8"/><rect x="124" y="100" width="22" height="1" fill="#9AAAB8"/><rect x="150" y="100" width="22" height="1" fill="#9AAAB8"/><rect x="176" y="100" width="22" height="1" fill="#9AAAB8"/><rect x="202" y="100" width="22" height="1" fill="#9AAAB8"/><rect x="228" y="100" width="22" height="1" fill="#9AAAB8"/><rect x="254" y="100" width="22" height="1" fill="#9AAAB8"/>
<rect x="20" y="104" width="126" height="6" fill="#B7791F"/><rect x="20" y="112" width="22" height="6" fill="#1F8A4C"/>
<text x="300" y="60" font-size="10.5" fill="#8A4B12">top-k (k=5): 항상 5개 → 엉뚱한 후보 4개까지 허용</text><text x="300" y="80" font-size="10.5" fill="#166B3A">top-p (p=0.9): 1개 → 사실상 하나만</text><text x="20" y="125" font-size="11" font-weight="700" fill="#22303C">평평한 분포 ("이야기는 ___ 시작한다")</text><rect x="20" y="187" width="22" height="8" fill="#9AAAB8"/><rect x="46" y="187" width="22" height="8" fill="#9AAAB8"/><rect x="72" y="188" width="22" height="7" fill="#9AAAB8"/><rect x="98" y="188" width="22" height="7" fill="#9AAAB8"/><rect x="124" y="188" width="22" height="7" fill="#9AAAB8"/><rect x="150" y="189" width="22" height="6" fill="#9AAAB8"/><rect x="176" y="189" width="22" height="6" fill="#9AAAB8"/><rect x="202" y="189" width="22" height="6" fill="#9AAAB8"/><rect x="228" y="190" width="22" height="5" fill="#9AAAB8"/><rect x="254" y="190" width="22" height="5" fill="#9AAAB8"/>
<rect x="20" y="199" width="126" height="6" fill="#B7791F"/><rect x="20" y="207" width="230" height="6" fill="#1F8A4C"/>
<text x="300" y="155" font-size="10.5" fill="#8A4B12">top-k (k=5): 항상 5개 → 적절</text><text x="300" y="175" font-size="10.5" fill="#166B3A">top-p (p=0.9): 9개 → 넓게 남김</text>
<text x="340" y="222" text-anchor="middle" font-size="10" fill="#5E6B78">주황 막대 = top-k 가 남기는 범위, 초록 막대 = top-p 가 남기는 범위 (실제 계산)</text>
</svg>
<figcaption>top-k 와 top-p 의 차이. 답이 거의 정해진 자리에서는 상위 한두 개만 남겨야 하고, 열린 자리에서는 많은 후보를 살려야 한다. 고정된 k 는 두 상황을 똑같이 다루지만, 누적 확률 p 로 자르면 분포가 뾰족할 때는 1개, 평평할 때는 9개가 남아 상황에 맞게 후보 수가 자동으로 조절된다.</figcaption>
</figure>

**실무 기본값**: 창의적 생성은 $T\approx0.8$, top-p $\approx0.9$. 사실 응답·코드·구조화 출력은 $T\approx0$(탐욕적) 또는 아주 낮게. **온도와 top-p 를 동시에 크게 올리면 붕괴하기 쉬우므로 한쪽만 조절**하는 편이 다루기 쉽다.

## 4. 반복 문제

반복은 여러 원인이 겹친다. 자기강화(같은 문구가 나올수록 그 확률이 오름), 교사 강요의 노출 편향, 그리고 최우도 디코딩의 성질.

| 대응 | 방식 | 주의 |
|---|---|---|
| 반복 페널티 | 이미 나온 토큰의 로짓 감산 | 정당한 반복(코드 변수명)도 억제 |
| n-그램 차단 | 같은 n-그램 재등장 금지 | 하드 제약이라 부작용 큼 |
| 빈도·존재 페널티 | 등장 횟수 비례 감산 | 조절 가능 |
| 대조 학습 목적 | 학습 단계에서 반복 억제 | 근본적이나 재학습 필요 |

실무에서는 **샘플링 + 가벼운 반복 페널티**가 무난하다. 강한 하드 제약은 품질을 해치는 경우가 많다.

## 5. 제약과 구조화

출력이 특정 형식(JSON, 정규식, 특정 어휘)을 만족해야 할 때, 매 스텝에서 문법상 불가능한 토큰을 마스킹한다. 문법을 오토마타로 컴파일해 두면 오버헤드가 작다.

주의할 점 세 가지:

- 형식은 보장되나 **내용의 정확성은 보장되지 않는다**
- 강한 제약이 모델을 낮은 확률 경로로 밀어 품질을 떨어뜨릴 수 있다
- 토큰 경계와 문법 경계가 어긋나면 구현이 까다롭다(토크나이저 인식 오토마타 필요)

## 6. 추론 시 계산을 늘리기

디코딩은 단일 경로일 필요가 없다.

- **Best-of-n**: $n$ 개 생성 후 보상 모델·검증기로 선택
- **자기 일관성(self-consistency)**: 여러 추론 사슬을 샘플링해 **최종 답의 다수결**. 수학 문제에서 큰 개선. 중간 과정이 달라도 정답은 수렴한다는 성질을 이용한다.
- **트리 탐색**: 단계별로 확장·평가·가지치기
- **투기적 디코딩**: 작은 초안 모델 + 큰 모델 검증. **출력 분포를 바꾸지 않는** 순수 속도 최적화라는 점에서 위 방법들과 성격이 다르다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nsc" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="85" width="110" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="75" y="109" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">같은 질문</text>
<path d="M130,105 L198,30" stroke="#C9D3DD" fill="none"/><rect x="200" y="16" width="260" height="28" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="210" y="34" font-size="10.5" fill="#5E6B78">추론 사슬 1 (온도 0.7 샘플)…</text><text x="450" y="34" text-anchor="end" font-size="11.5" font-weight="700" fill="#166B3A">→ 42</text><path d="M460,30 L518,105" stroke="#1F8A4C" fill="none"/><path d="M130,105 L198,66" stroke="#C9D3DD" fill="none"/><rect x="200" y="52" width="260" height="28" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="210" y="70" font-size="10.5" fill="#5E6B78">추론 사슬 2 (온도 0.7 샘플)…</text><text x="450" y="70" text-anchor="end" font-size="11.5" font-weight="700" fill="#166B3A">→ 42</text><path d="M460,66 L518,105" stroke="#1F8A4C" fill="none"/><path d="M130,105 L198,102" stroke="#C9D3DD" fill="none"/><rect x="200" y="88" width="260" height="28" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="210" y="106" font-size="10.5" fill="#5E6B78">추론 사슬 3 (온도 0.7 샘플)…</text><text x="450" y="106" text-anchor="end" font-size="11.5" font-weight="700" fill="#D6455D">→ 38</text><path d="M460,102 L518,105" stroke="#E1E7EC" fill="none"/><path d="M130,105 L198,138" stroke="#C9D3DD" fill="none"/><rect x="200" y="124" width="260" height="28" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="210" y="142" font-size="10.5" fill="#5E6B78">추론 사슬 4 (온도 0.7 샘플)…</text><text x="450" y="142" text-anchor="end" font-size="11.5" font-weight="700" fill="#166B3A">→ 42</text><path d="M460,138 L518,105" stroke="#1F8A4C" fill="none"/><path d="M130,105 L198,174" stroke="#C9D3DD" fill="none"/><rect x="200" y="160" width="260" height="28" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="210" y="178" font-size="10.5" fill="#5E6B78">추론 사슬 5 (온도 0.7 샘플)…</text><text x="450" y="178" text-anchor="end" font-size="11.5" font-weight="700" fill="#D6455D">→ 40</text><path d="M460,174 L518,105" stroke="#E1E7EC" fill="none"/>
<rect x="520" y="80" width="140" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="590" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">다수결: 42</text><text x="590" y="117" text-anchor="middle" font-size="10" fill="#166B3A">3 / 5 표</text>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">중간 과정은 제각각이어도 맞는 길들은 같은 답에 모이고, 틀린 길들은 서로 다른 답으로 흩어진다</text>
</svg>
<figcaption>자기 일관성 디코딩. 탐욕적으로 추론 사슬 하나만 만들면 중간에 한 번 실수하면 끝이다. 같은 질문에 대해 여러 사슬을 샘플링해 최종 답만 모아 다수결하면, 정답으로 가는 여러 경로는 같은 값에 수렴하고 오류는 제각각 흩어지므로 정확도가 오른다. 대가는 사슬 수만큼의 계산이다.</figcaption>
</figure>

앞의 세 가지는 정확도를 사기 위해 계산을 쓰고, 마지막은 같은 결과를 싸게 얻는다. 목적이 다르므로 함께 쓸 수 있다.

## 7. 결정성과 재현성

- 온도 0 이어도 완전 결정적이지 않을 수 있다. 배칭에 따른 부동소수점 축약 순서, 커널 비결정성, MoE 라우팅이 원인이다.
- 재현이 필요하면 **시드·온도·top-p·페널티·모델 버전·양자화 설정**을 모두 기록해야 한다.
- 평가 시 샘플링을 쓰면 여러 번 실행해 **분산과 함께** 보고하는 것이 정직하다.

## 정리

- 최대 확률 시퀀스가 최선이 아니다 — **사람 텍스트는 매 토큰이 최대 확률이 아니다**.
- 빔서치는 답이 좁은 과제에, 샘플링은 열린 생성에 맞는다. 빔 확대가 성능을 떨어뜨리는 현상이 이를 보여 준다.
- **top-p** 는 분포 모양에 적응하므로 고정 $k$ 보다 낫다. 온도와 top-p 를 동시에 크게 올리지 말 것.
- 반복은 여러 원인의 복합이며, **샘플링 + 가벼운 페널티**가 무난한 실무 해법이다.
- 제약 디코딩은 **형식만** 보장하며 품질을 떨어뜨릴 수 있다.
- **자기 일관성**은 계산으로 정확도를 사고, **투기적 디코딩**은 분포를 바꾸지 않고 속도를 산다.
- 온도 0 도 완전 결정적이지 않다 — 재현에는 전체 설정 기록이 필요하다.
- p = 0.9 로 자르면 뾰족한 분포에선 **1개**, 평평한 분포에선 **9개**가 남는다 — 고정 k 와의 차이.
- 빔 서치는 첫 단어 확률이 낮은 경로(0.4)가 전체로는 더 높은(0.36 > 0.24) 경우를 찾는다.
