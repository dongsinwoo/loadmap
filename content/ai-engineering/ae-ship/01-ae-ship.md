---
id: ae-ship
title: "배포와 운영 — 모델을 서비스로 만드는 마지막 구간"
level: advanced
minutes: 42
tags: ["배포", "패키징", "모니터링", "롤백"]
prereq: [ae-incident]
summary: "학습이 끝난 지점부터가 실무의 절반이다"
---

> 노트북에서 잘 도는 모델과 서비스는 다르다. 그 사이에는 **패키징·버전 관리·추론 API·모니터링·롤백**이 있고, 이 구간을 다룰 수 있느냐가 "모델을 만들 줄 아는 사람"과 "AI 기능을 책임질 수 있는 사람"을 가른다.

## 1. 모델 아티팩트에 무엇을 담을 것인가

**모델 가중치만 저장하면 재현할 수 없다.**

```python
import joblib, json, hashlib
from pathlib import Path

def save_artifact(out: Path, pipeline, meta: dict) -> None:
    out.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, out / "model.joblib")     # 전처리 + 모델 함께
    (out / "meta.json").write_text(json.dumps({
        "model_version": meta["version"],
        "trained_at": meta["trained_at"],
        "git_commit": meta["git_commit"],
        "data_version": meta["data_version"],
        "feature_names": meta["feature_names"],     # 순서까지
        "threshold": meta["threshold"],             # ← 반드시 함께
        "metrics": meta["metrics"],
        "framework_versions": meta["versions"],
    }, indent=2, ensure_ascii=False), encoding="utf-8")
```

| 항목 | 없으면 생기는 일 |
|---|---|
| **전처리** | 학습/서빙 왜곡 |
| **임계값** | 배포 코드의 `0.5` 가 쓰인다 |
| **특징 이름과 순서** | 컬럼이 밀려 조용히 틀린 예측 |
| 데이터·코드 버전 | 재현 불가 |
| 지표 | 배포된 모델의 기대 성능을 모른다 |

> **전처리를 모델과 함께 직렬화하는 것**이 가장 중요하다. 전처리를 학습 스크립트와 서빙 코드에 따로 구현하면 언젠가 반드시 어긋나고, 그때 에러는 나지 않는다. scikit-learn 이면 `Pipeline`, PyTorch 면 전처리 모듈을 같은 패키지에서 임포트한다.

## 2. 모델 버전과 레지스트리

```
models/
  fraud-detector/
    v3/  model.joblib  meta.json
    v4/  model.joblib  meta.json
    PROD -> v3          ← 심볼릭 링크 또는 설정값
```

```python
MODEL_VERSION = os.getenv("MODEL_VERSION", "v3")   # 재배포 없이 전환
```

**버전 전환이 코드 배포와 분리되어야 롤백이 빠르다.** 규모가 커지면 MLflow Model Registry 같은 도구로 Staging/Production 단계를 관리한다.

| 규모 | 방법 |
|---|---|
| 소규모 | 오브젝트 스토리지 + 환경변수 |
| 중간 | MLflow Model Registry |
| 대규모 | 사내 플랫폼, 자동 승격 파이프라인 |

## 3. 추론 서비스의 최소 형태

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="sp1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="258" y="10" width="412" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="270" y="28" font-size="12" font-weight="700" fill="#166B3A" font-family="IBM Plex Mono,monospace">models/fraud/v3/</text>
<text x="270" y="46" font-size="11" fill="#166B3A">전처리+모델 · threshold · feature_names · 지표</text>
<text x="660" y="28" text-anchor="end" font-size="11" fill="#166B3A" font-family="IBM Plex Mono,monospace">MODEL_VERSION=v3</text>
<path d="M470,54 V86" stroke="#1F8A4C" stroke-width="1.5" stroke-dasharray="5 3" marker-end="url(#sp1)" fill="none"/>
<text x="478" y="74" font-size="10.5" fill="#166B3A">기동 시 1회 load</text>
<g font-size="11.5" text-anchor="middle">
<rect x="10" y="90" width="84" height="40" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="52" y="114" fill="#22303C">요청 JSON</text>
<rect x="112" y="90" width="128" height="40" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="176" y="107" fill="#3D4A8C">① 스키마 검증</text><text x="176" y="123" fill="#5E6B78" font-size="10.5">Pydantic</text>
<rect x="258" y="90" width="136" height="40" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="326" y="107" fill="#3D4A8C">② 컬럼 순서 고정</text><text x="326" y="123" fill="#5E6B78" font-size="10.5" font-family="IBM Plex Mono,monospace">df[feature_names]</text>
<rect x="412" y="90" width="120" height="40" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="472" y="107" fill="#3D4A8C">③ 전처리+예측</text><text x="472" y="123" fill="#5E6B78" font-size="10.5" font-family="IBM Plex Mono,monospace">predict_proba</text>
<rect x="550" y="90" width="120" height="40" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="610" y="107" fill="#3D4A8C">④ 임계값 적용</text><text x="610" y="123" fill="#5E6B78" font-size="10.5">저장된 threshold</text>
<rect x="130" y="146" width="92" height="24" rx="5" fill="#FDF1F3" stroke="#D6455D"/><text x="176" y="163" fill="#D6455D" font-size="11">422 즉시 반환</text>
<rect x="412" y="180" width="258" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="541" y="201" fill="#3D4A8C" font-family="IBM Plex Mono,monospace" font-size="11">{label, score, model_version}</text>
<rect x="112" y="180" width="282" height="32" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="253" y="201" fill="#8A4B12" font-size="11">로그·지표: request_id · model_version · score</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#sp1)">
<line x1="94" y1="110" x2="110" y2="110"/><line x1="240" y1="110" x2="256" y2="110"/><line x1="394" y1="110" x2="410" y2="110"/><line x1="532" y1="110" x2="548" y2="110"/>
<line x1="176" y1="130" x2="176" y2="144"/><line x1="610" y1="130" x2="610" y2="178"/><line x1="412" y1="196" x2="396" y2="196"/>
</g>
</svg>
<figcaption>아티팩트는 기동할 때 한 번 읽고, 요청마다 ①~④ 를 거친다. 임계값과 특징 순서가 아티팩트에서 오기 때문에 서빙 코드에는 숫자 0.5 도, 컬럼 목록도 하드코딩되지 않는다.</figcaption>
</figure>

```python
from contextlib import asynccontextmanager
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

class Req(BaseModel):
    amount: float = Field(gt=0)
    merchant: str
    hour: int = Field(ge=0, le=23)

class Res(BaseModel):
    label: str
    score: float
    model_version: str

STATE: dict = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    art = load_artifact(MODEL_VERSION)              # 요청마다 로드하지 않는다
    validate_features(art, EXPECTED_FEATURES)       # 배포 게이트 — 실패하면 기동 자체가 실패
    STATE["art"] = art
    yield
    STATE.clear()

app = FastAPI(lifespan=lifespan)

@app.get("/health")
def health():
    if "art" not in STATE:
        raise HTTPException(503, "model not loaded")
    return {"status": "ok", "model_version": MODEL_VERSION}

@app.post("/predict", response_model=Res)
def predict(req: Req):
    art = STATE["art"]
    X = pd.DataFrame([req.model_dump()])[art.feature_names]   # 학습 때와 같은 컬럼·순서
    score = float(art.pipeline.predict_proba(X)[0, 1])
    return Res(label="fraud" if score >= art.threshold else "normal",
               score=round(score, 4),
               model_version=MODEL_VERSION)
```

> 예전 예제에서 흔히 보이는 `@app.on_event("startup")` 은 FastAPI 에서 더 이상 권장되지 않는다. `lifespan` 은 기동과 종료를 한 함수에 묶어서, "로드 → 검증 → 실패하면 기동 중단"이라는 순서를 코드 모양 그대로 드러낸다.

**다섯 가지 포인트**

| 항목 | 이유 |
|---|---|
| 시작 시 로드 | 요청마다 로드하면 수백 배 느리다 |
| **입력 스키마 검증** (Pydantic) | 이상한 입력을 모델까지 보내지 않는다 |
| **컬럼 순서를 아티팩트에서** | dict 순서나 손으로 쓴 목록에 기대지 않는다 |
| **헬스체크에 모델 상태 포함** | 죽은 인스턴스로 트래픽이 안 간다 |
| 응답에 `model_version` | 나중에 "어느 모델의 답인가"를 추적 |

## 4. 배치 추론 vs 실시간

| | 배치 | 실시간 |
|---|---|---|
| 지연 요구 | 없음 (시간~일) | ms~초 |
| 처리량 | 매우 높음 | 낮음 |
| 비용 | **훨씬 싸다** | 비싸다 |
| 복잡도 | 낮음 | 높음 |
| 예 | 야간 이탈 점수 산출 | 결제 승인 |

> **실시간이 필요 없는데 실시간으로 만드는 경우가 많다.** "추천 목록"은 대부분 하루 한 번 배치로 계산해 캐시에 넣어 두면 충분하다. 실시간 서빙은 인프라·모니터링·온콜 비용을 전부 데려온다. **정말 요청 시점의 입력이 필요한가**를 먼저 묻는다.

**절충안**: 배치로 미리 계산해 두고, 캐시 미스일 때만 실시간 추론.

## 5. 점진적 배포

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="sp2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<g font-size="12.5" font-weight="700"><text x="10" y="44" fill="#22303C">① 섀도</text><text x="10" y="120" fill="#22303C">② 카나리</text><text x="10" y="196" fill="#22303C">③ A/B</text></g>
<g font-size="11.5" text-anchor="middle">
<rect x="90" y="26" width="60" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="120" y="45" fill="#22303C">요청</text>
<rect x="90" y="102" width="60" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="120" y="121" fill="#22303C">요청</text>
<rect x="90" y="178" width="60" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="120" y="197" fill="#22303C">요청</text>
<rect x="250" y="8" width="150" height="26" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="325" y="26" fill="#3D4A8C">v3 — 응답에 사용</text>
<rect x="250" y="46" width="150" height="26" rx="6" fill="#FFF" stroke="#8B3DBE" stroke-dasharray="4 3"/><text x="325" y="64" fill="#8B3DBE">v4 — 결과 버림</text>
<rect x="250" y="84" width="150" height="26" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="325" y="102" fill="#3D4A8C">v3</text>
<rect x="250" y="122" width="150" height="26" rx="6" fill="#F3E9FB" stroke="#8B3DBE"/><text x="325" y="140" fill="#8B3DBE">v4</text>
<rect x="250" y="160" width="150" height="26" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="325" y="178" fill="#3D4A8C">v3 (A 그룹)</text>
<rect x="250" y="198" width="150" height="26" rx="6" fill="#F3E9FB" stroke="#8B3DBE"/><text x="325" y="216" fill="#8B3DBE">v4 (B 그룹)</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#sp2)">
<path d="M150,40 C200,40 200,21 248,21"/><path d="M150,40 C200,40 200,59 248,59" stroke-dasharray="4 3"/>
<path d="M150,116 C200,116 200,97 248,97" stroke-width="3"/><path d="M150,116 C200,116 200,135 248,135" stroke-width="1"/>
<path d="M150,192 C200,192 200,173 248,173" stroke-width="2"/><path d="M150,192 C200,192 200,211 248,211" stroke-width="2"/>
</g>
<g font-size="10.5" fill="#5E6B78"><text x="200" y="20">100%</text><text x="196" y="72">복사</text><text x="204" y="96">95%</text><text x="208" y="146">5%</text><text x="204" y="172">50%</text><text x="204" y="222">50%</text></g>
<g font-size="11.5">
<text x="420" y="30" fill="#22303C">사용자 위험 0</text><text x="420" y="48" fill="#5E6B78">예측 분포 · 지연 · 에러를 실트래픽으로 비교</text>
<text x="420" y="106" fill="#22303C">5% → 25% → 100%</text><text x="420" y="124" fill="#5E6B78">단계마다 가드레일 확인, 넘으면 자동 롤백</text>
<text x="420" y="182" fill="#22303C">사용자 해시로 그룹 고정</text><text x="420" y="200" fill="#5E6B78">비즈니스 지표를 통계적으로 비교 → 채택 결정</text>
</g>
<line x1="10" y1="80" x2="670" y2="80" stroke="#E1E7EC"/><line x1="10" y1="156" x2="670" y2="156" stroke="#E1E7EC"/>
</svg>
<figcaption>섀도는 "새 모델이 터지지 않는가", 카나리는 "실제 사용자에게 내보내도 괜찮은가", A/B 는 "정말 더 나은가"를 묻는다. 세 질문은 순서대로 답해야 의미가 있다.</figcaption>
</figure>

| 단계 | 답하는 질문 | 실패하면 |
|---|---|---|
| ① 섀도 | 새 모델이 실트래픽에서 **터지지 않는가**, 출력이 상식적인가 | 사용자 영향 없이 폐기 |
| ② 카나리 | 소수 사용자에게 **실제로 내보내도** 가드레일이 지켜지는가 | 5% 사용자만 영향, 자동 롤백 |
| ③ A/B | 비즈니스 지표가 **정말 나아지는가** | 기존 모델 유지 |

**섀도 배포가 특히 유용하다.** 실제 트래픽으로 새 모델을 돌려 보되 응답은 기존 모델 것을 쓴다. 예측 분포, 지연시간, 에러율을 위험 없이 확인할 수 있다.

```python
result = old_model.predict(x)
try:
    shadow = new_model.predict(x)          # 결과는 버린다
    log_comparison(x_id, result, shadow)
except Exception:
    logger.exception("shadow failed")      # 섀도 실패가 서비스를 죽이면 안 된다
return result
```

> **섀도 실행을 반드시 try 로 감싼다.** 새 모델의 버그가 기존 서비스를 죽이면 섀도 배포의 의미가 없다. 그리고 지연시간에 영향을 주지 않으려면 비동기로 돌린다.

위 코드는 섀도 예측이 끝날 때까지 응답을 붙잡는다. 새 모델이 두 배 느리면 사용자 지연도 두 배가 된다. 실무에서는 **응답을 먼저 보내고 섀도는 뒤에서** 돌린다.

```python
from fastapi import BackgroundTasks

@app.post("/predict", response_model=Res)
def predict(req: Req, bg: BackgroundTasks):
    X = to_frame(req)
    res = make_response(old_art, X)
    bg.add_task(run_shadow, req_id=res.request_id, X=X, served=res)   # 응답 후 실행
    return res

def run_shadow(req_id, X, served):
    try:
        t = time.perf_counter()
        s = float(new_art.pipeline.predict_proba(X)[0, 1])
        log_comparison(req_id, served.score, s, latency_ms=(time.perf_counter() - t) * 1000)
    except Exception:
        logger.exception("shadow failed")
```

트래픽이 크면 요청을 큐(Kafka 등)에 복사해 **별도 섀도 서비스**가 소비하게 한다. 그러면 섀도가 아무리 느려도 본 서비스의 CPU 를 빼앗지 않는다.

### 카나리 자동 롤백 조건

카나리는 "5% 에 내보내고 지켜본다"가 아니라 **"이 조건을 넘으면 기계가 되돌린다"** 를 미리 적어 두는 것이다. 사람이 그래프를 보고 판단하면 새벽에는 아무도 안 본다.

```yaml
canary:
  steps: [5, 25, 50, 100]          # 트래픽 비율(%)
  hold_minutes: 30                 # 단계마다 관찰 시간
  rollback_if:                     # 카나리 그룹을 기존 그룹과 비교
    error_rate_delta: "> 0.5%p"
    p95_latency_ratio: "> 1.3"
    positive_rate_ratio: "outside [0.7, 1.4]"   # 예측 분포 급변
    mean_confidence_delta: "< -0.05"
```

> **카나리 그룹과 기존 그룹을 같은 시간대에 비교한다.** "어제 대비"로 보면 요일·시간대 변동이 섞인다. 같은 시각, 같은 트래픽에서 두 그룹의 차이만 보면 모델 효과만 남는다.

## 6. 모니터링 — 세 계층

| 계층 | 지표 | 라벨 필요? |
|---|---|---|
| **시스템** | 에러율, p95 지연, CPU/메모리, 재시작 | 아니오 |
| **모델 입출력** | 예측 분포, 평균 신뢰도, 입력 특징 통계, 결측률 | **아니오** |
| **품질** | 정확도, 재현율, 비즈니스 지표 | 예 (지연됨) |

**두 번째 계층이 AI 서비스의 핵심이다.** 정답 라벨은 며칠~몇 주 뒤에나 오는데, 예측 분포 변화는 즉시 보인다.

<figure>
<svg width="680" viewBox="0 0 680 196" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="340" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">상황: 특징 파이프라인이 끊겨 user_tenure_days 가 전부 결측으로 들어온다</text>
<g font-size="12" fill="#22303C"><text x="10" y="54">시스템</text><text x="10" y="98">모델 입출력</text><text x="10" y="142">품질</text></g>
<g font-size="10.5" fill="#5E6B78"><text x="10" y="68">에러율 · 지연</text><text x="10" y="112">예측 분포 · 신뢰도</text><text x="10" y="156">정확도 · 재현율</text></g>
<g stroke="#E1E7EC" stroke-width="6" stroke-linecap="round"><line x1="120" y1="50" x2="640" y2="50"/><line x1="120" y1="94" x2="640" y2="94"/><line x1="120" y1="138" x2="640" y2="138"/></g>
<line x1="120" y1="50" x2="640" y2="50" stroke="#9AAAB8" stroke-width="2" stroke-dasharray="4 4"/>
<text x="380" y="40" text-anchor="middle" font-size="11" fill="#5E6B78">끝까지 정상 — 모델은 결측이어도 답을 낸다</text>
<line x1="120" y1="94" x2="280" y2="94" stroke="#1F8A4C" stroke-width="3"/>
<circle cx="280" cy="94" r="7" fill="#1F8A4C"/>
<text x="292" y="88" font-size="11.5" font-weight="700" fill="#166B3A">10분 만에 경보</text>
<text x="292" y="106" font-size="10.5" fill="#166B3A">fraud 비율 2.1% → 0.0%, 평균 신뢰도 0.83 → 0.51</text>
<line x1="120" y1="138" x2="640" y2="138" stroke="#D6455D" stroke-width="3"/>
<circle cx="640" cy="138" r="7" fill="#D6455D"/>
<text x="628" y="128" text-anchor="end" font-size="11.5" font-weight="700" fill="#D6455D">3주 뒤 라벨이 쌓여야 확인</text>
<line x1="120" y1="166" x2="640" y2="166" stroke="#9AAAB8"/>
<g font-size="10.5" fill="#5E6B78" text-anchor="middle"><text x="120" y="182">발생</text><text x="200" y="182">1분</text><text x="280" y="182">10분</text><text x="360" y="182">1시간</text><text x="460" y="182">1일</text><text x="560" y="182">1주</text><text x="640" y="182">3주</text></g>
</svg>
<figcaption>같은 장애를 세 계층이 각각 언제 알아채는가. 시스템 지표는 끝까지 침묵하고, 품질 지표는 정확하지만 너무 늦다. 라벨 없이 즉시 볼 수 있는 가운데 계층이 실질적인 조기 경보다(가로축은 로그 눈금).</figcaption>
</figure>

```python
# 예측 분포 급변 감지 — 라벨 없이 가능
metrics.histogram("pred.score", score)
metrics.increment(f"pred.label.{label}")
metrics.histogram("input.amount", req.amount)
metrics.increment("input.missing", missing_count)
```

```
[정상]  fraud 비율 2.1%,  평균 신뢰도 0.83
[이상]  fraud 비율 0.0%,  평균 신뢰도 0.51    ← 특징 파이프라인 고장 의심
```

> **"에러율 0%"가 정상을 의미하지 않는다.** 특징이 전부 결측이 되어도 모델은 답을 낸다. 예측이 한쪽으로 쏠리거나 신뢰도가 급락하는 것이 유일한 조기 신호다. 이 알림이 없으면 몇 주 동안 잘못된 답을 내보낸다.

**경보를 걸 것**

```
[ ] 에러율 > 임계치
[ ] p95 지연 > SLO
[ ] 예측 클래스 비율이 기준 대비 ±50% 이탈
[ ] 평균 신뢰도가 기준 대비 급락
[ ] 입력 결측률 급증
[ ] 마지막 배치/인덱싱 성공 시각이 N시간 초과
[ ] 모델 로드 실패
```

## 7. 재학습 — 자동화는 마지막에

| 트리거 | 판단 |
|---|---|
| 정기 (주/월) | 단순하고 예측 가능 — **시작점** |
| 성능 하락 감지 | 라벨이 빨리 오는 경우만 |
| 드리프트 감지 | **오탐이 많다** — 자동 트리거로는 부적합 |
| 데이터 누적량 | 명확하고 안전 |

> **PSI 가 올랐다고 자동 재학습을 걸면 안 된다.** 입력 분포 변화가 성능 하락을 의미하지 않는 경우가 많고, 자동 재학습은 나쁜 데이터를 학습할 위험을 만든다. 드리프트는 **사람에게 알리는 신호**로 쓰고, 재학습은 정기 + 검증 게이트로 간다.

**재학습 파이프라인에 반드시 넣을 게이트**

<figure>
<svg width="680" viewBox="0 0 680 194" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="sp4" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<g font-size="11.5" text-anchor="middle">
<rect x="10" y="42" width="76" height="40" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="48" y="59" fill="#22303C">정기 트리거</text><text x="48" y="75" fill="#5E6B78" font-size="10.5">주 1회</text>
<rect x="98" y="42" width="96" height="40" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="146" y="59" fill="#3D4A8C">데이터 스냅샷</text><text x="146" y="75" fill="#5E6B78" font-size="10.5">+ validate()</text>
<rect x="206" y="42" width="56" height="40" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="234" y="67" fill="#3D4A8C">학습</text>
<rect x="274" y="42" width="78" height="40" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="313" y="59" fill="#3D4A8C">평가</text><text x="313" y="75" fill="#5E6B78" font-size="10.5">전체+슬라이스</text>
<rect x="364" y="34" width="104" height="56" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="2"/><text x="416" y="58" fill="#8A4B12" font-weight="700">promote_gate</text><text x="416" y="76" fill="#8A4B12" font-size="10.5">PROD 와 비교</text>
<rect x="560" y="8" width="110" height="36" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="615" y="31" fill="#166B3A">Staging → 카나리</text>
<rect x="560" y="80" width="110" height="36" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="615" y="96" fill="#D6455D">사람에게 알림</text><text x="615" y="110" fill="#D6455D" font-size="10.5">PROD 그대로 유지</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#sp4)">
<line x1="86" y1="62" x2="96" y2="62"/><line x1="194" y1="62" x2="204" y2="62"/><line x1="262" y1="62" x2="272" y2="62"/><line x1="352" y1="62" x2="362" y2="62"/>
<path d="M468,50 C510,50 510,26 558,26"/><path d="M468,74 C510,74 510,98 558,98"/>
</g>
<g font-size="10.5" text-anchor="middle"><text x="512" y="30" fill="#166B3A">통과</text><text x="512" y="104" fill="#D6455D">하나라도</text><text x="512" y="117" fill="#D6455D">실패</text></g>
<g font-size="11" fill="#22303C">
<text x="20" y="124" font-weight="700" fill="#8A4B12">게이트가 확인하는 것</text>
<text x="20" y="144">① 평가 표본 ≥ 1,000</text><text x="190" y="144">② macro-F1 ≥ PROD − 0.01</text>
<text x="20" y="164">③ p95 지연 ≤ 200ms</text><text x="190" y="164">④ 모든 슬라이스 ≥ PROD − 0.05</text>
</g>
<text x="20" y="186" font-size="10.5" fill="#5E6B78">④가 없으면 "전체는 올랐는데 신규 사용자는 무너진" 모델이 통과한다</text>
</svg>
<figcaption>자동 재학습의 위험은 "나쁜 모델이 아무도 모르게 올라가는 것"이다. 게이트는 그 문을 지키고, 실패하면 자동으로 멈춘 채 사람을 부른다.</figcaption>
</figure>

```python
def promote_gate(new_metrics, prod_metrics, min_samples=1000):
    if new_metrics["n"] < min_samples:
        return False, "평가 표본 부족"
    if new_metrics["macro_f1"] < prod_metrics["macro_f1"] - 0.01:
        return False, "성능 회귀"
    if new_metrics["p95_latency_ms"] > 200:
        return False, "지연시간 초과"
    for g, s in new_metrics["slices"].items():          # 공정성·슬라이스 회귀
        if s < prod_metrics["slices"].get(g, 0) - 0.05:
            return False, f"슬라이스 회귀: {g}"
    return True, "ok"
```

**자동 승격은 게이트가 있어야 한다.** 전체 지표는 올랐는데 특정 슬라이스가 무너지는 경우가 실제로 있다.

## 8. 비용

| 항목 | 줄이는 법 |
|---|---|
| 추론 컴퓨트 | 배치화, 캐싱, **더 작은 모델** |
| 모델 크기 | 양자화, 증류(distillation) |
| GPU | CPU 로 충분한지 재검토 |
| 스토리지 | 오래된 아티팩트 정리 정책 |
| LLM API | 캐싱, 라우팅, 프롬프트 축소 |

> **"작은 모델로 충분한가"를 정기적으로 다시 묻는다.** 정확도 0.5%p 를 위해 추론 비용 5배를 쓰고 있는 경우가 흔하다. 그 0.5%p 가 실제 비즈니스 지표를 움직이는지 확인하면 대개 아니다.

**캐싱이 가장 저평가된 수단이다.** 같은 입력이 반복되는 서비스라면 적중률 40%만 나와도 비용이 절반 가까이 준다.

## 9. 배포 전 체크리스트

```
[아티팩트]
[ ] 전처리가 모델과 함께 저장되는가
[ ] 임계값·특징 순서가 메타데이터에 있는가
[ ] 학습 데이터·코드 버전이 기록됐는가

[서비스]
[ ] 시작 시 모델을 로드하는가 (요청마다 X)
[ ] 헬스체크가 모델 상태를 확인하는가
[ ] 입력 스키마 검증이 있는가
[ ] 응답에 model_version 이 포함되는가
[ ] 모든 외부 호출에 타임아웃이 있는가

[배포]
[ ] 롤백이 재배포 없이 가능한가 (설정 전환)
[ ] 카나리 또는 섀도 단계가 있는가
[ ] 배포 직후 스모크 테스트가 도는가

[운영]
[ ] 예측 분포·신뢰도 모니터링이 있는가
[ ] 경보 수신자가 정해져 있는가
[ ] 마지막 배치 성공 시각을 감시하는가
[ ] 로그에 request_id·model_version 이 있는가
[ ] 개인정보가 로그에 남지 않는가

[문서]
[ ] 롤백 절차가 문서화되어 있는가
[ ] 담당자와 에스컬레이션 경로가 있는가
```

## 10. 주니어에서 시니어로 — 이 챕터의 요지

| | 주니어 | 시니어 |
|---|---|---|
| 목표 | 정확도를 올린다 | **문제를 해결한다** |
| 배포 | 배포하면 끝 | 배포는 **시작** |
| 실패 | 안 나게 한다 | **날 것을 전제로 설계**한다 (롤백·게이트·경보) |
| 지표 | 모델 지표 | 모델 지표 + **비즈니스·가드레일 지표** |
| 판단 | 최선을 만든다 | **충분한 지점에서 멈춘다** |

> 배포 가능하고, 되돌릴 수 있고, 망가지면 알 수 있는 시스템을 만드는 것. 이것이 모델 성능 몇 %p 보다 실무에서 더 큰 차이를 만든다.

## 정리

- 아티팩트에 **전처리·임계값·특징 순서**를 함께 담는다
- 모델 버전은 **설정으로** — 롤백에 재배포가 필요하면 늦는다
- **실시간이 정말 필요한지** 먼저 묻는다. 배치가 훨씬 싸다
- 기동은 **lifespan** 에서 "로드 → 검증 → 실패 시 기동 중단", 컬럼 순서는 **아티팩트에서**
- **섀도 배포**로 위험 없이 검증하고, 섀도는 **응답 뒤에** 돌려 지연과 장애를 격리한다
- 카나리는 **자동 롤백 조건**을 먼저 적고, 같은 시간대의 두 그룹을 비교한다
- 라벨 없이 볼 수 있는 **예측 분포·신뢰도**를 모니터링한다
- 드리프트는 **알림**이지 자동 재학습 트리거가 아니다
- 자동 승격에는 **슬라이스 회귀까지 보는 게이트**를 건다
- 배포는 끝이 아니라 시작이다
