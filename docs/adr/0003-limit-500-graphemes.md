---
description: Read when you wonder why input stops at 500 characters counted as graphemes without maxLength, or want to change the limit, what happens to text over it, or the limit notice.
---
# 0003 입력은 공백 포함 500자(문자소)에서 넣을 만큼만 넣고 막는다

- 날짜: 2026-12-14
- Status: accepted by 자율 작업 (not reviewed by a person), T-003

## 배경

작업 설명은 "입력은 최대 500자까지만 받고, 넘으면 더 입력되지 않게 막는다"이다. 화면의 큰 숫자는 공백 포함 글자 수이고 글자는 문자소로 센다([0001](0001-count-graphemes.md), [0002](0002-primary-count-with-spaces.md)). 제품 정책(`product/PRODUCT.md`)은 아직 빈 초안이다. 기능 설명은 `product/features/char-limit/intent.md`.

## 선택지

| 선택지 | 장점 | 단점 |
|---|---|---|
| ① 공백 포함 문자소로 세고, 넣으려던 글 중 들어갈 만큼만 넣는다. "최대 500자" 안내와 막힘 알림 | 화면 숫자 500에서 정확히 멈춘다. 브라우저 maxLength와 같은 익숙한 동작 | 값을 코드가 고쳐 쓰므로 커서를 따로 지켜야 하고, 한글 조합 중에는 조합이 끊길 수 있다 |
| ② textarea `maxLength=500` | 코드가 거의 없다 | UTF-16 단위라 👨‍👩‍👧 하나를 8로 세어 화면 숫자보다 일찍 막힌다 |
| ③ 500자를 넘게 만드는 변경을 통째로 거부 | 단순하다 | 긴 글을 붙여 넣으면 아무것도 안 들어가 고장처럼 보인다 |
| ④ 다 받고 넘는 부분만 표시 | 글을 잃지 않는다 | 작업 설명("막는다")과 다르다 |

## 결정

① 입력 칸에는 `countCharacters`의 공백 포함 글자 수로 500자까지만 들어간다. 넘는 입력은 바뀌기 전 글과 새 글의 공통 앞뒤를 빼서 넣으려던 글을 찾고, 그 글을 문자소 단위로 앞에서부터 들어갈 만큼만 넣는다. 기존 글은 지우지 않고 커서는 들어간 글 바로 뒤에 둔다. 입력 칸 아래 "최대 500자"(입력 칸 설명)와, 마지막 입력이 잘리거나 막혔을 때 "500자까지만 쓸 수 있어요"(`role=status`)를 보인다.

## 이유

화면 숫자와 막히는 시점이 같아야 믿고 쓸 수 있고, 붙여 넣은 글이 소리 없이 잘리지 않아야 한다. 검토자 세 명(사용자·기술·위험 관점)이 모두 같은 안을 골랐다. 이 제한 때문에 T-004(1000자 이상 붙여 넣기의 원고지 매수)는 그대로는 할 수 없어, TASKS.md에 사람 결정이 필요하다고 적었다. 실제 맥·휴대폰 한글 입력기에서 500자 근처 조합 동작은 확인하지 못했다. 바꿀 때는 `frontend/src/features/char-count/limitInput.ts`의 `MAX_CHARACTERS`와 `CharCounter.tsx`만 고치면 된다.
