---
id: dg-hdl
title: "Verilog RTL — 프로그래밍이 아니라 회로를 기술하는 것"
level: advanced
minutes: 32
tags: ["Verilog", "blocking", "nonblocking", "합성가능", "테스트벤치"]
prereq: [dg-timing]
summary: "= 와 <= 를 잘못 쓰면 시뮬레이션은 통과하고 칩만 실패한다"
---

## 1. HDL 은 순차 언어가 아니다

가장 흔한 오해부터 정리하자. Verilog 의 `always` 블록은 함수가 아니고, 코드 줄은 명령이 아니다. **하드웨어를 서술한 것**이고, 모든 블록은 **동시에** 존재한다.

```verilog
assign a = b & c;   // 이 두 줄은 순서가 없다.
assign d = a | e;   // AND 게이트와 OR 게이트가 그냥 같이 있을 뿐이다.
```

C 를 쓰던 사람이 겪는 어려움은 문법이 아니라 이 사고 전환에 있다. 코드를 쓰기 전에 **어떤 회로를 원하는지 먼저 그릴 수 있어야** 한다. 그림이 없으면 합성 결과도 예측할 수 없다.

## 2. 세 가지 기본 블록

| 구문 | 만들어지는 것 |
|---|---|
| `assign` | 순수 조합 논리 |
| `always @(*)` | 조합 논리 (완전 대입 시) |
| `always @(posedge clk)` | 플립플롭 |

```verilog
module counter #(parameter W = 8) (
    input              clk,
    input              rst_n,
    input              en,
    output reg [W-1:0] cnt,
    output             max
);
    assign max = &cnt;                    // 축약 AND — 전 비트가 1

    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)     cnt <= {W{1'b0}};
        else if (en)    cnt <= cnt + 1'b1;
    end
endmodule
```

`en` 이 0 일 때 `cnt` 를 유지하라고 쓰지 않았지만, `posedge` 블록이므로 **플립플롭이 값을 붙잡는 것이 기본 동작**이다. 6장에서 본 조합 블록과 정반대다.

## 3. Blocking 과 Non-blocking — 가장 중요한 규칙

```verilog
// blocking (=) — 즉시 대입. 위에서 아래로 순서가 있다.
always @(posedge clk) begin
    b = a;      // b 가 먼저 a 가 되고
    c = b;      // 그 새 값이 c 로 간다  →  c = a  (플립플롭 1개)
end

// non-blocking (<=) — 우변을 전부 먼저 읽고, 마지막에 동시 대입
always @(posedge clk) begin
    b <= a;     // 옛 a 를 읽고
    c <= b;     // 옛 b 를 읽는다     →  시프트 레지스터 (플립플롭 2개)
end
```

**같은 코드가 완전히 다른 회로가 된다.** 아래가 실제 플립플롭의 동작이다 — 클럭 에지에서 모든 플립플롭이 *동시에* 이전 값을 보고 갱신한다.

> **규칙은 단순하고 예외를 두지 말 것.**
> - 순차 블록(`posedge`)에는 **반드시 `<=`**
> - 조합 블록(`always @(*)`)에는 **반드시 `=`**
> - 한 변수를 **두 개의 always 블록에서 대입하지 말 것**
>
> 이를 어기면 시뮬레이터의 이벤트 스케줄링 순서에 결과가 좌우되어, **시뮬레이션과 합성 결과가 달라진다.** 이 부류의 버그는 파형만 봐서는 원인을 찾기 극히 어렵다.

## 4. 합성 가능한 코드와 아닌 코드

| 합성됨 | 합성 안 됨 (검증 전용) |
|---|---|
| `assign`, `always`, `case`, `if` | `#10` 지연 |
| `for` (**루프 범위가 상수일 때** — 펼쳐진다) | `while`, `forever` |
| 산술·논리 연산자 | `initial` (FPGA 는 일부 지원) |
| `parameter`, `generate` | `$display`, `$finish` |

`for` 루프가 반복 실행되는 것이 아니라 **하드웨어로 펼쳐진다(unroll)** 는 점이 중요하다.

```verilog
// 8비트 패리티 — 루프가 아니라 XOR 트리 8개로 펼쳐진다
integer i;
always @(*) begin
    p = 1'b0;
    for (i = 0; i < 8; i = i + 1)
        p = p ^ d[i];
end
```

`i` 가 변수라도 **범위가 컴파일 시점에 정해지므로** 합성된다. 반대로 반복 횟수가 신호에 의존하면 합성할 수 없다 — 하드웨어는 크기가 고정이기 때문이다.

## 5. 자주 나오는 함정

### 비트폭 불일치

```verilog
reg [7:0] a, b;
reg [7:0] sum;
sum = a + b;        // 캐리가 잘려 나간다
```

Verilog 는 좌변 폭에 맞춰 **조용히 잘라낸다.** 오버플로를 보려면 폭을 늘려야 한다.

```verilog
reg [8:0] sum;
sum = {1'b0, a} + {1'b0, b};   // 9비트로 확장 후 덧셈
```

### signed 와 unsigned 혼용

```verilog
reg signed [7:0] x;
if (x < 8'd200)  // 우변이 unsigned 라 비교 전체가 unsigned 로 승격된다
```

C 의 정수 승격과 같은 함정이다. 의도가 부호 있는 비교라면 양쪽 모두 `signed` 여야 한다.

### 민감도 목록 누락

```verilog
always @(a)          // b 가 빠졌다
    y = a & b;       // 시뮬레이션은 틀리고, 합성은 AND 를 만든다 → 불일치
```

`always @(*)` 를 쓰면 도구가 알아서 채운다. **조합 블록에는 예외 없이 `@(*)` 를 쓸 것.**

### 폭 지정 없는 상수

`1` 은 32비트로 취급된다. 폭이 중요한 자리에서는 `1'b1`, `8'd0` 처럼 명시하는 습관이 안전하다.

## 6. 테스트벤치 — 여기서는 마음껏 순차적으로

테스트벤치는 합성 대상이 아니므로 소프트웨어처럼 써도 된다.

```verilog
module tb_counter;
    reg clk = 0, rst_n = 0, en = 0;
    wire [7:0] cnt;
    wire max;

    counter #(.W(8)) dut (.clk(clk), .rst_n(rst_n), .en(en),
                          .cnt(cnt), .max(max));

    always #5 clk = ~clk;              // 10ns 주기 클럭

    initial begin
        $dumpfile("tb.vcd");           // 파형 저장
        $dumpvars(0, tb_counter);

        repeat (2) @(posedge clk);
        rst_n = 1;  en = 1;

        repeat (300) @(posedge clk);

        if (cnt !== 8'd44)             // !== 는 x/z 까지 구분
            $display("FAIL: cnt=%d", cnt);
        else
            $display("PASS");
        $finish;
    end
endmodule
```

> `!==` 와 `!=` 의 차이를 알아 두면 좋다. `!=` 는 피연산자에 `x` 가 있으면 결과가 `x` 가 되어 `if` 가 성립하지 않는다. **초기화 안 된 신호를 잡아내려면 `!==` 를 써야 한다.**

## 7. 좋은 RTL 을 쓰는 습관

- **먼저 회로를 그린다.** 레지스터가 몇 개인지 말할 수 없다면 아직 코드를 쓸 준비가 안 된 것이다
- 조합과 순차를 **다른 always 블록으로 분리**한다 (8장 FSM 골격)
- 조합 블록에는 항상 **기본값 대입**을 먼저 둔다 — 래치 추론 방지
- 합성 로그의 **latch inferred, width mismatch** 경고를 전부 없앤다
- 리셋 방식(동기/비동기)을 프로젝트 전체에서 **통일**한다

## 8. 정리

- HDL 은 순차 언어가 아니다. **모든 블록이 동시에 존재하는 회로**를 기술한다
- **순차에는 `<=`, 조합에는 `=`** — 예외를 두지 말 것
- `for` 는 반복이 아니라 **하드웨어로 펼쳐지는 것**이라 범위가 상수여야 한다
- 비트폭은 **조용히 잘린다.** 캐리를 보려면 폭을 명시적으로 늘려야 한다
- 테스트벤치에서는 `!==` 로 초기화 안 된 `x` 까지 검사한다
