# count-display progress

- 2026-12-14 인터뷰 생략: 사람의 말("기본 표시 기준")과 TASKS.md T-002 설명, char-count intent로 누가·왜·성공 기준을 말할 수 있다(자율 작업)
- 2026-12-14 decision: 공백 포함 글자 수를 크게 보여 준다 — 쓰는 사람이 맞추는 자기소개서 글자 제한이 대부분 공백 포함이고 지금도 첫 번째 숫자다. 검토자 3명(사용자·기술·위험) 모두 동의 (by 자율 작업)
- 2026-12-14 decision: 기준 전환 버튼과 기억은 두지 않는다 — 작업 설명이 "정해 바꾼다"이고 작은 숫자로 다른 기준도 늘 보인다. 기억은 저장 없는 서비스에 맞지 않는다 (by 자율 작업)
- 2026-12-14 decision: 큰 숫자를 위에, 공백 뺀 숫자를 아래 작게, 큰 숫자에 "공백 포함" 설명을 aria-describedby로 잇는다 — 320px에서 줄바꿈을 피하고 기존 이름표·테스트를 지킨다 (by 자율 작업)
- 2026-12-14 decision: 수용 기준은 단위 테스트(jsdom)로만 판단하고, 글씨 크기·세로 쌓임은 실제 styles.css를 jsdom에 넣어 본다. 폭 320px 가로 스크롤은 Playwright 증거로만 본다 — CI verify 작업에 Playwright 브라우저가 없어 브라우저 기준은 CI에서 INCONCLUSIVE가 된다 (by 자율 작업)
- 2026-12-14 approved: intent and acceptance (3 items) by 자율 작업
