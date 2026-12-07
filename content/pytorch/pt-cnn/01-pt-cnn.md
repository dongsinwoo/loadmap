---
id: pt-cnn
title: "CNN 실습 — Conv2d의 shape을 손으로 계산한다"
level: core
minutes: 33
tags: ["CNN", "Conv2d", "이미지분류"]
prereq: [pt-training-loop]
summary: "출력 크기 공식, 전형적 블록, 전이학습"
---

> CNN을 짤 때 막히는 지점은 거의 항상 **"Linear 레이어의 입력 차원이 몇이지?"** 다. 출력 크기 공식 하나만 손에 익히면 이 문제가 사라진다.

## 1. Conv2d 출력 크기 공식

$$H_{out} = \left\lfloor \frac{H_{in} + 2P - D(K-1) - 1}{S} \right\rfloor + 1$$

$P$=padding, $K$=kernel, $S$=stride, $D$=dilation. dilation=1인 보통의 경우 단순해진다.

$$H_{out} = \left\lfloor \frac{H_{in} + 2P - K}{S} \right\rfloor + 1$$

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="48" font-size="11" font-weight="700" fill="#1F8A4C">k=3, s=1, p=1</text><rect x="150" y="30" width="36" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="168" y="48" text-anchor="middle" font-size="10" fill="#9AAAB8">0</text><rect x="190" y="30" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="208" y="48" text-anchor="middle" font-size="10" fill="#3D4A8C">0</text><rect x="230" y="30" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="248" y="48" text-anchor="middle" font-size="10" fill="#3D4A8C">1</text><rect x="270" y="30" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="288" y="48" text-anchor="middle" font-size="10" fill="#3D4A8C">2</text><rect x="310" y="30" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="328" y="48" text-anchor="middle" font-size="10" fill="#3D4A8C">3</text><rect x="350" y="30" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="368" y="48" text-anchor="middle" font-size="10" fill="#3D4A8C">4</text><rect x="390" y="30" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="408" y="48" text-anchor="middle" font-size="10" fill="#3D4A8C">5</text><rect x="430" y="30" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="448" y="48" text-anchor="middle" font-size="10" fill="#3D4A8C">6</text><rect x="470" y="30" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="488" y="48" text-anchor="middle" font-size="10" fill="#3D4A8C">7</text><rect x="510" y="30" width="36" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="528" y="48" text-anchor="middle" font-size="10" fill="#9AAAB8">0</text><rect x="148" y="64" width="120" height="6" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="150" y="88" width="36" height="24" rx="3" fill="#FFF" stroke="#1F8A4C"/><text x="168" y="104" text-anchor="middle" font-size="10" fill="#1F8A4C">y0</text><rect x="188" y="72" width="120" height="6" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="190" y="88" width="36" height="24" rx="3" fill="#FFF" stroke="#1F8A4C"/><text x="208" y="104" text-anchor="middle" font-size="10" fill="#1F8A4C">y1</text><rect x="228" y="64" width="120" height="6" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="230" y="88" width="36" height="24" rx="3" fill="#FFF" stroke="#1F8A4C"/><text x="248" y="104" text-anchor="middle" font-size="10" fill="#1F8A4C">y2</text><rect x="268" y="72" width="120" height="6" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="270" y="88" width="36" height="24" rx="3" fill="#FFF" stroke="#1F8A4C"/><text x="288" y="104" text-anchor="middle" font-size="10" fill="#1F8A4C">y3</text><rect x="308" y="64" width="120" height="6" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="310" y="88" width="36" height="24" rx="3" fill="#FFF" stroke="#1F8A4C"/><text x="328" y="104" text-anchor="middle" font-size="10" fill="#1F8A4C">y4</text><rect x="348" y="72" width="120" height="6" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="350" y="88" width="36" height="24" rx="3" fill="#FFF" stroke="#1F8A4C"/><text x="368" y="104" text-anchor="middle" font-size="10" fill="#1F8A4C">y5</text><rect x="388" y="64" width="120" height="6" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="390" y="88" width="36" height="24" rx="3" fill="#FFF" stroke="#1F8A4C"/><text x="408" y="104" text-anchor="middle" font-size="10" fill="#1F8A4C">y6</text><rect x="428" y="72" width="120" height="6" rx="2" fill="#1F8A4C" opacity="0.7"/><rect x="430" y="88" width="36" height="24" rx="3" fill="#FFF" stroke="#1F8A4C"/><text x="448" y="104" text-anchor="middle" font-size="10" fill="#1F8A4C">y7</text><text x="478" y="104" font-size="10.5" fill="#166B3A">출력 8 = ⌊(8+2−3)/1⌋+1 → 크기 유지</text><text x="20" y="148" font-size="11" font-weight="700" fill="#D6455D">k=3, s=2, p=1</text><rect x="150" y="130" width="36" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="168" y="148" text-anchor="middle" font-size="10" fill="#9AAAB8">0</text><rect x="190" y="130" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="208" y="148" text-anchor="middle" font-size="10" fill="#3D4A8C">0</text><rect x="230" y="130" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="248" y="148" text-anchor="middle" font-size="10" fill="#3D4A8C">1</text><rect x="270" y="130" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="288" y="148" text-anchor="middle" font-size="10" fill="#3D4A8C">2</text><rect x="310" y="130" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="328" y="148" text-anchor="middle" font-size="10" fill="#3D4A8C">3</text><rect x="350" y="130" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="368" y="148" text-anchor="middle" font-size="10" fill="#3D4A8C">4</text><rect x="390" y="130" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="408" y="148" text-anchor="middle" font-size="10" fill="#3D4A8C">5</text><rect x="430" y="130" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="448" y="148" text-anchor="middle" font-size="10" fill="#3D4A8C">6</text><rect x="470" y="130" width="36" height="28" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><text x="488" y="148" text-anchor="middle" font-size="10" fill="#3D4A8C">7</text><rect x="510" y="130" width="36" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="528" y="148" text-anchor="middle" font-size="10" fill="#9AAAB8">0</text><rect x="148" y="164" width="120" height="6" rx="2" fill="#D6455D" opacity="0.7"/><rect x="150" y="188" width="36" height="24" rx="3" fill="#FFF" stroke="#D6455D"/><text x="168" y="204" text-anchor="middle" font-size="10" fill="#D6455D">y0</text><rect x="228" y="172" width="120" height="6" rx="2" fill="#D6455D" opacity="0.7"/><rect x="190" y="188" width="36" height="24" rx="3" fill="#FFF" stroke="#D6455D"/><text x="208" y="204" text-anchor="middle" font-size="10" fill="#D6455D">y1</text><rect x="308" y="164" width="120" height="6" rx="2" fill="#D6455D" opacity="0.7"/><rect x="230" y="188" width="36" height="24" rx="3" fill="#FFF" stroke="#D6455D"/><text x="248" y="204" text-anchor="middle" font-size="10" fill="#D6455D">y2</text><rect x="388" y="172" width="120" height="6" rx="2" fill="#D6455D" opacity="0.7"/><rect x="270" y="188" width="36" height="24" rx="3" fill="#FFF" stroke="#D6455D"/><text x="288" y="204" text-anchor="middle" font-size="10" fill="#D6455D">y3</text><text x="318" y="204" font-size="10.5" fill="#D6455D">출력 4 = ⌊(8+2−3)/2⌋+1 → 절반</text>
<text x="340" y="232" text-anchor="middle" font-size="10" fill="#5E6B78">점선 = 패딩 0 · 색 막대 = 커널이 덮는 3 칸 (아래 줄로 갈수록 오른쪽으로 stride 만큼 이동)</text>
</svg>
<figcaption>출력 크기 공식을 한 줄(높이 방향)로 본 것. 길이 8 입력 양끝에 패딩을 1 씩 붙이면 길이 10 이 되고, 폭 3 커널이 놓일 수 있는 자리는 stride 1 이면 8 군데, stride 2 이면 4 군데다. 공식의 "+2P − K" 는 패딩으로 늘리고 커널 폭만큼 빼는 것, "/S" 는 건너뛰는 간격, "+1" 은 첫 자리다.</figcaption>
</figure>

**외워야 할 세 가지 조합**

| 설정 | 효과 | 예 (입력 32) |
|---|---|---|
| `k=3, s=1, p=1` | **크기 유지** | 32 → 32 |
| `k=3, s=2, p=1` | **절반** | 32 → 16 |
| `k=1, s=1, p=0` | 크기 유지, **채널만 변경** | 32 → 32 |

$k=3, p=1$ 이 크기를 보존한다는 것은 일반 규칙 $P = (K-1)/2$ 의 한 사례다. $k=5$ 면 $p=2$, $k=7$ 이면 $p=3$ 이다.

MaxPool은 보통 `kernel=2, stride=2` 로 정확히 절반이 된다.

```python
nn.Conv2d(in_channels, out_channels, kernel_size=3, stride=1, padding=1)
nn.MaxPool2d(2)     # kernel=2, stride=2 (stride 기본값 = kernel)
```

> **파라미터 수**는 $K \times K \times C_{in} \times C_{out} + C_{out}$ 이다. 입력 크기와 무관하다는 것이 Conv의 핵심 성질 — 그래서 같은 필터로 어떤 크기의 이미지든 처리할 수 있다.

## 2. 전형적인 블록

```python
def conv_block(in_c, out_c):
    return nn.Sequential(
        nn.Conv2d(in_c, out_c, 3, padding=1, bias=False),   # BN 앞이면 bias 불필요
        nn.BatchNorm2d(out_c),
        nn.ReLU(inplace=True),
        nn.Conv2d(out_c, out_c, 3, padding=1, bias=False),
        nn.BatchNorm2d(out_c),
        nn.ReLU(inplace=True),
        nn.MaxPool2d(2),
    )
```

> **BatchNorm 앞의 Conv에는 `bias=False`** 를 준다. BN이 어차피 평균을 빼기 때문에 bias는 상쇄되어 아무 역할도 하지 못한다. 파라미터만 낭비된다. 순서는 **Conv → BN → ReLU** 가 표준이다.

## 3. Flatten 차원 계산 — 두 가지 방법

### 방법 ① 손으로 계산

입력 `(3, 32, 32)` 에 위 블록을 3번 적용하면:

$$32 \xrightarrow{\text{pool}} 16 \xrightarrow{\text{pool}} 8 \xrightarrow{\text{pool}} 4$$

채널이 3→32→64→128 이라면 flatten 후 크기는 $128 \times 4 \times 4 = 2048$ 이다.

```python
self.fc = nn.Linear(128 * 4 * 4, num_classes)
```

**문제**: 입력 크기가 224로 바뀌면 이 숫자를 다시 계산해야 한다.

### 방법 ② AdaptiveAvgPool — 실무 표준

```python
self.pool = nn.AdaptiveAvgPool2d(1)          # 어떤 HxW 든 1x1 로
self.fc = nn.Linear(128, num_classes)        # 채널 수만 알면 된다

def forward(self, x):
    x = self.features(x)         # (N, 128, H', W')
    x = self.pool(x)             # (N, 128, 1, 1)
    x = torch.flatten(x, 1)      # (N, 128)
    return self.fc(x)
```

**`AdaptiveAvgPool2d(1)` 는 입력 크기와 무관하게 항상 1×1을 만든다.** 그래서 32×32로 학습한 모델에 224×224를 넣어도 동작한다. ResNet을 비롯한 현대 CNN이 전부 이 방식을 쓴다. **가능하면 항상 이쪽을 택한다.**

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="38" font-size="11" font-weight="700" fill="#3D4A8C">32×32 입력</text><text x="20" y="56" font-size="10" fill="#5E6B78">features 통과 후</text>
<rect x="140" y="20" width="18.8" height="18.8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="154.4" y="52.8" text-anchor="middle" font-size="10" fill="#3D4A8C">128×4×4</text>
<text x="188.8" y="50" font-size="11" fill="#22303C">→ AdaptiveAvgPool2d(1) →</text><rect x="368.8" y="38" width="18" height="18" fill="#E7F5EC" stroke="#1F8A4C"/><text x="392.8" y="51" font-size="10.5" fill="#166B3A">128×1×1 → Linear(128, 10)</text><text x="20" y="124" font-size="11" font-weight="700" fill="#1F8A4C">224×224 입력</text><text x="20" y="142" font-size="10" fill="#5E6B78">features 통과 후</text>
<rect x="140" y="106" width="71.60000000000001" height="60" fill="#E4E8F8" stroke="#1F8A4C"/><text x="180.8" y="180" text-anchor="middle" font-size="10" fill="#1F8A4C">128×28×28</text>
<text x="241.60000000000002" y="136" font-size="11" fill="#22303C">→ AdaptiveAvgPool2d(1) →</text><rect x="421.6" y="124" width="18" height="18" fill="#E7F5EC" stroke="#1F8A4C"/><text x="445.6" y="137" font-size="10.5" fill="#166B3A">128×1×1 → Linear(128, 10)</text>
<text x="340" y="192" text-anchor="middle" font-size="10.5" fill="#D6455D">Linear(128·4·4 = 2048, 10) 로 고정해 두면 224 입력에서는 128·28·28 = 100,352 가 들어와 shape 에러</text>
</svg>
<figcaption>입력 크기와 무관한 분류 머리. 합성곱 부분의 출력 공간 크기는 입력에 따라 달라지지만, AdaptiveAvgPool2d(1) 은 채널마다 전체 평균 하나만 남기므로 항상 (128, 1, 1) 이 된다. flatten 크기를 손으로 계산해 Linear 에 박아 두는 방식은 입력 해상도를 바꾸는 순간 깨진다.</figcaption>
</figure>

> `torch.flatten(x, 1)` 의 `1` 은 "1번 차원부터 펼친다" = 배치 차원은 유지한다는 뜻이다. `x.view(x.size(0), -1)` 과 같지만 더 안전하다.

## 4. 전체 모델

```python
class SmallCNN(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.features = nn.Sequential(
            conv_block(3, 32),      # 32x32 → 16x16
            conv_block(32, 64),     # 16x16 → 8x8
            conv_block(64, 128),    # 8x8   → 4x4
        )
        self.pool = nn.AdaptiveAvgPool2d(1)
        self.classifier = nn.Sequential(
            nn.Dropout(0.3),
            nn.Linear(128, num_classes),
        )

    def forward(self, x):
        x = self.features(x)
        x = self.pool(x)
        x = torch.flatten(x, 1)
        return self.classifier(x)      # 로짓 반환 — softmax 없음
```

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pc1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="34.02058823529411" y="63.57941176470588" width="70.4" height="70.4" fill="#E4E8F8" stroke="#3D4A8C" opacity="0.6"/><rect x="32.8" y="64.8" width="70.4" height="70.4" fill="#E4E8F8" stroke="#3D4A8C"/><text x="68" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22303C">입력</text><text x="68" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">(3, 32, 32)</text><text x="68" y="188" text-anchor="middle" font-size="10" fill="#5E6B78">—</text><path d="M116,100 H128" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pc1)"/><rect x="163.75294117647059" y="79.04705882352941" width="35.2" height="35.2" fill="#E4E8F8" stroke="#3D4A8C" opacity="0.6"/><rect x="160.4" y="82.4" width="35.2" height="35.2" fill="#E4E8F8" stroke="#3D4A8C"/><text x="178" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22303C">conv_block 1</text><text x="178" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">(32, 16, 16)</text><text x="178" y="188" text-anchor="middle" font-size="10" fill="#5E6B78">10,208 파라미터</text><path d="M226,100 H238" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pc1)"/><rect x="284.90588235294115" y="85.49411764705883" width="17.6" height="17.6" fill="#E4E8F8" stroke="#3D4A8C" opacity="0.6"/><rect x="279.2" y="91.2" width="17.6" height="17.6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="288" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22303C">conv_block 2</text><text x="288" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">(64, 8, 8)</text><text x="288" y="188" text-anchor="middle" font-size="10" fill="#5E6B78">55,552 파라미터</text><path d="M336,100 H348" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pc1)"/><rect x="403.6" y="85.6" width="8.8" height="8.8" fill="#E4E8F8" stroke="#3D4A8C" opacity="0.6"/><rect x="393.6" y="95.6" width="8.8" height="8.8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="398" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22303C">conv_block 3</text><text x="398" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">(128, 4, 4)</text><text x="398" y="188" text-anchor="middle" font-size="10" fill="#5E6B78">221,696 파라미터</text><path d="M446,100 H458" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pc1)"/><rect x="514" y="86" width="8" height="8" fill="#E4E8F8" stroke="#3D4A8C" opacity="0.6"/><rect x="504" y="96" width="8" height="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="508" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22303C">AdaptiveAvgPool</text><text x="508" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">(128, 1, 1)</text><text x="508" y="188" text-anchor="middle" font-size="10" fill="#5E6B78">—</text><path d="M556,100 H568" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pc1)"/><rect x="615.7352941176471" y="94.26470588235294" width="8" height="8" fill="#E4E8F8" stroke="#3D4A8C" opacity="0.6"/><rect x="614" y="96" width="8" height="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="618" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="#22303C">Linear</text><text x="618" y="170" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">(10,)</text><text x="618" y="188" text-anchor="middle" font-size="10" fill="#5E6B78">1,290 파라미터</text>
<text x="340" y="214" text-anchor="middle" font-size="10.5" fill="#22303C">총 288,746 파라미터 · 공간은 32→16→8→4→1, 채널은 3→32→64→128 — 마지막 Linear 는 채널 수(128)만 알면 된다</text>
</svg>
<figcaption>SmallCNN 을 지나는 텐서의 shape 과 블록별 파라미터 수(BN 의 γ·β 포함, 실제 계산). 각 블록은 크기를 유지하는 3×3 합성곱 두 번 뒤 MaxPool 로 공간을 절반으로 줄이고, 채널은 두 배로 늘린다. 파라미터는 공간 크기와 무관하게 커널 크기·채널 수로만 정해져 뒤쪽 블록에 몰리며, AdaptiveAvgPool 덕분에 마지막 Linear 는 128→10 뿐이다.</figcaption>
</figure>

**shape을 모르겠으면 그냥 돌려본다.**

```python
model = SmallCNN()
x = torch.randn(2, 3, 32, 32)     # 배치 2면 충분
print(model(x).shape)             # torch.Size([2, 10])
```

배치 크기 2로 하는 이유: 1로 하면 BatchNorm이 에러를 내고, 배치 차원 관련 버그도 놓치기 쉽다.

## 5. 잔차 연결 (ResNet 블록)

층이 깊어지면 기울기 소실로 학습이 안 된다. **스킵 연결**이 이를 해결한다.

```python
class ResBlock(nn.Module):
    def __init__(self, c_in, c_out, stride=1):
        super().__init__()
        self.conv1 = nn.Conv2d(c_in, c_out, 3, stride, 1, bias=False)
        self.bn1 = nn.BatchNorm2d(c_out)
        self.conv2 = nn.Conv2d(c_out, c_out, 3, 1, 1, bias=False)
        self.bn2 = nn.BatchNorm2d(c_out)

        # shape 이 다르면 지름길도 맞춰줘야 한다
        self.shortcut = nn.Identity()
        if stride != 1 or c_in != c_out:
            self.shortcut = nn.Sequential(
                nn.Conv2d(c_in, c_out, 1, stride, bias=False),
                nn.BatchNorm2d(c_out),
            )

    def forward(self, x):
        out = F.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        out = out + self.shortcut(x)     # 더한 뒤에 ReLU
        return F.relu(out)
```

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pc2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="pc3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#B7791F"/></marker></defs>
<rect x="20" y="95" width="80" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="60" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">x</text><text x="60" y="129" text-anchor="middle" font-size="10" fill="#22303C">(64, 32, 32)</text>
<rect x="140" y="40" width="110" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="195" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Conv 3×3, s=2</text><text x="195" y="72" text-anchor="middle" font-size="10" fill="#3D4A8C">→ (128, 16, 16)</text><rect x="270" y="40" width="70" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="305" y="64" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">BN·ReLU</text><rect x="360" y="40" width="110" height="40" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="415" y="57" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">Conv 3×3</text><text x="415" y="72" text-anchor="middle" font-size="10" fill="#3D4A8C">+ BN</text>
<rect x="200" y="160" width="200" height="44" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="300" y="179" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">shortcut: Conv 1×1, s=2 + BN</text><text x="300" y="194" text-anchor="middle" font-size="10" fill="#8A4B12">(64,32,32) → (128,16,16)</text>
<circle cx="510" cy="117" r="16" fill="#FFF" stroke="#22303C" stroke-width="1.6"/><text x="510" y="122" text-anchor="middle" font-size="15" fill="#22303C">+</text>
<rect x="560" y="97" width="90" height="40" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="605" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">ReLU</text><text x="605" y="129" text-anchor="middle" font-size="10" fill="#166B3A">→ y</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#pc2)"><path d="M100,110 L138,62"/><path d="M250,60 H268"/><path d="M340,60 H358"/><path d="M470,60 L498,104"/><path d="M526,117 H558"/></g>
<g stroke="#B7791F" stroke-width="1.6" fill="none" marker-end="url(#pc3)"><path d="M100,128 L198,180"/><path d="M400,182 L498,128"/></g>
<text x="420" y="28" font-size="10.5" fill="#3D4A8C">F(x): 잔차 경로</text><text x="420" y="226" font-size="10.5" fill="#8A4B12">채널·크기가 그대로면 nn.Identity()</text>
<text x="20" y="226" font-size="10.5" fill="#22303C">더하기는 마지막 BN 뒤, ReLU 앞</text>
</svg>
<figcaption>다운샘플이 있는 잔차 블록. 잔차 경로가 stride 2 로 공간을 줄이고 채널을 두 배로 늘리면, 입력 x 를 그대로 더할 수 없으므로 지름길에도 stride 2 의 1×1 합성곱을 두어 shape 을 맞춘다. shape 이 같은 블록에서는 지름길이 항등이라 기울기가 감쇠 없이 앞으로 전달된다.</figcaption>
</figure>

> **핵심 두 가지.** ① 더하기는 **마지막 BN 뒤, ReLU 앞**에 온다. ② `stride≠1` 이거나 채널이 바뀌면 지름길에도 1×1 Conv가 필요하다. shape이 안 맞으면 더할 수 없기 때문이다. 이 1×1 Conv를 **다운샘플(downsample)** 이라고 부른다.

$$y = \text{ReLU}\big(F(x) + \text{shortcut}(x)\big)$$

## 6. 전이학습 — 실무의 기본값

**데이터가 수만 장 미만이면 처음부터 학습시키지 말고 사전학습 모델을 쓴다.** 거의 항상 더 좋다.

```python
from torchvision import models

model = models.resnet18(weights=models.ResNet18_Weights.IMAGENET1K_V1)

# ① 백본 얼리기
for p in model.parameters():
    p.requires_grad = False

# ② 마지막 층 교체 (새 층은 requires_grad=True)
model.fc = nn.Linear(model.fc.in_features, num_classes)

optimizer = torch.optim.AdamW(
    filter(lambda p: p.requires_grad, model.parameters()), lr=1e-3
)
```

`model.fc.in_features` 를 쓰면 숫자를 외울 필요가 없다. ResNet18은 512, ResNet50은 2048인데 코드가 알아서 처리한다.

### 2단계 학습 — 더 좋은 결과

```python
# 1단계: 헤드만 몇 에폭 학습 (백본이 망가지지 않게)
# 2단계: 전체 미세조정 — 백본은 아주 작은 lr 로
for p in model.parameters():
    p.requires_grad = True

optimizer = torch.optim.AdamW([
    {"params": model.layer4.parameters(), "lr": 1e-5},
    {"params": model.fc.parameters(),     "lr": 1e-4},
])
```

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#8A4B12">1단계 (헤드만, 몇 에폭)</text><rect x="20" y="30" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="66" y="50" text-anchor="middle" font-size="10.5" fill="#22303C">stem</text><text x="66" y="66" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="120" y="30" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="166" y="50" text-anchor="middle" font-size="10.5" fill="#22303C">layer1</text><text x="166" y="66" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="220" y="30" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="266" y="50" text-anchor="middle" font-size="10.5" fill="#22303C">layer2</text><text x="266" y="66" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="320" y="30" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="366" y="50" text-anchor="middle" font-size="10.5" fill="#22303C">layer3</text><text x="366" y="66" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="420" y="30" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="466" y="50" text-anchor="middle" font-size="10.5" fill="#22303C">layer4</text><text x="466" y="66" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="520" y="30" width="140" height="44" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="590" y="50" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">새 fc 헤드</text><text x="590" y="66" text-anchor="middle" font-size="10" fill="#166B3A">lr 1e-3</text><text x="20" y="112" font-size="11.5" font-weight="700" fill="#3D4A8C">2단계 (전체 미세조정)</text><rect x="20" y="120" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="66" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">stem</text><text x="66" y="156" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="120" y="120" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="166" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">layer1</text><text x="166" y="156" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="220" y="120" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="266" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">layer2</text><text x="266" y="156" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="320" y="120" width="92" height="44" rx="6" fill="#F4F7F9" stroke="#9AAAB8" stroke-dasharray="4 3"/><text x="366" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">layer3</text><text x="366" y="156" text-anchor="middle" font-size="10" fill="#9AAAB8">얼림</text><rect x="420" y="120" width="92" height="44" rx="6" fill="#E4E8F8" stroke="#3D4A8C" /><text x="466" y="140" text-anchor="middle" font-size="10.5" fill="#22303C">layer4</text><text x="466" y="156" text-anchor="middle" font-size="10" fill="#3D4A8C">lr 1e-5</text><rect x="520" y="120" width="140" height="44" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="590" y="140" text-anchor="middle" font-size="10.5" font-weight="700" fill="#166B3A">새 fc 헤드</text><text x="590" y="156" text-anchor="middle" font-size="10" fill="#166B3A">lr 1e-4</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">1단계에서 헤드가 자리잡은 뒤 열어야 무작위 헤드의 큰 기울기가 백본을 망가뜨리지 않는다 (데이터가 많으면 layer3 까지 더 연다)</text>
</svg>
<figcaption>전이학습의 2단계 계획. 처음에는 백본 전체를 얼리고 무작위로 초기화된 새 헤드만 학습시켜, 헤드가 쓸 만한 예측을 낼 때까지 기다린다. 그다음 출력에 가까운(과제 특화) 층부터 아주 작은 학습률로 열어 미세조정한다. 입력에 가까운 층은 가장자리·질감 같은 범용 특징이라 데이터가 적을수록 얼려 두는 편이 낫다.</figcaption>
</figure>

> **처음부터 전체를 미세조정하면 안 되는 이유**: 새 분류 헤드는 무작위 초기화라 초기 기울기가 크다. 그 큰 기울기가 백본으로 흘러 들어가 잘 학습된 특징을 망가뜨린다. 이를 **catastrophic forgetting** 이라고 한다. 헤드를 먼저 안정화시킨 뒤 여는 것이 정석이다.

### 정규화 값을 반드시 맞춘다

```python
transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])   # ImageNet 통계
```

사전학습 모델은 이 통계로 정규화된 입력을 기대한다. 다른 값을 쓰면 성능이 크게 떨어진다. torchvision의 `weights.transforms()` 를 쓰면 자동으로 맞춰준다.

```python
weights = models.ResNet18_Weights.IMAGENET1K_V1
preprocess = weights.transforms()      # 이 모델에 맞는 변환을 그대로 준다
```

## 7. 흔한 CNN 에러 세 가지

**① `Expected 4-dimensional input ... but got 3-dimensional`**
배치 차원이 없다. 단일 이미지를 넣을 때는 `x.unsqueeze(0)`.

**② `mat1 and mat2 shapes cannot be multiplied (Nx2048 and 512x10)`**
Flatten 후 차원과 Linear 입력이 다르다. `AdaptiveAvgPool2d` 로 바꾸거나 계산을 다시 한다.

**③ `Given groups=1, weight of size [64, 3, 3, 3], expected input[...] to have 3 channels, but got 1 channels`**
흑백 이미지(1채널)를 3채널 모델에 넣었다. `transforms.Grayscale(num_output_channels=3)` 이나 `.convert("RGB")` 로 해결한다.

## 정리

- $H_{out} = \lfloor (H_{in} + 2P - K)/S \rfloor + 1$, **`k=3,p=1` 은 크기 유지**
- BN 앞 Conv는 **`bias=False`**, 순서는 Conv→BN→ReLU
- Flatten 차원은 **`AdaptiveAvgPool2d(1)`** 로 계산 자체를 없앤다
- 잔차 연결은 **BN 뒤 ReLU 앞**에서 더하고, shape 다르면 1×1 Conv
- 데이터가 적으면 **전이학습**, 헤드 먼저 → 전체 미세조정, **정규화 값 일치**
- SmallCNN 의 파라미터 28.9 만 개 중 77% 가 마지막 블록에 있다 — 파라미터는 **채널 수**로 정해지고 공간 크기와 무관하다.
- 다운샘플 블록은 지름길에도 stride 2 의 1×1 Conv 를 두어 shape 을 맞춘다.
