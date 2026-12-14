---
description: Read when you wonder why characters are counted as graphemes with Intl.Segmenter, or want to change the counting unit or what counts as a space.
---
# 0001 글자는 문자소(grapheme)로 센다

- 날짜: 2026-12-14
- 상태: 승인 (by 자율 작업, T-001)

## 배경

글자 수 세기(`product/features/char-count/intent.md`)는 "👍는 1글자"처럼 사람이 화면에서 보는 대로 세야 한다. 제품 정책(`product/PRODUCT.md`)은 아직 초안이라 세는 규칙이 없다.

## 선택지

| 선택지 | 장점 | 단점 |
|---|---|---|
| ① JavaScript 문자열 길이(UTF-16) | 코드가 가장 짧다 | 👍가 2글자가 된다 |
| ② 코드 포인트(`Array.from`) | 👍는 1글자 | 👍🏽은 2, 👨‍👩‍👧은 5글자가 된다 |
| ③ 문자소(`Intl.Segmenter`, grapheme) | 결합 이모지·국기·한글 조합까지 보이는 대로 1글자, 브라우저 기본 기능 | 2024년 이전 일부 브라우저(Firefox 125 미만)에 없다 |

공백은 ① 띄어쓰기(U+0020)만 ② 정규식 `\s`에 맞는 유니코드 공백 전부 중에서 고른다.

## 결정

③ 문자소로 세고, 공백은 ② 유니코드 공백 전부(탭, 줄바꿈, U+00A0, U+3000 포함)로 본다. 글자 수에는 공백과 줄바꿈이 들어가고, 공백 뺀 글자 수에서는 빠진다.

## 이유

사람의 말("👍는 1글자")을 가장 넓게 만족하고 새 라이브러리가 필요 없다. 바꿀 때는 `frontend/src/features/char-count/countCharacters.ts` 한 곳만 고치면 된다.
