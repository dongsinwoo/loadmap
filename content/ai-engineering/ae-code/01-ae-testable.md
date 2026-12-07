---
id: ae-testable
title: "테스트 가능한 ML 코드 — 무엇을 어떻게 테스트하는가"
level: core
minutes: 40
tags: ["테스트", "pytest", "코드구조"]
prereq: [ae-baseline]
summary: "정확도는 테스트할 수 없지만 파이프라인은 테스트할 수 있다"
---

> "머신러닝 코드는 결과가 확률적이라 테스트할 수 없다"는 말은 절반만 맞다. **모델의 정확도는 단위 테스트 대상이 아니지만, 그 주변의 90%는 평범한 소프트웨어**이고 전부 테스트할 수 있다. 실무에서 나는 버그의 대부분도 그 90%에서 난다.

## 1. 테스트 가능성은 구조에서 나온다

```python
# ✗ 테스트 불가능 — 파일 읽기, 학습, 저장이 한 덩어리
def train():
    df = pd.read_csv("/data/train.csv")
    df = df.dropna()
    df["age_group"] = pd.cut(df.age, [0, 20, 40, 60, 100])
    model = RandomForestClassifier().fit(df[FEATS], df.label)
    joblib.dump(model, "/models/latest.pkl")
```

이 함수는 파일이 있어야 하고, 학습에 몇 분이 걸리고, 디스크에 쓴다. **테스트를 쓸 방법이 없다.**

```python
# ○ 순수 함수로 쪼갠다
def add_age_group(df):              # 입력 → 출력, 부수효과 없음
    return df.assign(age_group=pd.cut(df.age, [0, 20, 40, 60, 100]))

def build_features(df):
    return add_age_group(clean(df))[FEATS]

def train_model(X, y, params):      # I/O 없음
    return RandomForestClassifier(**params).fit(X, y)

def run(cfg):                       # I/O 는 여기에만
    df = load(cfg.data_path)
    model = train_model(build_features(df), df.label, cfg.params)
    save(model, cfg.out_path)
```

**핵심 원칙: I/O 를 가장자리로 밀어낸다.** 가운데는 전부 순수 함수로 만들고, 파일·네트워크·시간·난수는 바깥에서 주입한다. 그러면 가운데는 전부 테스트 가능하다.

<figure>
<svg width="680" viewBox="0 0 680 232" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="tt1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="tt1g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker></defs>
<rect x="150" y="14" width="380" height="186" rx="16" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.5"/>
<text x="340" y="36" text-anchor="middle" font-size="12.5" font-weight="700" fill="#8A4B12">I/O 껍질 — run(cfg)</text>
<text x="340" y="54" text-anchor="middle" font-size="11" fill="#8A4B12" font-family="IBM Plex Mono,monospace">load() · save() · now() · rng · os.environ</text>
<rect x="210" y="70" width="260" height="110" rx="12" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.5"/>
<text x="340" y="92" text-anchor="middle" font-size="12.5" font-weight="700" fill="#166B3A">순수 코어 — 입력 → 출력, 부수효과 없음</text>
<g font-size="11.5" font-family="IBM Plex Mono,monospace" fill="#166B3A" text-anchor="middle">
<text x="280" y="120">clean(df)</text><text x="400" y="120">add_age_group(df)</text>
<text x="280" y="146">build_features</text><text x="400" y="146">train_model(X,y,p)</text>
<text x="340" y="170">evaluate(y, pred)</text>
</g>
<g font-size="11.5" text-anchor="middle">
<rect x="14" y="80" width="110" height="34" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="69" y="102" fill="#22303C">파일 · DB · 시계</text>
<rect x="556" y="80" width="110" height="34" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="611" y="102" fill="#22303C">model.pkl · 지표</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" marker-end="url(#tt1)"><line x1="124" y1="97" x2="148" y2="97"/><line x1="530" y1="97" x2="554" y2="97"/></g>
<rect x="14" y="160" width="110" height="34" rx="6" fill="#FFF" stroke="#1F8A4C" stroke-dasharray="4 3"/><text x="69" y="182" text-anchor="middle" font-size="11.5" fill="#166B3A">pytest</text>
<path d="M124,177 C170,177 180,150 208,146" fill="none" stroke="#1F8A4C" stroke-width="1.5" marker-end="url(#tt1g)"/>
<text x="340" y="222" text-anchor="middle" font-size="11.5" fill="#5E6B78">테스트는 껍질을 거치지 않고 코어 함수에 작은 DataFrame 을 직접 넣는다 — 파일도, GPU 도, 몇 분도 필요 없다</text>
</svg>
<figcaption>바깥 껍질은 얇게 유지해서 "읽고, 코어를 부르고, 쓴다"만 한다. 버그가 나는 곳은 대부분 코어의 변환 로직이고, 그곳이 전부 밀리초 단위 테스트의 사정권에 들어온다.</figcaption>
</figure>

**껍질 자체는 어떻게 테스트하나.** 껍질은 얇으니 통합 테스트 한두 개로 충분하다. 실제 경로 대신 `tmp_path` 를 넘겨 한 바퀴만 돌린다.

```python
def test_run_end_to_end(tmp_path, sample_df):
    data = tmp_path / "train.parquet"
    sample_df.to_parquet(data)
    cfg = Config(data_path=data, out_path=tmp_path / "model.pkl", params={"n_estimators": 5})
    run(cfg)
    assert (tmp_path / "model.pkl").exists()
```

| 밀어낼 것 | 방법 |
|---|---|
| 파일 읽기/쓰기 | 함수는 데이터프레임을 받고 반환 |
| 현재 시각 | `now: datetime` 을 인자로 |
| 난수 | `seed` 나 `rng` 를 인자로 |
| 설정 | 전역 상수 대신 인자 |

## 2. ML 코드의 테스트 계층

| 계층 | 대상 | 속도 | 빈도 |
|---|---|---|---|
| 단위 | 전처리 함수, 지표 계산, 분할 로직 | ms | 매 커밋 |
| **계약** | 데이터 스키마, 모델 입출력 형태 | ms~s | 매 커밋 |
| 통합 | 파이프라인 한 바퀴 (소량 데이터) | 초~분 | 매 PR |
| **회귀** | 과거 결함이 재발하지 않는가 | 초 | 매 PR |
| 성능 | 정확도 기준선 이상인가 | 분~시간 | 야간 |

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<polygon points="20,200 460,200 427.5,166 52.5,166" fill="#1F8A4C"/>
<polygon points="52.5,166 427.5,166 395,132 85,132" fill="#5FAF7E"/>
<polygon points="85,132 395,132 362.4,98 117.6,98" fill="#8FA8D8"/>
<polygon points="117.6,98 362.4,98 329.9,64 150.1,64" fill="#E0B36A"/>
<polygon points="150.1,64 329.9,64 297.4,30 182.6,30" fill="#C9A6E0"/>
<g font-size="12.5" font-weight="700" text-anchor="middle"><text x="240" y="188" fill="#FFF">단위 — 전처리 · 지표 · 분할</text><text x="240" y="154" fill="#FFF">계약 — 스키마 · 입출력 형태</text><text x="240" y="120" fill="#1D2A55">회귀 — 과거 장애 재현</text><text x="240" y="86" fill="#5B3A0C">통합 — 소량 한 바퀴</text><text x="240" y="52" fill="#4A1F66">성능</text></g>
<text x="560" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5E6B78">속도 · 언제 도나</text>
<g font-size="11.5" fill="#22303C"><text x="490" y="188">ms · 매 커밋</text><text x="490" y="154">ms~s · 매 커밋</text><text x="490" y="120">초 · 매 PR</text><text x="490" y="86">초~분 · 매 PR</text><text x="490" y="52">분~시간 · 야간</text></g>
<g stroke="#E1E7EC"><line x1="470" y1="183" x2="482" y2="183"/><line x1="440" y1="149" x2="482" y2="149"/><line x1="405" y1="115" x2="482" y2="115"/><line x1="372" y1="81" x2="482" y2="81"/><line x1="340" y1="47" x2="482" y2="47"/></g>
<text x="240" y="218" text-anchor="middle" font-size="11" fill="#5E6B78">아래로 갈수록 빠르고, 많고, 버그를 많이 잡는다</text>
</svg>
<figcaption>넓은 아래층이 매 커밋 몇 초 안에 끝나야 사람들이 CI 결과를 믿고 기다린다. 무거운 성능 테스트는 꼭대기에 조금만, 야간에 돌린다.</figcaption>
</figure>

> **CI 에서 매번 학습을 돌리려 하지 마라.** 단위·계약·회귀 테스트는 몇 초면 끝나야 하고, 이것들이 버그의 대부분을 잡는다. 무거운 성능 테스트는 야간이나 배포 전에만 돌린다. **CI 가 30분 걸리면 사람들이 CI 를 안 본다.**

## 3. 전처리 함수 테스트

```python
import pytest

def test_normalize_text_basic():
    assert normalize_text("  Hello  World \n") == "hello world"

@pytest.mark.parametrize("bad", ["", None, "   ", "\n\t"])
def test_normalize_text_empty_inputs(bad):
    assert normalize_text(bad) == ""          # 크래시하지 않는다

def test_normalize_text_preserves_korean():
    assert normalize_text("안녕  하세요") == "안녕 하세요"
```

**반드시 넣을 경계 사례**

```
빈 값 · None · 공백만 · 아주 긴 입력 · 유니코드/이모지 ·
숫자 0 · 음수 · 중복 · 정렬 안 된 입력 · 단일 원소
```

> 실무 장애의 상당수가 **빈 문자열과 `None`** 에서 난다. `@pytest.mark.parametrize` 로 한 줄 추가하면 되는데 안 해서 새벽에 깨는 일이 반복된다.

### 예시 대신 성질을 테스트한다 — hypothesis

경계 사례 목록은 내가 떠올린 것까지만 잡는다. **속성 기반 테스트**는 "어떤 입력에 대해서도 성립해야 하는 성질"을 적어 두면 라이브러리가 수백 개의 입력(빈 문자열, 이상한 유니코드, 극단값)을 만들어 반례를 찾는다.

```python
from hypothesis import given, strategies as st

@given(st.text())
def test_normalize_is_idempotent(s):
    once = normalize_text(s)
    assert normalize_text(once) == once           # 두 번 해도 같아야 한다

@given(st.lists(st.integers(0, 50), min_size=2, max_size=500))
def test_group_split_never_leaks(groups):
    tr, te = group_split(list(range(len(groups))), groups, test_size=0.2, seed=0)
    tr_g = {groups[i] for i in tr}
    te_g = {groups[i] for i in te}
    assert not tr_g & te_g                         # 그룹 누수 없음
    assert sorted(tr + te) == list(range(len(groups)))   # 빠지거나 겹치는 샘플 없음
```

ML 코드에서 쓸모 있는 성질들:

| 성질 | 예 |
|---|---|
| **멱등성** | 정규화를 두 번 해도 결과가 같다 |
| **보존** | 분할 후 train + test = 원본, 중복·누락 없음 |
| **불변식** | 확률 출력의 합 = 1, 값은 [0, 1] |
| **역함수** | `decode(encode(x)) == x` (토크나이저, 라벨 인코더) |
| **단조성** | 임계값을 낮추면 재현율이 떨어지지 않는다 |

> hypothesis 가 반례를 찾으면 **가장 단순한 형태로 줄여서** 보여 준다(예: `s='\x85'`). 이 한 글자짜리 반례가 "유니코드 줄바꿈 문자를 공백으로 처리하지 않는다"는 버그를 바로 알려 준다.

## 4. 지표 계산 테스트 — 특히 중요하다

**평가 코드의 버그는 성능이 좋아 보이게 만든다.** 며칠 동안 잘못된 방향으로 최적화하게 되므로 손실이 크다.

```python
def test_f1_perfect():
    assert f1([1, 0, 1, 0], [1, 0, 1, 0]) == 1.0

def test_f1_all_wrong():
    assert f1([1, 1, 0], [0, 0, 1]) == 0.0

def test_f1_no_positive_prediction():
    assert f1([1, 0], [0, 0]) == 0.0          # 0으로 나누기 방어

def test_f1_no_positive_label():
    assert f1([0, 0], [0, 0]) == pytest.approx(0.0)

def test_f1_matches_reference():
    from sklearn.metrics import f1_score
    y, p = [1,0,1,1,0,0,1], [1,0,0,1,1,0,1]
    assert f1(y, p) == pytest.approx(f1_score(y, p))    # 레퍼런스 대조
```

**마지막 패턴이 강력하다.** 직접 구현한 지표를 신뢰할 수 있는 구현과 대조한다. 직접 구현하는 이유는 보통 성능이나 커스텀 로직 때문인데, 정확성은 레퍼런스로 검증한다.

## 5. 계약 테스트 — 형태를 고정한다

```python
def test_model_output_contract():
    model = load_model(TEST_MODEL_PATH)
    out = model.predict(sample_input(n=4))
    assert out.shape == (4, NUM_CLASSES)
    assert (out >= 0).all() and (out <= 1).all()
    assert np.allclose(out.sum(axis=1), 1.0, atol=1e-5)   # 확률 합 = 1

def test_preprocessing_output_columns():
    out = build_features(sample_df())
    assert list(out.columns) == EXPECTED_COLUMNS          # 순서까지
```

**컬럼 순서까지 고정하는 이유**: 많은 모델이 컬럼 이름이 아니라 **위치**로 특징을 읽는다. 순서가 바뀌면 에러 없이 완전히 틀린 예측이 나온다. 학습/서빙 왜곡의 대표적 형태다.

### 골든 파일 테스트 — 리팩터링의 안전망

전처리 코드를 리팩터링하거나 판다스 버전을 올릴 때 가장 무서운 것은 "결과가 미묘하게 바뀌었는데 모르는 것"이다. 작은 고정 입력의 **현재 출력을 파일로 저장해 두고**, 이후에는 그 파일과 비교한다.

```python
GOLDEN = Path(__file__).parent / "golden" / "features_v1.parquet"

def test_features_match_golden(sample_df):
    out = build_features(sample_df)
    if not GOLDEN.exists():                       # 최초 1회 생성 후 커밋
        out.to_parquet(GOLDEN)
        pytest.skip("golden 생성")
    pd.testing.assert_frame_equal(out, pd.read_parquet(GOLDEN), check_exact=False, rtol=1e-6)
```

결과가 **의도적으로** 바뀌는 변경이라면 골든 파일을 다시 만들고, 그 diff 를 PR 에서 리뷰받는다. "의도한 변화인가"를 사람이 확인하게 만드는 장치다.

## 6. 학습 루프 테스트 — 과적합 테스트를 자동화한다

```python
def test_model_can_overfit_tiny_batch():
    """8개 샘플에 과적합하지 못하면 모델·손실·연결에 버그가 있다."""
    X, y = make_tiny_batch(n=8)
    model = build_model()
    opt = torch.optim.Adam(model.parameters(), lr=1e-2)
    for _ in range(200):
        opt.zero_grad()
        loss = criterion(model(X), y)
        loss.backward()
        opt.step()
    assert loss.item() < 0.05

def test_loss_decreases_in_first_steps():
    losses = train_n_steps(steps=20)
    assert losses[-1] < losses[0]

def test_all_params_receive_grad():
    loss = criterion(model(X), y)
    loss.backward()
    dead = [n for n, p in model.named_parameters()
            if p.requires_grad and (p.grad is None or p.grad.abs().sum() == 0)]
    assert not dead, f"기울기를 못 받은 파라미터: {dead}"
```

> **마지막 테스트가 특히 유용하다.** 레이어를 만들어 놓고 forward 에서 안 쓰거나, 실수로 `detach()` 를 넣어 그래프가 끊긴 경우를 즉시 잡는다. 이런 버그는 에러 없이 "학습이 좀 덜 되는" 형태로만 나타나서 눈으로는 못 찾는다.

**세 테스트가 각각 무엇을 잡는가**

| 실패한 테스트 | 의심할 곳 |
|---|---|
| 8개 과적합 실패 | 손실 함수와 출력 형태 불일치(로짓 vs 확률), 라벨이 입력과 어긋남, 학습률이 0 에 가깝거나 너무 큼 |
| 처음 20스텝에 손실이 안 줄어듦 | `optimizer.zero_grad()` 누락, 옵티마이저에 파라미터를 안 넘김, 데이터 증강이 너무 셈 |
| 기울기 못 받은 파라미터 존재 | forward 에서 안 쓰는 레이어, `detach()`/`.item()` 으로 그래프 단절, `requires_grad=False` 실수 |

**손실의 첫 값도 확인할 수 있다.** 학습 전 모델은 거의 균등한 확률을 내므로, 클래스가 $C$ 개인 교차 엔트로피의 첫 손실은 약 $\ln C$ 여야 한다(10클래스면 약 2.30). 첫 손실이 23 이 나오면 초기화나 출력 스케일이 잘못된 것이다.

```python
def test_initial_loss_is_near_log_c():
    loss = criterion(build_model()(X), y).item()
    assert abs(loss - math.log(NUM_CLASSES)) < 0.5
```

## 7. 픽스처와 테스트 데이터

```python
# tests/conftest.py
import pytest

@pytest.fixture
def sample_df():
    return pd.DataFrame({
        "id": [1, 2, 3, 4],
        "age": [25, 40, None, 67],       # 결측 포함
        "text": ["hello", "", "안녕", "x" * 500],   # 경계 포함
        "label": [0, 1, 0, 1],
    })

@pytest.fixture(scope="session")
def tiny_model(tmp_path_factory):
    """세션당 한 번만 학습해 재사용 — 느린 픽스처는 scope 를 넓힌다."""
    path = tmp_path_factory.mktemp("m") / "model.pkl"
    train_and_save(tiny_config(), path)
    return path
```

**테스트 데이터는 작고 결함을 포함해야 한다.** 깨끗한 데이터 4줄로는 아무것도 못 잡는다. 결측·빈 문자열·극단값·유니코드를 일부러 넣는다.

> **실제 데이터를 테스트에 쓰지 마라.** 개인정보가 저장소에 들어가고, 데이터가 바뀌면 테스트가 깨진다. 합성 데이터를 코드로 만들거나, 익명화한 소량 샘플을 고정해 둔다.

## 8. 무엇을 테스트하지 않을 것인가

| 대상 | 테스트하나 | 이유 |
|---|---|---|
| 전처리 로직 | ✅ | 결정적이고 버그가 잦다 |
| 지표 계산 | ✅ | 틀리면 방향을 잃는다 |
| 분할 로직 | ✅ | 누수의 원천 |
| 설정 병합·검증 | ✅ | 조용히 틀린다 |
| **모델 정확도 == 0.87** | ❌ | 불안정. **하한선**으로 |
| 라이브러리 내부 동작 | ❌ | 남의 코드 |
| 학습 전체 파이프라인 | 야간에만 | 느리다 |

```python
# ✗ 조금만 달라도 깨진다
def test_accuracy():
    assert accuracy == 0.87

# ○ 하한선 + 여유
@pytest.mark.slow
def test_accuracy_above_baseline():
    assert accuracy > 0.80, f"기준선 0.80 미달: {accuracy}"
```

```bash
pytest -m "not slow"        # 평소
pytest                      # 야간 CI
```

## 9. 타입 힌트는 문서이자 테스트다

```python
from typing import Sequence, TypedDict

class EvalResult(TypedDict):
    macro_f1: float
    per_class: dict[str, float]
    n: int

def evaluate(y_true: Sequence[int], y_pred: Sequence[int],
             labels: Sequence[str]) -> EvalResult:
    ...
```

`mypy` 나 `pyright` 를 CI 에 넣으면 **`None` 이 흘러다니는 경로**를 실행 전에 잡는다. ML 코드에서 특히 유용한 것은 반환 타입이다 — 딕셔너리를 반환하는 함수가 많은데, 키 이름 오타는 런타임에야 터진다.

> 전면 도입이 부담되면 **새 코드에만** 적용한다. `mypy --strict` 를 신규 모듈에만 켜고 점진적으로 넓히는 것이 현실적이다.

## 10. 최소 CI

```yaml
# .github/workflows/ci.yml
- run: ruff check .            # 린트 (빠르다)
- run: ruff format --check .   # 포맷
- run: mypy src/               # 타입
- run: pytest -m "not slow" -q --cov=src
```

**전부 합쳐 2분 안에 끝나야 한다.** 느리면 사람들이 우회하기 시작하고, 우회하는 순간 CI 는 없는 것과 같다.

**포맷은 논쟁하지 않는다.** `ruff format` 이나 `black` 을 넣고 끝낸다. 코드 리뷰에서 공백을 지적하는 시간이 0이 되는 것만으로 도입 가치가 있다.

## 11. 실무 적용 순서

기존 코드에 테스트가 하나도 없다면 이 순서로 넣는다.

```
1. 포맷터 + 린터        (하루, 논쟁 없음)
2. 지표 계산 테스트      (반나절, 가장 위험한 곳)
3. 전처리 함수 테스트    (며칠, 리팩터링과 함께)
4. 회귀 테스트          (장애가 날 때마다 한 개씩)
5. 계약 테스트          (배포 파이프라인 만들면서)
6. 타입 힌트            (새 코드부터)
```

> **한 번에 전부 하려 하면 실패한다.** 특히 4번 — **장애가 날 때마다 재현 테스트를 하나씩 추가**하는 습관만 들여도 1년이면 의미 있는 회귀 테스트 묶음이 생긴다. 그리고 그 테스트들은 전부 "실제로 일어난 사고"라서 가치가 높다.

## 정리

- **I/O 를 가장자리로 밀어내면** 가운데는 전부 테스트 가능해진다
- ML 코드의 90%는 평범한 소프트웨어다
- **지표 계산 테스트가 최우선** — 틀리면 며칠을 잘못된 방향으로 간다
- 계약 테스트로 **컬럼 순서까지** 고정한다 (위치로 읽는 모델이 많다)
- **8개 과적합 테스트와 기울기 수신 테스트**를 자동화한다. 첫 손실은 **ln C** 근처여야 한다
- 예시 대신 **성질**(멱등·보존·불변식)을 테스트하면 생각 못 한 입력까지 잡힌다
- 리팩터링 전에는 **골든 파일**로 현재 출력을 고정한다
- 정확도는 고정값이 아니라 **하한선**으로
- 느린 테스트는 마킹해서 분리 — **CI 는 2분 안에**
- 장애마다 **재현 테스트 하나씩** 쌓는 것이 가장 현실적인 시작
