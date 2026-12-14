# char-limit progress

- 2026-12-14 인터뷰 생략: 사람의 말("글자 수 제한")과 TASKS.md T-003 설명, count-display 결정(공백 포함이 큰 숫자)으로 누가·왜·성공 기준을 말할 수 있다(자율 작업)
- 2026-12-14 decision: 500자는 큰 숫자와 같은 공백 포함 문자소로 세고 maxLength는 쓰지 않는다 — 화면 숫자 500에서 정확히 멈추고, maxLength는 UTF-16 단위라 이모지에서 어긋난다. 검토자 3명(사용자·기술·위험) 모두 동의 (by 자율 작업)
- 2026-12-14 decision: 넘는 입력은 넣으려던 글 중 들어갈 만큼만 넣고 기존 글은 지우지 않는다 — 브라우저 maxLength와 같은 동작이고 통째로 거부하면 고장처럼 보인다 (by 자율 작업)
- 2026-12-14 decision: 입력 칸 아래 "최대 500자" 안내와 막힌 순간 "500자까지만 쓸 수 있어요" 알림(role=status)을 둔다 — 소리 없이 잘리면 잘린 줄 모른다 (by 자율 작업)
- 2026-12-14 decision: T-004(원고지 매수, 1000자 이상 붙여 넣기)와의 충돌은 이 작업에서 풀지 않고 TASKS.md T-004 줄에 적어 사람이 정하게 둔다 — 작업 설명이 분명하고 T-004 방향은 이 작업 범위가 아니다 (by 자율 작업)
- 2026-12-14 decision: e2e/count-display.spec.ts는 같은 1200자를 넣고 500/375를 기대하도록 바꾼다 — 긴 글·좁은 화면 확인을 지키며 잘리는 동작도 본다 (by 자율 작업)
- 2026-12-14 decision: 수용 기준은 단위 테스트(jsdom)로만 판단하고, 실제 브라우저의 커서 위치는 Playwright 증거로만 본다 — CI verify 작업에 브라우저가 없다 (by 자율 작업)
- 2026-12-14 approved: intent and acceptance (5 items) by 자율 작업
- 2026-12-14 수용 기준 5개와 실패하는 테스트 커밋(1bba1e1) → 5개 모두 이전 화면 코드에서 assertion 실패 확인(잘리지 않음, 커서·알림 없음) → red (human interventions: 0, none)
- 2026-12-14 limitInput(문자소로 넣을 만큼만 넣기)·커서 지키기·"최대 500자" 안내·막힘 알림 구현, e2e/count-display.spec.ts 1200→500/375, 주제 문서·결정 기록 0003 → limit-notice 테스트가 `<output>`도 status 역할이라 알림을 못 집음(테스트 잘못) → 알림 쿼리를 output이 아닌 status로 좁힘 → npm run check 통과, Playwright 5개 통과(.pmaster/evidence/char-limit/20261214-203233-drive/screenshots) (human interventions: 0, none)
- 2026-12-14 scripts/verify → NOT VERIFIED(이 worktree의 로컬 main이 6ee16f2로 뒤처져 T-002 squash 커밋의 count-display 항목을 새 항목으로 봄) → scripts/verify --all --base origin/main → VERIFIED (.pmaster/evidence/char-limit/20261214-113337) (human interventions: 0, none)
- 2026-12-14 확인 못 함: 실제 맥 Safari·휴대폰 한글 입력기에서 500자 근처 조합(자모 남음, 글자 중복) — Playwright는 실제 입력기를 흉내 내지 못함. 붙여 넣기는 Playwright `insertText`로만 확인했고 실제 클립보드 붙여 넣기와 되돌리기(Ctrl+Z) 기록은 확인 못 함. 화면 읽기 프로그램으로 알림을 직접 들어 보지 못함(role=status는 단위 테스트로만 확인). 배포·운영 DB·결제 키는 이 기능에 필요 없음
- 2026-12-14 생략(자율 작업 규칙): pmx-review, judge, scripts/land는 실행기의 검토자와 머지 관문이 대신함
- 2026-12-14 self-correct: nothing due
- 2026-12-14 decision: 검토자 의견 중 받지 않은 것 — 기술 Q3 "문구는 승인 뒤에만"(design none, 수용 기준 승인으로 대신함), 기술 Q6 "실기기 확인을 수용 기준으로"(verify는 명령이어야 해서 확인 못 함으로 남김), 위험 Q2 "문자소 500개까지만 세고 멈추기"(제한 판단에 새 글 전체를 한 번 세는 것으로 충분하다고 봄, 수 MB 붙여 넣기 속도는 확인 못 함) (by 자율 작업)
- 2026-12-14 빈 알림 자리를 `:empty { display: none }`으로 숨기던 것을 min-height로 자리만 잡게 바꿈 — 숨기면 접근성 트리에서 빠져 첫 알림이 읽히지 않을 수 있고 화면이 들썩인다 → VERIFIED → VERIFIED (human interventions: 0, none)
- 2026-12-14 알려진 한계: 커서는 바뀌기 전·뒤 글의 공통 앞뒤로 찾으므로, 막힌 글자가 옆 글자와 같으면(띄어쓰기 옆 띄어쓰기, 빈 줄 사이 줄바꿈) 커서가 같은 글자 묶음의 끝에 놓인다. 글 자체는 맞다
