---
id: nlp-representation-eval
title: "표현의 평가와 해석 — 무엇이 들어 있는지 어떻게 아는가"
level: advanced
minutes: 31
tags: ["프로빙", "이방성", "표현학습", "내재평가", "해석가능성"]
prereq: [nlp-word-vectors]
summary: "성능이 높다는 것과 표현이 그 정보를 담고 있다는 것은 다른 주장이다"
---

## 1. 두 가지 평가

- **내재적(intrinsic)**: 단어 유사도 상관, 유추 정확도, 프로빙 과제
- **외재적(extrinsic)**: 실제 하류 과제 성능

내재적 평가는 빠르고 해석하기 쉽지만 **하류 성능과의 상관이 생각보다 약하다.** 단어 유사도 벤치마크에서 앞선 임베딩이 문서 분류에서 뒤지는 일이 흔하다. 이유는 명확하다. 유사도 데이터셋의 "유사"는 사람이 판단한 애매한 개념이고, 하류 과제가 요구하는 것과 다르다.

실무 원칙: **최종 판단은 외재적 평가로 하되, 내재적 평가는 가설 생성과 디버깅에 쓴다.**

## 2. 프로빙

**프로빙(probing)** 은 동결된 표현 위에 작은 분류기를 얹어 특정 정보(품사, 구문 의존관계, 개체 유형)를 얼마나 예측할 수 있는지 본다. BERT 층별 프로빙에서 얕은 층은 표층·품사, 중간 층은 구문, 깊은 층은 의미 정보를 더 잘 담는다는 결과가 잘 알려져 있다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="530" y2="180" stroke="#9AAAB8"/>
<polyline points="70,87 108,54 147,40 185,54 223,87 262,125 300,153 338,169 377,177 415,179 453,180 492,180 530,180" fill="none" stroke="#B7791F" stroke-width="2.4"/><text x="147" y="32" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B7791F" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">표층·품사</text><polyline points="70,172 108,161 147,141 185,112 223,78 262,51 300,40 338,51 377,78 415,112 453,141 492,161 530,172" fill="none" stroke="#3D4A8C" stroke-width="2.4"/><text x="300" y="32" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">구문 (의존 관계)</text><polyline points="70,180 108,179 147,176 185,171 223,160 262,142 300,116 338,86 377,59 415,42 453,42 492,59 530,86" fill="none" stroke="#1F8A4C" stroke-width="2.4"/><text x="434" y="32" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F8A4C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">의미 (상호참조·역할)</text>
<text x="70" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="223" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">4</text><text x="377" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">8</text><text x="530" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">12</text><text x="300" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">BERT-base 층 (0 = 임베딩) · 세로: 그 정보가 가장 잘 읽히는 정도 (개념도)</text>
<text x="545" y="80" font-size="10.5" fill="#22303C">"고전 NLP 파이프라인을</text><text x="545" y="96" font-size="10.5" fill="#22303C">층 순서대로 재발견"</text><text x="545" y="112" font-size="10" fill="#5E6B78">(Tenney et al., 2019)</text>
</svg>
<figcaption>층별 프로빙의 전형적 결과를 그린 개념도. 얕은 층에서는 품사 같은 표층 정보가, 중간 층에서는 구문 구조가, 깊은 층에서는 의미 역할·상호참조 같은 정보가 가장 잘 읽힌다. 다만 이는 "읽어 낼 수 있다"는 상관 관찰이지 모델이 그 층에서 그 정보를 "사용한다"는 증거는 아니다.</figcaption>
</figure>

그러나 방법론적 함정이 크다.

- **프로브의 용량 문제**: 강력한 프로브는 무작위 표현에서도 정보를 짜낼 수 있다. 그래서 **통제 과제(control task)** — 라벨을 무작위로 섞은 과제 — 와 비교해 **선택성(selectivity)** 을 보고해야 한다.
- **존재 ≠ 사용**: 표현에 정보가 있다는 것과 모델이 그 정보를 실제로 예측에 쓴다는 것은 다르다. 후자를 보려면 **개입**(해당 방향을 제거하고 성능 변화 관찰, amnesic probing)이 필요하다.
- **상관 ≠ 인과**: 프로빙은 본질적으로 상관 분석이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="150" y="54" text-anchor="end" font-size="11" font-weight="700" fill="#22303C">선형 프로브</text><rect x="160" y="36" width="330" height="18" fill="#3D4A8C" opacity="0.85"/><text x="496" y="50" font-size="10" fill="#3D4A8C">품사 97.2%</text><rect x="160" y="56" width="147" height="18" fill="#9AAAB8"/><text x="313" y="70" font-size="10" fill="#5E6B78">통제 71%</text><text x="670" y="62" text-anchor="end" font-size="11" font-weight="700" fill="#166B3A">선택성 26.2</text><text x="150" y="106" text-anchor="end" font-size="11" font-weight="700" fill="#22303C">MLP 1층 (작음)</text><rect x="160" y="88" width="333" height="18" fill="#3D4A8C" opacity="0.85"/><text x="499" y="102" font-size="10" fill="#3D4A8C">품사 97.6%</text><rect x="160" y="108" width="228" height="18" fill="#9AAAB8"/><text x="394" y="122" font-size="10" fill="#5E6B78">통제 82.5%</text><text x="670" y="114" text-anchor="end" font-size="11" font-weight="700" fill="#D6455D">선택성 15.1</text><text x="150" y="158" text-anchor="end" font-size="11" font-weight="700" fill="#22303C">MLP 2층 (큼)</text><rect x="160" y="140" width="335" height="18" fill="#3D4A8C" opacity="0.85"/><text x="501" y="154" font-size="10" fill="#3D4A8C">품사 97.9%</text><rect x="160" y="160" width="300" height="18" fill="#9AAAB8"/><text x="466" y="174" font-size="10" fill="#5E6B78">통제 92.8%</text><text x="670" y="166" text-anchor="end" font-size="11" font-weight="700" fill="#D6455D">선택성 5.1</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">통제 과제 = 단어 유형마다 무작위 라벨을 고정해 놓은 가짜 과제 (축 50% 부터, 예시 수치)</text>
</svg>
<figcaption>프로브가 "표현에 정보가 있다"를 보여 주는지, "프로브가 스스로 외웠다"를 보여 주는지 가르는 방법. 큰 프로브는 진짜 품사 과제 정확도가 조금 오르지만, 의미 없는 무작위 라벨(통제 과제)도 거의 다 맞힌다. 두 정확도의 차이(선택성)가 작다면 높은 정확도는 표현이 아니라 프로브의 암기 능력 덕분이다 — 단순한 프로브와 선택성을 함께 보고해야 하는 이유다.</figcaption>
</figure>

이 구분 — **정보의 존재, 접근 가능성, 실제 사용** — 은 해석가능성 연구 전반에서 반복되는 쟁점이다.

## 3. 이방성

문맥 임베딩의 놀라운 성질 하나: 임의의 두 토큰 표현의 코사인 유사도가 평균적으로 0.5 를 훌쩍 넘는다. 벡터들이 공간 전체에 퍼져 있지 않고 **좁은 원뿔에 몰려 있다**(anisotropy). 자기회귀 모델의 깊은 층에서 특히 심하다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="170" x2="550" y2="170" stroke="#9AAAB8"/>
<rect x="70" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="82" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="94" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="106" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="118" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="130" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="142" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="154" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="166" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="178" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="190" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="202" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="214" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="226" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="238" y="168" width="11" height="2" fill="#1F8A4C" opacity="0.7"/><rect x="250" y="162" width="11" height="8" fill="#1F8A4C" opacity="0.7"/><rect x="262" y="162" width="11" height="8" fill="#1F8A4C" opacity="0.7"/><rect x="274" y="146" width="11" height="24" fill="#1F8A4C" opacity="0.7"/><rect x="286" y="140" width="11" height="30" fill="#1F8A4C" opacity="0.7"/><rect x="298" y="137" width="11" height="33" fill="#1F8A4C" opacity="0.7"/><rect x="310" y="140" width="11" height="30" fill="#1F8A4C" opacity="0.7"/><rect x="322" y="139" width="11" height="31" fill="#1F8A4C" opacity="0.7"/><rect x="334" y="146" width="11" height="24" fill="#1F8A4C" opacity="0.7"/><rect x="346" y="155" width="11" height="15" fill="#1F8A4C" opacity="0.7"/><rect x="358" y="166" width="11" height="4" fill="#1F8A4C" opacity="0.7"/><rect x="370" y="168" width="11" height="2" fill="#1F8A4C" opacity="0.7"/><rect x="382" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="394" y="169" width="11" height="1" fill="#1F8A4C" opacity="0.7"/><rect x="406" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="418" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="430" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="442" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="454" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="466" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="478" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="490" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="502" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="514" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="526" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/><rect x="538" y="170" width="11" height="0" fill="#1F8A4C" opacity="0.7"/>
<rect x="70" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="82" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="94" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="106" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="118" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="130" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="142" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="154" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="166" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="178" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="190" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="202" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="214" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="226" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="238" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="250" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="262" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="274" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="286" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="298" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="310" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="322" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="334" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="346" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="358" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="370" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="382" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="394" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="406" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="418" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="430" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="442" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="454" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="466" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="478" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/><rect x="490" y="167" width="11" height="3" fill="#D6455D" opacity="0.7"/><rect x="502" y="103" width="11" height="67" fill="#D6455D" opacity="0.7"/><rect x="514" y="40" width="11" height="130" fill="#D6455D" opacity="0.7"/><rect x="526" y="159" width="11" height="11" fill="#D6455D" opacity="0.7"/><rect x="538" y="170" width="11" height="0" fill="#D6455D" opacity="0.7"/>
<text x="70" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">-1</text><text x="190" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">-0.5</text><text x="310" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">0</text><text x="430" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">0.5</text><text x="550" y="186" text-anchor="middle" font-size="10" fill="#5E6B78">1</text><text x="310" y="204" text-anchor="middle" font-size="10.5" fill="#5E6B78">무작위 두 문장의 코사인 유사도</text>
<text x="516" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">원시: 평균 0.86</text><text x="311" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">평균 제거 후: 0.00</text>
<text x="565" y="80" font-size="10.5" fill="#22303C">모든 벡터가 공통</text><text x="565" y="96" font-size="10.5" fill="#22303C">방향을 공유하면</text><text x="565" y="112" font-size="10.5" fill="#22303C">무관한 문장끼리도</text><text x="565" y="128" font-size="10.5" fill="#22303C">"매우 비슷"하게 나온다</text>
</svg>
<figcaption>이방성 시뮬레이션(64차원 벡터 300개에 공통 성분을 섞어 생성). 모든 임베딩이 하나의 큰 공통 방향을 공유하면, 아무 관계 없는 두 문장도 코사인 0.8 근처가 나와 유사도 점수가 변별력을 잃는다. 평균 벡터를 빼는 것만으로 분포가 0 중심으로 돌아온다 — BERT-whitening 류 후처리의 핵심이 이것이다.</figcaption>
</figure>

원인으로는 토큰 빈도 분포와 소프트맥스 병목이 지목된다. 드문 토큰의 임베딩이 원점에서 멀리 밀려나며 전체 분포가 왜곡된다는 설명이다.

결과적으로 **원시 코사인 유사도가 의미 유사도의 좋은 척도가 아니다.** 대응책은 세 가지다.

1. 후처리 정규화: 평균 제거 + 화이트닝(BERT-flow, BERT-whitening)
2. 대조 학습으로 표현 자체를 재조정(SimCSE) — 균일성(uniformity)과 정렬성(alignment)을 동시에 개선
3. 유사도 대신 순위 기반 지표 사용

**SimCSE** 의 무지도 방식은 특히 우아하다. 같은 문장을 드롭아웃만 다르게 두 번 통과시켜 양성 쌍을 만든다. 데이터 증강 없이 모델 내부의 확률성만으로 대조 학습을 성립시킨 것이다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ncs" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="70" width="140" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">"오늘 날씨 좋다"</text><text x="90" y="107" text-anchor="middle" font-size="10" fill="#22303C">같은 문장 두 번 입력</text>
<rect x="200" y="30" width="130" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="265" y="49" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">인코더</text><text x="265" y="64" text-anchor="middle" font-size="10" fill="#3D4A8C">드롭아웃 마스크 A</text><circle cx="370" cy="52" r="7" fill="#D6455D"/><path d="M160,95 L198,52" stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#ncs)"/><path d="M330,52 H361" stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#ncs)"/><rect x="200" y="110" width="130" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="265" y="129" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">인코더</text><text x="265" y="144" text-anchor="middle" font-size="10" fill="#3D4A8C">드롭아웃 마스크 B</text><circle cx="370" cy="132" r="7" fill="#3D4A8C"/><path d="M160,95 L198,132" stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#ncs)"/><path d="M330,132 H361" stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#ncs)"/>
<path d="M370,60 V124" stroke="#1F8A4C" stroke-width="2" stroke-dasharray="4 3"/><text x="380" y="96" font-size="10.5" font-weight="700" fill="#166B3A">양성 쌍</text>
<g font-size="10.5" fill="#22303C"><text x="450" y="40" font-weight="700">왜 되는가</text><text x="450" y="58">드롭아웃이 만든 차이는</text><text x="450" y="74">의미를 바꾸지 않는 최소한의 잡음</text><text x="450" y="98">배치의 다른 문장 = 음성</text><text x="450" y="122" font-weight="700" fill="#166B3A">효과</text><text x="450" y="140">정렬성 유지 + 균일성 ↑</text><text x="450" y="156">→ 이방성 완화, 유사도 개선</text>
<text x="450" y="182" fill="#5E6B78">단어 삭제·치환 증강보다 오히려 좋았다</text></g>
</svg>
<figcaption>비지도 SimCSE 의 아이디어. 같은 문장을 드롭아웃만 다르게 두 번 인코딩하면, 의미는 같고 표현만 살짝 다른 양성 쌍이 공짜로 생긴다. 이를 배치 안의 다른 문장과 구분하도록 대조 학습하면, 비슷한 것은 모이고(정렬성) 전체는 고르게 퍼져(균일성) 이방성이 줄어든다. 단어를 지우거나 바꾸는 증강은 의미를 바꿀 위험이 있어 오히려 성능이 낮았다.</figcaption>
</figure>

## 4. 표현 비교 방법

두 모델(혹은 두 층)의 표현이 얼마나 비슷한지 재는 문제도 미묘하다.

- **CKA(centered kernel alignment)**: 선형 변환에 불변, 널리 쓰임
- **SVCCA**: 특이값 기반 정준상관
- 주의: 유사도 지표마다 결론이 달라질 수 있다는 비판이 있으므로 단일 지표로 강한 주장을 하지 않는 편이 안전하다

## 5. 임베딩의 실무 점검

문장 임베딩을 검색·클러스터링에 쓸 때 실제로 확인할 것들:

| 점검 | 방법 |
|---|---|
| 이방성 | 무작위 문장 쌍의 코사인 분포 확인 — 평균이 0.8 이면 문제 |
| 차원 붕괴 | 임베딩 공분산의 특이값 스펙트럼 — 소수 방향이 지배하는가 |
| 길이 편향 | 문장 길이와 노름·유사도의 상관 |
| 도메인 적합 | 실제 질의-문서 쌍에서의 검색 성능(nDCG) |
| 정규화 | L2 정규화 여부, 내적과 코사인의 일관성 |

특히 **자기 도메인에서의 평가**가 중요하다. MTEB 같은 범용 벤치마크 상위 모델이 특정 도메인(법률, 의료, 사내 문서)에서는 뒤질 수 있다. 벤치마크 데이터가 학습에 포함되었을 가능성(오염)도 고려해야 한다.

## 6. 해석가능성의 최근 흐름

표현 안에 개념이 어떻게 저장되는지에 대한 연구가 진전되었다.

- **선형 표현 가설**: 많은 개념이 활성 공간의 방향으로 표현되며, 그 방향을 따라 개입하면 행동이 바뀐다는 관찰
- **중첩(superposition)**: 뉴런 수보다 많은 개념을 표현하기 위해 개념들이 비직교 방향으로 겹쳐 저장된다는 가설. 개별 뉴런이 해석 불가능한 이유를 설명한다.
- **희소 오토인코더(SAE)**: 중첩을 풀어 해석 가능한 단일 의미(monosemantic) 특징을 추출하려는 접근

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nsp" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker></defs><circle cx="170" cy="110" r="80" fill="none" stroke="#E1E7EC"/>
<line x1="80" y1="110" x2="260" y2="110" stroke="#E1E7EC"/><line x1="170" y1="20" x2="170" y2="200" stroke="#E1E7EC"/>
<line x1="170" y1="110" x2="170" y2="34" stroke="#D6455D" stroke-width="2.6" marker-end="url(#nsp)"/><text x="170" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">특징 1</text><line x1="170" y1="110" x2="104" y2="148" stroke="#1F8A4C" stroke-width="2.6" marker-end="url(#nsp)"/><text x="88" y="161" text-anchor="middle" font-size="11" font-weight="700" fill="#1F8A4C">특징 2</text><line x1="170" y1="110" x2="236" y2="148" stroke="#3D4A8C" stroke-width="2.6" marker-end="url(#nsp)"/><text x="252" y="161" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">특징 3</text>
<text x="170" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">2 차원에 3 개 특징 — 서로 120°</text>
<g font-size="10.5" fill="#22303C"><text x="320" y="40" font-weight="700">특징이 드물게(희소하게) 켜진다면</text><text x="320" y="58">한 번에 하나만 켜질 때 서로 간섭이 작아</text><text x="320" y="74">차원보다 많은 특징을 담을 수 있다</text>
<text x="320" y="106" font-weight="700" fill="#D6455D">대가</text><text x="320" y="124">각 뉴런(축)은 여러 특징이 섞인 값</text><text x="320" y="140">→ 뉴런 하나를 봐서는 해석 불가 (다의 뉴런)</text>
<text x="320" y="172" font-weight="700" fill="#166B3A">희소 오토인코더</text><text x="320" y="190">더 큰 차원으로 펼쳐 특징을 하나씩 분리</text></g>
</svg>
<figcaption>중첩 가설의 최소 예. 2차원 공간에 서로 120° 떨어진 세 방향으로 세 특징을 저장하면, 특징들이 동시에 켜지는 일이 드문 한 서로를 크게 방해하지 않고 읽어 낼 수 있다. 신경망은 이런 식으로 뉴런 수보다 훨씬 많은 개념을 담는 것으로 보이며, 그 결과 개별 뉴런은 여러 개념에 반응하는 다의 뉴런이 된다.</figcaption>
</figure>

이 흐름은 "모델이 무엇을 아는가"를 넘어 **"어디에 어떻게 저장하는가"** 를 묻는다. 아직 미완이지만, 안전성·편집·감사 목적에서 실용적 함의가 크다.

## 정리

- 내재적 평가는 하류 성능과의 상관이 약하다 — **최종 판단은 외재적으로**.
- 프로빙에는 **통제 과제와 선택성** 보고가 필요하며, 정보의 **존재·접근성·사용**은 서로 다른 주장이다.
- 문맥 임베딩은 **이방성**이 강해 원시 코사인이 의미 유사도의 좋은 척도가 아니다.
- **SimCSE** 는 드롭아웃만으로 양성 쌍을 만들어 대조 학습을 성립시킨다.
- 임베딩 배포 전 이방성·차원 붕괴·길이 편향·도메인 성능을 점검하라. 범용 벤치마크 순위는 도메인에서 뒤집힌다.
- 중첩 가설과 희소 오토인코더는 개별 뉴런이 왜 해석 불가능한지, 어떻게 풀 수 있는지를 다룬다.
- 공통 방향을 공유한 임베딩은 무관한 문장끼리도 코사인 0.86 — **평균 제거만으로 0 중심**으로 돌아온다.
- 큰 프로브는 통제 과제도 맞힌다 — 정확도가 아니라 **선택성**을 보라.
