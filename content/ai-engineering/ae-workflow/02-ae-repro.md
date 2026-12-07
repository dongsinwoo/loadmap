---
id: ae-repro
title: "재현성과 설정 관리 — 두 달 전의 나와 싸우지 않는 법"
level: core
minutes: 34
tags: ["재현성", "설정관리", "실험추적"]
prereq: [ae-baseline]
summary: "같은 명령으로 같은 숫자가 나오게 만드는 최소 장치"
---

> "지난달 그 모델이 제일 좋았는데 어떻게 만들었더라?" 이 질문에 답할 수 없으면, 그 실험은 하지 않은 것과 같다. 재현성은 학술적 미덕이 아니라 **자기 시간을 지키는 장치**다.

## 1. 무엇이 재현을 깨뜨리는가

| 원인 | 증상 |
|---|---|
| 코드 버전 | 같은 설정인데 결과가 다름 |
| 데이터 버전 | 데이터가 조용히 갱신됨 |
| 하드코딩된 값 | 코드를 고쳐가며 실험해 기록이 남지 않음 |
| 무작위 시드 | 실행마다 다름 |
| 환경 (라이브러리 버전) | 다른 사람 머신에서 안 돌아감 |
| 실행 명령 | 어떤 플래그를 줬는지 기억 안 남 |

**여섯 개를 전부 기록해야 재현된다.** 하나라도 빠지면 "비슷한" 결과만 나온다.

<figure>
<svg width="680" viewBox="0 0 680 262" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<defs><marker id="rp1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#9AAAB8"/></marker></defs>
<text x="67" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5E6B78">재현을 깨는 것</text>
<text x="275" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5E6B78">무엇으로 기록하나</text>
<text x="569" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#5E6B78">결과 폴더 하나에 모은다</text>
<g font-size="12.5" text-anchor="middle" fill="#22303C">
<rect x="12" y="30" width="110" height="28" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="67" y="49">코드</text>
<rect x="12" y="66" width="110" height="28" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="67" y="85">데이터</text>
<rect x="12" y="102" width="110" height="28" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="67" y="121">설정</text>
<rect x="12" y="138" width="110" height="28" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="67" y="157">시드</text>
<rect x="12" y="174" width="110" height="28" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="67" y="193">환경</text>
<rect x="12" y="210" width="110" height="28" rx="6" fill="#E4E8F8" stroke="#3D4A8C"/><text x="67" y="229">실행 명령</text>
</g>
<g stroke="#9AAAB8" stroke-width="1.2" marker-end="url(#rp1)">
<line x1="122" y1="44" x2="148" y2="44"/><line x1="122" y1="80" x2="148" y2="80"/><line x1="122" y1="116" x2="148" y2="116"/><line x1="122" y1="152" x2="148" y2="152"/><line x1="122" y1="188" x2="148" y2="188"/><line x1="122" y1="224" x2="148" y2="224"/>
</g>
<g font-size="11.5" fill="#22303C">
<rect x="150" y="30" width="250" height="28" rx="6" fill="#FFF" stroke="#E1E7EC"/><text x="160" y="49">git_commit + <tspan fill="#D6455D" font-weight="700">git_dirty</tspan></text>
<rect x="150" y="66" width="250" height="28" rx="6" fill="#FFF" stroke="#E1E7EC"/><text x="160" y="85">fingerprint · 날짜 박힌 스냅샷 경로</text>
<rect x="150" y="102" width="250" height="28" rx="6" fill="#FFF" stroke="#E1E7EC"/><text x="160" y="121"><tspan font-weight="700">병합이 끝난</tspan> 최종 config</text>
<rect x="150" y="138" width="250" height="28" rx="6" fill="#FFF" stroke="#E1E7EC"/><text x="160" y="157">seed 값 + DataLoader generator</text>
<rect x="150" y="174" width="250" height="28" rx="6" fill="#FFF" stroke="#E1E7EC"/><text x="160" y="193">pip freeze · 이미지 태그</text>
<rect x="150" y="210" width="250" height="28" rx="6" fill="#FFF" stroke="#E1E7EC"/><text x="160" y="229">sys.argv</text>
</g>
<g stroke="#9AAAB8" stroke-width="1.2" fill="none">
<path d="M400,44 C440,44 430,134 466,134"/><path d="M400,80 C440,80 430,134 466,134"/><path d="M400,116 C440,116 430,134 466,134"/><path d="M400,152 C440,152 430,134 466,134"/><path d="M400,188 C440,188 430,134 466,134"/><path d="M400,224 C440,224 430,134 466,134"/>
</g>
<rect x="470" y="40" width="198" height="188" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<text x="484" y="64" font-size="12.5" font-weight="700" fill="#166B3A" font-family="IBM Plex Mono,monospace">outputs/exp_017/</text>
<g font-size="11.5" fill="#166B3A" font-family="IBM Plex Mono,monospace">
<text x="496" y="90">├ context.json</text><text x="496" y="112">├ config.yaml</text><text x="496" y="134">├ requirements.txt</text><text x="496" y="156">├ metrics.json</text><text x="496" y="178">└ model.pt</text>
</g>
<text x="569" y="212" text-anchor="middle" font-size="11" fill="#D6455D">하나라도 빠지면 "비슷한" 숫자</text>
</svg>
<figcaption>왼쪽 여섯 칸이 결과를 결정하는 입력 전부다. 실행할 때마다 이 여섯 개가 결과 폴더 하나로 모이게 만들면, 두 달 뒤에도 같은 숫자를 다시 낼 수 있다.</figcaption>
</figure>

## 2. 설정은 코드가 아니라 데이터

```python
# ✗ 실험할 때마다 코드를 고친다 — 기록이 안 남는다
LR = 3e-4          # 어제는 1e-3 이었는데... 왜 바꿨더라?
BATCH = 32
```

```yaml
# configs/exp_017.yaml
defaults: base.yaml
model:
  name: resnet18
  pretrained: true
train:
  lr: 3.0e-4
  batch_size: 32
  epochs: 20
data:
  version: "2026-01-10"
  split: group_kfold
seed: 42
```

```bash
python -m src.cli train --config configs/exp_017.yaml
```

**설정 파일로 빼면 세 가지가 따라온다.** ① 실험 이력이 git 에 남고 ② 결과 폴더에 복사해 두면 나중에 추적되며 ③ 두 설정을 `diff` 로 비교할 수 있다.

### 오버라이드 병합

```python
def deep_merge(base: dict, override: dict) -> dict:
    """override 가 우선. 중첩 딕셔너리는 재귀적으로 병합한다."""
    out = dict(base)
    for k, v in override.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = deep_merge(out[k], v)
        else:
            out[k] = v
    return out
```

> **얕은 병합(`{**base, **override}`)은 중첩 딕셔너리를 통째로 갈아치운다.** `override` 에 `train: {lr: 1e-4}` 만 넣었는데 `batch_size` 가 사라지는 사고가 여기서 난다. 설정 병합은 반드시 재귀로 한다.

<figure>
<svg width="680" viewBox="0 0 680 206" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Mono,monospace">
<g font-family="IBM Plex Sans KR,sans-serif" font-size="12" font-weight="700" text-anchor="middle">
<text x="85" y="18" fill="#22303C">base.yaml</text><text x="255" y="18" fill="#22303C">override</text><text x="425" y="18" fill="#D6455D">얕은 병합 ✗</text><text x="595" y="18" fill="#166B3A">deep_merge ✓</text>
</g>
<g font-family="IBM Plex Sans KR,sans-serif" font-size="18" fill="#9AAAB8" text-anchor="middle"><text x="170" y="104">+</text><text x="340" y="104">→</text></g>
<rect x="10" y="28" width="150" height="150" rx="8" fill="#FFF" stroke="#E1E7EC"/>
<rect x="180" y="28" width="150" height="150" rx="8" fill="#FFF" stroke="#E1E7EC"/>
<rect x="350" y="28" width="150" height="150" rx="8" fill="#FDF1F3" stroke="#D6455D"/>
<rect x="520" y="28" width="150" height="150" rx="8" fill="#E7F5EC" stroke="#1F8A4C"/>
<g font-size="12" fill="#22303C">
<text x="22" y="54">train:</text><text x="36" y="76">lr: 3e-4</text><text x="36" y="98">batch_size: 32</text><text x="36" y="120">epochs: 20</text><text x="22" y="150">seed: 42</text>
<text x="192" y="54">train:</text><text x="206" y="76" fill="#3D4A8C" font-weight="700">lr: 1e-4</text>
<text x="362" y="54">train:</text><text x="376" y="76">lr: 1e-4</text><text x="376" y="98" fill="#D6455D" text-decoration="line-through">batch_size</text><text x="376" y="120" fill="#D6455D" text-decoration="line-through">epochs</text><text x="362" y="150">seed: 42</text>
<text x="532" y="54">train:</text><text x="546" y="76" fill="#3D4A8C" font-weight="700">lr: 1e-4</text><text x="546" y="98">batch_size: 32</text><text x="546" y="120">epochs: 20</text><text x="532" y="150">seed: 42</text>
</g>
<g font-family="IBM Plex Sans KR,sans-serif" font-size="11" text-anchor="middle">
<text x="425" y="196" fill="#D6455D">train 키 전체가 통째로 교체됨</text><text x="595" y="196" fill="#166B3A">바뀐 잎(lr)만 교체됨</text>
</g>
</svg>
<figcaption>얕은 병합은 최상위 키 단위로 덮어쓰기 때문에 train 아래 형제 키가 함께 사라진다. 에러가 나지 않고, 대개 라이브러리 기본값(batch_size=1 등)으로 조용히 학습된다.</figcaption>
</figure>

**더 나쁜 점은 이 사고가 에러를 내지 않는다는 것이다.** `cfg["train"].get("batch_size", 1)` 같은 코드가 기본값을 채워 학습은 정상적으로 돈다. 몇 시간 뒤 "왜 이렇게 느리고 성능이 낮지?"로만 드러난다. 그래서 병합 직후에 **필수 키 검증**을 붙인다.

```python
REQUIRED = ["model.name", "train.lr", "train.batch_size", "train.epochs", "seed"]

def require(cfg: dict, keys=REQUIRED) -> None:
    missing = []
    for k in keys:
        node = cfg
        for part in k.split("."):
            if not isinstance(node, dict) or part not in node:
                missing.append(k)
                break
            node = node[part]
    assert not missing, f"설정 누락: {missing}"
```

> 규모가 커지면 Pydantic 모델이나 Hydra 의 structured config 로 **설정 스키마**를 정의한다. 오타(`learning_rate` vs `lr`)까지 잡아 준다. 핵심은 도구가 아니라 "병합 → 검증 → 저장" 순서다.

### CLI 오버라이드

```bash
python -m src.cli train --config configs/base.yaml --set train.lr=1e-4 seed=7
```

빠른 스윕에는 편하지만, **채택된 설정은 반드시 파일로 승격**시킨다. CLI 히스토리는 사라진다.

## 3. 시드 고정 — 완전한 결정성은 비싸다

```python
def seed_everything(seed: int) -> None:
    import random, os
    import numpy as np
    random.seed(seed)
    np.random.seed(seed)
    os.environ["PYTHONHASHSEED"] = str(seed)
    try:
        import torch
        torch.manual_seed(seed)
        torch.cuda.manual_seed_all(seed)
    except ImportError:
        pass
```

| 수준 | 조치 | 비용 |
|---|---|---|
| 실용 | 위 함수 + 데이터 분할 시드 고정 | 없음 |
| 엄격 | `cudnn.deterministic=True`, `benchmark=False` | 속도 손해 |
| 완전 | `torch.use_deterministic_algorithms(True)` | 일부 연산 사용 불가 |

### 위 함수가 놓치는 세 가지

**① `PYTHONHASHSEED` 는 실행 중에 바꿔도 소용없다.** 이 값은 인터프리터가 시작할 때 한 번 읽힌다. 함수 안에서 `os.environ` 에 넣으면 **이후에 띄우는 자식 프로세스**에만 적용되고, 지금 프로세스의 `set` 순회 순서는 그대로 무작위다. `set` 을 순회해서 어휘 사전이나 클래스 인덱스를 만드는 코드가 있다면 실행 명령에서 지정해야 한다.

```bash
PYTHONHASHSEED=42 python -m src.cli train --config configs/exp_017.yaml
```

더 좋은 해법은 **`set` 을 순회해서 순서가 중요한 것을 만들지 않는 것**이다. `sorted(set(labels))` 한 번이면 시드와 무관하게 결정적이다.

**② DataLoader 워커는 각자의 난수 상태를 갖는다.** `num_workers>0` 이면 워커 프로세스가 따로 뜨고, 셔플 순서와 증강 난수가 워커 쪽에서 결정된다. 시드를 메인 프로세스에서만 고정하면 이 부분이 빠진다.

```python
def seed_worker(worker_id: int) -> None:
    s = torch.initial_seed() % 2**32      # 워커마다 다른 값이 들어온다
    np.random.seed(s)
    random.seed(s)

g = torch.Generator()
g.manual_seed(cfg["seed"])
loader = DataLoader(ds, batch_size=32, shuffle=True, num_workers=4,
                    worker_init_fn=seed_worker, generator=g)
```

> 실무에서 더 무서운 건 재현성보다 **모든 워커가 같은 증강을 만드는 버그**다. 예전 환경에서 numpy 난수를 쓰는 증강은 워커들이 부모의 난수 상태를 그대로 복사해서, 4개 워커가 똑같은 "무작위" 크롭을 만들었다. `worker_init_fn` 은 이 문제도 함께 막는다.

**③ GPU 연산 자체가 비결정적이다.** 합산 순서가 스레드 스케줄에 따라 달라지는 atomic 연산(예: `index_add`, 일부 역전파) 때문에 같은 시드여도 마지막 자리가 달라지고, 그 차이가 수천 스텝에 걸쳐 증폭된다. 완전 결정성이 정말 필요하면 아래 셋을 함께 건다.

```python
os.environ["CUBLAS_WORKSPACE_CONFIG"] = ":4096:8"   # CUDA 초기화 전에
torch.backends.cudnn.benchmark = False              # 입력마다 다른 커널 선택 금지
torch.use_deterministic_algorithms(True)            # 비결정 연산이면 예외
```

이렇게 해도 **GPU 모델·드라이버·라이브러리 버전이 다르면** 결과가 달라진다. 비트 단위 재현은 "같은 머신, 같은 이미지"에서만 약속할 수 있다는 것을 받아들이고, 나머지는 통계로 다룬다.

> **실용 수준이면 충분한 경우가 대부분이다.** 완전한 비트 단위 재현이 필요한 건 논문 재현이나 규제 대응 정도다. 대신 **결과를 시드 3개로 돌려 평균과 표준편차를 보고**하는 편이 훨씬 유용하다. 단일 시드 점수 하나는 노이즈와 구분되지 않는다.

$$\text{보고} = \bar{x} \pm s \quad \text{(예: } 0.874 \pm 0.006, \; n=3\text{)}$$

**개선폭이 표준편차보다 작으면 개선이 아니다.** 이 한 줄이 무의미한 튜닝 수십 시간을 막는다.

<figure>
<svg width="680" viewBox="0 0 680 168" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
<rect x="255" y="28" width="163" height="96" fill="#FBF7EE" stroke="#EBDFC6"/>
<text x="336" y="20" text-anchor="middle" font-size="11" fill="#8A4B12">두 구간이 겹치는 영역</text>
<line x1="80" y1="130" x2="620" y2="130" stroke="#B9C6D2"/>
<g font-size="11" fill="#5E6B78" text-anchor="middle">
<line x1="147" y1="130" x2="147" y2="135" stroke="#B9C6D2"/><text x="147" y="149">0.86</text>
<line x1="282" y1="130" x2="282" y2="135" stroke="#B9C6D2"/><text x="282" y="149">0.87</text>
<line x1="417" y1="130" x2="417" y2="135" stroke="#B9C6D2"/><text x="417" y="149">0.88</text>
<line x1="552" y1="130" x2="552" y2="135" stroke="#B9C6D2"/><text x="552" y="149">0.89</text>
</g>
<text x="20" y="60" font-size="12.5" font-weight="700" fill="#3D4A8C">실험 A</text>
<line x1="174" y1="56" x2="418" y2="56" stroke="#3D4A8C" stroke-width="2"/>
<line x1="174" y1="50" x2="174" y2="62" stroke="#3D4A8C" stroke-width="2"/><line x1="418" y1="50" x2="418" y2="62" stroke="#3D4A8C" stroke-width="2"/>
<g fill="#3D4A8C" opacity=".55"><circle cx="174" cy="56" r="5"/><circle cx="323" cy="56" r="5"/><circle cx="390" cy="56" r="5"/></g>
<rect x="291" y="49" width="10" height="14" fill="#3D4A8C"/>
<text x="430" y="60" font-size="11.5" fill="#3D4A8C">0.871 ± 0.009</text>
<text x="20" y="104" font-size="12.5" font-weight="700" fill="#8B3DBE">실험 B</text>
<line x1="256" y1="100" x2="553" y2="100" stroke="#8B3DBE" stroke-width="2"/>
<line x1="256" y1="94" x2="256" y2="106" stroke="#8B3DBE" stroke-width="2"/><line x1="553" y1="94" x2="553" y2="106" stroke="#8B3DBE" stroke-width="2"/>
<g fill="#8B3DBE" opacity=".55"><circle cx="256" cy="100" r="5"/><circle cx="418" cy="100" r="5"/><circle cx="539" cy="100" r="5"/></g>
<rect x="399" y="93" width="10" height="14" fill="#8B3DBE"/>
<text x="565" y="104" font-size="11.5" fill="#8B3DBE">0.879 ± 0.011</text>
</svg>
<figcaption>점은 시드별 점수, 사각형은 평균, 가로선은 평균 ± 표준편차. 평균 차이(0.008)가 각 실험의 흔들림보다 작아서, B 의 시드 하나(0.868)는 A 의 평균보다도 낮다.</figcaption>
</figure>

단일 시드로 A 와 B 를 한 번씩만 돌렸다면, 운에 따라 "B 가 0.021 좋다"(A 0.868 대 B 0.889)부터 "A 가 0.010 좋다"(A 0.878 대 B 0.868)까지 어떤 결론도 나올 수 있었다. 숫자 하나는 **결론이 아니라 표본 하나**다.

## 4. 데이터 버전

코드는 git 에 있지만 데이터는 없다. 그래서 **데이터가 조용히 바뀐다.**

```python
import hashlib, json
from pathlib import Path

def fingerprint(path: Path) -> str:
    """파일 목록과 크기로 만든 가벼운 지문. 전체 해시보다 훨씬 빠르다."""
    entries = sorted(
        (str(p.relative_to(path)), p.stat().st_size)
        for p in path.rglob("*") if p.is_file()
    )
    blob = json.dumps(entries, ensure_ascii=False).encode()
    return hashlib.sha256(blob).hexdigest()[:12]
```

실행할 때 이 지문을 결과에 남기면, 나중에 "이때 데이터가 달랐구나"를 알 수 있다.

| 방법 | 적합 |
|---|---|
| 지문 기록 | **최소 대응** — 바뀐 것을 알아채기라도 한다 |
| 스냅샷 디렉터리 (`data/2026-01-10/`) | 중소 규모 |
| DVC / lakeFS 등 데이터 버전 도구 | 팀 규모, 대용량 |
| 불변 객체 스토리지 + 버전 ID | 클라우드 환경 |

> **최악은 `data/latest/` 를 참조하는 것이다.** 누군가 어제 파일을 덮어썼는데 아무 기록이 없으면, 성능이 떨어진 원인을 코드에서 찾다가 며칠을 버린다.

## 5. 실행 컨텍스트를 통째로 남긴다

```python
import subprocess, sys, platform, json, time
from pathlib import Path

def run_context() -> dict:
    def git(*args):
        try:
            return subprocess.check_output(["git", *args], text=True).strip()
        except Exception:
            return None
    return {
        "git_commit": git("rev-parse", "HEAD"),
        "git_dirty": bool(git("status", "--porcelain")),   # ← 중요
        "python": sys.version.split()[0],
        "platform": platform.platform(),
        "argv": sys.argv,
        "started_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
    }
```

**`git_dirty` 가 핵심이다.** 커밋 해시만 남기고 커밋 안 한 수정본으로 돌렸다면, 그 해시는 거짓말이다. 더러운 상태에서 돌린 실험은 그 사실을 결과에 박아 둬야 나중에 속지 않는다.

```python
out = Path(f"outputs/{exp_id}")
out.mkdir(parents=True, exist_ok=True)
(out / "context.json").write_text(json.dumps(run_context(), indent=2, ensure_ascii=False))
(out / "config.yaml").write_text(yaml.safe_dump(cfg))       # 병합 완료된 최종 설정
(out / "requirements.txt").write_text(subprocess.check_output([sys.executable, "-m", "pip", "freeze"], text=True))
```

> **병합이 끝난 최종 설정**을 저장한다. `exp_017.yaml` 만 저장하면 `base.yaml` 이 나중에 바뀌었을 때 재현이 깨진다.

## 6. 실험 추적 — 파일부터 시작해도 된다

```python
def log_result(exp_id: str, cfg: dict, metrics: dict, note: str = "") -> None:
    rec = {
        "exp_id": exp_id, "note": note,
        "lr": cfg["train"]["lr"], "model": cfg["model"]["name"],
        **metrics,
        "ts": time.strftime("%Y-%m-%d %H:%M"),
    }
    with open("experiments.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")
```

JSONL 한 줄씩 쌓으면 나중에 표로 읽어 정렬·필터할 수 있다. **실험이 20개를 넘어가면** MLflow, Weights & Biases 같은 도구를 검토한다. 그전까지는 파일로 충분하고, 오히려 도구 설정에 시간을 덜 뺏긴다.

| 상황 | 도구 |
|---|---|
| 혼자, 실험 < 20개 | **JSONL + 결과 폴더** |
| 혼자~소규모, 비교가 잦음 | MLflow (로컬 서버) |
| 팀, 공유·시각화 필요 | W&B, MLflow 서버 |

## 7. 환경 고정

```bash
# 개발은 느슨하게, 배포는 잠근다
pip install -e .                  # pyproject.toml 의 느슨한 범위
pip freeze > requirements.lock    # 실제 설치된 정확한 버전
```

| 파일 | 역할 |
|---|---|
| `pyproject.toml` | 사람이 관리하는 **느슨한 범위** (`torch>=2.2`) |
| `requirements.lock` | 기계가 만든 **정확한 버전** — 배포·재현용 |

> **Dockerfile 에 `pip install torch` 만 쓰면 6개월 뒤 다른 버전이 깔린다.** 배포 이미지는 잠긴 버전으로 빌드하고, 잠금 파일도 git 에 넣는다. CUDA·드라이버 버전까지 묶으려면 결국 이미지 자체를 버전 태그로 관리해야 한다.

## 8. 재현 검증 — README 한 줄

~~~markdown
## 재현
```bash
docker run --rm -v $PWD/outputs:/app/outputs myproj:0.3.1 \
  python -m src.cli train --config configs/exp_017.yaml
```
기대 결과: macro_f1 = 0.781 ± 0.006 (시드 42/43/44)
~~~

**신입이 들어온 첫날 이 명령 하나로 결과를 재현할 수 있는가?** 이것이 재현성의 실질적 정의다. 문서가 아무리 길어도 이 한 줄이 안 되면 실패다.

> 분기마다 한 번은 **오래된 실험을 실제로 재현해 본다.** 안 해보면 언제 깨졌는지 모른다. 대개 데이터 경로나 라이브러리 버전에서 깨져 있고, 그때 고치는 편이 급할 때 고치는 것보다 훨씬 싸다.

## 9. 재현이 안 될 때 — 싼 것부터 비교한다

숫자가 다르게 나왔을 때 처음부터 다시 학습하며 원인을 찾으면 하루가 간다. 결과 폴더에 여섯 가지가 남아 있다면, **두 실행의 기록을 비교하는 것만으로** 대부분 원인이 나온다.

```bash
diff outputs/exp_017/config.yaml  outputs/exp_017_rerun/config.yaml       # ① 설정
diff <(jq -S . outputs/exp_017/context.json) <(jq -S . outputs/exp_017_rerun/context.json)  # ② 코드·명령
diff outputs/exp_017/requirements.txt outputs/exp_017_rerun/requirements.txt  # ③ 환경
```

| 순서 | 비교 대상 | 비용 | 자주 나오는 원인 |
|---|---|---|---|
| 1 | 최종 설정 diff | 초 | 기본값이 바뀐 `base.yaml` |
| 2 | `git_commit`·`git_dirty`·`argv` | 초 | 커밋 안 한 수정본, 빠진 플래그 |
| 3 | 데이터 지문 | 초 | 데이터가 조용히 갱신됨 |
| 4 | 패키지 버전 diff | 초 | 라이브러리 기본값 변경 (토크나이저, 옵티마이저) |
| 5 | 같은 시드로 2회 실행 | 학습 2회 | 비결정 연산 (GPU, 워커) |
| 6 | 시드 3개 분포 비교 | 학습 3회+ | **애초에 노이즈 범위 안**이었다 |

> 6번이 의외로 많다. "재현이 안 된다"는 보고의 상당수는 원래 결과가 시드 운이 좋았던 경우다. 처음부터 시드 3개로 보고했다면 생기지 않았을 문제다.

## 정리

- 재현을 깨는 여섯 가지: **코드·데이터·설정·시드·환경·명령**
- 설정은 파일로. **병합은 얕게 하지 말고 재귀로**
- 병합 직후 **필수 키 검증** — 얕은 병합 사고는 에러를 내지 않는다
- 단일 시드 점수는 노이즈다 — **시드 3개, 평균 ± 표준편차**
- `PYTHONHASHSEED` 는 실행 명령에서, DataLoader 는 **`worker_init_fn` + `generator`** 로
- 재현 실패는 **설정 → 코드 → 데이터 → 환경 → 시드** 순으로 싼 것부터 비교
- **`git_dirty` 를 기록**하지 않으면 커밋 해시가 거짓말을 한다
- 저장하는 설정은 **병합이 끝난 최종본**
- 실험 20개 전까지는 JSONL 로 충분하다
- 재현성의 정의: **신입이 첫날 명령 한 줄로 같은 숫자를 낸다**
