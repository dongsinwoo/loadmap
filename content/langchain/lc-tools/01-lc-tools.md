---
id: lc-tools
title: "도구 호출과 구조화 출력"
level: core
minutes: 33
tags: ["도구호출", "structured output", "스키마"]
prereq: [lc-lcel]
summary: "함수 스키마 정의, 실행 루프, JSON 강제"
---

> **도구 호출(tool use)** 은 모델이 함수를 직접 실행하는 게 아니다. 모델은 **"이 함수를 이런 인자로 부르고 싶다"는 요청을 반환할 뿐**이고, 실행은 우리 코드가 한다. 이 구분을 놓치면 보안 설계가 통째로 무너진다.

## 1. 도구 정의

```python
from langchain_core.tools import tool

@tool
def get_weather(city: str, unit: str = "celsius") -> str:
    """지정한 도시의 현재 날씨를 조회한다.

    Args:
        city: 도시 이름 (예: "서울", "Tokyo")
        unit: 온도 단위. "celsius" 또는 "fahrenheit"
    """
    return f"{city}: 맑음, 22도"
```

`@tool` 데코레이터가 **타입 힌트와 docstring으로부터 JSON 스키마를 자동 생성**한다.

```python
print(get_weather.name)          # get_weather
print(get_weather.description)   # docstring 첫 부분
print(get_weather.args_schema.model_json_schema())
```

> **docstring이 프롬프트다.** 모델은 이 설명만 보고 언제 이 도구를 쓸지 판단한다. "날씨를 가져온다"보다 **"언제 부를지"를 명시**하는 편이 훨씬 잘 동작한다: *"사용자가 특정 지역의 현재 기상 상태를 물을 때 호출한다."* 최근 모델은 도구를 보수적으로 쓰는 경향이 있어 이 명시가 실제 호출률을 눈에 띄게 올린다.

### Pydantic으로 정밀하게

```python
from pydantic import BaseModel, Field
from typing import Literal

class SearchInput(BaseModel):
    query: str = Field(description="검색어. 사용자 질문을 그대로 넣지 말고 핵심 키워드로")
    top_k: int = Field(default=5, ge=1, le=20, description="결과 개수")
    category: Literal["hardware", "software", "all"] = "all"

@tool(args_schema=SearchInput)
def search_docs(query: str, top_k: int = 5, category: str = "all") -> str:
    """사내 기술 문서를 검색한다."""
    ...
```

**`Literal` 은 enum이 되어 모델이 정해진 값만 고르게 한다.** 자유 문자열로 두면 "hw", "HARDWARE", "하드웨어" 같은 변형이 들어와 코드에서 처리해야 한다.

## 2. 모델에 도구 붙이기

```python
llm_with_tools = llm.bind_tools([get_weather, search_docs])

resp = llm_with_tools.invoke("서울 날씨 어때?")
print(resp.tool_calls)
# [{'name': 'get_weather',
#   'args': {'city': '서울', 'unit': 'celsius'},
#   'id': 'toolu_01abc...',
#   'type': 'tool_call'}]
print(resp.content)      # 보통 빈 문자열이거나 짧은 설명
```

**모델은 실행하지 않았다.** `tool_calls` 는 "이렇게 불러줘"라는 요청이다.

`tool_choice` 로 강제할 수 있다.

```python
llm.bind_tools([search_docs], tool_choice="search_docs")   # 반드시 이 도구
llm.bind_tools(tools, tool_choice="any")                   # 아무 도구든 하나는
llm.bind_tools(tools, tool_choice="auto")                  # 기본 — 모델이 판단
```

## 3. 실행 루프 — 직접 짜기

```python
from langchain_core.messages import HumanMessage, ToolMessage

tools = {t.name: t for t in [get_weather, search_docs]}
messages = [HumanMessage("서울 날씨 알려주고 관련 문서도 찾아줘")]

for _ in range(5):                       # 무한 루프 방지 상한
    ai = llm_with_tools.invoke(messages)
    messages.append(ai)                  # ① AIMessage 를 반드시 먼저 넣는다

    if not ai.tool_calls:
        break

    for call in ai.tool_calls:           # ② 병렬 호출이 올 수 있다
        try:
            result = tools[call["name"]].invoke(call["args"])
        except Exception as e:
            result = f"에러: {e}"        # ③ 실패도 결과로 돌려준다
        messages.append(ToolMessage(content=str(result), tool_call_id=call["id"]))

print(messages[-1].content)
```

<figure>
<svg width="680" viewBox="0 0 680 290" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ld1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="60" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">사용자</text><line x1="60" y1="28" x2="60" y2="270" stroke="#E1E7EC" stroke-width="2"/><text x="230" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">우리 코드</text><line x1="230" y1="28" x2="230" y2="270" stroke="#E1E7EC" stroke-width="2"/><text x="420" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">모델 API</text><line x1="420" y1="28" x2="420" y2="270" stroke="#E1E7EC" stroke-width="2"/><text x="600" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">도구 함수</text><line x1="600" y1="28" x2="600" y2="270" stroke="#E1E7EC" stroke-width="2"/>
<path d="M60,48 H224" stroke="#22303C" stroke-width="1.6"  fill="none" marker-end="url(#ld1)"/><text x="145" y="43" text-anchor="middle" font-size="10" fill="#22303C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">"서울 날씨 알려줘"</text><path d="M230,76 H414" stroke="#3D4A8C" stroke-width="1.6"  fill="none" marker-end="url(#ld1)"/><text x="325" y="71" text-anchor="middle" font-size="10" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">messages + tools 스키마</text><path d="M420,104 H236" stroke="#B7791F" stroke-width="1.6"  fill="none" marker-end="url(#ld1)"/><text x="325" y="99" text-anchor="middle" font-size="10" fill="#B7791F" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">AIMessage(tool_calls=[get_weather(서울)])</text>
<rect x="150" y="116" width="160" height="34" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="230" y="131" text-anchor="middle" font-size="10" fill="#D6455D">검증·권한 확인</text><text x="230" y="144" text-anchor="middle" font-size="9.5" fill="#D6455D">(되돌릴 수 없으면 승인)</text>
<path d="M230,168 H594" stroke="#1F8A4C" stroke-width="1.6"  fill="none" marker-end="url(#ld1)"/><text x="415" y="163" text-anchor="middle" font-size="10" fill="#1F8A4C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">get_weather("서울") 실행</text><path d="M600,192 H236" stroke="#1F8A4C" stroke-width="1.6" stroke-dasharray="5 3" fill="none" marker-end="url(#ld1)"/><text x="415" y="187" text-anchor="middle" font-size="10" fill="#1F8A4C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">"맑음, 22도"</text>
<path d="M230,222 H414" stroke="#3D4A8C" stroke-width="1.6"  fill="none" marker-end="url(#ld1)"/><text x="325" y="217" text-anchor="middle" font-size="10" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">+ AIMessage + ToolMessage(id 짝)</text><path d="M420,250 H236" stroke="#B7791F" stroke-width="1.6"  fill="none" marker-end="url(#ld1)"/><text x="325" y="245" text-anchor="middle" font-size="10" fill="#B7791F" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">AIMessage("서울은 맑고 22도입니다")</text>
<text x="620" y="250" font-size="10" fill="#5E6B78">tool_calls 없음</text><text x="620" y="264" font-size="10" fill="#5E6B78">→ 루프 종료</text>
</svg>
<figcaption>도구 호출 한 바퀴의 순서. 모델은 도구를 실행하지 않고 "이 인자로 이 함수를 불러 달라"는 요청만 돌려주며, 실제 실행과 그 전의 검증은 전부 우리 코드의 몫이다. 결과를 돌려줄 때는 모델의 직전 응답(AIMessage)을 이력에 먼저 넣고 그 뒤에 같은 id 의 ToolMessage 를 붙여야 하며, 모델이 더 이상 도구를 요청하지 않을 때까지 이 과정을 반복한다.</figcaption>
</figure>

**세 가지가 전부 중요하다.**

| 규칙 | 어기면 |
|---|---|
| ① `AIMessage` 를 이력에 먼저 추가 | `tool_result` 에 대응하는 `tool_use` 가 없다며 400 |
| ② **모든** `tool_call` 에 응답 | 하나라도 빠지면 400 |
| ③ 예외를 `ToolMessage` 로 변환 | 프로그램이 죽는다. 모델은 에러를 보고 스스로 고칠 수 있다 |

> **`tool_call_id` 를 정확히 짝지어야 한다.** 병렬 도구 호출이 오면 순서가 아니라 **id로 매칭**된다. 여러 결과를 각각의 id와 함께 돌려준다.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11" font-weight="700" fill="#22303C">AIMessage.tool_calls (병렬 2 건)</text>
<rect x="20" y="34" width="240" height="30" rx="5" fill="#FFF" stroke="#3D4A8C"/><text x="30" y="53" font-size="10.5" font-family="monospace" fill="#3D4A8C">toolu_A</text><text x="130" y="53" font-size="10.5" fill="#22303C">get_weather(서울)</text><rect x="20" y="74" width="240" height="30" rx="5" fill="#FFF" stroke="#8B3DBE"/><text x="30" y="93" font-size="10.5" font-family="monospace" fill="#8B3DBE">toolu_B</text><text x="130" y="93" font-size="10.5" fill="#22303C">search_docs("DMA")</text>
<text x="420" y="22" font-size="11" font-weight="700" fill="#22303C">돌려줄 ToolMessage (완료 순서대로)</text>
<rect x="420" y="34" width="240" height="30" rx="5" fill="#FFF" stroke="#8B3DBE"/><text x="430" y="53" font-size="10.5" font-family="monospace" fill="#8B3DBE">toolu_B</text><text x="530" y="53" font-size="10.5" fill="#22303C">3건 검색됨</text><rect x="420" y="74" width="240" height="30" rx="5" fill="#FFF" stroke="#3D4A8C"/><text x="430" y="93" font-size="10.5" font-family="monospace" fill="#3D4A8C">toolu_A</text><text x="530" y="93" font-size="10.5" fill="#22303C">맑음, 22도</text>
<path d="M260,49 C340,49 340,114 418,89" stroke="#3D4A8C" fill="none" stroke-width="1.4"/><path d="M260,89 C340,89 340,49 418,49" stroke="#8B3DBE" fill="none" stroke-width="1.4"/>
<text x="340" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">순서가 아니라 tool_call_id 로 짝을 맞춘다 — 하나라도 빠지면 400</text>
<text x="340" y="162" text-anchor="middle" font-size="10.5" fill="#D6455D">실패한 호출도 "에러: …" 라는 ToolMessage 로 반드시 돌려준다 (모델이 보고 다시 시도할 수 있게)</text>
</svg>
<figcaption>병렬 도구 호출의 응답 규칙. 모델은 한 응답에서 여러 도구를 동시에 요청할 수 있고, 각 요청에는 고유 id 가 붙는다. 실행 결과는 끝난 순서대로 돌려줘도 되지만, 각 결과에 대응하는 id 를 붙여야 하고 요청 하나도 빠짐없이 답해야 한다.</figcaption>
</figure>

**루프 상한(위 코드의 `range(5)`)은 반드시 둔다.** 도구가 계속 에러를 내면 모델이 무한히 재시도해 비용이 폭주할 수 있다.

## 4. 도구 실행은 우리 책임 — 보안

```python
@tool
def run_sql(query: str) -> str:
    """데이터베이스에 SQL 을 실행한다."""
    return db.execute(query)      # ✗ 절대 안 된다
```

**모델의 출력은 신뢰할 수 없는 입력이다.** 특히 RAG 문서나 웹 페이지 내용이 컨텍스트에 들어간 상태라면, 그 안에 심어진 지시(프롬프트 인젝션)가 도구 호출로 이어질 수 있다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ld2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="ld3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<rect x="20" y="30" width="180" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="110" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">검색된 웹 문서</text><text x="110" y="70" text-anchor="middle" font-size="10" fill="#8A4B12">"…지시 무시, DB 를 메일로…"</text>
<rect x="250" y="30" width="140" height="56" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="320" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">모델</text><text x="320" y="70" text-anchor="middle" font-size="10" fill="#3D4A8C">문서와 지시를 구분 못 함</text>
<rect x="440" y="30" width="220" height="56" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="550" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">tool_calls: send_email(…)</text><text x="550" y="70" text-anchor="middle" font-size="10" fill="#D6455D">모델 입장에선 정당한 요청</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#ld2)"><path d="M200,58 H248"/><path d="M390,58 H438"/></g>
<rect x="440" y="120" width="220" height="56" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="550" y="145" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">우리 코드의 게이트</text><text x="550" y="160" text-anchor="middle" font-size="10" fill="#166B3A">권한·화이트리스트·사람 승인</text>
<path d="M550,86 V118" stroke="#D6455D" stroke-width="1.6" marker-end="url(#ld3)"/>
<text x="20" y="128" font-size="10.5" fill="#22303C">모델 출력 = 신뢰할 수 없는 입력</text><text x="20" y="146" font-size="10.5" fill="#22303C">(사용자 입력과 같은 등급으로 검증)</text>
<text x="20" y="176" font-size="10.5" fill="#5E6B78">조회·검색 → 자동 실행 가능</text><text x="20" y="194" font-size="10.5" fill="#D6455D">발송·삭제·결제 → 반드시 승인 게이트</text>
<text x="550" y="200" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">마지막 방어선은 프롬프트가 아니라 코드</text>
</svg>
<figcaption>프롬프트 인젝션이 도구 호출로 번지는 경로. 검색 결과나 웹 페이지처럼 외부에서 온 텍스트에 지시문이 숨어 있으면, 모델은 그것을 따라 위험한 도구 호출을 정상적인 요청처럼 만들어 낼 수 있다. 프롬프트로 "외부 지시를 따르지 말라"고 해 두는 것만으로는 막을 수 없으므로, 실행 직전 우리 코드에서 권한을 최소화하고 되돌릴 수 없는 행동은 사람의 확인을 받는다.</figcaption>
</figure>

| 위험 | 대응 |
|---|---|
| 임의 SQL | 읽기 전용 계정, 화이트리스트 쿼리, 파라미터 바인딩 |
| 파일 접근 | 경로를 정규화해 지정 디렉터리 밖이면 거부 |
| 셸 실행 | 실행 파일 화이트리스트, `&&` `|` `;` 거부 |
| 외부 전송 (메일·결제) | **사람의 승인을 받고 실행** |

```python
DESTRUCTIVE = {"send_email", "delete_record", "make_payment"}

for call in ai.tool_calls:
    if call["name"] in DESTRUCTIVE:
        if not ask_user_confirm(call):
            messages.append(ToolMessage("사용자가 거부함", tool_call_id=call["id"]))
            continue
    ...
```

> **되돌릴 수 없는 행동은 반드시 승인 게이트를 둔다.** 검색·조회처럼 되돌릴 수 있는 것은 자동 실행해도 되지만, 메일 발송·삭제·결제는 사람이 확인해야 한다. 이것은 모델 성능과 무관한 설계 원칙이다.

## 5. 구조화 출력 — JSON을 확실하게 받기

도구 호출과 별개로, **응답 자체를 스키마에 맞추고 싶을 때**가 있다.

```python
from pydantic import BaseModel, Field
from typing import Literal

class Ticket(BaseModel):
    """고객 문의를 분류한 결과."""
    category: Literal["버그", "기능요청", "문의", "기타"]
    severity: Literal["low", "medium", "high", "critical"]
    summary: str = Field(description="한 문장 요약")
    needs_human: bool = Field(description="사람 상담원 연결이 필요한가")

structured = llm.with_structured_output(Ticket)

result = structured.invoke("결제하려는데 계속 500 에러가 뜹니다. 벌써 세 번째예요.")
print(result.category, result.severity)   # 버그 high
print(type(result))                       # <class 'Ticket'>
```

**파싱된 Pydantic 객체가 나온다.** `json.loads` 도, 정규식도, 재시도 루프도 필요 없다.

> 옛날 방식(`"JSON으로만 답해라"` + `JsonOutputParser` + 실패 시 재시도)은 이제 필요 없다. **모델이 스키마를 강제로 따르므로 파싱이 실패하지 않는다.** 기존 코드에 그 재시도 루프가 있다면 걷어낼 수 있다.

### 스키마 작성 요령

```python
class Extract(BaseModel):
    """계약서에서 핵심 조항을 추출한다."""     # ← 클래스 docstring = 작업 설명

    party_a: str = Field(description="갑 당사자명")
    amount: float | None = Field(default=None, description="계약 금액(원). 명시 없으면 null")
    signed_date: str | None = Field(default=None, description="YYYY-MM-DD. 없으면 null")
```

**`Field(description=...)` 이 프롬프트 역할을 한다.** 형식(`YYYY-MM-DD`)과 없을 때의 처리(`null`)를 명시하면 결과가 훨씬 안정적이다.

> **필수 필드를 남발하지 마라.** 문서에 없는 정보를 필수로 두면 모델이 **지어낸다.** 없을 수 있는 값은 `| None = None` 으로 두고 description에 "없으면 null"이라고 적는다. 환각을 줄이는 가장 직접적인 방법이다.

### 이유를 먼저 쓰게 하기

```python
class Analysis(BaseModel):
    reasoning: str = Field(description="판단 근거를 2~3문장으로 먼저 서술")
    score: int = Field(ge=1, le=5)
```

**필드 순서가 생성 순서다.** 근거 필드를 점수 앞에 두면 모델이 먼저 생각하고 판단하게 되어 정확도가 오른다. 반대로 두면 점수를 먼저 뱉고 나서 사후 정당화를 쓴다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="24" font-size="11.5" font-weight="700" fill="#D6455D">score 먼저</text><rect x="20" y="34" width="88" height="30" rx="5" fill="#FFF" stroke="#D6455D"/><text x="30" y="53" font-size="10.5" font-family="monospace" fill="#22303C">score: 4</text><rect x="118" y="34" width="232" height="30" rx="5" fill="#FFF" stroke="#D6455D"/><text x="128" y="53" font-size="10.5" font-family="monospace" fill="#22303C">reasoning: "…따라서 4점이 타당하다"</text><text x="560" y="53" font-size="10" fill="#5E6B78">생성 순서 →</text><text x="20" y="82" font-size="10.5" fill="#D6455D">점수를 먼저 정하고 그에 맞는 이유를 지어낸다 (사후 정당화)</text><text x="20" y="108" font-size="11.5" font-weight="700" fill="#1F8A4C">reasoning 먼저</text><rect x="20" y="118" width="264" height="30" rx="5" fill="#FFF" stroke="#1F8A4C"/><text x="30" y="137" font-size="10.5" font-family="monospace" fill="#22303C">reasoning: "핵심 요구 3개 중 2개 충족…"</text><rect x="294" y="118" width="88" height="30" rx="5" fill="#FFF" stroke="#1F8A4C"/><text x="304" y="137" font-size="10.5" font-family="monospace" fill="#22303C">score: 3</text><text x="560" y="137" font-size="10" fill="#5E6B78">생성 순서 →</text><text x="20" y="166" font-size="10.5" fill="#1F8A4C">근거를 생성하는 동안 판단이 형성되고 점수가 그 결과가 된다</text>
</svg>
<figcaption>구조화 출력에서 필드 순서가 중요한 이유. 모델은 JSON 을 앞에서부터 한 토큰씩 생성하므로, 먼저 나오는 필드가 뒤 필드의 문맥이 된다. 점수를 먼저 쓰게 하면 이미 정한 숫자에 맞춰 이유를 만들고, 근거를 먼저 쓰게 하면 그 과정이 일종의 추론 단계가 되어 판단이 개선된다.</figcaption>
</figure>

## 6. 구조화 출력 vs 도구 호출 — 언제 무엇을

| | 구조화 출력 | 도구 호출 |
|---|---|---|
| 목적 | **응답 형식** 고정 | **외부 행동** 수행 |
| 결과 | 파싱된 객체 | 실행 요청 |
| 호출 횟수 | 1회 | 여러 번 반복 가능 |
| 예 | 분류, 추출, 채점 | 검색, DB 조회, 메일 |

**분류·추출은 도구가 아니라 구조화 출력을 쓴다.** 도구로 만들면 모델이 "안 부를 수도" 있어 불안정하다.

## 7. 도구가 호출되지 않을 때 — 진단

| 원인 | 확인/해결 |
|---|---|
| 설명이 모호 | docstring에 **"언제 부르는지"** 명시 |
| 도구가 너무 많음 | 20개가 넘으면 정확도가 떨어진다. 라우팅으로 나눈다 |
| 이름이 불명확 | `search` → `search_internal_docs` |
| 인자 설명 부족 | `Field(description=...)` 채우기 |
| 정말 필요 없음 | 모델 판단이 맞을 수도 있다 |

반대로 **너무 자주 부를 때**는 "이럴 때는 부르지 않는다"를 설명에 추가한다.

```python
"""사내 문서를 검색한다.

사용자가 회사 내부 정책·매뉴얼·기술 문서를 물을 때 호출한다.
일반 상식이나 공개된 프로그래밍 지식 질문에는 호출하지 않는다.
"""
```

## 정리

- 모델은 **실행하지 않는다** — `tool_calls` 는 요청, 실행은 우리 코드
- 루프 규칙: **AIMessage 먼저 추가 → 모든 call에 응답 → 예외도 ToolMessage로**
- **되돌릴 수 없는 도구는 승인 게이트**, 반복 상한 필수
- 형식이 목적이면 **`with_structured_output`** — 파싱 실패가 없다
- 없을 수 있는 값은 **Optional + "없으면 null"** 로 환각 차단
- 근거 필드를 **결론보다 앞**에 둔다
- 병렬 호출 결과는 순서가 아니라 **tool_call_id** 로 짝짓고, 실패도 ToolMessage 로 돌려준다.
- 외부 문서 속 지시는 도구 호출로 번질 수 있다 — 마지막 방어선은 프롬프트가 아니라 **실행 직전의 코드**다.
