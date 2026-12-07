import fs from 'fs';
import path from 'path';

const file = path.join(process.cwd(), 'src/App.jsx');
let src = fs.readFileSync(file, 'utf8');

const DP3 = {
  41: '경력기술서 H사/S사 2벌 — 상단 5줄 diff 표로 JD 매칭 검수',
  42: '50문항 중 그림 필수 10개 태그 — vtable·SMART·메모리5영역',
  43: 'A4 치트시트 1장 — 역전·페이징·생산자소비자 3그림',
  44: '지원 스프레드시트 + 공고 PDF 저장 루틴 고정',
  45: '통신3종+CAN·디버깅 순서를 화이트보드 1장에',
  46: 'H사 vs S사 「가장 자신 있는 기술」2벌 녹음',
  47: '유형별 목표시간표 + 2회차 약점 집중 플랜',
  48: 'S사 JD 키워드 ↔ 이력서 상단 5줄 매칭표',
  49: 'PT 8장 구조 + Q&A 예상 10문항 답변 초안',
  50: '3대 답변 녹음 + 꼬리질문 트리 15노드',
  51: '이력서·경력기술서·GitHub 크로스체크 대조표',
  52: '1년 회고 3축 문서 + 12주 미니플랜(합격/불합격)',
};

const CT = {
  41: 'STAR·경력기술서 2벌 작성 주 — 골드 2~3문제(감 유지)',
  42: '50문항 10개/일 + 손코딩 1종 — 골드 2~3문제',
  43: 'OS 50문항 10개/일 + 화이트보드 1회 — 골드 2~3문제',
  44: '지원 1건 실행 주 — 골드 2문제(최소)',
  45: '임베디드 50문항 10개/일 — 골드 2~3문제',
  46: '도메인 스위칭 연습 주 — 골드 2~3문제',
  47: 'SKCT 모의 1~2회 — 코테 1~2문제(감량)',
  48: 'S사 지원 실행 주 — 골드 2~3문제',
  49: 'PT 제작·녹화 주 — 골드 2문제',
  50: '모의면접·3대 답변 확정 — 골드 2~3문제',
  51: '포트폴리오 v-final 주 — 골드 2~3문제',
  // 52 keeps existing ct
};

const EXTRA_FIG = {
  41: 'star',
  42: 'answer3',
  43: 'oscheat',
  44: 'applyflow',
  45: 'debugflow',
  46: 'domainswitch',
  47: 'skcttime',
  48: 'resume5',
  49: 'pt10',
  50: 'big3',
  51: 'crosscheck',
  52: 'retro3',
};

for (const [wk, text] of Object.entries(DP3)) {
  const re = new RegExp(`(  ${wk}: \\{[\\s\\S]*?    dp: \\[[^\\]]+)\\]`, 's');
  const m = src.match(re);
  if (!m) { console.warn(`W${wk}: dp not found`); continue; }
  if (m[0].includes(text.slice(0, 12))) { console.log(`W${wk}: dp3 exists`); continue; }
  const items = (m[1].match(/"/g) || []).length;
  if (items >= 6) { console.log(`W${wk}: already 3+ dp items`); continue; }
  src = src.replace(re, `$1, "${text}"]`);
  console.log(`W${wk}: added dp3`);
}

for (const [wk, text] of Object.entries(CT)) {
  src = src.replace(
    new RegExp(`(  ${wk}: \\{[\\s\\S]*?    ct: ")[^"]*(")`),
    `$1${text}$2`
  );
  console.log(`W${wk}: updated ct`);
}

for (const [wk, figName] of Object.entries(EXTRA_FIG)) {
  const blockRe = new RegExp(`(  ${wk}: \\{[\\s\\S]*?    \\],\\n)(    probs:)`, 's');
  const block = src.match(new RegExp(`  ${wk}: \\{[\\s\\S]*?probs:`, 's'));
  if (!block) { console.warn(`W${wk}: EXTRA not found`); continue; }
  if (block[0].includes('fig:')) { console.log(`W${wk}: fig exists`); continue; }
  src = src.replace(blockRe, `$1    fig: "${figName}",\n$2`);
  console.log(`W${wk}: added fig ${figName}`);
}

const NEW_FIGS = `
  star: \`<svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">STAR 경력기술서 구조</text>
    ${[['S','상황·배경',40],['T','과제·목표',130],['A','행동·기술',220],['R','성과·수치',310]].map(([k,t,x])=>`<rect x="${x}" y="40" width="75" height="55" fill="#E7F5EC" stroke="#1F8A4C"/><text x="${x+37}" y="62" text-anchor="middle" font-size="14" font-weight="700" fill="#166B3A">${k}</text><text x="${x+37}" y="80" text-anchor="middle" font-size="8" fill="#5E6B78">${t}</text>`).join('')}
    ${[[115,40],[200,40],[285,40]].map(([x1,x2])=>`<line x1="${x1}" y1="67" x2="${x2}" y2="67" stroke="#7FB496" marker-end="url(#st1)"/>`).join('')}
    <text x="230" y="120" text-anchor="middle" font-size="9.5" fill="#22303C">각 bullet = STAR 한 줄 · Result에 반드시 숫자</text>
    <text x="230" y="155" text-anchor="middle" font-size="9" fill="#B7791F">H사/S사 2벌 · JD 키워드 미러링 · 누리호 최상단</text>
    <defs><marker id="st1" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8" fill="#7FB496"/></marker></defs>
  </svg>\`,
  answer3: \`<svg viewBox="0 0 460 160" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">기술 답변 3단 공식</text>
    ${[['① 정의','1문장','#E7F5EC'],['② 원리','그림·예시','#FBF7EE'],['③ 경험','프로젝트 1문장','#E4E8F8']].map((v,i)=>`<rect x="${30+i*140}" y="40" width="120" height="50" fill="${v[2]}" stroke="#7FB496"/><text x="${90+i*140}" y="62" text-anchor="middle" font-size="11" fill="#166B3A">${v[0]}</text><text x="${90+i*140}" y="78" text-anchor="middle" font-size="9" fill="#5E6B78">${v[1]}</text>`).join('')}
    <text x="230" y="115" text-anchor="middle" font-size="9.5" fill="#22303C">C/C++ 50문항 · W1~8 노트 = 답안지</text>
    <text x="230" y="145" text-anchor="middle" font-size="9" fill="#B7791F">모르면 침묵 X → 아는 데까지 + 추론 과정</text>
  </svg>\`,
  oscheat: \`<svg viewBox="0 0 460 185" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="16" text-anchor="middle" font-size="11" fill="#166B3A">OS 면접 A4 치트시트 3종</text>
    ${[['우선순위 역전','H·M·L 3레인','#FDE9CF'],['페이지 변환','VA→PT→TLB→PA','#E7F5EC'],['생산자-소비자','empty/full+mutex','#E4E8F8']].map((v,i)=>`<rect x="${25+i*145}" y="30" width="130" height="70" fill="${v[2]}" stroke="#7FB496"/><text x="${90+i*145}" y="52" text-anchor="middle" font-size="9.5" fill="#166B3A">${v[0]}</text><text x="${90+i*145}" y="70" text-anchor="middle" font-size="8" fill="#5E6B78">${v[1]}</text><rect x="${40+i*145}" y="78" width="100" height="15" fill="#FFF" stroke="#B9C6D2" stroke-dasharray="2"/><text x="${90+i*145}" y="89" text-anchor="middle" font-size="7" fill="#5E6B78">[스케치]</text>`).join('')}
    <text x="230" y="130" text-anchor="middle" font-size="9.5" fill="#22303C">RTOS는 프로젝트①로 — 역전 재현·PRIO_INHERIT</text>
    <text x="230" y="165" text-anchor="middle" font-size="9" fill="#B7791F">말보다 그림 · 면접 전날 이 한 장</text>
  </svg>\`,
  applyflow: \`<svg viewBox="0 0 460 165" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">지원 실행 파이프라인</text>
    ${['알림 ON','공고 확인','80%면 지원','PDF 저장','면접 준비'].map((t,i)=>`<rect x="${20+i*84}" y="45" width="72" height="36" fill="${i===2?'#1F8A4C':'#EEF3F0'}" stroke="#7FB496"/><text x="${56+i*84}" y="67" text-anchor="middle" font-size="7.5" fill="${i===2?'#FFF':'#22303C'}">${t}</text>${i<4?`<line x1="${92+i*84}" y1="63" x2="${104+i*84}" y2="63" stroke="#7FB496"/>`:''}`).join('')}
    <text x="230" y="110" text-anchor="middle" font-size="9.5" fill="#22303C">스프레드시트: 회사|직무|일자|상태|URL|PDF</text>
    <text x="230" y="145" text-anchor="middle" font-size="9" fill="#B7791F">완벽 기다리면 0% · W44 = 실행 주</text>
  </svg>\`,
  debugflow: \`<svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">임베디드 디버깅 순서</text>
    ${['전원·GND','설정 일치','결선 TX-RX','파형 확인','코드'].map((t,i)=>`<rect x="${20+i*84}" y="45" width="72" height="32" fill="#E7F5EC" stroke="#1F8A4C"/><text x="${56+i*84}" y="65" text-anchor="middle" font-size="7.5" fill="#166B3A">${t}</text>${i<4?`<line x1="${92+i*84}" y1="61" x2="${104+i*84}" y2="61" stroke="#7FB496"/>`:''}`).join('')}
    <text x="230" y="105" text-anchor="middle" font-size="9.5" fill="#22303C">UART·I2C·SPI · 통신3종+CAN 표 암기</text>
    <text x="230" y="130" text-anchor="middle" font-size="9" fill="#5E6B78">파형 OK → HW 문제 아님 → SW/설정</text>
    <text x="230" y="160" text-anchor="middle" font-size="9" fill="#B7791F">스코프·로직애널라이저 경험 1건 구체화</text>
  </svg>\`,
  domainswitch: \`<svg viewBox="0 0 460 185" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="16" text-anchor="middle" font-size="11" fill="#166B3A">같은 나, 두 언어</text>
    <rect x="30" y="35" width="190" height="110" fill="#E7F5EC" stroke="#1F8A4C"/><text x="125" y="55" text-anchor="middle" font-size="11" fill="#166B3A">H사 모드</text>
    <text x="125" y="75" text-anchor="middle" font-size="8.5" fill="#22303C">CCSDS·cFS·신뢰성</text>
    <text x="125" y="92" text-anchor="middle" font-size="8.5" fill="#22303C">프로젝트②④</text>
    <text x="125" y="125" text-anchor="middle" font-size="8" fill="#5E6B78">위성·시스템·DO-178C</text>
    <rect x="240" y="35" width="190" height="110" fill="#FBF7EE" stroke="#B7791F"/><text x="335" y="55" text-anchor="middle" font-size="11" fill="#B7791F">S사 모드</text>
    <text x="335" y="75" text-anchor="middle" font-size="8.5" fill="#22303C">NAND·FTL·WAF</text>
    <text x="335" y="92" text-anchor="middle" font-size="8.5" fill="#22303C">프로젝트③</text>
    <text x="335" y="125" text-anchor="middle" font-size="8" fill="#5E6B78">C·메모리·RTOS</text>
    <text x="230" y="165" text-anchor="middle" font-size="9" fill="#166B3A">같은 질문 · 다른 프로젝트 · 미리 2벌 스크립트</text>
  </svg>\`,
  skcttime: \`<svg viewBox="0 0 460 165" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">SKCT 시간 배분</text>
    ${[['수리','40초/문','#E7F5EC'],['언어','30초/문','#FBF7EE'],['추리','50초/문','#E4E8F8'],['인성','일관성','#F7FAF8']].map((v,i)=>`<rect x="${30+i*105}" y="45" width="90" height="45" fill="${v[2]}" stroke="#7FB496"/><text x="${75+i*105}" y="65" text-anchor="middle" font-size="10" fill="#166B3A">${v[0]}</text><text x="${75+i*105}" y="80" text-anchor="middle" font-size="8" fill="#5E6B78">${v[1]}</text>`).join('')}
    <text x="230" y="115" text-anchor="middle" font-size="9.5" fill="#D6455D">20초 초과 → 즉시 스킵</text>
    <text x="230" y="145" text-anchor="middle" font-size="9" fill="#B7791F">2회차: 약점 유형만 집중 · 전체 균등 X</text>
  </svg>\`,
  resume5: \`<svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">S사 이력서 상단 5줄</text>
    ${['C/RTOS·FTL','NAND·GC·WAF','MISRA·메모리풀','누리호 맥락','GitHub'].map((t,i)=>`<rect x="40" y="${35+i*26}" width="380" height="22" fill="${i<3?'#E7F5EC':'#EEF3F0'}" stroke="#7FB496"/><text x="50" y="${50+i*26}" font-size="9" fill="#22303C">${i+1}. ${t}</text>`).join('')}
    <text x="230" y="175" text-anchor="middle" font-size="9" fill="#B7791F">JD 키워드 = 그대로 등장 · ATS 1차 통과</text>
  </svg>\`,
  pt10: \`<svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="16" text-anchor="middle" font-size="11" fill="#166B3A">10분 PT = 8장</text>
    <rect x="20" y="35" width="50" height="40" fill="#E7F5EC" stroke="#1F8A4C"/><text x="45" y="60" text-anchor="middle" font-size="8" fill="#166B3A">1m 문제</text>
    <rect x="75" y="35" width="90" height="40" fill="#E7F5EC" stroke="#1F8A4C"/><text x="120" y="60" text-anchor="middle" font-size="8" fill="#166B3A">3m 설계</text>
    <rect x="170" y="35" width="90" height="40" fill="#E7F5EC" stroke="#1F8A4C"/><text x="215" y="60" text-anchor="middle" font-size="8" fill="#166B3A">3m 딥다이브</text>
    <rect x="265" y="35" width="70" height="40" fill="#E7F5EC" stroke="#1F8A4C"/><text x="300" y="60" text-anchor="middle" font-size="8" fill="#166B3A">2m 결과</text>
    <rect x="340" y="35" width="50" height="40" fill="#E7F5EC" stroke="#1F8A4C"/><text x="365" y="60" text-anchor="middle" font-size="8" fill="#166B3A">1m 배운점</text>
    <text x="230" y="100" text-anchor="middle" font-size="9.5" fill="#22303C">슬라이드 6줄↑ 금지 · 그래프·아키텍처 중심</text>
    <text x="230" y="130" text-anchor="middle" font-size="9" fill="#5E6B78">Q&A 10문항 미리 · 발표보다 Q&A가 당락</text>
    <text x="230" y="160" text-anchor="middle" font-size="9" fill="#B7791F">12분 넘으면 슬라이드 2장 삭제</text>
  </svg>\`,
  big3: \`<svg viewBox="0 0 460 165" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">3대 꼬리질문 — 확정</text>
    ${[['왜 이직?','지향형','#E7F5EC'],['왜 이 회사?','근거+접점+성장','#FBF7EE'],['왜 2년?','프로젝트 완결','#E4E8F8']].map((v,i)=>`<rect x="${30+i*145}" y="40" width="130" height="55" fill="${v[2]}" stroke="#7FB496"/><text x="${95+i*145}" y="62" text-anchor="middle" font-size="10" fill="#166B3A">${v[0]}</text><text x="${95+i*145}" y="80" text-anchor="middle" font-size="8" fill="#5E6B78">${v[1]}</text>`).join('')}
    <text x="230" y="120" text-anchor="middle" font-size="9.5" fill="#22303C">녹음 → 출퇴근 반복 · 45분 모의면접</text>
    <text x="230" y="150" text-anchor="middle" font-size="9" fill="#B7791F">압박 질문: 인정 → 차별점 재진술</text>
  </svg>\`,
  crosscheck: \`<svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">삼각 크로스체크</text>
    <polygon points="230,40 370,130 90,130" fill="none" stroke="#1F8A4C" stroke-width="2"/>
    <text x="230" y="35" text-anchor="middle" font-size="10" fill="#166B3A">이력서</text>
    <text x="380" y="138" font-size="10" fill="#166B3A">경력기술서</text>
    <text x="50" y="138" font-size="10" fill="#166B3A">GitHub</text>
    <text x="230" y="95" text-anchor="middle" font-size="9" fill="#22303C">기간·수치·용어 일치</text>
    <text x="230" y="155" text-anchor="middle" font-size="9" fill="#B7791F">91% ≠ 90%+ · 1장 PDF도 동일 숫자</text>
  </svg>\`,
  retro3: \`<svg viewBox="0 0 460 165" xmlns="http://www.w3.org/2000/svg" font-family="IBM Plex Sans KR,sans-serif">
    <text x="230" y="18" text-anchor="middle" font-size="11" fill="#166B3A">1년 회고 3축</text>
    ${[['달성률','계획 vs 실제','#E7F5EC'],['효과 루틴','DEEP·수요일노트','#FBF7EE'],['버릴 습관','완벽주의 지연','#FDE9CF']].map((v,i)=>`<rect x="${30+i*145}" y="40" width="130" height="55" fill="${v[2]}" stroke="#7FB496"/><text x="${95+i*145}" y="62" text-anchor="middle" font-size="10" fill="#166B3A">${v[0]}</text><text x="${95+i*145}" y="80" text-anchor="middle" font-size="8" fill="#5E6B78">${v[1]}</text>`).join('')}
    <text x="230" y="120" text-anchor="middle" font-size="9.5" fill="#22303C">52주 답변집 제본 · 12주 미니플랜</text>
    <text x="230" y="150" text-anchor="middle" font-size="9" fill="#B7791F">감정 말고 데이터 · 다음 사이클 입력</text>
  </svg>\`,`;

if (!src.includes('star:')) {
  src = src.replace(/\n\}\);\n\nconst PROJECTS = \[/, `${NEW_FIGS}\n});\n\nconst PROJECTS = [`);
  console.log('Added PART4 SVG definitions');
}

fs.writeFileSync(file, src);
console.log('Done.');
