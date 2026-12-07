---
id: lc-serving
title: "서빙과 동시성 — 데모를 서비스로 만드는 층"
level: advanced
minutes: 38
tags: ["서빙", "스트리밍", "동시성", "타임아웃"]
prereq: [lc-ops]
summary: "이벤트 루프, 백프레셔, 타임아웃 예산, 취소"
---

> LLM 요청은 **길고(수십 초), 스트리밍이며, 외부 의존적이고, 비싸다.** 이 네 성질이 겹치면 평범한 웹 서버 상식이 통하지 않는다. 동시 사용자 열 명에서 무너지는 서비스는 대부분 모델이 아니라 **이 층**이 잘못 짜여 있다.

## 1. 처음부터 끝까지 비동기

```python
# ✗ 이벤트 루프를 막는다 — 이 요청이 끝날 때까지 다른 요청도 전부 멈춘다
@app.post("/chat")
async def chat(req: Req):
    return chain.invoke(req.input)          # 동기 호출!

# ○
@app.post("/chat")
async def chat(req: Req):
    return await chain.ainvoke(req.input)
```

`async def` 안에서 동기 함수를 호출하면 **이벤트 루프 전체가 그 시간 동안 멈춘다.** LLM 호출은 20초씩 걸리므로, 동시 사용자 5명이면 마지막 사람은 100초를 기다린다. CPU는 놀고 있는데.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="150" y1="30" x2="150" y2="222" stroke="#E1E7EC"/><text x="150" y="238" text-anchor="middle" font-size="10" fill="#5E6B78">0s</text><line x1="300" y1="30" x2="300" y2="222" stroke="#E1E7EC"/><text x="300" y="238" text-anchor="middle" font-size="10" fill="#5E6B78">20s</text><line x1="450" y1="30" x2="450" y2="222" stroke="#E1E7EC"/><text x="450" y="238" text-anchor="middle" font-size="10" fill="#5E6B78">40s</text><line x1="600" y1="30" x2="600" y2="222" stroke="#E1E7EC"/><text x="600" y="238" text-anchor="middle" font-size="10" fill="#5E6B78">60s</text>
<text x="20" y="22" font-size="11" font-weight="700" fill="#D6455D">async 안에서 chain.invoke() (동기)</text>
<text x="20" y="48" font-size="10" fill="#22303C">요청 1</text><rect x="150" y="35" width="150" height="18" rx="4" fill="#F6C9D1" stroke="#D6455D" /><text x="225" y="48" text-anchor="middle" font-size="9.5" fill="#22303C">LLM 20s</text><text x="306" y="48" font-size="9.5" fill="#D6455D">20s</text><text x="20" y="74" font-size="10" fill="#22303C">요청 2</text><rect x="150" y="61" width="150" height="18" rx="4" fill="#F4F7F9" stroke="#C9D3DD" stroke-dasharray="3 3"/><text x="225" y="74" text-anchor="middle" font-size="9.5" fill="#22303C">루프가 막혀 대기</text><rect x="300" y="61" width="150" height="18" rx="4" fill="#F6C9D1" stroke="#D6455D" /><text x="375" y="74" text-anchor="middle" font-size="9.5" fill="#22303C">LLM 20s</text><text x="456" y="74" font-size="9.5" fill="#D6455D">40s</text><text x="20" y="100" font-size="10" fill="#22303C">요청 3</text><rect x="150" y="87" width="300" height="18" rx="4" fill="#F4F7F9" stroke="#C9D3DD" stroke-dasharray="3 3"/><text x="300" y="100" text-anchor="middle" font-size="9.5" fill="#22303C">루프가 막혀 대기</text><rect x="450" y="87" width="150" height="18" rx="4" fill="#F6C9D1" stroke="#D6455D" /><text x="525" y="100" text-anchor="middle" font-size="9.5" fill="#22303C">LLM 20s</text><text x="606" y="100" font-size="9.5" fill="#D6455D">60s</text>
<text x="20" y="132" font-size="11" font-weight="700" fill="#166B3A">await chain.ainvoke() (비동기)</text>
<text x="20" y="158" font-size="10" fill="#22303C">요청 1</text><rect x="150" y="145" width="150" height="18" rx="4" fill="#A8D5B7" stroke="#1F8A4C" /><text x="225" y="158" text-anchor="middle" font-size="9.5" fill="#22303C">LLM 20s</text><text x="306" y="158" font-size="9.5" fill="#166B3A">20s</text><text x="20" y="184" font-size="10" fill="#22303C">요청 2</text><rect x="150" y="171" width="150" height="18" rx="4" fill="#A8D5B7" stroke="#1F8A4C" /><text x="225" y="184" text-anchor="middle" font-size="9.5" fill="#22303C">LLM 20s</text><text x="306" y="184" font-size="9.5" fill="#166B3A">20s</text><text x="20" y="210" font-size="10" fill="#22303C">요청 3</text><rect x="150" y="197" width="150" height="18" rx="4" fill="#A8D5B7" stroke="#1F8A4C" /><text x="225" y="210" text-anchor="middle" font-size="9.5" fill="#22303C">LLM 20s</text><text x="306" y="210" font-size="9.5" fill="#166B3A">20s</text><text x="345" y="184" font-size="10" fill="#5E6B78">← 응답을 기다리는 동안 루프가 다른 요청을 처리한다</text>
</svg>
<figcaption>이벤트 루프가 막히는 모습. 비동기 서버는 스레드 하나가 여러 요청을 번갈아 처리하는데, 그 안에서 동기 함수를 부르면 응답이 올 때까지 스레드가 다른 일을 하지 못한다. 그래서 동시에 들어온 요청 세 개가 줄을 서서 마지막 요청은 60초를 기다린다. <code>ainvoke</code> 로 기다리는 동안 제어권을 돌려주면 세 요청이 겹쳐 진행돼 모두 20초에 끝난다. LLM 호출 시간 자체는 같고, 바뀌는 것은 대기 방식뿐이다.</figcaption>
</figure>

**LCEL 체인은 `ainvoke`/`astream`/`abatch` 를 전부 제공**하므로 비동기로 바꾸는 데 코드 변경이 거의 없다. 문제는 체인 안에 끼워 넣은 **내 함수**다.

```python
# 체인 중간의 동기 I/O — 여기서 루프가 막힌다
def fetch_user(x):
    return requests.get(f"{API}/users/{x['uid']}").json()   # 동기 HTTP

# ○ 비동기로 바꾸거나
async def fetch_user(x):
    async with httpx.AsyncClient() as c:
        return (await c.get(f"{API}/users/{x['uid']}")).json()

# ○ 바꿀 수 없으면 스레드로 밀어낸다
from starlette.concurrency import run_in_threadpool
async def fetch_user(x):
    return await run_in_threadpool(blocking_fetch, x["uid"])
```

> **로컬 임베딩 모델이 대표적인 함정이다.** `HuggingFaceEmbeddings.embed_query` 는 동기이고 CPU를 수백 ms 점유한다. 체인 안에 그대로 두면 매 검색마다 이벤트 루프가 멈춘다. 스레드풀로 빼거나, 임베딩 서버를 분리한다.

## 2. SSE 스트리밍

```python
from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse
import json

@app.post("/chat/stream")
async def stream(req: Req, request: Request):
    async def gen():
        try:
            async for chunk in chain.astream({"input": req.input}):
                if await request.is_disconnected():      # ① 취소 감지
                    break
                yield f"data: {json.dumps({'delta': chunk}, ensure_ascii=False)}\n\n"
            yield "data: [DONE]\n\n"
        except asyncio.CancelledError:                   # ② 정상 취소
            raise
        except Exception as e:
            logger.exception("stream failed")
            yield f"data: {json.dumps({'error': str(e)})}\n\n"   # ③ 에러도 스트림으로

    return StreamingResponse(gen(), media_type="text/event-stream",
                             headers={"X-Accel-Buffering": "no",     # nginx 버퍼링 끄기
                                      "Cache-Control": "no-cache"})
```

<figure>
<svg width="680" viewBox="0 0 680 330" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="ss1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="ss2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<rect x="35" y="10" width="110" height="30" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="29" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">브라우저</text><line x1="90" y1="40" x2="90" y2="318" stroke="#C9D3DD" stroke-dasharray="3 3"/><rect x="285" y="10" width="110" height="30" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="340" y="29" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">FastAPI</text><line x1="340" y1="40" x2="340" y2="318" stroke="#C9D3DD" stroke-dasharray="3 3"/><rect x="535" y="10" width="110" height="30" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="590" y="29" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">모델 API</text><line x1="590" y1="40" x2="590" y2="318" stroke="#C9D3DD" stroke-dasharray="3 3"/>
<path d="M90,62 H334" stroke="#5E6B78" stroke-width="1.4"  marker-end="url(#ss1)"/><text x="215" y="58" text-anchor="middle" font-size="9.5" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">POST /chat/stream</text>
<rect x="332" y="70" width="16" height="22" fill="#E4E8F8" stroke="#3D4A8C"/><text x="354" y="85" font-size="9.5" fill="#3D4A8C">인증·검증 (여기서 실패하면 401/422)</text>
<path d="M340,110 H96" stroke="#1F8A4C" stroke-width="1.4"  marker-end="url(#ss1)"/><text x="215" y="106" text-anchor="middle" font-size="9.5" fill="#1F8A4C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">200 + text/event-stream 헤더</text>
<line x1="20" y1="118" x2="660" y2="118" stroke="#1F8A4C" stroke-dasharray="2 3"/><text x="650" y="114" text-anchor="end" font-size="9.5" font-weight="700" fill="#1F8A4C">이 선 아래로는 상태 코드를 바꿀 수 없다</text>
<path d="M340,140 H96" stroke="#5E6B78" stroke-width="1.4"  marker-end="url(#ss1)"/><text x="215" y="136" text-anchor="middle" font-size="9.5" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">data: {phase: 검색 중}</text><path d="M340,166 H584" stroke="#5E6B78" stroke-width="1.4"  marker-end="url(#ss1)"/><text x="465" y="162" text-anchor="middle" font-size="9.5" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">stream=true</text>
<path d="M590,192 H346" stroke="#5E6B78" stroke-width="1.4"  marker-end="url(#ss1)"/><text x="465" y="188" text-anchor="middle" font-size="9.5" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">delta</text><path d="M340,198 H96" stroke="#5E6B78" stroke-width="1.4"  marker-end="url(#ss1)"/><text x="215" y="194" text-anchor="middle" font-size="9.5" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">data: {delta: …}</text>
<path d="M590,222 H346" stroke="#5E6B78" stroke-width="1.4"  marker-end="url(#ss1)"/><text x="465" y="218" text-anchor="middle" font-size="9.5" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">delta</text><path d="M340,228 H96" stroke="#5E6B78" stroke-width="1.4"  marker-end="url(#ss1)"/><text x="215" y="224" text-anchor="middle" font-size="9.5" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">data: {delta: …}</text>
<text x="82" y="256" text-anchor="end" font-size="10" font-weight="700" fill="#D6455D">탭 닫음</text><path d="M86,250 l8,8 m0,-8 l-8,8" stroke="#D6455D" stroke-width="2"/>
<rect x="332" y="262" width="16" height="22" fill="#FDF1F3" stroke="#D6455D"/><text x="326" y="277" text-anchor="end" font-size="9.5" fill="#D6455D">is_disconnected() → break</text>
<path d="M340,298 H584" stroke="#D6455D" stroke-width="1.4"  marker-end="url(#ss2)"/><text x="465" y="294" text-anchor="middle" font-size="9.5" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">연결 종료 → 생성 중단, 과금 멈춤</text>
</svg>
<figcaption>SSE 스트리밍 한 번의 흐름. 인증·입력 검증은 응답 헤더를 보내기 전에 끝내야 실패를 401·422 같은 상태 코드로 돌려줄 수 있다. 헤더가 나간 뒤에는 200 이 확정되므로 이후 오류는 <code>data:</code> 이벤트로 알린다. 사용자가 창을 닫으면 서버가 청크마다 연결 상태를 확인해 루프를 빠져나오고, 모델 API 쪽 스트림도 닫아야 남은 토큰 생성과 과금이 멈춘다.</figcaption>
</figure>

**네 가지가 실무 포인트다.**

| 항목 | 이유 |
|---|---|
| `is_disconnected()` 체크 | 사용자가 탭을 닫아도 **토큰 요금은 계속 나간다** |
| `CancelledError` 재발생 | 삼키면 태스크가 정리되지 않는다 |
| 에러를 스트림 안으로 | 헤더가 이미 나갔으므로 **HTTP 500을 보낼 수 없다** |
| `X-Accel-Buffering: no` | nginx가 버퍼링하면 스트리밍이 통째로 무력화된다 |

> **스트리밍 시작 후에는 상태 코드를 바꿀 수 없다.** 첫 청크를 보내는 순간 200이 확정된다. 그래서 **검증·인증·초기 실패는 스트림을 열기 전에** 끝내야 한다. 스트림을 연 뒤 발생한 에러는 `data:` 이벤트로 내보내고 클라이언트가 해석하게 한다.

### 진행 상태까지 보내기

```python
async for ev in chain.astream_events({"input": q}, version="v2"):
    kind = ev["event"]
    if kind == "on_retriever_start":
        yield sse({"phase": "검색 중"})
    elif kind == "on_retriever_end":
        yield sse({"phase": "생성 중", "docs": len(ev["data"]["output"])})
    elif kind == "on_chat_model_stream":
        yield sse({"delta": ev["data"]["chunk"].content})
```

RAG는 첫 토큰까지 3~5초가 걸린다. **그 침묵이 체감 품질을 크게 떨어뜨린다.** 단계 표시를 보내면 같은 지연시간이 "느리다"에서 "일하고 있다"로 바뀐다.

## 3. 동시성 제어 — 무제한 큐는 장애다

```python
import asyncio
sem = asyncio.Semaphore(20)          # 프로세스당 동시 LLM 호출 상한

async def guarded(coro):
    async with sem:
        return await coro
```

**세마포어만 두면 절반만 해결된 것이다.** 초과 요청이 세마포어 앞에 무한히 쌓이면, 사용자는 이미 포기했는데 서버는 계속 큐를 소화한다. 메모리도 늘어난다.

```python
try:
    await asyncio.wait_for(sem.acquire(), timeout=2.0)     # 대기도 유한하게
except asyncio.TimeoutError:
    raise HTTPException(503, "서버가 혼잡합니다. 잠시 후 다시 시도해 주세요.")
```

> **빠른 실패가 느린 성공보다 낫다.** 대기열이 길어지면 429/503으로 즉시 돌려보내고 `Retry-After` 를 준다. 이것이 백프레셔(backpressure)다. 이게 없으면 부하가 조금만 늘어도 전체 지연시간이 무너지는 **큐 붕괴**가 일어난다.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="142" y="22" width="144" height="178" fill="#FBF7EE"/><text x="214" y="36" text-anchor="middle" font-size="10" fill="#8A4B12">트래픽 급증 (처리량의 1.5배)</text>
<line x1="70" y1="200" x2="650" y2="200" stroke="#E1E7EC"/><text x="62" y="204" text-anchor="end" font-size="9.5" fill="#5E6B78">0s</text><line x1="70" y1="152" x2="650" y2="152" stroke="#E1E7EC"/><text x="62" y="156" text-anchor="end" font-size="9.5" fill="#5E6B78">30s</text><line x1="70" y1="104" x2="650" y2="104" stroke="#E1E7EC"/><text x="62" y="108" text-anchor="end" font-size="9.5" fill="#5E6B78">60s</text><line x1="70" y1="56" x2="650" y2="56" stroke="#E1E7EC"/><text x="62" y="60" text-anchor="end" font-size="9.5" fill="#5E6B78">90s</text>
<text x="70" y="216" text-anchor="middle" font-size="9.5" fill="#5E6B78">0분</text><text x="214" y="216" text-anchor="middle" font-size="9.5" fill="#5E6B78">2분</text><text x="358" y="216" text-anchor="middle" font-size="9.5" fill="#5E6B78">4분</text><text x="502" y="216" text-anchor="middle" font-size="9.5" fill="#5E6B78">6분</text><text x="646" y="216" text-anchor="middle" font-size="9.5" fill="#5E6B78">8분</text>
<line x1="70" y1="152" x2="650" y2="152" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="310" y="147" font-size="9.5" fill="#5E6B78" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">사용자가 포기하는 시간 ~30s</text>
<path d="M70,168 L71,168 L72,168 L74,168 L75,168 L76,168 L77,168 L78,168 L80,168 L81,168 L82,168 L83,168 L84,168 L86,168 L87,168 L88,168 L89,168 L90,168 L92,168 L93,168 L94,168 L95,168 L96,168 L98,168 L99,168 L100,168 L101,168 L102,168 L104,168 L105,168 L106,168 L107,168 L108,168 L110,168 L111,168 L112,168 L113,168 L114,168 L116,168 L117,168 L118,168 L119,168 L120,168 L122,168 L123,168 L124,168 L125,168 L126,168 L128,168 L129,168 L130,168 L131,168 L132,168 L134,168 L135,168 L136,168 L137,168 L138,168 L140,168 L141,168 L142,167 L143,166 L144,166 L146,165 L147,164 L148,163 L149,162 L150,162 L152,161 L153,160 L154,159 L155,158 L156,158 L158,157 L159,156 L160,155 L161,154 L162,154 L164,153 L165,152 L166,151 L167,150 L168,150 L170,149 L171,148 L172,147 L173,146 L174,146 L176,145 L177,144 L178,143 L179,142 L180,142 L182,141 L183,140 L184,139 L185,138 L186,138 L188,137 L189,136 L190,135 L191,134 L192,134 L194,133 L195,132 L196,131 L197,130 L198,130 L200,129 L201,128 L202,127 L203,126 L204,126 L206,125 L207,124 L208,123 L209,122 L210,122 L212,121 L213,120 L214,119 L215,118 L216,118 L218,117 L219,116 L220,115 L221,114 L222,114 L224,113 L225,112 L226,111 L227,110 L228,110 L230,109 L231,108 L232,107 L233,106 L234,106 L236,105 L237,104 L238,103 L239,102 L240,102 L242,101 L243,100 L244,99 L245,98 L246,98 L248,97 L249,96 L250,95 L251,94 L252,94 L254,93 L255,92 L256,91 L257,90 L258,90 L260,89 L261,88 L262,87 L263,86 L264,86 L266,85 L267,84 L268,83 L269,82 L270,82 L272,81 L273,80 L274,79 L275,78 L276,78 L278,77 L279,76 L280,75 L281,74 L282,74 L284,73 L285,72 L286,72 L287,73 L288,73 L290,73 L291,74 L292,74 L293,74 L294,75 L296,75 L297,75 L298,76 L299,76 L300,76 L302,76 L303,77 L304,77 L305,77 L306,78 L308,78 L309,78 L310,79 L311,79 L312,79 L314,80 L315,80 L316,80 L317,81 L318,81 L320,81 L321,82 L322,82 L323,82 L324,83 L326,83 L327,83 L328,84 L329,84 L330,84 L332,84 L333,85 L334,85 L335,85 L336,86 L338,86 L339,86 L340,87 L341,87 L342,87 L344,88 L345,88 L346,88 L347,89 L348,89 L350,89 L351,90 L352,90 L353,90 L354,91 L356,91 L357,91 L358,92 L359,92 L360,92 L362,92 L363,93 L364,93 L365,93 L366,94 L368,94 L369,94 L370,95 L371,95 L372,95 L374,96 L375,96 L376,96 L377,97 L378,97 L380,97 L381,98 L382,98 L383,98 L384,99 L386,99 L387,99 L388,100 L389,100 L390,100 L392,100 L393,101 L394,101 L395,101 L396,102 L398,102 L399,102 L400,103 L401,103 L402,103 L404,104 L405,104 L406,104 L407,105 L408,105 L410,105 L411,106 L412,106 L413,106 L414,107 L416,107 L417,107 L418,108 L419,108 L420,108 L422,108 L423,109 L424,109 L425,109 L426,110 L428,110 L429,110 L430,111 L431,111 L432,111 L434,112 L435,112 L436,112 L437,113 L438,113 L440,113 L441,114 L442,114 L443,114 L444,115 L446,115 L447,115 L448,116 L449,116 L450,116 L452,116 L453,117 L454,117 L455,117 L456,118 L458,118 L459,118 L460,119 L461,119 L462,119 L464,120 L465,120 L466,120 L467,121 L468,121 L470,121 L471,122 L472,122 L473,122 L474,123 L476,123 L477,123 L478,124 L479,124 L480,124 L482,124 L483,125 L484,125 L485,125 L486,126 L488,126 L489,126 L490,127 L491,127 L492,127 L494,128 L495,128 L496,128 L497,129 L498,129 L500,129 L501,130 L502,130 L503,130 L504,131 L506,131 L507,131 L508,132 L509,132 L510,132 L512,132 L513,133 L514,133 L515,133 L516,134 L518,134 L519,134 L520,135 L521,135 L522,135 L524,136 L525,136 L526,136 L527,137 L528,137 L530,137 L531,138 L532,138 L533,138 L534,139 L536,139 L537,139 L538,140 L539,140 L540,140 L542,140 L543,141 L544,141 L545,141 L546,142 L548,142 L549,142 L550,143 L551,143 L552,143 L554,144 L555,144 L556,144 L557,145 L558,145 L560,145 L561,146 L562,146 L563,146 L564,147 L566,147 L567,147 L568,148 L569,148 L570,148 L572,148 L573,149 L574,149 L575,149 L576,150 L578,150 L579,150 L580,151 L581,151 L582,151 L584,152 L585,152 L586,152 L587,153 L588,153 L590,153 L591,154 L592,154 L593,154 L594,155 L596,155 L597,155 L598,156 L599,156 L600,156 L602,156 L603,157 L604,157 L605,157 L606,158 L608,158 L609,158 L610,159 L611,159 L612,159 L614,160 L615,160 L616,160 L617,161 L618,161 L620,161 L621,162 L622,162 L623,162 L624,163 L626,163 L627,163 L628,164 L629,164 L630,164 L632,164 L633,165 L634,165 L635,165 L636,166 L638,166 L639,166 L640,167 L641,167 L642,167 L644,168 L645,168 L646,168" fill="none" stroke="#D6455D" stroke-width="2.2"/><path d="M70,168 L71,168 L72,168 L74,168 L75,168 L76,168 L77,168 L78,168 L80,168 L81,168 L82,168 L83,168 L84,168 L86,168 L87,168 L88,168 L89,168 L90,168 L92,168 L93,168 L94,168 L95,168 L96,168 L98,168 L99,168 L100,168 L101,168 L102,168 L104,168 L105,168 L106,168 L107,168 L108,168 L110,168 L111,168 L112,168 L113,168 L114,168 L116,168 L117,168 L118,168 L119,168 L120,168 L122,168 L123,168 L124,168 L125,168 L126,168 L128,168 L129,168 L130,168 L131,168 L132,168 L134,168 L135,168 L136,168 L137,168 L138,168 L140,168 L141,168 L142,165 L143,165 L144,165 L146,165 L147,165 L148,165 L149,165 L150,165 L152,165 L153,165 L154,165 L155,165 L156,165 L158,165 L159,165 L160,165 L161,165 L162,165 L164,165 L165,165 L166,165 L167,165 L168,165 L170,165 L171,165 L172,165 L173,165 L174,165 L176,165 L177,165 L178,165 L179,165 L180,165 L182,165 L183,165 L184,165 L185,165 L186,165 L188,165 L189,165 L190,165 L191,165 L192,165 L194,165 L195,165 L196,165 L197,165 L198,165 L200,165 L201,165 L202,165 L203,165 L204,165 L206,165 L207,165 L208,165 L209,165 L210,165 L212,165 L213,165 L214,165 L215,165 L216,165 L218,165 L219,165 L220,165 L221,165 L222,165 L224,165 L225,165 L226,165 L227,165 L228,165 L230,165 L231,165 L232,165 L233,165 L234,165 L236,165 L237,165 L238,165 L239,165 L240,165 L242,165 L243,165 L244,165 L245,165 L246,165 L248,165 L249,165 L250,165 L251,165 L252,165 L254,165 L255,165 L256,165 L257,165 L258,165 L260,165 L261,165 L262,165 L263,165 L264,165 L266,165 L267,165 L268,165 L269,165 L270,165 L272,165 L273,165 L274,165 L275,165 L276,165 L278,165 L279,165 L280,165 L281,165 L282,165 L284,165 L285,165 L286,168 L287,168 L288,168 L290,168 L291,168 L292,168 L293,168 L294,168 L296,168 L297,168 L298,168 L299,168 L300,168 L302,168 L303,168 L304,168 L305,168 L306,168 L308,168 L309,168 L310,168 L311,168 L312,168 L314,168 L315,168 L316,168 L317,168 L318,168 L320,168 L321,168 L322,168 L323,168 L324,168 L326,168 L327,168 L328,168 L329,168 L330,168 L332,168 L333,168 L334,168 L335,168 L336,168 L338,168 L339,168 L340,168 L341,168 L342,168 L344,168 L345,168 L346,168 L347,168 L348,168 L350,168 L351,168 L352,168 L353,168 L354,168 L356,168 L357,168 L358,168 L359,168 L360,168 L362,168 L363,168 L364,168 L365,168 L366,168 L368,168 L369,168 L370,168 L371,168 L372,168 L374,168 L375,168 L376,168 L377,168 L378,168 L380,168 L381,168 L382,168 L383,168 L384,168 L386,168 L387,168 L388,168 L389,168 L390,168 L392,168 L393,168 L394,168 L395,168 L396,168 L398,168 L399,168 L400,168 L401,168 L402,168 L404,168 L405,168 L406,168 L407,168 L408,168 L410,168 L411,168 L412,168 L413,168 L414,168 L416,168 L417,168 L418,168 L419,168 L420,168 L422,168 L423,168 L424,168 L425,168 L426,168 L428,168 L429,168 L430,168 L431,168 L432,168 L434,168 L435,168 L436,168 L437,168 L438,168 L440,168 L441,168 L442,168 L443,168 L444,168 L446,168 L447,168 L448,168 L449,168 L450,168 L452,168 L453,168 L454,168 L455,168 L456,168 L458,168 L459,168 L460,168 L461,168 L462,168 L464,168 L465,168 L466,168 L467,168 L468,168 L470,168 L471,168 L472,168 L473,168 L474,168 L476,168 L477,168 L478,168 L479,168 L480,168 L482,168 L483,168 L484,168 L485,168 L486,168 L488,168 L489,168 L490,168 L491,168 L492,168 L494,168 L495,168 L496,168 L497,168 L498,168 L500,168 L501,168 L502,168 L503,168 L504,168 L506,168 L507,168 L508,168 L509,168 L510,168 L512,168 L513,168 L514,168 L515,168 L516,168 L518,168 L519,168 L520,168 L521,168 L522,168 L524,168 L525,168 L526,168 L527,168 L528,168 L530,168 L531,168 L532,168 L533,168 L534,168 L536,168 L537,168 L538,168 L539,168 L540,168 L542,168 L543,168 L544,168 L545,168 L546,168 L548,168 L549,168 L550,168 L551,168 L552,168 L554,168 L555,168 L556,168 L557,168 L558,168 L560,168 L561,168 L562,168 L563,168 L564,168 L566,168 L567,168 L568,168 L569,168 L570,168 L572,168 L573,168 L574,168 L575,168 L576,168 L578,168 L579,168 L580,168 L581,168 L582,168 L584,168 L585,168 L586,168 L587,168 L588,168 L590,168 L591,168 L592,168 L593,168 L594,168 L596,168 L597,168 L598,168 L599,168 L600,168 L602,168 L603,168 L604,168 L605,168 L606,168 L608,168 L609,168 L610,168 L611,168 L612,168 L614,168 L615,168 L616,168 L617,168 L618,168 L620,168 L621,168 L622,168 L623,168 L624,168 L626,168 L627,168 L628,168 L629,168 L630,168 L632,168 L633,168 L634,168 L635,168 L636,168 L638,168 L639,168 L640,168 L641,168 L642,168 L644,168 L645,168 L646,168" fill="none" stroke="#1F8A4C" stroke-width="2.2"/>
<text x="293" y="76" font-size="10" font-weight="700" fill="#D6455D">무제한 대기열: 최대 80s</text>
<text x="466" y="101" font-size="10" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">급증이 끝나고 5분 뒤에야 회복</text>
<text x="310" y="184" font-size="10" fill="#166B3A">대기 2s 상한: 응답 ≤ 22s, 넘치는 요청 60건은 즉시 503</text>
<text x="20" y="240" font-size="10" fill="#5E6B78">세로축 = 새로 들어온 요청의 응답 시간 (LLM 20s + 대기) · 처리량 1건/s · 평소 0.8건/s</text>
</svg>
<figcaption>대기열에 상한이 없을 때 생기는 큐 붕괴(단순 계산). 들어오는 요청이 처리량을 넘는 2분 동안 대기열이 쌓여 응답 시간이 80초까지 오르고, 급증이 끝난 뒤에도 쌓인 대기열을 소화하느라 5분 동안 모든 사용자가 느린 응답을 받는다. 그 사이 대부분은 이미 포기했으므로 서버는 아무도 보지 않는 답을 만드느라 돈을 쓴다. 대기를 2초로 제한하면 넘치는 요청만 즉시 503 을 받고 나머지는 평소 속도를 유지한다.</figcaption>
</figure>

### 계층별 상한

| 계층 | 수단 |
|---|---|
| 프로세스 | `asyncio.Semaphore` |
| 인스턴스 | 워커 수 × 프로세스 상한 |
| 테넌트/사용자 | Redis 기반 요청·토큰 레이트 리밋 |
| 제공자 | 모델 API의 rate limit (429 시 백오프) |

**가장 안쪽 상한(제공자)을 넘지 않도록 바깥 상한을 잡는다.** 안 그러면 우리 서버는 통과시켰는데 API에서 429가 나 사용자만 실패한다.

## 4. 타임아웃 예산 — 총액을 정하고 나눠 쓴다

요청 하나의 총 예산을 정하고, 단계별로 배분한다. 단계마다 따로 타임아웃을 두면 **합이 총 예산을 넘는다.**

```python
import time, asyncio

class Budget:
    def __init__(self, total: float):
        self.deadline = time.monotonic() + total

    def remaining(self) -> float:
        return max(0.0, self.deadline - time.monotonic())

    async def run(self, coro, reserve: float = 0.0):
        left = self.remaining() - reserve
        if left <= 0:
            raise asyncio.TimeoutError("예산 소진")
        return await asyncio.wait_for(coro, timeout=left)

budget = Budget(total=30.0)
docs = await budget.run(retriever.ainvoke(q), reserve=20.0)   # 생성용 20초 남겨둔다
answer = await budget.run(chain.ainvoke({"context": docs, "question": q}))
```

`reserve` 가 핵심이다. 검색이 예산을 다 써 버리면 생성할 시간이 없다. **뒤 단계 몫을 미리 떼어 놓는다.**

```python
llm = ChatAnthropic(model="claude-opus-5", timeout=30.0, max_retries=2)
```

> 클라이언트 타임아웃은 **재시도 횟수를 곱해서** 생각해야 한다. `timeout=30, max_retries=2` 면 최악의 경우 90초다. 로드밸런서 타임아웃이 60초라면 그 전에 연결이 끊긴다. **가장 바깥 타임아웃이 가장 커야 한다.**

<figure>
<svg width="680" viewBox="0 0 680 290" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="130" y1="20" x2="130" y2="130" stroke="#E1E7EC"/><text x="130" y="144" text-anchor="middle" font-size="9.5" fill="#5E6B78">0s</text><line x1="290" y1="20" x2="290" y2="130" stroke="#E1E7EC"/><text x="290" y="144" text-anchor="middle" font-size="9.5" fill="#5E6B78">10s</text><line x1="450" y1="20" x2="450" y2="130" stroke="#E1E7EC"/><text x="450" y="144" text-anchor="middle" font-size="9.5" fill="#5E6B78">20s</text><line x1="610" y1="20" x2="610" y2="130" stroke="#E1E7EC"/><text x="610" y="144" text-anchor="middle" font-size="9.5" fill="#5E6B78">30s</text>
<text x="20" y="18" font-size="11" font-weight="700" fill="#22303C">총 예산 30s · 생성 몫 20s 예약 → 검색 상한 10s</text>
<text x="20" y="44" font-size="10" fill="#22303C">평소</text><rect x="130" y="28" width="24" height="24" rx="4" fill="#A9B3DE" stroke="#3D4A8C"/><text x="142" y="44" text-anchor="middle" font-size="9.5" fill="#22303C">검색</text><rect x="154" y="28" width="104" height="24" rx="4" fill="#A8D5B7" stroke="#1F8A4C"/><text x="206" y="44" text-anchor="middle" font-size="9.5" fill="#22303C">생성 6.5s</text><rect x="258" y="28" width="352" height="24" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="434" y="44" text-anchor="middle" font-size="9.5" fill="#22303C">여유</text>
<text x="20" y="80" font-size="10" fill="#22303C">검색 지연</text><rect x="130" y="64" width="160" height="24" rx="4" fill="#A9B3DE" stroke="#3D4A8C"/><text x="210" y="80" text-anchor="middle" font-size="9.5" fill="#22303C">검색 — 10s 에서 끊김</text><rect x="290" y="64" width="320" height="24" rx="4" fill="#A8D5B7" stroke="#1F8A4C"/><text x="450" y="80" text-anchor="middle" font-size="9.5" fill="#22303C">생성 몫 20s 는 그대로</text>
<text x="20" y="116" font-size="10" fill="#D6455D">예약 없음</text><rect x="130" y="100" width="432" height="24" rx="4" fill="#A9B3DE" stroke="#3D4A8C"/><text x="346" y="116" text-anchor="middle" font-size="9.5" fill="#22303C">검색 27s</text><rect x="562" y="100" width="48" height="24" rx="4" fill="#F6C9D1" stroke="#D6455D"/><text x="586" y="116" text-anchor="middle" font-size="9.5" fill="#22303C">3s</text><text x="616" y="116" font-size="9.5" fill="#D6455D">생성 불가</text>
<text x="20" y="176" font-size="11" font-weight="700" fill="#22303C">바깥 타임아웃이 안쪽 최악보다 커야 한다</text>
<rect x="130" y="188" width="336" height="26" rx="4" fill="#F4F7F9" stroke="#9AAAB8"/><text x="138" y="205" font-size="9.5" fill="#22303C">로드밸런서 60s</text>
<rect x="130" y="222" width="166" height="22" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="214" y="237" text-anchor="middle" font-size="9.5" fill="#D6455D">첫 시도 30s</text><rect x="298" y="222" width="166" height="22" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="382" y="237" text-anchor="middle" font-size="9.5" fill="#D6455D">재시도 1 30s</text><rect x="466" y="222" width="166" height="22" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="550" y="237" text-anchor="middle" font-size="9.5" fill="#D6455D">재시도 2 30s</text>
<line x1="466" y1="184" x2="466" y2="252" stroke="#D6455D" stroke-width="2"/><text x="466" y="268" text-anchor="middle" font-size="9.5" fill="#D6455D">여기서 연결이 끊김 → 마지막 재시도는 버려진 일</text>
<text x="20" y="237" font-size="10" fill="#22303C">timeout=30</text><text x="20" y="251" font-size="10" fill="#22303C">max_retries=2</text>
</svg>
<figcaption>타임아웃 예산의 두 원칙. 위: 총 30초를 정하고 생성에 필요한 20초를 먼저 떼어 두면, 검색이 아무리 느려도 10초에서 끊겨 생성은 제 몫을 받는다. 예약 없이 단계마다 넉넉한 타임아웃을 주면 앞 단계가 시간을 다 써 버려 결국 답을 못 낸다. 아래: 시도당 30초 × 3회 = 최악 90초인데 바깥 로드밸런서가 60초면, 서버는 사용자가 이미 연결을 잃은 뒤에도 재시도를 계속한다. 바깥으로 갈수록 타임아웃이 커지도록 맞춘다.</figcaption>
</figure>

## 5. 취소 — 돈이 걸린 문제

```python
task = asyncio.create_task(chain.ainvoke(x))
try:
    result = await asyncio.wait_for(asyncio.shield(task), timeout=t)
except asyncio.TimeoutError:
    task.cancel()                     # 반드시 취소한다
    await asyncio.gather(task, return_exceptions=True)   # 정리 대기
```

**타임아웃만 걸고 태스크를 취소하지 않으면** 백그라운드에서 계속 돌며 출력 토큰을 소비한다. 사용자는 이미 에러 화면을 봤는데 요금은 나간다.

스트리밍에서는 클라이언트 연결 종료가 곧 취소 신호다. `is_disconnected()` 를 청크마다 확인하는 것이 그래서 중요하다.

## 6. 상태 없는 서버 만들기

```python
# ✗ 인스턴스가 여러 대면 무너진다
store: dict[str, InMemoryChatMessageHistory] = {}
```

인메모리 이력은 **① 프로세스 재시작 시 소실, ② 인스턴스 간 미공유, ③ 무한 증가** 세 가지 문제를 동시에 갖는다. 로드밸런서가 다음 요청을 다른 인스턴스로 보내면 대화가 끊긴다.

```python
def get_history(session_id: str):
    return RedisChatMessageHistory(session_id, url=REDIS_URL, ttl=60 * 60 * 24 * 7)
```

**TTL을 반드시 건다.** 안 걸면 Redis가 무한히 자란다. 세션 키에는 테넌트 접두사를 붙여 격리한다: `f"{tenant}:{conversation_id}"`.

## 7. 클라이언트·커넥션 재사용

```python
# ✗ 요청마다 새 클라이언트 — 커넥션 풀·TLS 핸드셰이크를 매번 새로
@app.post("/chat")
async def chat(req):
    llm = ChatAnthropic(model="claude-opus-5")
    ...

# ○ 앱 수명주기에 한 번
@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.llm = ChatAnthropic(model="claude-opus-5", max_tokens=4096, timeout=30.0)
    app.state.chain = build_chain(app.state.llm)
    yield
```

체인 구성도 요청마다 하지 않는다. **프롬프트 캐싱 관점에서도 중요하다** — 매번 다시 만들면서 시스템 프롬프트에 미세한 차이가 생기면 캐시가 통째로 무효화된다.

## 8. 워커 구성

LLM 서빙은 **I/O 대기가 압도적**이라 CPU 코어 수 기준의 관례가 맞지 않는다.

| 구성 | 근거 |
|---|---|
| 프로세스 수 | CPU 코어 수 정도 (JSON 직렬화·토크나이징 등 CPU 작업 몫) |
| 프로세스당 동시 요청 | 수십~수백 (I/O 대기이므로 많이 가능) |
| 제한 요소 | **CPU가 아니라 제공자 rate limit과 예산** |

```bash
uvicorn app:api --workers 4 --timeout-keep-alive 75
```

> **오토스케일링 지표를 CPU 사용률로 잡으면 안 된다.** LLM 서버는 CPU가 10% 인데도 포화 상태일 수 있다. **동시 진행 요청 수**나 **큐 대기 시간**을 지표로 삼는다.

## 9. 우아한 종료

배포 시 진행 중인 스트리밍이 끊기면 사용자는 답변을 절반만 받는다.

```bash
uvicorn app:api --workers 4 --timeout-graceful-shutdown 30
```

uvicorn 은 SIGTERM 을 받으면 새 연결을 받지 않고, 진행 중인 요청이 끝나기를 지정한 시간만큼 기다린 뒤 종료한다. `lifespan` 의 `yield` 뒤는 **그 다음에** 실행되므로 클라이언트·커넥션 정리에 쓴다.

```python
@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http = httpx.AsyncClient()
    yield
    await app.state.http.aclose()     # 진행 중 요청이 다 끝난 뒤 실행된다
```

- 컨테이너 `terminationGracePeriodSeconds` 를 **최대 응답 시간보다 길게** 잡는다
- SIGTERM 수신 후 새 요청은 거부(readiness probe 실패)하고 진행 중인 것만 마무리
- 스트리밍이 있으면 30초는 잡아야 한다

## 10. 관측 — 무엇을 지표로 볼 것인가

| 지표 | 왜 |
|---|---|
| **TTFT** (첫 토큰까지) | 체감 속도의 실질 지표 |
| 총 응답 시간 (p50/p95/p99) | p99가 중요 — 평균은 거짓말한다 |
| 동시 진행 요청 수 | 포화도 |
| 큐 대기 시간 | 백프레셔 발동 임박 신호 |
| 요청당 토큰·비용 | 예산 관리 |
| 429/503 비율 | 상한이 적절한지 |
| **취소율** | 사용자가 기다리다 포기하는 비율 |

```python
request_id = req.headers.get("x-request-id", str(uuid4()))
result = await chain.ainvoke(x, config={
    "metadata": {"request_id": request_id, "tenant": tenant, "route": "chat"},
    "run_name": "chat-rag",
})
```

**요청 ID를 애플리케이션 로그와 LLM 추적 양쪽에 넣는다.** 사용자가 "아까 그 답변이 이상했다"고 할 때 그 실행을 특정할 수 있는 유일한 방법이다.

## 11. 성능 저하 시 우아한 축소

전체 실패보다 **품질을 낮춘 응답**이 낫다.

```python
async def answer(q, budget):
    try:
        return await budget.run(full_rag_chain.ainvoke(q), reserve=15.0)
    except (asyncio.TimeoutError, RateLimitError):
        return await fast_chain.ainvoke(q)        # 리랭킹 생략 + 싼 모델
```

| 부하 단계 | 조치 |
|---|---|
| 정상 | 하이브리드 검색 + 리랭킹 + Opus |
| 혼잡 | 리랭킹 생략, `k` 축소 |
| 과부하 | Haiku 로 폴백 |
| 포화 | 503 + `Retry-After` |

## 정리

- **끝까지 비동기.** 체인 안의 동기 I/O 한 줄이 서버 전체를 막는다
- 스트리밍은 **취소 감지 + 에러를 스트림 안으로 + 프록시 버퍼링 해제**
- 세마포어만으로는 부족하다 — **대기도 유한하게**, 넘치면 즉시 503
- 타임아웃은 **총 예산을 정하고 단계에 배분**, 뒤 단계 몫을 예약
- 타임아웃 시 **태스크를 반드시 취소**한다 (안 하면 요금이 나간다)
- 이력·클라이언트·체인은 **요청 밖에서** 관리
- 오토스케일 지표는 CPU가 아니라 **동시 요청 수**
- 스트리밍은 **헤더를 보낸 순간 200 확정** — 인증·검증은 스트림을 열기 전에
- 상한 없는 대기열은 급증이 끝난 뒤에도 **몇 분씩 전원을 느리게** 만든다 (큐 붕괴)
- 타임아웃은 **바깥일수록 크게** — 시도당 시간 × (재시도 + 1) 이 로드밸런서 한도 안에 들어와야 한다
- 종료는 `--timeout-graceful-shutdown` 으로 진행 중 요청을 기다리고, `lifespan` 의 `yield` 뒤에서 자원을 정리
