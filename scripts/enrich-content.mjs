import fs from 'fs';
import path from 'path';

const file = path.join(process.cwd(), 'src/App.jsx');
let src = fs.readFileSync(file, 'utf8');

// ── 3rd deep dive for weeks with only 2 items ──
const DEEP3 = {
  2: { h: "use-after-free와 ASan으로 잡는 법", b: "free 후 포인터를 NULL로 안 만들면, 나중에 실수로 `*p`를 쓰는 use-after-free가 난다 — 이미 다른 할당이 그 메모리를 쓰고 있어서 데이터가 조용히 망가진다. double-free는 같은 메모리를 두 번 free해 힙 메타데이터를 깨뜨려 즉시 크래시를 유발한다. `-fsanitize=address`로 컴파일하면 두 경우 모두 실행 시점에 정확한 라인을 찍어준다. 임베디드에서도 호스트 테스트·CI에 ASan을 붙이는 게 표준이 되고 있다 — '메모리 버그를 어떻게 잡나' 면접 질문의 실전 답." },
  3: { h: "비트필드 vs 시프트·마스크 — 이식성 트레이드오ff", b: "구조체 비트필드로 레지스터를 매핑하면 코드가 읽기 쉽지만, C 표준이 비트 배치 순서를 정하지 않아 컴파일러·아키텍처마다 다를 수 있다. 통신 프로토콜(CCSDS W28)이나 크로스플랫폼 펌웨어는 시프트·마스크가 안전하다. 또 비트필드 멤버에 &를 취해 다른 변수 주소를 넘기면(undefined behavior) 최적화가 깨질 수 있다. 실무 규칙: MMIO 레지스터는 volatile + 시프트·마스크, 프로토콜 파서도 동일." },
  4: { h: "링커 스크립트와 .map 파일 읽기", b: "임베디드에서는 링커스크립트가 '코드는 플래시 0x08000000, 스택은 RAM 0x20004000'처럼 메모리 배치를 강제한다. .map 파일을 열면 각 심볼의 실제 주소·크기·어느 .o에서 왔는지가 보인다 — '이 전역변수가 RAM을 얼마나 먹는지', '스택+힙+데이터 합이 RAM을 넘는지'를 숫자로 확인할 수 있다. undefined reference를 볼 때도 .map에서 '그 심볼이 어느 번역 단위에 있는지' 역추적하는 습관이 디버깅 시간을 줄인다." },
  5: { h: "Rule of Five와 이동 시맨틱", b: "C++11 이후 Rule of Three에 '이동 생성자/이동 대입'이 추가돼 Rule of Five가 됐다. 이동은 리소스를 '훔쳐와' 원본을 비우므로 복사보다 훨씬 싸다 — vector push_back, unique_ptr 반환 등이 이 덕분. 복사를 =delete하고 이동만 허용하면 unique 소유권을 강제할 수 있다. 면접에서 '이동과 복사의 차이'는 RAII(W5)와 스마트포인터(W8)로 자연스럽게 이어진다." },
  6: { h: "다형성 없이도 되는 경우 — YAGNI", b: "가상함수는 vptr·간접 호출 비용과 vtable 메모리를 추가한다. 타입이 컴파일 타임에 고정이면 템플릿·CRTP·std::variant로 정적 다형성을 쓸 수 있어 오버헤드가 없다. 임베디드 ISR 경로처럼 결정적 성능이 필요한 곳은 가상함수를 피하는 경우가 많다. 반대로 센서 드라이버처럼 런타임에 구현체를 바꿔야 하면 virtual이 정답. '언제 virtual을 쓰고 언제 안 쓰나'를 비용과 유연성으로 답하면 깊이가 다르다." },
  7: { h: "iterator invalidation — 언제 반복자가 죽나", b: "vector: push_back/insert/erase로 재할당·이동 시 전부 무효. deque: 양끝 insert/erase만 안전, 중간은 무효. list/map/set: erase된 원소만 무효, 다른 iterator는 살아있음. `for(auto it=v.begin(); it!=v.end(); ++it) if(cond) v.erase(it);`는 vector에서 버그 — erase가 반환하는 다음 iterator를 써야 한다. 면접에서 'erase while iterate' 패턴을 안전하게 쓰는 법을 말할 수 있으면 STL을 '써본' 수준이 아니다." },
  8: { h: "make_unique/make_shared와 커스텀 deleter", b: "`make_unique<T>(args)`는 예외 안전(new과 unique_ptr 생성 사이 leak 방지)과 코드 간결함. `make_shared`는 제어 블록과 객체를 한 번에 할당해 캐시 지역성↑. 파일·소켓·FreeRTOS 큐 핸들처럼 delete가 아닌 정리 함수가 필요하면 `unique_ptr<T, Deleter>` 또는 람다 deleter. RAII(W5) + 소유권(W8) + 커스텀 deleter가 합쳐지면 'C API를 C++로 안전하게 감싸는' 실무 패턴이 완성된다." },
  9: { h: "exec 계열과 shell 스크립트의 실체", b: "fork+exec는 '새 프로그램으로 프로세스 이미지 교체'다. execvp는 PATH에서 파일을 찾고, execl은 경로를 직접 준다. 성공하면 exec 이후 코드는 실행 안 됨 — 실패(-1)만 반환. 셸이 `ls -la`를 실행하는 것도 fork 후 자식에서 exec, 부모는 wait. 파이프+exec 조합이 미니 쉘(W9 실습)의 핵심. 좀비 방지는 부모가 반드시 wait — 서버·데몬에서 SIGCHLD 핸들러 패턴을 알아두면 실무 질문에 바로 답한다." },
  10: { h: "select/poll/epoll — I/O 멀티플렉싱 한 줄", b: "여러 fd(소켓·파일·파이프) 중 '읽을 준비된 것'을 한 번에 기다리는 메커니즘. select는 fd_set 크기 제한·매번 전체 set 복사. poll은 fd 배열. epoll(Linux)은 관심 fd를 커널에 등록해 O(1)로 이벤트만 받음 — 고동시성 서버의 표준. 임베디드 Linux 게이트웨이에서 TCP 여러 연결 + UART fd를 epoll로 묶는 패턴이 흔하다. 'blocking read vs epoll'은 CPU 낭비 vs 구현 복잡도 트레이드오ff." },
  12: { h: "조건 변수(condition variable) — 세마포어와 다른 역할", b: "뮤텍스+조건변수는 '특정 조건이 참일 때까지 기다렸다가, 깨어나면 조건을 다시 확인'하는 패턴. `while(!ready) pthread_cond_wait(&cv, &mtx)` — spurious wakeup 대비 while 필수. 생산자-소비자에서 '버퍼가 비었을 때 소비자 대기'는 세마포어 empty로도 되지만, 복잡한 조건(여러 조건 AND)은 condvar가 낫다. FreeRTOS에는 condvar가 없어 큐·이벤트그룹(W21)으로 대체 — OS마다 도구가 다름을 아는 것도 실력." },
  13: { h: "CFS·O(1) 스케줄러 — 리눅스가 실제로 쓰는 방식", b: "교과서 FCFS/SJF/RR은 개념용이고, 리눅스 CFS(Completely Fair Scheduler)는 vruntime(실행 시간 누적)이 가장 적은 태스크를 고른다 — '공정하게 CPU를 나눠준다'. O(1) 스케줄러(구버전)는 우선순위별 runqueue. RT 스케줄링(SCHED_FIFO/RR)은 우선순위 역전 실습(W15)과 직결. 면접에서 '일반 OS vs RTOS 스케줄링 차이'를 CFS(처리량·공정) vs RM/EDF(W14, 마감 보장)로 대비하면 도메인 이해가 보인다." },
  15: { h: "PCP vs PIP — 언제 천장을 쓰나", b: "우선순위 상속(PIP)은 '지금 뮤텍스를 쥔 L만' 일시 승격 — 구현은 FreeRTOS/pthread에 있음. 우선순위 천장(PCP)은 뮤텍스마다 '이 자원을 쓸 수 있는 최고 우선순위'를 미리 정하고, 잡는 순간 그 천장으로 올림 — 데드락까지 예방 가능하지만 자원·우선순위 그래프 분석이 필요해 설계 비용↑. DO-178C DAL A급·항공에서는 PCP 논의가 나올 수 있다. 화성 패스파인더는 PIP로 해결 — '어떤 해법을 썼는지 + 왜'가 스토리의 핵." },
  16: { h: "스왑과 thrashing — RAM이 부족할 때", b: "물리 RAM이 모자라면 커널이 덜 쓰는 페이지를 디스크(스왑)로 내리고 필요할 때 page fault로 다시 올린다. 스왑이 과하면 디스크 I/O만 반복해 thrashing — 시스템이 거의 멈춘다. 임베디드는 스왑 없이 RAM 고정 설계가 많고, OOM killer나 malloc 실패로 대응. 위성 OBC도 스왑 없음 — 메모리 예산을 부팅 전에 정적으로 확정하는 이유. '가상메모리=무한 RAM'이 아니라 '격리+공유+선택적 확장'임을 구분해야 한다." },
  18: { h: "prefetch와 branch prediction — CPU가 미리 하는 일", b: "컴파일러/CPU는 순차 접근 패턴을 보고 다음 캐시 라인을 prefetch한다. 분기 예측은 if의 taken/not-taken을 과거 이력으로 추측 — 예측 실패 시 pipeline flush로 페널티. 그래서 hot loop에서 분기를 줄이거나 `likely/unlikely` 매크로를 쓰기도 한다(과용 금지). 임베디드 DSP·MCU도 branch predictor가 있어, '작은 if가 루프 안에 수백만 번'이면 프로파일링으로 확인할 가치가 있다." },
  20: { h: "FreeRTOS 설정 — configTOTAL_HEAP_SIZE와 우선순위", b: "FreeRTOSConfig.h에서 `configTOTAL_HEAP_SIZE`(힙 크기), `configMAX_PRIORITIES`, `configUSE_PREEMPTION`(선점형 여부)가 동작을 좌우한다. 힙을 너무 작게 잡으면 xTaskCreate 실패, 너무 크면 RAM 낭비. 우선순숫자가 클수록 높은지 작을수록 높은지는 port마다 다름 — 문서 확인 필수. idle hook·tickless idle은 저전력 설계. 프로젝트① 시작 전 Config를 읽고 '왜 이 값인지' 한 줄 메모하면 RTOS 면접에서 '설정해봤다'는 신호가 된다." },
  23: { h: "CAN 버스 — 아비트레이션과 에러 처리", b: "CAN은 메시지 ID가 낮을수록(숫자 작을수록) 버스 우선권이 높다 — 충돌 시 낮은 ID가 이긴다(비트 단위 아비트레이션). 에러 프레임·ACK 실패 시 송신 노드의 error counter가 올라가고, 임계 넘으면 bus-off(통신 중단) — 자동차·항공에서 신뢰성의 핵. UART/SPI/I2C 표(W23)에 CAN을 넣으면 '왜 CAN을 쓰나'에 노이즈 내성+우선순위+다중 마스터를 한 번에 답한다." },
  24: { h: "TCP 혼잡 제어와 위성 링크", b: "TCP는 패킷 손실을 혼잡 신호로 보고 윈도 크기를 줄인다(cubic, BBR 등). 위성처럼 대역폭·지연(BDP)이 큰 링크에선 표준 TCP가 under-utilize되거나 불필요한 재전송이 생긴다 — PEP(Performance Enhancing Proxy)나 UDP+앱 레벨 신뢰성을 쓰기도 한다. CCSDS(W28)와 대비: '우주는 TCP를 그대로 안 쓰는 이유'를 지연·손실·표준화 관점에서 말할 수 있으면 네트워크+도메인 통합 답변이 된다." },
  25: { h: "vector table과 인터럽트 우선순위 설정", b: "ARM Cortex-M은 벡터 테이블(0번=SP, 1번=Reset, 이후 IRQ별 ISR 주소)이 플래시 앞에 있다. NVIC에서 IRQ별 우선순위를 설정 — 숫자가 작을수록 긴급(W19). 부팅 시 `SystemInit`→startup→main 순서에서 클럭·벡터 리맵을 한다. HardFault/W22와 연결: fault도 벡터 테이블 항목. '인터럽트가 안 걸린다' 디버깅은 ① NVIC enable ② 우선순위 ③ GPIO/주변 설정 ④ 벡터 등록 순." },
  26: { h: "재현 불가 버그 — 로그·assert·코어덤프 삼위일체", b: "간헐적 버그는 '로그를 넉넉히 + 경계에서 assert + 크래시 시 코어'로 잡는다. ring buffer 로그는 NVM/Flash에 순환 기록, assert는 개발 빌드만 켜고 릴리스는 에러 카운터. ASan/UBSan은 호스트·HIL에서. 면접 STAR(W26)에서 '가설→실험→검증' 사이클을 숫자(몇 번 재현, 몇 시간)와 함께 말하면 설득력↑. Phase 2 마무리 주간이니 프로젝트①에서 실제 버그 스토리 1개를 문서화해두자." },
  27: { h: "store-and-forward — 패스 10분을 어떻게 쓰나", b: "LEO 위성은 패스당 ~10분만 지상과 통신 가능하다. 평소엔 OBC·payload SW가 텔레메트리·영상을 NVM/버퍼에 적재(store)하고, 패스가 열리면 우선순위 큐로 다운링크(forward). 버퍼 오버플로 정책(오래된 데이터 폐기 vs 압축), 패스별 전송량 예산, 세션 재개(끊겼을 때 시퀀스)를 설계해야 한다. 누리호 payload 경험을 '어떤 데이터를 언제 store하고 패스 때 어떻게 forward했는지'로 재서술하면 H사 면접 1분 스크립트가 된다." },
  28: { h: "CCSDS 계층 — Space Packet 위에 TM Transfer Frame", b: "Space Packet(6B 헤더+페이로드)은 '논리 메시지' 단위다. 실제 RF/링크로 보낼 땐 Transfer Frame에 실어 CRC·인코딩·동기 마커를 붙인다 — TCP/IP에서 IP 위에 Ethernet인 것과 같은 분리. APID·시퀀스는 Packet 계층, 프레임 손실은 Frame 계층에서 재전송/카운터로 처리. cFS(W29)는 Packet/APID를 Software Bus MsgId와 매핑. 'CCSDS를 구현했다'는 Packet 파서 + (가능하면) Frame 경계 인식까지를 의미하게 설계하라." },
  29: { h: "cFE 5대 서비스 — 면접 한 장 요약", b: "ES(Executive Services): 앱·태스크 등록·시작·종료. SB(Software Bus): pub-sub 메시지. EVS(Event Services): info/warning/error 로그. TBL(Table Services): 운용 파라미터 파일 로드·CRC. TIME: spacecraft time, 1Hz tick, 메시지 타임스탬프. 이 다섯을 '앱이 OS를 직접 안 부르고 cFE를 통해 일한다'는 한 문장으로 묶으면 cFS 설명이 끝난다. sample_app 소스에서 AppInit이 ES·SB·EVS를 부르는 줄을 찾아 표시해두면 읽기 실습이 된다." },
  30: { h: "커맨드 검증 파이프라인 — 5단 체크리스트", b: "지상→위성 커맨드는 ① 최소 길이 ② 커맨드 코드 유효 ③ 함수 코드·서브시스템 ID ④ 파라미터 범위(테이블 임계) ⑤ 실행 권한(운용 모드) 순으로 거른다. 하나라도 실패하면 CmdErrCounter++ + EVS error + (선택) 거부 텔레메트리. '조용히 무시'는 지상에서 '보냈는데 반응 없음' 디버깅 지옥을 만든다. 프로젝트②에서 NOOP·RESET_COUNTER·SET_THRESHOLD 3종 커맨드와 각 실패 케이스 테스트를 만들면 우대사항 실물이 된다." },
  31: { h: "추적성 매트릭스 예시 — REQ-BAT 한 줄", b: "예: REQ-BAT-003 '전압<3.0V이면 warning EVS shall' → 설계: MonitorTask_checkVoltage() → 코드: app_fsw.c:142 → 테스트: test_voltage_warning.c:TC03. 매트릭스에서 '요구사항만 있고 테스트 없음'·'코드만 있고 요구사항 없음' 빈칸이 감사 finding이다. DO-178C는 이 표가 감사 증거. 방산 '신뢰성 시험'도 동일 — 면접에서 종이/노션 매트릭스 한 장을 보여줄 수 있으면 극소수 중 하나." },
  32: { h: "MC/DC 케이스 표 — `if(A && B || C)` 손으로", b: "조건 A,B,C 각각에 대해 '그 조건만 바꿔서 decision 결과가 뒤집히는' 테스트 쌍을 찾는다. A: (T,T,F)→T vs (F,T,F)→F. B: (T,T,F)→T vs (T,F,F)→F. C: (F,F,T)→T vs (F,F,F)→F. 최소 4~N+1 케이스. 표로 적어 면접관에게 보여주면 MC/DC를 '들어봤다'가 아니라 '한다'로 바뀐다. gcov로 분기 커버 후 MC/DC 표와 대조해 빈칸을 채우는 워크플로가 프로젝트② 90%+ 달성의 정석." },
  33: { h: "MISRA와 코딩 표준을 CI에 붙이기", b: "cppcheck --addon=misra.py를 PR/커밋마다 돌리면 '표준 위반이 누적되지 않는' 문화가 된다. clang-tidy는 modernize·bugprone 규칙 추가. 오탐은 MISRA directive 4.14처럼 정당화 주석+suppress. 팀 관점: 표준은 개인 취향이 아니라 리뷰 비용을 줄이는 공통어 — '왜 for문에 break 2개 금지인가'를 예측 가능성으로 설명. 프로젝트② README '신뢰성 프로세스'에 CI 배지 스크린샷까지 넣으면 3종(SRS·커버리지·정적분석) 세트 완성." },
  34: { h: "read disturb와 retention — 수명의 다른 면", b: "NAND는 쓰기/소거뿐 아니라 '같은 페이지를 너무 많이 읽으면' 인접 셀에 전하가 누적(read disturb)돼 데이터가 깨질 수 있다 — FW가 read count를 추적해 주기적 refresh. retention은 전원 꺼진 상태에서 전하가 빠져나가는 것 — 온도↑면 worse. FTL/GC(W35)와 별개로 '플래시 수명·신뢰성' 질문에 P/E + read disturb + retention 삼박자로 답하면 S사 면접 깊이가 올라간다." },
  35: { h: "매핑 테이블 영속화 — 전원 손실 후 복구", b: "LBA→물리 매핑이 RAM에만 있으면 전원 loss 시 전체 데이터를 잃는다. 해결: ① 각 페이지에 LBA를 함께 기록(log-structured)해 부팅 시 스캔 ② 주기적 checkpoint ③ journal of recent mappings. 트레이드오프: 메타데이터 쓰기↑ vs 복구 시간. 프로젝트③에서 '갑자기 전원 꺼짐' 시뮬레이션 후 스캔 복구가 성공하는 데모는 포트폴리오 킬러. S사 면접 'FTL 설계 시 가장 어려운 점'에 이걸 꺼내라." },
  36: { h: "WAF 실측 워크플로 — 숫자 하나를 만드는 법", b: "시뮬레이터에서 host_write_bytes, nand_write_bytes(GC 복사 포함)를 카운트 → WAF = nand/host. 순차 대용량 쓰기(1.x), 4KB 랜덤 쓰기(2.x+), TRIM ON/OFF, OP 7% vs 28% 스윕 — 네 실험만으로 논문급 표가 된다. 면접 답: '랜덤 워크로드 WAF 1.82, TRIM으로 1.41, OP 28%에서 1.29까지'. 숫자 없는 FTL 답변과 천지 차이다." },
  37: { h: "타일링·오버랩·OBB — 위성영상 파이프라인 3종", b: "초대형 영상은 1024×1024 타일로 자르고 20% 오버lap — 경계 객체 누락 방지. 라벨 좌표를 타일 기준으로 변환, 잘린 객체는 IoU>0.5면 포함. 위성은 객체 방향이 제각각이라 axis-aligned box보다 OBB(회전 박스) — DOTA 데이터셋. 타일링 pseudo-code: for y in range(0,H,stride): for x in range(0,W,stride): infer(tile) → NMS merge. 프로젝트④ 첫 주 산출물은 이 파이프라인 + 클래스 분포 EDA." },
  38: { h: "실험 로그 템플릿 — 가설·변경·결과", b: "표 컬럼: run_id, date, 변경점(해상度640→1280), 가설(소객체 AP↑), mAP@0.5, mAP@0.5:0.95, 비고. 한 줄이라도 'baseline 대비 +2.1 AP'가 있으면 '돌려봤다'가 '개선했다'로 바뀐다. YOLO 파인튜닝 3회만 해도 표 3행이면 면접 5분 설계 논의가 가능. NMS IoU 0.5 vs 0.7 스윕도 같은 표에 — 후처리가 mAP에 미치는 영향을 숫자로." },
  39: { h: "ONNX export → onnxruntime — 엣지 파이프라인", b: "PyTorch `torch.onnx.export` → onnxruntime CPU EP(또는 TensorRT)로 추론. INT8 PTQ: calibration 데이터 100장으로 scale 산출 → mAP 전후 비교. 라즈베리파이에서 batch=1, input 640, FPS·(가능하면) 전력 W 기록. 'FP32 2.1 FPS, INT8 6.8 FPS, mAP 0.71→0.68' 한 줄이 H사 '온보드 AI' 질문의 완전 답. 프로젝트④ README에 이 표를 넣어라." },
  40: { h: "4×30초 + 관통 스토리 — Phase 3 결산", b: "프로젝트① FreeRTOS: '센서-큐-로거, DelayUntil로 지터 2ms'. ② cFS: '배터리 TM+커맨드, SRS 12개·커버리지 91%'. ③ FTL: 'greedy GC, 랜덤 WAF 1.82'. ④ AI: 'DOTA 타일, INT8 6.8FPS mAP -3%'. 관통 한 줄: '위성 SW를 CCSDS·cFS·신뢰성으로, AI를 온보드까지'. 각 30초를 녹음해 28~32초인지 확인 — 면접관은 30초만 듣는다." },
  41: { h: "STAR에서 Action을 기술 키워드로", b: "Action 문단에 JD 키워드를 동사+명사로 박는다: 'CCSDS 패킷 파서 구현', 'RM 스케줄 가능성 분석', 'MISRA 정적분석 CI 연동'. Result는 숫자: '다운링크 유실 0건', '커버리지 91%', 'WAF 1.82'. '열심히 했다'는 Action이 아니다 — 면접관은 '무엇을 어떤 기술로'만 본다. 경력기술서 각 bullet = STAR 한 줄 압축." },
  42: { h: "손코딩 5분 컷 — 연습 스케줄", b: "매일 하나: 리스트 뒤집기, valid parentheses, lower_bound, merge two sorted, max subarray(Kadane). 타이머 5분, 말하면서 작성, 엣지(NULL·빈 입력)를 입으로 먼저 선언. C/C++ 면접 1차에서 'IDE 없이' 나오는 회사가 많다 — W42 주간 목표는 50문항 답변집 + 손코딩 5종 무중단." },
  43: { h: "페이징 그림 30초 — 면접관 눈높이", b: "가상주소를 페이지번호|오프셋으로 쪼개 → 페이지 테이블 lookup → TLB hit면 1사이클, miss면 walk → 물리주소. 옆에 'TLB miss가 많으면 느려진다' 한 줄. 우선순위 역전·생산자소비자와 함께 세 그림을 A4 한 장에 — 면접 전날 이 한 장만 봐도 OS 파트 80% 커버." },
  44: { h: "지원 타이밍 — 80% 규칙 실행", b: "이력서·프로젝트·STAR가 80%면 지원한다 — 100%는 공고가 닫힌 뒤다. 지원 후~면접까지 2~4주가 추가 준비 시간. 스프레드시트 열: 회사|직무|일자|상태|공고URL|PDF저장여부. '완벽한 준비'는 procrastination의 변명 — W44는 실행 주간." },
  45: { h: "Oscilloscope 한 줄 — '파형이 있으면 HW OK'", b: "임베디드 디버깅 답변 마무리는 항상 '오실로스코프/로직애널라이저로 확인했다' — SCLK·MOSI·ACK가 보이면 배선·전원은 OK, 코드·설정 문제로 범위를 좁힌다. I2C NACK는 풀업·주소·클럭. JTAG/SWD는 '플래시에 올라간 바이너리가 돌고 있는지' 확인. 장비 경험을 구체 상황 1개와 함께 말하면 신입+α." },
  46: { h: "H사 vs S사 — 같은 프로젝트 다른 강조", b: "같은 FTL 프로젝트: H사엔 '위성 온보드 NVM·신뢰성·WAF로 수명 예측', S사엔 'C 시뮬·GC latency·TRIM'. 같은 FreeRTOS: H사 'RM·워치독·FromISR', S사 '메모리풀·결정적 할당'. 미리 2벌 스크립트를 써두면 '왜 우리 회사' 질문에 즉답 — W46은 스위칭 연습 주." },
  47: { h: "SKCT 유형별 시간 배분", b: "수리 40초/문, 언어 30초, 추리 50초 — 초과 시 즉시 스킵 표시. 2회차 모의에서 '스킵했어야 할 문제'를 별도 색으로 표시. 인성은 일관성 — '매우 그렇다' 남발 금지. 재응시 쿨다운을 지원 일정과 역산." },
  48: { h: "S사 이력서 상단 5줄 — JD 미러링", b: "1줄: C/RTOS 5년·FTL 시뮬. 2줄: NAND·GC·WAF 실측. 3줄: MISRA·메모리풀. 4줄: 위성 임베디드(누리호) 맥락. 5줄: GitHub 링크. JD에 '펌웨어' 'NAND' 'C'가 있으면 그 단어가 그대로 보여야 ATS·1차 리뷰를 통과한다." },
  49: { h: "PT 10분 — 슬라이드 8장 룰", b: "표지·문제·아키텍처·핵심기술1·핵심기술2·결과그래프·배운점·Q&A — 8장 넘기면 10분 초과. 애니메이션 최소. '듣게' 하려면 슬라이드에 글 6줄 이상 금지. 녹화 1차에서 12분 넘으면 슬라이드 2장 삭제." },
  50: { h: "꼬리질문 트리 — 3단 준비", b: "각 핵심 답변마다 '왜?' '다른 방법은?' '한계는?' 3꼬리를 미리 써둔다. 예: RM 선택 → 'EDF는?' → '과부하 domino' → '그래서 경성엔 RM'. 45분 모의면접에서 버벅인 노드만 트리에 추가 — W50은 확정 주간." },
  51: { h: "크로스체크 표 — 불일치 0 만들기", b: "행: 프로젝트①~④, 열: 이력서|경력기술서|GitHub README — 기간·수치·기술명. '91%' vs '90%+' vs 'about 91%'도 통일. 링크 dead check. 1장 PDF 포트폴리오 숫자가 세 문서와 일치해야 '꼼꼼하다' 신호." },
  52: { h: "1년 회고 — 다음 사이클 입력", b: "달성률: 프로젝트 4/4, 코테 골드?, 영어 IM?. 효과 루틴: 수요일 노트, DEEP 3개 읽기. 버릴 습: 완벽주의 지연. 탈락 단계별 가설 → 12주 미니플랜 1줄. 52주 답변집 제본이 다음 사이클의 80% 시작점." },
};

// ── DETAIL dp 3rd + ct for W27-40 ──
const DETAIL_DP3 = {
  27: "패스 스케줄·버퍼 용량 계산으로 store-and-forward 설계를 숫자로 — '10분에 몇 MB?'",
  28: "TM Transfer Frame 계층 개념 — Packet(논리) vs Frame(링크) 분리를 그림으로",
  29: "cFE 5서비스(ES·SB·EVS·TBL·TIME) 한 줄씩 — sample_app에서 호출부 찾기",
  30: "커맨드 5단 검증 체크리스트 구현 — 거부 시 ErrCounter+EVS 필수",
  31: "추적성 매트릭스 1행 예시(REQ→함수→테스트)를 리포에 스크린샷",
  32: "MC/DC 케이스 표를 손으로 작성 — `if(A&&B||C)` 면접 화이트보드용",
  33: "cppcheck MISRA를 CI/PR에 연동 — 정당화 코멘트 규칙 문서화",
  34: "read disturb·retention 개념 — P/E 외 수명 요인 면접 한 줄",
  35: "전원 loss 후 매핑 복구 시뮬 — checkpoint 또는 페이지 LBA 스캔",
  36: "WAF 4종 실험(순차/랜덤/TRIM/OP) 표 — README에 수치 고정",
  37: "타일+오버랩+OBB 파이프라인 — DOTA 라벨 변환 규칙 문서",
  38: "실험 로그 CSV/표 템플릿 — run_id·가설·mAP 컬럼 고정",
  39: "ONNX→onnxruntime INT8 파이프라인 — FPS·mAP 전후 표",
  40: "4×30초 녹음 + 관통 스토리 한 줄 — GitHub 프로필 README",
};

const DETAIL_CT = {
  28: "CCSDS 파서·시퀀스 검출 구현 후 골드 3문제 — 도메인 주간이라 코테는 유지",
  29: "cFS 빌드·pub-sub 미니 구현 후 골드 3문제",
  30: "프로젝트② 착수 주 — 골드 2~3문제(감 유지)",
  31: "SRS·추적성 작성 주 — 골드 2~3문제",
  32: "커버리지·MC/DC 주 — 골드 2~3문제 + 경계값 TC 1개",
  33: "MISRA 수정 주 — 골드 2~3문제",
  34: "NAND 모델 설계 주 — 골드 3문제",
  35: "FTL+GC 구현 주 — 골드 2~3문제",
  36: "WAF 실험 주 — 골드 2~3문제",
  37: "데이터 파이프라인 주 — 골드 2~3문제",
  38: "YOLO 실험 주 — 골드 2~3문제",
  39: "양자화·엣지 데모 주 — 골드 2~3문제",
};

// Insert 3rd deep into EXTRA blocks
for (const [wk, item] of Object.entries(DEEP3)) {
  const w = Number(wk);
  const blockRe = new RegExp(
    `(\\n  ${w}: \\{\\n    deep: \\[\\n(?:      \\{ h: "[^"]*", b: "[^"]*" \\},\\n){2})(    \\],)`,
    's'
  );
  const third = `      { h: "${item.h}", b: "${item.b}" },\n`;
  if (!blockRe.test(src)) {
    // maybe already has 3
    const has3Re = new RegExp(`\\n  ${w}: \\{\\n    deep: \\[\\n(?:      \\{ h:` , 's');
    const chunk = src.match(new RegExp(`\\n  ${w}: \\{[\\s\\S]*?    \\],\\n`, 's'));
    if (chunk) {
      const deepCount = (chunk[0].match(/\\{ h:/g) || []).length;
      if (deepCount >= 3) {
        console.log(`W${w}: already ${deepCount} deep, skip`);
        continue;
      }
    }
    console.warn(`W${w}: pattern not matched for deep insert`);
    continue;
  }
  src = src.replace(blockRe, `$1${third}$2`);
  console.log(`W${w}: added 3rd deep`);
}

// DETAIL dp 3rd for W27-40
for (const [wk, text] of Object.entries(DETAIL_DP3)) {
  const re = new RegExp(
    `(  ${wk}: \\{[\\s\\S]*?    dp: \\[[^\\]]*\\])`,
    's'
  );
  const m = src.match(re);
  if (!m) { console.warn(`W${wk}: DETAIL dp not found`); continue; }
  if (m[0].includes(text.slice(0, 20))) { console.log(`W${wk}: dp3 exists`); continue; }
  src = src.replace(re, `$1, "${text.replace(/"/g, '\\"')}"]`.replace(/\]\]/, ']'));
  // fix double bracket - simpler approach:
}

// Re-do DETAIL with simpler replace per week
for (const [wk, text] of Object.entries(DETAIL_DP3)) {
  const dpRe = new RegExp(`(  ${wk}: \\{[\\s\\S]*?    dp: \\[[^\\]]+)\\]`, 's');
  if (dpRe.test(src)) {
    const block = src.match(dpRe)[0];
    if (block.includes(text.slice(0, 15))) continue;
    src = src.replace(dpRe, `$1, "${text}"]`);
    console.log(`W${wk}: added dp3`);
  }
}

// DETAIL ct updates
for (const [wk, text] of Object.entries(DETAIL_CT)) {
  src = src.replace(
    new RegExp(`(  ${wk}: \\{[\\s\\S]*?    ct: ")[^"]*(")`),
    `$1${text}$2`
  );
  console.log(`W${wk}: updated ct`);
}

// Add fig references for weeks missing them
const EXTRA_FIG = {
  30: 'cfsapp',
  31: 'trace',
  32: 'mcdc',
  33: 'misra',
  37: 'tiling',
  39: 'quant',
  40: 'portfolio',
};

for (const [wk, figName] of Object.entries(EXTRA_FIG)) {
  const re = new RegExp(`(  ${wk}: \\{[\\s\\S]*?    \\],\\n)(    probs:)`, 's');
  if (re.test(src)) {
    const block = src.match(new RegExp(`  ${wk}: \\{[\\s\\S]*?probs:`, 's'))[0];
    if (!block.includes('fig:')) {
      src = src.replace(re, `$1    fig: "${figName}",\n$2`);
      console.log(`W${wk}: added fig ${figName}`);
    }
  }
}

// Add SVG definitions before closing of FIG assign
const NEW_FIGS = `
  cfsapp: \`<svg viewBox="0 0 460 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">cFS 앱: Init → Loop → Dispatch</text>
    <rect x="40" y="35" width="100" height="40" fill="#E7F5EC" stroke="#1F8A4C"/><text x="90" y="60" text-anchor="middle" font-size="10" fill="#166B3A">AppInit</text>
    <rect x="180" y="35" width="100" height="40" fill="#FBF7EE" stroke="#B7791F"/><text x="230" y="60" text-anchor="middle" font-size="10" fill="#B7791F">RcvMsg 루프</text>
    <rect x="320" y="35" width="100" height="40" fill="#E4E8F8" stroke="#3D4A8C"/><text x="370" y="60" text-anchor="middle" font-size="10" fill="#3D4A8C">Dispatch</text>
    <line x1="140" y1="55" x2="178" y2="55" stroke="#7FB496" marker-end="url(#ca1)"/>
    <line x1="280" y1="55" x2="318" y2="55" stroke="#7FB496" marker-end="url(#ca1)"/>
    <rect x="60" y="100" width="340" height="70" fill="#F7FAF8" stroke="#7FB496"/>
    <text x="230" y="120" text-anchor="middle" font-size="9.5" fill="#22303C">Cmd: 길이→코드→실행→Counter / Reject→Err+EVS</text>
    <text x="230" y="138" text-anchor="middle" font-size="9.5" fill="#22303C">TM: 주기 발행 · TBL: 임계값 · EVS: info/warn/error</text>
    <text x="230" y="190" text-anchor="middle" font-size="9" fill="#166B3A">프로젝트② = sample_app 골격 + 배터리 TM/커맨드</text>
    <defs><marker id="ca1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#7FB496"/></marker></defs>
  </svg>\`,
  trace: \`<svg viewBox="0 0 460 185" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">양방향 추적성 매트릭스</text>
    <text x="70" y="45" font-size="9" fill="#5E6B78">요구사항</text>
    <text x="170" y="45" font-size="9" fill="#5E6B78">설계/함수</text>
    <text x="290" y="45" font-size="9" fill="#5E6B78">코드</text>
    <text x="390" y="45" font-size="9" fill="#5E6B78">테스트</text>
    ${[['REQ-BAT-001','Monitor_init','app.c:45','TC01'],['REQ-BAT-003','checkVoltage','app.c:142','TC03'],['REQ-BAT-005','publishTM','app.c:98','TC05']].map((r,i)=>`<text x="20" y="${70+i*28}" font-size="9" fill="#22303C">${r[0]}</text><rect x="150" y="${55+i*28}" width="90" height="18" fill="#E7F5EC" stroke="#7FB496"/><text x="195" y="${68+i*28}" text-anchor="middle" font-size="8" fill="#166B3A">${r[1]}</text><text x="290" y="${68+i*28}" font-size="8" fill="#22303C">${r[2]}</text><text x="390" y="${68+i*28}" font-size="8" fill="#22303C">${r[3]}</text>`).join('')}
    <text x="230" y="175" text-anchor="middle" font-size="9" fill="#B7791F">빈칸 = 감사 finding · DO-178C / 방산 신뢰성 시험 공통 언어</text>
  </svg>\`,
  mcdc: \`<svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Mono,monospace">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A" font-family="IBM Plex Sans KR">MC/DC — if(A &amp;&amp; B || C)</text>
    <text x="30" y="45" font-size="10" fill="#5E6B78" font-family="IBM Plex Sans KR">A 독립: (T,T,F)→T vs (F,T,F)→F</text>
    <text x="30" y="65" font-size="10" fill="#5E6B78" font-family="IBM Plex Sans KR">B 독립: (T,T,F)→T vs (T,F,F)→F</text>
    <text x="30" y="85" font-size="10" fill="#5E6B78" font-family="IBM Plex Sans KR">C 독립: (F,F,T)→T vs (F,F,F)→F</text>
    <rect x="280" y="35" width="150" height="90" fill="#F7FAF8" stroke="#7FB496"/>
    <text x="355" y="55" text-anchor="middle" font-size="9" fill="#22303C" font-family="IBM Plex Sans KR">구문 &lt; 분기 &lt; MC/DC</text>
    <text x="355" y="75" text-anchor="middle" font-size="9" fill="#22303C" font-family="IBM Plex Sans KR">DAL A = MC/DC</text>
    <text x="355" y="95" text-anchor="middle" font-size="9" fill="#22303C" font-family="IBM Plex Sans KR">100% ≠ 무결함</text>
    <text x="230" y="155" text-anchor="middle" font-size="9" fill="#B7791F" font-family="IBM Plex Sans KR">표를 손으로 그리면 면접에서 즉시 차별화</text>
  </svg>\`,
  misra: \`<svg viewBox="0 0 460 170" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">MISRA-C 트리아지</text>
    ${[['진짜 결함','수정','#D6455D'],['오탐','정당화+suppress','#B7791F'],['스타일','팀 규칙','#7FB496']].map((v,i)=>`<rect x="40" y="${40+i*38}" width="380" height="30" fill="#F7FAF8" stroke="${v[2]}"/><text x="120" y="${60+i*38}" font-size="10" fill="#22303C">${v[0]}</text><text x="320" y="${60+i*38}" text-anchor="middle" font-size="10" fill="${v[2]}">${v[1]}</text>`).join('')}
    <text x="230" y="160" text-anchor="middle" font-size="9" fill="#166B3A">malloc·재귀·goto·암시적 변환 — 예측 가능성</text>
  </svg>\`,
  tiling: \`<svg viewBox="0 0 460 200" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="16" text-anchor="middle" font-size="11" fill="#166B3A">위성영상 타일링 + 오버랩</text>
    ${[0,1,2].map(i=>[0,1,2].map(j=>`<rect x="${30+j*130}" y="${30+i*50}" width="110" height="40" fill="${i===1&&j===1?'#1F8A4C':'#EEF3F0'}" stroke="#7FB496" stroke-dasharray="${i===1&&j===1?'0':'4'}"/><text x="${85+j*130}" y="${55+i*50}" text-anchor="middle" font-size="9" fill="${i===1&&j===1?'#FFF':'#22303C'}">${i},${j}</text>`).join('')).join('')}
    <text x="230" y="185" text-anchor="middle" font-size="9" fill="#B7791F">20% overlap · OBB · 경계 객체 merge NMS</text>
  </svg>\`,
  quant: \`<svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">양자화 파이프라인</text>
    ${['PyTorch FP32','ONNX export','INT8 PTQ','onnxruntime','FPS·mAP 측정'].map((t,i)=>`<rect x="${40+i*76}" y="40" width="68" height="36" fill="${i===2?'#1F8A4C':'#E7F5EC'}" stroke="#7FB496"/><text x="${74+i*76}" y="62" text-anchor="middle" font-size="7.5" fill="${i===2?'#FFF':'#166B3A'}">${t}</text>${i<4?`<line x1="${108+i*76}" y1="58" x2="${116+i*76}" y2="58" stroke="#7FB496"/>`:''}`).join('')}
    <text x="230" y="110" text-anchor="middle" font-size="10" fill="#22303C">FP32 2.1 FPS · INT8 6.8 FPS · mAP 0.71→0.68</text>
    <text x="230" y="155" text-anchor="middle" font-size="9" fill="#B7791F">온보드 = 대역폭 절약 + 실시간 · 전력·발열 제약</text>
  </svg>\`,
  portfolio: \`<svg viewBox="0 0 460 185" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">4×30초 + 관통 스토리</text>
    ${[['①RTOS','지터2ms'],['②cFS','커버91%'],['③FTL','WAF1.82'],['④AI','6.8FPS']].map((v,i)=>`<rect x="${25+i*105}" y="35" width="95" height="50" fill="#E7F5EC" stroke="#1F8A4C"/><text x="${72+i*105}" y="58" text-anchor="middle" font-size="10" fill="#166B3A">${v[0]}</text><text x="${72+i*105}" y="75" text-anchor="middle" font-size="8" fill="#5E6B78">${v[1]}</text>`).join('')}
    <rect x="40" y="100" width="380" height="40" fill="#FBF7EE" stroke="#B7791F"/>
    <text x="230" y="125" text-anchor="middle" font-size="9.5" fill="#B7791F">위성 SW = CCSDS·cFS·신뢰성 · AI = 온보드까지</text>
    <text x="230" y="170" text-anchor="middle" font-size="9" fill="#166B3A">무엇을 + 어떻게(2) + 결과(수치1) · 녹음 28~32초</text>
  </svg>\`,`;

if (!src.includes('cfsapp:')) {
  src = src.replace(/\n\}\);\n\nexport default function App/, `${NEW_FIGS}\n});\n\nexport default function App`);
  console.log('Added new SVG definitions');
}

fs.writeFileSync(file, src);
console.log('Done.');
