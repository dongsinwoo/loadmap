---
id: ec-portfolio
title: "포트폴리오 프로젝트 4종"
level: advanced
minutes: 40
tags: ["포트폴리오"]
---

> 이력서에 쓸 수 있는 형태로 남기는 것이 목적이다. 각 프로젝트는 README 5섹션 · 핵심 수치 1개 · 데모 · 아키텍처 그림 · GitHub 공개를 채운 상태를 "완료"로 본다.

<figure>
<svg viewBox="0 0 460 195" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif" preserveAspectRatio="xMidYMid meet">
    <text x="230" y="20" text-anchor="middle" font-size="11" fill="#166B3A">4×30초 + 관통 스토리</text>
    <rect x="25" y="38" width="95" height="50" fill="#E7F5EC" stroke="#1F8A4C" rx="4"/><text x="72" y="60" text-anchor="middle" font-size="10" fill="#166B3A">①RTOS</text><text x="72" y="77" text-anchor="middle" font-size="8" fill="#5E6B78">지터2ms</text><rect x="130" y="38" width="95" height="50" fill="#E7F5EC" stroke="#1F8A4C" rx="4"/><text x="177" y="60" text-anchor="middle" font-size="10" fill="#166B3A">②cFS</text><text x="177" y="77" text-anchor="middle" font-size="8" fill="#5E6B78">커버91%</text><rect x="235" y="38" width="95" height="50" fill="#E7F5EC" stroke="#1F8A4C" rx="4"/><text x="282" y="60" text-anchor="middle" font-size="10" fill="#166B3A">③FTL</text><text x="282" y="77" text-anchor="middle" font-size="8" fill="#5E6B78">WAF1.82</text><rect x="340" y="38" width="95" height="50" fill="#E7F5EC" stroke="#1F8A4C" rx="4"/><text x="387" y="60" text-anchor="middle" font-size="10" fill="#166B3A">④AI</text><text x="387" y="77" text-anchor="middle" font-size="8" fill="#5E6B78">6.8FPS</text>
    <rect x="40" y="102" width="380" height="40" rx="4" fill="#FBF7EE" stroke="#B7791F"/>
    <text x="230" y="127" text-anchor="middle" font-size="9.5" fill="#B7791F">위성 SW = CCSDS·cFS·신뢰성 · AI = 온보드까지</text>
    <text x="230" y="168" text-anchor="middle" font-size="9" fill="#166B3A">무엇을 + 어떻게(2) + 결과(수치1) · 녹음 28~32초</text>
  </svg>
</figure>

### ① 미니 위성 OBC — FreeRTOS

**목표** — H사 시스템 "위성체 배터리관리 SW" JD 직격

STM32/QEMU + FreeRTOS로 배터리 전압 모니터링 태스크, 센서 폴링, 워치독, UART 텔레메트리 송신 구현. RTOS 자격요건 증명 + 면접 소재 생산.

### ② cFS 탑재 SW + 지상국

**목표** — H사 양사 우대: 항공우주 SW + 신뢰성 시험

NASA cFS 위 텔레메트리/커맨드 앱 + Python 지상국(CCSDS). SRS → 단위시험 커버리지 90% → MISRA 정적분석까지 신뢰성 프로세스 적용.

### ③ 미니 FTL 시뮬레이터

**목표** — S사 NAND Solution/FW 도메인 증명

C로 NAND 동작 시뮬레이터 + 페이지 매핑 FTL, GC, 웨어레벨링. 워크로드별 WAF 측정 리포트. "위성 개발자가 왜 반도체?"의 답.

### ④ 위성영상 AI + 온보드 추론

**목표** — H사 시스템 "위성 AI 영상분석 SW" 직격

위성영상 객체탐지 학습 → ONNX/양자화 경량화 → 엣지보드 추론. 현재 AI 경력과 위성 도메인을 잇는 다리.
