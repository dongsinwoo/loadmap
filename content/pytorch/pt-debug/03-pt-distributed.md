---
id: pt-distributed
title: "분산 학습 — DDP와 FSDP, 그리고 조용히 틀리는 것들"
level: advanced
minutes: 40
tags: ["DDP", "FSDP", "분산학습", "torchrun"]
prereq: [pt-performance]
summary: "GPU를 여러 장 쓸 때 무엇이 자동이고 무엇이 내 책임인가"
---

> 분산 학습의 위험은 **에러가 안 난다**는 것이다. `set_epoch` 를 빼먹어도, 랭크마다 다른 데이터 개수를 흘려도, 학습률을 그대로 둬도 코드는 잘 돌아간다. 다만 결과가 조용히 나빠지거나 어느 순간 영원히 멈출 뿐이다. 이 장은 그 지점들을 짚는다.

## 1. DP는 쓰지 않는다

```python
model = nn.DataParallel(model)     # ✗ 레거시 — 쓰지 마라
```

`DataParallel` 은 단일 프로세스에서 스레드로 GPU를 나눠 쓴다. GIL 경합이 있고, 매 스텝 파라미터를 브로드캐스트하며, 손실 계산이 GPU 0에 몰려 메모리가 불균형해진다. **단일 노드 다중 GPU라도 `DistributedDataParallel`(DDP)** 을 쓴다. 프로세스가 GPU당 하나씩 뜨는 구조다.

$$\text{DDP} = \text{GPU당 프로세스 1개} + \text{backward 중 기울기 all-reduce}$$

## 2. DDP의 동작 원리 — 왜 빠른가

각 프로세스가 **모델 복제본 전체**를 들고, 서로 다른 데이터 조각으로 forward/backward 한다. 기울기는 **backward 도중에** all-reduce(평균)되어 모든 랭크가 같은 기울기를 갖는다.

<figure>
<svg width="680" viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pz1" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker></defs>
<rect x="20" y="20" width="150" height="26" rx="5" fill="#FBF7EE" stroke="#B7791F"/><text x="95" y="37" text-anchor="middle" font-size="10.5" fill="#8A4B12">데이터 조각 1/4</text>
<rect x="20" y="60" width="150" height="60" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="95" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">GPU 0 · 프로세스 0</text><text x="95" y="98" text-anchor="middle" font-size="10" fill="#22303C">모델 전체 복제본</text><text x="95" y="112" text-anchor="middle" font-size="10" fill="#22303C">forward · backward</text>
<path d="M95,46 V58" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pz1)"/><rect x="50" y="134" width="90" height="22" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="95" y="149" text-anchor="middle" font-size="10" fill="#D6455D">grad g0</text><path d="M95,120 V132" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pz1)"/><rect x="182" y="20" width="150" height="26" rx="5" fill="#FBF7EE" stroke="#B7791F"/><text x="257" y="37" text-anchor="middle" font-size="10.5" fill="#8A4B12">데이터 조각 2/4</text>
<rect x="182" y="60" width="150" height="60" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="257" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">GPU 1 · 프로세스 1</text><text x="257" y="98" text-anchor="middle" font-size="10" fill="#22303C">모델 전체 복제본</text><text x="257" y="112" text-anchor="middle" font-size="10" fill="#22303C">forward · backward</text>
<path d="M257,46 V58" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pz1)"/><rect x="212" y="134" width="90" height="22" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="257" y="149" text-anchor="middle" font-size="10" fill="#D6455D">grad g1</text><path d="M257,120 V132" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pz1)"/><rect x="344" y="20" width="150" height="26" rx="5" fill="#FBF7EE" stroke="#B7791F"/><text x="419" y="37" text-anchor="middle" font-size="10.5" fill="#8A4B12">데이터 조각 3/4</text>
<rect x="344" y="60" width="150" height="60" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="419" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">GPU 2 · 프로세스 2</text><text x="419" y="98" text-anchor="middle" font-size="10" fill="#22303C">모델 전체 복제본</text><text x="419" y="112" text-anchor="middle" font-size="10" fill="#22303C">forward · backward</text>
<path d="M419,46 V58" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pz1)"/><rect x="374" y="134" width="90" height="22" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="419" y="149" text-anchor="middle" font-size="10" fill="#D6455D">grad g2</text><path d="M419,120 V132" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pz1)"/><rect x="506" y="20" width="150" height="26" rx="5" fill="#FBF7EE" stroke="#B7791F"/><text x="581" y="37" text-anchor="middle" font-size="10.5" fill="#8A4B12">데이터 조각 4/4</text>
<rect x="506" y="60" width="150" height="60" rx="8" fill="#E4E8F8" stroke="#3D4A8C"/><text x="581" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A8C">GPU 3 · 프로세스 3</text><text x="581" y="98" text-anchor="middle" font-size="10" fill="#22303C">모델 전체 복제본</text><text x="581" y="112" text-anchor="middle" font-size="10" fill="#22303C">forward · backward</text>
<path d="M581,46 V58" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pz1)"/><rect x="536" y="134" width="90" height="22" rx="4" fill="#FDF1F3" stroke="#D6455D"/><text x="581" y="149" text-anchor="middle" font-size="10" fill="#D6455D">grad g3</text><path d="M581,120 V132" stroke="#5E6B78" stroke-width="1.4" marker-end="url(#pz1)"/>
<rect x="20" y="170" width="636" height="30" rx="6" fill="#E7F5EC" stroke="#1F8A4C"/><text x="338" y="190" text-anchor="middle" font-size="11" font-weight="700" fill="#166B3A">all-reduce: 모든 랭크가 ḡ = (g0+g1+g2+g3)/4 를 받는다 → 같은 step → 복제본이 계속 동일</text>
<text x="338" y="220" text-anchor="middle" font-size="10.5" fill="#5E6B78">DistributedSampler 가 데이터를 겹치지 않게 나누고, 유효 배치 = 32 × 4 = 128</text>
</svg>
<figcaption>DDP 의 구조. GPU 마다 독립된 프로세스가 같은 모델의 복제본을 들고, 서로 다른 데이터 조각으로 기울기를 계산한다. backward 가 끝나기 전에 기울기를 모든 랭크의 평균으로 맞추므로(all-reduce), 각자 optimizer.step 을 해도 파라미터가 계속 똑같이 유지된다. 통신하는 것은 기울기뿐이다.</figcaption>
</figure>

핵심은 **버킷팅과 오버랩**이다. 기울기를 25MB 정도의 버킷으로 묶어, 한 버킷이 준비되는 즉시 통신을 시작한다. 나머지 레이어의 backward 연산과 통신이 **동시에** 진행되므로 통신 비용의 상당 부분이 숨는다.

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="22" font-size="11.5" font-weight="700" fill="#D6455D">backward 가 끝난 뒤 한꺼번에 통신</text>
<text x="110" y="47" text-anchor="end" font-size="10.5" font-weight="700" fill="#3D4A8C">연산</text><rect x="120" y="32" width="76" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="159" y="47" text-anchor="middle" font-size="9.5" fill="#3D4A8C">L4 bwd</text><rect x="198" y="32" width="76" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="237" y="47" text-anchor="middle" font-size="9.5" fill="#3D4A8C">L3 bwd</text><rect x="276" y="32" width="76" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="315" y="47" text-anchor="middle" font-size="9.5" fill="#3D4A8C">L2 bwd</text><rect x="354" y="32" width="76" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="393" y="47" text-anchor="middle" font-size="9.5" fill="#3D4A8C">L1 bwd</text><text x="110" y="73" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D">통신</text><rect x="432" y="58" width="180" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="523" y="73" text-anchor="middle" font-size="9.5" fill="#D6455D">all-reduce 전체</text>
<text x="618" y="72" font-size="10.5" fill="#D6455D">19</text>
<text x="20" y="114" font-size="11.5" font-weight="700" fill="#166B3A">DDP: 버킷이 준비되는 대로 통신 (오버랩)</text>
<text x="110" y="139" text-anchor="end" font-size="10.5" font-weight="700" fill="#3D4A8C">연산</text><rect x="120" y="124" width="76" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="159" y="139" text-anchor="middle" font-size="9.5" fill="#3D4A8C">L4 bwd</text><rect x="198" y="124" width="76" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="237" y="139" text-anchor="middle" font-size="9.5" fill="#3D4A8C">L3 bwd</text><rect x="276" y="124" width="76" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="315" y="139" text-anchor="middle" font-size="9.5" fill="#3D4A8C">L2 bwd</text><rect x="354" y="124" width="76" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="393" y="139" text-anchor="middle" font-size="9.5" fill="#3D4A8C">L1 bwd</text><text x="110" y="165" text-anchor="end" font-size="10.5" font-weight="700" fill="#D6455D">통신</text><rect x="198" y="150" width="50" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="224" y="165" text-anchor="middle" font-size="9.5" fill="#D6455D">버킷 L4</text><rect x="276" y="150" width="50" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="302" y="165" text-anchor="middle" font-size="9.5" fill="#D6455D">버킷 L3</text><rect x="354" y="150" width="50" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="380" y="165" text-anchor="middle" font-size="9.5" fill="#D6455D">버킷 L2</text><rect x="432" y="150" width="50" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="458" y="165" text-anchor="middle" font-size="9.5" fill="#D6455D">버킷 L1</text>
<text x="488" y="164" font-size="10.5" fill="#166B3A">14 — 통신 대부분이 연산 뒤에 숨음</text>
<text x="340" y="200" text-anchor="middle" font-size="10.5" fill="#5E6B78">backward 는 뒤 층부터 진행 → 뒤 층 기울기(약 25MB 버킷)부터 보내며 앞 층 계산을 계속한다 (개념도)</text>
</svg>
<figcaption>DDP 가 빠른 이유인 통신-연산 오버랩. 기울기를 모두 계산한 뒤에야 통신을 시작하면 그만큼 시간이 그대로 더해진다. DDP 는 기울기를 버킷으로 묶어, 한 버킷이 다 채워지는 즉시 그 부분의 all-reduce 를 시작하고 그 사이 GPU 는 앞쪽 층의 backward 를 계속한다. 마지막 버킷의 통신만 밖으로 드러난다.</figcaption>
</figure>

> 그래서 파라미터를 **뒤쪽 레이어부터 등록**하는 것이 유리하다 — backward는 뒤에서 앞으로 진행되므로 먼저 완성된 기울기부터 보내면 오버랩이 잘 된다. PyTorch가 알아서 순서를 잡아주지만, 구조가 특이하면 오버랩이 깨질 수 있다.

## 3. 최소 DDP 스크립트

```python
import os
import torch
import torch.distributed as dist
from torch.nn.parallel import DistributedDataParallel as DDP
from torch.utils.data.distributed import DistributedSampler

def main():
    dist.init_process_group("nccl")                  # GPU는 nccl, CPU는 gloo
    rank       = dist.get_rank()
    world_size = dist.get_world_size()
    local_rank = int(os.environ["LOCAL_RANK"])       # torchrun 이 넣어준다
    torch.cuda.set_device(local_rank)                # ① 반드시 먼저
    device = torch.device("cuda", local_rank)

    model = build_model().to(device)
    model = DDP(model, device_ids=[local_rank])

    sampler = DistributedSampler(train_ds, shuffle=True, drop_last=True)
    loader  = DataLoader(train_ds, batch_size=32, sampler=sampler,   # ② shuffle 금지
                         num_workers=4, pin_memory=True, drop_last=True)

    for epoch in range(epochs):
        sampler.set_epoch(epoch)                     # ③ 절대 빼먹지 말 것
        model.train()
        for xb, yb in loader:
            xb, yb = xb.to(device, non_blocking=True), yb.to(device, non_blocking=True)
            optimizer.zero_grad(set_to_none=True)
            loss = criterion(model(xb), yb)
            loss.backward()                          # 여기서 all-reduce 발생
            optimizer.step()

        if rank == 0:                                # ④ 저장·로깅은 랭크 0만
            torch.save(model.module.state_dict(), f"ckpt_{epoch}.pt")

    dist.destroy_process_group()                     # ⑤ 정리

if __name__ == "__main__":
    main()
```

```bash
torchrun --standalone --nproc_per_node=4 train.py
```

**번호 붙인 다섯 곳이 전부 실수 지점이다.** 하나씩 본다.

## 4. ① `torch.cuda.set_device` 를 먼저

이걸 빼면 모든 프로세스가 GPU 0에 텐서를 만들려 하다가 OOM이 나거나, NCCL 통신이 엉킨다. **`init_process_group` 직후, 모델을 만들기 전에** 호출한다.

## 5. ② `sampler` 와 `shuffle` 은 같이 못 쓴다

```python
DataLoader(ds, sampler=sampler, shuffle=True)   # ✗ 에러
```

`DistributedSampler` 가 순서를 결정하므로 `shuffle` 은 샘플러 쪽에 준다. 검증 로더에는 `shuffle=False` 인 샘플러를 쓰거나 아예 랭크 0에서만 검증한다.

## 6. ③ `set_epoch` — 가장 조용한 버그

```python
for epoch in range(epochs):
    sampler.set_epoch(epoch)     # 이 한 줄
```

`DistributedSampler` 는 내부 시드로 인덱스를 섞은 뒤 랭크별로 나눈다. **`set_epoch` 을 부르지 않으면 시드가 고정되어 모든 에폭에서 완전히 같은 순서**로 학습한다.

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="20" font-size="11.5" font-weight="700" fill="#D6455D">set_epoch 없음 — 매 에폭 같은 순서</text>
<text x="130" y="44" text-anchor="end" font-size="10.5" fill="#22303C">에폭 0</text><rect x="140" y="30" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="155" y="44" text-anchor="middle" font-size="10" fill="#22303C">3</text><rect x="174" y="30" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="189" y="44" text-anchor="middle" font-size="10" fill="#22303C">1</text><rect x="208" y="30" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="223" y="44" text-anchor="middle" font-size="10" fill="#22303C">11</text><rect x="242" y="30" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="257" y="44" text-anchor="middle" font-size="10" fill="#22303C">10</text><rect x="276" y="30" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="291" y="44" text-anchor="middle" font-size="10" fill="#22303C">4</text><rect x="310" y="30" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="325" y="44" text-anchor="middle" font-size="10" fill="#22303C">5</text><rect x="344" y="30" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="359" y="44" text-anchor="middle" font-size="10" fill="#22303C">2</text><rect x="378" y="30" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="393" y="44" text-anchor="middle" font-size="10" fill="#22303C">0</text><rect x="412" y="30" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="427" y="44" text-anchor="middle" font-size="10" fill="#22303C">9</text><rect x="446" y="30" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="461" y="44" text-anchor="middle" font-size="10" fill="#22303C">7</text><rect x="480" y="30" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="495" y="44" text-anchor="middle" font-size="10" fill="#22303C">6</text><rect x="514" y="30" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="529" y="44" text-anchor="middle" font-size="10" fill="#22303C">8</text><text x="130" y="68" text-anchor="end" font-size="10.5" fill="#22303C">에폭 1</text><rect x="140" y="54" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="155" y="68" text-anchor="middle" font-size="10" fill="#22303C">3</text><rect x="174" y="54" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="189" y="68" text-anchor="middle" font-size="10" fill="#22303C">1</text><rect x="208" y="54" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="223" y="68" text-anchor="middle" font-size="10" fill="#22303C">11</text><rect x="242" y="54" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="257" y="68" text-anchor="middle" font-size="10" fill="#22303C">10</text><rect x="276" y="54" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="291" y="68" text-anchor="middle" font-size="10" fill="#22303C">4</text><rect x="310" y="54" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="325" y="68" text-anchor="middle" font-size="10" fill="#22303C">5</text><rect x="344" y="54" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="359" y="68" text-anchor="middle" font-size="10" fill="#22303C">2</text><rect x="378" y="54" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="393" y="68" text-anchor="middle" font-size="10" fill="#22303C">0</text><rect x="412" y="54" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="427" y="68" text-anchor="middle" font-size="10" fill="#22303C">9</text><rect x="446" y="54" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="461" y="68" text-anchor="middle" font-size="10" fill="#22303C">7</text><rect x="480" y="54" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="495" y="68" text-anchor="middle" font-size="10" fill="#22303C">6</text><rect x="514" y="54" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="529" y="68" text-anchor="middle" font-size="10" fill="#22303C">8</text><text x="130" y="92" text-anchor="end" font-size="10.5" fill="#22303C">에폭 2</text><rect x="140" y="78" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="155" y="92" text-anchor="middle" font-size="10" fill="#22303C">3</text><rect x="174" y="78" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="189" y="92" text-anchor="middle" font-size="10" fill="#22303C">1</text><rect x="208" y="78" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="223" y="92" text-anchor="middle" font-size="10" fill="#22303C">11</text><rect x="242" y="78" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="257" y="92" text-anchor="middle" font-size="10" fill="#22303C">10</text><rect x="276" y="78" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="291" y="92" text-anchor="middle" font-size="10" fill="#22303C">4</text><rect x="310" y="78" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="325" y="92" text-anchor="middle" font-size="10" fill="#22303C">5</text><rect x="344" y="78" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="359" y="92" text-anchor="middle" font-size="10" fill="#22303C">2</text><rect x="378" y="78" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="393" y="92" text-anchor="middle" font-size="10" fill="#22303C">0</text><rect x="412" y="78" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#D6455D"/><text x="427" y="92" text-anchor="middle" font-size="10" fill="#22303C">9</text><rect x="446" y="78" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#D6455D"/><text x="461" y="92" text-anchor="middle" font-size="10" fill="#22303C">7</text><rect x="480" y="78" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#D6455D"/><text x="495" y="92" text-anchor="middle" font-size="10" fill="#22303C">6</text><rect x="514" y="78" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#D6455D"/><text x="529" y="92" text-anchor="middle" font-size="10" fill="#22303C">8</text>
<text x="20" y="128" font-size="11.5" font-weight="700" fill="#166B3A">sampler.set_epoch(epoch) — 에폭마다 새로 섞음</text>
<text x="130" y="152" text-anchor="end" font-size="10.5" fill="#22303C">에폭 0</text><rect x="140" y="138" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="155" y="152" text-anchor="middle" font-size="10" fill="#22303C">0</text><rect x="174" y="138" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="189" y="152" text-anchor="middle" font-size="10" fill="#22303C">7</text><rect x="208" y="138" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="223" y="152" text-anchor="middle" font-size="10" fill="#22303C">5</text><rect x="242" y="138" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="257" y="152" text-anchor="middle" font-size="10" fill="#22303C">2</text><rect x="276" y="138" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="291" y="152" text-anchor="middle" font-size="10" fill="#22303C">10</text><rect x="310" y="138" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="325" y="152" text-anchor="middle" font-size="10" fill="#22303C">4</text><rect x="344" y="138" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="359" y="152" text-anchor="middle" font-size="10" fill="#22303C">8</text><rect x="378" y="138" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="393" y="152" text-anchor="middle" font-size="10" fill="#22303C">1</text><rect x="412" y="138" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="427" y="152" text-anchor="middle" font-size="10" fill="#22303C">11</text><rect x="446" y="138" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="461" y="152" text-anchor="middle" font-size="10" fill="#22303C">9</text><rect x="480" y="138" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="495" y="152" text-anchor="middle" font-size="10" fill="#22303C">3</text><rect x="514" y="138" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="529" y="152" text-anchor="middle" font-size="10" fill="#22303C">6</text><text x="130" y="176" text-anchor="end" font-size="10.5" fill="#22303C">에폭 1</text><rect x="140" y="162" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="155" y="176" text-anchor="middle" font-size="10" fill="#22303C">0</text><rect x="174" y="162" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="189" y="176" text-anchor="middle" font-size="10" fill="#22303C">5</text><rect x="208" y="162" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="223" y="176" text-anchor="middle" font-size="10" fill="#22303C">7</text><rect x="242" y="162" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="257" y="176" text-anchor="middle" font-size="10" fill="#22303C">11</text><rect x="276" y="162" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="291" y="176" text-anchor="middle" font-size="10" fill="#22303C">2</text><rect x="310" y="162" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="325" y="176" text-anchor="middle" font-size="10" fill="#22303C">8</text><rect x="344" y="162" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="359" y="176" text-anchor="middle" font-size="10" fill="#22303C">3</text><rect x="378" y="162" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="393" y="176" text-anchor="middle" font-size="10" fill="#22303C">9</text><rect x="412" y="162" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="427" y="176" text-anchor="middle" font-size="10" fill="#22303C">6</text><rect x="446" y="162" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="461" y="176" text-anchor="middle" font-size="10" fill="#22303C">10</text><rect x="480" y="162" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="495" y="176" text-anchor="middle" font-size="10" fill="#22303C">1</text><rect x="514" y="162" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="529" y="176" text-anchor="middle" font-size="10" fill="#22303C">4</text><text x="130" y="200" text-anchor="end" font-size="10.5" fill="#22303C">에폭 2</text><rect x="140" y="186" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="155" y="200" text-anchor="middle" font-size="10" fill="#22303C">0</text><rect x="174" y="186" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="189" y="200" text-anchor="middle" font-size="10" fill="#22303C">9</text><rect x="208" y="186" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="223" y="200" text-anchor="middle" font-size="10" fill="#22303C">8</text><rect x="242" y="186" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="257" y="200" text-anchor="middle" font-size="10" fill="#22303C">4</text><rect x="276" y="186" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="291" y="200" text-anchor="middle" font-size="10" fill="#22303C">1</text><rect x="310" y="186" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="325" y="200" text-anchor="middle" font-size="10" fill="#22303C">7</text><rect x="344" y="186" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="359" y="200" text-anchor="middle" font-size="10" fill="#22303C">6</text><rect x="378" y="186" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="393" y="200" text-anchor="middle" font-size="10" fill="#22303C">11</text><rect x="412" y="186" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#1F8A4C"/><text x="427" y="200" text-anchor="middle" font-size="10" fill="#22303C">5</text><rect x="446" y="186" width="30" height="20" rx="3" fill="#E7F5EC" stroke="#1F8A4C"/><text x="461" y="200" text-anchor="middle" font-size="10" fill="#22303C">3</text><rect x="480" y="186" width="30" height="20" rx="3" fill="#FBF7EE" stroke="#1F8A4C"/><text x="495" y="200" text-anchor="middle" font-size="10" fill="#22303C">10</text><rect x="514" y="186" width="30" height="20" rx="3" fill="#F3E9FB" stroke="#1F8A4C"/><text x="529" y="200" text-anchor="middle" font-size="10" fill="#22303C">2</text>
<text x="560" y="60" font-size="10" fill="#5E6B78">색 = 이 인덱스를</text><text x="560" y="74" font-size="10" fill="#5E6B78">받는 랭크 (4 개)</text><text x="560" y="88" font-size="10" fill="#5E6B78">(i mod 4 로 분배)</text>
</svg>
<figcaption>DistributedSampler 는 시드 + 에폭 번호로 인덱스를 섞은 뒤 랭크마다 나눠 준다. set_epoch 를 부르지 않으면 에폭 번호가 항상 0 이라 매 에폭 완전히 같은 순서·같은 배치 구성으로 학습한다(에러 없음). 같은 데이터가 늘 같은 랭크·같은 배치 동료와 묶여 확률적 경사의 다양성이 줄고, 일반화가 조용히 나빠진다. (순열은 예시)</figcaption>
</figure>

에러도 없고 손실도 줄어든다. 다만 **셔플링이 실질적으로 사라져 일반화 성능이 떨어진다.** 단일 GPU로 검증할 때는 잘 되던 실험이 다중 GPU에서 미묘하게 나빠지는 원인 1위다.

## 7. ④ 랭크 0만 하는 일 — 그리고 그게 만드는 데드락

로깅, 체크포인트 저장, 진행바는 랭크 0에서만 한다. 안 그러면 로그가 4배로 찍히고 파일이 서로를 덮어쓴다.

```python
torch.save(model.module.state_dict(), path)    # DDP 래퍼를 벗겨야 한다
```

**`model.state_dict()` 를 그대로 저장하면 모든 키에 `module.` 접두사가 붙는다.** 나중에 단일 GPU에서 로드할 때 키가 안 맞아 실패한다. `model.module` 로 원본 모델을 꺼낸다.

**하지만 여기에 함정이 있다.**

```python
if rank == 0:
    validate(model, val_loader)      # ✗ 다른 랭크는 다음 에폭으로 달려간다
dist.barrier()                        # 동기화
```

집합 통신(collective)은 **모든 랭크가 참여해야** 완료된다. 랭크 0만 오래 걸리는 작업을 하면 다른 랭크들은 다음 all-reduce에서 기다리는데, 이건 보통 잘 동작한다. 진짜 문제는 **랭크 0만 집합 통신을 호출하는 경우**다.

```python
# ✗ 데드락 — 랭크 0만 barrier 에 진입해 영원히 대기
if rank == 0:
    dist.barrier()

# ✗ 데드락 — 랭크마다 배치 수가 다르면 마지막에 어긋난다
shard = files[rank::world_size]          # 직접 샤딩 → 랭크별 샘플 수가 다를 수 있다
loader = DataLoader(MyIterableDataset(shard), batch_size=32)
```

> **분산 학습이 "멈춘 채 아무 로그도 안 나오는" 상황의 원인은 거의 항상 집합 통신 불일치다.** 랭크마다 호출 횟수가 다르거나, 조건문 안에 통신이 들어갔거나, 랭크별 배치 수가 어긋난 경우다. `DistributedSampler` 는 기본(`drop_last=False`)에서 **앞쪽 샘플을 복제해 랭크별 개수를 똑같이 맞춰 주므로** 이 문제가 없지만, 데이터를 직접 샤딩하거나 `IterableDataset`·랭크별 필터링을 쓰면 개수가 어긋난다. 이때는 랭크 간 최소 배치 수에 맞춰 자르거나 `torch.distributed.algorithms.join` 의 `Join` 컨텍스트를 쓴다. (샘플러의 복제 패딩은 검증 지표를 살짝 왜곡하므로 검증에서는 주의한다.)

<figure>
<svg width="680" viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="pz2" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#5E6B78"/></marker><marker id="pz3" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#D6455D"/></marker></defs>
<text x="20" y="20" font-size="11.5" font-weight="700" fill="#D6455D">랭크별 배치 수가 다를 때 (직접 샤딩 · IterableDataset · 랭크별 필터링)</text>
<text x="90" y="49" text-anchor="end" font-size="10.5" fill="#22303C">랭크 0</text><rect x="100" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="134" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="168" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="202" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="236" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="270" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="304" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="338" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="372" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="406" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="440" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="474" y="34" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="508" y="34" width="30" height="20" rx="3" fill="#FDF1F3" stroke="#D6455D" /><text x="90" y="79" text-anchor="end" font-size="10.5" fill="#22303C">랭크 1</text><rect x="100" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="134" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="168" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="202" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="236" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="270" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="304" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="338" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="372" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="406" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="440" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="474" y="64" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="508" y="64" width="30" height="20" rx="3" fill="#FDF1F3" stroke="#D6455D" /><text x="90" y="109" text-anchor="end" font-size="10.5" fill="#22303C">랭크 2</text><rect x="100" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="134" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="168" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="202" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="236" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="270" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="304" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="338" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="372" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="406" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="440" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="474" y="94" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="508" y="94" width="30" height="20" rx="3" fill="#FDF1F3" stroke="#D6455D" /><text x="90" y="139" text-anchor="end" font-size="10.5" fill="#22303C">랭크 3</text><rect x="100" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="134" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="168" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="202" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="236" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="270" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="304" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="338" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="372" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="406" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="440" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="474" y="124" width="30" height="20" rx="3" fill="#E4E8F8" stroke="#3D4A8C" /><rect x="508" y="124" width="30" height="20" rx="3" fill="#FFF" stroke="#C9D3DD" stroke-dasharray="3 2"/><text x="548" y="139" font-size="10.5" fill="#166B3A">루프 종료 → 다음 단계로</text>
<text x="523" y="30" text-anchor="middle" font-size="10" fill="#D6455D">13번째 배치</text>
<text x="20" y="174" font-size="10.5" fill="#22303C">랭크 0~2 는 13번째 backward 의 all-reduce 에서 랭크 3 을 기다리고, 랭크 3 은 이미 루프를 나가 다른 통신을 기다린다</text>
<text x="20" y="194" font-size="10.5" font-weight="700" fill="#D6455D">→ 에러도 로그도 없이 영원히 멈춤 (NCCL 타임아웃이 길게 잡혀 있으면 수십 분)</text>
<text x="20" y="212" font-size="10.5" fill="#166B3A">해결: 배치 수를 랭크 간 최솟값에 맞추거나 Join 컨텍스트 · 조건문 안에 집합 통신 넣지 않기</text>
</svg>
<figcaption>분산 학습이 멈추는 전형적 원인. 집합 통신은 모든 랭크가 같은 횟수, 같은 순서로 호출해야 완료된다. 데이터를 직접 나눠 한 랭크만 배치가 하나 적으면(DistributedSampler 는 복제 패딩으로 이를 막아 준다), 그 랭크가 루프를 먼저 빠져나가면서 나머지 랭크의 all-reduce 짝이 사라진다. if rank == 0: 안에서 barrier 를 부르는 것도 같은 결과를 낳는다.</figcaption>
</figure>

`NCCL_DEBUG=INFO` 와 `TORCH_DISTRIBUTED_DEBUG=DETAIL` 로 어느 통신에서 멈췄는지 볼 수 있다.

## 8. 배치 크기와 학습률

$$\text{유효 배치} = \text{per-GPU 배치} \times \text{world\_size} \times \text{누적 스텝}$$

GPU 4장에 배치 32면 유효 배치는 128이다. **배치가 커지면 스텝당 기울기 노이즈가 줄어들어 같은 학습률로는 학습이 느려진다.**

| 규칙 | 식 | 적용 |
|---|---|---|
| 선형 스케일링 | $lr \times k$ | SGD, 큰 배치의 CNN |
| 제곱근 스케일링 | $lr \times \sqrt{k}$ | Adam 계열에서 더 안정적인 경우가 많다 |

어느 쪽이든 **워밍업(warmup)을 붙인다.** 학습 초반에 큰 학습률을 그대로 주면 발산한다.

```python
scheduler = torch.optim.lr_scheduler.SequentialLR(
    optimizer,
    schedulers=[
        torch.optim.lr_scheduler.LinearLR(optimizer, 0.1, 1.0, total_iters=warmup_steps),
        torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=total_steps - warmup_steps),
    ],
    milestones=[warmup_steps],
)
```

> **손실은 랭크별 평균의 평균이지 전체 평균이 아니다.** DDP는 기울기를 평균하므로, 랭크마다 배치 크기가 같아야 수학적으로 올바른 전체 평균이 된다. 이것도 `drop_last=True` 를 권하는 이유 중 하나다.

## 9. BatchNorm — 배치가 쪼개진다

per-GPU 배치가 8이면 BatchNorm은 **8개 샘플의 통계**만 본다. 유효 배치가 32여도 정규화 품질은 8짜리다.

```python
model = nn.SyncBatchNorm.convert_sync_batchnorm(model)   # DDP 로 감싸기 전에
model = DDP(model, device_ids=[local_rank])
```

`SyncBatchNorm` 은 랭크 간 통계를 all-reduce해 전체 배치 기준으로 정규화한다. **통신이 추가되어 느려지므로** per-GPU 배치가 충분히 크면(32 이상) 굳이 쓰지 않는다. 애초에 배치가 작다면 `GroupNorm` 으로 바꾸는 편이 통신 없이 해결된다.

## 10. 기울기 누적과 `no_sync`

기울기를 누적하는 동안에는 매 backward마다 all-reduce할 필요가 없다. 마지막 한 번만 하면 된다.

```python
for i, (xb, yb) in enumerate(loader):
    is_last = (i + 1) % accum == 0
    ctx = contextlib.nullcontext() if is_last else model.no_sync()
    with ctx:
        loss = criterion(model(xb), yb) / accum
        loss.backward()
    if is_last:
        optimizer.step()
        optimizer.zero_grad(set_to_none=True)
```

<figure>
<svg width="680" viewBox="0 0 680 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="45" font-size="11" font-weight="700" fill="#D6455D">no_sync 없이 누적 4</text><rect x="200" y="30" width="60" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="230" y="45" text-anchor="middle" font-size="9.5" fill="#3D4A8C">bwd 1</text><rect x="262" y="30" width="40" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="282" y="45" text-anchor="middle" font-size="9" fill="#D6455D">sync</text><rect x="310" y="30" width="60" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="340" y="45" text-anchor="middle" font-size="9.5" fill="#3D4A8C">bwd 2</text><rect x="372" y="30" width="40" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="392" y="45" text-anchor="middle" font-size="9" fill="#D6455D">sync</text><rect x="420" y="30" width="60" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="450" y="45" text-anchor="middle" font-size="9.5" fill="#3D4A8C">bwd 3</text><rect x="482" y="30" width="40" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="502" y="45" text-anchor="middle" font-size="9" fill="#D6455D">sync</text><rect x="530" y="30" width="60" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="560" y="45" text-anchor="middle" font-size="9.5" fill="#3D4A8C">bwd 4</text><rect x="592" y="30" width="40" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="612" y="45" text-anchor="middle" font-size="9" fill="#D6455D">sync</text><text x="640" y="45" font-size="10" fill="#D6455D">통신 4 회</text><text x="20" y="105" font-size="11" font-weight="700" fill="#1F8A4C">no_sync() 로 마지막만</text><rect x="200" y="90" width="60" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="230" y="105" text-anchor="middle" font-size="9.5" fill="#3D4A8C">bwd 1</text><rect x="310" y="90" width="60" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="340" y="105" text-anchor="middle" font-size="9.5" fill="#3D4A8C">bwd 2</text><rect x="420" y="90" width="60" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="450" y="105" text-anchor="middle" font-size="9.5" fill="#3D4A8C">bwd 3</text><rect x="530" y="90" width="60" height="22" rx="3" fill="#E4E8F8" stroke="#3D4A8C"/><text x="560" y="105" text-anchor="middle" font-size="9.5" fill="#3D4A8C">bwd 4</text><rect x="592" y="90" width="40" height="22" rx="3" fill="#FDF1F3" stroke="#D6455D"/><text x="612" y="105" text-anchor="middle" font-size="9" fill="#D6455D">sync</text><text x="640" y="105" font-size="10" fill="#1F8A4C">통신 1 회</text>
<text x="340" y="160" text-anchor="middle" font-size="10.5" fill="#5E6B78">최종 기울기는 같다 — 앞의 세 번은 어차피 다음 backward 에 더해질 값이라 동기화할 필요가 없다</text>
</svg>
<figcaption>기울기 누적과 no_sync. 기울기를 여러 미니배치에 걸쳐 모을 때 DDP 는 기본적으로 backward 마다 all-reduce 를 하지만, 중간 결과는 아직 완성된 기울기가 아니라 동기화해 봐야 소용이 없다. no_sync() 블록 안에서는 통신을 생략하고 각 랭크에 로컬로만 쌓다가, 마지막 backward 에서 한 번만 평균을 맞춘다.</figcaption>
</figure>

`no_sync()` 없이 누적하면 **통신을 `accum` 배로 낭비**한다. 결과는 같지만 속도가 크게 다르다. 통신이 병목인 환경(여러 노드, 느린 인터커넥트)에서 특히 체감된다.

## 11. `find_unused_parameters` 를 켜야 한다면

```python
model = DDP(model, device_ids=[local_rank], find_unused_parameters=True)
```

forward 경로가 조건에 따라 달라져 일부 파라미터가 기울기를 안 받으면 DDP가 그 버킷을 영원히 기다려 멈춘다. 이 옵션이 그것을 탐지해 준다.

> **하지만 이것은 처방이 아니라 진통제다.** 매 iteration마다 전체 그래프를 훑어 오버헤드가 크다. 진짜 해법은 **모든 forward 경로에서 모든 파라미터가 쓰이도록 구조를 고치는 것**이다. 정말 조건부 브랜치가 필요하면 쓰지 않는 브랜치의 출력에 `0 * out` 을 더하는 우회도 있다. 켜야 한다면 왜 켜는지 주석으로 남겨라.

## 12. FSDP — 모델이 한 장에 안 들어갈 때

DDP는 **모든 랭크가 모델 전체를 복제**한다. 파라미터가 GPU 하나에 안 들어가면 DDP 자체가 불가능하다.

**FSDP(Fully Sharded Data Parallel)** 는 파라미터·기울기·옵티마이저 상태를 랭크별로 **쪼개서(shard)** 보관하고, 필요한 순간에만 모아서(all-gather) 계산한 뒤 다시 버린다.

$$\text{DDP 메모리} = P + G + O \quad\text{vs}\quad \text{FSDP 메모리} \approx \frac{P + G + O}{\text{world\_size}} + \text{일시적 버퍼}$$

<figure>
<svg width="680" viewBox="0 0 680 210" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<text x="20" y="30" font-size="11.5" font-weight="700" fill="#D6455D">DDP (GPU 마다 전체)</text><rect x="20" y="40" width="140" height="26" fill="#D6455D" opacity="0.75"/><text x="166" y="58" font-size="10.5" font-weight="700" fill="#FFF" text-anchor="end" dx="-70">112 GB</text><line x1="120" y1="34" x2="120" y2="72" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/><text x="90" y="82" text-anchor="middle" font-size="10" fill="#5E6B78">GPU 0 · 점선 = 80 GB</text><rect x="180" y="40" width="140" height="26" fill="#D6455D" opacity="0.75"/><text x="326" y="58" font-size="10.5" font-weight="700" fill="#FFF" text-anchor="end" dx="-70">112 GB</text><line x1="280" y1="34" x2="280" y2="72" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/><text x="250" y="82" text-anchor="middle" font-size="10" fill="#5E6B78">GPU 1</text><rect x="340" y="40" width="140" height="26" fill="#D6455D" opacity="0.75"/><text x="486" y="58" font-size="10.5" font-weight="700" fill="#FFF" text-anchor="end" dx="-70">112 GB</text><line x1="440" y1="34" x2="440" y2="72" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/><text x="410" y="82" text-anchor="middle" font-size="10" fill="#5E6B78">GPU 2</text><rect x="500" y="40" width="140" height="26" fill="#D6455D" opacity="0.75"/><text x="646" y="58" font-size="10.5" font-weight="700" fill="#FFF" text-anchor="end" dx="-70">112 GB</text><line x1="600" y1="34" x2="600" y2="72" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/><text x="570" y="82" text-anchor="middle" font-size="10" fill="#5E6B78">GPU 3</text><text x="20" y="110" font-size="11.5" font-weight="700" fill="#166B3A">FSDP 4 장 (1/4 씩 샤딩)</text><rect x="20" y="120" width="35" height="26" fill="#1F8A4C" opacity="0.75"/><text x="61" y="138" font-size="10.5" font-weight="700" fill="#166B3A" >28 GB</text><line x1="120" y1="114" x2="120" y2="152" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/><text x="90" y="162" text-anchor="middle" font-size="10" fill="#5E6B78">GPU 0 · 점선 = 80 GB</text><rect x="180" y="120" width="35" height="26" fill="#1F8A4C" opacity="0.75"/><text x="221" y="138" font-size="10.5" font-weight="700" fill="#166B3A" >28 GB</text><line x1="280" y1="114" x2="280" y2="152" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/><text x="250" y="162" text-anchor="middle" font-size="10" fill="#5E6B78">GPU 1</text><rect x="340" y="120" width="35" height="26" fill="#1F8A4C" opacity="0.75"/><text x="381" y="138" font-size="10.5" font-weight="700" fill="#166B3A" >28 GB</text><line x1="440" y1="114" x2="440" y2="152" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/><text x="410" y="162" text-anchor="middle" font-size="10" fill="#5E6B78">GPU 2</text><rect x="500" y="120" width="35" height="26" fill="#1F8A4C" opacity="0.75"/><text x="541" y="138" font-size="10.5" font-weight="700" fill="#166B3A" >28 GB</text><line x1="600" y1="114" x2="600" y2="152" stroke="#22303C" stroke-width="1.6" stroke-dasharray="3 2"/><text x="570" y="162" text-anchor="middle" font-size="10" fill="#5E6B78">GPU 3</text>
<text x="340" y="196" text-anchor="middle" font-size="10.5" fill="#22303C">7B 모델 · fp32 가중치 + Adam = 16 bytes/param → 112 GB (활성값 제외) — DDP 는 80 GB GPU 에 못 올린다</text>
</svg>
<figcaption>DDP 와 FSDP 의 GPU 당 메모리(실제 계산, 세로 점선 = GPU 80 GB 한도). DDP 는 모든 랭크가 파라미터·기울기·옵티마이저 상태 전체를 들고 있어, GPU 수를 늘려도 한 장에 들어가지 않는 모델은 학습할 수 없다. FSDP 는 이 셋을 랭크 수로 나눠 저장하고, 각 층을 계산하는 순간에만 all-gather 로 모았다 버린다. 대신 파라미터를 주고받는 통신이 늘어난다.</figcaption>
</figure>

```python
from torch.distributed.fsdp import FullyShardedDataParallel as FSDP
from torch.distributed.fsdp.wrap import transformer_auto_wrap_policy
import functools

model = FSDP(
    model,
    auto_wrap_policy=functools.partial(
        transformer_auto_wrap_policy, transformer_layer_cls={TransformerBlock}
    ),
    device_id=local_rank,
)
```

**래핑 단위가 성능을 결정한다.** 너무 잘게 쪼개면 통신 횟수가 폭증하고, 통째로 감싸면 샤딩 효과가 없다. Transformer라면 **블록 하나를 단위**로 감싸는 것이 표준이다.

### FSDP 체크포인트 — DDP와 다르다

각 랭크가 파라미터 조각만 갖고 있으므로 `model.state_dict()` 를 그냥 저장하면 조각이 나온다.

```python
from torch.distributed.fsdp import StateDictType, FullStateDictConfig

cfg = FullStateDictConfig(offload_to_cpu=True, rank0_only=True)
with FSDP.state_dict_type(model, StateDictType.FULL_STATE_DICT, cfg):
    sd = model.state_dict()          # 랭크 0에서만 온전한 state_dict
    if rank == 0:
        torch.save(sd, "full.pt")
```

큰 모델은 랭크 0의 CPU 메모리도 부족할 수 있어 **샤드 상태 그대로 저장(`SHARDED_STATE_DICT`)** 하고 로드 시 재분배하는 방식을 쓴다. 학습 재개용은 샤드 저장, 배포용은 통합 저장으로 나누는 것이 실무 패턴이다.

| | DDP | FSDP |
|---|---|---|
| 모델이 GPU 1장에 들어감 | ✅ 선택 | 과함 |
| 안 들어감 | ❌ 불가 | ✅ |
| 통신량 | 기울기만 | 파라미터 + 기울기 |
| 복잡도 | 낮음 | 높음 (래핑·체크포인트) |

> **들어가면 DDP를 쓴다.** FSDP는 통신이 많아 인터커넥트가 느리면 오히려 손해고, 체크포인트·디버깅이 전부 복잡해진다. "요즘 다들 FSDP 쓴다"는 이유로 선택할 것이 아니다.

## 13. 재현성과 시드

```python
torch.manual_seed(seed + rank)        # 랭크마다 다르게 — dropout 등이 동일해지면 안 된다
```

**모델 초기화만은 모든 랭크에서 같아야 한다.** DDP는 생성 시 랭크 0의 파라미터를 브로드캐스트하므로 자동으로 맞춰지지만, FSDP나 수동 구현에서는 직접 챙겨야 한다. 반대로 dropout 마스크나 데이터 증강은 랭크마다 달라야 다양성이 확보된다.

## 14. 진단 체크리스트

| 증상 | 확인 |
|---|---|
| **멈춘 채 로그 없음** | 집합 통신 불일치 — 조건문 안의 통신, 직접 샤딩으로 생긴 랭크별 배치 수 차이 |
| 단일 GPU보다 성능 나쁨 | **`set_epoch` 누락**, 학습률 미조정, BatchNorm 배치 부족 |
| 속도가 GPU 수에 비례 안 함 | 통신 병목 — 누적 시 `no_sync`, 인터커넥트 확인 |
| 로그·체크포인트 중복 | `if rank == 0` 누락 |
| 로드 시 키 불일치 | `model.module.state_dict()` 로 저장했는지 |
| GPU 0만 메모리 폭발 | `torch.cuda.set_device` 누락 |
| OOM (모델이 큼) | FSDP 검토, activation checkpointing 병행 |

**환경변수로 원인 좁히기**

```bash
NCCL_DEBUG=INFO TORCH_DISTRIBUTED_DEBUG=DETAIL torchrun --nproc_per_node=4 train.py
```

`TORCH_DISTRIBUTED_DEBUG=DETAIL` 은 랭크 간 파라미터 불일치, 미사용 파라미터, 통신 순서 어긋남을 잡아 준다. 데드락 디버깅의 첫 수단이다.

## 정리

- `DataParallel` 은 쓰지 않는다. 단일 노드라도 **DDP**
- **`set_epoch(epoch)`** — 빼먹으면 에러 없이 셔플링이 사라진다
- 저장은 **`model.module.state_dict()`**, 랭크 0에서만
- **멈춤 = 집합 통신 불일치.** 조건문 안의 통신과 랭크별 배치 수 차이(직접 샤딩)를 의심한다
- 유효 배치가 커진 만큼 **학습률 조정 + 워밍업**
- 기울기 누적 중에는 **`no_sync()`** 로 통신 낭비를 막는다
- **모델이 GPU 한 장에 들어가면 FSDP는 과하다**. 안 들어갈 때만
- DDP 는 버킷 단위 all-reduce 를 backward 와 겹쳐 통신을 숨긴다. 통신하는 것은 **기울기뿐**이다.
- 7B·Adam 은 GPU 당 112 GB — DDP 로는 80 GB GPU 에 못 올리고, FSDP 4 장이면 장당 28 GB 다.
