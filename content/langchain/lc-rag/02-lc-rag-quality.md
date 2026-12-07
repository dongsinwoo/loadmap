---
id: lc-rag-quality
title: "검색 품질 올리기 — 하이브리드·리랭킹·질의 변환"
level: advanced
minutes: 34
tags: ["RAG", "하이브리드검색", "리랭킹"]
prereq: [lc-rag-pipeline]
summary: "벡터 검색만으로 부족한 이유와 그 처방"
---

> 기본 RAG를 만들고 나면 "그럭저럭 되는데 결정적일 때 틀린다"는 상태에 도달한다. 원인은 대부분 **벡터 검색 단독의 한계**다. 이 장은 그 한계를 넘는 세 가지 기법을 다룬다.

## 1. 벡터 검색이 못하는 것

임베딩은 **의미**를 잡지만 **정확한 문자열**에는 약하다.

| 질의 | 벡터 검색 | 이유 |
|---|---|---|
| "에러 코드 `E-4021` 의 원인" | **자주 실패** | 코드·품번은 의미 벡터로 구별이 안 된다 |
| "2024년 3분기 매출" | 약함 | 숫자와 날짜는 임베딩이 뭉갠다 |
| "`torch.gather` 사용법" | 약함 | 함수명 정확 일치가 중요 |
| "메모리 누수를 막는 방법" | **강함** | 의미 기반 질문 |

$$\text{임베딩} \approx \text{의미}, \qquad \text{BM25} \approx \text{어휘 일치}$$

**둘은 서로의 약점을 보완한다.** 그래서 실무 RAG는 거의 항상 둘을 섞는다.

## 2. 하이브리드 검색

```python
from langchain_community.retrievers import BM25Retriever
from langchain.retrievers import EnsembleRetriever

bm25 = BM25Retriever.from_documents(chunks)
bm25.k = 5

vector = vs.as_retriever(search_kwargs={"k": 5})

hybrid = EnsembleRetriever(
    retrievers=[bm25, vector],
    weights=[0.4, 0.6],
)
```

`EnsembleRetriever` 는 **RRF(Reciprocal Rank Fusion)** 로 두 순위를 합친다. 점수 척도가 서로 달라도 순위만 쓰므로 안전하다.

$$\text{RRF}(d) = \sum_{r \in \text{retrievers}} \frac{w_r}{k + \text{rank}_r(d)}$$

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="20" font-size="11.5" font-weight="700" fill="#22303C">질의 "E-4021 에러 원인" · RRF(k=60, 에러 코드용 가중치 BM25 0.6 : 벡터 0.4)</text>
<g font-size="10.5" font-weight="700" fill="#5E6B78"><text x="30" y="46">문서</text><text x="270" y="46">BM25 순위</text><text x="370" y="46">벡터 순위</text><text x="470" y="46">RRF 점수</text><text x="580" y="46">최종</text></g>
<rect x="20" y="50" width="640" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="30" y="66" font-size="10.5" fill="#22303C">err_codes p7 (E-4021 정의)</text><text x="300" y="66" text-anchor="middle" font-size="10.5" fill="#8A4B12">1</text><text x="400" y="66" text-anchor="middle" font-size="10.5" fill="#3D4A8C">6</text><text x="500" y="66" text-anchor="middle" font-size="10.5" fill="#22303C">15.90e-3</text><text x="600" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">1위</text><rect x="20" y="78" width="640" height="24" rx="4" fill="#FFF" stroke="#E1E7EC"/><text x="30" y="94" font-size="10.5" fill="#22303C">troubleshoot p12</text><text x="300" y="94" text-anchor="middle" font-size="10.5" fill="#8A4B12">5</text><text x="400" y="94" text-anchor="middle" font-size="10.5" fill="#3D4A8C">1</text><text x="500" y="94" text-anchor="middle" font-size="10.5" fill="#22303C">15.79e-3</text><text x="600" y="94" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">2위</text><rect x="20" y="106" width="640" height="24" rx="4" fill="#FFF" stroke="#E1E7EC"/><text x="30" y="122" font-size="10.5" fill="#22303C">hw_manual p42</text><text x="300" y="122" text-anchor="middle" font-size="10.5" fill="#8A4B12">—</text><text x="400" y="122" text-anchor="middle" font-size="10.5" fill="#3D4A8C">2</text><text x="500" y="122" text-anchor="middle" font-size="10.5" fill="#22303C">6.45e-3</text><text x="600" y="122" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">5위</text><rect x="20" y="134" width="640" height="24" rx="4" fill="#FFF" stroke="#E1E7EC"/><text x="30" y="150" font-size="10.5" fill="#22303C">release_notes</text><text x="300" y="150" text-anchor="middle" font-size="10.5" fill="#8A4B12">2</text><text x="400" y="150" text-anchor="middle" font-size="10.5" fill="#3D4A8C">—</text><text x="500" y="150" text-anchor="middle" font-size="10.5" fill="#22303C">9.68e-3</text><text x="600" y="150" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">4위</text><rect x="20" y="162" width="640" height="24" rx="4" fill="#FFF" stroke="#E1E7EC"/><text x="30" y="178" font-size="10.5" fill="#22303C">faq p3</text><text x="300" y="178" text-anchor="middle" font-size="10.5" fill="#8A4B12">4</text><text x="400" y="178" text-anchor="middle" font-size="10.5" fill="#3D4A8C">3</text><text x="500" y="178" text-anchor="middle" font-size="10.5" fill="#22303C">15.72e-3</text><text x="600" y="178" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">3위</text>
<text x="340" y="218" text-anchor="middle" font-size="10.5" fill="#5E6B78">벡터 검색만 쓰면 정답(err_codes)이 6위라 k=4 에 못 든다 — BM25 의 정확 일치 1위가 최종 1위로 끌어올린다 (순위는 예시, 점수는 실제 계산)</text>
</svg>
<figcaption>하이브리드 검색의 순위 합산 예. 에러 코드처럼 정확한 문자열이 핵심인 질문에서 벡터 검색은 의미가 비슷한 문서(문제 해결 가이드)를 먼저 내놓고 정답 문서를 6위로 밀어낸다. BM25 는 "E-4021" 이라는 토큰이 그대로 들어간 문서를 1위로 찾는다. RRF 는 점수 대신 순위만 써서 두 결과를 합치므로, 척도가 다른 두 검색기를 안전하게 섞을 수 있다.</figcaption>
</figure>

**가중치 기준**

| 문서 성격 | weights (BM25, 벡터) |
|---|---|
| 기술 문서, 코드, 매뉴얼 (고유명사 많음) | 0.5 : 0.5 |
| 일반 산문, FAQ | 0.3 : 0.7 |
| 로그, 에러 코드 | 0.6 : 0.4 |

> **한국어 BM25는 토크나이저를 조심해야 한다.** 기본 공백 분리는 조사가 붙어("메모리를" ≠ "메모리") 매칭률이 떨어진다. `kiwipiepy` 같은 형태소 분석기를 `preprocess_func` 로 넣으면 크게 개선된다.

```python
from kiwipiepy import Kiwi
kiwi = Kiwi()
bm25 = BM25Retriever.from_documents(
    chunks,
    preprocess_func=lambda t: [tok.form for tok in kiwi.tokenize(t)],
)
```

## 3. 리랭킹 — 정확도의 가장 큰 한 방

검색기는 빠르지만 대충 본다. **리랭커(reranker)** 는 느리지만 정확하다. 그래서 **넓게 뽑고 정밀하게 추린다.**

$$\text{후보 20~50개} \xrightarrow{\text{리랭커}} \text{상위 3~5개}$$

| | 방식 | 속도 | 정확도 |
|---|---|---|---|
| **Bi-encoder** (임베딩) | 질문·문서를 **따로** 벡터화 후 비교 | 빠름 | 보통 |
| **Cross-encoder** (리랭커) | 질문·문서를 **함께** 넣어 관련도 예측 | 느림 | **높음** |

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lg1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">Bi-encoder (임베딩 검색)</text>
<rect x="30" y="36" width="110" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="85" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">질문</text><rect x="200" y="36" width="110" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="255" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">문서</text><rect x="30" y="96" width="110" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="85" y="120" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">인코더</text><rect x="200" y="96" width="110" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="255" y="113" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">인코더</text><text x="255" y="128" text-anchor="middle" font-size="10" fill="#3D4A8C">(미리 계산)</text>
<circle cx="85" cy="168" r="8" fill="#3D4A8C"/><circle cx="255" cy="168" r="8" fill="#3D4A8C"/><text x="170" y="172" text-anchor="middle" font-size="11" fill="#22303C">cos( · , · )</text>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#lg1)"><path d="M85,72 V94"/><path d="M255,72 V94"/><path d="M85,136 V158"/><path d="M255,136 V158"/></g>
<text x="170" y="204" text-anchor="middle" font-size="10.5" fill="#22303C">문서 벡터는 인덱싱 때 한 번만 → 수백만 개도 ms 단위</text><text x="170" y="220" text-anchor="middle" font-size="10" fill="#5E6B78">대신 질문과 문서가 서로를 보지 못한 채 요약된다</text>
<line x1="340" y1="20" x2="340" y2="220" stroke="#E1E7EC"/>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">Cross-encoder (리랭커)</text>
<rect x="400" y="36" width="220" height="36" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="510" y="51" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">[질문] [SEP] [문서]</text><text x="510" y="66" text-anchor="middle" font-size="10" fill="#22303C">함께 입력</text><rect x="440" y="96" width="140" height="40" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="113" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">트랜스포머</text><text x="510" y="128" text-anchor="middle" font-size="10" fill="#166B3A">단어끼리 어텐션</text>
<rect x="485" y="156" width="50" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="510" y="172" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">0.93</text>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#lg1)"><path d="M510,72 V94"/><path d="M510,136 V154"/></g>
<text x="510" y="204" text-anchor="middle" font-size="10.5" fill="#22303C">질문의 "E-4021" 이 문서의 "E-4021" 을 직접 본다</text><text x="510" y="220" text-anchor="middle" font-size="10" fill="#5E6B78">후보마다 한 번씩 추론 → 20~50 개가 한계</text>
</svg>
<figcaption>두 방식의 차이. 바이 인코더는 질문과 문서를 따로 하나의 벡터로 압축한 뒤 거리만 재므로, 문서 쪽을 미리 계산해 둘 수 있어 엄청나게 빠르지만 세부 일치를 놓친다. 크로스 인코더는 질문과 문서를 한 입력으로 넣어 모든 단어 쌍 사이에 어텐션을 계산하므로 훨씬 정확하지만, 질문이 들어올 때마다 후보 하나하나를 새로 읽어야 한다. 그래서 바이 인코더로 후보를 뽑고 크로스 인코더로 다시 순위를 매긴다.</figcaption>
</figure>

Cross-encoder가 정확한 이유는 질문과 문서를 같이 보기 때문이다. 대신 후보마다 모델을 한 번씩 돌려야 해서 전체 문서에는 쓸 수 없다.

```python
from langchain.retrievers import ContextualCompressionRetriever
from langchain_community.cross_encoders import HuggingFaceCrossEncoder
from langchain.retrievers.document_compressors import CrossEncoderReranker

model = HuggingFaceCrossEncoder(model_name="BAAI/bge-reranker-v2-m3")
reranker = CrossEncoderReranker(model=model, top_n=4)

retriever = ContextualCompressionRetriever(
    base_compressor=reranker,
    base_retriever=hybrid,     # 후보를 넉넉히 (k=20) 주는 검색기
)
```

> **리랭킹은 RAG 품질 개선의 가성비 1위다.** 청킹 전략을 바꾸거나 임베딩 모델을 갈아치우는 것보다 손이 적게 가면서 효과가 크다. "정답 문서가 8등이라 `k=4`에 안 들어왔다"는 상황이 대부분 해결된다. `bge-reranker-v2-m3` 는 한국어를 포함한 다국어를 지원한다.

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="30" y="14" width="620" height="34" rx="6" fill="#9AAAB8" opacity="0.18" stroke="#9AAAB8"/><text x="340" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">전체 청크</text><text x="340" y="43" text-anchor="middle" font-size="10" fill="#22303C">50,000</text><rect x="110" y="56" width="460" height="34" rx="6" fill="#B7791F" opacity="0.24" stroke="#B7791F"/><text x="340" y="71" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">메타데이터 필터</text><text x="340" y="85" text-anchor="middle" font-size="10" fill="#22303C">8,000</text><rect x="170" y="98" width="340" height="34" rx="6" fill="#3D4A8C" opacity="0.3" stroke="#3D4A8C"/><text x="340" y="113" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">하이브리드 검색</text><text x="340" y="127" text-anchor="middle" font-size="10" fill="#22303C">상위 20</text><rect x="230" y="140" width="220" height="34" rx="6" fill="#1F8A4C" opacity="0.36" stroke="#1F8A4C"/><text x="340" y="155" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">리랭커 (cross-encoder)</text><text x="340" y="169" text-anchor="middle" font-size="10" fill="#22303C">상위 4</text><rect x="280" y="182" width="120" height="34" rx="6" fill="#8B3DBE" opacity="0.42" stroke="#8B3DBE"/><text x="340" y="197" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">LLM 생성</text><text x="340" y="211" text-anchor="middle" font-size="10" fill="#22303C">답 + 출처</text>
<g font-size="10" fill="#5E6B78"><text x="580" y="77">거의 공짜 · 정확</text><text x="520" y="119">빠름 · 대충</text><text x="460" y="161">느림 · 정밀 (20 번 추론)</text><text x="410" y="203">가장 비쌈</text></g>
<text x="20" y="120" font-size="10" fill="#5E6B78">단계마다 후보를 줄이고</text><text x="20" y="136" font-size="10" fill="#5E6B78">뒤로 갈수록 비싸고</text><text x="20" y="152" font-size="10" fill="#5E6B78">정확한 방법을 쓴다</text><text x="20" y="168" font-size="10" fill="#5E6B78">(예시 개수)</text>
</svg>
<figcaption>검색 품질을 올리는 다단계 깔때기. 확실한 조건(카테고리·연도)으로 후보를 먼저 거르고, 빠른 검색기로 넉넉히 20 개쯤 뽑은 뒤, 질문과 문서를 함께 읽는 비싼 리랭커로 정말 관련 있는 몇 개만 남긴다. 비싼 모델일수록 적은 후보에만 쓰기 때문에 전체 비용은 크게 늘지 않으면서 정확도는 마지막 단계 수준에 가까워진다.</figcaption>
</figure>

## 4. 질의 변환 — 질문 자체를 고친다

사용자 질문이 검색에 부적합한 경우가 많다. 짧거나, 대명사가 있거나, 여러 질문이 섞여 있다.

### 다중 질의 (Multi-Query)

```python
from langchain.retrievers.multi_query import MultiQueryRetriever

mq = MultiQueryRetriever.from_llm(retriever=vector, llm=cheap_llm)
```

LLM이 질문을 3~5개 변형으로 바꿔 각각 검색하고 결과를 합친다. **표현이 달라 못 찾던 문서**를 잡는다. 대신 LLM 호출과 검색이 여러 번 일어나 느리고 비싸다 — **싼 모델을 쓴다.**

### HyDE — 가상 답변으로 검색

```python
hyde_prompt = ChatPromptTemplate.from_template(
    "다음 질문에 대한 가상의 문서 단락을 한 문단으로 작성해라. "
    "정확할 필요는 없고 형식과 어휘가 실제 문서와 비슷하면 된다.\n질문: {q}"
)
hyde = hyde_prompt | cheap_llm | StrOutputParser() | vector
```

**질문과 답변은 문체가 다르다.** 질문("DMA가 뭐야?")과 문서("DMA는 CPU 개입 없이…")는 임베딩 공간에서 생각보다 멀다. 가상 답변을 만들어 그걸로 검색하면 문서와의 거리가 가까워진다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<ellipse cx="150" cy="110" rx="130" ry="95" fill="none" stroke="#E1E7EC"/>
<circle cx="249" cy="82" r="6" fill="#1F8A4C"/><circle cx="255" cy="90" r="6" fill="#1F8A4C"/><circle cx="244" cy="74" r="6" fill="#1F8A4C"/><text x="249" y="114" text-anchor="middle" font-size="10.5" fill="#166B3A">실제 문서 단락들</text>
<circle cx="167" cy="38" r="7" fill="#D6455D"/><text x="177" y="42" font-size="10.5" fill="#D6455D">질문 "DMA가 뭐야?"</text>
<circle cx="238" cy="78" r="7" fill="#8B3DBE"/><text x="226" y="66" text-anchor="end" font-size="10.5" fill="#8B3DBE" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">가상 답변</text>
<path d="M167,38 Q216,38 237,72" fill="none" stroke="#8B3DBE" stroke-dasharray="4 3"/>
<g font-size="10.5" fill="#22303C"><text x="330" y="40" font-weight="700">질문과 문서는 문체가 다르다</text><text x="330" y="58">질문: 짧고 의문형 · "뭐야?"</text><text x="330" y="76">문서: 길고 서술형 · "DMA 는 … 이다"</text>
<text x="330" y="108" font-weight="700" fill="#8B3DBE">HyDE</text><text x="330" y="126">① LLM 이 그럴듯한 답 단락을 지어낸다</text><text x="330" y="144">② 그 단락을 임베딩해 검색한다</text><text x="330" y="162" fill="#5E6B78">내용이 틀려도 문체·어휘가 문서와 같아</text><text x="330" y="178" fill="#5E6B78">벡터 공간에서 실제 문서 근처에 떨어진다</text></g>
</svg>
<figcaption>HyDE 가 검색을 돕는 이유(개념도). 같은 주제라도 짧은 질문과 서술형 문서 단락은 임베딩 공간에서 꽤 떨어져 있을 수 있다. 질문으로 직접 검색하는 대신, 싼 모델로 "이런 문서가 있을 것 같다"는 가상 답변을 먼저 만들고 그것으로 검색하면 실제 문서와 비슷한 형태라 이웃을 더 잘 찾는다. 가상 답변은 검색용일 뿐 사용자에게 보여 주지 않는다.</figcaption>
</figure>

### 대화 맥락 반영 — 질의 재작성

```python
REWRITE = ChatPromptTemplate.from_messages([
    ("system", "대화 이력을 참고해 마지막 질문을 독립적으로 이해 가능한 "
               "완전한 질문으로 다시 써라. 답하지 말고 질문만 출력해라."),
    MessagesPlaceholder("history"),
    ("human", "{question}"),
])
```

> 멀티턴 챗봇에서 **이 단계가 없으면 RAG가 무너진다.** "그럼 그건 어떻게 설정해?" 라는 질문을 그대로 임베딩하면 아무것도 검색되지 않는다. "그건"이 무엇인지 이력에서 풀어내 완전한 질문으로 바꿔야 한다. 대화형 RAG의 필수 단계다.

## 5. 메타데이터 필터링

의미 검색 전에 **후보 자체를 줄이는 것**이 가장 확실하다.

```python
retriever = vs.as_retriever(
    search_kwargs={"k": 4, "filter": {"category": "hardware", "year": 2024}}
)
```

사용자가 "2024년 하드웨어 문서에서만" 이라고 지정할 수 있다면 필터가 답이다. LLM에게 필터를 뽑게 하는 방법(`SelfQueryRetriever`)도 있지만, **UI에서 사용자가 직접 고르게 하는 편이 훨씬 안정적이고 싸다.**

## 6. 부모 문서 검색 — 작게 찾고 크게 준다

**검색에 좋은 크기와 답변에 좋은 크기가 다르다.** 작은 청크는 정확히 매칭되지만 문맥이 부족하고, 큰 청크는 반대다.

```python
from langchain.retrievers import ParentDocumentRetriever

retriever = ParentDocumentRetriever(
    vectorstore=vs,
    docstore=InMemoryStore(),
    child_splitter=RecursiveCharacterTextSplitter(chunk_size=300),   # 검색용
    parent_splitter=RecursiveCharacterTextSplitter(chunk_size=2000), # 전달용
)
```

작은 자식 청크로 검색하되, LLM에게는 그 청크가 속한 **큰 부모 문서**를 넘긴다. 정확한 매칭과 충분한 문맥을 동시에 얻는다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lg2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="30" width="310" height="110" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="30" y="48" font-size="11" font-weight="700" fill="#166B3A">부모 문서 1 (2,000자)</text><rect x="32" y="58" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="77" y="77" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 1 (300자)</text><rect x="130" y="58" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="175" y="77" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 2 (300자)</text><rect x="228" y="58" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="273" y="77" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 3 (300자)</text><rect x="32" y="96" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="77" y="115" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 4 (300자)</text><rect x="130" y="96" width="90" height="30" rx="4" fill="#3D4A8C" stroke="#9AAAB8"/><text x="175" y="115" text-anchor="middle" font-size="9.5" fill="#FFF">자식 5 (300자)</text><rect x="228" y="96" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="273" y="115" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 6 (300자)</text><rect x="350" y="30" width="310" height="110" rx="8" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="360" y="48" font-size="11" font-weight="700" fill="#5E6B78">부모 문서 2 (2,000자)</text><rect x="362" y="58" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="407" y="77" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 1 (300자)</text><rect x="460" y="58" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="505" y="77" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 2 (300자)</text><rect x="558" y="58" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="603" y="77" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 3 (300자)</text><rect x="362" y="96" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="407" y="115" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 4 (300자)</text><rect x="460" y="96" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="505" y="115" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 5 (300자)</text><rect x="558" y="96" width="90" height="30" rx="4" fill="#FFF" stroke="#9AAAB8"/><text x="603" y="115" text-anchor="middle" font-size="9.5" fill="#5E6B78">자식 6 (300자)</text>
<text x="20" y="166" font-size="10.5" fill="#3D4A8C">① 작은 자식 청크로 검색 — 질문과 정확히 맞는 "자식 5" 를 찾음</text>
<text x="20" y="186" font-size="10.5" fill="#166B3A">② LLM 에는 그 자식이 속한 부모 문서 전체를 전달 — 앞뒤 문맥까지 함께</text>
<text x="20" y="204" font-size="10" fill="#5E6B78">같은 부모의 자식이 여러 개 걸리면 부모는 한 번만 넘긴다</text>
</svg>
<figcaption>부모 문서 검색. 검색에는 짧은 청크가 유리하고(주제가 하나라 임베딩이 선명하다), 답변에는 긴 문맥이 유리하다(정의·조건·예외가 함께 있다). 두 크기로 따로 쪼개 두고, 작은 자식 청크로 찾은 뒤 그것이 속한 큰 부모 단위를 LLM 에 넘기면 두 장점을 함께 얻는다.</figcaption>
</figure>

## 7. 평가 — 감이 아니라 숫자로

**"좋아진 것 같다"는 개선이 아니다.** 최소한의 평가셋을 만든다.

```python
eval_set = [
    {"q": "DMA 전송 완료를 어떻게 감지하나?", "doc_id": "hw_manual_p42"},
    {"q": "E-4021 에러 원인", "doc_id": "err_codes_p7"},
    # 30~50개면 충분히 유용하다
]
```

**검색 단계 지표 (LLM 없이 측정 — 빠르고 공짜)**

| 지표 | 의미 |
|---|---|
| **Recall@k** | 상위 k개에 정답 문서가 포함된 비율 |
| **MRR** | 정답이 몇 등에 있었나 (역순위 평균) |

```python
def recall_at_k(retriever, eval_set, k=4):
    hit = 0
    for item in eval_set:
        ids = [d.metadata["doc_id"] for d in retriever.invoke(item["q"])[:k]]
        hit += item["doc_id"] in ids
    return hit / len(eval_set)
```

> **검색 지표부터 측정하라.** 생성 품질 평가(LLM-as-judge)는 느리고 비싸고 노이즈가 크다. 반면 Recall@k는 즉시 계산되고 명확하다. **Recall@4가 60%라면 생성 프롬프트를 아무리 다듬어도 40%는 틀린다.** 병목이 어디인지 이 숫자 하나로 알 수 있다.

생성 품질까지 보려면 충실도(faithfulness, 답이 문맥에 근거하는가)와 관련성을 LLM으로 채점하는 프레임워크(RAGAS 등)를 쓴다. 다만 **검색을 먼저 고친 뒤에** 볼 일이다.

## 8. 개선 순서 — 무엇부터 할 것인가

| 순위 | 조치 | 비용 | 효과 |
|---|---|---|---|
| 1 | **평가셋 30개 만들기** | 반나절 | 방향이 생긴다 |
| 2 | **리랭킹 추가** | 낮음 | **큼** |
| 3 | 하이브리드 검색 | 낮음 | 큼 (고유명사 많으면) |
| 4 | 청킹 재설계 | 중간 | 큼 |
| 5 | 질의 재작성 (대화형이면) | 낮음 | **필수** |
| 6 | 임베딩 모델 교체 | 높음 (재인덱싱) | 중간 |
| 7 | 생성 모델 업그레이드 | 낮음 | **작음** |

> **7번을 1번으로 하는 사람이 정말 많다.** 검색이 정답을 못 가져오는데 모델을 Opus로 올려봐야 비용만 5배가 된다. 순서를 지켜라.

## 정리

- 벡터 검색은 **고유명사·코드·숫자에 약하다** → 하이브리드
- **리랭킹이 가성비 1위** — 넓게 뽑고 정밀하게 추린다
- 대화형 RAG는 **질의 재작성이 필수**
- 검색용은 작게, 전달용은 크게 (**ParentDocumentRetriever**)
- **Recall@k 부터 측정** — 검색이 병목인지 생성이 병목인지 판별
- 모델 업그레이드는 **마지막** 카드
- RRF는 **점수 대신 순위**를 합치므로 척도가 다른 BM25·벡터를 섞어도 안전하다 — 질문 유형에 따라 가중치를 조정
- 바이 인코더는 **미리 계산 가능해 빠르고**, 크로스 인코더는 **질문·문서를 함께 읽어 정확하다** → 깔때기로 조합
- HyDE는 질문을 **문서처럼 생긴 가상 답변**으로 바꿔 임베딩 공간의 거리 차이를 줄인다
