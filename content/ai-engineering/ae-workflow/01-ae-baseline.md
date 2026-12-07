---
id: ae-baseline
title: "베이스라인 먼저 — 첫 주에 무엇을 할 것인가"
level: basic
minutes: 36
tags: ["베이스라인", "작업순서", "프로젝트구조"]
prereq: []
summary: "가장 멍청한 방법으로 끝까지 한 바퀴 돌린다"
---

> 새 문제를 받은 주니어와 시니어의 차이는 **첫 주에 무엇을 하느냐**에서 가장 크게 드러난다. 주니어는 좋은 모델을 고르고, 시니어는 **가장 멍청한 방법으로 끝까지 한 바퀴를 돌린다.**

## 1. 왜 베이스라인부터인가

"이미지 분류 정확도 95%를 만들어 달라"는 요청을 받았다고 하자.

| | 첫 주 | 2주차에 알게 되는 것 |
|---|---|---|
| **모델부터** | 논문 읽고 ResNet vs ViT 비교, 하이퍼파라미터 탐색 | 라벨의 15%가 틀렸다. 그동안의 실험이 전부 무의미 |
| **베이스라인부터** | 로지스틱 회귀로 파이프라인 끝까지 연결, 정확도 71% | 71%가 이미 요구사항의 대부분. 남은 문제는 특정 클래스 3개 |

베이스라인이 하는 일은 **성능을 내는 것이 아니라 정보를 주는 것**이다.

1. **파이프라인이 실제로 도는지** 검증한다 (데이터 로드 → 학습 → 평가 → 저장)
2. **문제의 난이도**를 알려준다 — 71%면 쉬운 문제, 34%면 어려운 문제
3. **개선의 기준선**을 만든다 — "정확도 89%"는 무의미하고, "베이스라인 71% → 89%"가 정보다
4. 남은 시간 동안 **어디를 파야 하는지** 알려준다

<figure>
<svg width="680" viewBox="0 0 680 172" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="bl1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="340" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#22303C">베이스라인 = 성능 측정이 아니라 "배관 검사"</text>
<g font-size="12.5" text-anchor="middle" fill="#166B3A">
<rect x="12" y="40" width="96" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="60" y="67">로드</text>
<rect x="124" y="40" width="96" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="172" y="67">분할</text>
<rect x="236" y="40" width="96" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="284" y="67">학습</text>
<rect x="348" y="40" width="96" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="396" y="67">평가</text>
<rect x="460" y="40" width="96" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="508" y="67">저장</text>
<rect x="572" y="40" width="96" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="620" y="67">재로드·추론</text>
</g>
<g stroke="#5E6B78" stroke-width="1.5" marker-end="url(#bl1)">
<line x1="108" y1="62" x2="122" y2="62"/><line x1="220" y1="62" x2="234" y2="62"/><line x1="332" y1="62" x2="346" y2="62"/><line x1="444" y1="62" x2="458" y2="62"/><line x1="556" y1="62" x2="570" y2="62"/>
</g>
<g font-size="11" text-anchor="middle" fill="#D6455D">
<text x="60" y="106">경로·인코딩</text><text x="60" y="121">깨진 파일</text>
<text x="172" y="106">그룹 누수</text><text x="172" y="121">클래스 비율</text>
<text x="284" y="106">손실 NaN</text><text x="284" y="121">라벨 어긋남</text>
<text x="396" y="106">지표 계산</text><text x="396" y="121">버그</text>
<text x="508" y="106">전처리 누락</text><text x="508" y="121">임계값 누락</text>
<text x="620" y="106">학습/서빙</text><text x="620" y="121">불일치</text>
</g>
<line x1="12" y1="136" x2="668" y2="136" stroke="#E1E7EC"/>
<text x="340" y="158" text-anchor="middle" font-size="11.5" fill="#B7791F">모델이 단순할수록, 점수가 이상할 때 범인이 모델이 아니라 배관이라는 것을 바로 알 수 있다</text>
</svg>
<figcaption>빨간 글씨는 각 단계를 실제로 한 번 통과시켜야만 드러나는 결함이다. 모델이 복잡하면 이 결함들이 "모델이 아직 덜 학습됐다"로 오인된다.</figcaption>
</figure>

**왜 "끝까지"가 중요한가.** 학습 코드만 먼저 완성하고 저장·재로드·추론을 "나중에" 붙이면, 그 나중에 전처리 파라미터가 저장되지 않았다거나 임계값이 코드에 하드코딩돼 있었다는 사실을 발견한다. 그 시점엔 이미 수십 개의 실험 결과가 그 잘못된 배관 위에서 나온 숫자다. 마지막 칸(재로드해서 추론했을 때 같은 예측이 나오는가)까지 한 번 통과시켜야 그 위에 쌓는 모든 숫자를 믿을 수 있다.

> 가장 흔한 실패: 3주 동안 모델을 튜닝했는데 **다수 클래스만 찍는 모델(majority baseline)보다 나쁜** 경우. 이런 일이 실제로 자주 일어난다. 베이스라인이 없으면 알아차릴 방법조차 없다.

## 2. 베이스라인의 계층

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="190" x2="640" y2="190" stroke="#B9C6D2"/>
<text x="70" y="16" font-size="11" fill="#5E6B78">검증 점수 (세로축은 0.4부터)</text>
<rect x="90" y="152" width="90" height="38" rx="4" fill="#DCE5DE"/>
<rect x="230" y="104" width="90" height="86" rx="4" fill="#C9D3F0"/>
<rect x="370" y="74" width="90" height="116" rx="4" fill="#1F8A4C"/>
<rect x="510" y="62" width="90" height="128" rx="4" fill="#8B3DBE" opacity=".55"/>
<line x1="70" y1="78" x2="620" y2="78" stroke="#D6455D" stroke-width="1.5" stroke-dasharray="6 4"/>
<text x="624" y="82" font-size="11" fill="#D6455D">목표 0.70</text>
<g font-size="12.5" font-weight="700" text-anchor="middle" fill="#22303C">
<text x="135" y="146">0.50</text><text x="275" y="98">0.63</text><text x="415" y="68">0.71</text><text x="555" y="56">0.74</text>
</g>
<text x="415" y="40" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">목표 달성 → 멈춤 후보</text>
<text x="555" y="32" text-anchor="middle" font-size="11.5" fill="#8B3DBE">+0.03 에 비용 10배</text>
<g font-size="12.5" text-anchor="middle" fill="#22303C">
<text x="135" y="208">① 상수</text><text x="275" y="208">② 규칙</text><text x="415" y="208">③ GBDT</text><text x="555" y="208">④ 딥러닝</text>
</g>
<g font-size="11" text-anchor="middle" fill="#5E6B78">
<text x="135" y="226">5분 · 하한선</text><text x="275" y="226">반나절 · 도메인 지식</text><text x="415" y="226">하루 · CPU</text><text x="555" y="226">2~3주 · GPU · 운영 부담</text>
</g>
</svg>
<figcaption>사다리는 아래에서부터 오른다. 각 칸이 바로 아래 칸을 이기지 못하면, 위 칸으로 갈 이유가 없거나 위 칸에 버그가 있다.</figcaption>
</figure>

| 단계 | 예 | 얻는 것 |
|---|---|---|
| ① 상수 | 항상 다수 클래스 / 평균값 | **성능의 하한** — 이것보다 못하면 버그 |
| ② 규칙 | 키워드 매칭, 임계값 | 도메인 지식만으로 어디까지 되는가 |
| ③ 고전 ML | 로지스틱 회귀, GBDT | **비용 대비 효율의 기준선** |
| ④ 딥러닝 | 사전학습 모델 미세조정 | 최종 목표 |

**③에서 멈춰도 되는 경우가 생각보다 많다.** 정형 데이터(테이블)에서는 GBDT가 딥러닝보다 나은 경우가 흔하고, 학습·배포·유지보수 비용이 훨씬 싸다.

> **"딥러닝을 안 써서 아쉽다"는 감정을 의사결정에 섞지 마라.** 요구사항이 92%인데 GBDT가 93%를 낸다면 그것으로 끝이다. 시니어는 여기서 멈출 줄 안다.

### 각 칸이 알려주는 것 — 차이를 읽는 법

사다리의 진짜 가치는 **칸과 칸 사이의 간격**에 있다.

| 관찰 | 해석 | 다음 행동 |
|---|---|---|
| ①과 ③의 차이가 거의 없다 | 특징에 신호가 거의 없거나, 라벨이 노이즈다 | 모델 말고 **데이터·라벨**을 본다 |
| ②가 ③과 비슷하다 | 문제의 대부분이 단순 규칙으로 설명된다 | 규칙 + 예외 처리 모델로 충분할 수 있다 |
| ③ → ④ 개선이 크다 | 비정형(이미지·텍스트) 신호가 핵심이다 | 딥러닝 투자가 정당화된다 |
| ④가 ③보다 **낮다** | 거의 항상 버그 (전처리 누락, 학습 부족, 평가 불일치) | 작은 배치 과적합 테스트부터 |

**④가 ③보다 낮게 나오는 경우는 생각보다 흔하고, 대부분 버그다.** 이미지 정규화를 빼먹었거나, 토크나이저 최대 길이에서 텍스트가 잘렸거나, 검증 루프에 `model.eval()` 이 없어서 드롭아웃이 켜진 채 평가된 경우다. 고전 ML 칸이 없었다면 "딥러닝이 이 문제엔 잘 안 맞나 보다"로 결론 내리고 끝났을 것이다.

### 베이스라인 코드 — 한 파일로 한 바퀴

아래는 테이블 데이터 이진 분류에서 첫날 쓰는 형태다. 핵심은 모델이 아니라 **분할 → 전처리를 파이프라인에 묶기 → 저장 → 재로드 검증**까지 전부 들어 있다는 점이다.

```python
# baseline.py — 데이터 로드부터 재로드 추론까지 한 바퀴
import json, joblib
from pathlib import Path
import pandas as pd
from sklearn.base import clone
from sklearn.compose import make_column_transformer
from sklearn.dummy import DummyClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import GroupShuffleSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

OUT = Path("outputs/baseline"); OUT.mkdir(parents=True, exist_ok=True)
df = pd.read_parquet("data/2026-01-10/train.parquet")      # 날짜가 박힌 스냅샷
NUM, CAT = ["amount", "age"], ["platform"]

# ① 분할 — 같은 사용자가 양쪽에 들어가지 않게 그룹 기준
gss = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
tr_idx, va_idx = next(gss.split(df, groups=df.user_id))
tr, va = df.iloc[tr_idx], df.iloc[va_idx]
assert not set(tr.user_id) & set(va.user_id), "그룹 누수"

# ② 전처리를 모델과 한 파이프라인에 — fit 은 train 에서만 일어난다
prep = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), NUM),
    (OneHotEncoder(handle_unknown="ignore"), CAT),
)
candidates = {
    "majority": DummyClassifier(strategy="most_frequent"),
    "logreg": LogisticRegression(max_iter=1000, class_weight="balanced"),
}
results = {}
for name, clf in candidates.items():
    pipe = make_pipeline(clone(prep), clf).fit(tr[NUM + CAT], tr.label)
    results[name] = round(f1_score(va.label, pipe.predict(va[NUM + CAT]), average="macro"), 4)

# ③ 저장 → 재로드 → 같은 예측이 나오는지 확인 (마지막 배관)
joblib.dump(pipe, OUT / "model.joblib")
reloaded = joblib.load(OUT / "model.joblib")
assert (reloaded.predict(va[NUM + CAT]) == pipe.predict(va[NUM + CAT])).all()

(OUT / "metrics.json").write_text(json.dumps(results, indent=2))
print(results)        # 예: {'majority': 0.4737, 'logreg': 0.6912}
```

**`majority` 의 macro-F1 이 0.47 근처인 이유.** 양성 10%짜리 데이터에서 전부 음성으로 찍으면 음성 클래스 F1 은 약 0.95, 양성 클래스 F1 은 0 이다. 평균이 0.47 이다. 그래서 "macro-F1 0.5"는 좋은 숫자가 아니라 **아무것도 안 한 수준**이다. 이 감각이 있어야 나중에 0.55 짜리 모델을 보고 기뻐하지 않는다.

> `clone(prep)` 을 쓰는 이유: 같은 전처리 객체를 두 파이프라인이 공유하면, 두 번째 `fit` 이 첫 번째 파이프라인 안의 전처리까지 덮어쓴다. 이 예제에서는 결과가 같지만, 전처리가 데이터 의존적으로 바뀌는 순간 조용한 버그가 된다.

## 3. 첫 주 체크리스트

```
[ ] 요구사항을 숫자로 적었다 (지표, 목표치, 마감, 제약)
[ ] 데이터를 100개 직접 눈으로 봤다
[ ] 데이터 분할 전략을 정했다 (시간? 그룹? 무작위?)
[ ] 상수 베이스라인 점수를 안다
[ ] 파이프라인이 끝까지 돈다 (로드 → 학습 → 평가 → 저장 → 로드해서 추론)
[ ] 실험 하나를 재현할 수 있다 (같은 명령으로 같은 숫자)
[ ] 평가 결과가 파일로 남는다
```

**"데이터 100개 직접 보기"** 를 빼먹지 마라. 자동화된 통계는 라벨이 뒤바뀐 것, 이미지가 깨진 것, 텍스트가 잘린 것을 알려주지 않는다. 30분이면 되고, 여기서 나오는 발견이 이후 몇 주를 절약한다.

### 100개를 볼 때 무엇을 보는가

막연히 "훑어보면" 아무것도 안 보인다. 아래 여섯 가지를 **질문으로 들고** 본다.

| 질문 | 발견 예 | 의미하는 것 |
|---|---|---|
| 라벨이 맞는가? | 고양이 사진에 "개" 라벨 | 라벨 노이즈 비율 추정 → 성능 상한 |
| 입력이 온전한가? | 잘린 텍스트, 새까만 이미지, 깨진 인코딩 | 수집·전처리 버그 |
| 같은 게 반복되는가? | 같은 문장이 수십 번 | 중복 → 누수 위험 |
| **정답과 상관없는 단서가 있는가?** | 양성 이미지에만 병원 워터마크 | 모델이 지름길을 배운다 |
| 사람도 헷갈리는가? | 두 클래스 경계에 있는 사례 | 라벨 가이드라인이 필요하다 |
| 어디서 온 데이터인가? | 90% 가 특정 기기·지역 | 다른 슬라이스에서 무너질 위험 |

**뽑는 방법도 정한다.** 완전 무작위 50개 + 클래스별 10개씩 + 극단값(가장 긴/짧은 입력, 가장 큰/작은 값) 몇 개. 무작위만 보면 소수 클래스를 한 번도 못 보고 끝날 수 있고, 극단값에는 파서 버그가 몰려 있다. 본 내용은 `notes/data_review.md` 에 한 줄씩 남긴다 — 나중에 오류 분석의 태그 목록이 여기서 시작된다.

## 4. 요구사항을 숫자로 바꾸기

"정확도를 높여 달라"는 요구사항이 아니다. 아래 다섯 개를 채워야 시작할 수 있다.

| 항목 | 나쁜 예 | 좋은 예 |
|---|---|---|
| 지표 | 정확도 | **재현율** (놓치면 안 되는 문제라서) |
| 목표 | 높게 | 재현율 0.9 이상, 정밀도 0.6 이상 |
| 기준 | — | 현재 규칙 기반 시스템: 재현율 0.72 |
| 제약 | 빠르게 | 추론 200ms 이내, GPU 없이 |
| 마감 | 곧 | 4주 |

> **"정밀도와 재현율 중 무엇이 중요한가"는 기술이 아니라 비즈니스 질문이다.** 스팸 필터는 정밀도(정상 메일을 스팸으로 보내면 안 됨), 암 검진은 재현율(놓치면 안 됨)이 중요하다. 이 질문을 요청자에게 하지 않고 넘어가면 4주 뒤에 다시 만든다.

### 요청자에게 던질 다섯 질문

요청자는 대개 "지표"라는 단어로 생각하지 않는다. 그래서 **업무 언어로 묻고, 답을 지표로 번역**하는 것이 개발자의 일이다.

| 이렇게 묻는다 | 답에서 얻는 것 |
|---|---|
| "모델이 틀리면 누가 어떤 피해를 보나요? 놓치는 것과 잘못 잡는 것 중 뭐가 더 아픈가요?" | **지표**와 오탐/미탐 비용비 |
| "지금은 이 일을 어떻게 하고 있나요? 그 방식은 얼마나 맞나요?" | **기준** (이걸 못 이기면 만들 이유가 없다) |
| "완벽하지 않아도 쓸 수 있는 최소 수준은 어디인가요?" | **목표치** |
| "결과는 어디서, 몇 초 안에, 몇 건이나 쓰이나요?" | **제약** (지연·처리량·배포 환경) |
| "언제까지 무엇이 있어야 하나요? 중간 데모가 필요한가요?" | **마감**과 중간 산출물 |

> 마지막에 **"그러니까 이렇게 이해했습니다"** 로 다섯 칸을 채운 표를 보내 확인받는다. 요청자가 표를 보고 "아, 사실 정밀도가 더 중요해요"라고 말을 바꾸는 일이 놀랄 만큼 자주 일어나고, 그건 코드를 쓰기 전에 일어나야 싸다.

## 5. 프로젝트 구조

```
project/
├── configs/            # 실험 설정 (YAML/JSON) — 코드가 아닌 데이터
│   ├── base.yaml
│   └── exp_017.yaml
├── src/
│   ├── data.py         # 로드·전처리 — 순수 함수 위주
│   ├── model.py        # 모델 정의
│   ├── train.py        # 학습 루프
│   ├── evaluate.py     # 평가 — 학습과 분리 (중요)
│   └── cli.py          # 진입점
├── tests/
│   └── test_data.py
├── notebooks/          # 탐색용. 여기 있는 코드는 프로덕션이 아니다
├── outputs/            # 실험 결과 (git 에 넣지 않는다)
│   └── exp_017/
│       ├── config.yaml     # 그때 쓴 설정 복사본
│       ├── metrics.json
│       └── model.pt
└── README.md           # 재현 명령 한 줄
```

**두 가지 원칙**

1. **평가를 학습에서 분리한다.** `evaluate.py` 가 체크포인트만 받아 독립 실행되어야, 나중에 모델을 비교하거나 새 지표를 추가할 때 재학습이 필요 없다.
2. **실행할 때 쓴 설정을 결과 폴더에 복사해 둔다.** "이 모델 어떤 설정으로 만들었지?"는 반드시 나중에 묻게 된다.

> **노트북은 탐색 도구다.** 노트북에서 실험하고, 되는 것만 `src/` 로 옮긴다. 노트북을 그대로 프로덕션에 올리면 셀 실행 순서에 따라 결과가 달라지는 지옥이 열린다. 반대로 처음부터 `.py` 만 고집하는 것도 비효율이다 — **탐색은 노트북, 확정된 것은 모듈**로 나눈다.

## 6. 반복 루프 — 한 번에 하나만 바꾼다

<figure>
<svg width="680" viewBox="0 0 680 236" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="bl3" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#1F8A4C"/></marker><marker id="bl3g" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#9AAAB8"/></marker></defs>
<text x="150" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">반복 루프</text>
<g stroke="#1F8A4C" stroke-width="1.5" marker-end="url(#bl3)">
<line x1="174" y1="58" x2="200" y2="76"/><line x1="215" y1="123" x2="205" y2="152"/><line x1="164" y1="181" x2="136" y2="181"/><line x1="95" y1="152" x2="85" y2="123"/><line x1="100" y1="76" x2="126" y2="58"/>
</g>
<g font-size="12.5" text-anchor="middle" fill="#166B3A">
<rect x="122" y="28" width="56" height="24" rx="12" fill="#E7F5EC" stroke="#1F8A4C"/><text x="150" y="45">가설</text>
<rect x="196" y="82" width="56" height="24" rx="12" fill="#E7F5EC" stroke="#1F8A4C"/><text x="224" y="99">변경</text>
<rect x="168" y="169" width="56" height="24" rx="12" fill="#E7F5EC" stroke="#1F8A4C"/><text x="196" y="186">측정</text>
<rect x="76" y="169" width="56" height="24" rx="12" fill="#E7F5EC" stroke="#1F8A4C"/><text x="104" y="186">기록</text>
<rect x="48" y="82" width="56" height="24" rx="12" fill="#E7F5EC" stroke="#1F8A4C"/><text x="76" y="99">판단</text>
</g>
<text x="150" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">한 번에</text>
<text x="150" y="130" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">하나만</text>
<line x1="296" y1="10" x2="296" y2="226" stroke="#E1E7EC"/>
<text x="480" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">parent 로 복원되는 실험 계보</text>
<g stroke="#9AAAB8" stroke-width="1.3" marker-end="url(#bl3g)">
<line x1="480" y1="60" x2="480" y2="74"/><line x1="480" y1="110" x2="480" y2="124"/><line x1="460" y1="160" x2="405" y2="174"/><line x1="500" y1="160" x2="565" y2="174"/>
</g>
<g font-size="11.5" text-anchor="middle">
<rect x="405" y="26" width="150" height="34" rx="6" fill="#F4F7F9" stroke="#B9C6D2"/><text x="480" y="41" font-weight="700" fill="#22303C">exp_001</text><text x="480" y="55" fill="#5E6B78">상수 베이스라인 0.474</text>
<rect x="405" y="76" width="150" height="34" rx="6" fill="#F4F7F9" stroke="#B9C6D2"/><text x="480" y="91" font-weight="700" fill="#22303C">exp_005</text><text x="480" y="105" fill="#5E6B78">GBDT 0.712</text>
<rect x="405" y="126" width="150" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="480" y="141" font-weight="700" fill="#166B3A">exp_014 ✓</text><text x="480" y="155" fill="#166B3A">특징 3개 추가 0.744</text>
<rect x="320" y="176" width="150" height="34" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="395" y="191" font-weight="700" fill="#D6455D">exp_016 ✗</text><text x="395" y="205" fill="#D6455D">lr 1/3 → 0.741 (노이즈)</text>
<rect x="500" y="176" width="150" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="575" y="191" font-weight="700" fill="#166B3A">exp_017 ✓</text><text x="575" y="205" fill="#166B3A">클래스 가중치 0.781</text>
</g>
<text x="480" y="228" text-anchor="middle" font-size="10.5" fill="#5E6B78">기각된 실험도 지우지 않는다 — "이미 해 봤다"는 정보다</text>
</svg>
<figcaption>왼쪽은 실험 한 번의 순환, 오른쪽은 그 순환이 쌓인 결과. parent 필드 하나가 실험 30개를 트리로 만든다.</figcaption>
</figure>

```python
# outputs/exp_017/metrics.json
{
  "exp_id": "exp_017",
  "hypothesis": "클래스 가중치를 주면 소수 클래스 재현율이 오를 것",
  "changed": "CrossEntropyLoss(weight=[1, 5, 3])",
  "parent": "exp_014",
  "metrics": {"macro_f1": 0.781, "recall_class2": 0.62},
  "verdict": "채택 — class2 재현율 0.41 → 0.62, macro_f1 유지"
}
```

**`parent` 를 기록하는 것이 핵심이다.** 실험 30개가 쌓였을 때 무엇이 무엇에서 파생됐는지 없으면 결과를 해석할 수 없다.

> **한 번에 두 개를 바꾸면 어느 쪽이 효과를 냈는지 영원히 모른다.** 급할수록 하나씩 바꾼다. 두 개를 동시에 바꿔 좋아졌다면, 하나는 도움이 되고 하나는 해로운데 합쳐서 조금 나아진 것일 수도 있다.

실제로 이런 숫자가 나온다. 학습률을 낮추는 것과 데이터 증강을 추가하는 것을 함께 시도한 경우다.

| | 증강 없음 | 증강 추가 |
|---|---|---|
| **학습률 기본** | 0.744 (출발점) | 0.731 |
| **학습률 1/3** | **0.762** | 0.752 |

두 개를 동시에 바꾼 결과(0.752)만 봤다면 "+0.008 개선, 채택"이라고 판단한다. 그런데 표를 채우고 보면 **증강은 오히려 해로웠고**, 학습률만 바꿨으면 0.762 였다. 동시에 바꾼 실험은 0.010 을 손해 본 채로 다음 실험의 parent 가 되고, 그 손해는 이후 모든 실험에 상속된다.

> 두 변경을 꼭 같이 봐야 한다면 위처럼 **2×2 를 전부 돌린다.** 네 번이 아까우면 하나씩 바꾸는 두 번이 가장 싸다.

## 7. 시간을 어디에 쓸 것인가

실무 프로젝트에서 시간 배분은 대략 이렇게 된다.

| 작업 | 비중 | 주니어의 착각 |
|---|---|---|
| 데이터 이해·정리·검증 | **50~70%** | 10% 예상 |
| 평가 설계 | 10% | 0% 예상 |
| 모델링·튜닝 | **10~20%** | 70% 예상 |
| 배포·운영 | 10~20% | 5% 예상 |

> 이 비율에 놀랐다면 정상이다. **AI 개발자의 일은 모델을 만드는 것이 아니라 모델이 잘 동작할 조건을 만드는 것**에 가깝다. 그리고 그 조건의 대부분은 데이터와 평가에 있다.

## 8. 언제 멈출 것인가

개선을 멈추는 기준을 미리 정해 두지 않으면 무한히 튜닝하게 된다.

<figure>
<svg width="680" viewBox="0 0 680 264" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="bl4" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#bl4)">
<line x1="200" y1="34" x2="200" y2="50"/><line x1="310" y1="68" x2="398" y2="68"/><line x1="200" y1="84" x2="200" y2="110"/><line x1="310" y1="128" x2="398" y2="128"/><line x1="200" y1="144" x2="200" y2="170"/><line x1="310" y1="188" x2="398" y2="188"/><line x1="200" y1="204" x2="200" y2="224"/>
<path d="M90,240 H56 V21 H108"/>
</g>
<rect x="110" y="8" width="180" height="26" rx="13" fill="#F4F7F9" stroke="#9AAAB8"/><text x="200" y="26" text-anchor="middle" font-size="12.5" fill="#22303C">실험 결과가 나왔다</text>
<g font-size="12.5" text-anchor="middle" fill="#22303C">
<rect x="90" y="52" width="220" height="32" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="200" y="73">① 목표치를 달성했는가?</text>
<rect x="90" y="112" width="220" height="32" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="200" y="133">② 개선폭 &gt; 시드 표준편차?</text>
<rect x="90" y="172" width="220" height="32" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="200" y="193">③ 오류 분석에서도 개선이 보이나?</text>
</g>
<g font-size="11.5" fill="#5E6B78">
<text x="354" y="62" text-anchor="middle">예</text><text x="354" y="122" text-anchor="middle">아니오</text><text x="354" y="182" text-anchor="middle">아니오</text>
<text x="208" y="102">아니오</text><text x="208" y="162">예</text><text x="208" y="218">예</text>
</g>
<g font-size="12" text-anchor="middle">
<rect x="400" y="52" width="268" height="32" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="534" y="73" fill="#166B3A">멈춘다 → 테스트셋으로 딱 한 번 확인</text>
<rect x="400" y="112" width="268" height="32" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="534" y="133" fill="#8A4B12">노이즈 — 채택하지 않고 시드 늘려 재측정</text>
<rect x="400" y="172" width="268" height="32" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="534" y="193" fill="#D6455D">검증셋 과적합 의심 — 분할·가설 재검토</text>
<rect x="90" y="226" width="220" height="30" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="200" y="246" fill="#166B3A">채택 → parent 기록, 다음 가설</text>
</g>
<text x="44" y="130" font-size="11" fill="#5E6B78" transform="rotate(-90 44 130)" text-anchor="middle">반복</text>
</svg>
<figcaption>실험이 끝날 때마다 위에서부터 세 질문을 순서대로 던진다. ①을 맨 위에 두는 것이 핵심이다 — 목표를 넘었으면 나머지는 묻지 않는다.</figcaption>
</figure>

| 신호 | 판단 |
|---|---|
| 목표치 달성 | **멈춘다.** 더 하는 것은 다른 일을 안 하는 것이다 |
| 최근 5개 실험이 노이즈 수준 개선 | 접근을 바꾸거나 멈춘다 |
| 검증 성능은 오르는데 오류 분석에서 개선이 안 보임 | **검증셋에 과적합 중** — 위험 신호 |
| 개선폭 < 측정 노이즈 | 무의미. 시드 3개로 재확인 |

**"검증셋 과적합"** 은 하이퍼파라미터를 검증셋 점수로 수백 번 고르는 과정에서 생긴다. 모델이 학습 데이터에 과적합하듯, **개발자가 검증셋에 과적합한다.** 최종 판단은 한 번도 보지 않은 테스트셋으로 해야 하고, 테스트셋은 마지막에 딱 한 번 쓴다.

## 정리

- **가장 멍청한 방법으로 끝까지 한 바퀴** 돌린 뒤에 개선한다
- 상수 베이스라인보다 못한 모델이 실제로 나온다 — 기준선을 반드시 만든다
- 요구사항은 **지표·목표·기준·제약·마감** 다섯 개를 숫자로
- 평가는 학습에서 **분리**, 설정은 결과 폴더에 **복사**
- 한 번에 **하나만** 바꾸고 `parent` 를 기록한다
- 시간의 절반 이상은 데이터에 쓰게 된다. 그게 정상이다
- 개발자도 **검증셋에 과적합한다** — 테스트셋은 마지막 한 번
