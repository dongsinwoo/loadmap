---
id: nlp-tokenization
title: "토크나이제이션 — 이산 기호를 어디서 자를 것인가"
level: core
minutes: 34
tags: ["BPE", "WordPiece", "유니그램", "어휘", "OOV"]
prereq: []
summary: "모델이 세상을 보는 최소 단위를 정하는 결정이며, 되돌릴 수 없는 정보 손실이 여기서 발생한다"
---

## 1. 왜 어려운 결정인가

이미지는 픽셀이라는 자연스러운 원자를 갖지만 언어에는 그런 것이 없다. 문자, 형태소, 단어, 구 — 어느 층위도 특권적이지 않다. 그런데 토크나이저는 학습 전에 고정되고, **모델은 토크나이저가 만든 단위 아래를 볼 수 없다.**

| 단위 | 어휘 크기 | 시퀀스 길이 | 문제 |
|---|---|---|---|
| 문자 | 수백 | 매우 김 | 계산 비용, 장거리 의존 |
| 단어 | 수십만~ | 짧음 | **OOV**, 희소성, 형태 변화 폭발 |
| **서브워드** | 3만~25만 | 중간 | 절충안, 현재 표준 |
| 바이트 | 256 | 가장 김 | 어떤 문자열도 표현 가능 |

**OOV(out-of-vocabulary)** 란 어휘에 없는 단어다. 단어 단위 모델은 이를 `<unk>` 로 뭉뚱그려야 했고, 신조어·고유명사·오타가 모두 같은 토큰이 되었다. 서브워드는 어떤 단어든 조각으로 분해해 이 문제를 원리적으로 없앤다.

## 2. BPE

**BPE(byte pair encoding)** 는 원래 압축 알고리즘이다. 절차는 단순하다.

1. 모든 문자(또는 바이트)를 초기 어휘로 둔다
2. 코퍼스에서 **가장 빈번한 인접 쌍**을 찾아 하나로 병합하고 어휘에 추가
3. 목표 어휘 크기까지 반복

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="20" font-size="11.5" font-weight="700" fill="#22303C">말뭉치: low ×5, lower ×2, newest ×6, widest ×3  (_ = 단어 끝)</text>
<text x="30" y="46" font-size="10.5" font-weight="700" fill="#5E6B78">단계</text><text x="80" y="46" font-size="10.5" font-weight="700" fill="#5E6B78">가장 빈번한 쌍</text><text x="220" y="46" font-size="10.5" font-weight="700" fill="#5E6B78">빈도</text><text x="270" y="46" font-size="10.5" font-weight="700" fill="#5E6B78">새 토큰</text>
<text x="40" y="70" font-size="11" fill="#22303C">1</text><text x="80" y="70" font-size="11.5" font-family="monospace" fill="#3D4A8C">e + s</text><text x="220" y="70" font-size="11" fill="#22303C">9</text><text x="270" y="70" font-size="11.5" font-weight="700" font-family="monospace" fill="#166B3A">es</text><text x="40" y="94" font-size="11" fill="#22303C">2</text><text x="80" y="94" font-size="11.5" font-family="monospace" fill="#3D4A8C">es + t</text><text x="220" y="94" font-size="11" fill="#22303C">9</text><text x="270" y="94" font-size="11.5" font-weight="700" font-family="monospace" fill="#166B3A">est</text><text x="40" y="118" font-size="11" fill="#22303C">3</text><text x="80" y="118" font-size="11.5" font-family="monospace" fill="#3D4A8C">est + _</text><text x="220" y="118" font-size="11" fill="#22303C">9</text><text x="270" y="118" font-size="11.5" font-weight="700" font-family="monospace" fill="#166B3A">est_</text><text x="40" y="142" font-size="11" fill="#22303C">4</text><text x="80" y="142" font-size="11.5" font-family="monospace" fill="#3D4A8C">l + o</text><text x="220" y="142" font-size="11" fill="#22303C">7</text><text x="270" y="142" font-size="11.5" font-weight="700" font-family="monospace" fill="#166B3A">lo</text><text x="40" y="166" font-size="11" fill="#22303C">5</text><text x="80" y="166" font-size="11.5" font-family="monospace" fill="#3D4A8C">lo + w</text><text x="220" y="166" font-size="11" fill="#22303C">7</text><text x="270" y="166" font-size="11.5" font-weight="700" font-family="monospace" fill="#166B3A">low</text><text x="40" y="190" font-size="11" fill="#22303C">6</text><text x="80" y="190" font-size="11.5" font-family="monospace" fill="#3D4A8C">n + e</text><text x="220" y="190" font-size="11" fill="#22303C">6</text><text x="270" y="190" font-size="11.5" font-weight="700" font-family="monospace" fill="#166B3A">ne</text>
<rect x="380" y="40" width="290" height="160" rx="8" fill="#F4F7F9" stroke="#9AAAB8"/><text x="525" y="62" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">6 번 병합 후 분절</text>
<text x="395" y="90" font-size="11.5" font-family="monospace" fill="#22303C">low · _</text><text x="660" y="90" text-anchor="end" font-size="10" fill="#5E6B78">×5</text><text x="395" y="116" font-size="11.5" font-family="monospace" fill="#22303C">low · e · r · _</text><text x="660" y="116" text-anchor="end" font-size="10" fill="#5E6B78">×2</text><text x="395" y="142" font-size="11.5" font-family="monospace" fill="#22303C">ne · w · est_</text><text x="660" y="142" text-anchor="end" font-size="10" fill="#5E6B78">×6</text><text x="395" y="168" font-size="11.5" font-family="monospace" fill="#22303C">w · i · d · est_</text><text x="660" y="168" text-anchor="end" font-size="10" fill="#5E6B78">×3</text>
<text x="340" y="236" text-anchor="middle" font-size="10.5" fill="#5E6B78">빈번한 "est_" 는 한 토큰이 되고, 두 번만 나온 lower 의 "er" 은 아직 쪼개져 있다</text>
</svg>
<figcaption>BPE 를 손으로 돌린 결과(실제 계산). 매 단계 말뭉치 전체에서 가장 자주 붙어 나오는 쌍을 하나의 새 토큰으로 합친다. 빈도가 높은 newest·widest 의 공통 꼬리 "est_" 가 먼저 하나의 단위가 되고, 자주 나온 low 는 통째로 토큰이 된다. 반면 드문 형태는 조각으로 남는다 — 어떤 단위가 생길지는 의미가 아니라 빈도가 정한다.</figcaption>
</figure>

결과적으로 빈번한 단어는 통째로 하나의 토큰이 되고 드문 단어는 조각으로 남는다. **빈도가 곧 단위를 정한다**는 것이 핵심 성질이며, 이는 장단점이 모두 여기서 나온다는 뜻이기도 하다.

**바이트 수준 BPE**(GPT-2 이후)는 유니코드 문자가 아니라 바이트에서 시작한다. 어떤 입력도 `<unk>` 없이 인코딩할 수 있다는 보장이 생기지만, 비라틴 문자는 UTF-8 에서 문자당 2~4 바이트라 **토큰 효율이 나빠진다**. 같은 의미의 한국어 문장이 영어보다 2~3배 많은 토큰을 쓰는 현상의 직접적 원인이며, 문맥 길이와 API 비용에 그대로 반영된다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="46" font-size="11.5" font-weight="700" fill="#22303C">English</text><text x="100" y="46" font-size="11" fill="#22303C">"I ate rice this morning"</text><rect x="340" y="32" width="92" height="14" fill="#3D4A8C" opacity="0.75"/><text x="438" y="44" font-size="10" fill="#3D4A8C">문자 23</text><rect x="340" y="50" width="92" height="14" fill="#D6455D" opacity="0.75"/><text x="438" y="62" font-size="10" fill="#D6455D">UTF-8 바이트 23</text><text x="20" y="96" font-size="11.5" font-weight="700" fill="#22303C">한국어</text><text x="100" y="96" font-size="11" fill="#22303C">"오늘 아침에 밥을 먹었다"</text><rect x="340" y="82" width="52" height="14" fill="#3D4A8C" opacity="0.75"/><text x="398" y="94" font-size="10" fill="#3D4A8C">문자 13</text><rect x="340" y="100" width="132" height="14" fill="#D6455D" opacity="0.75"/><text x="478" y="112" font-size="10" fill="#D6455D">UTF-8 바이트 33</text><text x="20" y="146" font-size="11.5" font-weight="700" fill="#22303C">日本語</text><text x="100" y="146" font-size="11" fill="#22303C">"今朝ご飯を食べた"</text><rect x="340" y="132" width="32" height="14" fill="#3D4A8C" opacity="0.75"/><text x="378" y="144" font-size="10" fill="#3D4A8C">문자 8</text><rect x="340" y="150" width="96" height="14" fill="#D6455D" opacity="0.75"/><text x="442" y="162" font-size="10" fill="#D6455D">UTF-8 바이트 24</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">한글·한자는 문자당 3바이트 — 바이트 BPE 는 이 바이트에서 병합을 시작한다</text>
</svg>
<figcaption>바이트 수준 BPE 의 출발점. 같은 뜻의 문장이라도 영어는 문자 하나가 1바이트지만 한글과 한자는 3바이트다. 병합 규칙은 학습 말뭉치에 흔한 바이트 조합부터 만들어지므로, 말뭉치에서 비중이 작은 언어일수록 병합이 덜 진행되어 같은 내용에 토큰을 더 많이 쓴다. 이것이 문맥 길이와 API 비용의 언어 간 격차로 이어진다.</figcaption>
</figure>

## 3. WordPiece 와 유니그램

**WordPiece**(BERT)는 빈도 대신 **가능도 증가량**이 최대인 쌍을 병합한다.

$$\text{score}(a,b)=\frac{P(ab)}{P(a)P(b)}$$

단순 빈도보다 "함께 나타나는 것이 우연이 아닌" 쌍을 선호한다. 점별 상호정보량과 같은 형태다.

**유니그램 LM**(SentencePiece)은 방향이 반대다. 큰 후보 어휘에서 시작해 각 토큰을 제거했을 때의 손실 증가를 계산하고 기여가 적은 것을 **쳐낸다**. 확률 모델을 명시적으로 두므로 얻는 것이 있다.

- 한 문자열에 대해 **여러 분절 후보와 그 확률**을 준다
- **서브워드 정규화**: 학습 중 확률적으로 다른 분절을 샘플링해 증강 효과를 얻는다. 강건성이 개선된다.

**SentencePiece** 는 공백을 특수문자(▁)로 취급해 텍스트를 원시 문자열 그대로 다룬다. 사전 토크나이제이션(공백 분리)이 필요 없으므로 공백이 단어 경계가 아닌 언어(중국어, 일본어)와 한국어 처리에 자연스럽다.

## 4. 토크나이제이션이 남기는 흔적

토크나이저의 선택은 모델 능력에 지속적으로 영향을 준다.

- **산술**: 숫자가 일관되지 않게 쪼개지면("1234" → "123"+"4" vs "12"+"34") 자릿수 정렬이 어려워진다. 최근 모델들이 숫자를 한 자리씩 강제 분할하는 이유다.
- **철자 과제**: "strawberry 의 r 개수"를 세지 못하는 현상은 추론 능력이 아니라 **토큰 안쪽이 보이지 않는 것**이 주원인이다.
- **어휘 편향**: 학습 코퍼스에 흔한 언어일수록 토큰 효율이 좋다. 저자원 언어 사용자는 같은 내용에 더 많은 토큰(=비용, 문맥)을 쓴다.
- **글리치 토큰**: 학습 코퍼스에서 거의 등장하지 않은 채 어휘에만 남은 토큰은 임베딩이 사실상 학습되지 않아 이상 동작을 유발한다.
- **프롬프트 미세 차이**: 끝의 공백 하나가 토큰 경계를 바꿔 출력이 달라질 수 있다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="24" font-size="11.5" font-weight="700" fill="#D6455D">빈도 기반 분절 (예)</text>
<rect x="30" y="36" width="42" height="24" rx="4" fill="#D6455D" opacity="0.2" stroke="#D6455D"/><text x="51" y="52" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">123</text><rect x="76" y="36" width="22" height="24" rx="4" fill="#D6455D" opacity="0.2" stroke="#D6455D"/><text x="87" y="52" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">4</text><text x="120" y="54" font-size="12" fill="#22303C">+</text><rect x="140" y="36" width="32" height="24" rx="4" fill="#D6455D" opacity="0.2" stroke="#D6455D"/><text x="156" y="52" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">56</text><rect x="176" y="36" width="32" height="24" rx="4" fill="#D6455D" opacity="0.2" stroke="#D6455D"/><text x="192" y="52" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">78</text><text x="230" y="54" font-size="12" fill="#22303C">=</text><rect x="250" y="36" width="32" height="24" rx="4" fill="#D6455D" opacity="0.2" stroke="#D6455D"/><text x="266" y="52" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">69</text><rect x="286" y="36" width="32" height="24" rx="4" fill="#D6455D" opacity="0.2" stroke="#D6455D"/><text x="302" y="52" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">12</text>
<text x="360" y="54" font-size="10.5" fill="#22303C">자릿수가 토큰마다 달라 "일의 자리끼리" 정렬이 안 된다</text>
<text x="20" y="104" font-size="11.5" font-weight="700" fill="#166B3A">숫자를 한 자리씩 강제 분할</text>
<rect x="30" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="41" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">1</text><rect x="56" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="67" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">2</text><rect x="82" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="93" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">3</text><rect x="108" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="119" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">4</text><text x="136" y="134" font-size="12" fill="#22303C">+</text><rect x="150" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="161" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">5</text><rect x="176" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="187" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">6</text><rect x="202" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="213" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">7</text><rect x="228" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="239" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">8</text><text x="256" y="134" font-size="12" fill="#22303C">=</text><rect x="270" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="281" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">6</text><rect x="296" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="307" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">9</text><rect x="322" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="333" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">1</text><rect x="348" y="116" width="22" height="24" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="359" y="132" text-anchor="middle" font-size="12" font-family="monospace" fill="#22303C">2</text>
<text x="384" y="128" font-size="10.5" fill="#22303C">같은 위치 = 같은 자릿수</text><text x="384" y="144" font-size="10.5" fill="#22303C">→ 받아올림 규칙을 배우기 쉬움</text>
<text x="340" y="182" text-anchor="middle" font-size="10.5" fill="#5E6B78">대가: 숫자가 많은 텍스트의 토큰 수 증가 (LLaMA·Gemini 계열 등이 자리 분할 채택)</text>
</svg>
<figcaption>토크나이저가 산술을 어렵게 만드는 방식. 빈도 기반 분절에서는 "1234"가 "123"+"4"로, "5678"이 "56"+"78"로 잘려, 같은 자릿수끼리 같은 위치에 오지 않는다. 덧셈의 받아올림 같은 단순 규칙도 토큰 경계마다 다르게 배워야 한다. 숫자를 한 자리씩 쪼개면 토큰은 늘지만 자릿수 구조가 그대로 드러난다.</figcaption>
</figure>

## 5. 한국어의 특수성

교착어인 한국어는 어간에 조사·어미가 연속으로 붙어 표면형이 폭발한다("먹다 → 먹었겠더라고요"). 결과적으로:

- 공백 분리 단어 단위는 어휘 폭발과 심한 희소성을 낳는다
- 형태소 분석기(Mecab, Khaiii) 기반 전처리는 문법적으로 깔끔하지만 분석 오류가 하류로 전파되고, 신조어·구어체에서 취약하다
- 실용적 표준은 **형태소 분석 후 BPE** 또는 **문자/바이트 기반 서브워드**다

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="90" width="70" height="36" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="55" y="113" text-anchor="middle" font-size="13" font-weight="700" fill="#3D4A8C">먹-</text>
<path d="M90,108 L200,26" stroke="#C9D3DD" fill="none"/><text x="206" y="30" font-size="11.5" fill="#22303C">먹다</text><path d="M90,108 L200,48" stroke="#C9D3DD" fill="none"/><text x="206" y="52" font-size="11.5" fill="#22303C">먹고</text><path d="M90,108 L200,70" stroke="#C9D3DD" fill="none"/><text x="206" y="74" font-size="11.5" fill="#22303C">먹어서</text><path d="M90,108 L200,92" stroke="#C9D3DD" fill="none"/><text x="206" y="96" font-size="11.5" fill="#22303C">먹었다</text><path d="M90,108 L200,114" stroke="#C9D3DD" fill="none"/><text x="206" y="118" font-size="11.5" fill="#22303C">먹었겠다</text><path d="M90,108 L200,136" stroke="#C9D3DD" fill="none"/><text x="206" y="140" font-size="11.5" fill="#22303C">먹었겠더라고요</text><path d="M90,108 L200,158" stroke="#C9D3DD" fill="none"/><text x="206" y="162" font-size="11.5" fill="#22303C">먹히다</text><path d="M90,108 L200,180" stroke="#C9D3DD" fill="none"/><text x="206" y="184" font-size="11.5" fill="#22303C">먹이다</text><path d="M90,108 L200,202" stroke="#C9D3DD" fill="none"/><text x="206" y="206" font-size="11.5" fill="#22303C">먹으시었다</text>
<g font-size="10.5" fill="#22303C"><text x="360" y="40" font-weight="700">공백 단위 "단어"로 보면</text><text x="360" y="58">어간 하나에서 수백 가지 표면형 → 각각 희소</text>
<text x="360" y="92" font-weight="700" fill="#166B3A">형태소 분석 후 서브워드</text><text x="360" y="110" font-family="monospace" fill="#166B3A">먹 + 었 + 겠 + 더라 + 고요</text><text x="360" y="128" fill="#5E6B78">어간·어미가 재사용되어 통계를 공유</text>
<text x="360" y="162" font-weight="700" fill="#8A4B12">대가</text><text x="360" y="180" fill="#5E6B78">분석기 오류가 하류로 전파,</text><text x="360" y="196" fill="#5E6B78">신조어·구어체("먹었쪄")에 취약</text></g>
</svg>
<figcaption>교착어의 표면형 폭발. 한국어는 어간 하나에 시제·추측·회상·높임 어미가 겹겹이 붙어 공백으로 구분한 "단어"의 종류가 끝없이 늘어나고, 대부분이 말뭉치에 몇 번 나오지 않는다. 형태소 단위로 먼저 나누면 "먹-"과 "-었-"이 수많은 형태에서 공유되어 희소성이 크게 줄지만, 분석기가 틀리면 그 오류가 모델 입력에 고정된다.</figcaption>
</figure>

한글은 유니코드에서 완성형 음절(가~힣)로 표현되므로 자모 분해가 자동으로 되지 않는다. 자모 단위 모델링은 오타·음운 변화에 강하지만 시퀀스가 3배 길어진다. **다국어 모델의 한국어 토큰 효율**을 확인하는 것은 실무에서 반드시 해야 할 점검이다 — 같은 모델도 토크나이저에 따라 유효 문맥 길이가 몇 배 차이 난다.

## 6. 토크나이저 없는 방향

**바이트 수준 모델**(ByT5, MegaByte, 최근의 동적 청킹 접근)은 토크나이저를 없애려 한다. 장점은 명확하다: 언어 간 공정성, 오타 강건성, 어휘 관리 불필요. 단점도 명확하다: 시퀀스가 몇 배 길어져 어텐션 비용이 제곱으로 늘고, 같은 문맥 창에 훨씬 적은 내용이 들어간다.

계층적 구조(바이트를 로컬 모델이 묶고 상위 모델이 처리)로 이 비용을 상쇄하려는 시도가 이어지고 있으나, 2020년대 중반 현재 서브워드가 여전히 실용적 표준이다.

## 정리

- 토크나이저는 학습 전 고정되며, 모델은 **토큰 아래를 보지 못한다**.
- **BPE** 는 빈도로 병합, **WordPiece** 는 가능도 증가로 병합, **유니그램**은 큰 어휘에서 쳐내며 확률 모델을 남긴다.
- 유니그램의 확률 모델은 **서브워드 정규화**(분절 샘플링 증강)를 가능하게 한다.
- 바이트 BPE 는 OOV 를 없애지만 비라틴 언어의 **토큰 효율**을 희생한다.
- 산술·철자 실패, 글리치 토큰, 프롬프트 민감성의 상당 부분이 토크나이제이션에서 기인한다.
- 한국어는 교착어 + 완성형 음절 특성 때문에 **형태소 분석 + 서브워드** 조합이 실용적이며, 토큰 효율 점검이 필수다.
- 손으로 돌린 BPE: 6번의 병합 중 처음 3번이 "est_" 를 만든다 — **빈도가 단위를 정한다**.
- UTF-8 에서 한글·한자는 문자당 3바이트 — 바이트 BPE 의 언어 간 토큰 효율 격차의 출발점.
