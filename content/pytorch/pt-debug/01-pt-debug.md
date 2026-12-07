---
id: pt-debug
title: "디버깅 — 에러 메시지에서 원인까지"
level: advanced
minutes: 31
tags: ["디버깅", "OOM", "에러"]
prereq: [pt-training-loop]
summary: "자주 나오는 에러 10개와 즉시 해결법"
---

> PyTorch 에러 메시지는 생각보다 친절하다. 다만 **어디를 봐야 하는지**를 알아야 한다. 이 장은 실무에서 반복적으로 만나는 에러를 원인별로 정리한다.

## 1. shape 불일치

```
RuntimeError: mat1 and mat2 shapes cannot be multiplied (32x2048 and 512x10)
```

**읽는 법**: 앞의 `32x2048` 이 실제 입력, 뒤의 `512x10` 이 Linear의 `(in_features, out_features)` 다. 즉 **입력이 2048인데 레이어는 512를 기대**한다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pg1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="20" width="640" height="34" rx="6" fill="#22303C"/><text x="34" y="42" font-size="11.5" font-family="monospace" fill="#F4F7F9">mat1 and mat2 shapes cannot be multiplied (<tspan fill="#F0C58A">32</tspan>x<tspan fill="#F09AAA">2048</tspan> and <tspan fill="#9FD3B3">512</tspan>x10)</text>
<g stroke="#5E6B78" stroke-width="1.3" fill="none" marker-end="url(#pg1)"><path d="M345,58 L320,82"/><path d="M372,58 L460,82"/><path d="M430,58 L595,82"/></g>
<rect x="250" y="84" width="140" height="46" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="320" y="104" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">32 = 배치 크기</text><text x="320" y="119" text-anchor="middle" font-size="10" fill="#8A4B12">신경 쓰지 않아도 됨</text><rect x="400" y="84" width="120" height="46" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="460" y="104" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">2048 = 실제 입력</text><text x="460" y="119" text-anchor="middle" font-size="10" fill="#D6455D">flatten 결과</text><rect x="530" y="84" width="130" height="46" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="595" y="104" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">512 = Linear 기대</text><text x="595" y="119" text-anchor="middle" font-size="10" fill="#166B3A">in_features</text>
<text x="20" y="160" font-size="11" fill="#22303C">빨강 ≠ 초록 → nn.Linear(2048, 10) 로 고치거나, AdaptiveAvgPool2d 로 앞단 크기를 고정</text>
<text x="20" y="184" font-size="10.5" fill="#5E6B78">규칙: mat1 의 두 번째 숫자와 mat2 의 첫 번째 숫자가 같아야 행렬곱이 된다</text>
</svg>
<figcaption>shape 에러 메시지 읽는 법. 행렬곱 (a×b)·(c×d) 는 b = c 일 때만 정의되므로, 메시지의 안쪽 두 숫자를 비교하면 된다. mat1 은 실제로 들어온 입력(배치 × 특징), mat2 는 Linear 가 가진 가중치의 전치(in × out)다. 2048 은 보통 "Conv 출력을 펼친 크기를 잘못 계산했다"는 신호다.</figcaption>
</figure>

해결: `nn.Linear(2048, 10)` 으로 고치거나, 애초에 `AdaptiveAvgPool2d` 를 써서 차원을 고정한다.

```
RuntimeError: Expected 4-dimensional input for 4-dimensional weight [64,3,3,3], but got 3-dimensional input
```

배치 차원 누락. `x.unsqueeze(0)`.

## 2. dtype 불일치

```
RuntimeError: expected scalar type Long but found Float
RuntimeError: expected scalar type Float but found Long
```

| 상황 | 해결 |
|---|---|
| `CrossEntropyLoss` 타깃이 float | `y.long()` |
| 모델 입력이 long | `x.float()` |
| `BCEWithLogitsLoss` 타깃이 long | `y.float()` |

**분류 라벨은 `long`, 그 외 대부분은 `float32`** 를 기억하면 90%는 해결된다.

## 3. device 불일치

```
RuntimeError: Expected all tensors to be on the same device,
but found at least two devices, cuda:0 and cpu!
```

체크리스트를 순서대로:

1. `model.to(device)` 를 불렀나
2. `xb, yb = xb.to(device), yb.to(device)` — **라벨도 옮겼나**
3. `forward` 안에서 `torch.zeros(...)` 같은 새 텐서를 만들었나 → `torch.zeros_like(x)` 또는 `device=x.device`
4. 상수 텐서를 `register_buffer` 대신 평범한 속성으로 뒀나

```python
# ✗ CPU 에 생성됨
mask = torch.triu(torch.ones(L, L), diagonal=1)

# ○
mask = torch.triu(torch.ones(L, L, device=x.device), diagonal=1)
```

## 4. OOM (메모리 부족)

```
torch.cuda.OutOfMemoryError: CUDA out of memory. Tried to allocate 2.00 GiB
```

**진단 순서**

| 확인 | 방법 |
|---|---|
| 검증에 `no_grad` 있나 | **가장 흔한 원인** — 그래프가 계속 쌓인다 |
| 손실을 텐서째 누적하나 | `total += loss` → `total += loss.item()` |
| 배치가 큰가 | 줄이고 기울기 누적으로 보상 |
| 시퀀스가 긴가 | 어텐션은 길이의 제곱으로 메모리를 쓴다 |

```python
# ✗ 에폭마다 메모리가 늘어난다
history.append(loss)

# ○
history.append(loss.item())
```

**메모리 확인**

```python
print(torch.cuda.memory_allocated() / 1e9, "GB")     # 실제 텐서
print(torch.cuda.max_memory_allocated() / 1e9, "GB") # 최대 사용량
torch.cuda.empty_cache()      # 캐시 반환 (실제 메모리는 안 줄어듦)
```

> **`empty_cache()` 는 OOM 해결책이 아니다.** PyTorch가 재사용하려고 잡아둔 캐시를 OS에 돌려줄 뿐, 실제 사용 중인 텐서는 그대로다. 다른 프로세스와 GPU를 공유할 때만 의미가 있다. OOM이 나면 원인을 찾아라.

<figure>
<svg width="680" viewBox="0 0 680 190" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="140" y="51" text-anchor="end" font-size="11" fill="#22303C">학습 중</text><rect x="150" y="36" width="448" height="22" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="150" y="36" width="336" height="22" fill="#FBF7EE" stroke="#B7791F"/><rect x="150" y="36" width="224" height="22" fill="#3D4A8C" opacity="0.75"/><text x="156" y="51" font-size="10" fill="#FFF">allocated 8 GB</text><text x="492" y="51" font-size="10" fill="#8A4B12">reserved 12 GB</text><text x="140" y="95" text-anchor="end" font-size="11" fill="#22303C">텐서 삭제 후</text><rect x="150" y="80" width="448" height="22" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="150" y="80" width="336" height="22" fill="#FBF7EE" stroke="#B7791F"/><rect x="150" y="80" width="84" height="22" fill="#3D4A8C" opacity="0.75"/><text x="156" y="95" font-size="10" fill="#FFF">allocated 3 GB</text><text x="492" y="95" font-size="10" fill="#8A4B12">reserved 12 GB</text><text x="140" y="139" text-anchor="end" font-size="11" fill="#22303C">empty_cache() 후</text><rect x="150" y="124" width="448" height="22" fill="#F4F7F9" stroke="#C9D3DD"/><rect x="150" y="124" width="84" height="22" fill="#FBF7EE" stroke="#B7791F"/><rect x="150" y="124" width="84" height="22" fill="#3D4A8C" opacity="0.75"/><text x="156" y="139" font-size="10" fill="#FFF">allocated 3 GB</text><text x="240" y="139" font-size="10" fill="#8A4B12">reserved 3 GB</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#5E6B78">회색 = GPU 16 GB · 파랑 = 텐서가 실제 사용 · 주황 = PyTorch 캐싱 할당자가 잡아 둔 양 (예시)</text>
</svg>
<figcaption>memory_allocated 와 memory_reserved 의 차이. 텐서를 지워도 PyTorch 는 그 메모리를 OS 에 돌려주지 않고 다음 할당을 위해 캐시로 잡아 둔다(nvidia-smi 에는 여전히 사용 중으로 보인다). empty_cache 는 이 캐시만 반납할 뿐 살아 있는 텐서는 그대로라, 같은 프로세스의 OOM 을 해결하지 못한다.</figcaption>
</figure>

**절약 기법**

```python
# ① 혼합정밀도 — 메모리 절반, 속도 향상
scaler = torch.amp.GradScaler("cuda")
for xb, yb in loader:
    optimizer.zero_grad(set_to_none=True)
    with torch.amp.autocast("cuda", dtype=torch.float16):
        loss = criterion(model(xb), yb)
    scaler.scale(loss).backward()
    scaler.step(optimizer)
    scaler.update()

# ② 그래디언트 체크포인팅 — 메모리↓ 연산↑
from torch.utils.checkpoint import checkpoint
x = checkpoint(self.heavy_block, x, use_reentrant=False)
```

`GradScaler` 가 필요한 이유: float16은 표현 범위가 좁아 작은 기울기가 0으로 언더플로된다. 손실에 큰 수를 곱해 기울기를 키운 뒤, 갱신 직전에 되돌린다. **bfloat16을 쓰면 범위가 넓어서 스케일러가 필요 없다** (최신 GPU 한정).

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="90" x2="610" y2="90" stroke="#9AAAB8" stroke-width="2"/>
<line x1="70" y1="86" x2="70" y2="94" stroke="#9AAAB8"/><text x="70" y="108" text-anchor="middle" font-size="10" fill="#5E6B78">1e-30</text><line x1="160" y1="86" x2="160" y2="94" stroke="#9AAAB8"/><text x="160" y="108" text-anchor="middle" font-size="10" fill="#5E6B78">1e-24</text><line x1="250" y1="86" x2="250" y2="94" stroke="#9AAAB8"/><text x="250" y="108" text-anchor="middle" font-size="10" fill="#5E6B78">1e-18</text><line x1="340" y1="86" x2="340" y2="94" stroke="#9AAAB8"/><text x="340" y="108" text-anchor="middle" font-size="10" fill="#5E6B78">1e-12</text><line x1="430" y1="86" x2="430" y2="94" stroke="#9AAAB8"/><text x="430" y="108" text-anchor="middle" font-size="10" fill="#5E6B78">1e-6</text><line x1="520" y1="86" x2="520" y2="94" stroke="#9AAAB8"/><text x="520" y="108" text-anchor="middle" font-size="10" fill="#5E6B78">1e0</text><line x1="580" y1="86" x2="580" y2="94" stroke="#9AAAB8"/><text x="580" y="108" text-anchor="middle" font-size="10" fill="#5E6B78">1e4</text>
<rect x="70" y="70" width="333" height="16" fill="#FDF1F3" stroke="#D6455D" stroke-dasharray="4 3"/><text x="236.5" y="82" text-anchor="middle" font-size="10" fill="#D6455D">float16 로는 0 (언더플로)</text>
<rect x="403" y="70" width="189" height="16" fill="#E7F5EC" stroke="#1F8A4C"/><text x="497.5" y="82" text-anchor="middle" font-size="10" fill="#166B3A">float16 표현 가능 (≈6e−8 ~ 65,504)</text>
<circle cx="370" cy="140" r="5" fill="#D6455D"/><circle cx="442" cy="170" r="5" fill="#1F8A4C"/><path d="M370,145 L442,165" stroke="#9AAAB8" stroke-dasharray="3 2"/><circle cx="385" cy="140" r="5" fill="#D6455D"/><circle cx="457" cy="170" r="5" fill="#1F8A4C"/><path d="M385,145 L457,165" stroke="#9AAAB8" stroke-dasharray="3 2"/><circle cx="393" cy="140" r="5" fill="#D6455D"/><circle cx="465" cy="170" r="5" fill="#1F8A4C"/><path d="M393,145 L465,165" stroke="#9AAAB8" stroke-dasharray="3 2"/>
<text x="362" y="144" text-anchor="end" font-size="10.5" fill="#D6455D">작은 기울기들</text><text x="470" y="174" font-size="10.5" fill="#166B3A">× 65,536 (2¹⁶) 하면 표현 범위 안</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">scaler.scale(loss).backward() 로 키워 계산 → step 직전 unscale · inf 가 나오면 그 스텝을 건너뛰고 배율을 줄인다</text>
</svg>
<figcaption>GradScaler 가 하는 일. float16 은 약 6×10⁻⁸ 보다 작은 수를 0 으로 만들어, 깊은 망의 작은 기울기가 통째로 사라질 수 있다. 손실에 큰 수(기본 2¹⁶)를 곱해 역전파하면 모든 기울기가 같은 배율로 커져 표현 범위 안으로 들어오고, 옵티마이저가 쓰기 전에 다시 나눠 원래 크기로 되돌린다. bfloat16 은 지수 범위가 float32 와 같아 이 과정이 필요 없다.</figcaption>
</figure>

## 5. nan / inf

```python
if not torch.isfinite(loss):
    print("nan 발생!")
    breakpoint()
```

| 원인 | 해결 |
|---|---|
| 학습률 과다 | 10배 낮춰본다 — **가장 흔하다** |
| `log(0)` | `torch.log(x + 1e-8)`, 또는 `BCEWithLogitsLoss` 사용 |
| 0으로 나누기 | 분모에 `eps` 추가 |
| 기울기 폭발 | `clip_grad_norm_(params, 1.0)` |
| 데이터에 nan | `torch.isnan(xb).any()` 로 확인 |

**어디서 처음 nan이 나오는지 찾기**

```python
torch.autograd.set_detect_anomaly(True)    # 디버깅 중에만! 매우 느리다
```

역전파 중 nan이 나온 연산의 **순전파 스택트레이스**를 보여준다. 원인 지점을 정확히 짚어주지만 학습 속도가 몇 배 느려지므로 문제 재현 후에만 켠다.

## 6. 학습이 안 되는데 에러도 없다

에러 없이 손실이 정체되는 경우가 가장 어렵다. **순서대로 확인한다.**

**① 초기 손실 검산** — 10-클래스 분류라면 $\ln 10 \approx 2.30$

```python
print(criterion(model(xb), yb).item())   # 2.30 근처여야 정상
```

크게 벗어나면 라벨 인코딩이나 출력 차원이 틀렸다.

**② 8개 샘플 과적합 테스트**

```python
xb, yb = next(iter(loader))
xb, yb = xb[:8].to(device), yb[:8].to(device)
for i in range(300):
    optimizer.zero_grad(); loss = criterion(model(xb), yb)
    loss.backward(); optimizer.step()
print(loss.item())    # 0 에 가까워야 정상
```

**안 내려가면 하이퍼파라미터 문제가 아니라 버그다.**

**③ 기울기 노름 확인**

```python
for n, p in model.named_parameters():
    if p.grad is None:
        print(f"{n}: None")          # 그래프 끊김
    elif p.grad.norm() < 1e-7:
        print(f"{n}: 죽음 {p.grad.norm():.2e}")
```

**④ 조용한 브로드캐스팅**

```python
print(pred.shape, yb.shape)     # (32,1) vs (32,) 면 → (32,32) 로 브로드캐스팅됨
loss = criterion(pred.squeeze(-1), yb)
```

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pg2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="20" width="230" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="135" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">① 초기 손실 ≈ ln(C)?</text><path d="M250,40 H298" stroke="#D6455D" stroke-width="1.4" fill="none" marker-end="url(#pg2)"/><rect x="300" y="24" width="360" height="32" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="310" y="44" font-size="10.5" fill="#D6455D">아니오 → 라벨 인코딩·출력 차원·이중 softmax</text><path d="M135,60 V74" stroke="#1F8A4C" stroke-width="1.4" fill="none" marker-end="url(#pg2)"/><text x="142" y="72" font-size="9.5" fill="#166B3A">예</text><rect x="20" y="76" width="230" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="135" y="101" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">② 8 샘플 과적합 → 0?</text><path d="M250,96 H298" stroke="#D6455D" stroke-width="1.4" fill="none" marker-end="url(#pg2)"/><rect x="300" y="80" width="360" height="32" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="310" y="100" font-size="10.5" fill="#D6455D">아니오 → 데이터·손실·zero_grad·step 버그</text><path d="M135,116 V130" stroke="#1F8A4C" stroke-width="1.4" fill="none" marker-end="url(#pg2)"/><text x="142" y="128" font-size="9.5" fill="#166B3A">예</text><rect x="20" y="132" width="230" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="135" y="157" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">③ 모든 파라미터에 grad?</text><path d="M250,152 H298" stroke="#D6455D" stroke-width="1.4" fill="none" marker-end="url(#pg2)"/><rect x="300" y="136" width="360" height="32" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="310" y="156" font-size="10.5" fill="#D6455D">None → 그래프 끊김 (detach·리스트·requires_grad)</text><path d="M135,172 V186" stroke="#1F8A4C" stroke-width="1.4" fill="none" marker-end="url(#pg2)"/><text x="142" y="184" font-size="9.5" fill="#166B3A">예</text><rect x="20" y="188" width="230" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="135" y="213" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">④ pred.shape == y.shape?</text><path d="M250,208 H298" stroke="#D6455D" stroke-width="1.4" fill="none" marker-end="url(#pg2)"/><rect x="300" y="192" width="360" height="32" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="310" y="212" font-size="10.5" fill="#D6455D">아니오 → 조용한 브로드캐스팅</text>
<text x="135" y="244" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">모두 통과 → 이제 하이퍼파라미터(lr·배치·정규화)를 본다</text>
</svg>
<figcaption>에러 없이 학습이 안 될 때의 점검 순서. 위에서부터 몇 초~몇 분이면 끝나는 검사이고, 각 단계에서 걸리면 오른쪽 원인을 의심한다. 학습률을 바꿔 보기 전에 이 네 단계를 통과시키는 것이 시간을 가장 아끼는 길이다 — 버그가 있는 코드에서 하이퍼파라미터를 아무리 바꿔도 소용이 없기 때문이다.</figcaption>
</figure>

**⑤ 체크리스트**

- `optimizer.zero_grad()` 가 `backward()` **앞**에 있나
- `optimizer.step()` 을 부르나
- `model.train()` 상태인가
- 옵티마이저에 파라미터가 들어갔나 (`len(optimizer.param_groups[0]["params"])`)
- 레이어를 파이썬 리스트에 담지 않았나
- `CrossEntropyLoss` 앞에 softmax를 넣지 않았나

## 7. 속도가 느릴 때

| 원인 | 확인 | 해결 |
|---|---|---|
| 데이터 병목 | 데이터만 순회한 시간 측정 | `num_workers`↑, `pin_memory=True` |
| CPU↔GPU 전송 | 루프 안에 `.item()`, `.cpu()` 가 많은가 | 로깅을 N 스텝마다로 |
| 작은 배치 | GPU 사용률(`nvidia-smi`)이 낮은가 | 배치 키우기 |
| cudnn 미최적화 | 입력 크기가 고정인가 | `cudnn.benchmark=True` |
| float32 | | 혼합정밀도(AMP) |

> **`.item()` 은 GPU 동기화를 강제한다.** GPU 연산은 비동기라 파이썬이 먼저 달려가는데, `.item()` 을 만나면 결과를 기다려야 한다. 학습 루프 안에서 매 배치 `.item()` 을 여러 번 호출하면 그만큼 파이프라인이 끊긴다. 로깅은 50 스텝마다 정도로 줄인다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#166B3A">.item() 없음 — CPU 가 앞서 달리며 커널을 쌓는다</text>
<text x="100" y="47" text-anchor="end" font-size="10.5" font-weight="700" fill="#22303C">CPU</text><rect x="110" y="32" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="127" y="47" text-anchor="middle" font-size="9.5" fill="#22303C">f1</text><rect x="144" y="32" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="161" y="47" text-anchor="middle" font-size="9.5" fill="#22303C">b1</text><rect x="178" y="32" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="195" y="47" text-anchor="middle" font-size="9.5" fill="#22303C">f2</text><rect x="212" y="32" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="229" y="47" text-anchor="middle" font-size="9.5" fill="#22303C">b2</text><rect x="246" y="32" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="263" y="47" text-anchor="middle" font-size="9.5" fill="#22303C">f3</text><rect x="280" y="32" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="297" y="47" text-anchor="middle" font-size="9.5" fill="#22303C">b3</text>
<text x="100" y="73" text-anchor="end" font-size="10.5" font-weight="700" fill="#3D4A8C">GPU</text><rect x="144" y="58" width="100" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="195" y="73" text-anchor="middle" font-size="9.5" fill="#22303C">step 1</text><rect x="246" y="58" width="100" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="297" y="73" text-anchor="middle" font-size="9.5" fill="#22303C">step 2</text><rect x="348" y="58" width="100" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="399" y="73" text-anchor="middle" font-size="9.5" fill="#22303C">step 3</text>
<text x="20" y="114" font-size="11.5" font-weight="700" fill="#D6455D">매 스텝 loss.item() — 매번 GPU 를 기다린다</text>
<text x="100" y="139" text-anchor="end" font-size="10.5" font-weight="700" fill="#22303C">CPU</text><rect x="110" y="124" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="127" y="139" text-anchor="middle" font-size="9.5" fill="#22303C">f1</text><rect x="144" y="124" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="161" y="139" text-anchor="middle" font-size="9.5" fill="#22303C">b1</text><rect x="178" y="124" width="66" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="212" y="139" text-anchor="middle" font-size="9.5" fill="#D6455D">대기</text><rect x="246" y="124" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="263" y="139" text-anchor="middle" font-size="9.5" fill="#22303C">.item</text><rect x="280" y="124" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="297" y="139" text-anchor="middle" font-size="9.5" fill="#22303C">f2</text><rect x="314" y="124" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="331" y="139" text-anchor="middle" font-size="9.5" fill="#22303C">b2</text><rect x="348" y="124" width="66" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="382" y="139" text-anchor="middle" font-size="9.5" fill="#D6455D">대기</text><rect x="416" y="124" width="32" height="22" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="433" y="139" text-anchor="middle" font-size="9.5" fill="#22303C">.item</text>
<text x="100" y="165" text-anchor="end" font-size="10.5" font-weight="700" fill="#3D4A8C">GPU</text><rect x="144" y="150" width="100" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="195" y="165" text-anchor="middle" font-size="9.5" fill="#22303C">step 1</text><rect x="314" y="150" width="100" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="365" y="165" text-anchor="middle" font-size="9.5" fill="#22303C">step 2</text>
<text x="460" y="74" font-size="10.5" fill="#166B3A">10 칸에 3 스텝</text><text x="460" y="166" font-size="10.5" fill="#D6455D">10 칸에 2 스텝</text>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">.item() · .cpu() · print(tensor) · if tensor: 모두 "결과를 지금 달라"는 동기화 지점 (개념도)</text>
<text x="340" y="218" text-anchor="middle" font-size="10" fill="#5E6B78">시간 측정도 같은 이유로 앞뒤에 torch.cuda.synchronize() 가 필요하다</text>
</svg>
<figcaption>GPU 연산의 비동기성. 파이썬은 커널을 GPU 큐에 넣기만 하고 바로 다음 줄로 넘어가므로, CPU 가 미리 다음 스텝을 준비하는 동안 GPU 는 쉬지 않고 계산한다. .item() 처럼 GPU 의 결과값이 필요한 호출을 만나면 CPU 는 큐가 비워질 때까지 기다려야 하고, 그 사이 GPU 앞에는 대기 중인 작업이 없어 빈 구간이 생긴다.</figcaption>
</figure>

**시간 측정도 동기화가 필요하다.**

```python
torch.cuda.synchronize()      # 이게 없으면 측정값이 무의미하다
t = time.time()
out = model(x)
torch.cuda.synchronize()
print(time.time() - t)
```

**프로파일러**

```python
from torch.profiler import profile, ProfilerActivity

with profile(activities=[ProfilerActivity.CPU, ProfilerActivity.CUDA]) as prof:
    for _ in range(5):
        loss = criterion(model(xb), yb); loss.backward()
print(prof.key_averages().table(sort_by="cuda_time_total", row_limit=15))
```

## 8. 재현이 안 될 때

같은 코드인데 결과가 매번 다르다면:

| 원인 | 해결 |
|---|---|
| 시드 미고정 | `torch.manual_seed`, `numpy`, `random` 전부 |
| DataLoader 셔플 | `generator=torch.Generator().manual_seed(seed)` |
| 워커 시드 | `worker_init_fn` |
| cudnn 비결정성 | `cudnn.deterministic=True, benchmark=False` |
| atomicAdd 등 GPU 커널 | `torch.use_deterministic_algorithms(True)` |

## 정리

- **에러 메시지의 숫자 두 개**를 비교하면 shape 문제는 즉시 풀린다
- OOM의 1위 원인은 **검증 루프의 `no_grad` 누락**
- `empty_cache()` 는 해결책이 아니다
- 조용한 실패는 **초기 손실 검산 → 8개 과적합 → 기울기 노름** 순으로
- `.item()` 은 동기화를 부른다. 로깅 빈도를 줄여라
- 행렬곱 에러는 **안쪽 두 숫자**(mat1 의 열, mat2 의 행)를 비교한다.
- float16 은 약 6e-8 미만을 0 으로 만든다 — GradScaler 는 손실을 2¹⁶ 배로 키워 기울기를 범위 안으로 옮긴다.
