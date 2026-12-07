---
id: pt-training-loop
title: "학습 루프 — 다섯 줄의 순서와 그 이유"
level: core
minutes: 33
tags: ["학습루프", "손실함수", "옵티마이저"]
prereq: [pt-module]
summary: "zero_grad → forward → loss → backward → step, 그리고 검증"
---

> PyTorch가 다른 프레임워크와 다른 점은 **학습 루프를 직접 쓴다**는 것이다. 처음엔 번거롭지만, 덕분에 무슨 일이 일어나는지 전부 보인다. 이 루프의 다섯 줄을 순서와 이유까지 외우면 나머지는 응용이다.

## 1. 최소 학습 루프

```python
model.train()
for xb, yb in train_loader:
    xb, yb = xb.to(device), yb.to(device)

    optimizer.zero_grad()          # ① 이전 기울기 제거
    pred = model(xb)               # ② 순전파
    loss = criterion(pred, yb)     # ③ 손실 계산
    loss.backward()                # ④ 역전파 — 기울기 계산
    optimizer.step()               # ⑤ 파라미터 갱신
```

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pl1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="150" y="30" width="98" height="50" rx="8" fill="#FFF" stroke="#9AAAB8" stroke-width="1.6"/><text x="199" y="51" text-anchor="middle" font-size="10.5" font-weight="700" fill="#9AAAB8">① zero_grad()</text><text x="199" y="68" text-anchor="middle" font-size="9.5" fill="#22303C">grad ← None</text><path d="M248,55 H254" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pl1)"/><rect x="256" y="30" width="98" height="50" rx="8" fill="#FFF" stroke="#3D4A8C" stroke-width="1.6"/><text x="305" y="51" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3D4A8C">② model(xb)</text><text x="305" y="68" text-anchor="middle" font-size="9.5" fill="#22303C">그래프 기록</text><path d="M354,55 H360" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pl1)"/><rect x="362" y="30" width="98" height="50" rx="8" fill="#FFF" stroke="#B7791F" stroke-width="1.6"/><text x="411" y="51" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B7791F">③ criterion</text><text x="411" y="68" text-anchor="middle" font-size="9.5" fill="#22303C">스칼라 loss</text><path d="M460,55 H466" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pl1)"/><rect x="468" y="30" width="98" height="50" rx="8" fill="#FFF" stroke="#D6455D" stroke-width="1.6"/><text x="517" y="51" text-anchor="middle" font-size="10.5" font-weight="700" fill="#D6455D">④ backward()</text><text x="517" y="68" text-anchor="middle" font-size="9.5" fill="#22303C">grad 채움</text><path d="M566,55 H572" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pl1)"/><rect x="574" y="30" width="98" height="50" rx="8" fill="#FFF" stroke="#1F8A4C" stroke-width="1.6"/><text x="623" y="51" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1F8A4C">⑤ step()</text><text x="623" y="68" text-anchor="middle" font-size="9.5" fill="#22303C">p ← p − lr·f(g)</text>
<text x="20" y="58" font-size="11" font-weight="700" fill="#22303C">한 스텝</text>
<text x="140" y="118" text-anchor="end" font-size="10.5" fill="#5E6B78">파라미터 p</text><line x1="150" y1="114" x2="674" y2="114" stroke="#F4F7F9"/><rect x="578" y="105" width="90" height="18" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="623" y="118" text-anchor="middle" font-size="10" fill="#166B3A">갱신</text><text x="140" y="144" text-anchor="end" font-size="10.5" fill="#5E6B78">p.grad</text><line x1="150" y1="140" x2="674" y2="140" stroke="#F4F7F9"/><rect x="154" y="131" width="90" height="18" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="199" y="144" text-anchor="middle" font-size="10" fill="#D6455D">비움</text><rect x="472" y="131" width="90" height="18" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="517" y="144" text-anchor="middle" font-size="10" fill="#166B3A">계산·누적</text><text x="140" y="170" text-anchor="end" font-size="10.5" fill="#5E6B78">옵티마이저 m, v</text><line x1="150" y1="166" x2="674" y2="166" stroke="#F4F7F9"/><rect x="578" y="157" width="90" height="18" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="623" y="170" text-anchor="middle" font-size="10" fill="#166B3A">갱신</text><text x="140" y="196" text-anchor="end" font-size="10.5" fill="#5E6B78">그래프·활성값</text><line x1="150" y1="192" x2="674" y2="192" stroke="#F4F7F9"/><rect x="260" y="183" width="90" height="18" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="305" y="196" text-anchor="middle" font-size="10" fill="#166B3A">생성</text><rect x="472" y="183" width="90" height="18" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="517" y="196" text-anchor="middle" font-size="10" fill="#D6455D">사용 후 해제</text>
<text x="340" y="212" text-anchor="middle" font-size="10" fill="#5E6B78">backward 는 .grad 만, step 은 파라미터와 옵티마이저 상태만 바꾼다</text>
</svg>
<figcaption>학습 한 스텝에서 다섯 줄이 각각 만지는 상태. backward 는 기울기를 계산해 .grad 에 "더하기"만 하고 파라미터는 건드리지 않는다. 실제 갱신은 step 에서 일어나며, Adam 계열은 이때 모멘텀·분산 같은 자체 상태도 갱신한다. zero_grad 를 backward 와 step 사이에 넣으면 방금 계산한 기울기를 지운 뒤 갱신하는 셈이라 아무것도 배우지 않는다.</figcaption>
</figure>

**순서를 바꾸면 안 되는 이유**

| 잘못된 순서 | 결과 |
|---|---|
| `zero_grad()` 를 `step()` 뒤에만 | 첫 배치 기울기가 남아 첫 스텝이 오염 |
| `zero_grad()` 를 `backward()` 뒤에 | **기울기를 지우고 갱신** → 학습이 전혀 안 됨 |
| `step()` 을 `backward()` 앞에 | 기울기가 없어 아무 일도 안 일어남 |

> `zero_grad()` 는 `backward()` **앞이라면 어디든** 괜찮다. 관례적으로 루프 맨 앞에 둔다.

`set_to_none=True` (최신 PyTorch 기본값)는 기울기를 0으로 채우는 대신 `None` 으로 만든다. 메모리와 속도에 조금 유리하다.

## 2. 손실 함수 — 입력 형식이 전부다

| 문제 | 손실 | 모델 출력 | 타깃 |
|---|---|---|---|
| 다중 분류 | `nn.CrossEntropyLoss` | **로짓** `(N, C)` | `long` `(N,)` — 클래스 인덱스 |
| 이진 분류 | `nn.BCEWithLogitsLoss` | **로짓** `(N,)` | `float` `(N,)` — 0/1 |
| 회귀 | `nn.MSELoss`, `nn.L1Loss` | `(N,)` 또는 `(N, D)` | 같은 shape |
| 다중 라벨 | `nn.BCEWithLogitsLoss` | 로짓 `(N, C)` | `float` `(N, C)` |

**여기서 초보자가 반드시 겪는 함정 두 개.**

### ① CrossEntropyLoss 앞에 softmax 를 넣지 마라

```python
# ✗ 소프트맥스가 두 번 적용된다
logits = model(x)
loss = criterion(F.softmax(logits, dim=1), y)

# ○ 로짓을 그대로 넣는다
loss = criterion(model(x), y)
```

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="110" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F8A4C">로짓 → CE (정상)</text><line x1="20" y1="140" x2="200" y2="140" stroke="#9AAAB8"/><rect x="30" y="47" width="46" height="93" fill="#1F8A4C" opacity="0.85"/><text x="53" y="42" text-anchor="middle" font-size="10.5" fill="#22303C">0.93</text><text x="53" y="156" text-anchor="middle" font-size="10" fill="#5E6B78">정답</text><rect x="88" y="135" width="46" height="5" fill="#1F8A4C" opacity="0.5"/><text x="111" y="130" text-anchor="middle" font-size="10.5" fill="#22303C">0.05</text><text x="111" y="156" text-anchor="middle" font-size="10" fill="#5E6B78">오답1</text><rect x="146" y="137" width="46" height="3" fill="#1F8A4C" opacity="0.5"/><text x="169" y="132" text-anchor="middle" font-size="10.5" fill="#22303C">0.03</text><text x="169" y="156" text-anchor="middle" font-size="10" fill="#5E6B78">오답2</text><text x="110" y="178" text-anchor="middle" font-size="10.5" fill="#22303C">손실 0.08 · 정답 기울기 -0.07</text><text x="340" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">softmax 후 CE (이중 적용)</text><line x1="250" y1="140" x2="430" y2="140" stroke="#9AAAB8"/><rect x="260" y="85" width="46" height="55" fill="#D6455D" opacity="0.85"/><text x="283" y="80" text-anchor="middle" font-size="10.5" fill="#22303C">0.55</text><text x="283" y="156" text-anchor="middle" font-size="10" fill="#5E6B78">정답</text><rect x="318" y="117" width="46" height="23" fill="#D6455D" opacity="0.5"/><text x="341" y="112" text-anchor="middle" font-size="10.5" fill="#22303C">0.23</text><text x="341" y="156" text-anchor="middle" font-size="10" fill="#5E6B78">오답1</text><rect x="376" y="118" width="46" height="22" fill="#D6455D" opacity="0.5"/><text x="399" y="113" text-anchor="middle" font-size="10.5" fill="#22303C">0.22</text><text x="399" y="156" text-anchor="middle" font-size="10" fill="#5E6B78">오답2</text><text x="340" y="178" text-anchor="middle" font-size="10.5" fill="#22303C">손실 0.60 · 기울기가 거의 같은 크기로 묽어짐</text>
<g font-size="10.5" fill="#22303C"><text x="470" y="50">로짓 [4, 1, 0.5]</text><text x="470" y="74">한 번: 정답 확률 0.93</text><text x="470" y="94" fill="#D6455D">두 번: 0.55 — 0~1 사이</text><text x="470" y="110" fill="#D6455D">값에 다시 softmax 를 하면</text><text x="470" y="126" fill="#D6455D">차이가 거의 사라진다</text><text x="470" y="156" fill="#5E6B78">100% 확신해도 손실은</text><text x="470" y="172" fill="#5E6B78">ln((e+2)/e) ≈ 0.55 밑으로 못 감</text></g>
</svg>
<figcaption>CrossEntropyLoss 앞에 softmax 를 한 번 더 씌우면 생기는 일(실제 계산). 손실 함수 안에서 다시 softmax 가 적용되는데, 입력이 이미 0~1 사이 확률이라 지수를 취해도 차이가 거의 나지 않아 분포가 균등 쪽으로 뭉개진다. 모델이 정답에 100% 확신해도 손실은 ln((e+2)/e) ≈ 0.55 아래로 내려갈 수 없고 기울기도 약해져 학습이 느려지거나 정체된다. 에러는 나지 않는다.</figcaption>
</figure>

`CrossEntropyLoss` 는 내부적으로 `LogSoftmax + NLLLoss` 다. 밖에서 softmax를 또 씌우면 분포가 뭉개져서 학습이 느려지거나 멈춘다. 에러는 안 난다.

$$\text{CE}(z, y) = -\log \frac{e^{z_y}}{\sum_j e^{z_j}}$$

### ② BCELoss 대신 BCEWithLogitsLoss

`sigmoid + BCELoss` 는 수치적으로 불안정하다. 로짓이 크면 `log(0)` 이 되어 `nan` 이 나온다. **`BCEWithLogitsLoss`** 는 log-sum-exp 트릭으로 안정화되어 있다. 항상 이쪽을 쓴다.

> 요약하면: **"활성함수는 손실 함수에 맡기고 모델은 로짓만 뱉는다."** 추론할 때만 `softmax`/`sigmoid` 를 붙인다.

### 클래스 불균형

```python
weights = torch.tensor([1.0, 5.0, 3.0], device=device)   # 클래스별 가중치
criterion = nn.CrossEntropyLoss(weight=weights)

# 이진 분류에서 양성이 희소하면
criterion = nn.BCEWithLogitsLoss(pos_weight=torch.tensor([10.0]))
```

## 3. 옵티마이저 고르기

```python
optimizer = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)
```

| 옵티마이저 | 기본 lr | 언제 |
|---|---|---|
| `SGD(momentum=0.9)` | 1e-2 ~ 1e-1 | CNN 이미지 분류, **최종 성능이 가장 좋은 경우가 많다** |
| `Adam` | 1e-3 | 빠른 수렴, 프로토타이핑 |
| **`AdamW`** | 1e-3 ~ 3e-4 | **Transformer, 사실상의 기본값** |

> **`Adam(weight_decay=...)` 는 우리가 아는 L2 정규화가 아니다.** Adam은 기울기를 적응적으로 스케일하는데, weight decay를 기울기에 더하면 그 스케일링에 함께 휩쓸린다. `AdamW` 는 감쇠를 기울기와 분리해 파라미터에 직접 적용한다. **정규화를 쓸 거면 AdamW를 쓴다.**

### 파라미터 그룹 — 부분별로 다른 lr

```python
optimizer = torch.optim.AdamW([
    {"params": model.backbone.parameters(), "lr": 1e-5},   # 사전학습 부분은 작게
    {"params": model.head.parameters(),     "lr": 1e-3},   # 새 헤드는 크게
], weight_decay=0.01)
```

전이학습의 표준 패턴이다. 편향과 정규화 파라미터는 weight decay에서 제외하는 것도 관례다.

## 4. 학습률 스케줄러

```python
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

for epoch in range(epochs):
    train_one_epoch(...)
    val_loss = validate(...)
    scheduler.step()            # 대부분 에폭 끝에
```

| 스케줄러 | 특징 |
|---|---|
| `StepLR` | N 에폭마다 lr × gamma |
| `CosineAnnealingLR` | 코사인 곡선으로 부드럽게 감소 — **최근 기본값** |
| `ReduceLROnPlateau` | 검증 지표가 개선 안 되면 감소 |
| `OneCycleLR` | 올렸다 내린다 — 빠른 수렴 |

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="530" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<polyline points="70,35 75,35 79,35 84,35 88,35 93,35 98,35 102,35 107,35 111,35 116,35 121,35 125,35 130,35 134,35 139,35 144,35 148,35 153,35 157,35 162,35 167,35 171,35 176,35 180,35 185,35 190,35 194,35 199,35 203,35 208,166 213,166 217,166 222,166 226,166 231,166 236,166 240,166 245,166 249,166 254,166 259,166 263,166 268,166 272,166 277,166 282,166 286,166 291,166 295,166 300,166 305,166 309,166 314,166 318,166 323,166 328,166 332,166 337,166 341,166 346,179 351,179 355,179 360,179 364,179 369,179 374,179 378,179 383,179 387,179 392,179 397,179 401,179 406,179 410,179 415,179 420,179 424,179 429,179 433,179 438,179 443,179 447,179 452,179 456,179 461,179 466,179 470,179 475,179 479,179 484,180 489,180 493,180 498,180 502,180 507,180 512,180 516,180 521,180 525,180 530,180" fill="none" stroke="#9AAAB8" stroke-width="2.2"/><line x1="545" y1="50" x2="568" y2="50" stroke="#9AAAB8" stroke-width="2.4"/><text x="574" y="54" font-size="10" fill="#9AAAB8">StepLR (30 마다 ×0.1)</text><polyline points="70,35 75,35 79,35 84,35 88,36 93,36 98,36 102,37 107,37 111,38 116,39 121,39 125,40 130,41 134,42 139,43 144,44 148,45 153,46 157,48 162,49 167,50 171,52 176,53 180,55 185,56 190,58 194,60 199,61 203,63 208,65 213,67 217,69 222,71 226,73 231,75 236,77 240,79 245,81 249,83 254,85 259,87 263,89 268,92 272,94 277,96 282,98 286,101 291,103 295,105 300,108 305,110 309,112 314,114 318,117 323,119 328,121 332,123 337,126 341,128 346,130 351,132 355,134 360,136 364,138 369,140 374,142 378,144 383,146 387,148 392,150 397,152 401,154 406,155 410,157 415,159 420,160 424,162 429,163 433,165 438,166 443,167 447,169 452,170 456,171 461,172 466,173 470,174 475,175 479,176 484,176 489,177 493,178 498,178 502,179 507,179 512,179 516,180 521,180 525,180 530,180" fill="none" stroke="#3D4A8C" stroke-width="2.2"/><line x1="545" y1="74" x2="568" y2="74" stroke="#3D4A8C" stroke-width="2.4"/><text x="574" y="78" font-size="10" fill="#3D4A8C">CosineAnnealing</text><polyline points="70,180 75,166 79,151 84,137 88,122 93,108 98,93 102,79 107,64 111,50 116,35 121,35 125,35 130,35 134,36 139,36 144,37 148,37 153,38 157,39 162,39 167,40 171,41 176,42 180,43 185,45 190,46 194,47 199,49 203,50 208,52 213,54 217,55 222,57 226,59 231,61 236,63 240,65 245,67 249,69 254,71 259,73 263,76 268,78 272,80 277,83 282,85 286,88 291,90 295,92 300,95 305,97 309,100 314,102 318,105 323,108 328,110 332,113 337,115 341,118 346,120 351,123 355,125 360,127 364,130 369,132 374,135 378,137 383,139 387,142 392,144 397,146 401,148 406,150 410,152 415,154 420,156 424,158 429,160 433,161 438,163 443,165 447,166 452,168 456,169 461,170 466,172 470,173 475,174 479,175 484,176 489,176 493,177 498,178 502,178 507,179 512,179 516,180 521,180 525,180 530,180" fill="none" stroke="#1F8A4C" stroke-width="2.2"/><line x1="545" y1="98" x2="568" y2="98" stroke="#1F8A4C" stroke-width="2.4"/><text x="574" y="102" font-size="10" fill="#1F8A4C">워밍업 10 + 코사인</text><polyline points="70,174 75,174 79,173 84,171 88,168 93,165 98,161 102,156 107,151 111,146 116,139 121,133 125,126 130,119 134,112 139,105 144,97 148,90 153,83 157,76 162,70 167,64 171,58 176,53 180,48 185,44 190,41 194,38 199,37 203,35 208,35 213,35 217,35 222,36 226,36 231,37 236,38 240,39 245,40 249,41 254,42 259,44 263,45 268,47 272,49 277,51 282,53 286,55 291,57 295,60 300,62 305,65 309,68 314,70 318,73 323,76 328,79 332,82 337,85 341,88 346,91 351,94 355,98 360,101 364,104 369,107 374,111 378,114 383,117 387,120 392,124 397,127 401,130 406,133 410,136 415,139 420,142 424,145 429,147 433,150 438,153 443,155 447,157 452,160 456,162 461,164 466,166 470,168 475,170 479,171 484,173 489,174 493,175 498,176 502,177 507,178 512,179 516,179 521,180 525,180 530,180" fill="none" stroke="#D6455D" stroke-width="2.2"/><line x1="545" y1="122" x2="568" y2="122" stroke="#D6455D" stroke-width="2.4"/><text x="574" y="126" font-size="10" fill="#D6455D">OneCycle (배치 단위)</text>
<text x="70" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">0%</text><text x="185" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">25%</text><text x="300" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">50%</text><text x="415" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">75%</text><text x="530" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">100%</text><text x="300" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">학습 진행 → · 세로: 학습률 / 최대 학습률</text>
</svg>
<figcaption>주요 스케줄러의 학습률 곡선(실제 계산). 계단식은 갑자기 떨어지고, 코사인은 처음엔 천천히 끝에는 0 근처까지 부드럽게 줄인다. 워밍업은 초기 몇 %에서 학습률을 0 부터 올려 Adam 의 초기 불안정과 큰 기울기를 피한다. OneCycle 은 가로축이 "배치 수"로 정의되어 있어 에폭마다 step 을 부르면 이 곡선의 앞부분에서 멈춰 버린다.</figcaption>
</figure>

**호출 위치에 주의한다.**

```python
scheduler.step()                # 대부분 — 에폭 끝
scheduler.step(val_loss)        # ReduceLROnPlateau — 지표를 넘겨준다
scheduler.step()                # OneCycleLR — 배치마다 (에폭이 아님!)
```

> `OneCycleLR` 을 에폭마다 부르면 스케줄이 전혀 다르게 흘러간다. 문서에서 "per batch"인지 "per epoch"인지 항상 확인한다.

## 5. 검증 루프

```python
@torch.no_grad()
def validate(model, loader, criterion, device):
    model.eval()                              # ① Dropout/BN 전환
    total_loss, correct, n = 0.0, 0, 0
    for xb, yb in loader:
        xb, yb = xb.to(device), yb.to(device)
        logits = model(xb)
        total_loss += criterion(logits, yb).item() * xb.size(0)   # ② 배치 크기로 가중
        correct += (logits.argmax(1) == yb).sum().item()
        n += xb.size(0)
    return total_loss / n, correct / n
```

**세 가지 포인트**

1. **`@torch.no_grad()` 데코레이터** — 함수 전체에 적용되어 깔끔하다
2. **손실 평균을 낼 때 배치 크기로 가중** — 마지막 배치가 작으면 단순 평균은 틀린다
3. **`.item()` 으로 즉시 파이썬 값으로** — 텐서를 누적하면 메모리가 샌다

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="130" y="42" text-anchor="end" font-size="10.5" fill="#22303C">배치 1</text><rect x="140" y="28" width="128" height="20" fill="#3D4A8C" opacity="0.7"/><text x="274" y="42" font-size="10.5" fill="#22303C">32개 · 평균 손실 0.5</text><text x="130" y="70" text-anchor="end" font-size="10.5" fill="#22303C">배치 2</text><rect x="140" y="56" width="128" height="20" fill="#3D4A8C" opacity="0.7"/><text x="274" y="70" font-size="10.5" fill="#22303C">32개 · 평균 손실 0.52</text><text x="130" y="98" text-anchor="end" font-size="10.5" fill="#22303C">배치 3</text><rect x="140" y="84" width="128" height="20" fill="#3D4A8C" opacity="0.7"/><text x="274" y="98" font-size="10.5" fill="#22303C">32개 · 평균 손실 0.48</text><text x="130" y="126" text-anchor="end" font-size="10.5" fill="#22303C">배치 4 (나머지)</text><rect x="140" y="112" width="16" height="20" fill="#3D4A8C" opacity="0.7"/><text x="162" y="126" font-size="10.5" fill="#22303C">4개 · 평균 손실 2.1</text>
<g font-size="11"><text x="440" y="50" fill="#D6455D" font-weight="700">배치 평균의 평균</text><text x="440" y="68" fill="#22303C">(0.50+0.52+0.48+2.10)/4 = 0.900</text>
<text x="440" y="104" fill="#166B3A" font-weight="700">샘플 가중 평균 (정답)</text><text x="440" y="122" fill="#22303C">(32·0.50+32·0.52+32·0.48+4·2.10)/100</text><text x="440" y="140" fill="#22303C">= 0.564</text></g>
</svg>
<figcaption>검증 손실을 배치 평균의 평균으로 내면 틀리는 이유(예시 수치). 마지막 배치는 샘플이 4 개뿐인데 다른 배치와 같은 1/4 비중을 받아, 우연히 어려운 샘플 몇 개가 전체 지표를 크게 흔든다. 배치 손실에 배치 크기를 곱해 더한 뒤 전체 샘플 수로 나눠야 데이터셋 전체의 평균이 된다.</figcaption>
</figure>

## 6. 완성된 학습 스크립트

```python
best_val = float("inf")

for epoch in range(1, epochs + 1):
    model.train()
    running = 0.0
    for xb, yb in train_loader:
        xb, yb = xb.to(device, non_blocking=True), yb.to(device, non_blocking=True)

        optimizer.zero_grad(set_to_none=True)
        loss = criterion(model(xb), yb)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)   # 선택
        optimizer.step()

        running += loss.item() * xb.size(0)

    train_loss = running / len(train_loader.dataset)
    val_loss, val_acc = validate(model, val_loader, criterion, device)
    scheduler.step()

    print(f"[{epoch:03d}] train {train_loss:.4f} | val {val_loss:.4f} | acc {val_acc:.3f}")

    if val_loss < best_val:                                       # 조기 종료 / 최고 모델 저장
        best_val = val_loss
        torch.save(model.state_dict(), "best.pt")
```

## 7. 학습이 안 될 때 — 진단 순서

**첫 번째로 할 일은 항상 같다: 데이터 몇 개에 과적합시켜 본다.**

```python
xb, yb = next(iter(train_loader))
xb, yb = xb[:8].to(device), yb[:8].to(device)

for i in range(300):
    optimizer.zero_grad()
    loss = criterion(model(xb), yb)
    loss.backward()
    optimizer.step()
    if i % 50 == 0:
        print(i, loss.item())
```

**8개 샘플의 손실이 0 근처로 안 내려가면 모델·손실·데이터 파이프라인에 버그가 있는 것**이다. 하이퍼파라미터 문제가 아니다. 이 테스트를 통과하기 전에는 학습률을 만지지 마라.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="530" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<line x1="70" y1="42" x2="530" y2="42" stroke="#E1E7EC" stroke-dasharray="4 3"/><text x="526" y="37" text-anchor="end" font-size="10" fill="#5E6B78">ln 10 ≈ 2.30 (10 클래스 무작위 추측)</text>
<polyline points="70,42 72,45 73,49 75,52 76,55 78,58 79,61 81,64 82,67 84,70 85,72 87,75 88,78 90,80 91,83 93,85 95,87 96,90 98,92 99,94 101,96 102,98 104,100 105,102 107,104 108,106 110,108 111,110 113,111 114,113 116,115 118,116 119,118 121,119 122,121 124,122 125,124 127,125 128,127 130,128 131,129 133,130 134,132 136,133 137,134 139,135 141,136 142,137 144,138 145,139 147,140 148,141 150,142 151,143 153,144 154,145 156,146 157,147 159,148 160,148 162,149 164,150 165,151 167,151 168,152 170,153 171,153 173,154 174,155 176,155 177,156 179,156 180,157 182,158 183,158 185,159 187,159 188,160 190,160 191,161 193,161 194,162 196,162 197,163 199,163 200,163 202,164 203,164 205,165 206,165 208,165 210,166 211,166 213,166 214,167 216,167 217,167 219,168 220,168 222,168 223,169 225,169 226,169 228,169 229,170 231,170 233,170 234,170 236,171 237,171 239,171 240,171 242,171 243,172 245,172 246,172 248,172 249,172 251,173 252,173 254,173 256,173 257,173 259,174 260,174 262,174 263,174 265,174 266,174 268,174 269,175 271,175 272,175 274,175 275,175 277,175 279,175 280,175 282,175 283,176 285,176 286,176 288,176 289,176 291,176 292,176 294,176 295,176 297,176 298,177 300,177 302,177 303,177 305,177 306,177 308,177 309,177 311,177 312,177 314,177 315,177 317,177 318,177 320,178 321,178 323,178 325,178 326,178 328,178 329,178 331,178 332,178 334,178 335,178 337,178 338,178 340,178 341,178 343,178 344,178 346,178 348,178 349,178 351,178 352,178 354,179 355,179 357,179 358,179 360,179 361,179 363,179 364,179 366,179 367,179 369,179 371,179 372,179 374,179 375,179 377,179 378,179 380,179 381,179 383,179 384,179 386,179 387,179 389,179 390,179 392,179 394,179 395,179 397,179 398,179 400,179 401,179 403,179 404,179 406,179 407,179 409,179 410,179 412,179 413,179 415,179 417,179 418,179 420,179 421,179 423,179 424,179 426,179 427,179 429,179 430,179 432,180 433,180 435,180 436,180 438,180 440,180 441,180 443,180 444,180 446,180 447,180 449,180 450,180 452,180 453,180 455,180 456,180 458,180 459,180 461,180 463,180 464,180 466,180 467,180 469,180 470,180 472,180 473,180 475,180 476,180 478,180 479,180 481,180 482,180 484,180 486,180 487,180 489,180 490,180 492,180 493,180 495,180 496,180 498,180 499,180 501,180 502,180 504,180 505,180 507,180 509,180 510,180 512,180 513,180 515,180 516,180 518,180 519,180 521,180 522,180 524,180 525,180 527,180 528,180 530,180" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<polyline points="70,42 72,42 73,42 75,42 76,42 78,42 79,42 81,42 82,42 84,42 85,43 87,43 88,43 90,43 91,43 93,44 95,44 96,45 98,45 99,45 101,46 102,46 104,47 105,47 107,47 108,48 110,48 111,49 113,49 114,49 116,50 118,50 119,50 121,50 122,50 124,50 125,50 127,50 128,50 130,50 131,50 133,50 134,50 136,50 137,50 139,50 141,50 142,49 144,49 145,49 147,49 148,49 150,49 151,49 153,49 154,49 156,49 157,49 159,50 160,50 162,50 164,50 165,51 167,51 168,51 170,52 171,52 173,52 174,53 176,53 177,53 179,54 180,54 182,54 183,54 185,54 187,55 188,55 190,55 191,55 193,55 194,55 196,55 197,54 199,54 200,54 202,54 203,54 205,54 206,53 208,53 210,53 211,53 213,53 214,53 216,52 217,52 219,52 220,52 222,52 223,52 225,52 226,53 228,53 229,53 231,53 233,53 234,54 236,54 237,54 239,55 240,55 242,55 243,55 245,56 246,56 248,56 249,56 251,57 252,57 254,57 256,57 257,57 259,57 260,57 262,57 263,57 265,56 266,56 268,56 269,56 271,56 272,55 274,55 275,55 277,55 279,54 280,54 282,54 283,54 285,54 286,54 288,54 289,54 291,54 292,54 294,54 295,54 297,54 298,55 300,55 302,55 303,55 305,56 306,56 308,56 309,56 311,57 312,57 314,57 315,57 317,57 318,58 320,58 321,58 323,58 325,58 326,58 328,58 329,58 331,57 332,57 334,57 335,57 337,57 338,56 340,56 341,56 343,56 344,55 346,55 348,55 349,55 351,55 352,55 354,55 355,55 357,55 358,55 360,55 361,55 363,55 364,55 366,55 367,55 369,56 371,56 372,56 374,56 375,57 377,57 378,57 380,57 381,58 383,58 384,58 386,58 387,58 389,58 390,58 392,58 394,58 395,58 397,58 398,58 400,58 401,58 403,57 404,57 406,57 407,57 409,56 410,56 412,56 413,56 415,55 417,55 418,55 420,55 421,55 423,55 424,55 426,55 427,55 429,55 430,55 432,55 433,56 435,56 436,56 438,56 440,56 441,57 443,57 444,57 446,58 447,58 449,58 450,58 452,58 453,58 455,59 456,59 458,59 459,59 461,59 463,58 464,58 466,58 467,58 469,58 470,58 472,57 473,57 475,57 476,57 478,56 479,56 481,56 482,56 484,55 486,55 487,55 489,55 490,55 492,55 493,55 495,55 496,55 498,55 499,56 501,56 502,56 504,56 505,56 507,57 509,57 510,57 512,57 513,58 515,58 516,58 518,58 519,58 521,59 522,59 524,59 525,59 527,59 528,59 530,59" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<text x="254" y="161" font-size="11" font-weight="700" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">정상: 8 개를 외워 0 근처로</text><text x="300" y="81" font-size="11" font-weight="700" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">버그: 2 근처에서 정체 → 라벨·손실·zero_grad 점검</text>
<text x="300" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">같은 8 개 샘플로 300 스텝 반복 · 세로: 손실 (개념도)</text>
</svg>
<figcaption>8 개 샘플 과적합 테스트. 어떤 모델이든 샘플 8 개쯤은 외울 수 있어야 하므로, 손실이 0 근처로 떨어지지 않으면 학습률이 아니라 코드의 문제다(라벨이 입력과 어긋남, 이중 softmax, zero_grad 위치, 데이터 증강이 너무 강함 등). 출발점이 ln(클래스 수) 근처인지도 함께 확인한다 — 출발부터 다르면 출력 차원이나 라벨이 잘못된 것이다.</figcaption>
</figure>

| 증상 | 확인할 것 |
|---|---|
| 손실이 안 줄어듦 | 8개 과적합 테스트, lr, `zero_grad()` 위치 |
| 손실이 `nan` | lr 과다, `log(0)`, 0으로 나누기, `BCELoss` 사용 |
| 초기 손실이 이상 | 분류라면 $\ln(\text{클래스 수})$ 근처여야 정상 |
| train↓ val↑ | 과적합 — 증강, dropout, weight decay, 조기 종료 |
| 둘 다 정체 | 과소적합 — 모델 키우기, lr 올리기, 더 학습 |

> **초기 손실 검산**은 매우 강력하다. 10-클래스 분류의 초기 손실은 $\ln 10 \approx 2.30$ 이어야 한다. 처음부터 0.5거나 8.0이면 라벨이나 출력 차원이 잘못됐다는 뜻이다. 학습 시작 전 1초 만에 잡을 수 있는 버그다.

## 정리

- **zero_grad → forward → loss → backward → step**
- 모델은 **로짓**만 출력, softmax/sigmoid는 손실 함수에 맡긴다
- 정규화를 쓸 거면 **AdamW**
- 검증은 `model.eval()` + `no_grad()`, 손실은 **배치 크기로 가중 평균**
- 안 되면 **8개 샘플 과적합 테스트**와 **초기 손실 검산**부터
- 이중 softmax 는 로짓 [4,1,0.5] 의 정답 확률을 0.93 → 0.55 로 뭉개고, 100% 확신해도 손실이 **0.55 밑으로 못 간다**.
- 마지막 배치가 작으면 배치 평균의 평균(0.900)과 샘플 가중 평균(0.564)이 크게 다르다.
