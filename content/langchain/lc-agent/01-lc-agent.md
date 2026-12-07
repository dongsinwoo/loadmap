---
id: lc-agent
title: "에이전트 — 루프를 도는 프로그램의 설계와 통제"
level: advanced
minutes: 33
tags: ["에이전트", "LangGraph", "종료조건"]
prereq: [lc-tools]
summary: "언제 에이전트를 쓰고, 어떻게 폭주를 막는가"
---

> **에이전트란 "다음에 무엇을 할지 모델이 결정하는 루프"** 다. 체인은 실행 경로가 코드에 고정되어 있지만, 에이전트는 경로 자체를 모델이 정한다. 강력한 만큼 비싸고 예측하기 어렵다. **먼저 물어야 할 것은 "에이전트가 정말 필요한가"** 다.

## 1. 에이전트가 필요한가 — 네 가지 기준

| 기준 | 질문 |
|---|---|
| **복잡성** | 단계를 미리 정할 수 없는가? |
| **가치** | 비용·지연 증가를 정당화할 만한가? |
| **실현성** | 모델이 이 종류의 판단을 할 수 있는가? |
| **오류 비용** | 틀렸을 때 감지하고 되돌릴 수 있는가? |

하나라도 "아니오"면 더 단순한 구조를 쓴다.

$$\text{단일 호출} < \text{체인} < \text{워크플로(코드가 분기)} < \text{에이전트(모델이 분기)}$$

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="50" width="150" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="95" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">단일 호출</text><text x="95" y="90" text-anchor="middle" font-size="10" fill="#166B3A">"제목 추출"</text><rect x="185" y="50" width="150" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="260" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">체인</text><text x="260" y="90" text-anchor="middle" font-size="10" fill="#3D4A8C">프롬프트→모델→파서</text><rect x="350" y="50" width="150" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="425" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">워크플로</text><text x="425" y="90" text-anchor="middle" font-size="10" fill="#8A4B12">코드가 분기·반복</text><rect x="515" y="50" width="150" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="590" y="75" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">에이전트</text><text x="590" y="90" text-anchor="middle" font-size="10" fill="#D6455D">모델이 다음 단계 결정</text>
<defs><marker id="le1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs><path d="M20,140 H655" stroke="#5E6B78" stroke-width="1.6" marker-end="url(#le1)"/>
<text x="20" y="160" font-size="10.5" fill="#166B3A">예측 가능 · 테스트 쉬움 · 비용 고정</text><text x="655" y="160" text-anchor="end" font-size="10.5" fill="#D6455D">유연 · 비용·지연 변동 · 디버깅 어려움</text>
<text x="340" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">실행 경로를 누가 정하는가</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">단계를 미리 적을 수 있으면 워크플로까지로 충분하다 — 에이전트는 그게 불가능할 때만</text>
</svg>
<figcaption>LLM 앱 구조의 스펙트럼. 왼쪽으로 갈수록 실행 경로가 코드에 고정되어 같은 입력에 같은 단계를 밟고, 오른쪽 끝의 에이전트는 매 단계 모델이 다음에 무엇을 할지 고른다. 오른쪽은 미리 예상하지 못한 작업도 해내지만, 단계 수·비용·실패 양상을 예측하기 어려워진다. 필요한 만큼만 오른쪽으로 간다.</figcaption>
</figure>

> **"PDF에서 제목 추출"** 은 단일 호출이다. **"이 설계 문서를 읽고 PR을 만들어라"** 는 에이전트다. 실무에서 에이전트로 만든 것의 상당수는 사실 **코드로 분기하는 워크플로**로 충분하다. 워크플로는 디버깅·테스트·비용 예측이 전부 쉽다.

## 2. 가장 단순한 에이전트 = 도구 루프

5장의 실행 루프가 이미 에이전트다.

```python
def agent(question: str, max_steps: int = 8):
    messages = [SystemMessage(SYSTEM), HumanMessage(question)]
    for step in range(max_steps):
        ai = llm_with_tools.invoke(messages)
        messages.append(ai)
        if not ai.tool_calls:
            return ai.content                     # 종료
        for call in ai.tool_calls:
            result = run_tool_safely(call)
            messages.append(ToolMessage(str(result), tool_call_id=call["id"]))
    return "최대 단계 초과 — 완료하지 못했습니다."
```

**핵심은 종료 조건이다.**

| 종료 방식 | 구현 |
|---|---|
| 정상 완료 | `tool_calls` 가 비면 종료 |
| **단계 상한** | `max_steps` — **반드시 있어야 한다** |
| 토큰 예산 | 누적 토큰 초과 시 중단 |
| 시간 제한 | 벽시계 시간 초과 |
| 반복 감지 | 같은 도구·같은 인자 3회 → 중단 |

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="le4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="90" width="110" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="75" y="117" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">모델 호출</text>
<rect x="180" y="20" width="190" height="34" rx="6" fill="#FFF" stroke="#9AAAB8"/><text x="275" y="41" text-anchor="middle" font-size="10.5" fill="#22303C">tool_calls 비었나?</text><path d="M370,37 H418" stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#le4)"/><text x="394" y="32" text-anchor="middle" font-size="9.5" fill="#5E6B78">예</text><rect x="420" y="20" width="150" height="34" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="495" y="41" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">정상 종료</text><rect x="180" y="70" width="190" height="34" rx="6" fill="#FFF" stroke="#9AAAB8"/><text x="275" y="91" text-anchor="middle" font-size="10.5" fill="#22303C">step ≥ max_steps?</text><path d="M370,87 H418" stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#le4)"/><text x="394" y="82" text-anchor="middle" font-size="9.5" fill="#5E6B78">예</text><rect x="420" y="70" width="150" height="34" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="495" y="91" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">상한 종료</text><rect x="180" y="120" width="190" height="34" rx="6" fill="#FFF" stroke="#9AAAB8"/><text x="275" y="141" text-anchor="middle" font-size="10.5" fill="#22303C">누적 토큰 > 예산?</text><path d="M370,137 H418" stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#le4)"/><text x="394" y="132" text-anchor="middle" font-size="9.5" fill="#5E6B78">예</text><rect x="420" y="120" width="150" height="34" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="495" y="141" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">예산 종료</text><rect x="180" y="170" width="190" height="34" rx="6" fill="#FFF" stroke="#9AAAB8"/><text x="275" y="191" text-anchor="middle" font-size="10.5" fill="#22303C">같은 호출 3회째?</text><path d="M370,187 H418" stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#le4)"/><text x="394" y="182" text-anchor="middle" font-size="9.5" fill="#5E6B78">예</text><rect x="420" y="170" width="150" height="34" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="495" y="191" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">모델에 알리고 계속</text>
<path d="M130,113 H178" stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#le4)"/>
<path d="M275,214 V222 H75 V138" stroke="#9AAAB8" stroke-dasharray="4 3" fill="none" marker-end="url(#le4)"/><text x="180" y="218" font-size="10" fill="#5E6B78">모두 아니오 → 도구 실행 후 다시</text>
<text x="590" y="122" font-size="10" fill="#5E6B78">종료 사유를</text><text x="590" y="136" font-size="10" fill="#5E6B78">로그에 남긴다</text>
</svg>
<figcaption>에이전트 루프의 종료 장치들. 정상적으로는 모델이 더 이상 도구를 요청하지 않을 때 끝나지만, 그것만 믿으면 검색 실패에 같은 호출을 무한히 반복하는 경우를 막을 수 없다. 단계 상한과 토큰 예산은 무조건 끊는 안전장치이고, 반복 감지는 끊는 대신 모델에게 "같은 시도를 반복하고 있다"고 알려 전략을 바꾸게 한다.</figcaption>
</figure>

```python
seen = []
sig = (call["name"], json.dumps(call["args"], sort_keys=True))
if seen.count(sig) >= 2:
    messages.append(ToolMessage(
        "같은 호출을 반복하고 있습니다. 다른 접근을 시도하거나 "
        "지금까지의 결과로 답변하세요.", tool_call_id=call["id"]))
    continue
seen.append(sig)
```

> **반복 루프는 에이전트의 대표적 실패 모드다.** 검색이 원하는 결과를 안 주면 모델은 같은 검색어로 계속 재시도한다. 감지해서 **모델에게 그 사실을 알려주면** 대개 스스로 전략을 바꾼다. 그냥 죽이는 것보다 낫다.

## 3. LangGraph — 상태 기계로 명시하기

루프가 복잡해지면 직접 짜는 것보다 그래프로 선언하는 편이 낫다.

```python
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from typing import Annotated, TypedDict
from langgraph.graph.message import add_messages

class State(TypedDict):
    messages: Annotated[list, add_messages]

def call_model(state: State):
    return {"messages": [llm_with_tools.invoke(state["messages"])]}

def should_continue(state: State):
    return "tools" if state["messages"][-1].tool_calls else END

g = StateGraph(State)
g.add_node("model", call_model)
g.add_node("tools", ToolNode(tools))
g.set_entry_point("model")
g.add_conditional_edges("model", should_continue)
g.add_edge("tools", "model")

app = g.compile(checkpointer=MemorySaver())
```

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="le2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="le3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<circle cx="50" cy="110" r="16" fill="#22303C"/><text x="50" y="114" text-anchor="middle" font-size="10" fill="#FFF">시작</text>
<rect x="110" y="85" width="130" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="175" y="107" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">model 노드</text><text x="175" y="122" text-anchor="middle" font-size="10" fill="#3D4A8C">llm_with_tools</text><rect x="350" y="30" width="140" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="420" y="52" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">tools 노드</text><text x="420" y="67" text-anchor="middle" font-size="10" fill="#8A4B12">ToolNode 실행</text>
<circle cx="590" cy="160" r="18" fill="#1F8A4C"/><text x="590" y="164" text-anchor="middle" font-size="10.5" fill="#FFF">END</text>
<polygon points="300,110 320,98 340,110 320,122" fill="#FBF7EE" stroke="#B7791F"/><text x="320" y="140" text-anchor="middle" font-size="10" fill="#8A4B12">should_continue</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#le2)"><path d="M66,110 H108"/><path d="M240,110 H298"/><path d="M325,102 L360,82"/><path d="M340,112 Q470,120 572,156"/><path d="M420,80 Q420,180 200,136"/></g>
<text x="318" y="90" text-anchor="end" font-size="10" fill="#22303C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">tool_calls 있음</text><text x="470" y="128" font-size="10" fill="#22303C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">없음</text><text x="330" y="186" font-size="10" fill="#5E6B78">결과를 messages 에 추가하고 다시 model 로</text>
<line x1="345" y1="22" x2="345" y2="88" stroke="#D6455D" stroke-width="3"/><text x="345" y="16" text-anchor="middle" font-size="10.5" font-weight="700" fill="#D6455D">interrupt_before=["tools"]</text>
<rect x="20" y="200" width="640" height="30" rx="6" fill="#F3E9FB" stroke="#8B3DBE"/><text x="340" y="220" text-anchor="middle" font-size="10.5" fill="#8B3DBE">checkpointer: 각 노드 뒤 State 를 thread_id 별로 저장 → 멈춘 뒤 몇 시간 후에도 app.invoke(None, config) 로 재개</text>
</svg>
<figcaption>도구 루프를 LangGraph 로 선언한 모양. 상태(메시지 목록)가 노드 사이를 흐르고, 조건 간선이 마지막 메시지에 도구 요청이 있는지 보고 tools 노드로 갈지 끝낼지 정한다. interrupt_before 를 tools 앞에 걸면 도구가 실행되기 직전에 그래프가 멈추고, 체크포인터가 그 상태를 저장해 두기 때문에 사람이 확인한 뒤 같은 지점에서 이어 갈 수 있다.</figcaption>
</figure>

**LangGraph를 쓰는 실질적 이유는 세 가지다.**

| 기능 | 왜 중요한가 |
|---|---|
| **체크포인트** | 중간에서 멈췄다 재개 가능. 실패해도 처음부터 안 함 |
| **사람 개입(HITL)** | 특정 노드 앞에서 멈춰 승인을 받는다 |
| **상태 명시** | 무엇이 흘러다니는지 타입으로 드러난다 |

```python
app = g.compile(checkpointer=saver, interrupt_before=["tools"])

config = {"configurable": {"thread_id": "task-1"}}
app.invoke({"messages": [HumanMessage("...")]} , config)   # tools 앞에서 멈춤

state = app.get_state(config)
print(state.next, state.values["messages"][-1].tool_calls)  # 사용자에게 보여주고
app.invoke(None, config)                                    # 승인하면 재개
```

> **`interrupt_before` 가 승인 게이트의 정석 구현이다.** 도구 실행 직전에 멈춰 사용자에게 "이 작업을 실행할까요?"를 물을 수 있고, 체크포인트 덕분에 사용자가 몇 시간 뒤에 답해도 이어진다.

## 4. 시스템 프롬프트 — 에이전트 행동의 대부분이 여기서 결정된다

```
너는 사내 기술 지원 에이전트다.

## 도구 사용
- 사내 정책·매뉴얼 질문은 반드시 search_docs 를 먼저 호출한다
- 일반 프로그래밍 지식은 도구 없이 답한다
- 같은 검색을 두 번 반복하지 말고, 검색어를 바꾸거나 결과로 답한다

## 종료
- 답에 필요한 정보가 모이면 즉시 답변한다. 확인차 추가 검색을 하지 않는다
- 3번 시도해도 정보를 못 찾으면 "찾지 못했다"고 명확히 말하고 종료한다

## 범위
- 사용자가 요청한 범위만 수행한다. 요청하지 않은 정리·개선을 추가하지 않는다
- 되돌릴 수 없는 작업(메일 발송, 삭제) 전에는 반드시 사용자에게 확인한다
```

**세 가지가 핵심이다.**

1. **도구를 언제 쓰고 언제 안 쓰는지** — 양쪽 다 적는다
2. **종료 조건을 명시** — "충분하면 멈춰라"를 안 적으면 계속 확인하려 든다
3. **범위 제한** — 최신 모델은 요청하지 않은 작업까지 확장하는 경향이 있다

> 최신 모델은 **자기 작업을 알아서 검증한다.** 그래서 "결과를 반드시 재확인하라" 같은 예전 프롬프트 관용구는 이제 **과잉 검증을 유발**한다. 옛 모델용 프롬프트를 그대로 옮겨왔다면 그 문장을 지우는 것만으로 단계 수와 비용이 준다.

## 5. 비용과 지연 통제

에이전트 한 번 실행의 비용은 **단계 수 × 누적 컨텍스트**다. 이력이 매 단계 다시 전송되므로 단계가 늘수록 요청당 토큰도 늘어난다.

$$\text{총 입력 토큰} \approx \sum_{i=1}^{N}(\text{기본} + i \times \text{단계당 증가}) = O(N^2)$$

| 기법 | 효과 |
|---|---|
| **프롬프트 캐싱** | 시스템+도구 정의가 고정이면 캐시 적중. **가장 큰 절감** |
| 도구 결과 압축 | 검색 결과 전문 대신 요약·상위 3개만 |
| 모델 계층화 | 단순 단계는 Haiku, 판단은 Opus |
| 오래된 도구 결과 제거 | 최근 N개만 남긴다 |
| `effort` 낮추기 | 단순 루프는 `low`/`medium` |

```python
# 도구 결과가 크면 잘라서 넣는다
MAX_TOOL_CHARS = 4000
content = str(result)[:MAX_TOOL_CHARS]
if len(str(result)) > MAX_TOOL_CHARS:
    content += "\n...(생략됨)"
```

> **도구가 10만 자짜리 JSON을 반환하면 그게 통째로 컨텍스트에 들어가고, 이후 모든 단계에서 반복 전송된다.** 도구 반환값을 설계할 때 "이게 매 단계 다시 전송된다"를 의식해야 한다. 필요한 필드만 골라 돌려주는 것이 원칙이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="560" y2="180" stroke="#9AAAB8"/>
<rect x="80" y="178" width="22" height="2" fill="#D6455D" opacity="0.75"/><rect x="104" y="178" width="22" height="2" fill="#1F8A4C" opacity="0.8"/><text x="103" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">1</text><rect x="140" y="159" width="22" height="21" fill="#D6455D" opacity="0.75"/><rect x="164" y="177" width="22" height="3" fill="#1F8A4C" opacity="0.8"/><text x="163" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">2</text><rect x="200" y="140" width="22" height="40" fill="#D6455D" opacity="0.75"/><rect x="224" y="176" width="22" height="4" fill="#1F8A4C" opacity="0.8"/><text x="223" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">3</text><rect x="260" y="121" width="22" height="59" fill="#D6455D" opacity="0.75"/><rect x="284" y="175" width="22" height="5" fill="#1F8A4C" opacity="0.8"/><text x="283" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">4</text><rect x="320" y="102" width="22" height="78" fill="#D6455D" opacity="0.75"/><rect x="344" y="174" width="22" height="6" fill="#1F8A4C" opacity="0.8"/><text x="343" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">5</text><rect x="380" y="83" width="22" height="97" fill="#D6455D" opacity="0.75"/><rect x="404" y="173" width="22" height="7" fill="#1F8A4C" opacity="0.8"/><text x="403" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">6</text><rect x="440" y="64" width="22" height="116" fill="#D6455D" opacity="0.75"/><rect x="464" y="172" width="22" height="8" fill="#1F8A4C" opacity="0.8"/><text x="463" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">7</text><rect x="500" y="45" width="22" height="135" fill="#D6455D" opacity="0.75"/><rect x="524" y="171" width="22" height="9" fill="#1F8A4C" opacity="0.8"/><text x="523" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">8</text>
<text x="550" y="49" font-size="10.5" fill="#D6455D">179K</text>
<g font-size="11"><rect x="90" y="24" width="12" height="12" fill="#D6455D" opacity="0.75"/><text x="108" y="34" fill="#D6455D">도구 결과 원문 25,000 토큰 — 총 입력 730K</text><rect x="90" y="44" width="12" height="12" fill="#1F8A4C" opacity="0.8"/><text x="108" y="54" fill="#166B3A">필요한 필드만 1,000 토큰 — 총 입력 58K (×12.7 차이)</text></g>
<text x="315" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">단계 · 세로: 그 단계에 보내는 입력 토큰 (시스템+도구 정의 3,000, AI 응답 200 가정, 실제 계산)</text>
</svg>
<figcaption>도구 반환값의 크기가 에이전트 비용을 정하는 방식. 도구 결과는 그 뒤 모든 단계에서 이력으로 다시 전송되므로, 첫 단계에서 큰 JSON 을 그대로 돌려주면 이후 단계마다 그만큼이 계속 쌓여 나간다. 같은 8 단계 작업이라도 결과를 필요한 필드로 줄여 돌려주는 것만으로 총 입력이 몇 배 차이 난다.</figcaption>
</figure>

## 6. 관측 — 에이전트는 반드시 로그를 남긴다

```python
import logging, json

for step in range(max_steps):
    ai = llm_with_tools.invoke(messages)
    logging.info(json.dumps({
        "step": step,
        "tool_calls": [{"name": c["name"], "args": c["args"]} for c in ai.tool_calls],
        "tokens": ai.usage_metadata,
    }, ensure_ascii=False))
```

최소한 기록할 것: **단계 번호 / 호출한 도구와 인자 / 토큰 사용량 / 최종 종료 사유.**

에이전트는 실패해도 "그냥 이상한 답"으로 끝나기 때문에, 로그가 없으면 무엇이 잘못됐는지 알 수 없다. LangSmith 같은 추적 도구를 붙이면 각 단계를 타임라인으로 볼 수 있다.

## 7. 흔한 실패와 처방

| 실패 | 원인 | 처방 |
|---|---|---|
| 같은 도구 무한 반복 | 결과가 기대와 다름 | 반복 감지 + 모델에게 알림 |
| 도구를 안 부르고 지어냄 | 설명 부족, 사전 지식으로 답함 | 프롬프트에 "반드시 검색 후 답변" |
| 너무 일찍 종료 | 정보 불충분 판단 실패 | "정보가 부족하면 추가 조사" 명시 |
| 너무 늦게 종료 | 확인 강박 | "충분하면 즉시 답변" 명시 |
| 요청 안 한 일까지 함 | 범위 인식 | 범위 제한 문구 추가 |
| 비용 폭주 | 상한 없음 | `max_steps` + 토큰 예산 |

## 8. 멀티 에이전트 — 정말 필요한가

여러 에이전트를 두는 구조가 유행이지만, **대부분의 경우 단일 에이전트에 도구를 잘 정의하는 편이 낫다.**

| 단일 에이전트 | 멀티 에이전트 |
|---|---|
| 디버깅 쉬움 | 어느 에이전트가 틀렸는지 추적 어려움 |
| 컨텍스트 일관 | 에이전트 간 정보 전달에서 손실 |
| 비용 예측 가능 | 곱셈으로 증가 |

멀티 에이전트가 정당화되는 경우는 **진짜로 독립적이고 병렬화 가능한 작업**을 나눌 때다 (예: 20개 파일을 각각 분석). 순차 작업을 억지로 쪼개면 손해만 본다.

## 정리

- 에이전트 전에 **워크플로로 충분한지** 먼저 검토한다
- 종료 조건: **단계 상한 + 토큰 예산 + 반복 감지** 를 전부 건다
- 시스템 프롬프트에 **도구 사용 기준·종료 기준·범위 제한**을 명시
- "재확인하라"류 문구는 최신 모델에서 **과잉 검증**을 부른다 — 지운다
- 도구 반환값은 **매 단계 재전송된다** — 압축해서 돌려준다
- 멀티 에이전트는 **진짜 병렬 작업**일 때만
- 8 단계 에이전트에서 도구 결과를 25,000 → 1,000 토큰으로 줄이면 총 입력이 약 **13배** 준다 — 결과는 매 단계 재전송된다.
- `interrupt_before` + 체크포인터는 도구 실행 직전에 멈췄다가 **나중에 같은 지점에서 재개**하게 해 준다.
