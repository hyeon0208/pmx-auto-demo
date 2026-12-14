---
description: Read when changing how characters or spaces are counted, or the character count screen.
paths:
  - frontend/src/features/char-count/**
---
# 글자 수 세기

입력 칸의 글이 바뀔 때마다 브라우저 안에서 다시 센다. 글은 저장하거나 보내지 않고, 기록도 남기지 않는다.

```mermaid
flowchart LR
  A[입력 칸에 글을 쓴다] --> B[countCharacters]
  B --> C["Intl.Segmenter로 문자소 나누기"]
  C --> D[글자 수: 문자소 개수]
  C --> E["공백 뺀 글자 수: \s만으로 된 문자소를 뺀 개수"]
  D --> F[화면의 두 숫자]
  E --> F
```

- 세는 곳: `frontend/src/features/char-count/countCharacters.ts`. 화면: `CharCounter.tsx`.
- 글자 하나는 문자소다. 👍, 👍🏽, 👨‍👩‍👧, 🇰🇷, `\r\n`은 각각 1글자다.
- 공백은 정규식 `\s`에 맞는 글자다(띄어쓰기, 탭, 줄바꿈, U+00A0, U+3000 등).
- 빈 입력은 0과 0이다.
- 왜 이렇게 세는지: [0001 글자는 문자소로 센다](../adr/0001-count-graphemes.md).
