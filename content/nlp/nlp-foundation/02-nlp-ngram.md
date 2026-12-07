---
id: nlp-ngram
title: "언어의 통계와 n-그램 — 평활화가 알려 준 것"
level: core
minutes: 32
tags: ["Zipf", "n-그램", "평활화", "퍼플렉서티", "엔트로피"]
prereq: [nlp-tokenization]
summary: "본 적 없는 사건에 확률을 어떻게 배분할 것인가 — 일반화 문제의 가장 오래된 형태"
---

## 1. Zipf 법칙과 희소성

단어 빈도를 순위로 정렬하면

$$f(r) \propto \frac{1}{r^{s}},\qquad s\approx1$$

상위 소수 단어가 토큰의 대부분을 차지하고, 대다수 단어는 극히 드물다. 실무적 귀결이 크다.

- 코퍼스를 아무리 키워도 **새로운 단어는 계속 나온다**(Heaps 법칙: 어휘 크기 $\propto N^\beta$, $\beta\approx0.5$)
- 대부분의 단어에 대한 통계는 언제나 부족하다
- **꼬리가 두꺼운 분포**이므로 평균 기반 직관이 잘 통하지 않는다

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="190" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">Zipf: 빈도 ∝ 1/순위 (로그-로그)</text>
<line x1="70" y1="180" x2="310" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<polyline points="70,30 94,45 108,54 118,60 126,65 132,69 138,72 142,75 146,78 150,80 153,82 156,84 159,86 162,87 164,89 166,90 168,92 170,93 172,94 176,96 183,101 189,105 195,108 199,111 203,113 207,115 210,117 213,119 216,121 218,123 220,124 223,125 225,127 227,128 229,129 230,130 232,131 234,132 235,133 237,134 238,135 239,136 241,137 242,137 243,138 244,139 245,140 247,140 248,141 249,142 250,142 251,143 252,143 252,144 253,145 254,145 255,146 256,146 257,147 258,147 258,148 259,148 260,149 261,149 261,150 262,150 263,150 263,151 264,151 265,152 265,152 266,152 267,153 267,153 268,154 268,154 269,154 269,155 270,155 271,155 271,156 272,156 272,156 273,157 273,157 274,157 274,158 275,158 275,158 276,158 276,159 276,159 277,159 277,160 278,160 278,160 279,160 279,161 280,161 280,161 280,161 281,162 281,162 282,162 282,162 282,163 283,163 283,163 283,163 284,164 284,164 285,164 285,164 285,165 286,165 286,165 286,165 287,165 287,166 287,166 288,166 288,166 288,166 289,167 289,167 289,167 290,167 290,167 290,168 291,168 291,168 291,168 291,168 292,169 292,169 292,169 293,169 293,169 293,169 293,170 294,170 294,170 294,170 295,170 295,171 295,171 295,171 296,171 296,171 296,171 296,171 297,172 297,172 297,172 297,172 298,172 298,172 298,173 298,173 299,173 299,173 299,173 299,173 300,173 300,174 300,174 300,174 301,174 301,174 301,174 301,174 301,175 302,175 302,175 302,175 302,175 303,175 303,175 303,176 303,176 303,176 304,176 304,176 304,176 304,176 304,176 305,177 305,177 305,177 305,177 305,177 306,177 306,177 306,177 306,178 306,178 307,178 307,178 307,178 307,178 307,178 308,178 308,179 308,179 308,179 308,179 308,179 309,179 309,179 309,179 309,179 309,180 310,180 310,180 310,180" fill="none" stroke="#3D4A8C" stroke-width="2.4"/>
<text x="70" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">1</text><text x="150" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="230" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">100</text><text x="310" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">1000</text><text x="190" y="212" text-anchor="middle" font-size="10" fill="#5E6B78">순위</text>
<text x="94" y="39" font-size="10.5" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">상위 몇 개가 큰 몫</text><text x="188" y="154" font-size="10.5" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">긴 꼬리: 대부분 단어는 드묾</text>
<text x="510" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">Heaps: 어휘 크기 ∝ N^0.5</text>
<line x1="390" y1="180" x2="630" y2="180" stroke="#9AAAB8"/><line x1="390" y1="30" x2="390" y2="180" stroke="#9AAAB8"/>
<polyline points="390,180 392,168 395,162 397,158 400,155 402,152 404,149 407,147 409,145 412,143 414,140 416,139 419,137 421,135 424,133 426,132 428,130 431,128 433,127 436,126 438,124 440,123 443,121 445,120 448,119 450,118 452,116 455,115 457,114 460,113 462,112 464,110 467,109 469,108 472,107 474,106 476,105 479,104 481,103 484,102 486,101 488,100 491,99 493,98 496,97 498,96 500,95 503,94 505,93 508,93 510,92 512,91 515,90 517,89 520,88 522,87 524,86 527,86 529,85 532,84 534,83 536,82 539,82 541,81 544,80 546,79 548,78 551,78 553,77 556,76 558,75 560,75 563,74 565,73 568,72 570,72 572,71 575,70 577,70 580,69 582,68 584,68 587,67 589,66 592,65 594,65 596,64 599,63 601,63 604,62 606,61 608,61 611,60 613,59 616,59 618,58 620,58 623,57 625,56 628,56 630,55" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<text x="510" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">말뭉치 크기 N (토큰) →</text><text x="540" y="150" font-size="10.5" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">계속 증가 — 포화하지 않음</text>
</svg>
<figcaption>언어의 두 가지 통계 법칙(이상화된 곡선). 왼쪽: 소수의 기능어가 텍스트의 대부분을 차지하고, 나머지 수많은 단어는 아주 드물게 나온다. 오른쪽: 말뭉치를 키워도 새 단어가 계속 등장해 어휘가 포화하지 않는다. 그래서 "충분한 데이터"는 존재하지 않고, 본 적 없는 단어·조합을 어떻게 다룰지가 모든 언어 모델의 기본 과제가 된다.</figcaption>
</figure>

이 희소성이 NLP 의 근본 조건이다. 앞 장의 서브워드도, 이 장의 평활화도, 나아가 분산 표현도 모두 희소성에 대한 대응이다.

## 2. n-그램 언어모델

문장 확률을 연쇄법칙으로 분해하고 마르코프 가정으로 잘라낸다.

$$P(w_1\cdots w_T)=\prod_t P(w_t\mid w_{<t}) \approx \prod_t P(w_t\mid w_{t-n+1:t-1})$$

최대우도 추정은 단순한 세기다.

$$P_{ML}(w_t\mid w_{t-2},w_{t-1})=\frac{C(w_{t-2},w_{t-1},w_t)}{C(w_{t-2},w_{t-1})}$$

문제는 즉시 드러난다. **한 번도 못 본 3-그램의 확률이 0 이고, 그러면 그 문장 전체의 확률이 0** 이 된다. 테스트 코퍼스의 상당 비율이 미관측 n-그램이므로 이는 예외가 아니라 일반적 상황이다.

**손계산** — 작은 말뭉치에서 바이그램 확률을 직접 구해 보자.

```
<s> 나는 밥을 먹었다 </s>
<s> 나는 빵을 먹었다 </s>
<s> 너는 밥을 먹었다 </s>
```

$P(\text{밥을}\mid\text{나는})=C(\text{나는 밥을})/C(\text{나는})=1/2$, $P(\text{먹었다}\mid\text{밥을})=2/2=1$. 그런데 "너는 빵을 먹었다"는 문법적으로 완벽한데도 $C(\text{너는 빵을})=0$ 이라 **확률이 0** 이 된다. 말뭉치에 "너는"이 한 번뿐이었기 때문이다. 이 3줄짜리 예가 평활화가 필요한 이유의 전부이며, 말뭉치를 10억 줄로 늘려도 같은 일이 (더 긴 n-그램에서) 반복된다.

## 3. 평활화 — 확률 질량의 재배분

해법은 관측된 사건에서 확률 질량을 떼어 미관측 사건에 나눠 주는 것이다.

| 방법 | 아이디어 |
|---|---|
| 라플라스(add-1) | 모든 카운트에 1 을 더함 — 단순하지만 질량을 너무 많이 뺏긴다 |
| **Good-Turing** | 한 번 나온 사건의 개수로 못 본 사건의 총 확률을 추정 |
| 백오프 | 고차 n-그램이 없으면 저차로 후퇴 |
| **보간(Jelinek-Mercer)** | 여러 차수를 가중합 |
| **Kneser-Ney** | 절대 할인 + 문맥 다양성 기반 저차 분포 |

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">문맥 "the cat ___" — 관측 6번 (sat 3, ate 2, ran 1), 어휘 V = 1,000</text>
<text x="140" y="68" text-anchor="end" font-size="11" font-weight="700" fill="#3D4A8C">최대우도</text><rect x="150" y="50" width="240" height="28" fill="#3D4A8C" opacity="0.9"/><text x="270" y="68" text-anchor="middle" font-size="10" fill="#FFF">sat 50%</text><rect x="390" y="50" width="160" height="28" fill="#3D4A8C" opacity="0.7"/><text x="470" y="68" text-anchor="middle" font-size="10" fill="#FFF">ate 33%</text><rect x="550" y="50" width="80" height="28" fill="#3D4A8C" opacity="0.5"/><text x="590" y="68" text-anchor="middle" font-size="10" fill="#FFF">ran 17%</text><text x="636" y="68" font-size="10.5" fill="#5E6B78">못 본 단어 0% → 문장 확률 0</text><text x="140" y="138" text-anchor="end" font-size="11" font-weight="700" fill="#D6455D">라플라스 add-1</text><rect x="150" y="120" width="2" height="28" fill="#D6455D" opacity="0.9"/><rect x="152" y="120" width="1" height="28" fill="#D6455D" opacity="0.7"/><rect x="153" y="120" width="1" height="28" fill="#D6455D" opacity="0.5"/><rect x="154" y="120" width="476" height="28" fill="#C9D3DD"/><text x="392" y="138" text-anchor="middle" font-size="10.5" fill="#22303C">못 본 997 단어 99.1%</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#5E6B78">add-1 은 관측된 세 단어의 몫을 합쳐 0.9% 로 깎아 버린다 — 관측 증거가 사실상 무시됨</text>
</svg>
<figcaption>라플라스 평활화가 왜 실패하는지 숫자로 본 것. 관측이 6번뿐인 문맥에 어휘 1,000개 모두에 1씩 더하면, 1,000번의 가짜 관측이 6번의 진짜 관측을 압도해 확률 질량의 99% 이상이 못 본 단어로 넘어간다. Good-Turing·Kneser-Ney 같은 방법은 "못 본 사건에 얼마나 줄지"를 데이터(한 번 나온 사건의 수 등)에서 추정해 이 문제를 피한다.</figcaption>
</figure>

**Kneser-Ney** 의 통찰이 특히 아름답다. 백오프할 저차 분포를 단순 빈도로 두면 안 된다는 것이다. "Francisco" 는 빈도가 높지만 거의 항상 "San" 뒤에만 나온다. 새로운 문맥에서 "Francisco" 를 예측할 근거는 약하다. 그래서 KN 은 유니그램 확률을 빈도가 아니라 **그 단어가 나타난 서로 다른 문맥의 수**로 정의한다.

$$P_{\text{cont}}(w)\propto \big|\{v: C(v,w)>0\}\big|$$

"이 단어는 얼마나 자주 나오는가"가 아니라 **"이 단어는 얼마나 다양한 자리에 나오는가"** 를 묻는 것이다. 일반화 가능성을 빈도가 아닌 다양성으로 측정한다는 이 발상은 현대 표현학습에도 그대로 살아 있다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="110" y="54" text-anchor="end" font-size="12" font-weight="700" fill="#D6455D">Francisco</text><text x="120" y="46" font-size="10" fill="#5E6B78">빈도</text><rect x="160" y="36" width="220" height="14" fill="#9AAAB8"/><text x="386" y="47" font-size="10" fill="#22303C">3,200</text><text x="120" y="68" font-size="10" fill="#5E6B78">문맥 수</text><rect x="160" y="58" width="4" height="14" fill="#D6455D"/><text x="170" y="69" font-size="10" fill="#22303C">4 종류</text><text x="110" y="124" text-anchor="end" font-size="12" font-weight="700" fill="#1F8A4C">glasses</text><text x="120" y="116" font-size="10" fill="#5E6B78">빈도</text><rect x="160" y="106" width="62" height="14" fill="#9AAAB8"/><text x="228" y="117" font-size="10" fill="#22303C">900</text><text x="120" y="138" font-size="10" fill="#5E6B78">문맥 수</text><rect x="160" y="128" width="221" height="14" fill="#1F8A4C"/><text x="387" y="139" font-size="10" fill="#22303C">310 종류</text>
<g font-size="10.5" fill="#22303C"><text x="460" y="44">Francisco 앞에는 거의 늘</text><text x="460" y="60">"San" 만 온다 → 새 문맥에서</text><text x="460" y="76">나올 근거는 약하다</text><text x="460" y="114">glasses 는 reading·wine·my·</text><text x="460" y="130">safety… 수백 가지 뒤에 온다</text><text x="460" y="146">→ 새 문맥에서도 나올 법하다</text></g>
<text x="340" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">Kneser-Ney 의 하위 분포는 빈도(회색)가 아니라 서로 다른 앞 문맥의 수(색)에 비례 (예시 수치)</text>
</svg>
<figcaption>Kneser-Ney 의 핵심 아이디어. 고차 n-그램이 없어 저차로 물러설 때, 단순 빈도를 쓰면 "Francisco"처럼 특정 문맥에만 붙어 다니는 단어를 과대평가한다. 대신 "몇 가지 서로 다른 문맥 뒤에 나타났는가"를 쓰면, 새로운 문맥에서도 나올 가능성 — 즉 일반화 가능성 — 을 재게 된다.</figcaption>
</figure>

## 4. 퍼플렉서티

언어모델 평가의 표준 지표다.

$$\text{PPL}=\exp\left(-\frac{1}{T}\sum_t \log P(w_t\mid w_{<t})\right)=2^{H}$$

교차엔트로피의 지수이며, **"평균적으로 몇 개의 선택지 중에서 고민하는가"** 로 읽으면 직관적이다. PPL 20 이면 매 단어마다 20개 정도의 후보를 두고 헤매는 셈이다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="120" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">PPL 2</text><rect x="30" y="32" width="15" height="15" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="48" y="32" width="15" height="15" rx="2" fill="#1F8A4C" opacity="0.7"/><text x="120" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">거의 확신</text><text x="120" y="158" text-anchor="middle" font-size="10" fill="#5E6B78">log₂ = 1.0 비트/토큰</text><text x="340" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#B7791F">PPL 20</text><rect x="250" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="268" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="286" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="304" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="322" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="340" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="358" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="376" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="394" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="412" y="32" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="250" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="268" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="286" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="304" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="322" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="340" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="358" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="376" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="394" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><rect x="412" y="50" width="15" height="15" rx="2" fill="#B7791F" opacity="0.7"/><text x="340" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">보통 문장 수준</text><text x="340" y="158" text-anchor="middle" font-size="10" fill="#5E6B78">log₂ = 4.3 비트/토큰</text><text x="560" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">PPL 200</text><rect x="470" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="488" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="506" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="524" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="542" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="560" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="578" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="596" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="614" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="632" y="32" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="470" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="488" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="506" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="524" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="542" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="560" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="578" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="596" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="614" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="632" y="50" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="470" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="488" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="506" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="524" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="542" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="560" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="578" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="596" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="614" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="632" y="68" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="470" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="488" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="506" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="524" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="542" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="560" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="578" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="596" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="614" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><rect x="632" y="86" width="15" height="15" rx="2" fill="#D6455D" opacity="0.5"/><text x="560" y="120" text-anchor="middle" font-size="10" fill="#D6455D">… 200개</text><text x="560" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">거의 찍기</text><text x="560" y="158" text-anchor="middle" font-size="10" fill="#5E6B78">log₂ = 7.6 비트/토큰</text>
</svg>
<figcaption>퍼플렉서티의 직관. PPL 이 k 라는 것은 모델이 매 토큰마다 평균적으로 "똑같이 그럴듯한 후보 k 개 중 하나"를 고르는 것만큼 불확실하다는 뜻이다. 로그를 취하면 토큰당 비트 수(교차엔트로피)가 된다. 토크나이저가 다르면 "토큰 하나"의 크기가 달라지므로, 서로 다른 모델은 문자당 비트로 환산해야 비교할 수 있다.</figcaption>
</figure>

해석 시 주의할 점이 여러 가지다.

- **토크나이저가 다르면 비교 불가**다. 토큰 수가 다르면 정규화 기준이 달라진다. 문자당 비트(bits-per-character)로 환산해야 비교할 수 있다.
- **도메인 의존적**이다. 뉴스에서 낮은 PPL 이 대화에서 낮다는 보장이 없다.
- **하류 성능과 완전히 정렬되지 않는다.** PPL 이 낮아도 지시 따르기나 추론이 나을 것이라는 보장은 없다. 다만 사전학습 단계에서는 여전히 가장 신뢰할 만한 진행 지표다.

## 5. n-그램이 실패한 지점

- **장거리 의존**: $n$ 을 키우면 희소성이 지수적으로 악화된다. 5-그램이 현실적 한계였다.
- **일반화 부재**: "고양이"와 "강아지"가 비슷하다는 것을 모른다. 각 n-그램이 독립적 원자다. "검은 고양이를 보았다"를 아무리 많이 봐도 "검은 강아지를 보았다"의 확률이 오르지 않는다.

두 번째가 결정적이다. 이산 기호를 원자로 다루는 한 **비슷한 것들 사이에 통계를 공유할 수 없다.** 이 한계를 넘으려면 단어를 연속 벡터로 옮겨야 하고, 그것이 다음 장의 분산 표현이다.

## 6. 그럼에도 왜 배우는가

n-그램은 실무에서 완전히 사라지지 않았다.

- **평가·분석 도구**: BLEU, ROUGE 는 n-그램 중첩 기반이다
- **가벼운 기준선**: 키보드 자동완성, 스펠 체크, 저자원 환경
- **디코딩 보조**: 반복 억제(n-그램 차단), 음성인식 리스코어링
- **개념적 뼈대**: 조건부 확률의 곱으로 문장 확률을 분해한다는 틀은 현대 LLM 에서도 동일하다. 바뀐 것은 $P(w_t|w_{<t})$ 를 세기 대신 신경망으로 추정한다는 점뿐이다.

**자기회귀 언어모델링이라는 목적함수 자체가 n-그램에서 왔다**는 사실은 기억할 만하다. 지난 30년간 바뀐 것은 추정기이지 목적이 아니다.

## 정리

- Zipf 법칙 때문에 언어 데이터는 **본질적으로 희소**하며, 새로운 단어는 계속 나타난다.
- 미관측 n-그램의 확률 0 문제를 다루는 것이 평활화이며, 이는 **일반화 문제의 원형**이다.
- Kneser-Ney 는 저차 분포를 빈도가 아닌 **문맥 다양성**으로 정의한다 — 일반화 가능성의 측정.
- **퍼플렉서티**는 교차엔트로피의 지수이며, 토크나이저·도메인이 다르면 비교할 수 없다.
- n-그램의 결정적 한계는 장거리 의존이 아니라 **유사어 사이의 통계 공유 불가**였다.
- 자기회귀 언어모델링이라는 목적함수는 그대로이며, 바뀐 것은 추정기다.
- 관측 6번·어휘 1,000 인 문맥에 add-1 을 쓰면 관측된 단어 몫이 **0.9%** 로 줄어든다.
- PPL $k$ = 매 토큰 "동등한 후보 $k$ 개" 수준의 불확실성, $\log_2 k$ 비트.
