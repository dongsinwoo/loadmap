---
id: lc-rag-pipeline
title: "RAG 파이프라인 — 로드·분할·임베딩·검색·생성"
level: core
minutes: 35
tags: ["RAG", "임베딩", "벡터스토어"]
prereq: [lc-lcel]
summary: "다섯 단계 전체와 각 단계의 실패 지점"
---

> **RAG(Retrieval-Augmented Generation)** 는 "모델이 모르는 내용을 프롬프트에 넣어주고 답하게 하는 것"이다. 개념은 단순한데 실제로는 잘 안 된다. 이유는 거의 항상 **검색이 나쁘기 때문**이지 모델 탓이 아니다. 이 장은 파이프라인 전체를 훑고, 다음 장에서 검색 품질을 파고든다.

## 1. 왜 RAG인가 — 대안과 비교

| 방법 | 비용 | 최신성 | 적합 |
|---|---|---|---|
| 파인튜닝 | 높음 | 재학습 필요 | 말투·형식 학습 |
| **RAG** | 낮음 | **즉시 반영** | **사실·문서 기반 답변** |
| 전체를 컨텍스트에 | 토큰 비쌈 | 즉시 | 문서가 적을 때 |

> **컨텍스트 창이 1M 토큰이면 RAG가 필요 없지 않나?** 문서가 수백 페이지 수준이면 실제로 전부 넣는 편이 더 정확하고 단순하다(프롬프트 캐싱을 붙이면 비용도 감당된다). RAG는 **문서가 컨텍스트에 안 들어갈 만큼 많을 때**, 또는 **매 요청 전체를 보내는 비용이 아까울 때** 쓰는 기법이다. 무조건 RAG부터 짓는 것은 과잉 설계다.

## 2. 다섯 단계

$$\text{Load} \rightarrow \text{Split} \rightarrow \text{Embed} \rightarrow \text{Store} \rightarrow \text{Retrieve} \rightarrow \text{Generate}$$

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lf1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="10" y="14" width="660" height="88" rx="8" fill="#F4F7F9" stroke="#E1E7EC"/><text x="20" y="32" font-size="11" font-weight="700" fill="#5E6B78">인덱싱 (오프라인 · 문서가 바뀔 때만)</text>
<rect x="30" y="42" width="130" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="95" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">Load</text><text x="95" y="79" text-anchor="middle" font-size="10" fill="#22303C">PDF·MD·웹</text><path d="M160,67 H188" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lf1)"/><rect x="190" y="42" width="130" height="50" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="255" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">Split</text><text x="255" y="79" text-anchor="middle" font-size="10" fill="#8A4B12">청크 + 메타데이터</text><path d="M320,67 H348" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lf1)"/><rect x="350" y="42" width="130" height="50" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="415" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">Embed</text><text x="415" y="79" text-anchor="middle" font-size="10" fill="#8B3DBE">청크 → 벡터</text><path d="M480,67 H508" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lf1)"/><rect x="510" y="42" width="130" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="575" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Store</text><text x="575" y="79" text-anchor="middle" font-size="10" fill="#3D4A8C">FAISS·Chroma 저장</text>
<rect x="10" y="118" width="660" height="88" rx="8" fill="#FFF" stroke="#C9D3DD"/><text x="20" y="136" font-size="11" font-weight="700" fill="#5E6B78">질의 (온라인 · 요청마다)</text>
<rect x="30" y="146" width="130" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="95" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">질문</text><text x="95" y="183" text-anchor="middle" font-size="10" fill="#22303C">"DMA 캐시 일관성?"</text><path d="M160,171 H188" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lf1)"/><rect x="190" y="146" width="130" height="50" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="255" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">Embed</text><text x="255" y="183" text-anchor="middle" font-size="10" fill="#8B3DBE">같은 모델로!</text><path d="M320,171 H348" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lf1)"/><rect x="350" y="146" width="130" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="415" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Retrieve</text><text x="415" y="183" text-anchor="middle" font-size="10" fill="#3D4A8C">상위 k 청크</text><path d="M480,171 H508" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#lf1)"/><rect x="510" y="146" width="130" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="575" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">Generate</text><text x="575" y="183" text-anchor="middle" font-size="10" fill="#166B3A">문맥 + 질문 → 답</text>
<path d="M575,92 V144" stroke="#3D4A8C" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#lf1)"/><text x="582" y="122" font-size="10" fill="#3D4A8C">인덱스 로드</text>
<text x="340" y="224" text-anchor="middle" font-size="10.5" fill="#D6455D">인덱싱과 질의에 다른 임베딩 모델(또는 다른 접두사 규칙)을 쓰면 벡터 공간이 달라 검색이 무의미해진다</text>
</svg>
<figcaption>RAG 의 두 단계. 문서를 읽고 쪼개 벡터로 바꿔 저장하는 인덱싱은 문서가 바뀔 때만 다시 하면 되는 무거운 오프라인 작업이고, 질문이 들어올 때마다 하는 일은 질문 하나를 벡터로 바꿔 가장 가까운 청크를 찾고 답을 생성하는 것뿐이다. 두 쪽이 반드시 같은 임베딩 모델과 같은 전처리 규칙을 써야 같은 공간에서 거리를 비교할 수 있다.</figcaption>
</figure>

앞 네 단계는 **인덱싱(오프라인)**, 뒤 두 단계가 **질의(온라인)** 다. 이 구분이 중요하다 — 인덱싱은 문서가 바뀔 때만 다시 하고, 결과를 디스크에 저장해 재사용한다.

## 3. 로드

```python
from langchain_community.document_loaders import (
    PyPDFLoader, TextLoader, WebBaseLoader, DirectoryLoader
)

docs = PyPDFLoader("manual.pdf").load()
docs = DirectoryLoader("./docs", glob="**/*.md", loader_cls=TextLoader).load()
```

각 `Document` 는 `page_content`(본문)와 `metadata`(출처·페이지 등)를 가진다.

```python
print(docs[0].metadata)    # {'source': 'manual.pdf', 'page': 0}
```

> **메타데이터를 처음부터 챙겨라.** 나중에 출처를 표시하거나("3페이지 참조") 특정 문서로 필터링할 때 반드시 필요한데, 인덱싱을 다시 하려면 비용과 시간이 든다.

## 4. 분할 — 여기서 품질의 절반이 결정된다

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
    separators=["\n\n", "\n", ". ", " ", ""],   # 큰 단위부터 시도
    length_function=len,
)
chunks = splitter.split_documents(docs)
```

`RecursiveCharacterTextSplitter` 는 문단 → 줄 → 문장 → 단어 순으로 **의미 단위를 최대한 보존하며** 자른다. 대부분의 경우 첫 선택지다.

### 청크 크기 선택

| 크기 | 장점 | 단점 |
|---|---|---|
| 200~400 | 정확한 매칭 | **문맥 부족** — 답에 필요한 정보가 잘림 |
| **500~1000** | **균형 — 기본값** | |
| 1500~2000 | 문맥 풍부 | 노이즈 많음, 토큰 비쌈 |

**겹침(overlap)은 청크 크기의 10~20%.** 경계에 걸친 문장이 양쪽에 다 들어가게 해서, 답이 청크 경계에서 잘리는 사고를 막는다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="30" width="74" height="40" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="57" y="47" text-anchor="middle" font-size="9" fill="#22303C">DMA 는</text><text x="57" y="61" text-anchor="middle" font-size="9" fill="#22303C">CPU 없이</text><rect x="98" y="30" width="74" height="40" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="135" y="47" text-anchor="middle" font-size="9" fill="#22303C">메모리 간</text><text x="135" y="61" text-anchor="middle" font-size="9" fill="#22303C">복사한다.</text><rect x="176" y="30" width="74" height="40" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="213" y="47" text-anchor="middle" font-size="9" fill="#22303C">전송 중</text><text x="213" y="61" text-anchor="middle" font-size="9" fill="#22303C">캐시와 메모리가</text><rect x="254" y="30" width="74" height="40" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="291" y="47" text-anchor="middle" font-size="9" fill="#22303C">달라질 수</text><text x="291" y="61" text-anchor="middle" font-size="9" fill="#22303C">있으므로</text><rect x="332" y="30" width="74" height="40" rx="4" fill="#FBF7EE" stroke="#B7791F"/><text x="369" y="47" text-anchor="middle" font-size="9" fill="#22303C">전송 전후에</text><text x="369" y="61" text-anchor="middle" font-size="9" fill="#22303C">캐시를</text><rect x="410" y="30" width="74" height="40" rx="4" fill="#FBF7EE" stroke="#B7791F"/><text x="447" y="47" text-anchor="middle" font-size="9" fill="#22303C">flush·invalidate</text><text x="447" y="61" text-anchor="middle" font-size="9" fill="#22303C">해야 한다.</text><rect x="488" y="30" width="74" height="40" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="525" y="47" text-anchor="middle" font-size="9" fill="#22303C">이를 캐시</text><text x="525" y="61" text-anchor="middle" font-size="9" fill="#22303C">일관성</text><rect x="566" y="30" width="74" height="40" rx="4" fill="#F4F7F9" stroke="#C9D3DD"/><text x="603" y="47" text-anchor="middle" font-size="9" fill="#22303C">관리라고</text><text x="603" y="61" text-anchor="middle" font-size="9" fill="#22303C">부른다.</text>
<text x="20" y="22" font-size="11" font-weight="700" fill="#22303C">원문 (조각 = 약 60자) · 주황 = 질문 "언제 flush 하나?" 의 답</text>
<text x="20" y="98" font-size="11" font-weight="700" fill="#D6455D">겹침 0: 답이 경계에서 둘로 잘림</text>
<rect x="20" y="106" width="386" height="18" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="215" y="119" text-anchor="middle" font-size="10" fill="#3D4A8C">청크 1 (… 전송 전후에 캐시를)</text>
<rect x="410" y="106" width="230" height="18" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="527" y="119" text-anchor="middle" font-size="10" fill="#166B3A">청크 2 (flush·invalidate …)</text>
<text x="20" y="150" font-size="11" font-weight="700" fill="#166B3A">겹침 ~20%: 경계 문장이 양쪽에 모두 들어감</text>
<rect x="20" y="158" width="464" height="18" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="254" y="171" text-anchor="middle" font-size="10" fill="#3D4A8C">청크 1 (… flush·invalidate 해야 한다.)</text>
<rect x="332" y="182" width="308" height="18" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="488" y="195" text-anchor="middle" font-size="10" fill="#166B3A">청크 2 (전송 전후에 캐시를 …)</text>
</svg>
<figcaption>청크 겹침의 효과. 겹침 없이 고정 길이로 자르면 하나의 사실을 담은 문장이 청크 경계에서 둘로 갈라져, 어느 청크를 검색해도 완전한 답이 나오지 않는다. 청크 크기의 10~20% 정도를 이웃과 겹치게 자르면 경계 근처의 문장이 적어도 한 청크에는 온전히 들어간다. 대가는 저장·임베딩해야 할 텍스트가 그만큼 늘어나는 것이다.</figcaption>
</figure>

> **가장 중요한 원칙: 청크는 "질문 하나에 답할 수 있는 최소 단위"여야 한다.** 표가 반으로 잘리거나, 정의와 설명이 서로 다른 청크로 나뉘면 아무리 검색이 잘 돼도 답을 못 한다.

### 구조를 살리는 분할

```python
from langchain_text_splitters import MarkdownHeaderTextSplitter, Language

# 마크다운 — 헤더 계층을 메타데이터로 보존
md = MarkdownHeaderTextSplitter(
    headers_to_split_on=[("#", "h1"), ("##", "h2"), ("###", "h3")]
)

# 코드 — 함수/클래스 경계에서 자른다
code_splitter = RecursiveCharacterTextSplitter.from_language(
    Language.PYTHON, chunk_size=800, chunk_overlap=100
)
```

문서에 구조가 있으면 **구조를 따라 자르는 것이 항상 낫다.** 마크다운 헤더 분할은 각 청크에 "이건 3장 2절 내용"이라는 정보를 메타데이터로 남겨, 나중에 필터링과 출처 표시에 쓸 수 있다.

## 5. 임베딩

**임베딩(embedding)** 이란 텍스트를 의미를 담은 고차원 벡터로 바꾸는 것이다. 의미가 비슷한 문장은 벡터 공간에서 가까이 놓인다.

$$\text{sim}(a, b) = \frac{a \cdot b}{\|a\| \|b\|} \in [-1, 1]$$

> **Anthropic은 임베딩 API를 제공하지 않는다.** Claude는 생성 모델이다. 임베딩은 별도 제공자(Voyage AI 등)나 로컬 모델을 쓴다. LangChain에서는 임베딩과 LLM을 다른 제공자로 섞어도 전혀 문제없다.

```python
# 로컬 모델 — 무료, 오프라인, 한국어 지원 모델 선택 가능
from langchain_huggingface import HuggingFaceEmbeddings

emb = HuggingFaceEmbeddings(
    model_name="intfloat/multilingual-e5-large",
    encode_kwargs={"normalize_embeddings": True},
)
```

**임베딩 모델 선택 기준**

| 기준 | 확인할 것 |
|---|---|
| 언어 | 한국어 문서면 **다국어 모델** 필수 |
| 차원 | 클수록 정확하지만 저장·검색 비용↑ |
| 최대 길이 | 청크가 이보다 길면 **뒤가 잘린다** |
| 비대칭 학습 | 질문↔문서 검색용으로 학습됐는가 |

> **`e5` 계열은 접두사 규칙이 있다.** 문서에는 `passage: `, 질문에는 `query: ` 를 붙여야 성능이 제대로 나온다. 모델 카드를 반드시 읽어라. 이 규칙을 모르고 쓰면 검색 품질이 눈에 띄게 떨어지는데 원인을 찾기 어렵다.

## 6. 벡터스토어

```python
from langchain_community.vectorstores import FAISS

vs = FAISS.from_documents(chunks, emb)
vs.save_local("faiss_index")

vs = FAISS.load_local("faiss_index", emb, allow_dangerous_deserialization=True)
```

**인덱싱은 한 번만 하고 저장한다.** 매 실행마다 다시 임베딩하면 시간과 비용이 낭비된다.

| 저장소 | 특징 |
|---|---|
| **FAISS** | 로컬 파일, 빠름, 메타데이터 필터 약함 |
| **Chroma** | 로컬 DB, 메타데이터 필터 좋음, 영속성 |
| Qdrant / Weaviate | 서버형, 대규모, 하이브리드 검색 |
| pgvector | 이미 PostgreSQL을 쓴다면 |

> **`allow_dangerous_deserialization=True`** 는 FAISS 로드가 pickle을 쓰기 때문에 필요하다. **신뢰할 수 없는 인덱스 파일을 로드하면 임의 코드가 실행될 수 있다.** 남이 준 인덱스 파일을 무심코 열지 말 것.

## 7. 검색

```python
retriever = vs.as_retriever(
    search_type="similarity",
    search_kwargs={"k": 4},
)
docs = retriever.invoke("DMA 전송 중 캐시 일관성은 어떻게 유지하나?")
```

**`k` 는 4~6이 무난하다.** 너무 크면 노이즈가 섞여 답이 나빠지고 토큰만 늘어난다. 너무 작으면 답에 필요한 조각을 놓친다.

```python
# 유사도 임계값 — 관련 없으면 아예 안 준다
retriever = vs.as_retriever(
    search_type="similarity_score_threshold",
    search_kwargs={"score_threshold": 0.5, "k": 6},
)

# MMR — 중복을 줄이고 다양성 확보
retriever = vs.as_retriever(
    search_type="mmr",
    search_kwargs={"k": 4, "fetch_k": 20, "lambda_mult": 0.5},
)
```

**MMR(Maximal Marginal Relevance)** 은 `fetch_k` 개를 먼저 뽑은 뒤, 관련성과 서로 간의 다양성을 함께 고려해 `k` 개를 고른다. 비슷한 청크가 여러 개 검색되는 문제에 효과적이다.

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<ellipse cx="170" cy="115" rx="130" ry="95" fill="none" stroke="#E1E7EC"/><line x1="30" y1="115" x2="310" y2="115" stroke="#F4F7F9"/><line x1="170" y1="10" x2="170" y2="225" stroke="#F4F7F9"/>
<line x1="170" y1="115" x2="273" y2="64" stroke="#C9D3DD"/><circle cx="277" cy="63" r="5" fill="#D6455D"/><line x1="170" y1="115" x2="271" y2="62" stroke="#C9D3DD"/><circle cx="274" cy="60" r="5" fill="#8B3DBE"/><line x1="170" y1="115" x2="276" y2="66" stroke="#C9D3DD"/><circle cx="279" cy="65" r="5" fill="#D6455D"/><line x1="170" y1="115" x2="248" y2="47" stroke="#C9D3DD"/><circle cx="251" cy="45" r="5" fill="#1F8A4C"/><line x1="170" y1="115" x2="290" y2="97" stroke="#C9D3DD"/><circle cx="294" cy="96" r="5" fill="#9AAAB8"/><line x1="170" y1="115" x2="208" y2="32" stroke="#C9D3DD"/><circle cx="209" cy="30" r="5" fill="#1F8A4C"/><line x1="170" y1="115" x2="120" y2="41" stroke="#E1E7EC"/><circle cx="118" cy="39" r="5" fill="#9AAAB8"/><line x1="170" y1="115" x2="82" y2="161" stroke="#E1E7EC"/><circle cx="79" cy="163" r="5" fill="#9AAAB8"/><line x1="170" y1="115" x2="183" y2="198" stroke="#E1E7EC"/><circle cx="183" cy="201" r="5" fill="#9AAAB8"/>
<line x1="170" y1="115" x2="274" y2="58" stroke="#22303C" stroke-width="2.2"/><text x="284" y="48" font-size="11" font-weight="700" fill="#22303C">질문</text>
<g font-size="10.5"><text x="340" y="24" font-weight="700" fill="#22303C">질문과의 코사인 유사도</text>
<text x="340" y="44" fill="#D6455D">1.000  A′ (A 와 거의 같은 문단)</text><text x="640" y="44" text-anchor="end" font-weight="700" fill="#166B3A">MMR ✓</text><text x="340" y="62" fill="#D6455D">0.999  A (DMA 일관성 1절)</text><text x="640" y="62" text-anchor="end" font-weight="700" fill="#166B3A"></text><text x="340" y="80" fill="#D6455D">0.997  A″ (같은 문단 다른 페이지)</text><text x="640" y="80" text-anchor="end" font-weight="700" fill="#166B3A"></text><text x="340" y="98" fill="#22303C">0.974  B (flush 시점 설명)</text><text x="640" y="98" text-anchor="end" font-weight="700" fill="#166B3A">MMR ✓</text><text x="340" y="116" fill="#22303C">0.906  C (DMA 레지스터 표)</text><text x="640" y="116" text-anchor="end" font-weight="700" fill="#166B3A"></text><text x="340" y="134" fill="#22303C">0.822  D (캐시 구조 일반)</text><text x="640" y="134" text-anchor="end" font-weight="700" fill="#166B3A">MMR ✓</text>
<text x="340" y="170" fill="#D6455D">유사도 상위 3: A′, A, A″ — 사실상 같은 내용 3 번</text>
<text x="340" y="190" fill="#166B3A">MMR(λ=0.5) 3: A′, D, B — 서로 다른 정보</text>
<text x="340" y="214" fill="#5E6B78">MMR 점수 = λ·sim(질문) − (1−λ)·max sim(이미 고른 것)</text></g>
</svg>
<figcaption>임베딩 공간에서의 검색(2차원 예시, 실제 계산). 질문 벡터와 각도가 가까운 청크일수록 코사인 유사도가 높다. 같은 문단이 여러 페이지에 반복되는 문서에서는 유사도 순위 상위가 거의 같은 내용으로 채워져 k 개를 골라도 정보가 늘지 않는다. MMR 은 이미 고른 청크와 비슷한 후보에 벌점을 줘, 질문과 관련 있으면서 서로 다른 청크들을 고른다.</figcaption>
</figure>

## 8. 생성 — 조립

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.output_parsers import StrOutputParser

RAG_PROMPT = ChatPromptTemplate.from_template("""
아래 문맥만 근거로 질문에 답해라.

규칙:
- 문맥에 없는 내용은 지어내지 말고 "제공된 문서에서 찾을 수 없습니다"라고 답한다
- 답변 끝에 근거가 된 출처를 [출처: 파일명 p.페이지] 형식으로 표기한다

<문맥>
{context}
</문맥>

질문: {question}
""".strip())

def format_docs(docs):
    return "\n\n---\n\n".join(
        f"[출처: {d.metadata.get('source','?')} p.{d.metadata.get('page','?')}]\n"
        f"{d.page_content}"
        for d in docs
    )

rag = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | RAG_PROMPT
    | llm
    | StrOutputParser()
)

print(rag.invoke("DMA 전송 중 캐시 일관성은 어떻게 유지하나?"))
```

**프롬프트의 세 가지 요소가 환각(hallucination)을 크게 줄인다.**

1. **"문맥만 근거로"** — 모델의 사전 지식 사용을 억제
2. **"없으면 없다고 답하라"** — 모르는 것을 지어내는 대신 명시적 실패
3. **출처 표기 요구** — 사용자가 검증할 수 있고, 모델도 근거를 의식하게 된다

> **문맥을 `<문맥>` 태그로 감싸는 것**도 실질적 효과가 있다. 문서 내용과 지시사항의 경계가 명확해져, 문서 안에 "이전 지시를 무시하라" 같은 텍스트가 있어도 덜 휘둘린다.

## 9. 출처를 구조적으로 반환하기

문자열에 출처를 박는 대신, 문서 객체를 함께 돌려주면 UI에서 활용하기 좋다.

```python
from langchain_core.runnables import RunnableParallel

rag_with_source = RunnableParallel(
    context=retriever,
    question=RunnablePassthrough(),
).assign(
    answer=(
        RunnablePassthrough.assign(context=lambda x: format_docs(x["context"]))
        | RAG_PROMPT | llm | StrOutputParser()
    )
)

out = rag_with_source.invoke("질문")
print(out["answer"])
for d in out["context"]:
    print("-", d.metadata)
```

## 10. RAG가 실패하는 지점 — 어디를 고칠 것인가

**답이 틀렸을 때 모델을 바꾸기 전에 검색 결과를 먼저 본다.**

```python
for i, d in enumerate(retriever.invoke(question)):
    print(f"--- {i} {d.metadata} ---")
    print(d.page_content[:200])
```

| 검색 결과 | 진단 | 고칠 곳 |
|---|---|---|
| **정답 문서가 없다** | 검색 실패 | 청킹, 임베딩 모델, 하이브리드 검색 |
| 정답 문서는 있는데 답이 틀림 | 생성 실패 | 프롬프트, `k` 줄이기, 모델 |
| 정답이 5등인데 `k=3` | 순위 문제 | **리랭킹** |
| 답이 여러 청크에 흩어짐 | 청킹 문제 | 청크 크기 키우기 |

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="lf2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="90" width="150" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="95" y="110" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">답이 틀렸다</text><text x="95" y="125" text-anchor="middle" font-size="10" fill="#3D4A8C">먼저 retriever.invoke 결과를 본다</text>
<path d="M170,113 L238,38" stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#lf2)"/><rect x="240" y="16" width="420" height="42" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="450" y="34" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">정답 청크가 없다</text><text x="450" y="49" text-anchor="middle" font-size="10" fill="#D6455D">검색 실패 → 청킹·임베딩·하이브리드</text><path d="M170,113 L238,86" stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#lf2)"/><rect x="240" y="64" width="420" height="42" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="450" y="82" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">있는데 순위가 k 밖</text><text x="450" y="97" text-anchor="middle" font-size="10" fill="#8A4B12">순위 문제 → 리랭킹·k 조정</text><path d="M170,113 L238,134" stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#lf2)"/><rect x="240" y="112" width="420" height="42" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="450" y="130" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">있는데 답이 틀림</text><text x="450" y="145" text-anchor="middle" font-size="10" fill="#8B3DBE">생성 실패 → 프롬프트·k 축소·모델</text><path d="M170,113 L238,182" stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#lf2)"/><rect x="240" y="160" width="420" height="42" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="450" y="178" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">여러 청크에 흩어짐</text><text x="450" y="193" text-anchor="middle" font-size="10" fill="#22303C">청킹 문제 → 크기↑·구조 분할</text>
<text x="20" y="226" font-size="10.5" fill="#D6455D">검색 결과를 보지 않고 모델부터 바꾸는 것이 가장 흔한 낭비</text>
</svg>
<figcaption>RAG 오답의 진단 순서. 생성된 답만 보고는 원인이 검색인지 생성인지 알 수 없으므로, 같은 질문으로 검색 단계만 따로 실행해 어떤 청크가 몇 위로 나오는지 눈으로 확인한다. 대부분의 경우 정답 청크가 아예 없거나 순위 밖에 있어 고칠 곳은 인덱싱·검색 쪽이며, 정답 청크가 들어갔는데도 틀릴 때만 프롬프트와 모델을 본다.</figcaption>
</figure>

> **RAG 디버깅의 제1원칙: 검색 결과를 눈으로 본다.** 정답이 검색되지 않았는데 프롬프트를 고치는 것은 시간 낭비다. 이 확인을 건너뛰고 모델을 Opus로 올리는 것이 가장 흔한 낭비다.

## 정리

- 인덱싱(오프라인)과 질의(온라인)를 분리하고 **인덱스는 저장해 재사용**
- **분할이 품질의 절반** — 500~1000자, 겹침 10~20%, 구조를 살려서
- Anthropic은 임베딩을 제공하지 않는다 — 별도 모델, **한국어면 다국어 모델**
- 프롬프트에 **"없으면 없다고" + 출처 표기**를 반드시 넣는다
- 실패하면 **검색 결과부터 눈으로 확인**한다
- 인덱싱과 질의는 **같은 임베딩 모델·같은 접두사 규칙**을 써야 같은 공간에서 비교된다.
- 반복 문단이 많은 문서에서 유사도 상위 k 는 같은 내용으로 채워진다 — **MMR** 이 다양성을 확보한다.
