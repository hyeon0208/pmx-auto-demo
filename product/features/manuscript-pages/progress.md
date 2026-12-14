# manuscript-pages progress

- 2026-12-14 인터뷰 생략: 사람의 말("원고지 매수")과 TASKS.md T-004 설명, char-limit 결정(500자 제한)으로 누가·왜·성공 기준을 말할 수 있다. 사람은 시작 화면에서 500자 제한과 1000자 붙여 넣기의 충돌 경고를 보고 "시작"을 눌러 조정을 자율 작업에 맡겼다(자율 작업)
- 2026-12-14 decision: 500자 제한은 그대로 두고, 여러 글자를 넣다 잘렸을 때 잘리기 전 글 전체의 글자 수와 200자 원고지 매수를 보인다 — 사람의 말 "글자 수 제한"과 "원고지 매수"를 둘 다 지키고 T-003의 승인된 기준을 건드리지 않는 유일한 안. 검토자 3명(사용자·기술·위험) 모두 동의 (by 자율 작업)
- 2026-12-14 decision: 원고지 매수는 공백 포함 글자 수(문자소)를 200으로 나눠 올리고 "200자 원고지 기준"을 보인다 — 큰 숫자로 검산할 수 있고 실제 원고지 규칙은 서식마다 다르다. 검토자 3명 동의 (by 자율 작업)
- 2026-12-14 decision: 원고지 매수는 공백 뺀 글자 수 아래 셋째 숫자 줄로 늘 보인다 — 늘 같은 자리에 있어야 찾기 쉽고 1000이라는 경계값을 코드에 두지 않는다 (by 자율 작업)
- 2026-12-14 decision: 잘리기 전 줄은 넣으려던 글이 문자소 두 개 이상일 때만 보이고, 다음 입력이 그대로 들어가면 사라진다 — 한 글자 더 친 경우 "501자"는 군더더기(사용자·위험 검토자). inputType은 끌어 놓기·자동 완성을 놓치고 테스트하기 어렵다 (by 자율 작업)
- 2026-12-14 decision: 잘리기 전 줄은 role=status가 아닌 보통 문단으로 막힘 알림 바로 뒤에 두고, 기존 알림 문구는 바꾸지 않는다 — live 영역이 늘면 칠 때마다 읽는 것이 늘고(기술·위험 검토자), 알림 문구는 승인된 기준이 정확히 본다 (by 자율 작업)
- 2026-12-14 decision: 잘리기 전 글은 상태에 두지 않고 글자 수만 두며, limitInput이 이미 센 결과를 다시 쓴다 — 큰 글이 메모리에 남지 않고 두 번 세지 않는다(위험·기술 검토자) (by 자율 작업)
- 2026-12-14 decision: 검토자 의견 중 받지 않은 것 — 사용자 Q4 "붙여 넣은 글 전체는"(원래 있던 글까지 더한 수라 "잘리기 전 글 전체는"으로 함), 위험 Q5 "5MB로 시간을 재고 상한을 두기"(제한 판단이 T-003부터 이미 글 전체를 세므로 새 비용이 아니고, 이 작업은 그 결과를 다시 쓸 뿐이다. 속도는 확인 못 함으로 남김), 위험 Q4 "알림에 aria-describedby로 잇기"(status 영역의 설명은 알림과 함께 읽힌다는 보장이 없어 쓰지 않음) (by 자율 작업)
- 2026-12-14 approved: intent and acceptance (4 items) by 자율 작업
- 2026-12-14 수용 기준 4개와 실패하는 테스트 커밋(355187f) → 4개 모두 이전 화면 코드에서 assertion 실패 확인(원고지 매수 이름표·잘리기 전 줄 없음) → red (human interventions: 0, none)
- 2026-12-14 manuscriptPages(200으로 나눠 올림), limitInput이 센 잘리기 전 글자 수·넣으려던 문자소 수를 돌려줌, 원고지 매수 줄·잘리기 전 줄(보통 문단, keep-all), e2e/manuscript-pages.spec.ts, 주제 문서·결정 기록 0004 → npm run check 통과(31 tests), Playwright 7개 통과(.pmaster/evidence/manuscript-pages/20261214-drive/screenshots, 320px 가로 스크롤 없음) → 구현 커밋(1784be2) (human interventions: 0, none)
- 2026-12-14 scripts/verify --all → NOT VERIFIED(이 worktree의 로컬 main이 6ee16f2로 뒤처져 T-002·T-003 항목을 새 항목으로 봄, T-003과 같은 원인) → scripts/verify --all --base origin/main → VERIFIED (.pmaster/evidence/manuscript-pages/20261214-114914) (human interventions: 0, none)
- 2026-12-14 확인 못 함: 실제 VoiceOver·TalkBack에서 막힘 알림 뒤 잘리기 전 줄이 읽히는지(live 영역이 아니라 이어 읽어야 들림), 실제 클립보드 붙여 넣기(Playwright insertText로만 확인), 수 MB 붙여 넣기 속도(T-003부터 제한 판단이 글 전체를 센다), 맥·휴대폰 한글 입력기에서 조합 중 잘림(조합 한 글자는 넣으려던 문자소 1개라 잘리기 전 줄이 나오지 않는다고 봄). 배포·운영 DB·결제 키는 이 기능에 필요 없음
- 2026-12-14 생략(자율 작업 규칙): pmx-review, judge, scripts/land는 실행기의 검토자와 머지 관문이 대신함
- 2026-12-14 self-correct: 같은 실패(red count-display/*, 로컬 main이 뒤처짐)가 T-003·T-004에서 되풀이됨 → 원인은 verify의 base 선택(보호 경로 scripts/lib/verify/git.mjs). 재현이 git 참조 상태라 prove-check로 증명할 수 없어 제안만 남김: `git apply .pmaster/corrections/m-mxn7mefiww3/check.patch`(upstream.md 함께), mistakes resolve --status proposed
- 2026-12-14 알려진 한계: 화면에 원고지 매수 둘(입력 칸 3장, 잘리기 전 6장)이 함께 보인다. 사람이 500자 제한을 올리기로 하면 잘리기 전 줄은 지운다(`docs/adr/0004-manuscript-pages.md`)
