---
id: lc-memory
title: "대화 상태 — 이력은 저절로 관리되지 않는다"
level: core
minutes: 31
tags: ["메모리", "히스토리", "토큰관리"]
prereq: [lc-lcel]
summary: "세션별 이력, 잘라내기, 요약, 그리고 캐시와의 관계"
---

> LLM API는 **상태가 없다(stateless).** 모델이 이전 대화를 "기억"하는 것처럼 보이는 이유는, 매 요청마다 전체 이력을 다시 보내기 때문이다. 그래서 대화가 길어지면 **비용과 지연시간이 이력 길이에 비례해 증가**한다. 이 장은 그 증가를 통제하는 방법이다.

## 1. 세션별 이력 붙이기

```python
from langchain_core.chat_history import InMemoryChatMessageHistory
from langchain_core.runnables.history import RunnableWithMessageHistory
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

prompt = ChatPromptTemplate.from_messages([
    ("system", "너는 간결하게 답하는 기술 조수다."),
    MessagesPlaceholder("history"),
    ("human", "{input}"),
])

chain = prompt | llm

store = {}
def get_history(session_id: str):
    if session_id not in store:
        store[session_id] = InMemoryChatMessageHistory()
    return store[session_id]

conv = RunnableWithMessageHistory(
    chain,
    get_history,
    input_messages_key="input",
    history_messages_key="history",
)

conv.invoke({"input": "내 이름은 동우야"},
            config={"configurable": {"session_id": "user-42"}})
conv.invoke({"input": "내 이름이 뭐였지?"},
            config={"configurable": {"session_id": "user-42"}})   # 기억한다
```

**`session_id` 를 반드시 넘겨야 한다.** 안 넘기면 에러가 나거나, 더 나쁘게는 모든 사용자가 같은 이력을 공유한다.

> `InMemoryChatMessageHistory` 는 **프로세스가 죽으면 사라지고 서버 여러 대에서 공유되지 않는다.** 프로토타입 전용이다. 실서비스는 Redis/PostgreSQL 백엔드를 쓰거나 직접 구현한다.

```python
from langchain_community.chat_message_histories import RedisChatMessageHistory
get_history = lambda sid: RedisChatMessageHistory(sid, url="redis://localhost:6379")
```

## 2. 이력이 무한히 자라는 문제

10턴짜리 대화의 20번째 요청은 **이전 19턴을 전부 다시 보낸다.**

$$\text{총 입력 토큰} \approx \sum_{i=1}^{N} (\text{시스템} + i \times \text{턴당 토큰}) = O(N^2)$$

**대화 길이의 제곱으로 비용이 증가한다.** 100턴 대화는 단순히 100배가 아니라 수천 배 비싸진다. 이걸 방치하면 청구서를 보고 놀란다.

컨텍스트 창(Opus 5는 1M 토큰)에 물리적으로는 들어가더라도, **넣을 수 있다는 것과 넣어야 한다는 것은 다르다.** 관련 없는 옛날 대화는 응답 품질도 떨어뜨린다.

## 3. 잘라내기 (trimming)

```python
from langchain_core.messages import trim_messages

trimmer = trim_messages(
    max_tokens=4000,
    strategy="last",              # 최근 것부터 남긴다
    token_counter=llm,            # 모델의 실제 토크나이저 사용
    include_system=True,          # 시스템 메시지는 항상 유지
    start_on="human",             # human 메시지부터 시작하도록 맞춤
    allow_partial=False,
)

chain = (
    RunnablePassthrough.assign(history=lambda x: trimmer.invoke(x["history"]))
    | prompt | llm
)
```

**세 옵션이 중요하다.**

| 옵션 | 이유 |
|---|---|
| `include_system=True` | 시스템 프롬프트가 잘리면 모델의 역할 설정이 사라진다 |
| `start_on="human"` | 이력이 `ToolMessage` 나 `AIMessage` 로 시작하면 API가 거부한다 |
| `token_counter=llm` | 글자 수 어림이 아니라 **실제 토큰 수**로 계산 |

> `token_counter` 에 `len` 을 넣는 예제를 자주 보는데, 이는 글자 수를 세는 것이라 한국어에서 특히 부정확하다. 모델 객체를 넘기면 실제 토크나이저를 쓴다.

## 4. 요약 (summarization)

잘라내면 옛날 정보가 완전히 사라진다. 그게 곤란하면 **오래된 부분을 요약해서 압축**한다.

```python
SUMMARY_PROMPT = ChatPromptTemplate.from_messages([
    ("system", "다음 대화를 사실 위주로 5문장 이내 요약해라. "
               "사용자의 이름·선호·결정 사항은 반드시 보존한다."),
    MessagesPlaceholder("messages"),
])

def compress(history, keep_recent=6):
    if len(history) <= keep_recent + 4:
        return history
    old, recent = history[:-keep_recent], history[-keep_recent:]
    summary = (SUMMARY_PROMPT | cheap_llm | StrOutputParser()).invoke({"messages": old})
    return [SystemMessage(f"[이전 대화 요약]\n{summary}")] + recent
```

**요약은 그 자체가 LLM 호출이므로 비용이 든다.** 그래서 두 가지 원칙이 있다.

1. **싼 모델로 한다** — 요약에 Opus를 쓸 이유가 없다. Haiku면 충분하다
2. **매 턴 하지 않는다** — 임계값을 넘을 때만

| 전략 | 장점 | 단점 |
|---|---|---|
| 잘라내기 | 공짜, 예측 가능 | 옛 정보 완전 소실 |
| 요약 | 정보 보존 | 추가 호출 비용, 요약 오류 누적 |
| **하이브리드** | 최근은 원문 + 과거는 요약 | 구현 복잡 |

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="36" font-size="11" font-weight="700" fill="#22303C">전체 이력</text><rect x="170" y="20" width="36" height="24" rx="4" fill="#8B3DBE" opacity="0.8" stroke="none" /><text x="188" y="36" text-anchor="middle" font-size="10" fill="#FFF">S</text><rect x="210" y="20" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="228" y="36" text-anchor="middle" font-size="10" fill="#FFF">H1</text><rect x="250" y="20" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="268" y="36" text-anchor="middle" font-size="10" fill="#FFF">A1</text><rect x="290" y="20" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="308" y="36" text-anchor="middle" font-size="10" fill="#FFF">H2</text><rect x="330" y="20" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="348" y="36" text-anchor="middle" font-size="10" fill="#FFF">A2</text><rect x="370" y="20" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="388" y="36" text-anchor="middle" font-size="10" fill="#FFF">H3</text><rect x="410" y="20" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="428" y="36" text-anchor="middle" font-size="10" fill="#FFF">A3</text><rect x="450" y="20" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="468" y="36" text-anchor="middle" font-size="10" fill="#FFF">H4</text><rect x="490" y="20" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="508" y="36" text-anchor="middle" font-size="10" fill="#FFF">A4</text><rect x="530" y="20" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="548" y="36" text-anchor="middle" font-size="10" fill="#FFF">H5</text><rect x="570" y="20" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="588" y="36" text-anchor="middle" font-size="10" fill="#FFF">A5</text><rect x="610" y="20" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="628" y="36" text-anchor="middle" font-size="10" fill="#FFF">H6</text><text x="20" y="78" font-size="11" font-weight="700" fill="#D6455D">잘라내기 (최근만)</text><rect x="170" y="62" width="36" height="24" rx="4" fill="#8B3DBE" opacity="0.8" stroke="none" /><text x="188" y="78" text-anchor="middle" font-size="10" fill="#FFF">S</text><rect x="210" y="62" width="36" height="24" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="228" y="78" text-anchor="middle" font-size="10" fill="#C9D3DD">H1</text><rect x="250" y="62" width="36" height="24" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="268" y="78" text-anchor="middle" font-size="10" fill="#C9D3DD">A1</text><rect x="290" y="62" width="36" height="24" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="308" y="78" text-anchor="middle" font-size="10" fill="#C9D3DD">H2</text><rect x="330" y="62" width="36" height="24" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="348" y="78" text-anchor="middle" font-size="10" fill="#C9D3DD">A2</text><rect x="370" y="62" width="36" height="24" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="388" y="78" text-anchor="middle" font-size="10" fill="#C9D3DD">H3</text><rect x="410" y="62" width="36" height="24" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="428" y="78" text-anchor="middle" font-size="10" fill="#C9D3DD">A3</text><rect x="450" y="62" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="468" y="78" text-anchor="middle" font-size="10" fill="#FFF">H4</text><rect x="490" y="62" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="508" y="78" text-anchor="middle" font-size="10" fill="#FFF">A4</text><rect x="530" y="62" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="548" y="78" text-anchor="middle" font-size="10" fill="#FFF">H5</text><rect x="570" y="62" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="588" y="78" text-anchor="middle" font-size="10" fill="#FFF">A5</text><rect x="610" y="62" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="628" y="78" text-anchor="middle" font-size="10" fill="#FFF">H6</text><text x="20" y="120" font-size="11" font-weight="700" fill="#B7791F">요약 (+ 현재 질문)</text><rect x="170" y="104" width="36" height="24" rx="4" fill="#8B3DBE" opacity="0.8" stroke="none" /><text x="188" y="120" text-anchor="middle" font-size="10" fill="#FFF">S</text><rect x="210" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="228" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">H1</text><rect x="250" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="268" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">A1</text><rect x="290" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="308" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">H2</text><rect x="330" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="348" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">A2</text><rect x="370" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="388" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">H3</text><rect x="410" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="428" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">A3</text><rect x="450" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="468" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">H4</text><rect x="490" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="508" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">A4</text><rect x="530" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="548" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">H5</text><rect x="570" y="104" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="588" y="120" text-anchor="middle" font-size="10" fill="#8A4B12">A5</text><rect x="610" y="104" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="628" y="120" text-anchor="middle" font-size="10" fill="#FFF">H6</text><text x="20" y="162" font-size="11" font-weight="700" fill="#166B3A">하이브리드</text><rect x="170" y="146" width="36" height="24" rx="4" fill="#8B3DBE" opacity="0.8" stroke="none" /><text x="188" y="162" text-anchor="middle" font-size="10" fill="#FFF">S</text><rect x="210" y="146" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="228" y="162" text-anchor="middle" font-size="10" fill="#8A4B12">H1</text><rect x="250" y="146" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="268" y="162" text-anchor="middle" font-size="10" fill="#8A4B12">A1</text><rect x="290" y="146" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="308" y="162" text-anchor="middle" font-size="10" fill="#8A4B12">H2</text><rect x="330" y="146" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="348" y="162" text-anchor="middle" font-size="10" fill="#8A4B12">A2</text><rect x="370" y="146" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="388" y="162" text-anchor="middle" font-size="10" fill="#8A4B12">H3</text><rect x="410" y="146" width="36" height="24" rx="4" fill="#FBF7EE" opacity="1" stroke="#B7791F" /><text x="428" y="162" text-anchor="middle" font-size="10" fill="#8A4B12">A3</text><rect x="450" y="146" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="468" y="162" text-anchor="middle" font-size="10" fill="#FFF">H4</text><rect x="490" y="146" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="508" y="162" text-anchor="middle" font-size="10" fill="#FFF">A4</text><rect x="530" y="146" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="548" y="162" text-anchor="middle" font-size="10" fill="#FFF">H5</text><rect x="570" y="146" width="36" height="24" rx="4" fill="#1F8A4C" opacity="0.8" stroke="none" /><text x="588" y="162" text-anchor="middle" font-size="10" fill="#FFF">A5</text><rect x="610" y="146" width="36" height="24" rx="4" fill="#3D4A8C" opacity="0.8" stroke="none" /><text x="628" y="162" text-anchor="middle" font-size="10" fill="#FFF">H6</text>

<g font-size="10.5"><rect x="170" y="190" width="12" height="12" fill="#8B3DBE" opacity="0.8"/><text x="186" y="200" fill="#22303C">시스템</text><rect x="250" y="190" width="12" height="12" fill="#3D4A8C" opacity="0.8"/><text x="266" y="200" fill="#22303C">사람</text><rect x="320" y="190" width="12" height="12" fill="#1F8A4C" opacity="0.8"/><text x="336" y="200" fill="#22303C">AI</text><rect x="380" y="190" width="12" height="12" fill="#FBF7EE" stroke="#B7791F"/><text x="396" y="200" fill="#22303C">요약 안으로 압축</text><rect x="510" y="190" width="12" height="12" fill="#FFF" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="526" y="200" fill="#22303C">버림</text></g>
</svg>
<figcaption>이력 관리 전략 네 가지를 같은 대화에 적용한 모습. 잘라내기는 시스템 메시지와 최근 몇 턴만 남겨 공짜지만 앞부분의 정보가 완전히 사라진다. 요약은 과거를 한 덩어리로 압축해 정보를 남기지만 요약 호출 비용과 요약 오류가 쌓인다. 하이브리드는 최근 턴은 원문 그대로(정확도), 그 이전만 요약으로(비용) 다뤄 둘의 장점을 취한다. 잘라낸 결과가 사람 메시지(H)로 시작하도록 맞추는 것도 잊지 말 것.</figcaption>
</figure>

> **하이브리드가 실무 표준이다.** 최근 6~10턴은 원문 그대로 두고(정확도), 그 이전은 요약으로 압축한다(비용). 위 `compress` 함수가 그 구조다.

## 5. 프롬프트 캐싱 — 이력 비용을 줄이는 결정적 수단

같은 접두사(prefix)를 반복해서 보낼 때, **캐시 읽기 비용은 일반 입력의 약 10%** 다. 긴 시스템 프롬프트나 이력이 있는 대화에서 효과가 크다.

```python
from langchain_core.messages import SystemMessage

system = SystemMessage(
    content=[{
        "type": "text",
        "text": LONG_SYSTEM_PROMPT,
        "cache_control": {"type": "ephemeral"},
    }]
)
```

**캐시는 접두사 정확 일치(prefix match)다.** 앞부분이 1바이트라도 바뀌면 그 뒤 전부가 무효화된다. 여기서 설계 규칙이 나온다.

| 규칙 | 이유 |
|---|---|
| 시스템 프롬프트에 **시각·UUID·사용자명을 넣지 않는다** | 매 요청 다른 접두사 = 캐시 0% |
| 고정 내용을 **앞**, 변하는 내용을 **뒤** | 접두사가 길게 유지된다 |
| 도구 목록을 **정렬해서 고정** | 도구는 맨 앞에 렌더링된다 |

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="18" text-anchor="middle" font-size="11" fill="#22303C">렌더링 순서: tools → system → messages · 캐시는 앞에서부터 정확히 같은 구간까지만</text>
<text x="20" y="53" font-size="10.5" font-weight="700" fill="#22303C">요청 1</text><g transform="translate(0,36)"><rect x="130" y="0" width="120" height="26" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="190" y="17" text-anchor="middle" font-size="10" fill="#22303C">tools (정렬 고정)</text><rect x="250" y="0" width="170" height="26" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="335" y="17" text-anchor="middle" font-size="10" fill="#22303C">system (긴 지침)</text><rect x="420" y="0" width="130" height="26" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="485" y="17" text-anchor="middle" font-size="10" fill="#22303C">H1 A1 H2</text></g>
<text x="20" y="97" font-size="10.5" font-weight="700" fill="#166B3A">요청 2 ✓</text><g transform="translate(0,80)"><rect x="130" y="0" width="120" height="26" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="190" y="17" text-anchor="middle" font-size="10" fill="#22303C">tools</text><rect x="250" y="0" width="170" height="26" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="335" y="17" text-anchor="middle" font-size="10" fill="#22303C">system</text><rect x="420" y="0" width="130" height="26" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="485" y="17" text-anchor="middle" font-size="10" fill="#22303C">H1 A1 H2</text><rect x="550" y="0" width="110" height="26" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="605" y="17" text-anchor="middle" font-size="10" fill="#22303C">A2 H3 (새)</text></g>
<text x="660" y="118" text-anchor="end" font-size="10" fill="#166B3A">초록 = cache_read (0.1 배)</text>
<text x="20" y="157" font-size="10.5" font-weight="700" fill="#D6455D">요청 3 ✗</text><g transform="translate(0,140)"><rect x="130" y="0" width="120" height="26" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="190" y="17" text-anchor="middle" font-size="10" fill="#22303C">tools</text><rect x="250" y="0" width="170" height="26" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="335" y="17" text-anchor="middle" font-size="10" fill="#22303C">system + now()</text><rect x="420" y="0" width="130" height="26" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="485" y="17" text-anchor="middle" font-size="10" fill="#22303C">H1 A1 H2</text><rect x="550" y="0" width="110" height="26" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="605" y="17" text-anchor="middle" font-size="10" fill="#22303C">…</text></g>
<text x="335" y="190" text-anchor="middle" font-size="10.5" fill="#D6455D">system 에 현재 시각이 들어가 매번 달라짐 → 그 지점부터 뒤는 전부 캐시 무효</text>
<text x="340" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">규칙: 변하지 않는 것 앞, 변하는 것 뒤 · 도구 목록 정렬 고정 · 시각·UUID 는 마지막 사용자 메시지 쪽에</text>
</svg>
<figcaption>프롬프트 캐시가 접두사 일치로 동작하는 방식. 직전 요청과 앞에서부터 바이트 단위로 같은 구간까지만 캐시를 읽고, 처음 달라지는 지점부터 끝까지는 새로 계산한다. 대화는 이력이 뒤로만 늘어나므로 접두사가 자연히 유지되지만, 시스템 프롬프트에 현재 시각처럼 매번 바뀌는 값을 넣으면 그 뒤에 오는 이력 전체가 캐시를 잃는다.</figcaption>
</figure>

렌더링 순서는 **`tools` → `system` → `messages`** 다. 도구 하나만 추가해도 전체 캐시가 날아간다.

**최소 캐시 길이**가 있다. Opus 5는 512 토큰, Sonnet 5는 1024 토큰. 그보다 짧은 접두사는 마커를 붙여도 조용히 캐시되지 않는다.

**확인 방법**

```python
resp = chain.invoke(...)
print(resp.usage_metadata["input_token_details"])
# {'cache_read': 3200, 'cache_creation': 0}   ← 캐시가 동작 중
```

> `cache_read` 가 계속 0이면 접두사가 매번 달라지고 있다는 뜻이다. **시스템 프롬프트에 `datetime.now()` 를 넣었는지부터 확인하라.** 이게 1위 원인이다.

**경제성**: 캐시 쓰기는 1.25배, 읽기는 0.1배다. 같은 접두사를 **2번 이상** 쓰면 이득이다. 기본 TTL은 5분이다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="510" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<polyline points="70,169 119,158 168,145 217,132 266,117 314,102 363,85 412,68 461,49 510,30" fill="none" stroke="#D6455D" stroke-width="2.4"/><polyline points="70,167 119,164 168,162 217,160 266,157 314,154 363,152 412,149 461,146 510,143" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<circle cx="70" cy="169" r="3" fill="#D6455D"/><circle cx="70" cy="167" r="3" fill="#1F8A4C"/><circle cx="119" cy="158" r="3" fill="#D6455D"/><circle cx="119" cy="164" r="3" fill="#1F8A4C"/><circle cx="168" cy="145" r="3" fill="#D6455D"/><circle cx="168" cy="162" r="3" fill="#1F8A4C"/><circle cx="217" cy="132" r="3" fill="#D6455D"/><circle cx="217" cy="160" r="3" fill="#1F8A4C"/><circle cx="266" cy="117" r="3" fill="#D6455D"/><circle cx="266" cy="157" r="3" fill="#1F8A4C"/><circle cx="314" cy="102" r="3" fill="#D6455D"/><circle cx="314" cy="154" r="3" fill="#1F8A4C"/><circle cx="363" cy="85" r="3" fill="#D6455D"/><circle cx="363" cy="152" r="3" fill="#1F8A4C"/><circle cx="412" cy="68" r="3" fill="#D6455D"/><circle cx="412" cy="149" r="3" fill="#1F8A4C"/><circle cx="461" cy="49" r="3" fill="#D6455D"/><circle cx="461" cy="146" r="3" fill="#1F8A4C"/><circle cx="510" cy="30" r="3" fill="#D6455D"/><circle cx="510" cy="143" r="3" fill="#1F8A4C"/>
<text x="506" y="22" text-anchor="end" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">캐시 없음 46,500</text><text x="506" y="135" text-anchor="end" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">캐시 11,550 (−75%)</text>
<text x="70" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">1</text><text x="266" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">5</text><text x="510" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">10</text><text x="290" y="212" text-anchor="middle" font-size="10.5" fill="#5E6B78">턴 · 세로: 누적 입력 비용 (일반 입력 1 토큰 = 1) — 접두사 3,000 + 턴당 300 토큰, 쓰기 1.25 배 · 읽기 0.1 배</text>
<text x="525" y="80" font-size="10.5" fill="#22303C">첫 요청은 25% 비싸지만</text><text x="525" y="96" font-size="10.5" fill="#22303C">두 번째부터 이득</text><text x="525" y="128" font-size="10.5" fill="#5E6B78">TTL(기본 5분) 안에</text><text x="525" y="144" font-size="10.5" fill="#5E6B78">다음 요청이 와야 한다</text>
</svg>
<figcaption>캐시의 손익 계산(본문의 배율로 실제 계산). 접두사를 처음 쓸 때는 일반 입력보다 25% 비싸게 캐시에 기록되지만, 이후 같은 접두사는 10% 가격으로 읽힌다. 매 턴 새로 붙는 부분만 새로 기록하면 되므로 대화가 길어질수록 차이가 벌어져, 10 턴이면 누적 입력 비용이 약 75% 준다.</figcaption>
</figure>

## 6. 대화 이력에서 자주 나는 에러

**① `messages: first message must use the "user" role`**

이력을 자른 결과가 `AIMessage` 로 시작한다. `trim_messages(start_on="human")` 으로 해결.

**② `tool_use` 블록에 대응하는 `tool_result` 가 없음**

도구 호출 중간에서 이력을 잘랐다. **`AIMessage(tool_calls)` 와 `ToolMessage` 는 반드시 짝으로 남기거나 짝으로 버려야 한다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="24" font-size="11.5" font-weight="700" fill="#D6455D">✗ 짝을 끊고 자름</text><rect x="20" y="34" width="124" height="30" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="82" y="53" text-anchor="middle" font-size="9.5" fill="#C9D3DD">사람: 날씨?</text><rect x="150" y="34" width="124" height="30" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="212" y="53" text-anchor="middle" font-size="9.5" fill="#C9D3DD">AI: tool_use(get_weather)</text><rect x="280" y="34" width="124" height="30" rx="5" fill="#FBF7EE" stroke="#9AAAB8" /><text x="342" y="53" text-anchor="middle" font-size="9.5" fill="#22303C">Tool: 18°C 맑음</text><rect x="410" y="34" width="124" height="30" rx="5" fill="#E7F5EC" stroke="#9AAAB8" /><text x="472" y="53" text-anchor="middle" font-size="9.5" fill="#22303C">AI: 18도입니다</text><rect x="540" y="34" width="124" height="30" rx="5" fill="#E4E8F8" stroke="#9AAAB8" /><text x="602" y="53" text-anchor="middle" font-size="9.5" fill="#22303C">사람: 내일은?</text><line x1="276" y1="28" x2="276" y2="70" stroke="#D6455D" stroke-width="2.4"/><text x="20" y="84" font-size="10" fill="#D6455D">남은 이력이 짝 없는 tool_result 로 시작 → API 400</text><text x="20" y="108" font-size="11.5" font-weight="700" fill="#1F8A4C">✓ 짝째로 버리거나 남김</text><rect x="20" y="118" width="124" height="30" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="82" y="137" text-anchor="middle" font-size="9.5" fill="#C9D3DD">사람: 날씨?</text><rect x="150" y="118" width="124" height="30" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="212" y="137" text-anchor="middle" font-size="9.5" fill="#C9D3DD">AI: tool_use(get_weather)</text><rect x="280" y="118" width="124" height="30" rx="5" fill="#FFF" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="342" y="137" text-anchor="middle" font-size="9.5" fill="#C9D3DD">Tool: 18°C 맑음</text><rect x="410" y="118" width="124" height="30" rx="5" fill="#E7F5EC" stroke="#9AAAB8" /><text x="472" y="137" text-anchor="middle" font-size="9.5" fill="#22303C">AI: 18도입니다</text><rect x="540" y="118" width="124" height="30" rx="5" fill="#E4E8F8" stroke="#9AAAB8" /><text x="602" y="137" text-anchor="middle" font-size="9.5" fill="#22303C">사람: 내일은?</text><line x1="406" y1="112" x2="406" y2="154" stroke="#1F8A4C" stroke-width="2.4"/><text x="20" y="168" font-size="10" fill="#1F8A4C">tool_use 와 tool_result 를 함께 버려 이력이 AI 응답부터 시작 → start_on 으로 다음 H 까지 더 자른다</text>
</svg>
<figcaption>도구 호출이 섞인 이력을 자를 때의 규칙. 모델의 tool_use 블록과 그 실행 결과(ToolMessage)는 하나의 쌍이라, 결과만 남기거나 호출만 남기면 API 가 요청을 거부한다. 경계를 정할 때는 쌍 단위로 버리고, 남은 이력이 사람 메시지로 시작하도록 맞춘다 — trim_messages 의 start_on="human" 이 이 마지막 단계를 해 준다.</figcaption>
</figure>

**③ 세션이 섞임**

`session_id` 를 사용자 ID가 아니라 대화 ID로 쓰고 있는지 확인한다. 한 사용자가 여러 대화를 가질 수 있다.

## 7. 무엇을 기억할 것인가 — 설계 관점

대화 이력을 전부 나르는 것만이 답은 아니다.

| 방식 | 적합 |
|---|---|
| 전체 이력 | 짧은 대화, 문맥이 촘촘히 연결됨 |
| 최근 N턴 | 고객 지원 챗봇 (옛 맥락이 덜 중요) |
| 요약 + 최근 | 긴 상담, 튜터링 |
| **구조화된 사실 추출** | 사용자 프로필, 선호 — **DB에 저장** |

> **"사용자 이름이 동우"** 같은 사실은 대화 이력이 아니라 **데이터베이스에 저장**해야 한다. 매 요청 500토큰짜리 이력을 뒤져 이름을 찾게 하는 대신, 시스템 프롬프트에 한 줄로 넣는다. 메모리 문제의 상당수는 "이걸 정말 LLM 컨텍스트에 넣어야 하나?"를 물으면 사라진다.

## 정리

- API는 무상태 — 이력 비용은 **대화 길이의 제곱**으로 증가
- `RunnableWithMessageHistory` + **`session_id` 필수**, 인메모리는 프로토타입 전용
- 잘라내기는 `include_system=True`, `start_on="human"`, **실제 토크나이저**
- 요약은 **싼 모델로, 임계값 넘을 때만** — 하이브리드가 표준
- **프롬프트 캐싱**이 가장 효과적. 접두사에 시각·UUID 금지, `cache_read` 로 검증
- 영구적 사실은 컨텍스트가 아니라 **DB**에
- 캐시는 **접두사 정확 일치** — 시스템 프롬프트의 시각 하나가 뒤의 이력 전체 캐시를 무효화한다.
- 접두사 3,000 + 턴당 300 토큰 대화 10 턴에서 캐싱은 누적 입력 비용을 약 75% 줄인다.
- `tool_use` 와 `tool_result` 는 **쌍으로** 자르고, 남은 이력은 사람 메시지로 시작하게 한다.
