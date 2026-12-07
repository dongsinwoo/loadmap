---
id: pt-dataloader
title: "Dataset과 DataLoader — GPU를 굶기지 않는 법"
level: core
minutes: 31
tags: ["Dataset", "DataLoader", "collate"]
prereq: [pt-training-loop]
summary: "커스텀 데이터셋, 워커, collate_fn, 재현성"
---

> 학습이 느릴 때 사람들은 모델부터 의심하지만, 실제로는 **데이터 파이프라인이 병목인 경우가 훨씬 많다.** GPU가 다음 배치를 기다리며 놀고 있는 것이다. 이 장은 그 문제를 다룬다.

## 1. Dataset — 두 개의 메서드

```python
from torch.utils.data import Dataset

class MyDataset(Dataset):
    def __init__(self, paths, labels, transform=None):
        self.paths = paths
        self.labels = labels
        self.transform = transform

    def __len__(self):
        return len(self.paths)

    def __getitem__(self, idx):
        img = Image.open(self.paths[idx]).convert("RGB")
        if self.transform:
            img = self.transform(img)
        return img, self.labels[idx]
```

**`__getitem__` 은 샘플 하나만 반환한다.** 배치를 만드는 건 DataLoader의 일이다. 여기서 배치를 만들려 하면 모든 게 꼬인다.

> **`__init__` 에서 전체 데이터를 메모리에 올리지 마라.** 경로만 저장하고 `__getitem__` 에서 읽는 것이 핵심이다. 그래야 워커 프로세스가 병렬로 읽을 수 있고, 데이터가 RAM보다 커도 동작한다.

## 2. DataLoader — 주요 인자

```python
from torch.utils.data import DataLoader

train_loader = DataLoader(
    train_ds,
    batch_size=32,
    shuffle=True,          # 학습은 True, 검증/테스트는 False
    num_workers=4,         # 데이터 로딩 프로세스 수
    pin_memory=True,       # GPU 전송 가속
    drop_last=True,        # 마지막 불완전 배치 버림
    persistent_workers=True,
)
```

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pd1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="15" y="80" width="90" height="50" rx="8" fill="#F4F7F9" stroke="#9AAAB8" stroke-width="1.4"/><text x="60" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#22303C">Sampler</text><text x="60" y="117" text-anchor="middle" font-size="10" fill="#22303C">인덱스 순서</text><rect x="130" y="30" width="140" height="150" rx="8" fill="#FBF7EE" stroke="#B7791F" stroke-width="1.4"/><text x="200" y="109" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12"></text><text x="200" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8A4B12">워커 프로세스 ×N</text>
<rect x="142" y="62" width="116" height="28" rx="5" fill="#FFF" stroke="#B7791F"/><text x="200" y="80" text-anchor="middle" font-size="10" fill="#22303C">ds[i] ×B → collate_fn</text><rect x="142" y="98" width="116" height="28" rx="5" fill="#FFF" stroke="#B7791F"/><text x="200" y="116" text-anchor="middle" font-size="10" fill="#22303C">ds[i] ×B → collate_fn</text><rect x="142" y="134" width="116" height="28" rx="5" fill="#FFF" stroke="#B7791F"/><text x="200" y="152" text-anchor="middle" font-size="10" fill="#22303C">ds[i] ×B → collate_fn</text>
<rect x="300" y="80" width="110" height="50" rx="8" fill="#F3E9FB" stroke="#8B3DBE" stroke-width="1.4"/><text x="355" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#8B3DBE">큐 (prefetch)</text><text x="355" y="117" text-anchor="middle" font-size="10" fill="#8B3DBE">워커당 2 배치</text><rect x="440" y="80" width="100" height="50" rx="8" fill="#E4E8F8" stroke="#3D4A8C" stroke-width="1.4"/><text x="490" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3D4A8C">pin_memory</text><text x="490" y="117" text-anchor="middle" font-size="10" fill="#3D4A8C">고정 메모리</text><rect x="570" y="80" width="95" height="50" rx="8" fill="#E7F5EC" stroke="#1F8A4C" stroke-width="1.4"/><text x="617.5" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">GPU</text><text x="617.5" y="117" text-anchor="middle" font-size="10" fill="#166B3A">to(non_blocking)</text>
<g stroke="#5E6B78" stroke-width="1.5" fill="none" marker-end="url(#pd1)"><path d="M105,105 H128"/><path d="M270,105 H298"/><path d="M410,105 H438"/><path d="M540,105 H568"/></g>
<text x="340" y="206" text-anchor="middle" font-size="10.5" fill="#5E6B78">__getitem__ 은 샘플 하나 · 배치는 collate_fn 이 쌓는다 · GPU 가 계산하는 동안 워커들이 다음 배치를 미리 준비</text>
</svg>
<figcaption>DataLoader 내부의 흐름. Sampler 가 정한 인덱스를 워커 프로세스들이 나눠 받아 각자 샘플을 읽고 변환한 뒤 collate_fn 으로 배치를 만들어 큐에 넣는다. 메인 프로세스는 큐에서 배치를 꺼내 고정 메모리를 거쳐 GPU 로 보낸다. 이 생산 라인이 GPU 계산보다 느리면, 아무리 빠른 GPU 도 배치를 기다리며 논다.</figcaption>
</figure>

| 인자 | 의미 | 실무 기준 |
|---|---|---|
| `shuffle` | 매 에폭 순서 섞기 | **학습 True, 검증 False** |
| `num_workers` | 로딩 프로세스 수 | CPU 코어 수 근처, 4~8부터 시도 |
| `pin_memory` | 고정 메모리 사용 | **GPU 쓰면 True** |
| `drop_last` | 마지막 배치 버림 | BatchNorm 쓰면 True 권장 |
| `persistent_workers` | 에폭마다 워커 재생성 안 함 | 워커>0이면 True |

### drop_last 가 중요한 이유

데이터가 100개, 배치 32면 마지막 배치는 4개다. **BatchNorm은 배치가 1이면 에러**를 내고, 작으면 통계가 불안정하다. 학습에서는 `drop_last=True` 로 버리고, **검증에서는 모든 샘플을 평가해야 하므로 `False`** 로 둔다.

### pin_memory 와 non_blocking

```python
loader = DataLoader(ds, pin_memory=True)
...
xb = xb.to(device, non_blocking=True)
```

`pin_memory=True` 는 CPU 메모리를 페이지 고정(page-locked)해서 GPU로의 DMA 전송을 빠르게 한다. **`non_blocking=True` 와 짝으로 써야 효과가 있다** — 전송이 비동기로 일어나 CPU가 다음 작업을 계속할 수 있다. 하나만 쓰면 의미가 없다.

## 3. num_workers — 얼마가 적당한가

| 값 | 동작 |
|---|---|
| `0` | 메인 프로세스에서 로딩 — **GPU가 대기한다** |
| `1~N` | 별도 프로세스 N개가 미리 배치를 준비 |

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#D6455D">num_workers=0 — 로딩과 계산이 번갈아</text>
<text x="130" y="46" text-anchor="end" font-size="10.5" font-weight="700" fill="#22303C">메인</text><rect x="140" y="32" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="170" y="46" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><rect x="200" y="32" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="220" y="46" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="240" y="32" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="270" y="46" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><rect x="300" y="32" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="320" y="46" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="340" y="32" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="370" y="46" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><rect x="400" y="32" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="420" y="46" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="440" y="32" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="470" y="46" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><rect x="500" y="32" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="520" y="46" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text>
<text x="140" y="70" font-size="10.5" fill="#D6455D">20 단위 시간에 4 배치 · GPU 가동률 40%</text>
<text x="20" y="92" font-size="11.5" font-weight="700" fill="#166B3A">num_workers=4 — 워커가 미리 준비</text>
<text x="130" y="116" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">워커 1</text><rect x="140" y="102" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="170" y="116" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><rect x="300" y="102" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="330" y="116" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><text x="130" y="140" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">워커 2</text><rect x="180" y="126" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="210" y="140" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><rect x="340" y="126" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="370" y="140" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><text x="130" y="164" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">워커 3</text><rect x="220" y="150" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="250" y="164" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><rect x="380" y="150" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="410" y="164" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><text x="130" y="188" text-anchor="end" font-size="10.5" font-weight="700" fill="#8A4B12">워커 4</text><rect x="260" y="174" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="290" y="188" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text><rect x="420" y="174" width="58" height="20" rx="3" fill="#FBF7EE" stroke="#B7791F"/><text x="450" y="188" text-anchor="middle" font-size="9" fill="#8A4B12">로딩</text>
<text x="130" y="214" text-anchor="end" font-size="10.5" font-weight="700" fill="#3D4A8C">GPU</text><rect x="200" y="200" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="220" y="214" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="240" y="200" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="260" y="214" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="280" y="200" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="300" y="214" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="320" y="200" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="340" y="214" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="360" y="200" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="380" y="214" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="400" y="200" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="420" y="214" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="440" y="200" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="460" y="214" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><rect x="480" y="200" width="38" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="500" y="214" text-anchor="middle" font-size="9" fill="#3D4A8C">계산</text><text x="526" y="214" font-size="10.5" fill="#166B3A">같은 시간에 8 배치</text><text x="526" y="140" font-size="10" fill="#5E6B78">배치 k 는 워커 k mod 4 가</text><text x="526" y="156" font-size="10" fill="#5E6B78">계산 직전까지 준비</text>
</svg>
<figcaption>로딩 3 단위, 계산 2 단위가 걸린다고 가정한 타임라인. 워커가 없으면 메인 프로세스가 읽고 → 계산하고 → 다시 읽기를 반복해 GPU 가 절반 이상 쉰다. 워커 여러 개가 겹쳐서 미리 배치를 준비하면 첫 배치 이후로는 GPU 가 쉬지 않고 계산만 하게 된다(개념도). 워커 수를 늘려도 GPU 가 이미 꽉 차면 더 빨라지지 않는다.</figcaption>
</figure>

너무 크게 잡으면 오히려 느려진다. 프로세스 생성 비용과 메모리 경합 때문이다. **4부터 시작해 실측으로 올린다.**

> **Windows와 macOS의 spawn 문제**: 워커 프로세스가 `fork` 대신 `spawn` 으로 생성되어 스크립트 전체를 다시 임포트한다. 학습 코드가 모듈 최상위에 있으면 무한히 프로세스가 생성된다. 반드시 **`if __name__ == "__main__":`** 안에 넣는다. Jupyter에서는 `num_workers=0` 이 안전하다.

**워커가 진짜 병목인지 확인하는 법**: 학습 루프에서 모델 부분을 주석 처리하고 데이터만 순회해 본다.

```python
import time
t = time.time()
for xb, yb in train_loader:
    pass
print(f"데이터만: {time.time()-t:.1f}s")
```

이 시간이 전체 에폭 시간에 근접하면 데이터가 병목이다.

## 4. 변환(transform)

```python
from torchvision import transforms

train_tf = transforms.Compose([
    transforms.RandomResizedCrop(224),
    transforms.RandomHorizontalFlip(),
    transforms.ColorJitter(0.4, 0.4, 0.4),
    transforms.ToTensor(),                       # PIL → (C,H,W), [0,1]
    transforms.Normalize([0.485, 0.456, 0.406],
                         [0.229, 0.224, 0.225]),
])

val_tf = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406],
                         [0.229, 0.224, 0.225]),
])
```

> **증강(augmentation)은 학습 데이터에만 적용한다.** 검증에 무작위 크롭이나 뒤집기를 넣으면 평가할 때마다 점수가 달라져 모델 비교가 불가능해진다. 정규화 값은 학습/검증이 **반드시 같아야** 한다.

`ToTensor()` 는 두 가지를 동시에 한다: `(H,W,C)` → `(C,H,W)` 변환, 그리고 `[0,255]` → `[0,1]` 스케일링. 순서상 `Normalize` 앞에 와야 한다.

## 5. collate_fn — 길이가 다른 샘플 묶기

기본 collate는 샘플들을 `torch.stack` 으로 쌓는다. **shape이 다르면 실패한다.** 가변 길이 시퀀스(NLP, 오디오)는 직접 패딩해야 한다.

```python
from torch.nn.utils.rnn import pad_sequence

def collate_fn(batch):
    seqs, labels = zip(*batch)                   # [(seq, label), ...] 를 분리
    lengths = torch.tensor([len(s) for s in seqs])
    padded = pad_sequence(seqs, batch_first=True, padding_value=0)  # (B, L_max)
    return padded, lengths, torch.tensor(labels)

loader = DataLoader(ds, batch_size=32, collate_fn=collate_fn)
```

**`lengths` 를 함께 반환하는 것이 핵심**이다. 패딩된 위치를 손실 계산과 어텐션에서 제외해야 하기 때문이다.

```python
mask = torch.arange(padded.size(1))[None, :] < lengths[:, None]   # (B, L) bool
```

길이 차이가 크면 패딩 낭비가 심하다. **비슷한 길이끼리 묶는 버킷팅(bucketing)** 을 쓰면 학습 속도가 크게 개선된다.

<figure>
<svg width="680" viewBox="0 0 680 180" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="24" font-size="11" font-weight="700" fill="#D6455D">무작위 배치 (4 개씩)</text><rect x="20" y="30" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="30" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="30" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="68" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="80" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="92" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="104" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="116" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="128" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="140" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="152" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="104" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="116" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="128" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="140" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="152" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="20" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="54" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="92" y="54" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="104" y="54" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="116" y="54" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="128" y="54" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="140" y="54" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="152" y="54" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="104" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="116" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="128" y="66" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="140" y="66" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="152" y="66" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="80" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="92" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="104" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="116" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="128" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="140" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="104" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="116" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="128" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="140" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="20" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="110" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="104" y="110" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="116" y="110" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="128" y="110" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="140" y="110" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="104" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="116" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="128" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="140" y="122" width="11" height="10" fill="#FDF1F3" opacity="1"/><g transform="translate(330,0)"><text x="20" y="24" font-size="11" font-weight="700" fill="#1F8A4C"></text><rect x="20" y="30" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="30" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="30" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="68" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="80" y="30" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="42" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="42" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="80" y="42" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="54" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="54" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="66" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="20" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="104" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="116" y="86" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="128" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="140" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="152" y="86" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="104" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="116" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="128" y="98" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="140" y="98" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="152" y="98" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="104" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="116" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="128" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="140" y="110" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="152" y="110" width="11" height="10" fill="#FDF1F3" opacity="1"/><rect x="20" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="32" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="44" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="56" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="68" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="80" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="92" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="104" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="116" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="128" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="140" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><rect x="152" y="122" width="11" height="10" fill="#3D4A8C" opacity="0.75"/><text x="20" y="24" font-size="11" font-weight="700" fill="#166B3A">길이로 정렬 후 묶기 (버킷팅)</text></g>
<text x="170" y="158" text-anchor="middle" font-size="10.5" fill="#D6455D">패딩 32/92 칸 (35%)</text><text x="500" y="158" text-anchor="middle" font-size="10.5" fill="#166B3A">패딩 12/72 칸 (17%)</text>
<text x="340" y="176" text-anchor="middle" font-size="10" fill="#5E6B78">파랑 = 실제 토큰, 분홍 = 패딩. 배치 안 최대 길이에 맞춰 채우므로 섞일수록 낭비 — 패딩 위치는 lengths 로 마스크</text>
</svg>
<figcaption>같은 8 개 시퀀스를 배치로 묶는 두 방법(실제 계산). 길이가 크게 다른 샘플이 같은 배치에 들어가면 짧은 것들이 가장 긴 것에 맞춰 패딩되어, 계산의 상당 부분이 아무 의미 없는 칸에 쓰인다. 비슷한 길이끼리 묶으면 패딩이 크게 줄어 같은 데이터를 더 빠르게 학습한다. 대신 배치 구성이 덜 무작위해지므로 버킷 안에서는 섞어 준다.</figcaption>
</figure>

## 6. 데이터 분할

```python
from torch.utils.data import random_split

n_val = int(0.2 * len(ds))
train_ds, val_ds = random_split(ds, [len(ds) - n_val, n_val],
                                generator=torch.Generator().manual_seed(42))
```

> **분할할 때 `generator` 로 시드를 고정하지 않으면 실행할 때마다 분할이 달라진다.** 그러면 어제의 검증 점수와 오늘의 점수를 비교할 수 없다. 실험을 하려면 반드시 고정한다.

**더 중요한 함정 — 데이터 누수(leakage).** 같은 환자의 여러 장의 사진, 같은 사람의 여러 문장처럼 상관된 샘플이 train과 val에 나뉘어 들어가면 검증 점수가 실제보다 훨씬 높게 나온다. `random_split` 이 아니라 **그룹 단위로 나눠야** 한다.

### 불균형 데이터 샘플링

```python
from torch.utils.data import WeightedRandomSampler

class_count = torch.bincount(torch.tensor(labels))
weights = 1.0 / class_count[labels].float()
sampler = WeightedRandomSampler(weights, num_samples=len(weights), replacement=True)

loader = DataLoader(ds, batch_size=32, sampler=sampler)   # shuffle 과 함께 못 쓴다
```

`sampler` 를 주면 **`shuffle` 은 지정할 수 없다** (에러). 샘플러가 순서를 결정하기 때문이다.

## 7. 재현성

```python
def seed_everything(seed=42):
    import random, numpy as np
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)

seed_everything(42)

# 워커별 시드 (num_workers > 0 이면 필요)
def worker_init_fn(worker_id):
    import numpy as np, random
    seed = torch.initial_seed() % 2**32
    np.random.seed(seed); random.seed(seed)

loader = DataLoader(ds, num_workers=4, worker_init_fn=worker_init_fn,
                    generator=torch.Generator().manual_seed(42))
```

> **워커 시드를 설정하지 않으면 모든 워커가 같은 numpy 시드로 시작한다.** numpy 기반 증강을 쓸 때 여러 워커가 **똑같은 무작위 변환**을 적용하는 유명한 버그다. PyTorch 자체 난수는 워커별로 다르게 초기화되므로 torchvision transform만 쓴다면 영향이 없다.

<figure>
<svg width="680" viewBox="0 0 680 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="170" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#D6455D">worker_init_fn 없음 (numpy 증강)</text><text x="510" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166B3A">워커별 시드 설정</text>
<text x="30" y="50" font-size="10" fill="#5E6B78">워커 1</text><rect x="90" y="36" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="190" y="52" text-anchor="middle" font-size="10.5" fill="#D6455D">np.random → 회전 17°, 크롭 (12, 40)</text><text x="370" y="50" font-size="10" fill="#5E6B78">워커 1</text><rect x="430" y="36" width="210" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="535" y="52" text-anchor="middle" font-size="10.5" fill="#166B3A">회전 17°, 크롭 (12, 40)</text><text x="30" y="84" font-size="10" fill="#5E6B78">워커 2</text><rect x="90" y="70" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="190" y="86" text-anchor="middle" font-size="10.5" fill="#D6455D">np.random → 회전 17°, 크롭 (12, 40)</text><text x="370" y="84" font-size="10" fill="#5E6B78">워커 2</text><rect x="430" y="70" width="210" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="535" y="86" text-anchor="middle" font-size="10.5" fill="#166B3A">회전 -8°, 크롭 (3, 18)</text><text x="30" y="118" font-size="10" fill="#5E6B78">워커 3</text><rect x="90" y="104" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="190" y="120" text-anchor="middle" font-size="10.5" fill="#D6455D">np.random → 회전 17°, 크롭 (12, 40)</text><text x="370" y="118" font-size="10" fill="#5E6B78">워커 3</text><rect x="430" y="104" width="210" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="535" y="120" text-anchor="middle" font-size="10.5" fill="#166B3A">회전 29°, 크롭 (55, 9)</text><text x="30" y="152" font-size="10" fill="#5E6B78">워커 4</text><rect x="90" y="138" width="200" height="24" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="190" y="154" text-anchor="middle" font-size="10.5" fill="#D6455D">np.random → 회전 17°, 크롭 (12, 40)</text><text x="370" y="152" font-size="10" fill="#5E6B78">워커 4</text><rect x="430" y="138" width="210" height="24" rx="4" fill="#E7F5EC" stroke="#1F8A4C"/><text x="535" y="154" text-anchor="middle" font-size="10.5" fill="#166B3A">회전 3°, 크롭 (27, 61)</text>
<text x="340" y="186" text-anchor="middle" font-size="10.5" fill="#5E6B78">fork 된 워커들은 부모의 numpy 난수 상태를 그대로 복사한다 → 같은 순서의 "무작위" 증강 (예시 값)</text>
</svg>
<figcaption>워커 시드 버그. 리눅스에서 워커는 메인 프로세스를 fork 해서 만들어지므로 numpy·random 의 난수 상태까지 똑같이 복사된다. PyTorch 는 자기 난수는 워커마다 다르게 다시 시드하지만 numpy 는 건드리지 않아, numpy 로 증강하면 여러 워커가 같은 변환을 반복해 데이터 다양성이 워커 수만큼 줄어든다. worker_init_fn 에서 torch.initial_seed() 로 numpy 시드를 다시 잡으면 해결된다.</figcaption>
</figure>

완전한 결정성이 필요하면 (재현 실험, 논문):

```python
torch.backends.cudnn.deterministic = True
torch.backends.cudnn.benchmark = False    # 둘은 반대 방향이다
torch.use_deterministic_algorithms(True)
```

`cudnn.benchmark=True` 는 입력 크기가 고정일 때 최적 알고리즘을 찾아 캐시해서 **속도를 크게 올린다.** 대신 결정성을 잃는다. **입력 크기가 매 배치 달라진다면 오히려 느려지니 끈다.**

| 목표 | 설정 |
|---|---|
| 최대 속도 | `benchmark=True`, `deterministic=False` |
| 완전 재현 | `benchmark=False`, `deterministic=True` |

## 정리

- `__getitem__` 은 **샘플 하나**만. 경로만 들고 있다가 거기서 읽는다
- `num_workers` + `pin_memory=True` + **`non_blocking=True`** 는 한 세트
- 증강은 **학습에만**, 정규화는 학습/검증 **동일하게**
- 가변 길이는 `collate_fn` + `pad_sequence`, **길이도 함께 반환**
- 분할 시드 고정, **그룹 누수 주의**, 워커 시드까지 챙긴다
- 길이로 정렬해 묶는 버킷팅만으로 예시의 패딩이 **35% → 17%** 로 줄었다.
- fork 된 워커는 numpy 난수 상태를 복사한다 — numpy 증강을 쓰면 **worker_init_fn 으로 재시드**.
