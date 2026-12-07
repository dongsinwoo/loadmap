---
id: lc-lcel
title: "LCEL — 파이프로 조립하는 실행 그래프"
level: core
minutes: 33
tags: ["LCEL", "Runnable", "병렬"]
prereq: [lc-model-prompt]
summary: "passthrough, parallel, lambda, 분기, 그리고 디버깅"
---

> **LCEL(LangChain Expression Language)** 은 `|` 로 부품을 잇는 문법이다. 단순한 문법 설탕처럼 보이지만, 이렇게 조립하면 **스트리밍·병렬·비동기·재시도·추적이 전부 공짜로 따라온다.** 직접 함수를 이어 붙이면 그 하나하나를 손으로 구현해야 한다.

## 1. Runnable — 모든 부품의 공통 규격

LangChain의 모든 부품은 `Runnable` 이다. 규격은 이것뿐이다.

```
invoke(input) -> output
batch([input]) -> [output]
stream(input) -> Iterator[chunk]
+ 비동기 3종 (ainvoke, abatch, astream)
```

`prompt | llm | parser` 가 되는 이유는 셋 다 Runnable이고, `|` 가 이들을 하나의 큰 Runnable로 합치기 때문이다. **합친 결과도 Runnable** 이므로 계속 이어 붙일 수 있다.

## 2. 입력을 갈라 보내기 — RunnablePassthrough

체인 중간에서 "원본 입력도 그대로 뒤로 넘기고 싶다"는 상황이 계속 나온다.

```python
from langchain_core.runnables import RunnablePassthrough

chain = (
    {"context": retriever, "question": RunnablePassthrough()}
    | prompt
    | llm
    | StrOutputParser()
)

chain.invoke("DMA 는 왜 필요한가?")
```

**딕셔너리 리터럴이 자동으로 `RunnableParallel` 로 변환된다.** 위 코드가 하는 일:

1. 입력 문자열 `"DMA 는 왜 필요한가?"` 를 **두 갈래로 복사**
2. 한쪽은 `retriever` 에 넣어 문서를 검색 → `context`
3. 다른 쪽은 `RunnablePassthrough` 로 그대로 통과 → `question`
4. 두 결과를 `{"context": ..., "question": ...}` 딕셔너리로 합쳐 `prompt` 에 전달

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lb1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="85" width="140" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="107" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">"DMA 는 왜 필요한가?"</text><text x="90" y="122" text-anchor="middle" font-size="10" fill="#22303C">입력 str</text>
<rect x="220" y="30" width="130" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="285" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">retriever</text><text x="285" y="65" text-anchor="middle" font-size="10" fill="#3D4A8C">문서 4건</text><rect x="220" y="140" width="130" height="46" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="285" y="160" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">RunnablePassthrough</text><text x="285" y="175" text-anchor="middle" font-size="10" fill="#22303C">그대로 통과</text>
<rect x="400" y="80" width="130" height="60" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="465" y="107" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">{context, question}</text><text x="465" y="122" text-anchor="middle" font-size="10" fill="#8A4B12">dict 로 합침</text><rect x="570" y="85" width="90" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="615" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">prompt | llm</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#lb1)"><path d="M160,100 L218,56"/><path d="M160,120 L218,160"/><path d="M350,53 L398,100"/><path d="M350,163 L398,122"/><path d="M530,110 H568"/></g>
<text x="285" y="112" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">두 갈래가 병렬로</text>
<text x="340" y="212" text-anchor="middle" font-size="10.5" fill="#5E6B78">{"context": retriever, "question": RunnablePassthrough()} — 딕셔너리 리터럴이 RunnableParallel 로 변환된다</text>
</svg>
<figcaption>RAG 체인 첫 단계의 데이터 흐름. 입력 문자열 하나가 두 갈래로 복사되어, 한쪽은 검색기를 거쳐 문서 목록이 되고 다른 쪽은 손대지 않고 그대로 지나간다. 두 결과가 키 이름대로 딕셔너리로 묶여 프롬프트의 {context}, {question} 자리에 들어간다. 갈래들은 동시에 실행되므로 검색이 여러 개여도 가장 느린 것만큼만 걸린다.</figcaption>
</figure>

**두 갈래는 병렬로 실행된다.** 이것이 LCEL의 실질적 이점이다.

### 기존 딕셔너리에 키 추가

```python
chain = RunnablePassthrough.assign(
    context=lambda x: retriever.invoke(x["question"])
) | prompt | llm
```

`assign` 은 **입력 딕셔너리를 유지한 채 키를 덧붙인다.** 위 체인의 프롬프트는 `question` 과 `context` 를 모두 받는다.

## 3. RunnableParallel — 여러 결과를 한 번에

```python
from langchain_core.runnables import RunnableParallel

analyzer = RunnableParallel(
    summary=summary_chain,
    keywords=keyword_chain,
    sentiment=sentiment_chain,
)

result = analyzer.invoke(document)
# {"summary": "...", "keywords": [...], "sentiment": "positive"}
```

세 체인이 **동시에** 호출된다. 순차로 하면 3초 걸릴 것이 1초에 끝난다. 순차 코드로 짰다가 병렬로 바꾸려면 `asyncio.gather` 를 직접 써야 하는데, LCEL은 선언만으로 해결한다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="44" font-size="11.5" font-weight="700" fill="#D6455D">순차 호출</text><rect x="170" y="22" width="152" height="18" rx="3" fill="#D6455D" opacity="0.7"/><text x="247" y="35" text-anchor="middle" font-size="10" fill="#FFF">요약</text><rect x="324" y="22" width="123.99999999999999" height="18" rx="3" fill="#D6455D" opacity="0.7"/><text x="387" y="35" text-anchor="middle" font-size="10" fill="#FFF">키워드</text><rect x="450" y="22" width="138" height="18" rx="3" fill="#D6455D" opacity="0.7"/><text x="520" y="35" text-anchor="middle" font-size="10" fill="#FFF">감성</text><text x="598" y="35" font-size="11" font-weight="700" fill="#D6455D">3.0 초</text><text x="20" y="124" font-size="11.5" font-weight="700" fill="#1F8A4C">RunnableParallel</text><rect x="170" y="102" width="152" height="18" rx="3" fill="#1F8A4C" opacity="0.7"/><text x="247" y="115" text-anchor="middle" font-size="10" fill="#FFF">요약</text><rect x="170" y="122" width="124" height="18" rx="3" fill="#1F8A4C" opacity="0.7"/><text x="233" y="135" text-anchor="middle" font-size="10" fill="#FFF">키워드</text><rect x="170" y="142" width="138" height="18" rx="3" fill="#1F8A4C" opacity="0.7"/><text x="240" y="155" text-anchor="middle" font-size="10" fill="#FFF">감성</text><text x="332" y="115" font-size="11" font-weight="700" fill="#1F8A4C">1.1 초</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">전체 시간 = 순차면 합, 병렬이면 최댓값 (예시 지연시간) · 동시에 3 요청이 나가므로 rate limit 도 3 배로 쓴다</text>
</svg>
<figcaption>서로 의존하지 않는 LLM 호출 세 개를 순차로 부르면 지연시간이 더해지지만, RunnableParallel 로 묶으면 동시에 날아가 가장 느린 하나만큼만 걸린다. 사용자가 기다리는 시간이 곧 지연시간인 대화형 앱에서 가장 손쉬운 개선이다.</figcaption>
</figure>

> 단, **동시 호출은 rate limit을 함께 소모한다.** 병렬 폭이 커지면 429가 난다. 큰 팬아웃에는 `config={"max_concurrency": N}` 을 준다.

## 4. RunnableLambda — 평범한 함수 끼워넣기

```python
from langchain_core.runnables import RunnableLambda

def clean(text: str) -> str:
    return text.strip().replace("\n\n", "\n")

chain = prompt | llm | StrOutputParser() | RunnableLambda(clean)
```

체인 안에서는 **일반 함수도 `|` 로 자동 변환**된다.

```python
chain = prompt | llm | StrOutputParser() | clean     # 이것도 동작
```

> **명시적으로 `RunnableLambda` 로 감싸는 편이 낫다.** 자동 변환은 위치에 따라 동작하지 않는 경우가 있고(체인 맨 앞), 무엇보다 `.with_config(run_name="clean")` 같은 옵션을 붙일 수 있어 추적 화면에서 이름이 제대로 나온다.

**함수는 인자를 하나만 받아야 한다.** 여러 값이 필요하면 딕셔너리로 받는다.

```python
def combine(x: dict) -> str:
    return f"{x['a']} / {x['b']}"
```

## 5. 분기 — RunnableBranch

입력에 따라 다른 체인을 태운다.

```python
from langchain_core.runnables import RunnableBranch

branch = RunnableBranch(
    (lambda x: "코드" in x["question"], code_chain),
    (lambda x: "번역" in x["question"], translate_chain),
    default_chain,          # 마지막 인자는 기본값
)
```

키워드 매칭이 조잡하다면 **분류를 LLM에게 맡긴다** (라우팅 패턴).

```python
router = classify_prompt | llm | StrOutputParser()

def route(x):
    kind = x["kind"].strip().lower()
    return {"code": code_chain, "translate": translate_chain}.get(kind, default_chain)

chain = RunnablePassthrough.assign(kind=router) | RunnableLambda(route)
```

> **라우팅은 비용 최적화의 핵심 도구다.** 간단한 질문은 Haiku로, 어려운 질문만 Opus로 보내면 품질 손실 없이 비용이 크게 준다. 분류 자체도 Haiku로 하면 거의 공짜다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lb2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="90" width="110" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="75" y="116" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">질문</text><rect x="160" y="90" width="120" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="220" y="109" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">분류기</text><text x="220" y="124" text-anchor="middle" font-size="10" fill="#166B3A">Haiku · 소량 토큰</text>
<path d="M280,112 L338,50" stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#lb2)"/><rect x="340" y="30" width="150" height="40" rx="6" fill="#FFF" stroke="#1F8A4C"/><text x="415" y="47" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F8A4C">간단 (인사·사실 조회)</text><text x="415" y="62" text-anchor="middle" font-size="10" fill="#22303C">60% → Haiku (단가 1)</text><path d="M280,112 L338,110" stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#lb2)"/><rect x="340" y="90" width="150" height="40" rx="6" fill="#FFF" stroke="#B7791F"/><text x="415" y="107" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B7791F">보통</text><text x="415" y="122" text-anchor="middle" font-size="10" fill="#22303C">30% → Sonnet (단가 3)</text><path d="M280,112 L338,170" stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#lb2)"/><rect x="340" y="150" width="150" height="40" rx="6" fill="#FFF" stroke="#D6455D"/><text x="415" y="167" text-anchor="middle" font-size="10.5" font-weight="700" fill="#D6455D">어려움 (분석·코딩)</text><text x="415" y="182" text-anchor="middle" font-size="10" fill="#22303C">10% → Opus (단가 5)</text>
<path d="M130,112 H158" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lb2)"/>
<g font-size="11"><text x="520" y="70" fill="#D6455D" font-weight="700">전부 Opus: 단가 5</text><text x="520" y="100" fill="#166B3A" font-weight="700">라우팅: 2.2</text><text x="520" y="118" fill="#5E6B78" font-size="10">(분류 비용 0.2 포함)</text><text x="520" y="150" fill="#166B3A" font-weight="700">약 56% 절감</text></g>
<text x="340" y="212" text-anchor="middle" font-size="10" fill="#5E6B78">단가 = 입력 $/1M 기준 상대값(1·3·5), 질문 분포는 예시 · 품질은 분류 정확도와 "어려움"을 놓치지 않는지로 재야 한다</text>
</svg>
<figcaption>라우팅의 비용 효과(예시 분포). 대부분의 질문이 간단하다면, 싼 모델로 먼저 난이도를 분류해 어려운 것만 비싼 모델로 보내도 전체 품질은 거의 그대로 유지하면서 평균 단가를 크게 낮출 수 있다. 위험은 어려운 질문을 "간단"으로 잘못 분류하는 쪽이므로, 경계가 애매하면 위쪽 모델로 보내는 편향을 주는 것이 안전하다.</figcaption>
</figure>

## 6. 설정 주입 — 런타임에 모델 바꾸기

```python
from langchain_core.runnables import ConfigurableField

llm = ChatAnthropic(model="claude-opus-5", max_tokens=4096).configurable_fields(
    model=ConfigurableField(id="model", name="Model")
)

chain = prompt | llm | StrOutputParser()

chain.invoke(x)                                                     # opus-5
chain.invoke(x, config={"configurable": {"model": "claude-haiku-4-5"}})  # haiku
```

체인을 다시 만들지 않고 같은 체인에 다른 설정을 주입한다. A/B 테스트와 모델 비교에 유용하다.

## 7. 재시도와 폴백

```python
chain = (prompt | llm | parser).with_retry(
    stop_after_attempt=3,
    wait_exponential_jitter=True,
)

safe = primary_chain.with_fallbacks([backup_chain])
```

**폴백은 예외가 났을 때만 발동한다.** 결과가 마음에 안 든다고 발동하지 않는다. "JSON 파싱 실패 시 재시도"를 원하면 파서 단계에서 예외가 나야 하므로, 파서까지 포함한 체인에 `with_retry` 를 건다.

## 8. 디버깅 — 체인은 블랙박스가 되기 쉽다

LCEL의 최대 단점은 **중간에 print를 넣을 곳이 없다**는 것이다. 세 가지 방법이 있다.

### ① 중간 지점을 함수로 관통시키기

```python
def peek(x, label=""):
    print(f"[{label}] {x}")
    return x

chain = prompt | RunnableLambda(lambda x: peek(x, "프롬프트 결과")) | llm
```

### ② 부분 체인만 실행

```python
partial = {"context": retriever, "question": RunnablePassthrough()} | prompt
print(partial.invoke("질문"))     # 프롬프트까지만 확인
```

**LCEL의 진짜 장점이 여기서 나온다.** 파이프의 어느 지점에서든 잘라서 그것만 `invoke` 할 수 있다. 함수로 짰다면 불가능하다.

### ③ 이벤트 스트림 — 실행 과정 관찰

```python
async for event in chain.astream_events({"question": "..."}, version="v2"):
    if event["event"] == "on_chat_model_stream":
        print(event["data"]["chunk"].content, end="")
    elif event["event"] == "on_retriever_end":
        print(f"\n[검색 {len(event['data']['output'])}건]")
```

각 부품의 시작/끝/스트림 이벤트를 전부 받아볼 수 있다. **웹 UI에서 "검색 중… → 생성 중…" 같은 진행 표시**를 만들 때 이걸 쓴다.

### ④ 추적 도구

```bash
export LANGCHAIN_TRACING_V2=true
export LANGCHAIN_API_KEY=...
```

각 단계의 입출력·토큰·지연시간을 웹에서 본다. 체인이 다섯 단계를 넘으면 사실상 필수다.

## 9. 스트리밍이 끊기는 지점

```python
chain = prompt | llm | StrOutputParser()          # ○ 스트리밍됨
chain = prompt | llm | RunnableLambda(some_func)  # ✗ 여기서 막힌다
```

**일반 함수는 입력이 전부 모여야 실행된다.** 그래서 체인 중간에 `RunnableLambda` 를 넣으면 그 지점에서 스트리밍이 버퍼링으로 바뀐다. 사용자에게 토큰이 한 번에 몰려 나온다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lb3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="20" y="24" font-size="11" font-weight="700" fill="#166B3A">prompt | llm | StrOutputParser()</text><rect x="20" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="44" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="68" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="92" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="116" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="140" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="164" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="188" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="212" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="236" y="34" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><path d="M270,41 H568" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lb3)"/><text x="580" y="45" font-size="10.5" fill="#166B3A">토큰마다 화면에</text><text x="20" y="104" font-size="11" font-weight="700" fill="#D6455D">… | RunnableLambda(clean)  (일반 함수)</text><rect x="20" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="44" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="68" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="92" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="116" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="140" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="164" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="188" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="212" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><rect x="236" y="114" width="20" height="14" rx="2" fill="#3D4A8C" opacity="0.7"/><path d="M270,121 H318" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lb3)"/><rect x="320" y="108" width="100" height="26" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="370" y="125" text-anchor="middle" font-size="10.5" fill="#D6455D">다 모일 때까지 대기</text><path d="M420,121 H468" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lb3)"/><rect x="470" y="112" width="190" height="18" rx="3" fill="#3D4A8C" opacity="0.7"/><text x="565" y="125" text-anchor="middle" font-size="10" fill="#FFF">한 번에 전부</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">해결: 후처리를 체인 밖(스트림 소비 쪽)으로 빼거나, 청크를 받아 yield 하는 제너레이터 함수로 바꾼다</text>
</svg>
<figcaption>스트리밍이 끊기는 지점. 모델과 파서는 토큰이 나오는 대로 다음 단계에 넘기지만, 평범한 함수는 입력 전체를 하나의 값으로 받아야 실행되므로 앞쪽 스트림을 끝까지 모아 둔다. 그 뒤의 사용자는 처음 토큰을 보기까지 전체 생성 시간을 기다려야 한다 — 체감 응답 속도가 크게 나빠진다.</figcaption>
</figure>

> 스트리밍이 중요한 UI라면 **후처리 함수를 체인 밖으로 빼서** 스트림을 소비하는 쪽에서 처리한다. 또는 제너레이터 함수를 쓰면 스트리밍을 유지할 수 있다.

```python
def upper_stream(chunks):
    for c in chunks:
        yield c.upper()          # 제너레이터는 스트리밍 유지
chain = prompt | llm | StrOutputParser() | RunnableLambda(upper_stream)
```

## 정리

- 모든 부품이 **Runnable** — `invoke`/`batch`/`stream` 이 공짜로 따라온다
- 딕셔너리 리터럴은 **자동 병렬**, `assign` 은 키 추가
- **라우팅으로 쉬운 질문은 싼 모델**에 보낸다
- 디버깅은 **부분 체인 `invoke`** 와 `astream_events`
- 중간의 일반 함수는 **스트리밍을 끊는다**
- 독립 호출 세 개를 병렬로 묶으면 지연시간이 합(3.0초)에서 **최댓값(1.1초)** 이 된다.
- 질문의 60% 가 간단하다면 라우팅으로 평균 단가를 약 **56%** 줄일 수 있다(예시 분포).
