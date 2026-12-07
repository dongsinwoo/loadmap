---
id: ae-data-defects
title: "데이터 결함 카탈로그 — 성능을 조용히 갉아먹는 것들"
level: core
minutes: 42
tags: ["데이터누수", "라벨노이즈", "불균형", "분포이동"]
prereq: [ae-baseline]
summary: "찾는 방법을 아는 만큼만 찾을 수 있다"
---

> 모델 성능이 이상할 때 원인의 대부분은 데이터에 있다. 문제는 **데이터 결함이 에러를 내지 않는다**는 것이다. 코드는 잘 돌고 손실도 줄어드는데 결과만 틀리거나, 검증 점수는 훌륭한데 실서비스에서 무너진다. 이 장은 그 결함들의 목록과 **찾는 코드**다.

## 1. 데이터 누수 — 검증 점수가 거짓말을 하는 이유

**누수(leakage)** 란 학습 시점에 알 수 없어야 할 정보가 특징이나 학습 데이터에 섞여 들어간 것이다. 검증 점수는 비정상적으로 높고, 실서비스에서는 무너진다.

### ① 그룹 누수 — 가장 흔하다

같은 개체에서 나온 여러 샘플이 train 과 test 로 갈라진 경우다.

| 도메인 | 그룹 단위 |
|---|---|
| 의료 영상 | **환자** (한 환자의 여러 장) |
| 음성 | **화자** |
| 문서 QA | **문서** (한 문서에서 만든 여러 질문) |
| 이커머스 | **사용자**, **상품** |
| 시계열 센서 | **장비** |

<figure>
<svg width="680" viewBox="0 0 680 196" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#D6455D">무작위 분할 ✗</text>
<text x="510" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#166B3A">그룹(환자) 분할 ✓</text>
<line x1="340" y1="8" x2="340" y2="186" stroke="#E1E7EC"/>
<g font-size="11" fill="#5E6B78"><text x="22" y="52">train</text><text x="228" y="52">test</text><text x="362" y="52">train</text><text x="568" y="52">test</text></g>
<rect x="18" y="58" width="190" height="78" rx="8" fill="#FFF" stroke="#E1E7EC"/><rect x="224" y="58" width="100" height="78" rx="8" fill="#FFF" stroke="#E1E7EC"/>
<rect x="358" y="58" width="190" height="78" rx="8" fill="#FFF" stroke="#E1E7EC"/><rect x="564" y="58" width="100" height="78" rx="8" fill="#FFF" stroke="#E1E7EC"/>
<g font-size="9.5" font-weight="700" fill="#FFF" text-anchor="middle">
<rect x="30" y="70" width="22" height="22" rx="3" fill="#2F80ED"/><text x="41" y="85">P1</text>
<rect x="58" y="70" width="22" height="22" rx="3" fill="#1F8A4C"/><text x="69" y="85">P2</text>
<rect x="86" y="70" width="22" height="22" rx="3" fill="#B7791F"/><text x="97" y="85">P3</text>
<rect x="114" y="70" width="22" height="22" rx="3" fill="#8B3DBE"/><text x="125" y="85">P4</text>
<rect x="142" y="70" width="22" height="22" rx="3" fill="#D6455D"/><text x="153" y="85">P5</text>
<rect x="170" y="70" width="22" height="22" rx="3" fill="#2F80ED"/><text x="181" y="85">P1</text>
<rect x="30" y="100" width="22" height="22" rx="3" fill="#1F8A4C"/><text x="41" y="115">P2</text>
<rect x="58" y="100" width="22" height="22" rx="3" fill="#B7791F"/><text x="69" y="115">P3</text>
<rect x="86" y="100" width="22" height="22" rx="3" fill="#8B3DBE"/><text x="97" y="115">P4</text>
<rect x="114" y="100" width="22" height="22" rx="3" fill="#D6455D"/><text x="125" y="115">P5</text>
<rect x="142" y="100" width="22" height="22" rx="3" fill="#2F80ED"/><text x="153" y="115">P1</text>
<rect x="170" y="100" width="22" height="22" rx="3" fill="#1F8A4C"/><text x="181" y="115">P2</text>
<rect x="236" y="85" width="22" height="22" rx="3" fill="#B7791F" stroke="#22303C" stroke-width="2"/><text x="247" y="100">P3</text>
<rect x="264" y="85" width="22" height="22" rx="3" fill="#8B3DBE" stroke="#22303C" stroke-width="2"/><text x="275" y="100">P4</text>
<rect x="292" y="85" width="22" height="22" rx="3" fill="#D6455D" stroke="#22303C" stroke-width="2"/><text x="303" y="100">P5</text>
<rect x="370" y="70" width="22" height="22" rx="3" fill="#2F80ED"/><text x="381" y="85">P1</text>
<rect x="398" y="70" width="22" height="22" rx="3" fill="#2F80ED"/><text x="409" y="85">P1</text>
<rect x="426" y="70" width="22" height="22" rx="3" fill="#2F80ED"/><text x="437" y="85">P1</text>
<rect x="454" y="70" width="22" height="22" rx="3" fill="#1F8A4C"/><text x="465" y="85">P2</text>
<rect x="482" y="70" width="22" height="22" rx="3" fill="#1F8A4C"/><text x="493" y="85">P2</text>
<rect x="510" y="70" width="22" height="22" rx="3" fill="#1F8A4C"/><text x="521" y="85">P2</text>
<rect x="370" y="100" width="22" height="22" rx="3" fill="#B7791F"/><text x="381" y="115">P3</text>
<rect x="398" y="100" width="22" height="22" rx="3" fill="#B7791F"/><text x="409" y="115">P3</text>
<rect x="426" y="100" width="22" height="22" rx="3" fill="#B7791F"/><text x="437" y="115">P3</text>
<rect x="454" y="100" width="22" height="22" rx="3" fill="#8B3DBE"/><text x="465" y="115">P4</text>
<rect x="482" y="100" width="22" height="22" rx="3" fill="#8B3DBE"/><text x="493" y="115">P4</text>
<rect x="510" y="100" width="22" height="22" rx="3" fill="#8B3DBE"/><text x="521" y="115">P4</text>
<rect x="576" y="85" width="22" height="22" rx="3" fill="#D6455D"/><text x="587" y="100">P5</text>
<rect x="604" y="85" width="22" height="22" rx="3" fill="#D6455D"/><text x="615" y="100">P5</text>
<rect x="632" y="85" width="22" height="22" rx="3" fill="#D6455D"/><text x="643" y="100">P5</text>
</g>
<g font-size="11.5" text-anchor="middle">
<text x="170" y="160" fill="#D6455D">test 환자 3명이 전부 train 에도 있다</text>
<text x="170" y="178" fill="#D6455D">→ 처음 보는 환자가 아니라 "아는 환자" 맞히기</text>
<text x="510" y="160" fill="#166B3A">test 환자(P5)는 학습 중 한 번도 못 봤다</text>
<text x="510" y="178" fill="#166B3A">→ 실서비스와 같은 조건</text>
</g>
</svg>
<figcaption>색과 라벨이 같은 칸은 같은 환자에게서 나온 영상이다. 왼쪽은 영상 단위로 섞어 나눴고, 오른쪽은 환자 단위로 나눴다.</figcaption>
</figure>

**왜 점수가 부풀려지는가.** 한 환자의 영상들은 병변과 무관한 공통점(골격 모양, 촬영 장비, 자세, 피부 톤)을 공유한다. 무작위로 나누면 모델은 "이 골격 모양 = 양성"처럼 **환자를 알아보는 법**을 배우고, test 에 같은 환자가 있으니 그걸로 맞힌다. 검증 점수는 0.95, 새 환자가 들어오는 실서비스에서는 0.78 같은 격차가 여기서 나온다. 음성의 화자, 문서 QA 의 원문도 정확히 같은 구조다.

```python
def leaked_groups(train_groups, test_groups):
    """train 과 test 양쪽에 나타나는 그룹 id 를 정렬해 반환한다."""
    return sorted(set(train_groups) & set(test_groups))

assert not leaked_groups(tr_g, te_g), "그룹 누수!"
```

**분할 코드 바로 뒤에 이 assert 를 박아 둔다.** 나중에 누가 분할 로직을 바꿔도 즉시 잡힌다.

```python
from sklearn.model_selection import GroupKFold, StratifiedGroupKFold
# 그룹을 지키면서 클래스 비율도 맞추고 싶으면 StratifiedGroupKFold
```

### ② 시간 누수

미래 정보로 과거를 예측하는 경우다. 무작위 분할을 쓰는 순간 발생한다.

```python
# ✗ 시계열에 무작위 분할
train, test = train_test_split(df, test_size=0.2)     # 미래가 train 에 섞인다

# ○ 시점 기준 분할
cut = "2026-01-01"
train, test = df[df.ts < cut], df[df.ts >= cut]
```

더 미묘한 형태도 있다.

```python
# ✗ 전체 데이터로 통계를 낸 뒤 분할 — test 정보가 train 에 스며든다
df["amount_z"] = (df.amount - df.amount.mean()) / df.amount.std()
train, test = split(df)

# ○ train 으로 fit, test 에는 transform 만
scaler.fit(train[["amount"]])
train_s, test_s = scaler.transform(...), scaler.transform(...)
```

> **전처리를 분할 전에 하면 거의 항상 누수다.** 정규화, 결측 대치, 타깃 인코딩, 어휘 사전 구축, 이상치 제거 전부 해당한다. **"분할 → fit(train) → transform(train, test)"** 순서를 몸에 익혀라. scikit-learn 의 `Pipeline` 을 쓰면 구조적으로 강제된다.

<figure>
<svg width="680" viewBox="0 0 680 224" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dd2" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="12" y="20" font-size="12.5" font-weight="700" fill="#D6455D">✗ 분할 전에 fit — 누수</text>
<g font-size="12" text-anchor="middle">
<rect x="12" y="30" width="90" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="57" y="49" fill="#22303C">전체 데이터</text>
<rect x="128" y="30" width="150" height="28" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="203" y="49" fill="#D6455D">fit(전체) → μ, σ</text>
<rect x="304" y="30" width="80" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="344" y="49" fill="#22303C">분할</text>
<rect x="410" y="30" width="100" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="460" y="49" fill="#22303C">train · test</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" marker-end="url(#dd2)"><line x1="102" y1="44" x2="126" y2="44"/><line x1="278" y1="44" x2="302" y2="44"/><line x1="384" y1="44" x2="408" y2="44"/></g>
<text x="530" y="49" font-size="11" fill="#D6455D">test 값이 μ, σ 에 섞여</text>
<text x="530" y="64" font-size="11" fill="#D6455D">train 변환에 스며든다</text>
<line x1="12" y1="80" x2="668" y2="80" stroke="#E1E7EC"/>
<text x="12" y="100" font-size="12.5" font-weight="700" fill="#166B3A">✓ 분할 → fit(train) → transform(둘 다)</text>
<g font-size="12" text-anchor="middle">
<rect x="12" y="132" width="90" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="57" y="151" fill="#22303C">전체 데이터</text>
<rect x="128" y="132" width="80" height="28" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="168" y="151" fill="#22303C">분할</text>
<rect x="236" y="108" width="80" height="28" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="276" y="127" fill="#3D4A8C">train</text>
<rect x="236" y="164" width="80" height="28" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="276" y="183" fill="#8A4B12">test</text>
<rect x="344" y="108" width="110" height="28" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="399" y="127" fill="#166B3A">fit(train)</text>
<rect x="482" y="108" width="104" height="28" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="534" y="127" fill="#166B3A">μ, σ (train만)</text>
<rect x="610" y="108" width="60" height="28" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="640" y="127" fill="#3D4A8C">train′</text>
<rect x="610" y="164" width="60" height="28" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="640" y="183" fill="#8A4B12">test′</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#dd2)">
<line x1="102" y1="146" x2="126" y2="146"/><line x1="208" y1="140" x2="234" y2="124"/><line x1="208" y1="152" x2="234" y2="176"/><line x1="316" y1="122" x2="342" y2="122"/><line x1="454" y1="122" x2="480" y2="122"/><line x1="586" y1="122" x2="608" y2="122"/>
<path d="M534,136 V170 H608"/><path d="M316,186 H608"/>
</g>
<text x="560" y="164" font-size="10.5" fill="#5E6B78" text-anchor="middle">transform</text>
<text x="340" y="214" text-anchor="middle" font-size="11.5" fill="#166B3A">test 는 transform 만 받는다 — 통계 계산에 한 번도 참여하지 않는다</text>
</svg>
<figcaption>위쪽은 test 의 값이 평균·표준편차 계산에 들어간다. 아래쪽은 test 가 오직 "변환 대상"으로만 쓰여, 실서비스에서 새 입력을 처리하는 방식과 같아진다.</figcaption>
</figure>

**교차검증에서는 더 쉽게 틀린다.** 전체 데이터에 전처리를 한 번 적용해 놓고 `cross_val_score` 를 돌리면, 매 폴드의 검증 조각이 전처리 통계에 이미 참여한 상태다. 전처리를 파이프라인 안에 넣어야 **폴드마다** fit 이 다시 일어난다.

```python
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import cross_val_score, GroupKFold

# ✗ 전처리를 밖에서 한 번 — 모든 폴드가 오염된다
X_scaled = StandardScaler().fit_transform(X)
cross_val_score(LogisticRegression(), X_scaled, y, cv=5)

# ○ 파이프라인 안에서 — 폴드마다 train 조각으로만 fit
pipe = make_pipeline(StandardScaler(), LogisticRegression())
cross_val_score(pipe, X, y, cv=GroupKFold(n_splits=5), groups=user_ids)
```

> 표준화(StandardScaler) 하나로 생기는 누수는 대개 작다. **위험한 것은 타깃을 쓰는 전처리**다 — 타깃 인코딩(카테고리별 평균 라벨), 특징 선택(라벨과 상관 높은 특징 고르기), SMOTE. 이것들을 분할 전에 하면 검증 점수가 수십 %p 부풀기도 한다.

### ③ 타깃 누수 — 미래에서 온 특징

```
[대출 연체 예측]  특징에 "추심 시작일" 포함  →  연체한 뒤에야 생기는 값
[이탈 예측]      특징에 "해지 사유 코드"    →  이탈 후에 기록됨
[질병 진단]      특징에 "처방된 약"         →  진단 후 행위
```

<figure>
<svg width="680" viewBox="0 0 680 178" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="220" y="26" width="440" height="104" fill="#FDF1F3"/>
<text x="120" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">예측 시점에 알 수 있음</text>
<text x="440" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">예측 시점 이후 — 특징으로 쓰면 누수</text>
<line x1="20" y1="110" x2="660" y2="110" stroke="#5E6B78" stroke-width="1.5"/>
<line x1="220" y1="26" x2="220" y2="140" stroke="#1F8A4C" stroke-width="2.5"/>
<g stroke="#9AAAB8" stroke-dasharray="3 3"><line x1="70" y1="66" x2="70" y2="110"/><line x1="150" y1="66" x2="150" y2="110"/><line x1="360" y1="66" x2="360" y2="110"/><line x1="590" y1="66" x2="590" y2="110"/></g>
<g font-size="11.5" text-anchor="middle">
<rect x="26" y="44" width="88" height="22" rx="11" fill="#E7F5EC" stroke="#1F8A4C"/><text x="70" y="59" fill="#166B3A">신용점수</text>
<rect x="114" y="72" width="72" height="22" rx="11" fill="#E7F5EC" stroke="#1F8A4C"/><text x="150" y="87" fill="#166B3A">소득</text>
<rect x="306" y="44" width="108" height="22" rx="11" fill="#FFF" stroke="#D6455D"/><text x="360" y="59" fill="#D6455D">첫 달 납부 여부</text>
<rect x="540" y="44" width="100" height="22" rx="11" fill="#FFF" stroke="#D6455D"/><text x="590" y="59" fill="#D6455D">추심 시작일</text>
</g>
<g fill="#22303C"><circle cx="70" cy="110" r="4"/><circle cx="220" cy="110" r="5" fill="#1F8A4C"/><circle cx="360" cy="110" r="4"/><circle cx="470" cy="110" r="4" fill="#D6455D"/><circle cx="590" cy="110" r="4"/></g>
<g font-size="11.5" text-anchor="middle" fill="#22303C">
<text x="70" y="130">가입</text><text x="220" y="156" font-weight="700" fill="#166B3A">대출 신청 = 예측 시점</text><text x="360" y="130">첫 상환일</text><text x="470" y="130" font-weight="700" fill="#D6455D">연체 (라벨)</text><text x="590" y="130">추심</text>
</g>
</svg>
<figcaption>모든 특징에 "언제 확정되는 값인가"를 붙여 타임라인에 올려 보면 누수가 눈에 보인다. 초록 세로선 오른쪽에서 생기는 값은 아무리 성능을 올려 줘도 쓸 수 없다.</figcaption>
</figure>

**데이터베이스의 "현재 값"이 가장 교묘한 누수다.** 고객 테이블의 `신용점수` 컬럼은 지금 이 순간의 값이다. 2년 전 대출 신청 건에 이 컬럼을 그대로 조인하면, 연체 **이후에** 떨어진 신용점수가 특징으로 들어간다. 컬럼 이름만 보면 "신청 전에 알 수 있는 값"이라 리뷰에서도 통과한다. 해법은 **시점 조인(point-in-time join)** — 각 샘플의 예측 시점 직전 값만 가져온다.

```python
# 신청 건마다 "신청 시각 이전의 가장 최근 신용점수"만 붙인다
apps = apps.sort_values("applied_at")
scores = scores.sort_values("scored_at")
apps = pd.merge_asof(
    apps, scores,
    left_on="applied_at", right_on="scored_at",
    by="customer_id",
    direction="backward",           # 과거 방향으로만 찾는다
    allow_exact_matches=False,      # 같은 시각도 제외 — 보수적으로
)
```

> 피처스토어(Feast 등)가 비싼 돈을 받는 기능의 핵심이 이것이다. 피처스토어가 없다면 **모든 특징 테이블에 `valid_from` 시각을 남기는 것**부터 시작한다. 시각이 없는 테이블로는 시점 조인을 할 수 없다.

**진단법: 특징 하나의 중요도가 비정상적으로 높으면 의심한다.**

```python
# 단일 특징만으로 학습해 AUC 를 본다 — 0.95 가 나오면 거의 확실히 누수
for col in features:
    auc = quick_auc(train[[col]], y_train, valid[[col]], y_valid)
    if auc > 0.9:
        print(f"⚠ {col}: AUC {auc:.3f} — 누수 의심")
```

> 각 특징에 대해 **"예측 시점에 이 값을 실제로 알 수 있는가"** 를 물어라. 답이 "아니오"거나 "모르겠다"면 빼고 다시 측정한다. 성능이 크게 떨어진다면 그 특징이 성능의 원천이었다는 뜻이고, 그건 좋은 소식이 아니다.

### ④ 중복 누수

```python
def near_dup_pairs(rows):
    """정규화된 텍스트가 같은 행들의 인덱스 그룹을 반환한다."""
    from collections import defaultdict
    buckets = defaultdict(list)
    for i, t in enumerate(rows):
        key = " ".join(str(t).lower().split())
        buckets[key].append(i)
    return [v for v in buckets.values() if len(v) > 1]
```

크롤링·로그 데이터에는 완전 중복이 흔하다. 중복이 train 과 test 에 갈라지면 모델이 외운 것을 맞히는 셈이다. **정확히 같은 것부터 제거**하고, 여유가 있으면 MinHash 등으로 근사 중복까지 본다.

## 2. 라벨 품질

**모델 정확도의 상한은 라벨 정확도다.** 라벨의 10%가 틀렸다면 90% 이상은 원리적으로 어렵다.

### 라벨 노이즈를 찾는 실용적 방법

```
1. 교차검증으로 모델을 학습시킨다
2. 각 샘플을 "그 샘플을 학습하지 않은 폴드의 모델"로 예측한다 (out-of-fold)
3. "모델이 높은 확신으로 틀린" 샘플을 뽑는다
4. 그것들을 사람이 직접 본다
```

**2번이 핵심이다.** 학습에 쓴 샘플을 같은 모델로 예측하면, 충분히 큰 모델은 틀린 라벨까지 **외워서** 그 라벨대로 답한다. 그러면 라벨 오류가 "맞힌 샘플"로 숨는다. 각 샘플을 자기를 못 본 모델로 예측해야 "다른 샘플들로 배운 일반 규칙과 이 라벨이 충돌한다"는 신호가 드러난다.

```python
from sklearn.model_selection import cross_val_predict, StratifiedGroupKFold

proba = cross_val_predict(
    model, X, y, groups=groups,
    cv=StratifiedGroupKFold(n_splits=5), method="predict_proba",
)
conf, preds, labels = proba.max(axis=1), proba.argmax(axis=1), y
```

```python
suspects = [
    (i, p_max, pred, label)
    for i, (p_max, pred, label) in enumerate(zip(conf, preds, labels))
    if pred != label and p_max > 0.95
]
suspects.sort(key=lambda x: -x[1])
```

> **이 목록의 상위 50개는 거의 항상 라벨 오류다.** 모델이 확신을 갖고 틀렸다는 것은, 그 샘플이 같은 라벨의 다른 샘플들과 확연히 다르다는 뜻이기 때문이다. 30분 투자로 데이터 품질을 크게 올릴 수 있는 가장 효율적인 작업이다.

### 라벨 가이드라인과 일치도

여러 사람이 라벨링했다면 **일치도(agreement)** 를 먼저 잰다. 일치도가 낮으면 모델 문제가 아니라 **정의 문제**다.

$$\kappa = \frac{p_o - p_e}{1 - p_e} \quad (\text{Cohen's kappa})$$

| $\kappa$ | 해석 |
|---|---|
| < 0.4 | **작업 정의가 모호하다** — 가이드라인부터 고친다 |
| 0.4 ~ 0.6 | 경계 사례가 많음 |
| > 0.8 | 양호 |

사람도 60%만 일치하는 작업에서 모델에게 90%를 요구할 수 없다. **인간 일치도가 사실상의 성능 상한**이다.

### 일치율 대신 kappa 를 쓰는 이유 — 계산 예시

$p_o$ 는 실제로 일치한 비율, $p_e$ 는 **둘이 아무 생각 없이 각자의 비율대로 찍었을 때 우연히 일치할 확률**이다. kappa 는 "우연을 넘어선 일치"만 센다.

| | 경우 A — 균형 | 경우 B — 불균형 |
|---|---|---|
| 양성 비율 (두 라벨러 모두) | 50% | 90% |
| 실제 일치율 $p_o$ | 0.80 | **0.85** |
| 우연 일치 $p_e$ | $0.5^2 + 0.5^2 = 0.50$ | $0.9^2 + 0.1^2 = 0.82$ |
| $\kappa$ | $(0.80-0.50)/0.50=\mathbf{0.60}$ | $(0.85-0.82)/0.18=\mathbf{0.17}$ |

경우 B 는 일치율이 85% 로 더 높은데도 kappa 는 0.17 이다. 90% 가 양성이면 둘 다 "전부 양성"이라고 찍기만 해도 82% 가 일치하기 때문이다. **불균형 데이터에서 "라벨러 일치율 85%"는 거의 아무 의미가 없을 수 있고**, 실제로는 소수 클래스에서 두 사람이 거의 합의하지 못하고 있다는 뜻이다.

> 라벨링 업체가 "일치율 90% 이상 보장"을 내세우면 **클래스 비율과 kappa 를 같이** 요청한다. 그리고 불일치 사례 30개를 직접 보며 가이드라인의 어느 문장이 모호한지 찾는다 — 그게 kappa 를 올리는 유일한 방법이다.

## 3. 클래스 불균형

```python
from collections import Counter
print(Counter(y_train))   # {0: 9850, 1: 150}
```

**먼저 확인할 것: 이게 진짜 문제인가?** 불균형 자체가 문제가 아니라 **소수 클래스 성능이 나쁜 것**이 문제다. 정확도 대신 클래스별 재현율을 보면 실체가 드러난다.

| 대응 | 방법 | 주의 |
|---|---|---|
| **지표 변경** | macro-F1, PR-AUC, 클래스별 재현율 | **가장 먼저 할 일** |
| 손실 가중치 | `CrossEntropyLoss(weight=...)` | 과하면 다수 클래스가 무너진다 |
| 샘플링 | 언더/오버샘플링, `WeightedRandomSampler` | **검증셋에는 절대 적용 금지** |
| 임계값 조정 | 0.5 대신 PR 곡선에서 선택 | 재학습 없이 가능, **가성비 최고** |
| 데이터 추가 | 소수 클래스 수집 | 가장 확실 |

> **임계값 조정이 가장 저평가된 기법이다.** 모델은 그대로 두고 결정 임계값만 0.5 → 0.23 으로 바꾸면 재현율이 크게 오르는 경우가 많다. 재학습 비용이 0이다. 분류 문제에서 "모델이 소수 클래스를 못 잡는다"는 말의 절반은 사실 "임계값을 안 만졌다"는 뜻이다.

```python
# ✗ 검증셋도 오버샘플링 — 점수가 부풀려진다
X_res, y_res = SMOTE().fit_resample(X_all, y_all)
train, valid = split(X_res, y_res)

# ○ 분할 먼저, 리샘플링은 train 에만
train, valid = split(X_all, y_all)
X_res, y_res = SMOTE().fit_resample(*train)
```

## 4. 분포 이동

학습 데이터와 실제 입력이 다른 상황이다. 세 종류를 구분한다.

| 종류 | 무엇이 변했나 | 예 |
|---|---|---|
| **공변량 이동** | 입력 분포 $P(x)$ | 새 카메라 기종, 새 지역 사용자 |
| **개념 이동** | 관계 $P(y \mid x)$ | 사기 수법 변화, 유행 변화 |
| **라벨 이동** | 정답 분포 $P(y)$ | 계절성, 프로모션 |

### 학습/서빙 왜곡 (training-serving skew)

**가장 흔하고 가장 잡기 어려운 결함이다.** 학습 때와 서빙 때 전처리가 미묘하게 다른 것.

```
학습: pandas 로 결측을 median 으로 채움 (그때 계산한 median = 34.2)
서빙: 실시간 코드에서 0 으로 채움
→ 코드는 잘 돌고, 성능만 조용히 나쁘다
```

<figure>
<svg width="680" viewBox="0 0 680 196" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="dd4" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="170" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="#D6455D">전처리를 두 번 구현 ✗</text>
<text x="510" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="#166B3A">전처리를 모델과 함께 저장 ✓</text>
<line x1="340" y1="8" x2="340" y2="186" stroke="#E1E7EC"/>
<g font-size="11" fill="#5E6B78"><text x="14" y="44">학습</text><text x="14" y="134">서빙</text></g>
<g font-size="11.5" text-anchor="middle">
<rect x="14" y="50" width="60" height="30" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="44" y="69" fill="#22303C">원본</text>
<rect x="98" y="50" width="150" height="30" rx="6" fill="#FFF" stroke="#3D4A8C"/><text x="173" y="69" fill="#3D4A8C">pandas: 결측 → 34.2</text>
<rect x="270" y="50" width="56" height="30" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="298" y="69" fill="#22303C">모델</text>
<rect x="14" y="140" width="60" height="30" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="44" y="159" fill="#22303C">요청</text>
<rect x="98" y="140" width="150" height="30" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="173" y="159" fill="#D6455D">재구현: 결측 → 0</text>
<rect x="270" y="140" width="56" height="30" rx="6" fill="#F4F7F9" stroke="#9AAAB8"/><text x="298" y="159" fill="#22303C">모델</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" marker-end="url(#dd4)"><line x1="74" y1="65" x2="96" y2="65"/><line x1="248" y1="65" x2="268" y2="65"/><line x1="74" y1="155" x2="96" y2="155"/><line x1="248" y1="155" x2="268" y2="155"/></g>
<text x="173" y="116" text-anchor="middle" font-size="22" font-weight="700" fill="#D6455D">≠</text>
<g font-size="11.5" text-anchor="middle">
<rect x="360" y="40" width="120" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="420" y="60" fill="#3D4A8C">학습 스크립트</text>
<rect x="360" y="132" width="120" height="32" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="420" y="152" fill="#3D4A8C">서빙 API</text>
<rect x="520" y="70" width="146" height="64" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="593" y="92" fill="#166B3A" font-weight="700" font-family="IBM Plex Mono,monospace">model.joblib</text><text x="593" y="110" fill="#166B3A">전처리(median=34.2)</text><text x="593" y="126" fill="#166B3A">+ 모델 + 임계값</text>
</g>
<g stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#dd4)"><path d="M480,56 H500 V86 H518"/><path d="M520,118 H500 V148 H482"/></g>
<g font-size="10.5" fill="#5E6B78"><text x="486" y="50">dump</text><text x="486" y="166">load</text></g>
<text x="510" y="186" text-anchor="middle" font-size="11.5" fill="#166B3A">같은 객체를 저장·로드 → 어긋날 방법이 없다</text>
</svg>
<figcaption>왼쪽은 두 팀(또는 같은 사람의 두 시점)이 "같은 의미"의 전처리를 각자 구현한 구조다. 코드 리뷰로는 잡히지 않고, 숫자 하나(34.2 대 0)가 달라도 에러 없이 예측만 틀어진다.</figcaption>
</figure>

**방어책은 하나뿐: 같은 코드를 쓰게 만든다.**

```python
# 전처리를 모델과 함께 직렬화한다
import joblib
pipeline = Pipeline([("prep", preprocessor), ("clf", model)])
joblib.dump(pipeline, "model.joblib")     # 전처리 파라미터까지 함께 저장
```

전처리를 학습 스크립트와 서빙 코드에 각각 구현하면 **반드시 어긋난다.** 하나의 모듈을 양쪽에서 임포트하거나, 파이프라인으로 묶어 함께 저장한다.

### 드리프트 탐지 — PSI

$$\text{PSI} = \sum_i (a_i - e_i) \ln\frac{a_i}{e_i}$$

$e_i$ = 기준(학습) 분포의 구간 비율, $a_i$ = 현재 분포의 구간 비율.

| PSI | 판단 |
|---|---|
| < 0.1 | 안정 |
| 0.1 ~ 0.25 | **관찰** |
| > 0.25 | **조사 필요** |

**계산 예시** — 고객 연령 분포가 학습 시점과 지금 이렇게 다르다고 하자.

<figure>
<svg width="680" viewBox="0 0 680 222" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="20" y="10" width="12" height="12" fill="#B9C6D2"/><text x="38" y="21" font-size="11.5" fill="#22303C">학습 시점 e</text>
<rect x="120" y="10" width="12" height="12" fill="#3D4A8C"/><text x="138" y="21" font-size="11.5" fill="#22303C">현재 a</text>
<text x="660" y="21" text-anchor="end" font-size="12.5" font-weight="700" fill="#B7791F">PSI = 0.156 → 관찰</text>
<line x1="50" y1="160" x2="650" y2="160" stroke="#B9C6D2"/>
<g fill="#B9C6D2"><rect x="72" y="120" width="34" height="40"/><rect x="192" y="40" width="34" height="120"/><rect x="312" y="40" width="34" height="120"/><rect x="432" y="80" width="34" height="80"/><rect x="552" y="120" width="34" height="40"/></g>
<g fill="#3D4A8C"><rect x="114" y="140" width="34" height="20"/><rect x="234" y="80" width="34" height="80"/><rect x="354" y="40" width="34" height="120"/><rect x="474" y="60" width="34" height="100"/><rect x="594" y="80" width="34" height="80"/></g>
<g font-size="10.5" text-anchor="middle" fill="#5E6B78">
<text x="89" y="114">.10</text><text x="131" y="134">.05</text><text x="209" y="34">.30</text><text x="251" y="74">.20</text><text x="329" y="34">.30</text><text x="371" y="34">.30</text><text x="449" y="74">.20</text><text x="491" y="54">.25</text><text x="569" y="114">.10</text><text x="611" y="74">.20</text>
</g>
<g font-size="12" text-anchor="middle" fill="#22303C"><text x="110" y="178">20세 미만</text><text x="230" y="178">20대</text><text x="350" y="178">30대</text><text x="470" y="178">40대</text><text x="590" y="178">50세 이상</text></g>
<g font-size="11.5" text-anchor="middle" fill="#B7791F"><text x="110" y="200">+0.035</text><text x="230" y="200">+0.041</text><text x="350" y="200">0</text><text x="470" y="200">+0.011</text><text x="590" y="200" font-weight="700">+0.069</text></g>
<text x="20" y="200" font-size="10.5" fill="#B7791F">기여</text>
</svg>
<figcaption>각 구간의 기여 (a−e)·ln(a/e) 는 항상 0 이상이다. 줄어든 구간(20세 미만)과 늘어난 구간(50세 이상) 모두 PSI 를 키운다. 이 예에서는 고령층 유입이 가장 큰 원인이다.</figcaption>
</figure>

| 구간 | e | a | $a-e$ | $\ln(a/e)$ | 기여 |
|---|---|---|---|---|---|
| 20세 미만 | 0.10 | 0.05 | −0.05 | −0.693 | 0.035 |
| 20대 | 0.30 | 0.20 | −0.10 | −0.405 | 0.041 |
| 30대 | 0.30 | 0.30 | 0 | 0 | 0 |
| 40대 | 0.20 | 0.25 | +0.05 | +0.223 | 0.011 |
| 50세 이상 | 0.10 | 0.20 | +0.10 | +0.693 | **0.069** |
| | | | | **합계** | **0.156** |

**부호가 항상 같다는 점이 중요하다.** $a-e$ 와 $\ln(a/e)$ 는 언제나 같은 부호라서 곱은 0 이상이다. 그래서 구간끼리 상쇄되지 않고 변화가 누적된다. 그리고 합계보다 **구간별 기여**가 더 쓸모 있다 — "50세 이상 유입이 원인"이라는 문장이 다음 행동(그 슬라이스의 성능 확인)을 알려 준다.

```python
import math
import numpy as np

def psi(expected, actual, eps=1e-6):
    """구간별 비율 리스트 두 개를 받아 PSI 를 계산한다."""
    total = 0.0
    for e, a in zip(expected, actual):
        e, a = max(e, eps), max(a, eps)
        total += (a - e) * math.log(a / e)
    return total

def psi_from_values(train_values, current_values, n_bins=10):
    """구간 경계는 반드시 학습 데이터의 분위수로 고정한다."""
    edges = np.quantile(train_values, np.linspace(0, 1, n_bins + 1))
    edges[0], edges[-1] = -np.inf, np.inf            # 범위 밖 값도 양 끝 구간에
    e = np.histogram(train_values, edges)[0] / len(train_values)
    a = np.histogram(current_values, edges)[0] / len(current_values)
    return psi(e, a)
```

> **구간 경계를 매번 새로 잡으면 안 된다.** 현재 데이터로 경계를 다시 계산하면 각 구간 비율이 다시 10% 씩 맞춰져서 분포 변화가 지워진다. 경계는 학습 시점에 한 번 계산해 모델 아티팩트와 함께 저장한다.

> **드리프트 경보를 라벨 없이 낼 수 있다는 것이 PSI 의 가치다.** 실제 정답은 며칠~몇 주 뒤에나 오는데, 입력 분포 변화는 즉시 감지된다. 단, PSI 가 올랐다고 성능이 떨어졌다는 뜻은 아니다 — **조사하라는 신호**이지 자동 재학습 트리거로 쓰면 오탐이 많다.

## 5. 결측과 이상치

```python
# 결측을 채우기 전에 물어야 할 것: 왜 없는가?
```

| 결측 유형 | 의미 | 대응 |
|---|---|---|
| 무작위 결측 | 센서 오류 등 | 대치(imputation) |
| **정보성 결측** | "값이 없다"가 신호 | **결측 여부를 특징으로 추가** |
| 구조적 결측 | 해당 없음 (미혼자의 배우자 나이) | 별도 카테고리 |

```python
df["income_missing"] = df.income.isna().astype(int)   # 결측 자체가 특징
df["income"] = df.income.fillna(train_median)
```

> **정보성 결측을 그냥 평균으로 채우면 신호를 지운다.** 대출 심사에서 소득 미기재는 그 자체로 강한 신호일 수 있다. 채우기 전에 "이 값이 왜 비어 있는가"를 도메인 담당자에게 물어라.

## 6. 데이터 검증을 코드로 박아 둔다

```python
def validate(df) -> None:
    assert len(df) > 0, "빈 데이터"
    assert df.id.is_unique, "id 중복"
    assert df.label.isin([0, 1]).all(), f"이상한 라벨: {set(df.label) - {0,1}}"
    assert df.age.between(0, 120).all(), "나이 범위 이상"
    miss = df.isna().mean()
    bad = miss[miss > 0.5]
    assert bad.empty, f"결측률 50% 초과: {list(bad.index)}"
```

**학습 스크립트 맨 앞에서 부른다.** 데이터 파이프라인이 조용히 망가지는 것을 막는 가장 싼 방법이다. 규모가 커지면 Great Expectations, pandera 같은 도구로 옮긴다.

## 7. 결함 진단 체크리스트

```
[누수]
[ ] 그룹 식별자로 분할했는가 (환자/사용자/문서)
[ ] train ∩ test 그룹이 비어 있는가 (assert)
[ ] 시계열이면 시점 기준 분할인가
[ ] 전처리를 분할 이후에 fit 했는가
[ ] 예측 시점에 알 수 없는 특징이 있는가
[ ] 단일 특징 AUC 가 0.9 를 넘는 것이 있는가
[ ] 완전 중복 행을 제거했는가

[라벨]
[ ] 고확신 오분류 상위 50개를 눈으로 봤는가
[ ] 라벨러 간 일치도를 측정했는가

[분포]
[ ] 학습과 서빙이 같은 전처리 코드를 쓰는가
[ ] 클래스 비율이 train/valid/test 에서 비슷한가
[ ] 주요 특징의 PSI 를 모니터링하는가
```

## 정리

- 데이터 결함은 **에러를 내지 않는다** — 찾는 방법을 알아야 찾는다
- 누수 1위는 **그룹 누수**. 분할 뒤에 `assert` 를 박아라
- **전처리는 분할 이후 train 으로 fit** — 이 순서 하나가 누수 대부분을 막는다
- 특징마다 **"언제 확정되는 값인가"** 를 묻고, DB 의 현재 값은 **시점 조인**으로 가져온다
- 라벨 오류는 **out-of-fold 고확신 오분류 상위 50개**로 30분 만에 잡는다
- 불균형 데이터의 라벨러 일치율은 속는다 — **kappa** 로 본다
- 불균형은 **지표 변경 + 임계값 조정**부터. 리샘플링은 train 에만
- 학습/서빙 왜곡은 **전처리를 함께 직렬화**해서 막는다
- 검증 규칙을 **코드로 박아** 파이프라인 앞에서 실행한다
