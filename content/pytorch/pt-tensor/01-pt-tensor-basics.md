---
id: pt-tensor-basics
title: "텐서 — 넘파이 배열에 세 가지가 더 붙은 것"
level: basic
minutes: 32
tags: ["텐서", "dtype", "device"]
prereq: []
summary: "생성·타입·디바이스, 그리고 '뷰인가 복사인가'"
---

> PyTorch를 처음 배울 때 가장 많이 하는 실수는 텐서를 "넘파이 배열의 다른 이름"으로 여기는 것이다. 텐서는 배열에 **① 자동미분 기록, ② 디바이스(CPU/GPU) 소속, ③ dtype 엄격성** 이 세 가지가 더 붙은 자료구조다. 실무에서 만나는 오류의 대부분이 이 셋에서 나온다.

## 1. 텐서 만드는 법

```python
import torch

torch.tensor([1, 2, 3])          # 데이터로부터 (복사)
torch.zeros(2, 3)                # 0으로 채운 (2,3)
torch.ones(2, 3)
torch.empty(2, 3)                # 초기화 안 함 — 쓰레기값이 들어있다
torch.arange(0, 10, 2)           # [0, 2, 4, 6, 8]
torch.linspace(0, 1, 5)          # [0, 0.25, 0.5, 0.75, 1]
torch.randn(2, 3)                # 표준정규분포
torch.rand(2, 3)                 # [0,1) 균등분포
torch.randint(0, 10, (2, 3))     # 정수 난수
```

**기존 텐서를 본떠 만드는 `*_like`** 계열이 실무에서 훨씬 유용하다. shape·dtype·device를 그대로 물려받기 때문이다.

```python
torch.zeros_like(x)      # x 와 같은 shape/dtype/device 의 0 텐서
torch.randn_like(x)
```

> 새 텐서를 만들 때 `torch.zeros(x.shape).to(x.device)` 라고 쓰지 말고 **`torch.zeros_like(x)`** 를 쓴다. 디바이스 불일치 버그가 원천적으로 사라진다.

## 2. dtype — 파이토치는 타입에 엄격하다

넘파이는 알아서 승격시켜 주지만 파이토치는 연산 종류에 따라 그냥 터진다.

| dtype | 별칭 | 쓰임 |
|---|---|---|
| `torch.float32` | `torch.float` | **기본값.** 대부분의 학습 |
| `torch.float16` | `torch.half` | GPU 혼합정밀도 |
| `torch.bfloat16` | — | 최신 GPU 혼합정밀도 (float16보다 안전) |
| `torch.int64` | `torch.long` | **인덱스, 분류 라벨** |
| `torch.bool` | — | 마스크 |

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="100" y="50" text-anchor="end" font-size="11.5" font-weight="700" fill="#22303C">float32</text><rect x="110" y="34" width="8.5" height="24" fill="#FDF1F3" stroke="#D6455D"/><rect x="118.5" y="34" width="68" height="24" fill="#FBF7EE" stroke="#B7791F"/><text x="152.5" y="50" text-anchor="middle" font-size="10" fill="#B7791F">지수 8</text><rect x="186.5" y="34" width="195.5" height="24" fill="#E4E8F8" stroke="#3D4A8C"/><text x="284.25" y="50" text-anchor="middle" font-size="10" fill="#3D4A8C">가수 23</text><text x="390" y="50" font-size="10" fill="#5E6B78">범위 ±3.4×10³⁸ · 유효숫자 약 7자리</text><text x="100" y="102" text-anchor="end" font-size="11.5" font-weight="700" fill="#22303C">float16</text><rect x="110" y="86" width="8.5" height="24" fill="#FDF1F3" stroke="#D6455D"/><rect x="118.5" y="86" width="42.5" height="24" fill="#FBF7EE" stroke="#B7791F"/><text x="139.75" y="102" text-anchor="middle" font-size="10" fill="#B7791F">지수 5</text><rect x="161" y="86" width="85" height="24" fill="#E4E8F8" stroke="#3D4A8C"/><text x="203.5" y="102" text-anchor="middle" font-size="10" fill="#3D4A8C">가수 10</text><text x="254" y="102" font-size="10" fill="#5E6B78">범위 ±65,504 — 손실·기울기 넘침 주의</text><text x="100" y="154" text-anchor="end" font-size="11.5" font-weight="700" fill="#22303C">bfloat16</text><rect x="110" y="138" width="8.5" height="24" fill="#FDF1F3" stroke="#D6455D"/><rect x="118.5" y="138" width="68" height="24" fill="#FBF7EE" stroke="#B7791F"/><text x="152.5" y="154" text-anchor="middle" font-size="10" fill="#B7791F">지수 8</text><rect x="186.5" y="138" width="59.5" height="24" fill="#E4E8F8" stroke="#3D4A8C"/><text x="216.25" y="154" text-anchor="middle" font-size="10" fill="#3D4A8C">가수 7</text><text x="254" y="154" font-size="10" fill="#5E6B78">범위는 float32 와 같음 · 정밀도만 낮음</text>
<text x="340" y="190" text-anchor="middle" font-size="10.5" fill="#5E6B78">빨강 = 부호 1비트 · 지수 비트 수가 표현 범위를, 가수 비트 수가 정밀도를 정한다</text>
</svg>
<figcaption>세 가지 부동소수점 형식의 비트 배분. float16 은 지수가 5비트라 65,504 를 넘으면 무한대가 되어 혼합 정밀도 학습에 손실 스케일링이 필요하다. bfloat16 은 지수를 float32 와 같은 8비트로 두고 가수를 줄였기 때문에 넘침 걱정이 거의 없다 — 최신 GPU 에서 bf16 이 "더 안전"하다고 하는 이유다.</figcaption>
</figure>

**여기서 실무 규칙 두 개가 나온다.**

1. **분류 라벨은 반드시 `long`(int64)** 이어야 한다. `CrossEntropyLoss` 가 `float` 라벨을 받으면 에러다.
2. **마스크는 `bool`** 이어야 한다. `uint8` 마스크는 옛날 방식이라 경고가 뜬다.

$$\texttt{torch.tensor([1, 2, 3])} \Rightarrow \texttt{int64}, \quad \texttt{torch.tensor([1., 2., 3.])} \Rightarrow \texttt{float32}$$

**점 하나가 dtype을 바꾼다.** `torch.tensor([1, 2, 3])` 를 모델에 넣으면 "expected Float but found Long" 이 뜬다.

타입 변환:

```python
x.float()          # → float32
x.long()           # → int64
x.to(torch.float16)
x.type_as(y)       # y 와 같은 dtype 으로
```

## 3. device — 텐서는 어디에 사는가

**연산에 참여하는 모든 텐서는 같은 디바이스에 있어야 한다.** 아니면 즉시 런타임 에러다.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
# 애플 실리콘이면 "mps"
device = torch.device("mps" if torch.backends.mps.is_available() else "cpu")

x = torch.randn(3, 4, device=device)   # 처음부터 GPU 에 만든다 (권장)
y = torch.randn(3, 4).to(device)       # CPU 에 만든 뒤 옮긴다 (복사 비용)
```

**`.to(device)` 의 동작이 텐서와 모듈에서 다르다.** 이건 반드시 외워야 한다.

| 대상 | 동작 | 올바른 사용 |
|---|---|---|
| 텐서 | **새 텐서를 반환** (원본 그대로) | `x = x.to(device)` |
| `nn.Module` | **제자리(in-place) 이동** 후 self 반환 | `model.to(device)` 만으로 충분 |

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pt2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="pt3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="170" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">텐서: x.to(device) 는 새 텐서를 반환</text>
<rect x="30" y="40" width="110" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="85" y="59" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">x (CPU)</text><text x="85" y="74" text-anchor="middle" font-size="10" fill="#22303C">원본 유지</text><rect x="200" y="40" width="110" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="255" y="59" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">새 텐서 (GPU)</text><text x="255" y="74" text-anchor="middle" font-size="10" fill="#3D4A8C">반환값</text>
<path d="M140,62 H198" stroke="#5E6B78" stroke-width="1.5" marker-end="url(#pt2)"/>
<text x="170" y="112" text-anchor="middle" font-size="10.5" fill="#D6455D">x.to(device) 만 쓰면 반환값이 버려지고</text><text x="170" y="128" text-anchor="middle" font-size="10.5" fill="#D6455D">x 는 여전히 CPU → 나중에 device 불일치</text>
<text x="170" y="156" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">x = x.to(device)</text>
<line x1="340" y1="20" x2="340" y2="190" stroke="#E1E7EC"/>
<text x="510" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">모듈: model.to(device) 는 제자리 이동</text>
<rect x="400" y="40" width="220" height="90" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="510" y="89" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">model</text>
<rect x="412" y="70" width="64" height="32" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="444" y="90" text-anchor="middle" font-size="10" fill="#3D4A8C">W₁ → GPU</text><rect x="480" y="70" width="64" height="32" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="512" y="90" text-anchor="middle" font-size="10" fill="#3D4A8C">b₁ → GPU</text><rect x="548" y="70" width="64" height="32" rx="4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="580" y="90" text-anchor="middle" font-size="10" fill="#3D4A8C">W₂ → GPU</text>
<text x="510" y="156" text-anchor="middle" font-size="10.5" fill="#22303C">파라미터·버퍼를 내부에서 교체하고 self 를 반환</text><text x="510" y="174" text-anchor="middle" font-size="10" fill="#5E6B78">대입 없이 model.to(device) 만으로 충분</text>
</svg>
<figcaption>.to(device) 는 같은 이름이지만 대상에 따라 동작이 다르다. 텐서는 불변처럼 다뤄져 새 텐서를 돌려주므로 반드시 대입해야 하고, nn.Module 은 자기가 가진 파라미터와 버퍼를 내부에서 바꿔 끼운다. 옵티마이저를 만들기 전에 model.to(device) 를 먼저 하는 것이 안전하다 — 옵티마이저는 만들 때의 파라미터 객체를 기억하기 때문이다.</figcaption>
</figure>

> `x.to(device)` 를 쓰고 `x =` 로 받지 않는 것이 초보자 1위 버그다. 텐서는 안 옮겨졌는데 코드는 조용히 돌아가다가 나중에 device 불일치로 터진다.

## 4. shape 읽기

```python
x = torch.randn(32, 3, 224, 224)   # (배치, 채널, 높이, 너비)

x.shape        # torch.Size([32, 3, 224, 224])
x.shape[0]     # 32
x.ndim         # 4 (차원 수)
x.numel()      # 32*3*224*224 = 4,816,896 (전체 원소 수)
```

**PyTorch의 이미지 텐서는 `(N, C, H, W)`** — 채널이 앞이다. 넘파이/PIL/OpenCV는 `(H, W, C)` 라 변환이 필요하다. 이 순서를 **channels-first** 라고 부른다.

```python
img_np   # (224, 224, 3)
img_t = torch.from_numpy(img_np).permute(2, 0, 1)   # (3, 224, 224)
```

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="150" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">HWC (넘파이·PIL·OpenCV)</text>
<g><rect x="60" y="40" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="76" y="40" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="92" y="40" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g><g><rect x="118" y="40" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="134" y="40" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="150" y="40" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g><g><rect x="176" y="40" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="192" y="40" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="208" y="40" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g><g><rect x="60" y="64" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="76" y="64" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="92" y="64" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g><g><rect x="118" y="64" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="134" y="64" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="150" y="64" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g><g><rect x="176" y="64" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="192" y="64" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="208" y="64" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g><g><rect x="60" y="88" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="76" y="88" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="92" y="88" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g><g><rect x="118" y="88" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="134" y="88" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="150" y="88" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g><g><rect x="176" y="88" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="192" y="88" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="208" y="88" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/></g>
<text x="150" y="128" text-anchor="middle" font-size="10.5" fill="#22303C">한 픽셀의 R·G·B 가 붙어 있다</text><text x="150" y="146" text-anchor="middle" font-size="10" fill="#5E6B78">shape (H, W, 3)</text>
<text x="340" y="80" text-anchor="middle" font-size="11" fill="#3D4A8C">.permute(2, 0, 1)</text><text x="340" y="96" text-anchor="middle" font-size="18" fill="#5E6B78">→</text>
<text x="520" y="20" text-anchor="middle" font-size="12" font-weight="700" fill="#22303C">CHW (PyTorch)</text>
<rect x="400" y="40" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="418" y="40" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="436" y="40" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="400" y="58" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="418" y="58" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="436" y="58" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="400" y="76" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="418" y="76" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="436" y="76" width="16" height="16" fill="#E9A3AF" stroke="#FFF"/><rect x="484" y="40" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="502" y="40" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="520" y="40" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="484" y="58" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="502" y="58" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="520" y="58" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="484" y="76" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="502" y="76" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="520" y="76" width="16" height="16" fill="#9FD3B3" stroke="#FFF"/><rect x="568" y="40" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/><rect x="586" y="40" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/><rect x="604" y="40" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/><rect x="568" y="58" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/><rect x="586" y="58" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/><rect x="604" y="58" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/><rect x="568" y="76" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/><rect x="586" y="76" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/><rect x="604" y="76" width="16" height="16" fill="#A9B6E6" stroke="#FFF"/>
<text x="427" y="112" text-anchor="middle" font-size="10" fill="#5E6B78">R 평면</text><text x="511" y="112" text-anchor="middle" font-size="10" fill="#5E6B78">G 평면</text><text x="595" y="112" text-anchor="middle" font-size="10" fill="#5E6B78">B 평면</text>
<text x="520" y="134" text-anchor="middle" font-size="10.5" fill="#22303C">채널별로 한 장씩 — 합성곱이 채널 단위로 처리</text><text x="520" y="152" text-anchor="middle" font-size="10" fill="#5E6B78">shape (3, H, W), 배치는 (N, 3, H, W)</text>
<text x="340" y="190" text-anchor="middle" font-size="10.5" fill="#D6455D">permute 는 stride 만 바꾸는 뷰 — 결과는 비연속이라 이후 .view 는 실패, .contiguous() 또는 .reshape 사용</text>
<text x="340" y="208" text-anchor="middle" font-size="10" fill="#5E6B78">torchvision 의 ToTensor() 는 이 변환과 함께 0~255 → 0~1 스케일링도 해 준다</text>
</svg>
<figcaption>이미지 메모리 배치 두 가지. 이미지 라이브러리는 픽셀마다 R·G·B 를 붙여 저장하고(HWC), PyTorch 의 합성곱은 채널별 평면을 기대한다(CHW). permute 로 축 순서만 바꾸면 되지만, 그 결과는 앞 그림처럼 비연속 뷰다.</figcaption>
</figure>

## 5. 뷰인가 복사인가 — 메모리 이야기

텐서는 **저장소(storage)** 라는 1차원 메모리 덩어리와, 그것을 어떻게 읽을지 알려주는 **stride** 로 이루어져 있다. 그래서 shape을 바꾸는 연산 중 상당수는 **데이터를 복사하지 않고 읽는 방식만 바꾼다.** 이것을 **뷰(view)** 라고 한다.

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="24" font-size="10.5" font-weight="700" fill="#5E6B78">저장소 (1차원 메모리)</text><rect x="20" y="32" width="34" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="37" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">0</text><text x="37" y="74" text-anchor="middle" font-size="9.5" fill="#9AAAB8">주소 0</text><rect x="58" y="32" width="34" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="75" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F8A4C">1</text><text x="75" y="74" text-anchor="middle" font-size="9.5" fill="#9AAAB8">주소 1</text><rect x="96" y="32" width="34" height="28" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="113" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B7791F">2</text><text x="113" y="74" text-anchor="middle" font-size="9.5" fill="#9AAAB8">주소 2</text><rect x="134" y="32" width="34" height="28" rx="3" fill="#F3E9FB" stroke="#8B3DBE"/><text x="151" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">3</text><text x="151" y="74" text-anchor="middle" font-size="9.5" fill="#9AAAB8">주소 3</text><rect x="172" y="32" width="34" height="28" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="189" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">4</text><text x="189" y="74" text-anchor="middle" font-size="9.5" fill="#9AAAB8">주소 4</text><rect x="210" y="32" width="34" height="28" rx="3" fill="#E1F0F7" stroke="#2E7DA6"/><text x="227" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2E7DA6">5</text><text x="227" y="74" text-anchor="middle" font-size="9.5" fill="#9AAAB8">주소 5</text>
<text x="290" y="28" font-size="11" font-weight="700" fill="#3D4A8C">x = 저장소.view(2, 3)</text><rect x="290" y="36" width="34" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="307" y="54" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">0</text><rect x="328" y="36" width="34" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="345" y="54" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F8A4C">1</text><rect x="366" y="36" width="34" height="28" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="383" y="54" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B7791F">2</text><rect x="290" y="68" width="34" height="28" rx="3" fill="#F3E9FB" stroke="#8B3DBE"/><text x="307" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">3</text><rect x="328" y="68" width="34" height="28" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="345" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">4</text><rect x="366" y="68" width="34" height="28" rx="3" fill="#E1F0F7" stroke="#2E7DA6"/><text x="383" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2E7DA6">5</text><text x="290" y="114" font-size="10" fill="#5E6B78">stride (3, 1): 행 하나 = 3칸 건너뜀</text>
<text x="470" y="28" font-size="11" font-weight="700" fill="#D6455D">x.T (transpose)</text><rect x="470" y="36" width="34" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="487" y="54" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">0</text><rect x="508" y="36" width="34" height="28" rx="3" fill="#F3E9FB" stroke="#8B3DBE"/><text x="525" y="54" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">3</text><rect x="470" y="68" width="34" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="487" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1F8A4C">1</text><rect x="508" y="68" width="34" height="28" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="525" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">4</text><rect x="470" y="100" width="34" height="28" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="487" y="118" text-anchor="middle" font-size="11.5" font-weight="700" fill="#B7791F">2</text><rect x="508" y="100" width="34" height="28" rx="3" fill="#E1F0F7" stroke="#2E7DA6"/><text x="525" y="118" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2E7DA6">5</text><text x="470" y="146" font-size="10" fill="#5E6B78">stride (1, 3) — 저장소는 그대로</text>
<g font-size="10.5" fill="#22303C"><text x="20" y="128" font-weight="700">원소 x[i, j] 의 주소 = i × stride[0] + j × stride[1]</text>
<text x="20" y="150">x[1, 2] → 1×3 + 2×1 = 5 · x.T[2, 1] → 2×1 + 1×3 = 5 (같은 메모리)</text>
<text x="20" y="178" fill="#D6455D" font-weight="700">x.T 를 행 순서로 읽으면 주소가 0, 3, 1, 4, 2, 5 — 연속이 아니다</text>
<text x="20" y="196">→ x.T.is_contiguous() == False → .view(-1) 은 에러, .reshape(-1) 은 복사해서 처리</text>
<text x="20" y="222" fill="#166B3A">.contiguous() 는 0 3 1 4 2 5 순서로 새 저장소를 만들어 stride 를 (2, 1) 로 되돌린다</text></g>
</svg>
<figcaption>텐서는 1차원 저장소 + shape + stride 로 이뤄진다. transpose 는 숫자를 하나도 옮기지 않고 stride 만 바꾸므로 공짜지만, 그 결과 "행 순서로 읽을 때 메모리 주소가 띄엄띄엄"인 비연속 텐서가 된다. view 는 저장소를 다시 해석만 하므로 이런 텐서에는 쓸 수 없고, reshape 는 필요하면 복사를 해서라도 결과를 만든다.</figcaption>
</figure>

| 연산 | 뷰인가 | 비고 |
|---|---|---|
| `x.view(...)` | **항상 뷰** | 연속 메모리가 아니면 에러 |
| `x.reshape(...)` | 가능하면 뷰, 아니면 복사 | 안전한 기본 선택 |
| `x.permute(...)`, `x.transpose(...)` | 뷰 | **비연속(non-contiguous)이 된다** |
| `x.squeeze()`, `x.unsqueeze()` | 뷰 | |
| `x[0]`, `x[:, 1:3]` | 뷰 (기본 슬라이싱) | |
| `x.clone()`, `x.contiguous()` | 복사 | |
| `x + 1`, `x.float()` | 복사 (새 텐서) | |

**뷰는 원본과 메모리를 공유한다.** 한쪽을 바꾸면 다른 쪽도 바뀐다.

```python
a = torch.zeros(4)
b = a.view(2, 2)
b[0, 0] = 99
print(a)    # tensor([99., 0., 0., 0.])  ← a 도 바뀌었다
```

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pt1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<text x="20" y="22" font-size="11" font-weight="700" fill="#3D4A8C">a = torch.zeros(4)</text><text x="260" y="22" font-size="11" font-weight="700" fill="#3D4A8C">b = a.view(2, 2)</text><text x="470" y="22" font-size="11" font-weight="700" fill="#1F8A4C">c = a.clone()</text>
<rect x="20" y="60" width="40" height="30" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="40" y="80" text-anchor="middle" font-size="11" fill="#D6455D" font-weight="700">99</text><rect x="64" y="60" width="40" height="30" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="84" y="80" text-anchor="middle" font-size="11" fill="#22303C" font-weight="400">0</text><rect x="108" y="60" width="40" height="30" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="128" y="80" text-anchor="middle" font-size="11" fill="#22303C" font-weight="400">0</text><rect x="152" y="60" width="40" height="30" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="172" y="80" text-anchor="middle" font-size="11" fill="#22303C" font-weight="400">0</text>
<text x="20" y="112" font-size="10" fill="#5E6B78">저장소 (공유)</text>
<rect x="260" y="40" width="40" height="30" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="280" y="60" text-anchor="middle" font-size="11" fill="#D6455D" font-weight="700">99</text><rect x="304" y="40" width="40" height="30" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="324" y="60" text-anchor="middle" font-size="11" fill="#22303C" font-weight="400">0</text><rect x="260" y="76" width="40" height="30" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="280" y="96" text-anchor="middle" font-size="11" fill="#22303C" font-weight="400">0</text><rect x="304" y="76" width="40" height="30" rx="3" fill="#F4F7F9" stroke="#9AAAB8"/><text x="324" y="96" text-anchor="middle" font-size="11" fill="#22303C" font-weight="400">0</text>
<path d="M258,50 Q150,22 44,56" stroke="#D6455D" stroke-width="1.4" fill="none" marker-end="url(#pt1)"/><text x="150" y="30" text-anchor="middle" font-size="10" fill="#D6455D">같은 주소</text>
<rect x="470" y="60" width="40" height="30" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="490" y="80" text-anchor="middle" font-size="11" fill="#166B3A">0</text><rect x="514" y="60" width="40" height="30" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="534" y="80" text-anchor="middle" font-size="11" fill="#166B3A">0</text><rect x="558" y="60" width="40" height="30" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="578" y="80" text-anchor="middle" font-size="11" fill="#166B3A">0</text><rect x="602" y="60" width="40" height="30" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="622" y="80" text-anchor="middle" font-size="11" fill="#166B3A">0</text>
<text x="470" y="112" font-size="10" fill="#166B3A">새 저장소 — 영향 없음</text>
<text x="340" y="150" text-anchor="middle" font-size="11" fill="#22303C">b[0, 0] = 99 → a[0] 도 99 가 된다 (c 는 그대로 0)</text>
</svg>
<figcaption>뷰는 저장소를 공유한다. b 는 a 와 같은 메모리를 2×2 로 해석한 것일 뿐이라, b 를 고치면 a 가 바뀐다. 원본을 보존해야 한다면 clone 으로 별도 저장소를 만든다. 학습 코드에서 "어딘가에서 값이 몰래 바뀌는" 버그의 단골 원인이다.</figcaption>
</figure>

**직접 확인해 보기** — 위 그림의 stride 이야기를 코드로 그대로 재현할 수 있다.

```python
x = torch.arange(6).view(2, 3)
x.stride(), x.is_contiguous()        # ((3, 1), True)
t = x.T
t.stride(), t.is_contiguous()        # ((1, 3), False)
t.data_ptr() == x.data_ptr()         # True  ← 같은 메모리
t.view(-1)                           # RuntimeError
t.reshape(-1)                        # tensor([0, 3, 1, 4, 2, 5])  ← 복사본
t.contiguous().stride()              # (2, 1)
```

`data_ptr()` 비교는 "이 연산이 복사를 했는가"를 확인하는 가장 확실한 방법이다. 성능을 따질 때 감으로 판단하지 말고 이것으로 확인하자.

### `view` vs `reshape` — 실무 기준

`permute`/`transpose` 를 하면 텐서가 **비연속(non-contiguous)** 이 된다. 그 상태에서 `view` 를 부르면 이 에러가 난다.

```
RuntimeError: view size is not compatible with input tensor's size and stride
```

해결은 둘 중 하나다.

```python
x.transpose(0, 1).contiguous().view(-1)   # 명시적으로 연속화
x.transpose(0, 1).reshape(-1)             # reshape 가 알아서 처리 (권장)
```

> **실무 규칙**: 헷갈리면 **`reshape`** 를 쓴다. 성능이 극도로 중요한 지점에서만 `view` 로 바꿔 "여기는 복사가 절대 안 일어난다"를 보장한다.

## 6. 넘파이와의 다리

```python
t = torch.from_numpy(arr)     # 메모리 공유 (복사 없음!)
arr = t.numpy()               # 메모리 공유 (CPU 텐서만 가능)

arr = t.cpu().numpy()         # GPU 텐서는 먼저 CPU 로
arr = t.detach().cpu().numpy()  # 그래프에 물려 있으면 detach 도
```

> **`.detach().cpu().numpy()`** 이 세 개짜리 주문을 통째로 외워라. 학습 중 텐서를 시각화하거나 로깅할 때 매번 쓴다. 순서가 중요하다 — `detach`(그래프 분리) → `cpu`(디바이스 이동) → `numpy`(변환).

## 7. 스칼라 꺼내기

```python
loss = criterion(pred, y)
total += loss           # ✗ 텐서를 계속 더하면 계산 그래프가 쌓여 메모리 폭발
total += loss.item()    # ○ 파이썬 float 로 꺼낸다
```

`.item()` 은 **원소가 1개인 텐서**에서만 동작한다. 학습 루프에서 손실을 누적할 때는 반드시 `.item()` 을 쓴다. 안 그러면 에폭이 진행될수록 메모리가 계속 늘어난다.

## 정리

- 텐서 = 배열 + (autograd, device, dtype)
- **라벨은 `long`, 마스크는 `bool`, 나머지는 `float32`**
- `x = x.to(device)` (텐서는 대입 필요) / `model.to(device)` (모듈은 제자리)
- shape 변경은 헷갈리면 **`reshape`**
- 로깅은 **`.detach().cpu().numpy()`**, 손실 누적은 **`.item()`**
- 텐서 = 1차원 **저장소 + shape + stride**. transpose·permute 는 stride 만 바꾸는 공짜 뷰지만 **비연속**이 된다.
- 복사 여부는 `data_ptr()` 로 확인한다. float16 은 65,504 에서 넘치고, bfloat16 은 범위가 float32 와 같다.
