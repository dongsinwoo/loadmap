---
id: lc-model-prompt
title: "모델 호출과 프롬프트 — LangChain이 실제로 해주는 일"
level: basic
minutes: 33
tags: ["LangChain", "프롬프트", "메시지"]
prereq: []
summary: "SDK 직접 호출과 무엇이 다른가, 그리고 언제 쓰는가"
---

> LangChain을 배우기 전에 알아야 할 것: **LangChain은 LLM을 호출해주는 라이브러리가 아니다.** 그건 각 제공자의 SDK가 이미 한다. LangChain의 가치는 **여러 부품(프롬프트, 모델, 파서, 검색기, 도구)을 같은 인터페이스로 묶어 조립할 수 있게 하는 것**이다. 이 구분을 못 하면 불필요한 추상화만 뒤집어쓰게 된다.

## 1. 언제 LangChain을 쓰고 언제 쓰지 않는가

| 상황 | 선택 |
|---|---|
| 모델 한 번 호출해서 답을 받는다 | **SDK 직접** (`anthropic` 패키지) |
| 프롬프트 → 모델 → JSON 파싱을 반복한다 | LangChain 또는 SDK |
| 검색 → 프롬프트 → 모델 → 파싱을 조립한다 | **LangChain** |
| 모델 제공자를 바꿔가며 비교한다 | **LangChain** |
| 스트리밍·배치·비동기를 한 코드로 | **LangChain** |

> **"LLM 앱 = LangChain" 이 아니다.** 단순한 요약·분류 기능에 LangChain을 끼우면 디버깅이 어려워지고 의존성만 늘어난다. **부품이 세 개 이상 이어질 때** 도입하는 것이 실무 기준이다.

## 2. 설치와 첫 호출

```bash
pip install langchain langchain-anthropic
export ANTHROPIC_API_KEY=sk-ant-...
```

```python
from langchain_anthropic import ChatAnthropic

llm = ChatAnthropic(model="claude-opus-5", max_tokens=4096)

resp = llm.invoke("파이썬의 GIL을 두 문장으로 설명해줘.")
print(resp.content)
```

`invoke` 는 LangChain의 모든 부품이 공유하는 **Runnable 인터페이스**의 핵심 메서드다. 프롬프트도, 모델도, 파서도, 검색기도 전부 `invoke` 를 가진다. 이 통일성이 조립을 가능하게 한다.

### 주요 모델과 요금

| 모델 | 모델 ID | 컨텍스트 | 입력 $/1M | 출력 $/1M |
|---|---|---|---|---|
| Claude Opus 5 | `claude-opus-5` | 1M | $5 | $25 |
| Claude Sonnet 5 | `claude-sonnet-5` | 1M | $3 | $15 |
| Claude Haiku 4.5 | `claude-haiku-4-5` | 200K | $1 | $5 |

> **모델 ID에 날짜를 붙이지 않는다.** `claude-opus-5-20260101` 같은 문자열은 존재하지 않고 404가 난다. 위 표의 문자열 그대로 쓴다.

## 3. temperature 함정 — 최신 모델에서 400이 난다

LangChain 예제 코드에는 `temperature=0` 이 관용적으로 붙어 있다. 그런데 **Claude Opus 5를 비롯한 최신 모델은 `temperature`·`top_p`·`top_k` 를 아예 받지 않는다.** 보내면 400 에러다.

```python
# ✗ Opus 5 에서 400 invalid_request_error
llm = ChatAnthropic(model="claude-opus-5", temperature=0)

# ○ 샘플링 파라미터를 빼고, 대신 프롬프트로 통제한다
llm = ChatAnthropic(model="claude-opus-5", max_tokens=4096)
```

**"결정적인 출력이 필요한데요?"** — 애초에 `temperature=0` 도 완전한 결정성을 보장한 적이 없다. 최신 모델에서는 대신 이렇게 한다.

- **형식 고정** → 구조화 출력(`with_structured_output`)
- **추론 깊이 조절** → `effort` 파라미터 (`low`/`medium`/`high`/`xhigh`/`max`)
- **스타일 고정** → 시스템 프롬프트에 명시

```python
llm = ChatAnthropic(
    model="claude-opus-5",
    max_tokens=4096,
    model_kwargs={"output_config": {"effort": "low"}},   # 간단한 작업은 low 로 비용 절감
)
```

> `max_tokens` 는 **넉넉하게** 잡는다. 부족하면 답이 문장 중간에서 잘리고(`stop_reason: "max_tokens"`) 재시도 비용이 더 든다. 비스트리밍은 16000, 스트리밍은 64000 정도가 무난한 기본값이다.

## 4. 메시지 타입

```python
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage

messages = [
    SystemMessage("너는 임베디드 시스템 전문가다. 답변은 3문장 이내."),
    HumanMessage("RTOS 와 일반 OS 의 가장 큰 차이는?"),
]
resp = llm.invoke(messages)
print(resp.content)
```

| 타입 | 역할 |
|---|---|
| `SystemMessage` | 모델의 역할·규칙 — **대화 전체에 적용** |
| `HumanMessage` | 사용자 입력 |
| `AIMessage` | 모델의 이전 응답 (대화 이력) |
| `ToolMessage` | 도구 실행 결과 |

**대화는 상태가 없다.** API는 매번 전체 이력을 다시 받는다. 그래서 이력 관리가 별도의 문제가 되며, 이는 3장에서 다룬다.

```python
history = [
    SystemMessage("간결하게 답한다."),
    HumanMessage("내 이름은 신동우야."),
    AIMessage("반갑습니다, 동우님."),
    HumanMessage("내 이름이 뭐라고 했지?"),
]
llm.invoke(history)     # 전체를 매번 보낸다
```

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="510" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<rect x="62" y="174" width="16" height="6" fill="#3D4A8C" opacity="0.7"/><rect x="85" y="168" width="16" height="12" fill="#3D4A8C" opacity="0.7"/><rect x="108" y="161" width="16" height="19" fill="#3D4A8C" opacity="0.7"/><rect x="131" y="155" width="16" height="25" fill="#3D4A8C" opacity="0.7"/><rect x="155" y="148" width="16" height="32" fill="#3D4A8C" opacity="0.7"/><rect x="178" y="141" width="16" height="39" fill="#3D4A8C" opacity="0.7"/><rect x="201" y="135" width="16" height="45" fill="#3D4A8C" opacity="0.7"/><rect x="224" y="128" width="16" height="52" fill="#3D4A8C" opacity="0.7"/><rect x="247" y="121" width="16" height="59" fill="#3D4A8C" opacity="0.7"/><rect x="270" y="115" width="16" height="65" fill="#3D4A8C" opacity="0.7"/><rect x="294" y="108" width="16" height="72" fill="#3D4A8C" opacity="0.7"/><rect x="317" y="101" width="16" height="79" fill="#3D4A8C" opacity="0.7"/><rect x="340" y="95" width="16" height="85" fill="#3D4A8C" opacity="0.7"/><rect x="363" y="88" width="16" height="92" fill="#3D4A8C" opacity="0.7"/><rect x="386" y="81" width="16" height="99" fill="#3D4A8C" opacity="0.7"/><rect x="409" y="75" width="16" height="105" fill="#3D4A8C" opacity="0.7"/><rect x="433" y="68" width="16" height="112" fill="#3D4A8C" opacity="0.7"/><rect x="456" y="62" width="16" height="118" fill="#3D4A8C" opacity="0.7"/><rect x="479" y="55" width="16" height="125" fill="#3D4A8C" opacity="0.7"/><rect x="502" y="48" width="16" height="132" fill="#3D4A8C" opacity="0.7"/>
<polyline points="70,179 93,178 116,177 139,174 163,171 186,168 209,163 232,158 255,153 278,147 302,140 325,133 348,125 371,116 394,107 417,97 441,87 464,76 487,64 510,52" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<text x="506" y="44" text-anchor="end" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">누적 입력 토큰 64,100</text>
<text x="76" y="44" font-size="10.5" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">막대: 그 턴에 보내는 입력 (축 0~7,000)</text><text x="76" y="60" font-size="10.5" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">선: 누적 입력 (축 0~75,000)</text>
<text x="70" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">1</text><text x="163" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">5</text><text x="278" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="394" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">15</text><text x="510" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">20</text><text x="290" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">대화 턴 · 시스템 200 + 질문 60 + 답변 250 토큰 가정 (실제 계산)</text>
<g font-size="10.5" fill="#22303C"><text x="525" y="60">20 턴째 한 번에</text><text x="525" y="76">6,150 토큰 입력</text><text x="525" y="108" fill="#D6455D">누적 비용은 턴 수의</text><text x="525" y="124" fill="#D6455D">제곱으로 증가</text><text x="525" y="156" fill="#5E6B78">→ 요약·창 자르기·</text><text x="525" y="172" fill="#5E6B78">프롬프트 캐싱 (3장)</text></g>
</svg>
<figcaption>API 는 상태를 기억하지 않으므로 매 턴 지금까지의 대화 전체를 다시 보낸다. 한 턴의 입력은 대화 길이에 비례해 늘고(막대), 대화 전체의 누적 입력 토큰은 그 합이라 턴 수의 제곱으로 늘어난다(빨간 선). 짧은 대화에서는 무시할 수 있지만 수십 턴짜리 상담·에이전트에서는 비용과 지연시간의 대부분이 이력 재전송에서 나온다.</figcaption>
</figure>

## 5. 프롬프트 템플릿

문자열 포매팅을 직접 하는 대신 템플릿을 쓰면, 그 자체가 **조립 가능한 부품**이 된다.

```python
from langchain_core.prompts import ChatPromptTemplate

prompt = ChatPromptTemplate.from_messages([
    ("system", "너는 {domain} 분야의 기술 문서 작성자다. {tone} 어조로 답한다."),
    ("human", "{question}"),
])

msgs = prompt.invoke({"domain": "임베디드", "tone": "간결한", "question": "DMA 란?"})
print(msgs.to_messages())
```

**중괄호가 변수다.** 프롬프트에 JSON 예시를 넣을 때 이게 문제가 된다.

```python
# ✗ {"name": ...} 의 중괄호를 변수로 해석해 KeyError
ChatPromptTemplate.from_template('JSON 으로 답해: {"name": "값"}')

# ○ 중괄호를 두 번 써서 이스케이프
ChatPromptTemplate.from_template('JSON 으로 답해: {{"name": "값"}}')
```

> 이 `KeyError` 는 LangChain 입문자가 가장 자주 만나는 에러다. **템플릿 안의 리터럴 중괄호는 `{{ }}`** 로 쓴다.

### 대화 이력 자리 만들기

```python
from langchain_core.prompts import MessagesPlaceholder

prompt = ChatPromptTemplate.from_messages([
    ("system", "너는 친절한 조수다."),
    MessagesPlaceholder("history"),      # 메시지 리스트가 통째로 들어갈 자리
    ("human", "{question}"),
])

prompt.invoke({"history": past_messages, "question": "그래서 결론은?"})
```

## 6. 첫 체인 — 파이프 연산자

```python
from langchain_core.output_parsers import StrOutputParser

chain = prompt | llm | StrOutputParser()

answer = chain.invoke({"domain": "임베디드", "tone": "간결한", "question": "DMA 란?"})
print(answer)      # 문자열 (AIMessage 가 아니라)
```

`|` 는 파이썬의 `__or__` 를 오버로드한 것으로, **왼쪽의 출력을 오른쪽의 입력으로 넘긴다.** 셸 파이프와 같은 발상이다.

$$\texttt{dict} \xrightarrow{\text{prompt}} \text{메시지 목록} \xrightarrow{\text{llm}} \texttt{AIMessage} \xrightarrow{\text{parser}} \texttt{str}$$

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="la1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="10" y="50" width="88" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="54" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">dict</text><text x="54" y="90" text-anchor="middle" font-size="10" fill="#22303C">{question…}</text><path d="M98,78 H104" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#la1)"/><rect x="106" y="50" width="88" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="150" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">prompt</text><text x="150" y="90" text-anchor="middle" font-size="10" fill="#8A4B12">PromptTemplate</text><path d="M194,78 H200" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#la1)"/><rect x="202" y="50" width="88" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="246" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">PromptValue</text><text x="246" y="90" text-anchor="middle" font-size="10" fill="#22303C">[Sys, Human]</text><path d="M290,78 H296" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#la1)"/><rect x="298" y="50" width="88" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="342" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">llm</text><text x="342" y="90" text-anchor="middle" font-size="10" fill="#3D4A8C">ChatAnthropic</text><path d="M386,78 H392" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#la1)"/><rect x="394" y="50" width="88" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="438" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">AIMessage</text><text x="438" y="90" text-anchor="middle" font-size="10" fill="#22303C">content·usage</text><path d="M482,78 H488" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#la1)"/><rect x="490" y="50" width="88" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="534" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">parser</text><text x="534" y="90" text-anchor="middle" font-size="10" fill="#166B3A">StrOutput</text><path d="M578,78 H584" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#la1)"/><rect x="586" y="50" width="88" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="630" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">str</text><text x="630" y="90" text-anchor="middle" font-size="10" fill="#22303C">"DMA 는…"</text>
<text x="340" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">chain = prompt | llm | StrOutputParser()</text>
<text x="340" y="134" text-anchor="middle" font-size="10.5" fill="#22303C">색 상자 = Runnable (모두 invoke · batch · stream · ainvoke 를 가짐) · 회색 = 그 사이를 흐르는 값의 타입</text>
<text x="340" y="156" text-anchor="middle" font-size="10.5" fill="#5E6B78">왼쪽 출력 타입과 오른쪽 입력 타입이 맞아야 이어진다 — 조립 실패의 대부분은 이 타입 불일치</text>
<text x="340" y="180" text-anchor="middle" font-size="10" fill="#5E6B78">chain.invoke(dict) 한 번에 세 부품이 순서대로 실행되고, stream 이면 마지막 부품까지 토큰 단위로 흘러간다</text>
</svg>
<figcaption>파이프 연산자로 만든 체인을 타입 흐름으로 본 것. 프롬프트는 dict 를 받아 메시지 묶음을, 모델은 메시지를 받아 AIMessage 를, 파서는 AIMessage 를 받아 문자열을 낸다. 세 부품 모두 같은 Runnable 인터페이스를 따르기 때문에 이어 붙인 체인도 다시 하나의 Runnable 이 되어, 따로 구현하지 않아도 batch·stream·비동기 호출이 그대로 동작한다.</figcaption>
</figure>

`StrOutputParser` 는 `AIMessage.content` 를 꺼내주는 것뿐이지만, 뒤에 다른 부품을 붙일 때 타입이 맞아 편하다.

## 7. 토큰과 비용 확인

```python
resp = llm.invoke("안녕")
print(resp.usage_metadata)
# {'input_tokens': 9, 'output_tokens': 12, 'total_tokens': 21,
#  'input_token_details': {'cache_read': 0, 'cache_creation': 0}}
```

**비용은 이 숫자로 계산한다.** Opus 5 기준:

$$\text{비용} = \frac{\text{input}}{10^6} \times 5 + \frac{\text{output}}{10^6} \times 25$$

**비용 손계산** — RAG 질의 한 번에 시스템 프롬프트 800 토큰, 검색 문서 5개 × 600 토큰, 질문 50 토큰을 넣고 답변이 400 토큰이었다(위 표의 Opus 5 단가 기준).

$$\text{입력} = 800 + 3000 + 50 = 3{,}850,\qquad \frac{3850}{10^6}\times5 + \frac{400}{10^6}\times25 = 0.01925 + 0.01 = \$0.029$$

하루 1만 건이면 약 290달러다. 이 중 **입력이 2/3** 를 차지하고, 그 대부분이 매번 똑같이 들어가는 시스템 프롬프트와 문서다 — 검색 문서 수(k)를 5 → 3 으로 줄이거나 공통 프리픽스를 캐싱하는 것이 답변 길이를 줄이는 것보다 효과가 크다.

> 개발 중에는 항상 `usage_metadata` 를 찍어보는 습관을 들여라. RAG에서 문서를 너무 많이 넣거나, 대화 이력이 무한히 자라는 문제는 **토큰 수를 보면 즉시 드러난다.** 나중에 청구서를 보고 알면 늦다.

## 8. 스트리밍

```python
for chunk in chain.stream({"domain": "임베디드", "tone": "간결한", "question": "DMA 란?"}):
    print(chunk, end="", flush=True)
```

`Runnable` 인터페이스는 네 가지 실행 방식을 전부 제공한다. **체인을 어떻게 조립했든 이 넷은 항상 동작한다.**

| 메서드 | 용도 |
|---|---|
| `invoke(x)` | 단일 실행 |
| `batch([x1, x2, ...])` | 여러 입력 **병렬** 처리 |
| `stream(x)` | 토큰 단위 스트리밍 |
| `ainvoke` / `abatch` / `astream` | 비동기 버전 |

```python
results = chain.batch([{"question": q, ...} for q in questions],
                      config={"max_concurrency": 5})
```

`batch` 는 내부적으로 병렬 호출한다. **`max_concurrency` 로 동시 요청 수를 제한**하지 않으면 429 rate limit에 걸린다.

<figure>
<svg width="680" viewBox="0 0 680 262" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="20" font-size="11.5" font-weight="700" fill="#D6455D">max_concurrency 없음 — 12 개를 한꺼번에</text>
<rect x="120" y="30" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="39" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="48" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="57" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="66" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="75" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="84" width="11.2" height="7" rx="2" fill="#FDF1F3" stroke="#D6455D" opacity="1"/><rect x="208" y="84" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="93" width="11.2" height="7" rx="2" fill="#FDF1F3" stroke="#D6455D" opacity="1"/><rect x="208" y="93" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="102" width="11.2" height="7" rx="2" fill="#FDF1F3" stroke="#D6455D" opacity="1"/><rect x="208" y="102" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="111" width="11.2" height="7" rx="2" fill="#FDF1F3" stroke="#D6455D" opacity="1"/><rect x="208" y="111" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="120" width="11.2" height="7" rx="2" fill="#FDF1F3" stroke="#D6455D" opacity="1"/><rect x="208" y="120" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/><rect x="120" y="129" width="11.2" height="7" rx="2" fill="#FDF1F3" stroke="#D6455D" opacity="1"/><rect x="208" y="129" width="86" height="7" rx="2" fill="#3D4A8C" stroke="none" opacity="0.75"/>
<text x="282" y="60" font-size="10.5" fill="#D6455D">일부가 429 → 재시도 대기</text>
<text x="20" y="150" font-size="11.5" font-weight="700" fill="#166B3A">max_concurrency=4 — 4 개씩</text>
<rect x="120" y="160" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="120" y="165.5" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="120" y="171" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="120" y="176.5" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="208" y="182" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="208" y="187.5" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="208" y="193" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="208" y="198.5" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="296" y="204" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="296" y="209.5" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="296" y="215" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/><rect x="296" y="220.5" width="86" height="7" rx="2" fill="#1F8A4C" stroke="none" opacity="0.75"/>
<text x="392" y="190" font-size="10.5" fill="#166B3A">한도 안에서 일정하게</text>
<text x="340" y="254" text-anchor="middle" font-size="10.5" fill="#5E6B78">가로 = 시간 · 빨강 = rate limit 거절 (개념도) — 동시 요청 수는 계정의 분당 요청·토큰 한도에 맞춘다</text>
</svg>
<figcaption>batch 의 동시성 제어. batch 는 입력들을 병렬로 호출하므로, 제한 없이 수백 개를 넣으면 계정의 요청·토큰 한도를 한순간에 넘어 429 오류와 재시도 대기가 쌓인다. max_concurrency 로 동시에 날아가는 요청 수를 묶어 두면 한도 안에서 꾸준히 처리되어 전체 완료 시간도 오히려 짧아지는 경우가 많다.</figcaption>
</figure>

## 9. 에러 처리

```python
import anthropic

try:
    resp = llm.invoke(messages)
except anthropic.RateLimitError:
    ...          # 재시도 (SDK가 기본 2회 자동 재시도)
except anthropic.BadRequestError as e:
    ...          # 400 — temperature, 잘못된 모델 ID, max_tokens 초과 등
except anthropic.APIStatusError as e:
    print(e.status_code, e.message)
```

LangChain은 재시도를 선언적으로 붙일 수도 있다.

```python
robust = llm.with_retry(stop_after_attempt=3)
safe = llm.with_fallbacks([ChatAnthropic(model="claude-sonnet-5")])
```

## 정리

- LangChain은 **호출기가 아니라 조립기**다. 부품 3개 이상일 때 쓴다
- 모델 ID는 **`claude-opus-5`** — 날짜 접미사 없음
- **`temperature` 는 최신 모델에서 400** — 형식은 구조화 출력, 깊이는 `effort`
- 템플릿 안의 리터럴 중괄호는 **`{{ }}`**
- `|` 로 잇고, `invoke`/`batch`/`stream` 은 공짜로 따라온다
- **`usage_metadata` 를 습관적으로 확인**한다
- 대화는 매 턴 전체 이력을 재전송한다 — 20 턴이면 한 번에 6,150 토큰, 누적은 **턴 수의 제곱**으로 늘어난다.
- RAG 한 건 비용의 약 2/3 는 입력(시스템 프롬프트·문서)이다 — k 와 캐싱이 첫 번째 레버.
