# char-count progress

- 2026-12-14 인터뷰 생략: 사람의 말("T-001")과 TASKS.md의 작업 설명으로 누가·왜·성공 기준을 말할 수 있다(자율 작업)
- 2026-12-14 approved: intent and acceptance (5 items) by 자율 작업
- 2026-12-14 수용 기준 5개와 실패하는 테스트 커밋(17e59a6) → 5개 모두 실패 확인 → red (human interventions: 0, none)
- 2026-12-14 구현 1차: 화면 테스트가 "textbox 여러 개"로 실패. vitest globals가 꺼져 Testing Library가 테스트마다 화면을 치우지 않음 → `src/test/setup.ts`에 `afterEach(cleanup)` 추가 → frontend-check 통과 (human interventions: 0, none)
- 2026-12-14 문자소 세기·화면·결정 기록 0001·주제 문서 → NOT RUN → VERIFIED (.pmaster/evidence/char-count/20261214-100227, 화면 확인 .pmaster/evidence/char-count/20261214-190158-drive/screenshots) (human interventions: 0, none)
- 2026-12-14 확인 못 함: `Intl.Segmenter`가 없는 오래된 브라우저(Firefox 125 미만 등)에서의 동작, 실제 휴대폰 화면. 배포·운영 DB·결제 키는 이 기능에 필요 없음
- 2026-12-14 생략(자율 작업 규칙): pmx-review, judge, scripts/land는 실행기의 검토자와 머지 관문이 대신함
- 2026-12-14 self-correct: nothing due
