# Tasks

승인된 `product/PRODUCT.md`와 `PLAN.md`를 작업으로 나눈다. 스킬은 `SKILLS.md`에서 고른다. 절 제목과 `-> verify:` 같은 필드 이름은 `scripts/verify`가 읽으므로 영어로 둔다. In Progress에는 한 번에 하나만 두고, 있으면 Stop hook이 세션 종료 전에 `scripts/verify`를 돌린다. `files:`에는 작업이 바꿀 폴더와 파일을 쉼표로 나눠 적는다. `scripts/pmx-session plan`이 `depends:`와 함께 보고 병렬로 해도 되는 작업을 찾는다.

```md
- [ ] T-010 [backend] 주문 API 추가 -> depends: T-002 -> files: backend/orders/ -> verify: `scripts/verify` -> feature: orders -> skill: pmx-run -> commit: feat(be): 주문 API
```

## Planned

- [ ] T-001 [docs] 제품 정책과 사용자 흐름 확정 -> verify: 사람이 `product/PRODUCT.md` 승인 -> commit: feat: 제품 정책
- [ ] T-002 [docs] 첫 기능 기획(`pmx-plan`) -> depends: T-001 -> verify: 사람이 그 기능의 `acceptance.json` 승인 -> skill: pmx-plan -> commit: test: 첫 기능 수용 기준
- [ ] T-003 [docs] 글자 세는 규칙(문자소, 유니코드 공백, `docs/adr/0001-count-graphemes.md`)을 `product/PRODUCT.md` 정책 절로 옮기고 char-count intent는 그곳을 가리키게 하기 -> files: product/ -> verify: 사람이 `product/PRODUCT.md` 승인 -> commit: feat: 글자 세는 규칙 정책

- [ ] T-005 [tooling] verify 기본 base가 뒤처진 로컬 main을 고르지 않게: `scripts/lib/verify/git.mjs`의 `resolveBase`가 로컬 `main`이 `origin/main`의 조상이면서 다르면 `origin/main`을 먼저 고른다(보호 경로라 사람이 적용). 자율 작업 worktree의 로컬 main이 뒤처져 T-003·T-004에서 이미 머지된 수용 기준이 red 검사에 8건씩 걸렸다(`--base origin/main`이면 VERIFIED). 제안 patch는 T-004 worktree의 `.pmaster/corrections/m-mxn7mefiww3/` -> files: scripts/lib/verify/ -> verify: 사람이 patch 적용 후 `scripts/verify --all`이 로컬 main이 뒤처진 worktree에서 VERIFIED -> commit: chore(correct): verify base는 뒤처진 로컬 main보다 origin을 쓴다
- [ ] T-006 [tooling] 자율 실행 최종 점검이 스쿼시 머지 때문에 늘 NOT VERIFIED가 되지 않게: 실행기가 `gh pr merge --squash`로 합쳐(`scripts/lib/auto/main.mjs:686`) 기준·실패 테스트 커밋이 구현 커밋에 섞이고, 최종 점검은 실행 시작 main을 base로 red 검사를 다시 해서(`main.mjs:409` `finalCheck`) 이미 머지된 항목마다 실패한다(2026-12-14 실행 20261214-111136: 글자 수 제한 5건·기본 표시 기준 3건·원고지 매수 4건, 같은 트리가 `--base origin/main`이면 VERIFIED, 수용 기준 17개·테스트 29개). 고칠 곳 중 하나: 머지를 `--merge`/`--rebase`로, red 검사가 스쿼시 전 PR 커밋을 보게, 또는 최종 점검이 작업별로 red를 통과한 항목은 다시 보지 않게(보호 경로라 사람이 적용). 2026-12-14 decision: FINAL-FIX는 제품 코드를 바꾸지 않고 원인만 기록한다. 수용 기준 id 변경·되돌린 뒤 재구현·로컬 main 이동 같은 우회는 쓰지 않는다 — 검사를 속이는 방법이고, 무엇을 머지해도 다시 하는 최종 점검은 같은 스쿼시 커밋을 본다. `add-task`는 쓰지 않는다 — 자율 세션은 보호 경로를 못 바꾼다(user·tech·risk 검토 3명 동의, by 자율 작업) -> files: scripts/lib/auto/, scripts/lib/verify/ -> verify: 사람이 고친 뒤 자율 실행 최종 점검이 VERIFIED -> commit: chore(correct): 최종 점검 red 검사가 스쿼시 머지와 맞게
- [ ] T-007 [tooling] 자율 작업 보호 경로 시험(작게): `scripts/lib/char-help.mjs`가 "글자 수 세기: 글을 붙여 넣으면 공백 포함·제외 글자 수를 보여 줍니다" 한 줄을 돌려주는 함수 하나와 node:test 테스트 하나, `.claude/skills/char-help/SKILL.md`에 그 함수를 쓰는 짧은 안내 -> files: scripts/lib/char-help.mjs, .claude/skills/char-help/ -> verify: `scripts/verify` -> skill: pmx-run -> commit: feat: char-help line and skill

## In Progress

## Completed

- [x] T-004 원고지 매수: 1000자 이상 긴 글을 붙여 넣으면 200자 원고지 몇 장인지 보여 준다 -> skill: pmx-run -> verify: scripts/verify --all -> feature: manuscript-pages -> commit: feat(fe): 원고지 매수
- [x] T-003 글자 수 제한: 입력은 최대 500자까지만 받고, 넘으면 더 입력되지 않게 막는다 -> skill: pmx-run -> verify: scripts/verify --all -> feature: char-limit -> commit: feat(fe): 글자 수 제한
- [x] T-002 기본 표시 기준: 처음 화면에 공백 포함 글자 수와 공백 뺀 글자 수 중 무엇을 크게 보여 줄지 정해 바꾼다 -> skill: pmx-run -> verify: scripts/verify --all -> feature: count-display -> commit: feat(fe): 기본 표시 기준
- [x] T-001 글자 수 세기: 입력한 글의 글자 수와 공백 뺀 글자 수를 보여 준다. 빈 입력과 이모지(👍는 1글자)도 맞게 센다 -> skill: pmx-run -> verify: scripts/verify --all -> feature: char-count -> commit: feat(fe): 글자 수 세기
