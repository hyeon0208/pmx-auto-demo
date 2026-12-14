# Tasks

승인된 `product/PRODUCT.md`와 `PLAN.md`를 작업으로 나눈다. 스킬은 `SKILLS.md`에서 고른다. 절 제목과 `-> verify:` 같은 필드 이름은 `scripts/verify`가 읽으므로 영어로 둔다. In Progress에는 한 번에 하나만 두고, 있으면 Stop hook이 세션 종료 전에 `scripts/verify`를 돌린다. `files:`에는 작업이 바꿀 폴더와 파일을 쉼표로 나눠 적는다. `scripts/pmx-session plan`이 `depends:`와 함께 보고 병렬로 해도 되는 작업을 찾는다.

```md
- [ ] T-010 [backend] 주문 API 추가 -> depends: T-002 -> files: backend/orders/ -> verify: `scripts/verify` -> feature: orders -> skill: pmx-run -> commit: feat(be): 주문 API
```

## Planned

- [ ] T-004 원고지 매수: 1000자 이상 긴 글을 붙여 넣으면 200자 원고지 몇 장인지 보여 준다 -> skill: pmx-run -> verify: scripts/verify --all
  - 막힘(blocked, 사람 결정 필요): T-003에서 입력을 500자로 제한했으므로(`docs/adr/0003-limit-500-graphemes.md`) 1000자 이상을 붙여 넣을 수 없다. 제한을 올릴지, 원고지 매수 기준을 500자 안으로 바꿀지 사람이 정한 뒤 시작한다. 자율 작업이 혼자 제한을 풀지 않는다

- [ ] T-001 [docs] 제품 정책과 사용자 흐름 확정 -> verify: 사람이 `product/PRODUCT.md` 승인 -> commit: feat: 제품 정책
- [ ] T-002 [docs] 첫 기능 기획(`pmx-plan`) -> depends: T-001 -> verify: 사람이 그 기능의 `acceptance.json` 승인 -> skill: pmx-plan -> commit: test: 첫 기능 수용 기준
- [ ] T-003 [docs] 글자 세는 규칙(문자소, 유니코드 공백, `docs/adr/0001-count-graphemes.md`)을 `product/PRODUCT.md` 정책 절로 옮기고 char-count intent는 그곳을 가리키게 하기 -> files: product/ -> verify: 사람이 `product/PRODUCT.md` 승인 -> commit: feat: 글자 세는 규칙 정책

## In Progress

## Completed

- [x] T-003 글자 수 제한: 입력은 최대 500자까지만 받고, 넘으면 더 입력되지 않게 막는다 -> skill: pmx-run -> verify: scripts/verify --all -> feature: char-limit -> commit: feat(fe): 글자 수 제한
- [x] T-002 기본 표시 기준: 처음 화면에 공백 포함 글자 수와 공백 뺀 글자 수 중 무엇을 크게 보여 줄지 정해 바꾼다 -> skill: pmx-run -> verify: scripts/verify --all -> feature: count-display -> commit: feat(fe): 기본 표시 기준
- [x] T-001 글자 수 세기: 입력한 글의 글자 수와 공백 뺀 글자 수를 보여 준다. 빈 입력과 이모지(👍는 1글자)도 맞게 센다 -> skill: pmx-run -> verify: scripts/verify --all -> feature: char-count -> commit: feat(fe): 글자 수 세기
