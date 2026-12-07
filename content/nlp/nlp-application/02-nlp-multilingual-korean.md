---
id: nlp-multilingual-korean
title: "다국어와 한국어 — 무엇이 다르고 왜 어려운가"
level: advanced
minutes: 34
tags: ["다국어", "교차언어전이", "한국어", "형태소", "저자원"]
prereq: [nlp-tokenization, nlp-pretrain-objectives]
summary: "영어 중심으로 설계된 방법론이 다른 언어에서 어떻게 어긋나는가"
---

## 1. 다국어 모델의 작동과 대가

mBERT, XLM-R 같은 모델은 공유 어휘와 공유 파라미터로 100개 언어를 함께 학습한다. 놀라운 성질은 **제로샷 교차언어 전이** — 영어 라벨로만 파인튜닝해도 다른 언어에서 동작한다.

왜 되는가에 대한 연구 결과: 어휘 중첩보다 **구조적 유사성과 파라미터 공유**가 주 요인이라는 것이 대체적 결론이다(어휘를 완전히 분리해도 전이가 일어난다).

대가는 **다국어의 저주(curse of multilinguality)** 다. 언어 수를 늘리면 어느 지점부터 언어당 성능이 떨어진다. 고정된 용량을 나눠 쓰기 때문이며, 모델을 키우면 완화되지만 사라지지는 않는다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<path d="M150,110 L150,30 A80,80 0 0 1 228.5829800582951,124.99050516685799 Z" fill="#3D4A8C" opacity="0.85"/><path d="M150,110 L228.5829800582951,124.99050516685799 A80,80 0 0 1 197.02282018339787,174.72135954999578 Z" fill="#1F8A4C" opacity="0.85"/><path d="M150,110 L197.02282018339787,174.72135954999578 A80,80 0 0 1 160.02665868514433,189.36917610515823 Z" fill="#B7791F" opacity="0.85"/><path d="M150,110 L160.02665868514433,189.36917610515823 A80,80 0 0 1 142.47133493451886,189.6449571682464 Z" fill="#8B3DBE" opacity="0.85"/><path d="M150,110 L142.47133493451886,189.6449571682464 A80,80 0 0 1 149.99999999999997,30 Z" fill="#C9D3DD" opacity="0.85"/><text x="182.05335089947283" y="87.48316202645451" text-anchor="middle" font-size="11" font-weight="700" fill="#FBFCFD">en 28%</text><text x="239.49876010321356" y="170.79764026777366" text-anchor="start" font-size="11" font-weight="400" fill="#22303C">zh 12%</text><text x="108.44618120158205" y="112.04037165047885" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">기타 49%</text>
<g font-size="11" fill="#22303C"><text x="300" y="50" font-weight="700">고정된 용량을 언어가 나눠 쓴다</text>
<text x="300" y="76">언어 수를 늘리면 어느 지점부터</text><text x="300" y="94">언어당 성능이 떨어진다</text>
<text x="300" y="126" fill="#166B3A">모델을 키우면 완화되지만 사라지지는 않음</text>
<text x="300" y="154">교차언어 전이는 어휘 중첩보다</text><text x="300" y="172">구조적 유사성 + 파라미터 공유</text>
<text x="300" y="190" fill="#5E6B78">(어휘를 분리해도 전이가 일어난다)</text></g>
</svg>
<figcaption>다국어의 저주. 공유 어휘와 공유 파라미터로 100개 언어를 학습하면 영어 라벨만으로도 다른 언어에서 동작하는 제로샷 전이가 생긴다. 주 요인은 어휘 중첩이 아니라 구조적 유사성과 파라미터 공유라는 것이 대체적 결론이다. 대가는 고정 용량을 나눠 쓰는 것 — 언어를 더하면 어느 지점부터 언어당 성능이 떨어진다. 모델을 키우면 완화되지만 없어지지는 않고, 학습 코퍼스의 언어 비율이 성능에 직결된다.</figcaption>
</figure>



또 다른 문제는 **표현 불균형**이다. 학습 코퍼스의 언어 비율이 성능에 직결되고, 온도 기반 샘플링($p^\alpha$)으로 저자원 언어를 상향 표집하는 것이 표준 대응이지만 고자원 언어 성능과의 절충이 생긴다.

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="13" font-size="11" fill="#22303C">언어 샘플 비율 (개념적 분포에 α 제곱)</text>
<text x="20" y="30" font-size="11" font-weight="700" fill="#D6455D">α = 1 (원본)</text><rect x="20" y="34" width="72" height="14" fill="#D6455D" opacity="0.7"/><text x="56" y="45" text-anchor="middle" font-size="10" fill="#22303C">en 45%</text><rect x="100" y="34" width="72" height="14" fill="#D6455D" opacity="0.47"/><text x="136" y="45" text-anchor="middle" font-size="10" fill="#22303C">zh 22%</text><rect x="180" y="34" width="72" height="14" fill="#D6455D" opacity="0.37"/><text x="216" y="45" text-anchor="middle" font-size="10" fill="#22303C">es 12%</text><rect x="260" y="34" width="72" height="14" fill="#D6455D" opacity="0.33"/><text x="296" y="45" text-anchor="middle" font-size="10" fill="#22303C">fr 8%</text><rect x="340" y="34" width="72" height="14" fill="#D6455D" opacity="0.3"/><text x="376" y="45" text-anchor="middle" font-size="10" fill="#22303C">de 5%</text><rect x="420" y="34" width="72" height="14" fill="#D6455D" opacity="0.29"/><text x="456" y="45" text-anchor="middle" font-size="10" fill="#22303C">ja 4%</text><rect x="500" y="34" width="72" height="14" fill="#D6455D" opacity="0.275"/><text x="536" y="45" text-anchor="middle" font-size="10" fill="#22303C">ko 3%</text><rect x="580" y="34" width="72" height="14" fill="#D6455D" opacity="0.265"/><text x="616" y="45" text-anchor="middle" font-size="10" fill="#22303C">기타 2%</text><text x="20" y="100" font-size="11" font-weight="700" fill="#1F8A4C">α = 0.5</text><rect x="20" y="106" width="72" height="14" fill="#1F8A4C" opacity="0.5212237407500107"/><text x="56" y="117" text-anchor="middle" font-size="10" fill="#22303C">en 27%</text><rect x="100" y="106" width="72" height="14" fill="#1F8A4C" opacity="0.43964123942161226"/><text x="136" y="117" text-anchor="middle" font-size="10" fill="#22303C">zh 19%</text><rect x="180" y="106" width="72" height="14" fill="#1F8A4C" opacity="0.3900593374694492"/><text x="216" y="117" text-anchor="middle" font-size="10" fill="#22303C">es 14%</text><rect x="260" y="106" width="72" height="14" fill="#1F8A4C" opacity="0.36435797017080784"/><text x="296" y="117" text-anchor="middle" font-size="10" fill="#22303C">fr 11%</text><rect x="340" y="106" width="72" height="14" fill="#1F8A4C" opacity="0.3404079135833369"/><text x="376" y="117" text-anchor="middle" font-size="10" fill="#22303C">de 9%</text><rect x="420" y="106" width="72" height="14" fill="#1F8A4C" opacity="0.33086329619050714"/><text x="456" y="117" text-anchor="middle" font-size="10" fill="#22303C">ja 8%</text><rect x="500" y="106" width="72" height="14" fill="#1F8A4C" opacity="0.31392804876770486"/><text x="536" y="117" text-anchor="middle" font-size="10" fill="#22303C">ko 6%</text><rect x="580" y="106" width="72" height="14" fill="#1F8A4C" opacity="0.2995184536465713"/><text x="616" y="117" text-anchor="middle" font-size="10" fill="#22303C">기타 5%</text><text x="20" y="172" font-size="11" font-weight="700" fill="#3D4A8C">α = 0.3 (저자원 상향)</text><rect x="20" y="178" width="72" height="14" fill="#3D4A8C" opacity="0.45589873052967617"/><text x="56" y="189" text-anchor="middle" font-size="10" fill="#22303C">en 21%</text><rect x="100" y="178" width="72" height="14" fill="#3D4A8C" opacity="0.4161180097046699"/><text x="136" y="189" text-anchor="middle" font-size="10" fill="#22303C">zh 17%</text><rect x="180" y="178" width="72" height="14" fill="#3D4A8C" opacity="0.38849825088379747"/><text x="216" y="189" text-anchor="middle" font-size="10" fill="#22303C">es 14%</text><rect x="260" y="178" width="72" height="14" fill="#3D4A8C" opacity="0.3726356990358952"/><text x="296" y="189" text-anchor="middle" font-size="10" fill="#22303C">fr 12%</text><rect x="340" y="178" width="72" height="14" fill="#3D4A8C" opacity="0.3565076778824231"/><text x="376" y="189" text-anchor="middle" font-size="10" fill="#22303C">de 11%</text><rect x="420" y="178" width="72" height="14" fill="#3D4A8C" opacity="0.34961114042072794"/><text x="456" y="189" text-anchor="middle" font-size="10" fill="#22303C">ja 10%</text><rect x="500" y="178" width="72" height="14" fill="#3D4A8C" opacity="0.3365111165903362"/><text x="536" y="189" text-anchor="middle" font-size="10" fill="#22303C">ko 9%</text><rect x="580" y="178" width="72" height="14" fill="#3D4A8C" opacity="0.32421937495247394"/><text x="616" y="189" text-anchor="middle" font-size="10" fill="#22303C">기타 7%</text>
<text x="340" y="222" text-anchor="middle" font-size="10.5" fill="#5E6B78">α&lt;1 이면 꼬리 언어 몫이 커지고, 고자원 언어 성능과 절충이 생긴다</text>
</svg>
<figcaption>온도 기반 언어 샘플링 p^α. 원본 분포(α=1)는 영어에 몰리고 한국어 같은 꼬리는 작다. α 를 1보다 작게 하면 비율의 차이가 줄어 저자원 언어가 더 자주 뽑힌다. 이것이 다국어 사전학습의 표준 대응이지만, 고자원 언어에 쓰이던 용량을 나눠 주는 것이므로 그쪽 성능과 절충이 생긴다. 표현 불균형은 샘플링만으로 사라지지 않고, 어휘 확장 후 대상 언어로 계속 사전학습하는 경로가 한국어에서 특히 유효하다.</figcaption>
</figure>



## 2. 토큰 효율이라는 숨은 세금

앞서 본 대로 바이트 BPE 에서 비라틴 문자는 문자당 2~4 바이트를 쓴다. 결과적으로 같은 내용의 한국어 텍스트가 영어보다 **2~3배 많은 토큰**을 소비한다.

이것이 미치는 영향은 넓다.

- **유효 문맥 길이 감소**: 같은 8K 창에 훨씬 적은 내용이 들어간다
- **API 비용 증가**: 토큰 과금이므로 직접적이다
- **지연시간 증가**: 생성 토큰 수가 많다
- **학습 효율 저하**: 같은 계산으로 학습되는 실질 내용이 적다

**모델을 고를 때 자기 언어의 토큰 효율을 직접 측정**하는 것이 실무 점검 항목이 되어야 한다. 같은 문서를 여러 토크나이저에 넣어 토큰 수를 비교하는 것만으로 충분하다. 한국어 특화 어휘를 추가한 모델(어휘 확장 후 계속 사전학습)이 실질적 이점을 갖는 이유다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="36" font-size="11.5" font-weight="700" fill="#22303C">영어</text><text x="80" y="36" font-size="11" fill="#22303C">"The temperature in Seoul hit 28 C today."</text>
<rect x="20" y="46" width="320" height="14" fill="#3D4A8C" opacity="0.75"/><text x="348" y="58" font-size="10.5" fill="#3D4A8C">문자 40</text>
<rect x="20" y="64" width="320" height="14" fill="#D6455D" opacity="0.75"/><text x="348" y="76" font-size="10.5" fill="#D6455D">UTF-8 40바이트 · 문자당 1.0</text><text x="20" y="106" font-size="11.5" font-weight="700" fill="#22303C">한국어</text><text x="80" y="106" font-size="11" fill="#22303C">"오늘 서울의 기온이 28도에 이르렀다."</text>
<rect x="20" y="116" width="168" height="14" fill="#3D4A8C" opacity="0.75"/><text x="196" y="128" font-size="10.5" fill="#3D4A8C">문자 21</text>
<rect x="20" y="134" width="392" height="14" fill="#D6455D" opacity="0.75"/><text x="420" y="146" font-size="10.5" fill="#D6455D">UTF-8 49바이트 · 문자당 2.3</text>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#D6455D">바이트 BPE 는 이 바이트에서 시작한다 → 한국어가 같은 내용에 토큰을 2~3배 씀</text>
<text x="340" y="204" text-anchor="middle" font-size="10.5" fill="#22303C">유효 문맥 감소 · API 비용 · 지연시간 · 학습 효율 — 모델을 고를 때 자기 언어로 토큰 수를 재라</text>
</svg>
<figcaption>토큰 효율이라는 숨은 세금. 같은 뜻의 문장에서 영어는 문자당 약 1바이트, 한글은 3바이트다. 바이트 BPE 는 이 바이트 열에서 병합을 시작하므로, 말뭉치 비중이 작은 비라틴 언어는 병합이 덜 되어 같은 내용에 토큰을 더 쓴다. 8K 창에 들어가는 내용이 줄고, API 과금과 생성 지연이 늘며, 같은 계산으로 학습되는 실질 내용도 적다. 후보 모델에 같은 문서를 넣어 토큰 수를 비교하는 것이 실무 점검이다.</figcaption>
</figure>



## 3. 한국어의 언어적 특성

**교착어**: 어간에 조사·어미가 연속 결합해 표면형이 폭발한다.

- "가다" → 가고, 가서, 가니까, 갔었겠더라고요…
- 단어 단위 처리는 희소성 때문에 비현실적
- 형태소 분석(Mecab, Kiwi, Khaiii)이 전통적 전처리였으나, 분석 오류가 하류로 전파되고 신조어·구어체에 취약하다

**어순의 상대적 자유**: SOV 기본이지만 어순 변동이 허용된다. 격조사가 문법 관계를 표시하므로 어순 의존이 낮다. 위치 기반 편향이 영어보다 약하게 작동한다.

**주어 생략**: 문맥에서 복원 가능한 성분이 자주 생략된다. 참조 해소와 문장 단위 처리가 어려워지며, 번역에서 영어의 필수 주어를 복원해야 하는 문제가 생긴다.

**높임법**: 청자·주체·객체에 따른 체계적 어미 변화. 번역·생성에서 일관성 유지가 필요하고, 무엇이 적절한지가 맥락 의존적이다.

**띄어쓰기 변동**: 규범과 실사용이 다르고 오류가 흔하다. 띄어쓰기에 민감한 처리는 취약해진다.

**한자어·외래어 혼용**: 동일 개념의 여러 표기(컴퓨터/컴퓨타, 심근경색/심장마비)가 어휘 불일치를 키운다 — 검색에서 특히 문제가 된다.

## 4. 실무 함의

- **검색**: 형태소 분석 기반 색인이 BM25 성능을 크게 좌우한다. 조사가 붙은 채로 색인하면 매칭이 실패한다. 한국어 형태소 분석기를 쓰는 색인 + 밀집 검색의 하이브리드가 표준적 답이다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">조사는 개체가 아니다 — "서울에서"의 스팬은 "서울"</text>
<rect x="20" y="44" width="100" height="36" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="70" y="67" text-anchor="middle" font-size="13" fill="#166B3A">서울</text><rect x="130" y="44" width="100" height="36" rx="6" fill="#F4F7F9" stroke="#C9D3DD"/><text x="180" y="67" text-anchor="middle" font-size="13" fill="#5E6B78">에서</text><rect x="240" y="44" width="100" height="36" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="290" y="67" text-anchor="middle" font-size="13" fill="#166B3A">삼성전자</text><rect x="350" y="44" width="100" height="36" rx="6" fill="#F4F7F9" stroke="#C9D3DD"/><text x="400" y="67" text-anchor="middle" font-size="13" fill="#5E6B78">가</text><rect x="460" y="44" width="100" height="36" rx="6" fill="#F4F7F9" stroke="#C9D3DD"/><text x="510" y="67" text-anchor="middle" font-size="13" fill="#5E6B78">열렸다</text>
<text x="70" y="100" text-anchor="middle" font-size="10.5" fill="#166B3A">LOC</text>
<text x="290" y="100" text-anchor="middle" font-size="10.5" fill="#166B3A">ORG</text>
<g font-size="10.5" fill="#22303C"><text x="20" y="130">검색: 조사가 붙은 채로 색인하면 BM25 매칭이 실패한다</text>
<text x="20" y="148">→ 형태소 분석 색인 + 밀집 검색 하이브리드가 한국어 표준</text>
<text x="20" y="174">교착으로 표면형이 폭발하고, 주어 생략·높임법·띄어쓰기 변동이 겹친다</text>
<text x="20" y="192">한자어/외래어 표기 변이(심근경색/심장마비)는 검색 어휘 불일치를 키운다</text></g>
</svg>
<figcaption>한국어 NER 과 검색의 조사 경계. "서울에서"를 통째로 개체로 잡으면 하류 연결·검색이 깨진다. 형태소 경계와 스팬 경계를 맞추는 것이 관건이다. 검색에서는 조사가 붙은 토큰을 그대로 색인하면 정확 용어 매칭이 실패하므로, 형태소 분석 기반 색인에 밀집 검색을 섞는 하이브리드가 표준적 답이다. 교착·주어 생략·높임법·띄어쓰기 변동·표기 변이가 영어 중심 파이프라인을 어긋나게 만드는 지점들이 한곳에 모인다.</figcaption>
</figure>


- **개체명 인식**: 조사 경계 처리가 관건이다. "서울에서"의 개체는 "서울"이며 조사를 포함하면 안 된다. 형태소 경계와 스팬 경계를 정렬해야 한다.
- **평가셋**: 영어 벤치마크의 번역본은 번역투와 문화적 부적합이 섞인다. KLUE, KMMLU 처럼 **한국어로 직접 구축된** 벤치마크가 신뢰할 만하다.
- **분류·감성**: 이중부정, 반어, 완곡 표현이 많아 표층 신호가 약하다.
- **문화·법제 지식**: 한국 법령·행정·의료 체계에 대한 지식은 영어 중심 사전학습에서 거의 학습되지 않는다. 도메인 데이터 없이는 어렵다.

## 5. 저자원 언어의 일반 전략

한국어는 저자원이 아니지만, 특정 도메인에서는 저자원 상황이 된다. 일반 전략은 동일하다.

1. **어휘 확장 + 계속 사전학습**: 다국어 모델에 대상 언어 토큰을 추가하고 도메인 코퍼스로 이어 학습
2. **교차언어 전이**: 고자원 언어 라벨로 학습 후 전이, 필요하면 소량 대상 언어 데이터로 보정
3. **번역 기반**: 학습 데이터를 번역하거나(translate-train), 입력을 번역해 영어 모델을 쓰기(translate-test). 번역 품질과 문화적 간극이 상한을 만든다.
4. **합성 데이터**: 강한 다국어 모델로 데이터 생성 후 검수
5. **어댑터**: 언어별 어댑터를 붙여 간섭을 줄이면서 공유 이점을 유지

## 6. 평가의 함정

- **번역된 벤치마크**는 원어 난이도와 다르고, 번역투 때문에 실제 사용 상황과 괴리가 있다.
- **오염**: 널리 알려진 한국어 벤치마크가 학습 데이터에 포함되었을 가능성이 크다.
- **토큰 효율을 무시한 비교**: 문맥 길이가 같아도 담기는 내용이 다르므로 공정한 비교가 아니다.
- **문화적 정답의 존재**: 존댓말 사용, 완곡 표현의 적절성 등은 정답이 하나가 아니며 평가자 간 불일치가 크다.

가장 신뢰할 만한 것은 **자기 서비스의 실제 질의로 만든 평가셋**이다. 공개 벤치마크는 후보 선별용으로만 쓰는 편이 안전하다.

## 정리

- 다국어 모델의 교차언어 전이는 **파라미터 공유와 구조적 유사성**에서 오며, 대가는 **다국어의 저주**다.
- 비라틴 언어의 **토큰 효율 저하**는 문맥·비용·지연시간·학습 효율에 모두 영향을 주는 숨은 세금이다.
- 한국어는 **교착어·어순 자유·주어 생략·높임법·표기 변동**이 겹쳐 영어 중심 방법론이 어긋난다.
- 검색은 **형태소 기반 색인 + 밀집 하이브리드**, NER 은 **조사 경계 처리**가 관건이다.
- 저자원 전략은 어휘 확장 + 계속 사전학습, 교차언어 전이, 번역 기반, 어댑터로 정리된다.
- **번역된 벤치마크와 오염**을 경계하고, 최종 판단은 자기 서비스 질의 기반 평가셋으로 하라.
- 같은 뜻의 문장에서 영어는 문자당 1바이트, 한글은 약 2.3바이트 — 바이트 BPE 의 토큰 세금이 여기서 시작된다.
- $p^\alpha$ 샘플링은 저자원 언어 몫을 키우지만 고자원 언어 성능과 절충이 생긴다. "서울에서"의 개체는 "서울"이다.
