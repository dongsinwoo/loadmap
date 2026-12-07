---
id: pt-autograd
title: "자동미분 — 그래프는 언제 생기고 언제 사라지는가"
level: core
minutes: 35
tags: ["autograd", "backward", "detach"]
prereq: [pt-tensor-basics]
summary: "requires_grad, 그래프 소멸, 기울기 누적, 메모리"
---

> **자동미분(automatic differentiation)** 이란 함수를 계산하면서 동시에 그 함수의 미분값을 계산하는 기법이다. PyTorch는 연산을 수행할 때마다 "무슨 연산을 했는지"를 그래프에 기록해 두었다가, 역방향으로 훑으며 연쇄법칙을 적용한다. 이걸 이해하지 못하면 메모리 누수와 "기울기가 None" 오류에서 벗어날 수 없다.

## 1. requires_grad — 추적 스위치

```python
x = torch.tensor([2.0], requires_grad=True)
y = x ** 2 + 3 * x
y.backward()
print(x.grad)     # tensor([7.])
```

$$y = x^2 + 3x \implies \frac{dy}{dx} = 2x + 3 \Big|_{x=2} = 7$$

<figure>
<svg width="680" viewBox="0 0 680 250" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pa1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="pa2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<rect x="20" y="95" width="100" height="46" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="70" y="115" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">x = 2</text><text x="70" y="130" text-anchor="middle" font-size="10" fill="#3D4A8C">leaf · requires_grad</text>
<rect x="170" y="30" width="110" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="225" y="49" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">PowBackward</text><text x="225" y="64" text-anchor="middle" font-size="10" fill="#22303C">a = x² = 4</text><rect x="170" y="160" width="110" height="44" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="225" y="179" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">MulBackward</text><text x="225" y="194" text-anchor="middle" font-size="10" fill="#22303C">b = 3x = 6</text>
<rect x="330" y="95" width="110" height="46" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="385" y="115" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">AddBackward</text><text x="385" y="130" text-anchor="middle" font-size="10" fill="#22303C">y = a + b = 10</text><rect x="500" y="95" width="150" height="46" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="575" y="115" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">y.backward()</text><text x="575" y="130" text-anchor="middle" font-size="10" fill="#D6455D">∂y/∂y = 1</text>
<g stroke="#3D4A8C" stroke-width="1.6" fill="none" marker-end="url(#pa1)"><path d="M120,108 L168,60"/><path d="M120,128 L168,178"/><path d="M280,52 L328,108"/><path d="M280,182 L328,128"/></g>
<g stroke="#D6455D" stroke-width="1.6" fill="none" stroke-dasharray="5 3" marker-end="url(#pa2)"><path d="M498,128 H442"/><path d="M330,100 Q300,70 282,62"/><path d="M330,136 Q300,170 282,176"/><path d="M168,44 Q130,60 122,100"/><path d="M168,190 Q130,170 122,136"/></g>
<g font-size="10.5" font-weight="700" fill="#D6455D"><text x="470" y="150">1</text><text x="300" y="66">1</text><text x="300" y="178">1</text><text x="20" y="80">1 × 2x = 4</text><text x="96" y="208">1 × 3 = 3</text></g>
<text x="40" y="232" font-size="11" font-weight="700" fill="#22303C">x.grad = 4 + 3 = 7</text><text x="190" y="232" font-size="10.5" fill="#5E6B78">— 두 경로에서 온 기울기가 잎 노드에서 더해진다 (연쇄법칙 + 다변수 합)</text>
<g font-size="10.5"><text x="20" y="20" fill="#3D4A8C">━ 순전파: 값 계산 + grad_fn 기록</text><text x="300" y="20" fill="#D6455D">- - 역전파: 각 노드가 받은 기울기 × 국소 미분</text></g>
</svg>
<figcaption>y = x² + 3x 의 계산 그래프(x = 2). 순전파 중 PyTorch 는 각 결과 텐서에 그것을 만든 연산(grad_fn)과 역전파에 필요한 값(여기서는 x)을 붙여 둔다. backward 는 출력에서 1 을 출발시켜 각 노드의 국소 미분을 곱해 거꾸로 내려보내고, 한 텐서로 여러 경로가 모이면 기울기를 더한다. 중간 노드 a, b 의 기울기는 계산은 되지만 저장되지 않고, 잎 노드 x 에만 .grad 로 남는다.</figcaption>
</figure>

**규칙: 입력 중 하나라도 `requires_grad=True` 면 출력도 `requires_grad=True` 가 된다.** 이렇게 그래프가 전파된다.

```python
a = torch.randn(3)                       # requires_grad=False
b = torch.randn(3, requires_grad=True)
c = a + b
print(c.requires_grad)   # True
```

`nn.Module` 의 파라미터(`nn.Parameter`)는 **기본적으로 `requires_grad=True`** 다. 그래서 별도 설정 없이 모델을 학습시킬 수 있다.

## 2. 잎 노드(leaf)에만 grad가 쌓인다

```python
x = torch.tensor([2.0], requires_grad=True)   # leaf
y = x * 3                                      # non-leaf (연산의 결과)
z = y.sum()
z.backward()

print(x.grad)   # tensor([3.])
print(y.grad)   # None + UserWarning
```

**잎 노드(leaf tensor)** 란 사용자가 직접 만든 텐서다. 연산으로 생긴 중간 텐서에는 메모리 절약을 위해 `.grad` 를 저장하지 않는다. 중간값의 기울기가 정말 필요하면:

```python
y.retain_grad()      # backward 전에 호출
```

> "`.grad` 가 `None` 인데요?" 의 원인은 대부분 셋 중 하나다. ① `requires_grad=False` ② 잎 노드가 아님 ③ `backward()` 를 아직 안 부름. 이 순서로 확인한다.

## 3. backward 는 스칼라에서만 부른다

```python
loss = criterion(pred, y)   # 스칼라
loss.backward()             # OK
```

벡터에서 부르면 에러가 난다.

```python
out = model(x)              # (32, 10)
out.backward()              # RuntimeError: grad can be implicitly created only for scalar outputs
```

이유는 수학적이다. 야코비 행렬 전체를 만드는 대신 PyTorch는 **벡터-야코비 곱(VJP)** 만 계산한다. 그래서 출력이 벡터라면 "어느 방향으로" 미분할지 알려줘야 한다.

$$\text{backward}(v): \quad \frac{\partial (v \cdot \text{out})}{\partial x} = v^\top J$$

```python
out.backward(torch.ones_like(out))   # 모든 방향 1 = out.sum().backward() 와 동일
```

실무에서는 손실이 항상 스칼라이므로 이 문제를 만날 일이 거의 없다. **만난다면 손실에 `.mean()` 이나 `.sum()` 을 빼먹은 것**이다.

## 4. 기울기는 덮어쓰지 않고 누적된다

```python
x = torch.tensor([2.0], requires_grad=True)
(x * 3).backward()
print(x.grad)    # tensor([3.])
(x * 3).backward()
print(x.grad)    # tensor([6.])  ← 누적됐다!
```

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="170" x2="610" y2="170" stroke="#9AAAB8"/>
<rect x="88" y="146" width="20" height="24" fill="#D6455D" opacity="0.8"/><text x="98" y="141" text-anchor="middle" font-size="10" fill="#D6455D">3</text><rect x="112" y="146" width="20" height="24" fill="#1F8A4C" opacity="0.8"/><text x="122" y="141" text-anchor="middle" font-size="10" fill="#166B3A">3</text><text x="110" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">배치 1</text><rect x="218" y="122" width="20" height="48" fill="#D6455D" opacity="0.8"/><text x="228" y="117" text-anchor="middle" font-size="10" fill="#D6455D">6</text><rect x="242" y="146" width="20" height="24" fill="#1F8A4C" opacity="0.8"/><text x="252" y="141" text-anchor="middle" font-size="10" fill="#166B3A">3</text><text x="240" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">배치 2</text><rect x="348" y="98" width="20" height="72" fill="#D6455D" opacity="0.8"/><text x="358" y="93" text-anchor="middle" font-size="10" fill="#D6455D">9</text><rect x="372" y="146" width="20" height="24" fill="#1F8A4C" opacity="0.8"/><text x="382" y="141" text-anchor="middle" font-size="10" fill="#166B3A">3</text><text x="370" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">배치 3</text><rect x="478" y="74" width="20" height="96" fill="#D6455D" opacity="0.8"/><text x="488" y="69" text-anchor="middle" font-size="10" fill="#D6455D">12</text><rect x="502" y="146" width="20" height="24" fill="#1F8A4C" opacity="0.8"/><text x="512" y="141" text-anchor="middle" font-size="10" fill="#166B3A">3</text><text x="500" y="188" text-anchor="middle" font-size="10.5" fill="#5E6B78">배치 4</text>
<g font-size="11" font-weight="700"><rect x="80" y="20" width="12" height="12" fill="#D6455D"/><text x="98" y="30" fill="#D6455D">zero_grad 없음: x.grad 가 3, 6, 9, 12 로 계속 커짐</text><rect x="80" y="40" width="12" height="12" fill="#1F8A4C"/><text x="98" y="50" fill="#166B3A">매 스텝 zero_grad: 항상 그 배치의 기울기 3</text></g>
<text x="340" y="206" text-anchor="middle" font-size="10" fill="#5E6B78">(x * 3).backward() 를 배치마다 반복했을 때의 x.grad — 기울기는 .grad 에 "더해진다"</text>
</svg>
<figcaption>기울기 누적의 동작. backward 는 .grad 를 덮어쓰지 않고 더하므로, 초기화하지 않으면 n 번째 스텝의 업데이트가 앞선 모든 배치 기울기의 합이 되어 사실상 학습률이 점점 커지는 것과 같다. 반대로 이 성질을 이용하면 작은 배치 4 개의 기울기를 모은 뒤 한 번 step 해 큰 배치를 흉내낼 수 있다 — 이때 손실을 누적 횟수로 나눠야 평균이 된다.</figcaption>
</figure>

이게 학습 루프에서 **`optimizer.zero_grad()`** 를 반드시 불러야 하는 이유다. 안 부르면 배치를 거듭할수록 기울기가 누적되어 학습이 망가진다.

> 이 설계는 실수 유발처럼 보이지만 의도된 것이다. **기울기 누적(gradient accumulation)** 으로 GPU 메모리보다 큰 배치를 흉내낼 수 있기 때문이다.

```python
accum_steps = 4
optimizer.zero_grad()
for i, (xb, yb) in enumerate(loader):
    loss = criterion(model(xb), yb) / accum_steps   # 스케일 나누기를 잊지 말 것
    loss.backward()
    if (i + 1) % accum_steps == 0:
        optimizer.step()
        optimizer.zero_grad()
```

배치 8을 4번 누적하면 배치 32와 (거의) 같은 효과다. **손실을 `accum_steps` 로 나누는 것**이 핵심 — 안 나누면 기울기 크기가 4배가 된다.

## 5. 그래프는 backward 한 번에 사라진다

```python
loss.backward()
loss.backward()   # RuntimeError: Trying to backward through the graph a second time
```

메모리 절약을 위해 backward 직후 중간 버퍼가 해제된다. 정말 두 번 필요하면 `retain_graph=True` 를 준다.

> **`retain_graph=True` 는 대부분 잘못된 처방이다.** 이 에러가 나면 보통 "루프 밖에서 만든 텐서를 루프 안에서 계속 쓰고 있다"가 진짜 원인이다. GAN처럼 정말 두 번 역전파해야 하는 구조가 아니라면, 먼저 코드 구조를 의심하라. 무심코 붙이면 메모리 사용량이 계속 늘어난다.

## 6. 그래프를 끊는 세 가지 방법

| 방법 | 범위 | 용도 |
|---|---|---|
| `x.detach()` | 텐서 하나 | 그래프에서 분리한 **뷰** 를 얻는다 |
| `with torch.no_grad():` | 블록 | **추론, 검증, 파라미터 수동 업데이트** |
| `torch.inference_mode()` | 블록 | `no_grad` 보다 더 빠른 추론 전용 |

```python
model.eval()
with torch.no_grad():
    for xb, yb in val_loader:
        pred = model(xb)
        ...
```

**검증 루프에서 `no_grad` 를 빼먹으면** 그래프가 계속 쌓여 OOM(메모리 부족)이 난다. 검증은 역전파를 하지 않으므로 그래프가 해제되지도 않는다. 가장 흔한 OOM 원인이다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<line x1="70" y1="180" x2="590" y2="180" stroke="#9AAAB8"/><line x1="70" y1="30" x2="70" y2="180" stroke="#9AAAB8"/>
<line x1="70" y1="54" x2="590" y2="54" stroke="#D6455D" stroke-dasharray="5 3"/><text x="586" y="49" text-anchor="end" font-size="10" fill="#D6455D">GPU 메모리 한계 → OOM</text>
<polyline points="80,156 130,145 180,133 230,122 280,110 330,99 380,88 430,76 480,65 530,53 580,42" fill="none" stroke="#D6455D" stroke-width="2.4"/>
<polyline points="80,156 130,149 180,149 230,149 280,149 330,149 380,149 430,149 480,149 530,149 580,149" fill="none" stroke="#1F8A4C" stroke-width="2.4"/>
<polyline points="80,156 130,120 180,151 230,120 280,151 330,120 380,151 430,120 480,151 530,120 580,151" fill="none" stroke="#3D4A8C" stroke-width="1.8" stroke-dasharray="4 3"/>
<g font-size="10.5" font-weight="700"><text x="340" y="67" text-anchor="end" fill="#D6455D" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">검증 + no_grad 없음 + 출력을 리스트에 누적 ↗</text><text x="380" y="167" fill="#166B3A" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">검증 + no_grad — 그래프를 만들지 않음</text><text x="95" y="106" fill="#3D4A8C" stroke="#FBFCFD" stroke-width="4" paint-order="stroke">학습: forward 로 쌓였다가 backward 로 해제</text></g>
<text x="330" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">반복 횟수 → · 세로: 활성값·그래프가 차지하는 메모리 (개념도)</text>
<text x="330" y="220" text-anchor="middle" font-size="10" fill="#5E6B78">backward 를 부르지 않는 루프에서 그래프에 물린 텐서를 보관하면, 그 그래프 전체가 해제되지 않는다</text>
</svg>
<figcaption>그래프가 메모리를 차지하는 기간. 학습 스텝에서는 순전파가 역전파용 중간값을 쌓고 backward 가 끝나면 해제한다(파랑). 검증 루프는 backward 를 부르지 않으므로, no_grad 없이 돌리면서 출력이나 손실 텐서를 리스트에 모으면 각 텐서에 매달린 그래프가 계속 살아남아 메모리가 단조 증가한다(빨강). no_grad 블록 안에서는 그래프 자체가 만들어지지 않는다(초록).</figcaption>
</figure>

> `model.eval()` 과 `torch.no_grad()` 는 **하는 일이 완전히 다르다.** `eval()` 은 Dropout을 끄고 BatchNorm을 추론 모드로 바꾸는 것이고, `no_grad()` 는 그래프 기록을 끄는 것이다. **검증할 때는 둘 다 필요하다.** 하나만 하면 조용히 틀린 결과가 나온다.

### detach 의 실전 용도

```python
# 로깅 — 그래프를 물고 있으면 메모리 누수
losses.append(loss.detach().cpu())

# 타깃 네트워크 (DQN) — 타깃 쪽으로는 기울기를 흘리지 않는다
target = reward + gamma * next_q.detach().max(1)[0]

# GAN 판별기 학습 — 생성기로 기울기가 가면 안 된다
d_fake = discriminator(fake_img.detach())
```

<figure>
<svg width="680" viewBox="0 0 680 214" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="230" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">그래프 기록 O</text><text x="480" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">torch.no_grad()</text>
<text x="96" y="66" text-anchor="end" font-size="11" font-weight="700" fill="#8A4B12">model.train()</text><text x="96" y="146" text-anchor="end" font-size="11" font-weight="700" fill="#8A4B12">model.eval()</text>
<rect x="110" y="36" width="240" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="230" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">학습: 정상</text><rect x="360" y="36" width="240" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D"/><text x="480" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">드롭아웃 켜진 채 예측</text><text x="480" y="84" text-anchor="middle" font-size="10.5" fill="#22303C">→ 결과가 매번 다름</text><rect x="110" y="116" width="240" height="70" rx="8" fill="#FDF1F3" stroke="#D6455D"/><text x="230" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">결과는 맞지만 메모리 낭비</text><text x="230" y="164" text-anchor="middle" font-size="10.5" fill="#22303C">→ 검증 OOM</text><rect x="360" y="116" width="240" height="70" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/><text x="480" y="144" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">검증·추론: 정상</text>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">eval() 은 "층의 동작"(Dropout·BatchNorm)을, no_grad() 는 "그래프 기록"을 바꾼다 — 서로 대신할 수 없다</text>
</svg>
<figcaption>두 스위치는 독립적이다. eval() 은 Dropout 을 끄고 BatchNorm 이 배치 통계 대신 이동평균을 쓰게 하는 "모델 동작" 스위치이고, no_grad() 는 연산 그래프를 기록하지 않는 "autograd" 스위치다. 검증에서 eval() 을 빼면 숫자가 조용히 틀리고, no_grad() 를 빼면 숫자는 맞지만 메모리가 샌다.</figcaption>
</figure>

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pa3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#3D4A8C"/></marker><marker id="pa4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="20" y="20" font-size="11.5" font-weight="700" fill="#22303C">GAN 판별기 학습 스텝</text>
<rect x="20" y="60" width="100" height="44" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="70" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">z (잡음)</text><rect x="150" y="60" width="110" height="44" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="205" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">생성기 G</text><rect x="300" y="60" width="90" height="44" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="345" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">fake</text><rect x="470" y="60" width="120" height="44" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="530" y="86" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">판별기 D</text><rect x="470" y="140" width="120" height="40" rx="8" fill="#FDF1F3" stroke="#D6455D" stroke-width="1.4"/><text x="530" y="164" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">D 손실</text>
<g stroke="#3D4A8C" stroke-width="1.5" fill="none" marker-end="url(#pa3)"><path d="M120,82 H148"/><path d="M260,82 H298"/><path d="M390,82 H468"/><path d="M530,104 V138"/></g>
<line x1="430" y1="50" x2="430" y2="118" stroke="#D6455D" stroke-width="3"/><text x="430" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#D6455D">.detach()</text>
<path d="M470,160 Q440,190 430,122" stroke="#D6455D" stroke-width="1.6" stroke-dasharray="5 3" fill="none" marker-end="url(#pa4)"/><text x="250" y="140" font-size="10.5" fill="#D6455D">역전파는 여기서 멈춤</text><text x="250" y="156" font-size="10.5" fill="#D6455D">→ G 의 .grad 에 쌓이지 않음</text>
<text x="20" y="140" font-size="10.5" fill="#22303C">detach 가 없으면 D 를 학습하는</text><text x="20" y="156" font-size="10.5" fill="#22303C">backward 가 G 까지 내려가</text><text x="20" y="172" font-size="10.5" fill="#22303C">G 의 기울기를 오염시킨다</text>
</svg>
<figcaption>detach 는 그래프의 특정 지점에서 역전파를 끊는다. 판별기 손실은 판별기만 고쳐야 하므로 생성기 출력을 detach 해서 넣고, DQN 의 타깃 값도 detach 해서 "쫓아갈 목표"가 학습 중 같이 움직이지 않게 한다. detach 된 텐서는 같은 메모리를 공유하는 뷰이므로 복사 비용은 없다.</figcaption>
</figure>

## 7. 파라미터 얼리기 (전이학습)

```python
for p in model.backbone.parameters():
    p.requires_grad = False

model.fc = nn.Linear(512, 10)   # 새 레이어는 requires_grad=True

optimizer = torch.optim.Adam(
    filter(lambda p: p.requires_grad, model.parameters()), lr=1e-3
)
```

> **옵티마이저에 얼린 파라미터를 넣지 마라.** 기울기가 `None` 이라 업데이트되지 않으니 결과는 같지만, weight decay가 있는 옵티마이저(AdamW)는 기울기와 무관하게 가중치를 감쇠시키므로 **얼린 레이어가 조용히 망가진다.** 반드시 `filter` 로 걸러 넣는다.

## 8. in-place 연산의 함정

`x += 1`, `x.relu_()`, `x[0] = 5` 처럼 밑줄로 끝나거나 제자리에서 값을 바꾸는 연산은 autograd와 충돌할 수 있다.

```
RuntimeError: one of the variables needed for gradient computation
has been modified by an inplace operation
```

역전파에 필요한 값을 덮어썼다는 뜻이다.

```python
x = self.conv(x)
x = F.relu(x, inplace=True)   # 보통 안전 (ReLU 미분에 입력값이 불필요)
x = x + residual              # ○
x += residual                 # ✗ 위험 — residual 이 다른 곳에서도 쓰이면 터진다
```

> **in-place 는 메모리가 정말 부족할 때만 쓴다.** 절약되는 메모리는 보통 몇 퍼센트인데, 디버깅 비용은 몇 시간이다. `nn.ReLU(inplace=True)` 정도가 관례적으로 허용되는 예외다.

## 9. 기울기 확인 — 학습이 안 될 때

```python
for name, p in model.named_parameters():
    if p.grad is None:
        print(f"{name}: grad is None")          # 그래프에서 끊겼다
    else:
        print(f"{name}: {p.grad.norm():.3e}")
```

| 증상 | 해석 |
|---|---|
| `None` | 그래프 연결이 끊김 (detach, no_grad, requires_grad=False) |
| `0.0` | 죽은 ReLU, 포화된 sigmoid |
| `1e-8` 이하 | **기울기 소실** — 초기화·정규화·구조를 본다 |
| `1e+4` 이상 / `nan` | **기울기 폭발** — 클리핑, lr 감소 |

```python
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)  # backward 후 step 전
```

## 정리

- `requires_grad` 는 전파된다. **잎 노드에만** `.grad` 가 쌓인다
- backward 는 스칼라에서. 기울기는 **누적**되므로 `zero_grad()` 필수
- 그래프는 backward 한 번에 소멸. `retain_graph=True` 는 대개 오진
- 검증 루프는 **`model.eval()` + `torch.no_grad()` 둘 다**
- 전이학습에서 얼린 파라미터는 옵티마이저에서도 제외
- 학습이 안 되면 **기울기 노름부터 찍어본다**
- 한 텐서로 여러 경로가 모이면 기울기가 **더해진다** — $y=x^2+3x$ 에서 $4+3=7$.
- `eval()` 은 층 동작, `no_grad()` 는 그래프 기록 — 둘은 서로를 대신하지 못한다.
