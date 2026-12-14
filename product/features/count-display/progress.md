# count-display progress

- 2026-12-14 인터뷰 생략: 사람의 말("기본 표시 기준")과 TASKS.md T-002 설명, char-count intent로 누가·왜·성공 기준을 말할 수 있다(자율 작업)
- 2026-12-14 decision: 공백 포함 글자 수를 크게 보여 준다 — 쓰는 사람이 맞추는 자기소개서 글자 제한이 대부분 공백 포함이고 지금도 첫 번째 숫자다. 검토자 3명(사용자·기술·위험) 모두 동의 (by 자율 작업)
- 2026-12-14 decision: 기준 전환 버튼과 기억은 두지 않는다 — 작업 설명이 "정해 바꾼다"이고 작은 숫자로 다른 기준도 늘 보인다. 기억은 저장 없는 서비스에 맞지 않는다 (by 자율 작업)
- 2026-12-14 decision: 큰 숫자를 위에, 공백 뺀 숫자를 아래 작게, 큰 숫자에 "공백 포함" 설명을 aria-describedby로 잇는다 — 320px에서 줄바꿈을 피하고 기존 이름표·테스트를 지킨다 (by 자율 작업)
- 2026-12-14 decision: 수용 기준은 단위 테스트(jsdom)로만 판단하고, 글씨 크기·세로 쌓임은 실제 styles.css를 jsdom에 넣어 본다. 폭 320px 가로 스크롤은 Playwright 증거로만 본다 — CI verify 작업에 Playwright 브라우저가 없어 브라우저 기준은 CI에서 INCONCLUSIVE가 된다 (by 자율 작업)
- 2026-12-14 approved: intent and acceptance (3 items) by 자율 작업
- 2026-12-14 수용 기준 3개와 실패하는 테스트 커밋(3838fbe) → 3개 모두 이전 화면 코드에서 실패 확인(설명 없음, 글씨 24px < 36px, 숫자 목록이 가로) → red (human interventions: 0, none)
- 2026-12-14 처음에는 글씨 크기·위치를 Playwright 수용 기준으로 두었으나, CI verify 작업에 브라우저 설치가 없어 INCONCLUSIVE가 될 것을 찾음 → 기준을 jsdom+실제 styles.css 판단으로 바꾸고 아직 올리지 않은 이 가지의 커밋을 다시 만듦. vitest가 CSS 가져오기를 빈 글로 바꾸고 @types/node가 없어 타입 검사가 깨짐(INCONCLUSIVE) → node:fs 읽기에 설명 붙은 @ts-expect-error → VERIFIED (human interventions: 0, none)
- 2026-12-14 큰 숫자·"공백 포함" 설명·세로 배치 구현, 주제 문서 갱신, 결정 기록 0002 → INCONCLUSIVE → VERIFIED (.pmaster/evidence/count-display/20261214-112055, 화면 확인 .pmaster/evidence/count-display/20261214-201521-drive/screenshots: 1280px·320px, 1200자에서 가로 스크롤 없음) (human interventions: 0, none)
- 2026-12-14 확인 못 함: 폭 320px 가로 스크롤 없음과 실제 화면 위치는 이 컴퓨터의 Playwright(크로미움)로만 확인했고 CI에서는 돌지 않음. 실제 휴대폰 화면, 화면 읽기 프로그램으로 직접 들어 보기(aria-describedby 연결은 단위 테스트로만 확인). 배포·운영 DB·결제 키는 이 기능에 필요 없음
- 2026-12-14 생략(자율 작업 규칙): pmx-review, judge, scripts/land는 실행기의 검토자와 머지 관문이 대신함
- 2026-12-14 self-correct: nothing due
