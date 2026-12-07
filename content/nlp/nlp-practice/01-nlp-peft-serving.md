---
id: nlp-peft-serving
title: "효율적 파인튜닝과 서빙 — 비용이 설계를 정한다"
level: advanced
minutes: 36
tags: ["LoRA", "양자화", "KV캐시", "배칭", "증류"]
prereq: [nlp-long-context, dl-peft]
summary: "무엇을 학습시킬 수 있는가와 무엇을 배포할 수 있는가는 메모리와 대역폭이 결정한다"
---

## 1. 메모리 회계

전체 파인튜닝의 메모리는 파라미터만이 아니다. 7B 모델을 Adam 으로 학습한다면 대략:

| 항목 | 크기(bf16 기준) |
|---|---|
| 가중치 | 14 GB |
| 기울기 | 14 GB |
| Adam 상태(m, v, fp32) | 56 GB |
| 활성값 | 배치·길이에 비례 |

옵티마이저 상태가 가장 크다는 점이 중요하다. **그래서 학습 가능한 파라미터를 줄이는 것(PEFT)이 메모리를 극적으로 줄인다** — 기울기와 옵티마이저 상태가 함께 사라지기 때문이다.

<figure>
<svg width="680" viewBox="0 0 680 232" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#22303C">7B · bf16 Adam 전체 파인튜닝 (활성값은 배치·길이에 비례, 예시)</text>
<text x="150" y="58" text-anchor="end" font-size="11" fill="#22303C">가중치</text><rect x="160" y="40" width="105" height="26" rx="4" fill="#3D4A8C" opacity="0.85"/><text x="275" y="58" font-size="11" font-weight="700" fill="#3D4A8C">14 GB</text><text x="150" y="98" text-anchor="end" font-size="11" fill="#22303C">기울기</text><rect x="160" y="80" width="105" height="26" rx="4" fill="#B7791F" opacity="0.85"/><text x="275" y="98" font-size="11" font-weight="700" fill="#B7791F">14 GB</text><text x="150" y="138" text-anchor="end" font-size="11" fill="#22303C">Adam m,v (fp32)</text><rect x="160" y="120" width="420" height="26" rx="4" fill="#D6455D" opacity="0.85"/><text x="590" y="138" font-size="11" font-weight="700" fill="#D6455D">56 GB</text><text x="150" y="178" text-anchor="end" font-size="11" fill="#22303C">활성값</text><rect x="160" y="160" width="135" height="26" rx="4" fill="#8B3DBE" opacity="0.85"/><text x="305" y="178" font-size="11" font-weight="700" fill="#8B3DBE">18 GB</text>
<text x="160" y="210" font-size="11" fill="#D6455D">옵티마이저 상태가 가장 크다 → 학습 파라미터를 줄이면 기울기+상태가 함께 사라진다</text>
<text x="160" y="226" font-size="10.5" fill="#5E6B78">활성값은 그래디언트 체크포인팅으로: 계산 +30% 로 메모리를 크게 교환</text>
</svg>
<figcaption>7B 모델을 Adam 으로 학습할 때의 메모리 회계. 가중치 14GB 보다 옵티마이저 상태(모멘텀·분산, fp32) 56GB 가 훨씬 크다(혼합 정밀도 학습은 보통 fp32 마스터 가중치 28GB 도 따로 두므로 실제로는 더 크다). PEFT 가 메모리를 극적으로 줄이는 이유는 학습 파라미터를 0.1~1% 로 줄이면 그 파라미터의 기울기와 옵티마이저 상태가 함께 사라지기 때문이다. 활성값은 순전파 결과를 버리고 역전파 때 재계산하는 체크포인팅으로 줄이며, 계산을 약 30% 더 쓰고 메모리를 바꾼다.</figcaption>
</figure>



활성값은 **그래디언트 체크포인팅**으로 줄인다. 순전파 결과를 버리고 역전파 때 재계산하는 것으로, 계산을 약 30% 더 쓰고 메모리를 크게 아끼는 교환이다.

## 2. LoRA 와 변형

**LoRA**: 가중치 갱신을 저계수로 제약한다.

$$W' = W + \frac{\alpha}{r}BA,\qquad B\in\mathbb{R}^{d\times r},\ A\in\mathbb{R}^{r\times k}$$

- 원 가중치 $W$ 는 동결, $A, B$ 만 학습 → 학습 파라미터가 0.1~1% 수준
- $B$ 를 0 으로 초기화해 **학습 시작 시 항등**(원 모델 보존) — ControlNet 의 제로 초기화와 같은 원리

<figure>
<svg width="680" viewBox="0 0 680 228" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="nlo" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="70" width="90" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="65" y="99" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">x</text>
<rect x="150" y="30" width="100" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="200" y="52" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">W (동결)</text><text x="200" y="67" text-anchor="middle" font-size="10" fill="#3D4A8C">원 가중치</text>
<rect x="150" y="120" width="70" height="36" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="185" y="135" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">A  r×k</text><text x="185" y="150" text-anchor="middle" font-size="10" fill="#8A4B12">학습</text>
<rect x="240" y="120" width="70" height="36" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="275" y="135" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">B  d×r</text><text x="275" y="150" text-anchor="middle" font-size="10" fill="#8A4B12">0 으로 시작</text>
<rect x="370" y="70" width="90" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="415" y="92" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">xW + xBA</text><text x="415" y="107" text-anchor="middle" font-size="10" fill="#166B3A">병합 가능</text>
<path d="M110,95 H148" stroke="#5E6B78" marker-end="url(#nlo)"/>
<path d="M110,95 C110,138 148,138 148,138" fill="none" stroke="#B7791F" marker-end="url(#nlo)"/>
<path d="M220,138 H238" stroke="#B7791F" marker-end="url(#nlo)"/>
<path d="M310,138 C330,138 330,95 368,95" fill="none" stroke="#B7791F" marker-end="url(#nlo)"/>
<path d="M250,55 H368" stroke="#5E6B78" marker-end="url(#nlo)"/>
<text x="290" y="48" font-size="10.5" fill="#3D4A8C">항등 경로</text>
<text x="200" y="175" font-size="10.5" fill="#8A4B12">B=0 초기화 → 학습 시작 시 W'=W (ControlNet 과 같은 원리)</text>
<g font-size="10.5" fill="#22303C"><text x="480" y="70">파라미터 0.1~1%</text><text x="480" y="88">어댑터만 수십 MB</text><text x="480" y="106">추론 시 병합하면</text><text x="480" y="122" fill="#166B3A">추가 지연시간 0</text>
<text x="480" y="150">r 을 바꾸면 α 도</text><text x="480" y="166">함께 — α/r 이 실질</text><text x="480" y="182">학습률 배율</text>
<text x="480" y="206" fill="#5E6B78">지식 대교체에는</text><text x="480" y="222" fill="#5E6B78">전체 FT 가 더 낫다는 보고</text></g>
</svg>
<figcaption>LoRA 의 저계수 갱신. 원 가중치 W 는 얼리고 갱신을 BA 로 제약한다. B 를 0 으로 두면 학습 시작 순간에는 원 모델과 같고, 추론 때 W+BA 로 합치면 지연시간이 늘지 않는다. 어댑터만 저장하므로 과제별 수십 MB 로 다중 테넌트 서빙이 된다. r 과 α 는 α/r 이 실질 배율이므로 r 만 바꾸면 비교가 불공정하다. 스타일·형식·과제 적응에 잘 맞고, 지식을 크게 바꾸는 학습에는 전체 파인튜닝이 낫다는 보고가 있다.</figcaption>
</figure>


- 추론 시 $W+BA$ 로 병합하면 **추가 지연시간 0**
- 어댑터만 저장하므로 과제별 수십 MB — 다중 테넌트 서빙에 유리

실무 설정:
- **어디에 붙일 것인가**: 어텐션 Q,K,V,O 만 vs FFN 포함. FFN 포함이 대체로 낫지만 파라미터가 는다.
- **$r$ 과 $\alpha$**: $r$ 은 8~64 가 흔하다. $\alpha/r$ 이 실질 학습률 배율이므로 $r$ 을 바꾸면 $\alpha$ 도 함께 조정해야 비교가 공정하다.
- **QLoRA**: 4비트 양자화된 기반 모델 위에 LoRA. 단일 GPU 로 대형 모델 파인튜닝을 가능하게 했다. NF4 자료형과 이중 양자화, 페이지드 옵티마이저가 핵심 요소다.

한계: 지식을 크게 바꾸는 학습이나 대규모 도메인 적응에는 전체 파인튜닝이 여전히 낫다는 보고가 있다. LoRA 는 **스타일·형식·과제 적응**에 가장 잘 맞는다.

## 3. 양자화

| 방식 | 시점 | 특징 |
|---|---|---|
| **PTQ**(사후 양자화) | 학습 후 | 빠름, 캘리브레이션 데이터 소량 필요 |
| **QAT**(양자화 인식 학습) | 학습 중 | 정확도 높음, 비용 큼 |
| GPTQ / AWQ | 4비트 가중치 PTQ | 널리 사용, 활성 이상치 고려 |
| SmoothQuant | 가중치·활성 스케일 재분배 | W8A8 |

핵심 어려움은 **활성값의 이상치(outlier)** 다. 대형 모델의 일부 채널에서 활성값이 다른 채널보다 수십 배 크며, 이 채널이 성능에 결정적이다. 균일 양자화하면 이 채널이 뭉개진다. LLM.int8() 은 이상치 채널만 fp16 으로 분리 처리하고, AWQ 는 중요한 채널의 스케일을 보정하는 식으로 대응한다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="40" y1="160" x2="640" y2="160" stroke="#9AAAB8"/>
<rect x="40" y="155" width="14" height="5" fill="#9AAAB8"/><text x="47" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">0</text><rect x="58" y="152" width="14" height="8" fill="#9AAAB8"/><text x="65" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">1</text><rect x="76" y="148" width="14" height="12" fill="#9AAAB8"/><text x="83" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">2</text><rect x="94" y="153" width="14" height="7" fill="#9AAAB8"/><text x="101" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">3</text><rect x="112" y="150" width="14" height="10" fill="#9AAAB8"/><text x="119" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">4</text><rect x="130" y="155" width="14" height="5" fill="#9AAAB8"/><text x="137" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">5</text><rect x="148" y="152" width="14" height="8" fill="#9AAAB8"/><text x="155" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">6</text><rect x="166" y="52" width="14" height="108" fill="#D6455D"/><text x="173" y="176" text-anchor="middle" font-size="9" fill="#D6455D">7</text><rect x="184" y="153" width="14" height="7" fill="#9AAAB8"/><text x="191" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">8</text><rect x="202" y="150" width="14" height="10" fill="#9AAAB8"/><text x="209" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">9</text><rect x="220" y="155" width="14" height="5" fill="#9AAAB8"/><text x="227" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">10</text><rect x="238" y="152" width="14" height="8" fill="#9AAAB8"/><text x="245" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">11</text><rect x="256" y="148" width="14" height="12" fill="#9AAAB8"/><text x="263" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">12</text><rect x="274" y="153" width="14" height="7" fill="#9AAAB8"/><text x="281" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">13</text><rect x="292" y="150" width="14" height="10" fill="#9AAAB8"/><text x="299" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">14</text><rect x="310" y="155" width="14" height="5" fill="#9AAAB8"/><text x="317" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">15</text><rect x="328" y="152" width="14" height="8" fill="#9AAAB8"/><text x="335" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">16</text><rect x="346" y="148" width="14" height="12" fill="#9AAAB8"/><text x="353" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">17</text><rect x="364" y="153" width="14" height="7" fill="#9AAAB8"/><text x="371" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">18</text><rect x="382" y="52" width="14" height="108" fill="#D6455D"/><text x="389" y="176" text-anchor="middle" font-size="9" fill="#D6455D">19</text><rect x="400" y="155" width="14" height="5" fill="#9AAAB8"/><text x="407" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">20</text><rect x="418" y="152" width="14" height="8" fill="#9AAAB8"/><text x="425" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">21</text><rect x="436" y="148" width="14" height="12" fill="#9AAAB8"/><text x="443" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">22</text><rect x="454" y="153" width="14" height="7" fill="#9AAAB8"/><text x="461" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">23</text><rect x="472" y="150" width="14" height="10" fill="#9AAAB8"/><text x="479" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">24</text><rect x="490" y="155" width="14" height="5" fill="#9AAAB8"/><text x="497" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">25</text><rect x="508" y="152" width="14" height="8" fill="#9AAAB8"/><text x="515" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">26</text><rect x="526" y="148" width="14" height="12" fill="#9AAAB8"/><text x="533" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">27</text><rect x="544" y="153" width="14" height="7" fill="#9AAAB8"/><text x="551" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">28</text><rect x="562" y="150" width="14" height="10" fill="#9AAAB8"/><text x="569" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">29</text><rect x="580" y="155" width="14" height="5" fill="#9AAAB8"/><text x="587" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">30</text><rect x="598" y="152" width="14" height="8" fill="#9AAAB8"/><text x="605" y="176" text-anchor="middle" font-size="9" fill="#5E6B78">31</text>
<text x="340" y="198" text-anchor="middle" font-size="11" fill="#D6455D">빨간 채널: 활성 이상치 — 성능에 결정적인데 균일 양자화가 뭉갠다</text>
<text x="340" y="216" text-anchor="middle" font-size="10.5" fill="#22303C">LLM.int8() 은 이상치만 fp16, AWQ 는 중요 채널 스케일 보정. 가중치 4비트는 대체로 안전</text>
</svg>
<figcaption>활성값 이상치가 양자화를 어렵게 만드는 방식. 대형 모델의 일부 채널은 다른 채널보다 수십 배 큰 활성을 갖고, 이 채널이 성능에 결정적이다. 모든 채널을 같은 격자로 양자화하면 이상치가 포화되고 나머지 해상도도 낭비된다. LLM.int8() 은 이상치 채널만 fp16 으로 분리하고, AWQ 는 중요한 가중치의 스케일을 보정해 4비트 PTQ 를 가능하게 한다. 가중치 4비트는 대체로 안전하지만 활성까지 8비트 이하로 내리면 자기 과제(코드·다국어·긴 문맥)로 검증해야 한다 — 퍼플렉서티는 안 변해도 능력이 무너질 수 있다.</figcaption>
</figure>



실무 지침:
- **가중치 4비트는 대체로 안전**하고, 활성까지 8비트 이하로 내리면 검증이 필요하다.
- 양자화 후에는 반드시 **자기 과제로 평가**하라. 퍼플렉서티는 거의 안 변해도 특정 능력(코드, 다국어, 긴 문맥)이 무너질 수 있다.
- 배치가 큰 처리량 위주 서빙에서는 양자화 이득이 작을 수 있다(계산 한계로 이동).

## 4. 추론 최적화

자기회귀 생성은 두 단계로 성격이 다르다.

- **프리필(prefill)**: 프롬프트 전체를 한 번에 처리 — **계산 한계**, 병렬성 높음
- **디코드(decode)**: 토큰 하나씩 — **메모리 대역폭 한계**, 파라미터를 매 토큰 읽어야 함

이 구분이 최적화 방향을 정한다. 디코드가 대역폭 한계이므로 **배칭이 거의 공짜로 처리량을 올린다**(같은 가중치 읽기를 여러 요청이 공유). 반대로 지연시간은 배칭으로 개선되지 않는다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="30" width="300" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="170" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">프리필</text><text x="170" y="70" text-anchor="middle" font-size="10" fill="#3D4A8C">프롬프트 전체 · 계산 한계</text>
<rect x="360" y="30" width="300" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="510" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">디코드</text><text x="510" y="70" text-anchor="middle" font-size="10" fill="#8A4B12">토큰 하나 · 대역폭 한계</text>
<text x="170" y="104" text-anchor="middle" font-size="10.5" fill="#3D4A8C">병렬성 높음 · TTFT 를 지배</text>
<text x="510" y="104" text-anchor="middle" font-size="10.5" fill="#8A4B12">매 토큰 가중치 재독 · TPOT 을 지배</text>
<text x="170" y="154" text-anchor="middle" font-size="11" fill="#22303C">청크 프리필로 긴 프롬프트가 디코드를 막지 않게</text>
<text x="510" y="154" text-anchor="middle" font-size="11" fill="#22303C">배칭이 거의 공짜로 처리량을 올림</text>
<text x="340" y="186" text-anchor="middle" font-size="11" fill="#D6455D">배칭은 지연시간을 낮추지 않는다 — 같은 가중치 읽기를 여러 요청이 공유할 뿐</text>
<text x="340" y="208" text-anchor="middle" font-size="10.5" fill="#5E6B78">대화형은 TTFT, 배치 처리는 처리량. 평균 지연시간 하나로 뭉치면 잘못된 최적화가 나온다</text>
</svg>
<figcaption>자기회귀 생성의 두 국면. 프리필은 프롬프트 전체를 한 번에 처리해 계산이 한계이고, 디코드는 토큰마다 파라미터를 다시 읽어 대역폭이 한계다. 디코드가 대역폭 한계이므로 배칭은 같은 읽기를 여러 요청이 나눠 처리량을 거의 공짜로 올리지만, 지연시간은 내려가지 않는다. TTFT 는 프리필, TPOT 는 디코드가 지배하므로 둘을 따로 재야 한다. 연속 배칭·PagedAttention·프리픽스 캐싱·투기적 디코딩이 이 그림 위의 최적화다.</figcaption>
</figure>



핵심 기법:
- **연속 배칭**: 요청 완료 즉시 새 요청 투입 — 정적 배칭 대비 처리량 몇 배

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="160" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">정적 배칭</text>
<text x="500" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">연속 배칭</text>
<rect x="40" y="36" width="120" height="26" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="52" y="53" font-size="11" fill="#D6455D">A</text><rect x="40" y="70" width="200" height="26" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="52" y="87" font-size="11" fill="#D6455D">B</text><rect x="40" y="104" width="80" height="26" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="52" y="121" font-size="11" fill="#D6455D">C</text>
<rect x="40" y="36" width="200" height="94" fill="none" stroke="#D6455D" stroke-dasharray="4 3"/>
<text x="160" y="148" text-anchor="middle" font-size="10.5" fill="#D6455D">짧은 C 가 끝나도 슬롯이 빈 채로 B 를 기다림</text>
<rect x="360" y="36" width="100" height="26" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="372" y="53" font-size="11" fill="#1F8A4C">A</text><rect x="360" y="70" width="160" height="26" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="372" y="87" font-size="11" fill="#1F8A4C">B</text><rect x="360" y="104" width="70" height="26" rx="4" fill="#1F8A4C" opacity="0.2" stroke="#1F8A4C"/><text x="372" y="121" font-size="11" fill="#1F8A4C">C</text><rect x="432" y="104" width="110" height="26" rx="4" fill="#3D4A8C" opacity="0.2" stroke="#3D4A8C"/><text x="444" y="121" font-size="11" fill="#3D4A8C">D</text>
<text x="500" y="148" text-anchor="middle" font-size="10.5" fill="#166B3A">C 가 끝나는 즉시 D 투입</text>
<text x="340" y="178" text-anchor="middle" font-size="11" fill="#22303C">생성 길이가 제각각인 대화에서 처리량 차이가 몇 배가 된다</text>
<text x="340" y="198" text-anchor="middle" font-size="10.5" fill="#5E6B78">PagedAttention 이 KV 캐시 단편화를 없애 이 빈 슬롯 채우기를 가능하게 한다</text>
</svg>
<figcaption>정적 배칭과 연속 배칭. 정적 배칭은 배치 안 가장 긴 요청이 끝날 때까지 짧은 요청의 GPU 슬롯을 놀린다. 연속 배칭은 끝난 자리에 대기 요청을 즉시 넣어, 생성 길이가 제각각인 대화 워크로드에서 처리량을 몇 배로 올린다. KV 캐시를 연속 배열로 잡으면 빈 자리가 파편화되어 새 요청을 못 넣는데, PagedAttention 이 블록 단위로 관리해 이 단편화를 없앤다. 프리픽스 캐싱은 공통 시스템 프롬프트의 프리필을 재사용한다.</figcaption>
</figure>


- **PagedAttention**: KV 캐시 블록 관리로 단편화 제거
- **프리픽스 캐싱**: 공통 시스템 프롬프트 재사용
- **투기적 디코딩**: 초안 모델 + 검증. **출력 분포 불변**
- **청크 프리필**: 긴 프롬프트 처리가 디코드를 막지 않게 분할

**측정 지표**: TTFT(첫 토큰까지 시간, 프리필이 지배), TPOT(토큰당 시간, 디코드가 지배), 처리량. 대화형은 TTFT, 배치 처리는 처리량이 중요하다. **하나의 평균 지연시간으로 뭉치면 잘못된 최적화를 하게 된다.**

## 5. 증류와 모델 선택

- **응답 증류**: 큰 모델의 출력으로 작은 모델 SFT. 가장 실용적이고 널리 쓰인다.
- **로짓·분포 증류**: 확률 분포 전체를 맞춘다. 정보가 많지만 어휘가 같아야 한다.
- **라우팅**: 쉬운 질의는 작은 모델, 어려운 것만 큰 모델. 난이도 판별기가 관건이다.
- **캐싱**: 동일·유사 질의 응답 캐시. 의미 캐시(임베딩 유사도 기반)는 오답 위험이 있어 임계 설정에 주의.

모델 선택의 실무 기준은 벤치마크 순위가 아니라 **자기 과제 정확도 / 비용 / 지연시간 / 데이터 통제**의 조합이다. 대부분의 실제 시스템에서 가장 큰 모델은 필요하지 않다.

## 6. 학습 인프라

- **분산 전략**: 데이터 병렬(간단), ZeRO/FSDP(옵티마이저·기울기·파라미터 분할), 텐서·파이프라인 병렬(대형 모델 필수)
- **혼합 정밀도**: bf16 이 표준. fp16 은 지수 범위가 좁아 손실 스케일링이 필요하다
- **체크포인트**: 학습 재개 가능성과 저장 비용의 균형
- **데이터 로딩**: 대규모 학습에서 I/O 가 병목이 되는 일이 흔하다

## 정리

- 학습 메모리의 대부분은 **옵티마이저 상태**이므로, PEFT 가 메모리를 극적으로 줄인다.
- **LoRA** 는 $B=0$ 초기화로 항등에서 출발하고 병합 시 지연시간이 0 이다. $r$ 을 바꾸면 $\alpha$ 도 함께 조정하라.
- 양자화의 난점은 **활성 이상치**이며, 양자화 후에는 퍼플렉서티가 아니라 **자기 과제**로 검증해야 한다.
- 프리필은 계산 한계, **디코드는 대역폭 한계** — 배칭이 처리량을 올리지만 지연시간은 아니다.
- **TTFT 와 TPOT 를 분리해서** 측정하라. 평균 지연시간 하나는 오해를 부른다.
- 증류·라우팅·캐싱이 비용을 줄이는 실질적 수단이며, 대부분의 시스템에 가장 큰 모델은 필요 없다.
- 7B Adam 학습에서 가중치 14GB 보다 옵티마이저 상태 56GB 가 더 크다. LoRA 는 이 상태를 거의 없앤다.
- 프리필은 계산 한계·TTFT, 디코드는 대역폭 한계·TPOT. 연속 배칭은 처리량을 올리지만 지연시간은 내리지 않는다.
