---
id: pt-module
title: "nn.Module — 모델을 조립하고 저장하는 법"
level: core
minutes: 33
tags: ["nn.Module", "파라미터", "state_dict"]
prereq: [pt-autograd]
summary: "등록 규칙, train/eval, 초기화, 체크포인트"
---

> `nn.Module` 은 "파라미터를 자동으로 찾아주는 컨테이너"다. 이 자동 등록 규칙을 모르면 **파라미터가 학습되지 않는데 에러도 안 나는** 최악의 버그를 만든다.

## 1. 최소 구조

```python
import torch.nn as nn
import torch.nn.functional as F

class MLP(nn.Module):
    def __init__(self, in_dim, hidden, out_dim):
        super().__init__()                      # 반드시 첫 줄
        self.fc1 = nn.Linear(in_dim, hidden)
        self.fc2 = nn.Linear(hidden, out_dim)
        self.dropout = nn.Dropout(0.2)

    def forward(self, x):
        x = F.relu(self.fc1(x))
        x = self.dropout(x)
        return self.fc2(x)

model = MLP(784, 256, 10)
out = model(x)          # ○ __call__ → 훅 실행 후 forward 호출
out = model.forward(x)  # ✗ 훅을 건너뛴다 — 쓰지 말 것
```

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pm2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="50" width="90" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="65" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">model(x)</text><rect x="140" y="50" width="120" height="44" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="200" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">__call__</text><rect x="290" y="50" width="100" height="44" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="340" y="69" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">forward_pre</text><text x="340" y="84" text-anchor="middle" font-size="10" fill="#8B3DBE">훅들</text><rect x="420" y="50" width="90" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="465" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">forward(x)</text><rect x="540" y="50" width="120" height="44" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="600" y="69" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">forward 훅</text><text x="600" y="84" text-anchor="middle" font-size="10" fill="#8B3DBE">(+ backward 훅 등록)</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#pm2)"><path d="M110,72 H138"/><path d="M260,72 H288"/><path d="M390,72 H418"/><path d="M510,72 H538"/></g>
<path d="M60,94 V130 H465 V96" stroke="#D6455D" stroke-width="1.6" stroke-dasharray="5 3" fill="none" marker-end="url(#pm2)"/><text x="260" y="150" text-anchor="middle" font-size="10.5" fill="#D6455D">model.forward(x) — 훅을 모두 건너뛴다</text>
<text x="340" y="24" text-anchor="middle" font-size="10.5" fill="#5E6B78">프로파일러·양자화 관측·특징 추출 훅·일부 분산 학습 래퍼가 이 경로에 붙는다</text>
</svg>
<figcaption>model(x) 와 model.forward(x) 의 차이. 모듈을 함수처럼 부르면 __call__ 이 등록된 훅을 forward 앞뒤로 실행한다. forward 를 직접 부르면 결과 숫자는 같아도 훅이 실행되지 않아, 훅으로 동작하는 도구들이 조용히 아무것도 하지 않는다.</figcaption>
</figure>

> **`super().__init__()` 을 빼먹으면** 내부 딕셔너리가 초기화되지 않아 `cannot assign module before Module.__init__() call` 에러가 난다. 반대로 모델을 `model.forward(x)` 로 직접 부르면 forward/backward 훅이 실행되지 않는다. 훅에 의존하는 라이브러리(프로파일러, 양자화, 일부 시각화)가 조용히 동작하지 않는다.

## 2. 등록 규칙 — 리스트에 담으면 안 된다

`nn.Module` 은 `__setattr__` 을 가로채서 `nn.Module`, `nn.Parameter` 타입의 속성만 자동 등록한다. **파이썬 리스트/딕셔너리에 담으면 등록되지 않는다.**

```python
# ✗ 학습되지 않는다 — 에러도 없다
self.layers = [nn.Linear(10, 10) for _ in range(3)]

# ○
self.layers = nn.ModuleList([nn.Linear(10, 10) for _ in range(3)])
self.heads  = nn.ModuleDict({"cls": nn.Linear(10, 2), "reg": nn.Linear(10, 1)})
self.block  = nn.Sequential(nn.Linear(10, 20), nn.ReLU(), nn.Linear(20, 10))
```

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pm1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="90" width="140" height="56" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="90" y="115" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">self.xxx = 값</text><text x="90" y="130" text-anchor="middle" font-size="10" fill="#22303C">__setattr__ 가로챔</text>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#pm1)"><path d="M160,104 L238,50"/><path d="M160,114 L238,104"/><path d="M160,124 L238,158"/><path d="M160,136 L238,210"/></g>
<rect x="240" y="28" width="210" height="44" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="250" y="46" font-size="10.5" fill="#3D4A8C">nn.Module (Linear, ModuleList…)</text><text x="250" y="63" font-size="11.5" font-weight="700" font-family="monospace" fill="#3D4A8C">→ _modules</text><rect x="240" y="82" width="210" height="44" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="250" y="100" font-size="10.5" fill="#1F8A4C">nn.Parameter</text><text x="250" y="117" font-size="11.5" font-weight="700" font-family="monospace" fill="#1F8A4C">→ _parameters</text><rect x="240" y="136" width="210" height="44" rx="6" fill="#FBF7EE" stroke="#B7791F"/><text x="250" y="154" font-size="10.5" fill="#B7791F">register_buffer(...)</text><text x="250" y="171" font-size="11.5" font-weight="700" font-family="monospace" fill="#B7791F">→ _buffers</text>
<rect x="240" y="190" width="210" height="44" rx="6" fill="#FDF1F3" stroke="#D6455D" stroke-dasharray="5 3"/><text x="250" y="208" font-size="10.5" fill="#D6455D">파이썬 list / dict / 평범한 텐서</text><text x="250" y="225" font-size="11" font-weight="700" fill="#D6455D">→ 일반 속성 (모듈은 모름)</text>
<g font-size="10.5" fill="#22303C"><text x="470" y="48">.children() · .apply() 대상</text><text x="470" y="102">.parameters() → 옵티마이저</text><text x="470" y="156">state_dict 저장 · .to() 이동</text>
<text x="470" y="200" fill="#D6455D">parameters() 에 안 나옴</text><text x="470" y="216" fill="#D6455D">.to(device) 도 안 따라감</text><text x="470" y="232" fill="#D6455D">— 에러는 없다</text></g>
</svg>
<figcaption>nn.Module 이 속성을 분류하는 방식. 속성에 값을 대입하면 __setattr__ 이 타입을 보고 세 개의 내부 사전 중 하나에 넣는다. parameters(), state_dict(), .to() 는 전부 이 사전만 뒤지므로, 파이썬 리스트에 담은 레이어나 평범한 텐서 속성은 모델의 일부로 인식되지 않는다. 옵티마이저가 그 레이어를 모르니 학습되지 않는데, 에러는 나지 않는다.</figcaption>
</figure>

`ModuleList` 와 `Sequential` 의 차이:

| | forward | 용도 |
|---|---|---|
| `nn.Sequential` | **자동** — 순서대로 통과 | 단순 직렬 연결 |
| `nn.ModuleList` | **없음** — 직접 순회해야 함 | 스킵 연결, 조건부 경로 |

```python
def forward(self, x):
    for layer in self.layers:       # ModuleList 는 이렇게
        x = F.relu(layer(x)) + x    # 잔차 연결
    return x
```

**확인 방법**: 파라미터가 실제로 등록됐는지 세어 본다.

```python
n = sum(p.numel() for p in model.parameters())
print(f"학습 파라미터: {n:,}")
```

숫자가 예상보다 작으면 리스트에 담은 레이어가 있다는 뜻이다.

## 3. Parameter vs Buffer

| | 학습되나 | `state_dict` 에 포함 | `.to(device)` 따라감 |
|---|---|---|---|
| `nn.Parameter` | **예** | 예 | 예 |
| `register_buffer` | 아니오 | **예** | 예 |
| 평범한 텐서 속성 | 아니오 | **아니오** | **아니오** |

```python
class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.w = nn.Parameter(torch.randn(10))            # 학습됨
        self.register_buffer("running_mean", torch.zeros(10))  # 학습 안 되지만 저장됨
        self.scale = torch.tensor(2.0)                    # ✗ GPU 로 안 따라감!
```

> **평범한 텐서를 속성으로 두면 `model.to("cuda")` 를 해도 CPU에 남는다.** 그리고 forward에서 GPU 텐서와 만나 device 불일치 에러가 난다. 학습은 안 하지만 모델의 일부인 상수(정규화 통계, 위치 인코딩, 마스크)는 반드시 **`register_buffer`** 로 등록한다.

## 4. train() / eval() — 무엇이 바뀌는가

```python
model.train()   # 학습 모드
model.eval()    # 평가 모드
```

바뀌는 것은 **딱 두 종류의 레이어**뿐이다.

| 레이어 | train() | eval() |
|---|---|---|
| **Dropout** | 무작위로 뉴런을 끈다 | **아무것도 안 한다** (통과) |
| **BatchNorm** | 배치 통계 사용 + 이동평균 갱신 | **저장된 이동평균 사용** |

나머지(Linear, Conv, ReLU 등)는 모드와 무관하다.

> 흔한 증상: "학습 손실은 낮은데 검증 성능이 이상하게 나쁘다." → **`model.eval()` 을 안 불렀다.** 반대로 "검증 후 학습이 갑자기 나빠진다" → 검증 뒤 **`model.train()` 으로 되돌리는 걸 잊었다.** 두 번째가 더 찾기 어렵다.

BatchNorm은 배치가 작으면 통계가 불안정하다. 배치 크기가 8 이하라면 **`nn.GroupNorm`** 이나 `nn.LayerNorm` 을 고려한다.

## 5. 가중치 초기화

PyTorch의 기본 초기화는 대부분 무난하지만, 직접 설정해야 할 때가 있다.

```python
def init_weights(m):
    if isinstance(m, nn.Linear):
        nn.init.kaiming_normal_(m.weight, nonlinearity="relu")
        if m.bias is not None:
            nn.init.zeros_(m.bias)
    elif isinstance(m, nn.Conv2d):
        nn.init.kaiming_normal_(m.weight, mode="fan_out", nonlinearity="relu")

model.apply(init_weights)     # 모든 하위 모듈에 재귀 적용
```

| 초기화 | 언제 |
|---|---|
| `kaiming_*` (He) | **ReLU 계열** 활성함수 |
| `xavier_*` (Glorot) | tanh, sigmoid |
| `zeros_` | 편향(bias) |
| `ones_` | 정규화 레이어의 gamma |

$$\text{He}: \; \sigma = \sqrt{\frac{2}{n_{\text{in}}}}, \qquad \text{Xavier}: \; \sigma = \sqrt{\frac{2}{n_{\text{in}} + n_{\text{out}}}}$$

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="80" y1="180" x2="520" y2="180" stroke="#9AAAB8"/><line x1="80" y1="30" x2="80" y2="180" stroke="#9AAAB8"/>
<line x1="80" y1="180" x2="520" y2="180" stroke="#F4F7F9"/><text x="74" y="184" text-anchor="end" font-size="10" fill="#5E6B78">1e-12</text><line x1="80" y1="134" x2="520" y2="134" stroke="#F4F7F9"/><text x="74" y="138" text-anchor="end" font-size="10" fill="#5E6B78">1e-8</text><line x1="80" y1="88" x2="520" y2="88" stroke="#F4F7F9"/><text x="74" y="92" text-anchor="end" font-size="10" fill="#5E6B78">1e-4</text><line x1="80" y1="42" x2="520" y2="42" stroke="#F4F7F9"/><text x="74" y="46" text-anchor="end" font-size="10" fill="#5E6B78">1e0</text>
<polyline points="80,51 120,60 160,69 200,78 240,87 280,97 320,106 360,116 400,125 440,133 480,143 520,152" fill="none" stroke="#D6455D" stroke-width="2.4"/><circle cx="80" cy="51" r="2.5" fill="#D6455D"/><circle cx="120" cy="60" r="2.5" fill="#D6455D"/><circle cx="160" cy="69" r="2.5" fill="#D6455D"/><circle cx="200" cy="78" r="2.5" fill="#D6455D"/><circle cx="240" cy="87" r="2.5" fill="#D6455D"/><circle cx="280" cy="97" r="2.5" fill="#D6455D"/><circle cx="320" cy="106" r="2.5" fill="#D6455D"/><circle cx="360" cy="116" r="2.5" fill="#D6455D"/><circle cx="400" cy="125" r="2.5" fill="#D6455D"/><circle cx="440" cy="133" r="2.5" fill="#D6455D"/><circle cx="480" cy="143" r="2.5" fill="#D6455D"/><circle cx="520" cy="152" r="2.5" fill="#D6455D"/><text x="530" y="156" font-size="10.5" font-weight="700" fill="#D6455D">N(0, 0.01²) · 3e-10</text><polyline points="80,43 120,45 160,46 200,48 240,50 280,52 320,55 360,57 400,59 440,61 480,62 520,64" fill="none" stroke="#B7791F" stroke-width="2.4"/><circle cx="80" cy="43" r="2.5" fill="#B7791F"/><circle cx="120" cy="45" r="2.5" fill="#B7791F"/><circle cx="160" cy="46" r="2.5" fill="#B7791F"/><circle cx="200" cy="48" r="2.5" fill="#B7791F"/><circle cx="240" cy="50" r="2.5" fill="#B7791F"/><circle cx="280" cy="52" r="2.5" fill="#B7791F"/><circle cx="320" cy="55" r="2.5" fill="#B7791F"/><circle cx="360" cy="57" r="2.5" fill="#B7791F"/><circle cx="400" cy="59" r="2.5" fill="#B7791F"/><circle cx="440" cy="61" r="2.5" fill="#B7791F"/><circle cx="480" cy="62" r="2.5" fill="#B7791F"/><circle cx="520" cy="64" r="2.5" fill="#B7791F"/><text x="530" y="68" font-size="10.5" font-weight="700" fill="#B7791F">Xavier √(2/(n_in+n_out)) · 1e-2</text><polyline points="80,42 120,42 160,41 200,43 240,42 280,42 320,43 360,43 400,44 440,45 480,44 520,43" fill="none" stroke="#1F8A4C" stroke-width="2.4"/><circle cx="80" cy="42" r="2.5" fill="#1F8A4C"/><circle cx="120" cy="42" r="2.5" fill="#1F8A4C"/><circle cx="160" cy="41" r="2.5" fill="#1F8A4C"/><circle cx="200" cy="43" r="2.5" fill="#1F8A4C"/><circle cx="240" cy="42" r="2.5" fill="#1F8A4C"/><circle cx="280" cy="42" r="2.5" fill="#1F8A4C"/><circle cx="320" cy="43" r="2.5" fill="#1F8A4C"/><circle cx="360" cy="43" r="2.5" fill="#1F8A4C"/><circle cx="400" cy="44" r="2.5" fill="#1F8A4C"/><circle cx="440" cy="45" r="2.5" fill="#1F8A4C"/><circle cx="480" cy="44" r="2.5" fill="#1F8A4C"/><circle cx="520" cy="43" r="2.5" fill="#1F8A4C"/><text x="530" y="47" font-size="10.5" font-weight="700" fill="#1F8A4C">He √(2/n_in) · 7e-1</text>
<text x="80" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">1</text><text x="200" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">4</text><text x="360" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">8</text><text x="520" y="196" text-anchor="middle" font-size="10" fill="#5E6B78">12</text><text x="300" y="214" text-anchor="middle" font-size="10.5" fill="#5E6B78">층 (Linear 512 → ReLU, 12 층 실제 시뮬레이션) · 세로: 활성값 표준편차 (로그)</text>
</svg>
<figcaption>초기화 스케일이 깊이에 따라 신호를 어떻게 바꾸는지 직접 계산한 결과. ReLU 는 절반을 0 으로 만들어 층마다 분산을 반으로 줄이므로, Xavier 로 초기화하면 신호가 층마다 약 1/√2 배씩 작아지고, 작은 고정 표준편차는 몇 층 만에 사실상 0 이 된다. He 초기화는 가중치 분산을 2/n_in 으로 키워 이 손실을 정확히 보상하므로 12 층 뒤에도 크기가 유지된다.</figcaption>
</figure>

ReLU는 입력의 절반을 0으로 만들기 때문에 분산을 2배로 키워 보상한다는 것이 He 초기화의 논리다.

## 6. 저장과 불러오기

**모델 전체를 pickle 하지 말고 `state_dict` 만 저장한다.**

```python
# ○ 권장
torch.save(model.state_dict(), "model.pt")

model = MLP(784, 256, 10)          # 구조는 코드로 다시 만들고
model.load_state_dict(torch.load("model.pt", map_location="cpu"))

# ✗ 비권장 — 클래스 경로/버전에 묶인다
torch.save(model, "model.pt")
```

`torch.save(model, ...)` 은 클래스 정의 위치까지 pickle에 박아 넣기 때문에, 파일을 옮기거나 리팩터링하면 로드가 깨진다. **`state_dict` 는 그냥 텐서 딕셔너리**라 안전하다.

> `map_location="cpu"` 를 습관화하자. GPU에서 저장한 체크포인트를 GPU 없는 머신에서 열면 에러가 난다. 그리고 최신 PyTorch에서는 보안상 **`weights_only=True`** 를 권장한다: `torch.load(path, map_location="cpu", weights_only=True)`.

### 학습 재개용 체크포인트

모델만 저장하면 학습을 이어갈 수 없다. 옵티마이저 상태(Adam의 모멘텀 등)까지 저장해야 한다.

```python
torch.save({
    "epoch": epoch,
    "model": model.state_dict(),
    "optimizer": optimizer.state_dict(),
    "scheduler": scheduler.state_dict(),
    "best_val": best_val,
}, "ckpt.pt")

ckpt = torch.load("ckpt.pt", map_location=device)
model.load_state_dict(ckpt["model"])
optimizer.load_state_dict(ckpt["optimizer"])
start_epoch = ckpt["epoch"] + 1
```

### 부분 로드

구조가 조금 달라졌을 때 (예: 분류 헤드만 교체) `strict=False` 를 쓴다.

```python
missing, unexpected = model.load_state_dict(sd, strict=False)
print("없는 키:", missing)        # 새로 만들어진 레이어
print("남는 키:", unexpected)     # 버려진 레이어
```

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="150" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">체크포인트 키</text><text x="520" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">현재 모델의 키</text>
<rect x="40" y="32" width="220" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="50" y="48" font-size="10.5" font-family="monospace" fill="#22303C">backbone.conv1.weight</text><rect x="40" y="62" width="220" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="50" y="78" font-size="10.5" font-family="monospace" fill="#22303C">backbone.bn1.weight</text><rect x="40" y="92" width="220" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="50" y="108" font-size="10.5" font-family="monospace" fill="#22303C">backbone.bn1.running_mean</text><rect x="40" y="122" width="220" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="50" y="138" font-size="10.5" font-family="monospace" fill="#22303C">fc.weight</text><rect x="40" y="152" width="220" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="50" y="168" font-size="10.5" font-family="monospace" fill="#22303C">fc.bias</text>
<rect x="420" y="32" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="430" y="48" font-size="10.5" font-family="monospace" fill="#22303C">conv1.weight</text><rect x="420" y="62" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="430" y="78" font-size="10.5" font-family="monospace" fill="#22303C">bn1.weight</text><rect x="420" y="92" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="430" y="108" font-size="10.5" font-family="monospace" fill="#22303C">bn1.running_mean</text><rect x="420" y="122" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="430" y="138" font-size="10.5" font-family="monospace" fill="#22303C">head.weight</text><rect x="420" y="152" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="430" y="168" font-size="10.5" font-family="monospace" fill="#22303C">head.bias</text>
<text x="340" y="96" text-anchor="middle" font-size="22" fill="#D6455D">≠</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#D6455D">strict=False: unexpected 5 개 · missing 5 개 → 아무것도 로드되지 않았는데 에러 없음</text>
<text x="340" y="214" text-anchor="middle" font-size="10.5" fill="#166B3A">해결: {k.removeprefix("backbone."): v ...} 로 키를 맞추고, 반환된 missing/unexpected 를 반드시 출력</text>
</svg>
<figcaption>state_dict 는 "점으로 이은 속성 경로 → 텐서" 사전이다. 모델을 한 겹 감싸기만 해도(backbone.) 모든 키 앞에 접두어가 붙어 이름이 어긋난다. strict=True 면 바로 에러가 나지만, strict=False 로 넘기면 일치하는 키가 하나도 없어도 조용히 통과해 무작위 초기화 모델로 학습·평가하게 된다. DataParallel 의 "module." 접두어도 같은 함정이다.</figcaption>
</figure>

> **`strict=False` 를 쓸 때는 반환값을 반드시 출력해서 확인하라.** 오타 하나로 백본 전체가 로드되지 않았는데 조용히 넘어가는 사고가 흔하다.

## 7. 모델 훑어보기

```python
print(model)                          # 구조 트리
for n, p in model.named_parameters():
    print(f"{n:40s} {tuple(p.shape)}  {p.requires_grad}")

sum(p.numel() for p in model.parameters() if p.requires_grad)   # 학습 파라미터 수
```

`torchinfo` 를 쓰면 shape과 파라미터 수를 표로 보여준다.

```python
from torchinfo import summary
summary(model, input_size=(1, 3, 224, 224))
```

## 정리

- 레이어는 **`ModuleList`/`ModuleDict`/`Sequential`** 에 담는다 — 파이썬 리스트는 등록 안 됨
- 학습 안 하는 상수는 **`register_buffer`**
- `train()`/`eval()` 이 바꾸는 건 **Dropout과 BatchNorm뿐**
- 저장은 **`state_dict`**, 재개하려면 옵티마이저 상태까지
- `strict=False` 를 쓰면 **반환된 missing/unexpected 를 확인**한다
- 12층 ReLU 시뮬레이션: N(0, 0.01²) 는 활성값이 $10^{-10}$ 까지, Xavier 는 층마다 약 1/√2 로 줄고, **He 는 크기를 유지**한다.
- 감싼 모델(`backbone.`·`module.`)의 키 접두어 불일치는 `strict=False` 에서 **조용히 전부 누락**된다.
