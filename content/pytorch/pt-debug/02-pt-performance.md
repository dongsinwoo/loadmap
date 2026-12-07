---
id: pt-performance
title: "성능 엔지니어링 — 측정하고, 컴파일하고, 메모리를 되찾는다"
level: advanced
minutes: 40
tags: ["torch.compile", "프로파일링", "메모리", "AMP"]
prereq: [pt-debug]
summary: "추측으로 최적화하지 않는 법과, 실제로 효과가 큰 레버들"
---

> 성능 작업의 90%는 **어디가 느린지 잘못 짚는 것**에서 실패한다. "모델이 무거워서"라고 생각했는데 실제로는 DataLoader가 GPU를 굶기고 있거나, 로깅 한 줄이 매 스텝 동기화를 강제하고 있다. 이 장은 **판정 → 처방** 순서로 간다.

## 1. 먼저 병목을 판정한다 — 세 가지 질문

### ① GPU가 놀고 있는가

```bash
nvidia-smi dmon -s u          # sm(연산) 사용률을 1초 단위로
```

`sm` 이 30~60% 를 왔다 갔다 하면 **GPU가 데이터를 기다리는 중**이다. 90% 이상 붙어 있으면 연산 자체가 병목이다. 이 한 줄로 처방이 완전히 갈린다.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pp1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="240" y="14" width="200" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="340" y="38" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">nvidia-smi: GPU 사용률?</text>
<rect x="40" y="90" width="220" height="40" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="150" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">30~60% 출렁 → GPU 가 굶는다</text><rect x="420" y="90" width="220" height="40" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="530" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">90%+ → 연산이 병목</text>
<rect x="40" y="160" width="220" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="150" y="184" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">데이터만 순회해 시간 비교</text><rect x="420" y="160" width="220" height="40" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="530" y="184" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">프로파일러 self_cuda_time 상위 5</text>
<g stroke="#5E6B78" stroke-width="1.4" fill="none" marker-end="url(#pp1)"><path d="M300,54 L180,88"/><path d="M380,54 L520,88"/><path d="M150,130 V158"/><path d="M530,130 V158"/></g>
<g font-size="10.5"><text x="40" y="222" fill="#8A4B12">→ num_workers · pin_memory · 디코딩</text><text x="40" y="240" fill="#8A4B12">→ 동기화(.item) 줄이기</text>
<text x="420" y="222" fill="#D6455D">→ AMP(bf16) · torch.compile · SDPA</text><text x="420" y="240" fill="#D6455D">→ channels_last · 배치 키우기</text></g>
</svg>
<figcaption>성능 문제의 첫 분기. GPU 사용률이 출렁이면 연산이 아니라 공급이 문제라 torch.compile 이나 AMP 는 효과가 없고, 데이터 파이프라인과 동기화 지점을 먼저 고쳐야 한다. 사용률이 꽉 차 있을 때만 연산 쪽 레버가 의미가 있다. 방향을 잘못 잡으면 아무리 최적화해도 시간이 줄지 않는다.</figcaption>
</figure>

### ② 데이터만 돌려본다

```python
import time
t = time.perf_counter()
for _ in loader:
    pass
data_only = time.perf_counter() - t
```

이 시간이 전체 에폭 시간의 절반을 넘으면 **데이터 파이프라인이 병목**이다. 이 경우 `torch.compile` 을 아무리 붙여도 소용없다 — `num_workers`, `pin_memory`, 디코딩 비용, 디스크 I/O 를 본다.

### ③ 동기화 지점을 세어 본다

GPU 연산은 비동기다. 그런데 아래 호출들은 **CPU가 GPU를 기다리게 만든다.**

| 호출 | 동기화 |
|---|---|
| `.item()`, `.cpu()`, `.numpy()`, `float(t)` | **강제 동기화** |
| `print(tensor)` | 강제 동기화 |
| `if tensor > 0:` (파이썬 조건문) | 강제 동기화 |
| 불리언 마스킹 `x[mask]` | 결과 크기를 모르므로 동기화 |
| `torch.nonzero`, `.unique()` | 동기화 |

```python
# ✗ 매 스텝 3번 동기화
print(f"loss {loss.item():.4f} acc {acc.item():.3f} lr {sched.get_last_lr()[0]}")

# ○ 50 스텝마다 한 번
if step % 50 == 0:
    print(f"loss {loss.item():.4f}")
```

> 파이프라인이 잘 채워져 있으면 CPU가 GPU보다 여러 스텝 앞서 달린다. `.item()` 하나가 그 앞섬을 전부 반납시킨다. **학습 루프 안에서 텐서를 파이썬 값으로 꺼내는 횟수를 세어 보라** — 이것만 줄여서 10~20% 를 얻는 경우가 흔하다.

## 2. 측정은 반드시 동기화 후에

```python
def timed(fn, warmup=5, iters=20):
    for _ in range(warmup):     # ① 워밍업 — cudnn 알고리즘 선택, 컴파일, 캐시
        fn()
    torch.cuda.synchronize()
    t = time.perf_counter()
    for _ in range(iters):
        fn()
    torch.cuda.synchronize()    # ② 끝에서도 동기화
    return (time.perf_counter() - t) / iters
```

**워밍업 없는 벤치마크는 전부 거짓말이다.** 첫 몇 회는 cuDNN 알고리즘 탐색, 메모리 할당자 워밍업, `torch.compile` 컴파일 비용이 섞여 들어간다.

### CUDA 이벤트로 더 정확하게

```python
start, end = torch.cuda.Event(enable_timing=True), torch.cuda.Event(enable_timing=True)
start.record()
out = model(x)
end.record()
torch.cuda.synchronize()
print(start.elapsed_time(end), "ms")     # GPU 타임라인 기준
```

## 3. 프로파일러 — 시간이 어디로 갔는지 본다

```python
from torch.profiler import profile, schedule, ProfilerActivity, tensorboard_trace_handler

prof = profile(
    activities=[ProfilerActivity.CPU, ProfilerActivity.CUDA],
    schedule=schedule(wait=1, warmup=2, active=3, repeat=1),   # 초반은 버린다
    on_trace_ready=tensorboard_trace_handler("./log"),
    record_shapes=True,
    profile_memory=True,
    with_stack=True,
)

with prof:
    for step, (xb, yb) in enumerate(loader):
        ...
        prof.step()          # ← 반드시 호출해야 schedule 이 진행된다
        if step >= 10:
            break

print(prof.key_averages().table(sort_by="self_cuda_time_total", row_limit=20))
```

`schedule` 이 중요하다 — 프로파일링은 자체 오버헤드가 크므로 **전체를 다 뜨지 말고 대표 구간 몇 스텝만** 뜬다.

**트레이스 읽는 법**

```python
prof.export_chrome_trace("trace.json")   # chrome://tracing 또는 perfetto.dev 에서 열기
```

타임라인에서 볼 것:

| 패턴 | 진단 |
|---|---|
| CUDA 행이 **띄엄띄엄 비어 있다** | GPU 대기 — 데이터 또는 CPU 병목 |
| `cudaMemcpyAsync` 가 많다 | 호스트↔디바이스 전송 과다 |
| 커널 하나가 압도적으로 길다 | 그 연산이 진짜 병목 |
| 짧은 커널이 수천 개 | **커널 런치 오버헤드** → `torch.compile` 또는 CUDA graph |

> `self_cuda_time_total` 로 정렬해 상위 5개를 본다. 대개 여기서 "아, 이게 이렇게 비쌌구나"가 나온다. 추측으로 최적화하기 전에 **이 표를 먼저 본다.**

## 4. torch.compile — 가장 손쉬운 레버

```python
model = torch.compile(model)          # 이 한 줄
```

내부적으로 파이썬 바이트코드를 추적(TorchDynamo)해 그래프로 만들고, 백엔드(Inductor)가 **커널 퓨전**과 코드 생성을 한다. 짧은 커널이 많은 모델에서 특히 효과가 크다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pp2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="170" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">eager: 커널 3 개</text>
<rect x="30" y="60" width="80" height="34" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="70" y="81" text-anchor="middle" font-size="11" fill="#D6455D">x·a</text><path d="M70,58 V40" stroke="#9AAAB8" stroke-dasharray="3 2"/><path d="M70,96 V118" stroke="#9AAAB8" stroke-dasharray="3 2"/><rect x="130" y="60" width="80" height="34" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="170" y="81" text-anchor="middle" font-size="11" fill="#D6455D">+ b</text><path d="M170,58 V40" stroke="#9AAAB8" stroke-dasharray="3 2"/><path d="M170,96 V118" stroke="#9AAAB8" stroke-dasharray="3 2"/><rect x="230" y="60" width="80" height="34" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="270" y="81" text-anchor="middle" font-size="11" fill="#D6455D">GELU</text><path d="M270,58 V40" stroke="#9AAAB8" stroke-dasharray="3 2"/><path d="M270,96 V118" stroke="#9AAAB8" stroke-dasharray="3 2"/>
<rect x="20" y="28" width="300" height="12" fill="#E4E8F8"/><rect x="20" y="118" width="300" height="12" fill="#E4E8F8"/><text x="170" y="150" text-anchor="middle" font-size="10" fill="#5E6B78">각 커널이 메모리(HBM)에서 읽고 → 다시 씀</text>
<text x="170" y="172" text-anchor="middle" font-size="10.5" fill="#D6455D">메모리 왕복 읽기 3 + 쓰기 3 · 런치 3 회</text>
<text x="510" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">compile: 퓨전 커널 1 개</text>
<rect x="420" y="60" width="180" height="34" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="510" y="81" text-anchor="middle" font-size="11" fill="#166B3A">GELU(x·a + b) — 레지스터 안에서</text>
<rect x="360" y="28" width="300" height="12" fill="#E4E8F8"/><rect x="360" y="118" width="300" height="12" fill="#E4E8F8"/><path d="M510,58 V40" stroke="#9AAAB8" stroke-dasharray="3 2"/><path d="M510,96 V118" stroke="#9AAAB8" stroke-dasharray="3 2"/>
<text x="510" y="172" text-anchor="middle" font-size="10.5" fill="#166B3A">읽기 1 + 쓰기 1 · 런치 1 회</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">원소별 연산은 계산보다 메모리 이동이 비싸다 — 퓨전은 FLOPs 가 아니라 메모리 왕복을 줄인다</text>
</svg>
<figcaption>커널 퓨전의 효과. 원소별 연산 세 개를 따로 실행하면 각 커널이 텐서 전체를 GPU 메모리에서 읽고 다시 써야 하고, 실행할 때마다 런치 오버헤드도 붙는다. torch.compile(Inductor)은 이런 연산을 하나의 커널로 합쳐 중간 결과를 메모리에 쓰지 않고 레지스터에서 바로 이어 계산한다. 계산량은 같아도 메모리 트래픽이 1/3 로 준다.</figcaption>
</figure>

| mode | 특징 |
|---|---|
| 기본 | 컴파일 빠름, 무난한 이득 |
| `"reduce-overhead"` | CUDA graph 활용 — **작은 배치·짧은 커널**에 유리 |
| `"max-autotune"` | 커널 튜닝까지 — 컴파일 오래 걸리지만 최대 성능 |

### 컴파일이 이득을 못 보는 경우 — 그래프 브레이크와 재컴파일

```bash
TORCH_LOGS="graph_breaks,recompiles" python train.py
```

**그래프 브레이크(graph break)** 란 Dynamo가 추적할 수 없는 코드를 만나 그래프를 끊고 파이썬으로 돌아가는 것이다. 브레이크가 많으면 퓨전 기회가 사라져 이득이 거의 없다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pp3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#D6455D">forward 안에 print(x.mean().item())</text>
<rect x="20" y="36" width="126" height="44" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="83" y="55" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">그래프 A</text><text x="83" y="71" text-anchor="middle" font-size="10" fill="#22303C">conv·bn·relu</text><rect x="160" y="36" width="126" height="44" rx="6" fill="#FDF1F3" stroke="#D6455D"/><text x="223" y="55" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">파이썬</text><text x="223" y="71" text-anchor="middle" font-size="10" fill="#22303C">print/.item()</text><rect x="300" y="36" width="126" height="44" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="363" y="55" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">그래프 B</text><text x="363" y="71" text-anchor="middle" font-size="10" fill="#22303C">attn·mlp</text>
<text x="460" y="54" font-size="10.5" fill="#22303C">퓨전이 브레이크에서 끊기고</text><text x="460" y="70" font-size="10.5" fill="#22303C">값을 꺼내려 동기화까지 발생</text>
<text x="20" y="114" font-size="11.5" font-weight="700" fill="#166B3A">로깅을 forward 밖으로 · fullgraph=True 로 확인</text>
<rect x="20" y="126" width="406" height="40" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="223" y="151" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">그래프 하나: conv·bn·relu·attn·mlp</text>
<text x="460" y="144" font-size="10.5" fill="#22303C">TORCH_LOGS="graph_breaks"</text><text x="460" y="160" font-size="10.5" fill="#22303C">로 위치를 찾는다</text>
</svg>
<figcaption>그래프 브레이크. Dynamo 는 텐서 연산을 추적해 하나의 그래프로 만들다가, 텐서 값이 필요한 파이썬 코드(.item, print, 값에 따른 if)를 만나면 그래프를 끊고 파이썬으로 돌아간다. 끊긴 지점 양쪽은 따로 최적화되어 퓨전 기회가 사라지고, 값을 꺼내는 순간 동기화도 일어난다.</figcaption>
</figure>

주요 원인:

- `print`, 로깅, 디버거
- `.item()`, `.cpu()` 등 **텐서 값에 의존하는 파이썬 분기**
- 지원되지 않는 외부 라이브러리 호출

```python
model = torch.compile(model, fullgraph=True)   # 브레이크가 있으면 에러로 알려준다
```

개발 중에는 `fullgraph=True` 로 브레이크를 강제로 드러낸 뒤, 원인을 forward 밖으로 빼는 것이 정석이다.

**재컴파일(recompile)** 은 입력 shape이 바뀔 때 일어난다. 배치 크기가 매번 다르면 매번 다시 컴파일해서 **오히려 느려진다.**

```python
model = torch.compile(model, dynamic=True)     # 동적 shape 을 하나의 그래프로
loader = DataLoader(ds, batch_size=32, drop_last=True)   # 또는 shape 을 고정
```

> **`drop_last=True` 가 성능 최적화이기도 하다.** 마지막 자투리 배치 하나 때문에 재컴파일이 걸리는 것을 막는다. 시퀀스 길이가 가변인 NLP라면 버킷팅으로 길이를 몇 가지로 고정하면 재컴파일 횟수가 줄어든다.

## 5. 메모리 포맷 — channels_last

Conv 연산은 텐서 코어에서 `(N, H, W, C)` 배치를 선호한다. PyTorch 기본은 `(N, C, H, W)`(contiguous)라 내부 변환이 일어난다.

```python
model = model.to(memory_format=torch.channels_last)
x = x.to(memory_format=torch.channels_last)
```

**AMP와 함께 쓸 때 CNN에서 눈에 띄는 이득**이 난다. 논리적 shape은 그대로 `(N,C,H,W)` 이고 메모리 배치만 바뀌므로 코드를 고칠 필요가 없다.

> 주의: **모델과 입력 양쪽 다** 바꿔야 한다. 한쪽만 바꾸면 매 forward마다 변환이 일어나 오히려 손해다.

## 6. 혼합정밀도 — fp16과 bf16의 실제 차이

| | 지수 비트 | 표현 범위 | GradScaler |
|---|---|---|---|
| `float32` | 8 | 넓음 | — |
| `float16` | 5 | **좁음** — 언더플로 위험 | **필요** |
| `bfloat16` | 8 | float32와 동일 | **불필요** |

bf16은 정밀도(가수 비트)를 희생하고 **범위를 float32와 같게** 맞춘 포맷이다. 그래서 작은 기울기가 0으로 사라지는 문제가 없고 스케일러도 필요 없다.

```python
# Ampere(A100, RTX 30xx) 이상이면 bf16 권장
with torch.amp.autocast("cuda", dtype=torch.bfloat16):
    loss = criterion(model(xb), yb)
loss.backward()
optimizer.step()        # GradScaler 없음
```

```python
# 구형 GPU (V100, T4) 는 bf16 미지원 → fp16 + GradScaler
scaler = torch.amp.GradScaler("cuda")
with torch.amp.autocast("cuda", dtype=torch.float16):
    loss = criterion(model(xb), yb)
scaler.scale(loss).backward()
scaler.unscale_(optimizer)                                   # 클리핑 전 필수
torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
scaler.step(optimizer)
scaler.update()
```

> **fp16 + 기울기 클리핑을 함께 쓸 때 `scaler.unscale_(optimizer)` 를 빼먹는 실수가 잦다.** 스케일이 걸린 상태의 기울기를 클리핑하면 임계값이 스케일 배수만큼 어긋나 클리핑이 사실상 무력화된다. bf16을 쓰면 이 함정 자체가 없다.

**autocast가 하지 않는 것**: 파라미터는 여전히 fp32로 유지된다(마스터 웨이트). 옵티마이저 상태도 fp32다. 그래서 AMP의 메모리 절감은 주로 **활성값(activation)** 에서 나온다.

### 행렬곱 정밀도 스위치

```python
torch.set_float32_matmul_precision("high")   # TF32 사용 (Ampere+)
```

fp32 학습이라도 이 한 줄로 matmul이 TF32 텐서 코어를 쓴다. 정확도 손실이 거의 없고 속도는 크게 오른다. **PyTorch 최신 버전은 기본이 `highest`(순수 fp32)라 명시적으로 켜야 하는 경우가 있다.**

## 7. 어텐션 — 직접 구현하지 마라

```python
import torch.nn.functional as F

out = F.scaled_dot_product_attention(q, k, v, attn_mask=mask, is_causal=False)
```

`softmax(QK^T/√d)V` 를 직접 구현하면 $L \times L$ 어텐션 행렬을 실제로 메모리에 만든다. SDPA는 조건이 맞으면 **FlashAttention 커널**로 내려가서 그 행렬을 만들지 않고 계산한다 — 메모리가 $O(L^2)$ 에서 $O(L)$ 로 줄고 속도도 빠르다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="90" y1="170" x2="600" y2="170" stroke="#9AAAB8"/>
<rect x="110" y="169.55260757333335" width="30" height="0.4473924266666667" fill="#D6455D" opacity="0.8"/><text x="125" y="163.55260757333335" text-anchor="middle" font-size="10" fill="#D6455D">0.07</text><rect x="144" y="168" width="30" height="2" fill="#1F8A4C" opacity="0.8"/><text x="159" y="162" text-anchor="middle" font-size="10" fill="#166B3A">0.02</text><text x="142" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">L=1K</text><rect x="210" y="168.21043029333333" width="30" height="1.7895697066666667" fill="#D6455D" opacity="0.8"/><text x="225" y="162.21043029333333" text-anchor="middle" font-size="10" fill="#D6455D">0.27</text><rect x="244" y="168" width="30" height="2" fill="#1F8A4C" opacity="0.8"/><text x="259" y="162" text-anchor="middle" font-size="10" fill="#166B3A">0.03</text><text x="242" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">L=2K</text><rect x="310" y="162.84172117333333" width="30" height="7.158278826666667" fill="#D6455D" opacity="0.8"/><text x="325" y="156.84172117333333" text-anchor="middle" font-size="10" fill="#D6455D">1.1</text><rect x="344" y="168" width="30" height="2" fill="#1F8A4C" opacity="0.8"/><text x="359" y="162" text-anchor="middle" font-size="10" fill="#166B3A">0.07</text><text x="342" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">L=4K</text><rect x="410" y="141.36688469333333" width="30" height="28.633115306666667" fill="#D6455D" opacity="0.8"/><text x="425" y="135.36688469333333" text-anchor="middle" font-size="10" fill="#D6455D">4.3</text><rect x="444" y="168" width="30" height="2" fill="#1F8A4C" opacity="0.8"/><text x="459" y="162" text-anchor="middle" font-size="10" fill="#166B3A">0.13</text><text x="442" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">L=8K</text><rect x="510" y="55.46753877333333" width="30" height="114.53246122666667" fill="#D6455D" opacity="0.8"/><text x="525" y="49.46753877333333" text-anchor="middle" font-size="10" fill="#D6455D">17.2</text><rect x="544" y="168" width="30" height="2" fill="#1F8A4C" opacity="0.8"/><text x="559" y="162" text-anchor="middle" font-size="10" fill="#166B3A">0.27</text><text x="542" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">L=16K</text>
<g font-size="10.5"><rect x="100" y="20" width="12" height="12" fill="#D6455D"/><text x="118" y="30" fill="#D6455D">직접 구현: L×L 점수 행렬 (헤드 32, fp16)</text><rect x="100" y="38" width="12" height="12" fill="#1F8A4C"/><text x="118" y="48" fill="#166B3A">SDPA(Flash): 출력·통계만 — Q·K·V 크기 수준</text></g>
<text x="345" y="204" text-anchor="middle" font-size="10" fill="#5E6B78">시퀀스 1 개·층 1 개 기준 GB (head_dim 128) — 16K 에서 점수 행렬만 17 GB</text>
</svg>
<figcaption>어텐션 메모리를 길이별로 계산한 결과. 소프트맥스를 직접 구현하면 헤드마다 L×L 점수 행렬이 실제 텐서로 만들어져 길이를 두 배로 하면 메모리가 네 배가 된다. scaled_dot_product_attention 이 FlashAttention 커널로 내려가면 이 행렬을 타일 단위로 계산하고 버리므로, 필요한 메모리가 입력·출력 크기 수준(길이에 선형)으로 줄어든다.</figcaption>
</figure>

```python
from torch.nn.attention import sdpa_kernel, SDPBackend
with sdpa_kernel(SDPBackend.FLASH_ATTENTION):     # 어느 백엔드가 쓰였는지 확인·강제
    out = F.scaled_dot_product_attention(q, k, v)
```

> Flash 백엔드는 조건이 까다롭다 — dtype(fp16/bf16), head_dim, 마스크 형태에 따라 조용히 수학 구현으로 폴백한다. "왜 메모리가 안 줄지?" 싶으면 백엔드를 명시해 에러를 띄워 보면 원인이 드러난다.

## 8. 메모리 되찾기

### 무엇이 메모리를 먹는가

$$\text{총 메모리} = \underbrace{P}_{\text{파라미터}} + \underbrace{G}_{\text{기울기}} + \underbrace{O}_{\text{옵티마이저 상태}} + \underbrace{A}_{\text{활성값}}$$

Adam은 파라미터당 **모멘텀 + 분산 2개**를 fp32로 들고 있다. 파라미터가 fp32면:

$$P + G + O = 4 + 4 + 8 = 16 \text{ bytes/param}$$

10억 파라미터 모델이면 **가중치만 16GB** 다. 활성값은 배치와 시퀀스 길이에 비례해 따로 붙는다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="180" y="46" text-anchor="end" font-size="11" fill="#22303C">fp32 + Adam</text><rect x="190" y="30" width="64" height="24" fill="#3D4A8C" opacity="0.8"/><text x="222" y="46" text-anchor="middle" font-size="10" fill="#FFF">4</text><rect x="254" y="30" width="64" height="24" fill="#B7791F" opacity="0.8"/><text x="286" y="46" text-anchor="middle" font-size="10" fill="#FFF">4</text><rect x="318" y="30" width="128" height="24" fill="#D6455D" opacity="0.8"/><text x="382" y="46" text-anchor="middle" font-size="10" fill="#FFF">8</text><rect x="446" y="30" width="160" height="24" fill="#1F8A4C" opacity="0.8"/><text x="526" y="46" text-anchor="middle" font-size="10" fill="#FFF">10</text><text x="612" y="46" font-size="10.5" font-weight="700" fill="#22303C">26 GB</text><text x="180" y="84" text-anchor="end" font-size="11" fill="#22303C">AMP bf16 (활성값 반)</text><rect x="190" y="68" width="64" height="24" fill="#3D4A8C" opacity="0.8"/><text x="222" y="84" text-anchor="middle" font-size="10" fill="#FFF">4</text><rect x="254" y="68" width="64" height="24" fill="#B7791F" opacity="0.8"/><text x="286" y="84" text-anchor="middle" font-size="10" fill="#FFF">4</text><rect x="318" y="68" width="128" height="24" fill="#D6455D" opacity="0.8"/><text x="382" y="84" text-anchor="middle" font-size="10" fill="#FFF">8</text><rect x="446" y="68" width="80" height="24" fill="#1F8A4C" opacity="0.8"/><text x="486" y="84" text-anchor="middle" font-size="10" fill="#FFF">5</text><text x="532" y="84" font-size="10.5" font-weight="700" fill="#22303C">21 GB</text><text x="180" y="122" text-anchor="end" font-size="11" fill="#22303C">+ checkpointing</text><rect x="190" y="106" width="64" height="24" fill="#3D4A8C" opacity="0.8"/><text x="222" y="122" text-anchor="middle" font-size="10" fill="#FFF">4</text><rect x="254" y="106" width="64" height="24" fill="#B7791F" opacity="0.8"/><text x="286" y="122" text-anchor="middle" font-size="10" fill="#FFF">4</text><rect x="318" y="106" width="128" height="24" fill="#D6455D" opacity="0.8"/><text x="382" y="122" text-anchor="middle" font-size="10" fill="#FFF">8</text><rect x="446" y="106" width="24" height="24" fill="#1F8A4C" opacity="0.8"/><text x="476" y="122" font-size="10.5" font-weight="700" fill="#22303C">17.5 GB</text><text x="180" y="160" text-anchor="end" font-size="11" fill="#22303C">+ 8-bit Adam</text><rect x="190" y="144" width="64" height="24" fill="#3D4A8C" opacity="0.8"/><text x="222" y="160" text-anchor="middle" font-size="10" fill="#FFF">4</text><rect x="254" y="144" width="64" height="24" fill="#B7791F" opacity="0.8"/><text x="286" y="160" text-anchor="middle" font-size="10" fill="#FFF">4</text><rect x="318" y="144" width="32" height="24" fill="#D6455D" opacity="0.8"/><text x="334" y="160" text-anchor="middle" font-size="10" fill="#FFF">2</text><rect x="350" y="144" width="24" height="24" fill="#1F8A4C" opacity="0.8"/><text x="380" y="160" font-size="10.5" font-weight="700" fill="#22303C">11.5 GB</text>
<rect x="190" y="188" width="12" height="12" fill="#3D4A8C" opacity="0.8"/><text x="206" y="198" font-size="10.5" fill="#22303C">P 파라미터</text><rect x="310" y="188" width="12" height="12" fill="#B7791F" opacity="0.8"/><text x="326" y="198" font-size="10.5" fill="#22303C">G 기울기</text><rect x="430" y="188" width="12" height="12" fill="#D6455D" opacity="0.8"/><text x="446" y="198" font-size="10.5" fill="#22303C">O 옵티마이저</text><rect x="550" y="188" width="12" height="12" fill="#1F8A4C" opacity="0.8"/><text x="566" y="198" font-size="10.5" fill="#22303C">A 활성값</text>
<text x="340" y="216" text-anchor="middle" font-size="10" fill="#5E6B78">10 억 파라미터 모델, 단위 GB · P+G+O = 16 bytes/param · 활성값은 배치·길이에 따라 다른 예시 값</text>
</svg>
<figcaption>학습 메모리를 네 덩어리로 나눈 계산. fp32 가중치와 Adam 을 쓰면 파라미터 10 억 개에 가중치·기울기·모멘텀·분산만으로 16 GB 가 든다. AMP 와 체크포인팅은 활성값만 줄이므로 일정 수준 아래로는 내려가지 않고, 그 아래로 가려면 옵티마이저 상태(8-bit, 샤딩)나 파라미터 자체(FSDP, LoRA)를 건드려야 한다. 어느 덩어리가 큰지 먼저 보고 처방을 고른다.</figcaption>
</figure>

| 항목 | 줄이는 법 |
|---|---|
| 활성값 $A$ | **activation checkpointing**, 배치 축소, AMP |
| 옵티마이저 $O$ | 8-bit optimizer, SGD로 변경, FSDP 샤딩 |
| 기울기 $G$ | 기울기 누적(배치 축소와 결합), FSDP |
| 파라미터 $P$ | FSDP/샤딩, LoRA 등 부분 학습 |

### Activation checkpointing

```python
from torch.utils.checkpoint import checkpoint

def forward(self, x):
    for block in self.blocks:
        x = checkpoint(block, x, use_reentrant=False)   # 활성값을 저장하지 않는다
    return x
```

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="24" font-size="11.5" font-weight="700" fill="#D6455D">일반 학습: 모든 층의 활성값 저장</text><rect x="20" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="43" y="55" text-anchor="middle" font-size="10" fill="#FFF">L1</text><rect x="72" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="95" y="55" text-anchor="middle" font-size="10" fill="#FFF">L2</text><rect x="124" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="147" y="55" text-anchor="middle" font-size="10" fill="#FFF">L3</text><rect x="176" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="199" y="55" text-anchor="middle" font-size="10" fill="#FFF">L4</text><rect x="228" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="251" y="55" text-anchor="middle" font-size="10" fill="#FFF">L5</text><rect x="280" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="303" y="55" text-anchor="middle" font-size="10" fill="#FFF">L6</text><rect x="332" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="355" y="55" text-anchor="middle" font-size="10" fill="#FFF">L7</text><rect x="384" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="407" y="55" text-anchor="middle" font-size="10" fill="#FFF">L8</text><rect x="436" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="459" y="55" text-anchor="middle" font-size="10" fill="#FFF">L9</text><rect x="488" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="511" y="55" text-anchor="middle" font-size="10" fill="#FFF">L10</text><rect x="540" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="563" y="55" text-anchor="middle" font-size="10" fill="#FFF">L11</text><rect x="592" y="36" width="46" height="30" rx="4" fill="#D6455D" opacity="0.75" stroke="#D6455D" /><text x="615" y="55" text-anchor="middle" font-size="10" fill="#FFF">L12</text><text x="20" y="84" font-size="10.5" fill="#22303C">저장 12 칸 — 활성값 메모리 ∝ 층 수 × 배치 × 길이</text><text x="20" y="108" font-size="11.5" font-weight="700" fill="#1F8A4C">체크포인팅: 블록 경계만 저장, 역전파 때 재계산</text><rect x="20" y="120" width="46" height="30" rx="4" fill="#1F8A4C" opacity="0.75" stroke="#1F8A4C" /><text x="43" y="139" text-anchor="middle" font-size="10" fill="#FFF">L1</text><rect x="72" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="95" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L2</text><rect x="124" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="147" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L3</text><rect x="176" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="199" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L4</text><rect x="228" y="120" width="46" height="30" rx="4" fill="#1F8A4C" opacity="0.75" stroke="#1F8A4C" /><text x="251" y="139" text-anchor="middle" font-size="10" fill="#FFF">L5</text><rect x="280" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="303" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L6</text><rect x="332" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="355" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L7</text><rect x="384" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="407" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L8</text><rect x="436" y="120" width="46" height="30" rx="4" fill="#1F8A4C" opacity="0.75" stroke="#1F8A4C" /><text x="459" y="139" text-anchor="middle" font-size="10" fill="#FFF">L9</text><rect x="488" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="511" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L10</text><rect x="540" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="563" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L11</text><rect x="592" y="120" width="46" height="30" rx="4" fill="#FFF" opacity="1" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="615" y="139" text-anchor="middle" font-size="10" fill="#9AAAB8">L12</text><text x="20" y="168" font-size="10.5" fill="#22303C">저장 3 칸 + 역전파 중 한 블록(4 층)씩 다시 순전파 → 메모리 ≈ 1/3, 연산 +약 30%</text>
</svg>
<figcaption>activation checkpointing 의 거래. 역전파는 각 층의 순전파 결과를 필요로 하므로 보통 전부 저장해 둔다. 체크포인팅은 블록 경계의 입력만 남기고 나머지는 버렸다가, 역전파가 그 블록에 도달하면 경계에서부터 순전파를 한 번 더 해 필요한 값을 되살린다. 순전파를 대략 한 번 더 하는 셈이라 연산이 늘지만, 활성값 메모리는 블록 수에 비례하는 수준으로 크게 준다.</figcaption>
</figure>

역전파 때 필요한 활성값을 저장하는 대신 **다시 계산**한다. 메모리를 크게 줄이고 연산은 약 30% 늘어난다. **`use_reentrant=False`** 가 최신 권장값이다 — 옛 구현은 `torch.compile`, 일부 훅과 충돌한다.

### 단편화 진단

```python
print(torch.cuda.memory_allocated()/1e9,  "GB 실제 사용")
print(torch.cuda.memory_reserved()/1e9,   "GB 예약")
```

**`reserved` 가 `allocated` 보다 훨씬 크면 단편화**다. 크기가 제각각인 텐서를 반복 할당/해제하면 생긴다.

```bash
PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True python train.py
```

가변 길이 입력을 다루는 학습에서 이 환경변수 하나로 OOM이 사라지는 경우가 꽤 있다.

### 메모리 스냅샷 — 누가 먹었는지 정확히 본다

```python
torch.cuda.memory._record_memory_history(max_entries=100_000)
... 학습 몇 스텝 ...
torch.cuda.memory._dump_snapshot("mem.pickle")
torch.cuda.memory._record_memory_history(enabled=None)
```

생성된 파일을 PyTorch 메모리 시각화 도구에 올리면 **어느 코드 줄이 어느 텐서를 얼마나 잡고 있는지** 스택 트레이스와 함께 나온다. OOM 디버깅에서 추측을 없애는 결정적 도구다.

## 9. 커스텀 autograd.Function

메모리나 수치 안정성을 위해 역전파를 직접 정의해야 할 때가 있다.

```python
class FusedScaleShift(torch.autograd.Function):
    @staticmethod
    def forward(ctx, x, scale, shift):
        ctx.save_for_backward(scale)         # 역전파에 필요한 것만 저장
        return x * scale + shift

    @staticmethod
    def backward(ctx, grad_out):
        (scale,) = ctx.saved_tensors
        # 입력 인자 개수만큼 반환 (필요 없으면 None)
        return grad_out * scale, None, None

y = FusedScaleShift.apply(x, scale, shift)
```

**규칙 세 가지**

1. `forward`/`backward` 는 **`@staticmethod`**
2. `backward` 는 `forward` 의 **입력 개수만큼** 값을 반환한다 (기울기 불필요하면 `None`)
3. 역전파에 필요한 텐서는 **`ctx.save_for_backward`** 로 저장 — `ctx.x = x` 처럼 직접 붙이면 순환 참조로 메모리가 샌다

**검증은 반드시 `gradcheck` 로 한다.**

```python
from torch.autograd import gradcheck
x = torch.randn(4, dtype=torch.double, requires_grad=True)   # float64 필수
s = torch.randn(4, dtype=torch.double)
assert gradcheck(FusedScaleShift.apply, (x, s, s), eps=1e-6, atol=1e-4)
```

수치미분과 대조해 검증하므로 **float64로 해야** 통과 여부가 의미 있다. 손으로 쓴 backward가 미묘하게 틀렸는데 학습은 "그럭저럭 되는" 상황을 막아주는 유일한 방법이다.

## 10. 추론 최적화

학습과 추론은 최적화 방향이 다르다. 추론은 **배치가 작고 지연시간이 중요**하다.

```python
model.eval()
with torch.inference_mode():          # no_grad 보다 더 공격적 — 버전 카운터도 끈다
    out = model(x)
```

| 기법 | 효과 |
|---|---|
| `torch.inference_mode()` | `no_grad` 보다 약간 빠름 |
| `torch.compile(mode="reduce-overhead")` | CUDA graph — **작은 배치에서 런치 오버헤드 제거** |
| 동적 양자화 | Linear 위주 모델(Transformer)에서 CPU 추론 가속 |
| `torch.export` / ONNX | 파이썬 없는 런타임으로 배포 |

```python
# CPU 추론에서 가장 손쉬운 한 방
qmodel = torch.ao.quantization.quantize_dynamic(
    model, {torch.nn.Linear}, dtype=torch.qint8
)
```

> **양자화는 정확도를 반드시 재측정한다.** "속도가 3배 빨라졌다"는 보고가 정확도 2% 하락을 숨기고 있으면 의미가 없다. 학습 때 쓰던 평가셋을 그대로 돌려 비교한 수치를 함께 남긴다.

## 11. 최적화 작업 순서

| 순위 | 조치 | 조건 |
|---|---|---|
| 1 | **병목 판정** (nvidia-smi + 데이터만 순회 + 프로파일러) | 항상 |
| 2 | 데이터 파이프라인 수정 | GPU 사용률이 낮을 때 |
| 3 | 동기화 지점 제거 (로깅 빈도) | 항상 — 공짜에 가깝다 |
| 4 | **AMP (bf16)** | 거의 항상 이득 |
| 5 | `torch.compile` | 커널이 많은 모델 |
| 6 | channels_last | CNN + AMP |
| 7 | SDPA 사용 | 어텐션이 있으면 |
| 8 | activation checkpointing | 메모리가 부족할 때만 (연산 증가) |
| 9 | 커스텀 커널 | 위 전부를 했는데도 특정 연산이 병목일 때 |

> **9번부터 시작하는 사람이 있다.** 커스텀 CUDA 커널을 짜기 전에 1~8번을 다 했는지 확인하라. 대부분의 경우 4~7번에서 필요한 성능이 나온다.

## 정리

- **판정 먼저**: GPU 사용률 → 데이터만 순회 → 프로파일러 상위 5개
- `.item()` 등 **동기화 지점**을 세고 줄인다 — 가장 싼 개선
- 벤치마크는 **워밍업 + `synchronize()`** 없이는 전부 거짓
- `torch.compile` 은 **그래프 브레이크·재컴파일**을 로그로 확인해야 이득이 난다
- **bf16을 쓸 수 있으면 GradScaler 함정이 사라진다**. fp16 + 클리핑은 `unscale_` 필수
- 메모리는 $P+G+O+A$ 로 나눠 생각하고, 원인은 **스냅샷**으로 특정한다
- 커스텀 `autograd.Function` 은 **`gradcheck`(float64)** 로 반드시 검증
- 퓨전은 FLOPs 가 아니라 **메모리 왕복**을 줄인다 — 원소별 연산 3 개면 트래픽 1/3.
- 직접 구현한 어텐션 점수 행렬은 L=16K·헤드 32 에서 층 하나에 17 GB — SDPA(Flash)는 길이에 선형.
