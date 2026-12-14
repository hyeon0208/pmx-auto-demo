---
description: Read when you wonder why the count with spaces is the large number on the screen, or want to change which count is shown large or add a switch.
---
# 0002 공백 포함 글자 수를 크게 보여 준다

- 날짜: 2026-12-14
- Status: accepted by 자율 작업 (not reviewed by a person), T-002

## 배경

글자 수 세기 화면은 "글자 수"(공백 포함)와 "공백 뺀 글자 수"를 같은 크기로 나란히 보여 줬다. 글자 제한과 맞춰 볼 숫자가 어느 쪽인지 바로 알기 어렵다. 제품 정책(`product/PRODUCT.md`)은 아직 빈 초안이라 표시 기준이 없다. 기능 설명은 `product/features/count-display/intent.md`.

## 선택지

| 선택지 | 장점 | 단점 |
|---|---|---|
| ① 공백 포함을 크게, 고정 | 채용 사이트 자기소개서 제한 대부분과 같은 기준. 화면 요소가 늘지 않는다 | 공백 제외 서식을 쓰는 사람은 작은 숫자를 봐야 한다 |
| ② 공백 뺀 것을 크게, 고정 | 일부 공모전·기관 서식과 같다 | 흔한 제한 기준과 다르다 |
| ③ 전환 버튼(저장 안 함 또는 브라우저에 기억) | 두 기준 모두 편하다 | 버튼과 상태가 늘고, 기억하면 저장 없는 서비스에 저장이 생긴다 |

## 결정

① 공백 포함 글자 수를 큰 숫자로 맨 위에, 공백 뺀 글자 수는 그 아래 작게 보여 준다. 큰 숫자에는 "공백 포함" 설명을 `aria-describedby`로 잇고, 이름표("글자 수", "공백 뺀 글자 수")는 그대로 둔다.

## 이유

쓰는 사람이 맞추는 제한이 대부분 공백 포함 기준이고, 다음 작업(500자 제한)도 같은 기준이면 화면 숫자와 막히는 시점이 어긋나지 않는다. 다른 기준도 작은 숫자로 늘 보인다. 검토자 세 명(사용자·기술·위험 관점)이 모두 같은 안을 골랐다. 바꿀 때는 `frontend/src/features/char-count/CharCounter.tsx`와 `frontend/src/styles.css`만 고치면 된다.
