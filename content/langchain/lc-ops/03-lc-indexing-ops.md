---
id: lc-indexing-ops
title: "인덱싱 운영과 멀티테넌시 — 인덱스는 살아 있는 자산이다"
level: advanced
minutes: 38
tags: ["증분인덱싱", "무중단배포", "멀티테넌시", "권한"]
prereq: [lc-serving]
summary: "문서가 계속 바뀌는 환경에서 인덱스를 관리하는 법"
---

> 튜토리얼의 RAG는 문서가 고정이다. 실제 시스템에서는 문서가 매일 추가되고, 수정되고, 삭제된다. 사용자마다 볼 수 있는 문서가 다르다. 임베딩 모델도 언젠가 바꿔야 한다. **이 세 가지가 RAG 운영의 실질적 난이도**이고, 파이프라인 코드보다 여기서 사고가 난다.

## 1. 전체 재인덱싱은 답이 아니다

문서 10만 개를 매일 통째로 다시 임베딩하면 비용과 시간이 선형으로 나가고, 그동안 인덱스가 불완전한 상태에 놓인다. 필요한 것은 **증분 인덱싱(incremental indexing)** 이다.

핵심 요구사항 세 가지:

| 요구 | 의미 |
|---|---|
| **멱등성** | 같은 문서를 두 번 넣어도 중복이 생기지 않는다 |
| **변경 감지** | 내용이 안 바뀐 문서는 다시 임베딩하지 않는다 |
| **삭제 동기화** | 원본에서 지워진 문서가 인덱스에도 반영된다 |

세 번째가 가장 자주 빠진다. **삭제된 사내 규정이 계속 검색되어 답변에 인용되는 것**은 단순 버그가 아니라 사고다.

## 2. LangChain 인덱싱 API

```python
from langchain.indexes import SQLRecordManager, index

namespace = f"faiss/{tenant_id}"
record_manager = SQLRecordManager(namespace, db_url="postgresql://.../records")
record_manager.create_schema()

result = index(
    docs,                          # 이번에 본 문서 전체
    record_manager,
    vectorstore,
    cleanup="incremental",
    source_id_key="source",        # 이 키로 문서를 식별한다
)
print(result)
# {'num_added': 12, 'num_updated': 3, 'num_skipped': 985, 'num_deleted': 2}
```

`RecordManager` 가 **문서 해시와 소스 ID를 기록**해 두었다가 다음 실행에서 비교한다. 내용이 같으면 `skipped` 로 건너뛰므로 임베딩 비용이 나가지 않는다.

### cleanup 모드 세 가지

| 모드 | 삭제 동작 | 언제 |
|---|---|---|
| `None` | 삭제 안 함 | 추가만 있는 로그성 데이터 |
| `"incremental"` | **같은 `source` 의 옛 청크만** 삭제 | 문서 단위로 갱신 — **일반적 선택** |
| `"full"` | 이번에 넘기지 **않은** 모든 문서 삭제 | 전체 스냅샷을 매번 넘길 때 |

<figure>
<svg width="680" viewBox="0 0 680 290" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11" font-weight="700" fill="#22303C">이번 실행에 넘긴 문서: A · B · C (D 는 원본에서 지워져 목록에 없다)</text>
<text x="250" y="46" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">A</text><text x="250" y="60" text-anchor="middle" font-size="9.5" fill="#5E6B78">내용 같음</text><text x="370" y="46" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">B</text><text x="370" y="60" text-anchor="middle" font-size="9.5" fill="#5E6B78">내용 수정</text><text x="490" y="46" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">C</text><text x="490" y="60" text-anchor="middle" font-size="9.5" fill="#5E6B78">새 문서</text><text x="610" y="46" text-anchor="middle" font-size="11" font-weight="700" fill="#22303C">D</text><text x="610" y="60" text-anchor="middle" font-size="9.5" fill="#5E6B78">원본에서 삭제</text>
<text x="20" y="92" font-size="10" font-weight="700" fill="#22303C">cleanup=None</text><rect x="195" y="76" width="110" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="250" y="93" text-anchor="middle" font-size="9.5" fill="#5E6B78">skip</text><rect x="315" y="76" width="110" height="26" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="370" y="93" text-anchor="middle" font-size="9.5" fill="#D6455D">옛+새 공존 ✗</text><rect x="435" y="76" width="110" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="490" y="93" text-anchor="middle" font-size="9.5" fill="#3D4A8C">추가</text><rect x="555" y="76" width="110" height="26" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="610" y="93" text-anchor="middle" font-size="9.5" fill="#D6455D">남음 ✗</text><text x="20" y="132" font-size="10" font-weight="700" fill="#22303C">cleanup="incremental"</text><rect x="195" y="116" width="110" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="250" y="133" text-anchor="middle" font-size="9.5" fill="#5E6B78">skip</text><rect x="315" y="116" width="110" height="26" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="370" y="133" text-anchor="middle" font-size="9.5" fill="#166B3A">옛 청크 삭제 + 추가</text><rect x="435" y="116" width="110" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="490" y="133" text-anchor="middle" font-size="9.5" fill="#3D4A8C">추가</text><rect x="555" y="116" width="110" height="26" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="610" y="133" text-anchor="middle" font-size="9.5" fill="#D6455D">남음 ✗</text><text x="20" y="172" font-size="10" font-weight="700" fill="#22303C">cleanup="full"</text><rect x="195" y="156" width="110" height="26" rx="5" fill="#F4F7F9" stroke="#C9D3DD"/><text x="250" y="173" text-anchor="middle" font-size="9.5" fill="#5E6B78">skip</text><rect x="315" y="156" width="110" height="26" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="370" y="173" text-anchor="middle" font-size="9.5" fill="#166B3A">옛 청크 삭제 + 추가</text><rect x="435" y="156" width="110" height="26" rx="5" fill="#E4E8F8" stroke="#3D4A8C"/><text x="490" y="173" text-anchor="middle" font-size="9.5" fill="#3D4A8C">추가</text><rect x="555" y="156" width="110" height="26" rx="5" fill="#E7F5EC" stroke="#1F8A4C"/><text x="610" y="173" text-anchor="middle" font-size="9.5" fill="#166B3A">삭제 ✓</text>
<line x1="20" y1="208" x2="660" y2="208" stroke="#E1E7EC"/>
<text x="20" y="230" font-size="11" font-weight="700" fill="#D6455D">full 의 함정 — 원본 API 장애로 1,000 개 중 500 개만 넘어온 날</text>
<rect x="20" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="36" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="52" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="68" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="84" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="100" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="116" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="132" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="148" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="164" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="180" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="196" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="212" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="228" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="244" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="260" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="276" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="292" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="308" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="324" y="242" width="13" height="16" rx="2" fill="#E7F5EC" stroke="#1F8A4C"/><rect x="340" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="356" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="372" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="388" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="404" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="420" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="436" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="452" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="468" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="484" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="500" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="516" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="532" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="548" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="564" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="580" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="596" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="612" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="628" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/><rect x="644" y="242" width="13" height="16" rx="2" fill="#FDF1F3" stroke="#D6455D"/>
<text x="180" y="276" text-anchor="middle" font-size="10" fill="#166B3A">넘어온 500 개: 유지</text><text x="500" y="276" text-anchor="middle" font-size="10" fill="#D6455D">안 넘어온 500 개: 멀쩡한데 전부 삭제</text>
</svg>
<figcaption>cleanup 모드별 동작. 세 모드 모두 내용이 같은 문서는 건너뛰고 새 문서는 추가한다. 차이는 지우는 범위다. None 은 아무것도 지우지 않아 수정된 B 의 옛 청크와 새 청크가 함께 검색된다. incremental 은 이번에 넘긴 문서(source)의 옛 청크만 지우므로, 원본에서 아예 사라져 목록에 없는 D 는 인덱스에 그대로 남는다. D 까지 지우는 것은 "이번 목록에 없는 것은 전부 삭제"하는 full 뿐인데, 그 규칙 때문에 목록이 절반만 넘어온 날에는 멀쩡한 문서 절반도 함께 사라진다.</figcaption>
</figure>

> **`incremental` 은 원본에서 사라진 문서를 지우지 않는다.** 이번 배치에 들어온 `source` 의 옛 청크만 정리하기 때문이다. `full` 을 쓰지 않는다면, 원본의 문서 ID 목록과 인덱스에 기록된 `source` 를 비교해 사라진 것을 직접 지운다.
>
> ```python
> removed = indexed_sources - {d.metadata["source"] for d in docs}
> for src in removed:
>     ids = record_manager.list_keys(group_ids=[src])
>     vectorstore.delete(ids)
>     record_manager.delete_keys(ids)
> ```

> **`cleanup="full"` 은 위험하다.** 이름 그대로 이번 배치에 없는 것을 전부 지운다. 원본 시스템 장애로 문서 목록이 절반만 넘어오면 **나머지 절반이 인덱스에서 사라진다.** 부분 배치를 돌릴 가능성이 조금이라도 있으면 `incremental` 을 쓰고, `full` 을 쓸 때는 넘기는 문서 수가 기대치의 몇 % 미만이면 중단하는 안전장치를 둔다.

```python
if len(docs) < expected_count * 0.8:
    raise RuntimeError(f"문서 수 이상: {len(docs)} < 기대 {expected_count}")
```

### `source_id_key` 설계

`source` 는 **한 원본 문서를 가리키는 안정적인 식별자**여야 한다. 청크 ID가 아니다.

```python
# ✗ 파일 경로 — 파일을 옮기면 중복 생성
{"source": "/data/docs/2024/policy.pdf"}

# ○ 안정적인 문서 ID
{"source": "confluence:12345", "version": 7, "updated_at": "2026-01-12"}
```

경로나 URL은 리팩터링·이관 때 바뀐다. 그러면 옛 청크가 남은 채 새 청크가 추가되어 **같은 내용이 두 벌** 검색된다.

## 3. 임베딩 모델 교체 — 무중단 전환

임베딩 모델을 바꾸면 **기존 벡터가 전부 무의미해진다.** 벡터 공간이 다르므로 섞어 쓰면 검색이 망가진다. 부분 갱신도 불가능하다 — 전체 재인덱싱이 유일한 방법이다.

그래서 **블루-그린 방식**으로 간다.

```
1. 새 컬렉션 생성        docs_v2  (신규 임베딩 모델)
2. 백그라운드 전체 인덱싱  (v1 은 그대로 서비스 중)
3. 검증                  평가셋으로 v1 vs v2 Recall@k 비교
4. 별칭 전환             alias "docs" : v1 → v2   (원자적)
5. 관찰 후 v1 삭제        문제 시 즉시 되돌린다
```

```python
ACTIVE_INDEX = get_config("active_index")     # 설정/DB 에서 읽는다 — 코드 상수가 아니라
vs = load_vectorstore(ACTIVE_INDEX)
```

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="bg1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="bg2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="130" y="200" text-anchor="middle" font-size="9.5" fill="#5E6B78">D+0</text><text x="200" y="200" text-anchor="middle" font-size="9.5" fill="#5E6B78">D+1</text><text x="270" y="200" text-anchor="middle" font-size="9.5" fill="#5E6B78">D+2</text><text x="340" y="200" text-anchor="middle" font-size="9.5" fill="#5E6B78">D+3</text><text x="410" y="200" text-anchor="middle" font-size="9.5" fill="#5E6B78">D+4</text><text x="480" y="200" text-anchor="middle" font-size="9.5" fill="#5E6B78">D+5</text><text x="550" y="200" text-anchor="middle" font-size="9.5" fill="#5E6B78">D+6</text><text x="620" y="200" text-anchor="middle" font-size="9.5" fill="#5E6B78">D+7</text>
<text x="20" y="46" font-size="10.5" font-weight="700" fill="#3D4A8C">docs_v1 (구 모델)</text>
<rect x="130" y="32" width="280" height="22" rx="4" fill="#A9B3DE" stroke="#3D4A8C"/><text x="270" y="47" text-anchor="middle" font-size="9.5" fill="#22303C">서비스 중</text>
<rect x="410" y="32" width="140" height="22" rx="4" fill="#F4F7F9" stroke="#3D4A8C" stroke-dasharray="4 3"/><text x="480" y="47" text-anchor="middle" font-size="9.5" fill="#3D4A8C">대기 (되돌리기용)</text>
<text x="558" y="47" font-size="9.5" fill="#5E6B78">삭제</text>
<text x="20" y="96" font-size="10.5" font-weight="700" fill="#166B3A">docs_v2 (새 모델)</text>
<rect x="130" y="82" width="175" height="22" rx="4" fill="#FBF7EE" stroke="#B7791F"/><text x="217.5" y="97" text-anchor="middle" font-size="9.5" fill="#8A4B12">백그라운드 전체 인덱싱</text>
<rect x="305" y="82" width="105" height="22" rx="4" fill="#F3E9FB" stroke="#8B3DBE"/><text x="357.5" y="97" text-anchor="middle" font-size="9.5" fill="#8B3DBE">평가셋 비교</text>
<rect x="410" y="82" width="238" height="22" rx="4" fill="#A8D5B7" stroke="#1F8A4C"/><text x="529" y="97" text-anchor="middle" font-size="9.5" fill="#22303C">서비스 중</text>
<text x="20" y="146" font-size="10.5" font-weight="700" fill="#22303C">alias "docs"</text>
<path d="M130,140 H410" stroke="#3D4A8C" stroke-width="3"/><path d="M410,140 H648" stroke="#1F8A4C" stroke-width="3"/>
<circle cx="410" cy="140" r="6" fill="#FFF" stroke="#22303C" stroke-width="2"/><text x="410" y="128" text-anchor="middle" font-size="10" font-weight="700" fill="#22303C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">원자적 전환</text>
<path d="M466,150 C466,172 424,172 424,158" fill="none" stroke="#D6455D" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#bg2)"/><text x="473" y="174" font-size="9.5" fill="#D6455D">문제 시 v1 로 되돌림 (설정 한 줄, 수 초)</text>
<text x="305" y="122" text-anchor="middle" font-size="9.5" fill="#8B3DBE">Recall@4 v1 0.78 vs v2 0.84</text>
<text x="20" y="222" font-size="10" fill="#5E6B78">전환 전까지 사용자는 v1 만 본다 — 두 벡터 공간이 섞이는 순간은 없다 (일정·수치는 예시)</text>
</svg>
<figcaption>임베딩 모델 교체의 블루-그린 절차. 새 모델로 만든 인덱스를 옆에 따로 짓는 동안 기존 인덱스가 계속 서비스하고, 평가셋으로 두 인덱스의 검색 성능을 비교한 뒤 별칭 하나만 바꿔 한 번에 전환한다. 옛 인덱스는 며칠 남겨 두어 문제가 생기면 별칭을 되돌리는 것만으로 복구한다. 대가는 전환 기간 동안 저장 공간이 두 배 든다는 것이다.</figcaption>
</figure>

> **인덱스 이름을 코드에 하드코딩하지 마라.** 설정값으로 두면 전환이 배포 없이 가능하고, 문제가 생겼을 때 되돌리는 데 몇 초면 된다. Qdrant·Weaviate 등은 별칭(alias)을 지원해 전환이 원자적이다. FAISS 같은 파일 기반은 심볼릭 링크나 설정 스위치로 흉내낸다.

**전환 전 반드시 평가셋으로 비교한다.** 새 모델이 벤치마크 점수가 높다고 우리 문서에서도 나은 것은 아니다. 특히 한국어·도메인 특수 용어에서 역전되는 경우가 흔하다.

## 4. 인덱싱 파이프라인의 운영 요건

```python
async def reindex_job(tenant_id: str):
    started = time.time()
    try:
        docs = await fetch_documents(tenant_id)
        validate_batch(docs)                       # ① 안전장치
        chunks = split(docs)
        result = index(chunks, record_manager, vs, cleanup="incremental",
                       source_id_key="source")
        metrics.gauge("index.docs", len(docs), tags={"tenant": tenant_id})
        metrics.gauge("index.added", result["num_added"])
        metrics.gauge("index.deleted", result["num_deleted"])
    except Exception:
        alert(f"인덱싱 실패: {tenant_id}")           # ② 조용한 실패 금지
        raise
    finally:
        metrics.timing("index.duration", time.time() - started)
```

**모니터링해야 할 것**

| 지표 | 경보 조건 |
|---|---|
| 인덱스 신선도 (마지막 성공 시각) | **가장 중요** — N시간 이상 갱신 없음 |
| 문서 수 추이 | 급감 (원본 장애 신호) |
| `num_deleted` | 비정상적으로 큼 |
| 인덱싱 소요 시간 | 증가 추세 (스케일 한계) |
| 임베딩 실패율 | 0이 아님 |

> **조용히 멈춘 인덱싱 잡이 가장 위험하다.** 검색은 계속 되고 답변도 나오지만 3주 전 문서를 근거로 답한다. 사용자는 알 수 없다. **"마지막 성공 시각"에 경보를 거는 것**이 RAG 운영에서 가장 가성비 높은 모니터링이다.

## 5. 멀티테넌시 — 격리는 검색 계층에서

여러 고객사·부서가 한 시스템을 쓸 때 **A사 사용자가 B사 문서를 보면 안 된다.** 이건 품질 문제가 아니라 보안 사고다.

### 세 가지 격리 수준

| 방식 | 격리 강도 | 비용 | 적합 |
|---|---|---|---|
| **메타데이터 필터** | 낮음 (코드 실수에 취약) | 싸다 | 테넌트 다수, 신뢰 경계 낮음 |
| **컬렉션/네임스페이스 분리** | 중간 | 중간 | **일반적 선택** |
| 인스턴스 분리 | 높음 | 비쌈 | 규제 산업, 대형 고객 |

### 필터는 반드시 서버가 강제한다

```python
# ✗ 절대 금지 — LLM 이 만든 필터를 그대로 신뢰
filters = llm_extracted_filters
docs = vs.similarity_search(q, filter=filters)

# ✗ 위험 — 클라이언트가 보낸 tenant_id 를 그대로 사용
docs = vs.similarity_search(q, filter={"tenant": request.json["tenant"]})

# ○ 인증 토큰에서 뽑은 값으로 서버가 강제
def search(q: str, principal: Principal):
    base = {"tenant": principal.tenant_id}                    # 절대 덮어쓸 수 없음
    if principal.dept_scope:
        base["dept"] = {"$in": principal.dept_scope}
    return vs.similarity_search(q, k=4, filter=base)
```

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="tn1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="tn2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<rect x="20" y="20" width="150" height="48" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="95" y="41" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">인증 토큰 (JWT)</text><text x="95" y="56" text-anchor="middle" font-size="10" fill="#22303C">서명 검증됨</text><rect x="20" y="150" width="150" height="60" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="95" y="177" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">LLM 이 만든 필터</text><text x="95" y="192" text-anchor="middle" font-size="10" fill="#D6455D">질문에서 추출</text>
<text x="95" y="226" text-anchor="middle" font-size="9.5" fill="#D6455D">{"year": 2025, "tenant": "*"}</text><text x="95" y="240" text-anchor="middle" font-size="9" fill="#D6455D">← 인젝션으로 끼워 넣은 키</text>
<rect x="230" y="20" width="170" height="48" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="315" y="41" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">권한 필터</text><text x="315" y="56" text-anchor="middle" font-size="10" fill="#3D4A8C">tenant = acme · dept ∈ [hr]</text>
<rect x="230" y="150" width="170" height="60" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="315" y="177" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">편의 필터 (허용 키만)</text><text x="315" y="192" text-anchor="middle" font-size="10" fill="#8A4B12">year, category 만 통과</text>
<path d="M170,44 H228" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#tn1)"/><path d="M170,180 H228" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#tn1)"/>
<text x="315" y="232" text-anchor="middle" font-size="9.5" fill="#8A4B12">"tenant" 키는 버린다</text>
<rect x="470" y="85" width="190" height="60" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="565" y="112" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">최종 필터</text><text x="565" y="127" text-anchor="middle" font-size="10" fill="#166B3A">권한 키는 항상 권한 쪽 값</text>
<path d="M400,44 C440,44 440,100 468,108" fill="none" stroke="#3D4A8C" stroke-width="1.6" marker-end="url(#tn1)"/><path d="M400,180 C440,180 440,130 468,122" fill="none" stroke="#B7791F" stroke-width="1.6" marker-end="url(#tn1)"/>
<text x="565" y="166" text-anchor="middle" font-size="9.5" fill="#166B3A">{tenant: acme, dept ∈ [hr],</text><text x="565" y="180" text-anchor="middle" font-size="9.5" fill="#166B3A">year: 2025}</text>
<text x="20" y="110" font-size="10" fill="#5E6B78">클라이언트가 보낸</text><text x="20" y="124" font-size="10" fill="#5E6B78">tenant_id 는 쓰지 않는다</text>
</svg>
<figcaption>권한 필터와 편의 필터의 분리. 테넌트·부서처럼 누가 무엇을 볼 수 있는지 정하는 조건은 서명이 검증된 인증 정보에서만 꺼내 서버가 넣는다. LLM 이 질문에서 뽑아낸 필터는 연도·카테고리처럼 미리 허용한 키만 통과시키고, 권한 키가 섞여 들어오면 버린다. 두 필터를 합칠 때 권한 쪽 값이 항상 이기도록 코드를 짜면, 문서 속 지시나 사용자 입력이 필터를 조작해도 다른 테넌트의 문서는 검색 결과에 오를 수 없다.</figcaption>
</figure>

> **`SelfQueryRetriever` 처럼 LLM 이 필터를 생성하는 기능을 권한 경계에 쓰면 안 된다.** 프롬프트 인젝션으로 `{"tenant": "*"}` 를 만들어내는 순간 데이터가 넘어간다. LLM 이 만드는 필터는 **편의 필터(연도, 카테고리)** 에만 쓰고, **권한 필터는 인증 정보에서 서버가 주입**한다. 두 필터는 코드상으로도 분리해서 합칠 때 권한 쪽이 항상 이기게 만든다.

### 캐시도 테넌트별로 나눈다

```python
cache_key = f"{principal.tenant_id}:{hash_query(q)}"    # 테넌트 접두사 필수
```

의미 캐시(semantic cache)를 붙일 때 테넌트를 키에 넣지 않으면 **A사 질문의 답이 B사에 반환된다.** 대화 이력 세션 키도 마찬가지다.

## 6. 문서 수준 권한 — 검색 전에 좁힌다

사용자마다 접근 가능한 문서가 다른 경우(사내 위키 등), 두 가지 전략이 있다.

```python
# 전략 A: 사전 필터 — 검색 단계에서 좁힌다
docs = vs.similarity_search(q, k=4, filter={"acl": {"$in": user.groups}})

# 전략 B: 사후 필터 — 넓게 뽑고 걸러낸다
cands = vs.similarity_search(q, k=50)
docs = [d for d in cands if authorized(user, d)][:4]
```

| | 장점 | 단점 |
|---|---|---|
| 사전 필터 | 정확, 빠름 | 벡터DB의 필터 성능에 의존 |
| 사후 필터 | 구현 단순 | **k개를 못 채울 수 있다**, 낭비 |

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11" font-weight="700" fill="#22303C">전체 10만 청크 중 이 사용자가 볼 수 있는 것은 4% · 질문 하나, k=4</text>
<text x="20" y="52" font-size="10.5" font-weight="700" fill="#D6455D">사후 필터</text><text x="20" y="66" font-size="9.5" fill="#5E6B78">상위 50 개 → 권한 확인</text>
<rect x="140" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="160" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="180" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="200" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="220" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="240" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="260" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="280" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="300" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="320" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="340" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="360" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="380" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="400" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="420" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="440" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="460" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="480" y="40" width="16" height="18" rx="3" fill="#A8D5B7" stroke="#1F8A4C"/><rect x="500" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="520" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="540" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="560" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="580" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="600" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="620" y="40" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="140" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="160" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="180" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="200" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="220" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="240" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="260" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="280" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="300" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="320" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="340" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="360" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="380" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="400" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="420" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="440" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="460" y="62" width="16" height="18" rx="3" fill="#A8D5B7" stroke="#1F8A4C"/><rect x="480" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="500" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="520" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="540" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="560" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="580" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="600" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/><rect x="620" y="62" width="16" height="18" rx="3" fill="#E1E7EC" stroke="#C9D3DD"/>
<text x="140" y="104" font-size="10" fill="#D6455D">볼 수 있는 것 2 개(18위·42위)뿐 → k=4 를 못 채우고, 버린 48 개는 낭비</text>
<line x1="20" y1="120" x2="660" y2="120" stroke="#E1E7EC"/>
<text x="20" y="146" font-size="10.5" font-weight="700" fill="#166B3A">사전 필터</text><text x="20" y="160" font-size="9.5" fill="#5E6B78">권한 안에서 검색</text>
<rect x="140" y="134" width="500" height="34" rx="6" fill="#F4F7F9" stroke="#C9D3DD" stroke-dasharray="4 3"/><text x="390" y="130" text-anchor="middle" font-size="9.5" fill="#5E6B78">볼 수 있는 4,000 청크만 후보</text>
<rect x="150" y="142" width="16" height="18" rx="3" fill="#A8D5B7" stroke="#1F8A4C"/><rect x="170" y="142" width="16" height="18" rx="3" fill="#A8D5B7" stroke="#1F8A4C"/><rect x="190" y="142" width="16" height="18" rx="3" fill="#A8D5B7" stroke="#1F8A4C"/><rect x="210" y="142" width="16" height="18" rx="3" fill="#A8D5B7" stroke="#1F8A4C"/><text x="240" y="156" font-size="10" fill="#166B3A">정확히 4 개 (전체 순위로는 18 · 42 · 77 · 130 위)</text>
<text x="140" y="196" font-size="10" fill="#22303C">권장: 사전 필터로 검색하고, 생성 직전에 문서마다 권한을 한 번 더 확인 (이중 확인)</text>
<text x="140" y="214" font-size="9.5" fill="#5E6B78">사후 필터에서 k 를 채우려면 대략 k ÷ 4% = 100 개를 뽑아야 하고, 권한이 좁을수록 더 커진다</text>
</svg>
<figcaption>사전 필터와 사후 필터(예시 수치). 권한이 좁은 사용자에게 사후 필터는 대부분의 후보를 버리므로 결과가 k 개에 못 미치고, 77위·130위처럼 상위 50 밖에 있는 볼 수 있는 문서는 아예 후보에 들지 못한다. 사전 필터는 처음부터 볼 수 있는 문서 안에서 가장 가까운 k 개를 찾는다. 다만 필터 조건이 매우 좁을 때 근사 최근접 탐색(HNSW 등)의 정확도와 속도가 떨어지는 벡터 DB 도 있으니 실제 데이터로 확인한다.</figcaption>
</figure>

> **사후 필터만 쓰면 권한이 좁은 사용자에게 답이 안 나온다.** 상위 50개가 전부 볼 수 없는 문서면 결과가 0건이다. 사전 필터를 기본으로 하고, 사후 필터는 **이중 확인**용으로 둘 다 거는 것이 안전하다.

권한이 자주 바뀌면 인덱스의 ACL 메타데이터가 낡는다. **권한은 인덱스에 박지 말고 조회 시점에 권한 시스템에서 가져오는 편**이 정확하지만 느리다. 변경 빈도에 따라 선택한다.

## 7. 청킹 전략을 바꿀 때

청크 크기나 분할 방식을 바꾸면 **문서 ID는 같은데 청크가 전부 달라진다.** `cleanup="incremental"` 이 옛 청크를 지우고 새로 넣어주지만, 전체 문서가 대상이므로 사실상 전체 재인덱싱이다.

임베딩 모델 교체와 같은 절차(블루-그린 + 평가셋 비교)를 밟는다. **청킹 파라미터를 인덱스 메타데이터에 기록**해 두면 나중에 "이 인덱스는 어떤 설정으로 만들었지?"를 추적할 수 있다.

```python
index_meta = {
    "embedding_model": "intfloat/multilingual-e5-large",
    "chunk_size": 800, "chunk_overlap": 150,
    "splitter": "RecursiveCharacterTextSplitter",
    "built_at": "2026-01-12T09:00:00Z",
    "doc_count": 10432,
}
```

> **이 메타데이터가 없어서 곤란해지는 순간이 반드시 온다.** 6개월 뒤 "검색이 이상한데 이 인덱스 언제 뭘로 만들었지?"를 답할 수 없으면, 결국 전체를 다시 만드는 수밖에 없다.

## 8. 인덱스 품질 회귀 감시

배포 때만 평가하지 말고 **주기적으로 자동 실행**한다.

```python
def nightly_index_check():
    recall = recall_at_k(retriever, eval_set, k=4)
    metrics.gauge("rag.recall_at_4", recall)
    if recall < BASELINE - 0.05:
        alert(f"검색 품질 하락: {recall:.2f} (기준 {BASELINE:.2f})")
```

문서가 늘어나면 **검색 난이도가 올라가 Recall이 서서히 떨어진다.** 코드를 하나도 안 바꿨는데 성능이 나빠지는 것이다. 이 추세는 정기 측정 없이는 보이지 않는다.

**문서가 늘 때의 대응**

| 증상 | 조치 |
|---|---|
| Recall 하락, 후보에는 있음 | 리랭킹 강화, `fetch_k` 증가 |
| 유사 문서 중복 검색 | MMR, 중복 제거 |
| 특정 도메인만 나쁨 | 도메인별 인덱스 분리 + 라우팅 |
| 전반적 하락 | 임베딩 모델 재검토 |

## 9. 삭제 요청 (GDPR / 개인정보)

사용자가 데이터 삭제를 요구하면 **여러 곳을 동시에 지워야 한다.**

| 저장소 | 조치 |
|---|---|
| 벡터스토어 | 해당 `source` 의 청크 삭제 |
| RecordManager | 기록 삭제 |
| 대화 이력 (Redis 등) | 세션 삭제 |
| 추적 도구 | 해당 실행 기록 삭제 |
| 캐시 | 관련 키 무효화 |
| 로그 | 보존 정책에 따라 |

> **추적 도구와 캐시를 빠뜨리기 쉽다.** LLM 추적에는 프롬프트 전문이 남아 있어 개인정보가 그대로 저장된다. 시스템을 설계할 때부터 **"삭제 요청이 오면 어디를 지워야 하는가"를 문서로 만들어 두는 것**이 나중에 훨씬 싸다.

## 10. 운영 체크리스트

**인덱싱**
- [ ] 증분 인덱싱 + RecordManager (전체 재인덱싱 아님)
- [ ] 삭제 동기화 동작 확인 (원본에서 지운 문서가 검색 안 되는지)
- [ ] `source_id_key` 가 경로가 아닌 **안정적 ID**
- [ ] 부분 배치 안전장치 (문서 수 급감 시 중단)
- [ ] **마지막 성공 시각 경보**

**전환**
- [ ] 인덱스 이름이 설정값 (코드 상수 아님)
- [ ] 블루-그린 절차 + 평가셋 비교 후 전환
- [ ] 되돌리기 절차 검증
- [ ] 인덱스 메타데이터(모델·청킹·시각) 기록

**격리**
- [ ] 권한 필터를 **인증 정보에서 서버가 주입**
- [ ] LLM 생성 필터는 권한에 쓰지 않음
- [ ] 캐시·세션 키에 테넌트 접두사
- [ ] 사전 필터 + 사후 이중 확인

**품질**
- [ ] Recall@k 정기 측정 + 하락 경보
- [ ] 삭제 요청 대응 절차 문서화

## 정리

- 전체 재인덱싱이 아니라 **증분 인덱싱 + 삭제 동기화**
- `cleanup="full"` 은 부분 배치에서 데이터를 날린다 — 안전장치 필수
- 임베딩·청킹 변경은 **블루-그린 + 평가셋 비교 + 별칭 전환**
- 인덱스 이름은 **설정값**, 인덱스 메타데이터는 기록
- **권한 필터는 LLM 이 아니라 서버가 주입**한다
- 캐시·세션 키에 **테넌트 접두사**를 빠뜨리면 데이터가 새어나간다
- **마지막 인덱싱 성공 시각 경보**가 가장 가성비 높은 모니터링
- `incremental` 은 **원본에서 사라진 문서를 지우지 않는다** — 소스 ID 목록을 비교해 직접 삭제하거나, 안전장치를 둔 `full` 을 쓴다
- 사후 필터만 쓰면 권한이 좁을수록 **k 개를 못 채운다** — 사전 필터로 검색하고 생성 직전에 이중 확인
