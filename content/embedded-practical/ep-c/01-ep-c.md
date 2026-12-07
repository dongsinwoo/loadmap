---
id: ep-c
title: "C 코드 작성형 — 비트연산·레지스터·자료구조"
level: core
minutes: 30
tags: ["비트연산", "포인터", "volatile", "링버퍼"]
prereq: [ep-strategy]
summary: "손으로 쓸 수 있어야 하는 코드 패턴 모음"
---

## 1. 비트 연산 — 반드시 암기

```c
#define SET_BIT(reg, n)     ((reg) |=  (1U << (n)))   // 세트
#define CLEAR_BIT(reg, n)   ((reg) &= ~(1U << (n)))   // 클리어
#define TOGGLE_BIT(reg, n)  ((reg) ^=  (1U << (n)))   // 반전
#define TEST_BIT(reg, n)    (((reg) >> (n)) & 1U)     // 검사
```

| 연산 | 용도 | 기억법 |
|---|---|---|
| `\|=` | 세트 | OR 은 1을 넣는다 |
| `&= ~` | 클리어 | AND 는 0을 남긴다 |
| `^=` | 토글 | XOR 은 뒤집는다 |
| `>> & 1` | 검사 | 밀어서 확인 |

**다중 비트 조작**

```c
// 비트 3~5 를 값 v(0~7) 로 설정
reg = (reg & ~(0x7 << 3)) | ((v & 0x7) << 3);
//     ↑ 해당 자리 클리어    ↑ 새 값 삽입
```

**마스크 만들기**: $n$비트 마스크 = `(1U << n) - 1`

**비트 개수 세기**

```c
int count_bits(uint32_t x) {
    int c = 0;
    while (x) { x &= (x - 1); c++; }   // 최하위 1비트 제거 반복
    return c;
}
```

> `x & (x-1)` 은 **가장 낮은 1비트를 지운다**. 반복 횟수가 1의 개수다. 브라이언 커니핸 방식으로 시험에 자주 나온다.

**엔디안 변환**

```c
uint32_t swap32(uint32_t x) {
    return ((x & 0xFF000000) >> 24) | ((x & 0x00FF0000) >> 8) |
           ((x & 0x0000FF00) << 8)  | ((x & 0x000000FF) << 24);
}
```

**엔디안 판별**

```c
int is_little_endian(void) {
    uint16_t v = 0x0001;
    return *(uint8_t *)&v == 0x01;    // 리틀엔디안이면 하위 바이트가 앞
}
```

## 2. volatile — 서술형 최빈출

```c
volatile uint8_t flag = 0;          // ISR 에서 변경되는 변수

ISR(INT0_vect) { flag = 1; }

int main(void) {
    while (!flag) { }               // volatile 없으면 무한루프에 갇힌다
}
```

**volatile 이 필요한 세 경우**

1. **ISR 과 공유하는 전역 변수**
2. **메모리 맵 I/O 레지스터** (하드웨어가 값을 바꿈)
3. 멀티스레드 공유 변수(단, 원자성은 보장하지 않으므로 동기화 별도 필요)

> **이유**: 컴파일러는 코드상 변경이 없으면 값을 레지스터에 캐싱하거나 접근 자체를 최적화로 제거한다. `volatile` 은 "**매번 메모리에서 다시 읽어라**"라는 지시다. 붙이지 않으면 디버그 빌드에서는 되고 릴리즈 빌드(-O2)에서만 실패하는 악질 버그가 된다.

**volatile 이 보장하지 않는 것**: 원자성, 메모리 순서(배리어). 16비트 이상 변수를 8비트 MCU 에서 다루면 **읽는 도중 인터럽트가 끼어들 수 있다** → 임계구역 보호 필요.

```c
uint32_t safe_read(void) {
    uint32_t tmp;
    cli();              // 인터럽트 금지
    tmp = counter;
    sei();              // 허용
    return tmp;
}
```

## 3. 레지스터 접근

```c
// 주소를 레지스터로 매핑
#define GPIO_PORTA  (*(volatile uint32_t *)0x40020000)
#define REG(addr)   (*(volatile uint32_t *)(addr))

// 구조체 매핑 (현대적 방식)
typedef struct {
    volatile uint32_t MODER;
    volatile uint32_t OTYPER;
    volatile uint32_t IDR;
    volatile uint32_t ODR;
} GPIO_TypeDef;

#define GPIOA ((GPIO_TypeDef *)0x40020000)

GPIOA->ODR |= (1U << 5);            // 5번 핀 HIGH
```

**비트필드 주의**: 컴파일러마다 패킹·순서가 다르므로 이식성이 낮다. 레지스터 정의에는 **비트 마스크 방식**이 안전하다.

## 4. 자주 나오는 코드 패턴

**링 버퍼(원형 큐)** — 시리얼 수신 버퍼의 표준

```c
#define BUF_SIZE 64                 // 2의 거듭제곱이면 & 로 최적화
typedef struct {
    uint8_t data[BUF_SIZE];
    volatile uint16_t head, tail;
} ringbuf_t;

int rb_put(ringbuf_t *rb, uint8_t c) {
    uint16_t next = (rb->head + 1) % BUF_SIZE;
    if (next == rb->tail) return -1;         // 가득 참
    rb->data[rb->head] = c;
    rb->head = next;
    return 0;
}

int rb_get(ringbuf_t *rb, uint8_t *c) {
    if (rb->head == rb->tail) return -1;     // 비었음
    *c = rb->data[rb->tail];
    rb->tail = (rb->tail + 1) % BUF_SIZE;
    return 0;
}
```

> **한 칸을 비워 두는 이유**: `head==tail` 을 "비었음"으로 정의하면 가득 찬 상태와 구분할 수 없다. 그래서 크기 $N$ 버퍼에 실제로 $N-1$ 개만 저장한다. 서술형으로 자주 묻는다.

**소프트웨어 디바운싱**

```c
uint8_t debounce(void) {
    static uint8_t cnt = 0;
    if (READ_PIN()) {
        if (cnt < 5) cnt++;
    } else {
        cnt = 0;
    }
    return (cnt >= 5);              // 5회 연속 HIGH 면 확정
}
```

**체크섬 / CRC**

```c
uint8_t checksum(const uint8_t *d, int n) {
    uint8_t s = 0;
    for (int i = 0; i < n; i++) s += d[i];
    return (uint8_t)(~s + 1);       // 2의 보수 체크섬
}

uint16_t crc16(const uint8_t *d, int n) {
    uint16_t crc = 0xFFFF;
    for (int i = 0; i < n; i++) {
        crc ^= d[i];
        for (int b = 0; b < 8; b++)
            crc = (crc & 1) ? (crc >> 1) ^ 0xA001 : (crc >> 1);
    }
    return crc;
}
```

**연결 리스트 삽입·삭제**

```c
typedef struct node { int data; struct node *next; } node_t;

void insert_front(node_t **head, int v) {
    node_t *n = malloc(sizeof(node_t));
    if (!n) return;
    n->data = v;
    n->next = *head;
    *head = n;                      // 이중 포인터로 head 자체를 수정
}

void delete_node(node_t **head, int v) {
    node_t **pp = head;
    while (*pp) {
        node_t *cur = *pp;
        if (cur->data == v) { *pp = cur->next; free(cur); return; }
        pp = &cur->next;
    }
}
```

> **이중 포인터를 쓰는 이유**: head 자체가 바뀌어야 하는데 값 전달로는 원본을 수정할 수 없다. 삭제에서도 이전 노드 포인터를 따로 관리하지 않아 코드가 깔끔해진다.

## 5. 포인터 핵심

```c
int *p;             // int 를 가리키는 포인터
int **pp;           // 포인터의 포인터
int a[10];          // a 는 &a[0]
int (*fp)(int);     // 함수 포인터
int *arr[5];        // 포인터 배열
int (*parr)[5];     // 배열 포인터
const int *p;       // 가리키는 값 변경 불가
int * const p;      // 포인터 자체 변경 불가
```

**함수 포인터로 콜백 구현**

```c
typedef void (*handler_t)(void);
handler_t table[8];

void register_handler(int id, handler_t h) { table[id] = h; }
void dispatch(int id) { if (table[id]) table[id](); }
```

## 6. 메모리 영역

<figure><svg viewBox="0 0 560 274" class="fig" role="img" aria-label="프로세스 메모리 배치" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="120" y="20" width="190" height="44" rx="7"/><text class="bt " x="215" y="47" text-anchor="middle">스택 (stack)  ↓</text><text x="324" y="47" text-anchor="start" class="sm">지역 변수 · 매개변수 · 복귀 주소</text><rect class="bx used" x="120" y="64" width="190" height="46" rx="7"/><text class="bt " x="215" y="92" text-anchor="middle"></text><text x="324" y="92" text-anchor="start" class="sm">(빈 공간 — 스택과 힙이 마주 보며 자람)</text><rect class="bx ok" x="120" y="110" width="190" height="40" rx="7"/><text class="bt " x="215" y="135" text-anchor="middle">힙 (heap)  ↑</text><text x="324" y="135" text-anchor="start" class="sm">malloc / calloc / new</text><rect class="bx " x="120" y="150" width="190" height="34" rx="7"/><text class="bt " x="215" y="172" text-anchor="middle">.bss</text><text x="324" y="172" text-anchor="start" class="sm">초기값 없는(0) 전역·static</text><rect class="bx " x="120" y="184" width="190" height="34" rx="7"/><text class="bt " x="215" y="206" text-anchor="middle">.data</text><text x="324" y="206" text-anchor="start" class="sm">초기값 있는 전역·static (int g = 3;)</text><rect class="bx " x="120" y="218" width="190" height="40" rx="7"/><text class="bt " x="215" y="243" text-anchor="middle">.text (+ .rodata)</text><text x="324" y="243" text-anchor="start" class="sm">기계어 코드 · 문자열 상수</text><text x="110" y="34" text-anchor="end" class="sm">높은 주소</text><text x="110" y="252" text-anchor="end" class="sm">낮은 주소</text><line class="ar " x1="80" y1="48" x2="80" y2="232" marker-end="url(#ah)"/></svg><figcaption>프로세스 메모리 배치. 변수 선언만 보고 어느 영역에 놓이는지 묻는 문제가 나온다. static 지역 변수도 .data/.bss 에 있다는 점이 함정.</figcaption></figure>

| 영역 | 저장 대상 | 특징 |
|---|---|---|
| **텍스트(코드)** | 명령어 | 읽기 전용, Flash |
| **데이터** | 초기화된 전역·정적 | Flash → RAM 복사 |
| **BSS** | 초기화 안 된 전역·정적 | **0 으로 초기화**, RAM |
| **힙** | `malloc` | 위로 성장, **단편화 위험** |
| **스택** | 지역변수·복귀주소 | 아래로 성장, **오버플로 위험** |

> **임베디드에서 `malloc` 을 피하는 이유**: 단편화로 장시간 구동 시 할당 실패, 할당 시간 예측 불가(실시간성 위배), 힙-스택 충돌. **정적 할당이나 메모리 풀**을 쓰는 것이 원칙이다. 이 서술이 자주 나온다.

**스택 오버플로 징후**: 지역 배열이 클 때, 재귀가 깊을 때, ISR 중첩. 대책은 스택 사용량 측정(패턴 채우기 후 확인), 큰 버퍼는 static/전역으로.

## 7. 자주 틀리는 C 함정

```c
// ① sizeof 배열 vs 포인터
void f(int arr[]) { sizeof(arr); }   // 포인터 크기(4/8), 배열 크기 아님!

// ② 정수 승격·부호
uint8_t a = 200, b = 100;
if (a + b > 255) { }                 // int 로 승격되어 300 → 참

// ③ 부동소수 비교
if (f == 0.1) { }                    // 위험 → fabs(f-0.1) < EPS

// ④ 문자열 널 종단
char s[5] = "hello";                 // 널이 안 들어감! 최소 6바이트

// ⑤ 매크로 괄호
#define SQR(x) ((x)*(x))             // 괄호 없으면 SQR(a+b) 가 오동작
```

### 이중 해제와 메모리 누수 (2018·2023·2024)

<figure><svg viewBox="0 0 560 200" class="fig" role="img" aria-label="double free와 메모리 누수" style="max-width:560px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="20" y="20" width="80" height="34" rx="7"/><text class="bt " x="60" y="42" text-anchor="middle">ptr1</text><rect class="bx hi" x="20" y="110" width="80" height="34" rx="7"/><text class="bt " x="60" y="132" text-anchor="middle">ptr2</text><rect class="bx ok" x="300" y="20" width="150" height="34" rx="7"/><text class="bt " x="375" y="42" text-anchor="middle">블록 A (512B)</text><rect class="bx used" x="300" y="110" width="150" height="34" rx="7"/><text class="bt " x="375" y="132" text-anchor="middle">블록 B (512B)</text><line class="ar " x1="100" y1="37" x2="298" y2="37" marker-end="url(#ah)"/><path class="ar nf hl" d="M100 127H200V45H296" marker-end="url(#ah)"/><path class="ar nf dash" d="M100 120H296" marker-end="url(#ah)"/><text x="210" y="112" text-anchor="middle" class="sm">원래 가리키던 B (끊김)</text><text x="470" y="132" text-anchor="start" class="sm bad">← 누수</text><text x="470" y="42" text-anchor="start" class="sm bad">← 두 번 free</text><text x="20" y="180" text-anchor="start" class="sm">ptr2 = ptr1 → B 주소를 잃어 메모리 누수, A는 free가 두 번 → double free</text></svg><figcaption>2023 기출: ptr2 = ptr1 은 블록을 복사하지 않고 주소만 복사한다. 그래서 free(ptr2) 다음 free(ptr1) 은 같은 블록을 두 번 해제(double free)하고, 원래 ptr2 가 가리키던 블록은 아무도 가리키지 않아 누수된다.</figcaption></figure>

| 함수 | 설명 |
|---|---|
| `malloc(size)` | 할당, 초기화하지 않음 |
| `calloc(n, size)` | 할당 + 0 으로 초기화 |
| `realloc(p, size)` | 크기 변경(주소가 바뀔 수 있음) |
| **`free(p)`** | 해제 (2024 단답) |

> 해제 후에는 `p = NULL;` 로 매달린 포인터(dangling pointer)를 막는다. `free(NULL)` 은 아무 일도 하지 않으므로 안전하다.

## 8. 공용체(union) — struct 와 크기 비교 (2017·2023)

<figure><svg viewBox="0 0 540 170" class="fig" role="img" aria-label="struct와 union 메모리" style="max-width:540px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><text x="20" y="20" text-anchor="start" class="mono b">struct { char c; int i; }</text><rect class="bx hi" x="20" y="30" width="40" height="36" rx="7"/><text class="bt " x="40" y="53" text-anchor="middle">c</text><rect class="bx used" x="62" y="30" width="80" height="36" rx="7"/><text class="bt " x="102" y="53" text-anchor="middle">(패딩)</text><rect class="bx ok" x="144" y="30" width="160" height="36" rx="7"/><text class="bt " x="224" y="53" text-anchor="middle">i (4바이트)</text><text x="320" y="54" text-anchor="start" class="sm">→ 멤버가 각자 자리 (8바이트)</text><text x="20" y="100" text-anchor="start" class="mono b">union { char c; int i; }</text><rect class="bx ok" x="20" y="110" width="160" height="36" rx="7"/><text class="bt " x="100" y="133" text-anchor="middle">i (4바이트)</text><rect class="bx hi" x="20" y="110" width="40" height="36" rx="7" style="fill-opacity:.55"/><text x="40" y="133" text-anchor="middle" class="b">c</text><text x="200" y="134" text-anchor="start" class="sm">→ 같은 주소를 겹쳐 씀 (가장 큰 멤버 크기 4바이트)</text></svg><figcaption>struct 는 멤버가 차례로 놓여 크기 = 멤버 합(+ 정렬 패딩), union 은 모든 멤버가 같은 시작 주소를 공유해 크기 = 가장 큰 멤버.</figcaption></figure>

```c
union reg {
    unsigned int  word;      /* 32비트 전체 */
    unsigned char byte[4];   /* 같은 메모리를 바이트 단위로 */
} r;
r.word = 0x12345678;
printf("%X\n", r.byte[0]);   /* 리틀 엔디안이면 78, 빅 엔디안이면 12 */
```

- 용도: 레지스터를 전체·비트필드·바이트 단위로 함께 다루기, 통신 패킷 해석, **엔디안 확인**.
- 2023 기출 단답: "C 언어에서 여러 멤버가 같은 메모리를 공유하는 자료형" → **union(공용체)**.

## 9. Java · 자료구조 코드 추적 (2016·2017·2020·2024·2025)

### Java — 필드는 숨겨지고, 메서드는 재정의된다 (2016)

<figure><svg viewBox="0 0 540 170" class="fig" role="img" aria-label="Java 필드와 메서드 바인딩" style="max-width:540px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><rect class="bx hi" x="20" y="20" width="220" height="130" rx="7"/><text class="bt " x="130" y="42" text-anchor="middle">Parent p = new Child();</text><text class="bt sub" x="130" y="58" text-anchor="middle"></text><text class="bt sub" x="130" y="74" text-anchor="middle">p.x → 100</text><text class="bt sub" x="130" y="90" text-anchor="middle">(필드: 변수 타입 Parent 기준)</text><text class="bt sub" x="130" y="106" text-anchor="middle"></text><text class="bt sub" x="130" y="122" text-anchor="middle">p.method() → Child Method</text><text class="bt sub" x="130" y="138" text-anchor="middle">(메서드: 실제 객체 기준)</text><rect class="bx " x="290" y="20" width="230" height="130" rx="7"/><text class="bt " x="405" y="42" text-anchor="middle">필드는 오버라이딩되지 않고</text><text class="bt sub" x="405" y="58" text-anchor="middle">숨겨짐(hiding)</text><text class="bt sub" x="405" y="74" text-anchor="middle"></text><text class="bt sub" x="405" y="90" text-anchor="middle">메서드는 오버라이딩되어</text><text class="bt sub" x="405" y="106" text-anchor="middle">동적 바인딩</text><text class="bt sub" x="405" y="122" text-anchor="middle"></text><text class="bt sub" x="405" y="138" text-anchor="middle">→ 출력: 100 / Child / 200 / Child</text></svg><figcaption><code>Parent p = new Child();</code> 에서 필드는 <b>변수 타입</b>(Parent)으로 정해져 p.x = 100, 메서드는 <b>실제 객체</b>(Child)로 정해져 Child Method. 출력: p.x = 100 / Child Method / c.x = 200 / Child Method.</figcaption></figure>

- **오버라이딩**(2017·2024): 상속받은 메서드를 하위 클래스에서 같은 시그니처로 재정의 → 실행 시 실제 객체 기준(동적 바인딩).
- **오버로딩**: 같은 이름, 다른 매개변수 → 컴파일 시 결정.
- 필드는 오버라이딩되지 않는다. 같은 이름의 필드를 하위 클래스에 두면 상위 필드를 **숨길(hiding)** 뿐이다.

### 이진 탐색 트리와 순회 (2025)

<figure><svg viewBox="0 0 400 236" class="fig" role="img" aria-label="이진 탐색 트리 순회" style="max-width:400px"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs><polyline class="w " points="200,36 110,96"/><polyline class="w " points="200,36 290,96"/><polyline class="w " points="110,96 62,156"/><polyline class="w " points="110,96 158,156"/><polyline class="w " points="290,96 242,156"/><polyline class="w " points="290,96 338,156"/><circle class="g" cx="200" cy="36" r="18"/><text x="200" y="41" text-anchor="middle" class="b">4</text><circle class="g" cx="110" cy="96" r="18"/><text x="110" y="101" text-anchor="middle" class="b">2</text><circle class="g" cx="290" cy="96" r="18"/><text x="290" y="101" text-anchor="middle" class="b">6</text><circle class="g" cx="62" cy="156" r="18"/><text x="62" y="161" text-anchor="middle" class="b">1</text><circle class="g" cx="158" cy="156" r="18"/><text x="158" y="161" text-anchor="middle" class="b">3</text><circle class="g" cx="242" cy="156" r="18"/><text x="242" y="161" text-anchor="middle" class="b">5</text><circle class="g" cx="338" cy="156" r="18"/><text x="338" y="161" text-anchor="middle" class="b">7</text><text x="200" y="204" text-anchor="middle" class="sm hlt">중위(왼쪽 → 루트 → 오른쪽): 1 2 3 4 5 6 7  ← 항상 오름차순</text><text x="200" y="224" text-anchor="middle" class="sm">전위(루트 먼저): 4 2 1 3 6 5 7   /   후위(루트 마지막): 1 3 2 5 7 6 4</text></svg><figcaption>2025 기출 코드는 트리를 배열로 펼친 뒤 qsort 로 정렬하고, 가운데 값을 루트로 하는 균형 BST 를 다시 만들어 중위 순회한다 → 출력 <b>1234567</b>.</figcaption></figure>

| 순회 | 순서 | 쓰임 |
|---|---|---|
| 전위(preorder) | 루트 → 왼쪽 → 오른쪽 | 트리 복사, 직렬화 |
| **중위(inorder)** | 왼쪽 → 루트 → 오른쪽 | **BST 면 항상 오름차순** |
| 후위(postorder) | 왼쪽 → 오른쪽 → 루트 | 트리 삭제(free) |

> 처음 만든 트리 모양(4, 7, 2, …)은 함정이다. "정렬 → BST → 중위 순회" 를 알아보면 계산 없이 1234567.

### 선택 정렬 (2020)

매 회차 남은 원소 중 **최솟값을 찾아 맨 앞과 교환**한다. `3 2 1 5 4` → 1회 `1 2 3 5 4` → 2회 `1 2 3 5 4` → 3회 `1 2 3 5 4` → 4회 `1 2 3 4 5`. 비교 횟수는 항상 n(n−1)/2, 교환은 최대 n−1 번.

| 정렬 | 한 회차의 동작 | 평균 |
|---|---|---|
| 선택 | 최솟값을 골라 맨 앞과 교환 | O(n²) |
| 버블 | 인접한 두 개를 비교해 큰 것을 뒤로 | O(n²) |
| 삽입 | 다음 원소를 앞쪽 정렬된 부분의 제자리에 끼움 | O(n²) |
| 퀵 | 피벗 기준으로 나눠 재귀 (qsort) | O(n log n) |

## 정리

- 비트: **`|=` 세트, `&= ~` 클리어, `^=` 토글, `>> & 1` 검사**.
- **`volatile`** 은 ISR 공유 변수·MMIO 에 필수 — "매번 메모리에서 읽어라". **원자성은 보장하지 않는다.**
- 링 버퍼는 **한 칸을 비워** 가득참과 비었음을 구분한다.
- 연결 리스트 조작은 **이중 포인터**가 깔끔하다.
- 메모리 영역: 텍스트·데이터·**BSS(0 초기화)**·힙·스택.
- 임베디드에서 **`malloc` 회피** — 단편화, 예측 불가, 힙-스택 충돌.
- `sizeof` 배열/포인터, 정수 승격, 매크로 괄호는 단골 함정.
