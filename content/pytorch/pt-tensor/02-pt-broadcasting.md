---
id: pt-broadcasting
title: "브로드캐스팅과 인덱싱 — shape을 손으로 계산하는 법"
level: core
minutes: 33
tags: ["브로드캐스팅", "인덱싱", "shape"]
prereq: [pt-tensor-basics]
summary: "차원을 오른쪽부터 맞춰 보는 습관"
---

> 딥러닝 코드에서 나는 오류의 **절반 이상이 shape 오류**다. 그런데 shape 규칙 자체는 단순하다. 규칙을 손으로 계산하는 습관만 들이면 디버깅 시간이 극적으로 줄어든다.

## 1. 브로드캐스팅 규칙 — 오른쪽부터 맞춘다

두 텐서의 shape을 **오른쪽 끝에서부터 왼쪽으로** 짝지어 비교한다. 각 자리에서 둘 중 하나만 참이면 통과다.

1. 두 값이 **같다**
2. 둘 중 하나가 **1**이다
3. 한쪽에 그 차원이 **없다** (없으면 1로 채운다)

$$
\begin{aligned}
A: &\quad (3,\, 1,\, 5) \\
B: &\quad (\ \ \ \ \ 4,\, 5) \\
\hline
\text{결과}: &\quad (3,\, 4,\, 5)
\end{aligned}
$$

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#166B3A">통과: (3, 1, 5) + (4, 5)</text>
<text x="70" y="48" text-anchor="end" font-size="11" font-weight="700" fill="#3D4A8C">A</text><rect x="80" y="30" width="60" height="26" rx="4" fill="#FFF" stroke="#3D4A8C"/><text x="110" y="47" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">3</text><rect x="150" y="30" width="60" height="26" rx="4" fill="#FFF" stroke="#3D4A8C"/><text x="180" y="47" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">1</text><rect x="220" y="30" width="60" height="26" rx="4" fill="#FFF" stroke="#3D4A8C"/><text x="250" y="47" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">5</text><text x="70" y="82" text-anchor="end" font-size="11" font-weight="700" fill="#B7791F">B</text><rect x="80" y="64" width="60" height="26" rx="4" fill="none" stroke="#C9D3DD" stroke-dasharray="4 3"/><text x="110" y="81" text-anchor="middle" font-size="10.5" fill="#9AAAB8">(1)</text><rect x="150" y="64" width="60" height="26" rx="4" fill="#FFF" stroke="#B7791F"/><text x="180" y="81" text-anchor="middle" font-size="12" font-weight="700" fill="#B7791F">4</text><rect x="220" y="64" width="60" height="26" rx="4" fill="#FFF" stroke="#B7791F"/><text x="250" y="81" text-anchor="middle" font-size="12" font-weight="700" fill="#B7791F">5</text><text x="110" y="106" text-anchor="middle" font-size="10" fill="#166B3A">없음→1</text><text x="180" y="106" text-anchor="middle" font-size="10" fill="#166B3A">1→4 늘림</text><text x="250" y="106" text-anchor="middle" font-size="10" fill="#166B3A">같음</text><text x="70" y="134" text-anchor="end" font-size="11" font-weight="700" fill="#1F8A4C">결과</text><rect x="80" y="116" width="60" height="26" rx="4" fill="#FFF" stroke="#1F8A4C"/><text x="110" y="133" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">3</text><rect x="150" y="116" width="60" height="26" rx="4" fill="#FFF" stroke="#1F8A4C"/><text x="180" y="133" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">4</text><rect x="220" y="116" width="60" height="26" rx="4" fill="#FFF" stroke="#1F8A4C"/><text x="250" y="133" text-anchor="middle" font-size="12" font-weight="700" fill="#1F8A4C">5</text>
<text x="440" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#D6455D">실패: (3, 4) + (3,)</text>
<text x="430" y="48" text-anchor="end" font-size="11" font-weight="700" fill="#3D4A8C">A</text><rect x="440" y="30" width="60" height="26" rx="4" fill="#FFF" stroke="#3D4A8C"/><text x="470" y="47" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">3</text><rect x="510" y="30" width="60" height="26" rx="4" fill="#FFF" stroke="#3D4A8C"/><text x="540" y="47" text-anchor="middle" font-size="12" font-weight="700" fill="#3D4A8C">4</text><text x="430" y="82" text-anchor="end" font-size="11" font-weight="700" fill="#B7791F">B</text><rect x="440" y="64" width="60" height="26" rx="4" fill="none" stroke="#C9D3DD" stroke-dasharray="4 3"/><text x="470" y="81" text-anchor="middle" font-size="10.5" fill="#9AAAB8">(1)</text><rect x="510" y="64" width="60" height="26" rx="4" fill="#FFF" stroke="#B7791F"/><text x="540" y="81" text-anchor="middle" font-size="12" font-weight="700" fill="#B7791F">3</text><text x="470" y="106" text-anchor="middle" font-size="10" fill="#166B3A">없음→1</text><text x="540" y="106" text-anchor="middle" font-size="10" fill="#D6455D">4 ≠ 3 ✗</text>
<text x="440" y="150" font-size="10.5" fill="#22303C">(3,) 은 오른쪽 정렬로 (1, 3) 취급</text><text x="440" y="168" font-size="10.5" fill="#166B3A">행마다 더하려면 b[:, None] → (3, 1)</text>
<text x="340" y="190" text-anchor="middle" font-size="10.5" fill="#22303C">오른쪽 끝부터 한 칸씩 짝지어 → 같거나, 한쪽이 1 이거나, 한쪽에 없으면 통과</text>
<text x="340" y="210" text-anchor="middle" font-size="10" fill="#5E6B78">점선 = 없는 차원을 왼쪽에 1 로 채운 자리 · 크기 1 축은 stride 0 으로 "늘려 읽는다" (복사 없음)</text>
<text x="340" y="228" text-anchor="middle" font-size="10" fill="#5E6B78">이미지 정규화: (32, 3, 224, 224) 와 맞추려면 mean 은 (3,) 이 아니라 (3, 1, 1)</text>
</svg>
<figcaption>브로드캐스팅 규칙을 칸으로 본 것. 두 shape 을 오른쪽 끝에 맞춰 세우고, 한 칸씩 왼쪽으로 가며 비교한다. 직관적으로는 "(3, 4) 행렬에 길이 3 벡터를 행마다 더하기"가 될 것 같지만, 오른쪽 정렬 때문에 3 은 4 와 맞붙어 실패한다.</figcaption>
</figure>

크기 1인 차원은 **늘어나서(stretch) 반복**된다. 실제로 메모리를 복사하지는 않고 stride를 0으로 두어 같은 값을 계속 읽는다. 그래서 브로드캐스팅은 공짜에 가깝다.

**통과하는 예**

| A | B | 결과 |
|---|---|---|
| `(3, 4)` | `(4,)` | `(3, 4)` |
| `(3, 1)` | `(1, 4)` | `(3, 4)` |
| `(32, 3, 224, 224)` | `(3, 1, 1)` | `(32, 3, 224, 224)` |
| `(5, 1, 3)` | `(2, 3)` | `(5, 2, 3)` |

**실패하는 예**

| A | B | 이유 |
|---|---|---|
| `(3, 4)` | `(3,)` | 오른쪽 끝이 4 vs 3 |
| `(2, 3)` | `(3, 2)` | 3 vs 2 |

> `(3, 4)` 와 `(3,)` 이 안 되는 게 직관에 어긋나 보이지만, 오른쪽 정렬이므로 `(3,)` 은 `(1, 3)` 으로 해석된다. 행 방향으로 더하고 싶으면 **`(3, 1)`** 로 만들어야 한다: `b.unsqueeze(1)` 또는 `b[:, None]`.

### 이미지 정규화가 브로드캐스팅의 교과서 예

```python
img = torch.randn(32, 3, 224, 224)          # (N, C, H, W)
mean = torch.tensor([0.485, 0.456, 0.406])  # (3,)
std  = torch.tensor([0.229, 0.224, 0.225])  # (3,)

# ✗ (3,) 는 오른쪽 정렬되어 W 차원(224)과 비교 → 실패
# img = (img - mean) / std

# ○ 채널 차원에 맞춰 (3,1,1) 로 만든다
mean = mean.view(3, 1, 1)
std  = std.view(3, 1, 1)
img = (img - mean) / std     # (32,3,224,224) ↔ (3,1,1) → OK
```

## 2. 조용한 브로드캐스팅 — 가장 위험한 버그

shape이 안 맞으면 에러가 나서 오히려 안전하다. **진짜 위험한 것은 의도치 않게 브로드캐스팅이 성공하는 경우**다.

```python
pred   = torch.randn(32, 1)    # 모델 출력 (squeeze 를 깜빡함)
target = torch.randn(32)       # 정답

loss = ((pred - target) ** 2).mean()
```

`(32, 1)` 과 `(32,)` 는 브로드캐스팅되어 **`(32, 32)`** 가 된다. 에러 없이 돌아가고, 손실은 완전히 엉뚱한 값이 되며, 학습은 수렴하지 않는다. **원인을 찾는 데 몇 시간이 걸리는 대표적인 버그**다.

<figure>
<svg width="680" viewBox="0 0 680 240" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="20" font-size="11.5" font-weight="700" fill="#22303C">pred (5, 1) − target (5,) → (5, 5)</text>
<rect x="30" y="40" width="40" height="24" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="50" y="56" text-anchor="middle" font-size="10.5" fill="#3D4A8C">p1</text><rect x="30" y="68" width="40" height="24" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="50" y="84" text-anchor="middle" font-size="10.5" fill="#3D4A8C">p2</text><rect x="30" y="96" width="40" height="24" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="50" y="112" text-anchor="middle" font-size="10.5" fill="#3D4A8C">p3</text><rect x="30" y="124" width="40" height="24" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="50" y="140" text-anchor="middle" font-size="10.5" fill="#3D4A8C">p4</text><rect x="30" y="152" width="40" height="24" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="50" y="168" text-anchor="middle" font-size="10.5" fill="#3D4A8C">p5</text>
<rect x="110" y="40" width="40" height="24" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="130" y="56" text-anchor="middle" font-size="10.5" fill="#8A4B12">t1</text><rect x="156" y="40" width="40" height="24" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="176" y="56" text-anchor="middle" font-size="10.5" fill="#8A4B12">t2</text><rect x="202" y="40" width="40" height="24" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="222" y="56" text-anchor="middle" font-size="10.5" fill="#8A4B12">t3</text><rect x="248" y="40" width="40" height="24" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="268" y="56" text-anchor="middle" font-size="10.5" fill="#8A4B12">t4</text><rect x="294" y="40" width="40" height="24" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="314" y="56" text-anchor="middle" font-size="10.5" fill="#8A4B12">t5</text>
<rect x="110" y="74" width="40" height="24" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="130" y="90" text-anchor="middle" font-size="9.5" fill="#166B3A">p1−t1</text><rect x="156" y="74" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="176" y="90" text-anchor="middle" font-size="9.5" fill="#D6455D">p1−t2</text><rect x="202" y="74" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="222" y="90" text-anchor="middle" font-size="9.5" fill="#D6455D">p1−t3</text><rect x="248" y="74" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="268" y="90" text-anchor="middle" font-size="9.5" fill="#D6455D">p1−t4</text><rect x="294" y="74" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="314" y="90" text-anchor="middle" font-size="9.5" fill="#D6455D">p1−t5</text><rect x="110" y="102" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="130" y="118" text-anchor="middle" font-size="9.5" fill="#D6455D">p2−t1</text><rect x="156" y="102" width="40" height="24" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="176" y="118" text-anchor="middle" font-size="9.5" fill="#166B3A">p2−t2</text><rect x="202" y="102" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="222" y="118" text-anchor="middle" font-size="9.5" fill="#D6455D">p2−t3</text><rect x="248" y="102" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="268" y="118" text-anchor="middle" font-size="9.5" fill="#D6455D">p2−t4</text><rect x="294" y="102" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="314" y="118" text-anchor="middle" font-size="9.5" fill="#D6455D">p2−t5</text><rect x="110" y="130" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="130" y="146" text-anchor="middle" font-size="9.5" fill="#D6455D">p3−t1</text><rect x="156" y="130" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="176" y="146" text-anchor="middle" font-size="9.5" fill="#D6455D">p3−t2</text><rect x="202" y="130" width="40" height="24" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="222" y="146" text-anchor="middle" font-size="9.5" fill="#166B3A">p3−t3</text><rect x="248" y="130" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="268" y="146" text-anchor="middle" font-size="9.5" fill="#D6455D">p3−t4</text><rect x="294" y="130" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="314" y="146" text-anchor="middle" font-size="9.5" fill="#D6455D">p3−t5</text><rect x="110" y="158" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="130" y="174" text-anchor="middle" font-size="9.5" fill="#D6455D">p4−t1</text><rect x="156" y="158" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="176" y="174" text-anchor="middle" font-size="9.5" fill="#D6455D">p4−t2</text><rect x="202" y="158" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="222" y="174" text-anchor="middle" font-size="9.5" fill="#D6455D">p4−t3</text><rect x="248" y="158" width="40" height="24" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="268" y="174" text-anchor="middle" font-size="9.5" fill="#166B3A">p4−t4</text><rect x="294" y="158" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="314" y="174" text-anchor="middle" font-size="9.5" fill="#D6455D">p4−t5</text><rect x="110" y="186" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="130" y="202" text-anchor="middle" font-size="9.5" fill="#D6455D">p5−t1</text><rect x="156" y="186" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="176" y="202" text-anchor="middle" font-size="9.5" fill="#D6455D">p5−t2</text><rect x="202" y="186" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="222" y="202" text-anchor="middle" font-size="9.5" fill="#D6455D">p5−t3</text><rect x="248" y="186" width="40" height="24" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="268" y="202" text-anchor="middle" font-size="9.5" fill="#D6455D">p5−t4</text><rect x="294" y="186" width="40" height="24" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="314" y="202" text-anchor="middle" font-size="9.5" fill="#166B3A">p5−t5</text>
<g font-size="10.5" fill="#22303C"><text x="370" y="60" font-weight="700" fill="#166B3A">초록 대각선만 의도한 값 (5 개)</text><text x="370" y="80" font-weight="700" fill="#D6455D">빨강 20 개는 다른 샘플끼리의 차</text>
<text x="370" y="112">.mean() 은 25 개를 평균 → 모든 예측이</text><text x="370" y="128">모든 정답의 평균 쪽으로 끌려간다</text><text x="370" y="160">에러 없음 · 손실은 줄어드는 것처럼 보임</text><text x="370" y="176">· 모델은 평균값만 내뱉게 된다</text>
<text x="370" y="210" font-weight="700" fill="#166B3A">해결: pred.squeeze(-1) 후 계산</text><text x="370" y="226" fill="#5E6B78">또는 assert pred.shape == target.shape</text></g>
</svg>
<figcaption>가장 위험한 shape 버그. 회귀 모델의 출력 (N, 1) 과 타깃 (N,) 을 그대로 빼면, 브로드캐스팅이 "성공"해 N×N 행렬이 된다. 실제로 원하는 것은 대각선의 N 개뿐인데 다른 샘플끼리의 차이 N²−N 개가 함께 평균되므로, 모델은 각 입력에 맞는 값 대신 전체 평균을 맞히는 쪽으로 학습된다.</figcaption>
</figure>

> 회귀 문제에서 모델 출력은 `(N, 1)`, 타깃은 `(N,)` 인 경우가 매우 흔하다. 손실 계산 직전에 **`pred.squeeze(-1)`** 로 맞추는 것을 습관화하자. PyTorch가 `UserWarning` 을 띄워주는 경우도 있으니 경고를 무시하지 말 것.

## 3. 차원 추가와 제거

```python
x = torch.randn(3, 4)

x.unsqueeze(0).shape     # (1, 3, 4)  — 배치 차원 추가
x.unsqueeze(1).shape     # (3, 1, 4)
x.unsqueeze(-1).shape    # (3, 4, 1)

x[None].shape            # (1, 3, 4)  — unsqueeze(0) 과 동일
x[:, None].shape         # (3, 1, 4)
```

`None` 인덱싱이 더 짧아서 실무 코드에 자주 보인다. 둘은 완전히 같다.

```python
y = torch.randn(1, 3, 1, 4)
y.squeeze().shape        # (3, 4)  — 크기 1인 차원 전부 제거
y.squeeze(0).shape       # (3, 1, 4) — 0번만 제거
```

> **`squeeze()` 를 인자 없이 쓰지 마라.** 배치 크기가 우연히 1인 마지막 배치에서 배치 차원까지 사라져 shape이 달라진다. 항상 **`squeeze(dim)`** 으로 어느 차원인지 명시한다.

## 4. 인덱싱 세 가지

### ① 기본 슬라이싱 — 뷰

```python
x = torch.randn(10, 5)
x[0]        # (5,)   0번 행
x[:, 2]     # (10,)  2번 열
x[2:5]      # (3, 5)
x[..., -1]  # (10,)  마지막 차원의 끝
```

`...`(Ellipsis)는 "나머지 차원 전부"라는 뜻이다. 차원 수가 바뀌어도 동작하는 코드를 쓸 때 유용하다.

### ② 팬시 인덱싱 — 복사

```python
idx = torch.tensor([0, 3, 7])
x[idx]              # (3, 5) — 0, 3, 7번 행만 (복사)
x[[0, 0, 1]]        # 중복 선택도 가능
```

### ③ 불리언 마스킹 — 복사

```python
mask = x[:, 0] > 0        # (10,) bool
x[mask]                   # 조건을 만족하는 행만
x[x > 0] = 0              # 조건부 대입
```

**마스킹은 결과 크기를 미리 알 수 없다.** 그래서 GPU에서 동기화를 일으켜 느릴 수 있다. 학습 루프 안쪽에서는 가능하면 `torch.where` 로 바꾼다.

```python
torch.where(x > 0, x, torch.zeros_like(x))    # ReLU 와 같은 결과, 크기 고정
```

## 5. gather — 배치별로 다른 인덱스 뽑기

강화학습과 시퀀스 모델에서 반복적으로 나오는 패턴이다. "배치의 각 샘플마다 서로 다른 위치의 값을 뽑고 싶다."

```python
q = torch.randn(32, 4)                   # 배치 32, 행동 4개의 Q값
action = torch.randint(0, 4, (32,))      # 각 샘플이 선택한 행동

# ✗ q[action] 은 행을 고르는 것이지 원하는 게 아니다
q_selected = q.gather(1, action.unsqueeze(1)).squeeze(1)   # (32,)
```

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="20" font-size="11" font-weight="700" fill="#22303C">q (3, 4)</text>
<rect x="20" y="30" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="46" y="48" text-anchor="middle" font-size="11" fill="#22303C">0.1</text><rect x="76" y="30" width="52" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="102" y="48" text-anchor="middle" font-size="11" fill="#22303C">0.7</text><rect x="132" y="30" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="158" y="48" text-anchor="middle" font-size="11" fill="#22303C">-0.2</text><rect x="188" y="30" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="214" y="48" text-anchor="middle" font-size="11" fill="#22303C">0.4</text><rect x="20" y="62" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="46" y="80" text-anchor="middle" font-size="11" fill="#22303C">0.5</text><rect x="76" y="62" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="102" y="80" text-anchor="middle" font-size="11" fill="#22303C">0.3</text><rect x="132" y="62" width="52" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="158" y="80" text-anchor="middle" font-size="11" fill="#22303C">0.9</text><rect x="188" y="62" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="214" y="80" text-anchor="middle" font-size="11" fill="#22303C">-0.1</text><rect x="20" y="94" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="46" y="112" text-anchor="middle" font-size="11" fill="#22303C">-0.3</text><rect x="76" y="94" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="102" y="112" text-anchor="middle" font-size="11" fill="#22303C">0.2</text><rect x="132" y="94" width="52" height="28" rx="3" fill="#F4F7F9" stroke="#C9D3DD" stroke-width="1"/><text x="158" y="112" text-anchor="middle" font-size="11" fill="#22303C">0</text><rect x="188" y="94" width="52" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="2"/><text x="214" y="112" text-anchor="middle" font-size="11" fill="#22303C">0.8</text>
<text x="270" y="20" font-size="11" font-weight="700" fill="#8A4B12">action.unsqueeze(1) (3, 1)</text>
<rect x="290" y="30" width="52" height="28" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="316" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">1</text><rect x="290" y="62" width="52" height="28" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="316" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">2</text><rect x="290" y="94" width="52" height="28" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="316" y="112" text-anchor="middle" font-size="11" font-weight="700" fill="#8A4B12">3</text>
<text x="460" y="20" font-size="11" font-weight="700" fill="#166B3A">q.gather(1, idx) (3, 1)</text>
<rect x="480" y="30" width="52" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="506" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">0.7</text><text x="545" y="48" font-size="10" fill="#5E6B78">= q[0, 1]</text><rect x="480" y="62" width="52" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="506" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">0.9</text><text x="545" y="80" font-size="10" fill="#5E6B78">= q[1, 2]</text><rect x="480" y="94" width="52" height="28" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="506" y="112" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">0.8</text><text x="545" y="112" font-size="10" fill="#5E6B78">= q[2, 3]</text>
<text x="340" y="150" text-anchor="middle" font-size="10.5" fill="#22303C">out[i][0] = q[i][ idx[i][0] ] — dim=1 축에서만 idx 값을 쓰고, 나머지 축은 위치 그대로</text>
<text x="340" y="170" text-anchor="middle" font-size="10.5" fill="#D6455D">q[action] 은 "행을 통째로" 고르는 다른 연산 — 여기선 3 이 행 범위 밖이라 에러, 범위 안이어도 (3, 4)</text>
<text x="340" y="190" text-anchor="middle" font-size="10" fill="#5E6B78">결과 shape = idx 의 shape · 마지막에 .squeeze(1) 로 (3,)</text>
</svg>
<figcaption>gather 의 동작. 배치의 각 행마다 다른 열 하나씩을 뽑고 싶을 때 쓴다(DQN 에서 실제로 한 행동의 Q 값, 언어모델에서 정답 토큰의 로그확률). index 텐서가 결과의 모양을 정하고, 지정한 축에서만 index 값을 주소로 쓴다.</figcaption>
</figure>

`gather(dim, index)` 는 **index 의 shape이 결과 shape** 이고, `dim` 축에서만 index 값을 사용한다. 그래서 `action` 을 `(32, 1)` 로 만들어 넣고 다시 `squeeze` 한다.

## 6. 행렬 곱 세 가지를 구분한다

| 연산 | 의미 | 예 |
|---|---|---|
| `a * b` | **원소별 곱** (브로드캐스팅) | `(3,4) * (3,4) → (3,4)` |
| `a @ b`, `torch.matmul` | 행렬 곱 (**배치 지원**) | `(32,3,4) @ (32,4,5) → (32,3,5)` |
| `torch.mm` | 2D 전용 행렬 곱 | 3D 넣으면 에러 |

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="12" font-weight="700" fill="#D6455D">a * b — 원소별 곱</text><text x="20" y="40" font-size="10.5" fill="#22303C">(3, 4) * (3, 4) → (3, 4)</text><text x="360" y="22" font-size="12" font-weight="700" fill="#3D4A8C">a @ b — 배치 행렬곱</text><text x="360" y="40" font-size="10.5" fill="#22303C">(32, 3, 4) @ (4, 5) → (32, 3, 5)</text>
<rect x="30" y="54" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="52" y="54" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="74" y="54" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="96" y="54" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="30" y="76" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="52" y="76" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="74" y="76" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="96" y="76" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="30" y="98" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="52" y="98" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="74" y="98" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="96" y="98" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><text x="130" y="86" font-size="14" fill="#5E6B78">⊙</text><rect x="150" y="54" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="172" y="54" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="194" y="54" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="216" y="54" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="150" y="76" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="172" y="76" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="194" y="76" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="216" y="76" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="150" y="98" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="172" y="98" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="194" y="98" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/><rect x="216" y="98" width="20" height="20" fill="#FDF1F3" stroke="#D6455D"/>
<text x="150" y="140" text-anchor="middle" font-size="10" fill="#5E6B78">같은 자리끼리 곱 — 합 없음</text>
<rect x="404" y="72" width="88" height="66" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="396" y="66" width="88" height="66" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="388" y="60" width="88" height="66" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="380" y="54" width="88" height="66" fill="#E4E8F8" stroke="#3D4A8C"/><text x="440" y="100" text-anchor="middle" font-size="10" fill="#3D4A8C">3×4 × 32</text>
<text x="494" y="96" font-size="14" fill="#5E6B78">@</text><rect x="508" y="58" width="60" height="70" fill="#E7F5EC" stroke="#1F8A4C"/><text x="538" y="98" text-anchor="middle" font-size="10" fill="#166B3A">4×5</text>
<text x="574" y="90" font-size="14" fill="#5E6B78">=</text><rect x="610" y="73" width="60" height="54" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="604" y="68" width="60" height="54" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="598" y="63" width="60" height="54" fill="#E4E8F8" stroke="#3D4A8C"/><rect x="592" y="58" width="60" height="54" fill="#E4E8F8" stroke="#3D4A8C"/>
<text x="510" y="150" text-anchor="middle" font-size="10" fill="#5E6B78">마지막 두 축이 행렬, 앞쪽 32 는 브로드캐스팅 — 같은 4×5 를 32 번 곱함</text>
<text x="340" y="180" text-anchor="middle" font-size="10.5" fill="#D6455D">(3, 4) * (4,) 도 브로드캐스팅으로 "성공"한다 — @ 를 쓸 자리에 * 를 쓰면 에러 없이 틀린다</text>
</svg>
<figcaption>두 곱셈의 차이. * 는 같은 위치 원소끼리 곱하고(브로드캐스팅 포함), @ 는 마지막 두 축을 행렬로 보고 곱한 뒤 앞쪽 축은 배치로 다룬다. nn.Linear 가 (배치, 시퀀스, 특징) 입력에 같은 가중치 행렬을 곱할 수 있는 것도 이 배치 규칙 덕분이다.</figcaption>
</figure>

**`matmul` 의 배치 규칙**: 마지막 두 차원이 행렬로 취급되고, 앞의 차원들은 브로드캐스팅된다.

$$(32, 3, 4) \times (4, 5) \rightarrow (32, 3, 5)$$

`(4,5)` 는 배치 차원이 없으니 32개 배치 전부에 같은 행렬을 곱한다. 이것이 `nn.Linear` 가 내부적으로 하는 일이다.

> `*` 와 `@` 를 헷갈려 쓰면 **에러 없이 브로드캐스팅되어** 엉뚱한 결과가 나온다. `(3,4) * (4,)` 는 통과한다. 곱셈 기호를 쓸 때마다 "원소별인가 행렬곱인가"를 의식하자.

## 7. shape 디버깅 습관

```python
def forward(self, x):
    print(f"input      {x.shape}")
    x = self.conv1(x);  print(f"after conv1 {x.shape}")
    x = self.pool(x);   print(f"after pool  {x.shape}")
    ...
```

원시적이지만 가장 빠르다. 더 나은 방법은 **assert 를 코드에 박아두는 것**이다.

```python
assert x.ndim == 4, f"expected (N,C,H,W), got {x.shape}"
B, C, H, W = x.shape
...
assert out.shape == (B, self.num_classes), f"{out.shape}"
```

shape을 변수로 풀어 쓰면 코드가 자기 문서가 되고, 잘못된 입력이 들어왔을 때 **에러가 발생 지점에서** 난다. 딥러닝 디버깅에서 이게 결정적이다.

## 정리

- 브로드캐스팅은 **오른쪽부터** 맞춘다. 같거나 · 1이거나 · 없거나.
- 가장 무서운 건 에러가 아니라 **조용히 성공하는 브로드캐스팅** — `(N,1)` vs `(N,)`
- `squeeze()` 는 인자 없이 쓰지 않는다
- 배치별 인덱스 선택은 **`gather`**
- `*`(원소별) 과 `@`(행렬곱) 을 항상 의식한다
- shape은 print 말고 **assert 와 언패킹**으로 관리한다
- `(N,1) − (N,)` 은 N×N 이 되어 **대각선 N 개 대신 N² 개를 평균**한다 — 모델이 평균만 맞히게 된다.
- `gather` 결과의 shape 은 **index 의 shape** 이고, 지정한 축에서만 index 값을 주소로 쓴다.
