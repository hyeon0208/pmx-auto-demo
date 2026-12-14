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
  D --> F["큰 숫자 (공백 포함)"]
  E --> G[그 아래 작은 숫자]
  A --> H{"limitInput: 500자를 넘나"}
  H -- 아니오 --> B
  H -- 예 --> I["넣으려던 글 중 들어갈 만큼만 넣고 커서는 그 뒤에"]
  I --> J["알림: 500자까지만 쓸 수 있어요"]
  I --> B
```

- 세는 곳: `frontend/src/features/char-count/countCharacters.ts`. 화면: `CharCounter.tsx`.
- 글자 하나는 문자소다. 👍, 👍🏽, 👨‍👩‍👧, 🇰🇷, `\r\n`은 각각 1글자다.
- 공백은 정규식 `\s`에 맞는 글자다(띄어쓰기, 탭, 줄바꿈, U+00A0, U+3000 등).
- 빈 입력은 0과 0이다.
- 제한: 입력 칸에는 공백 포함 500자(큰 숫자와 같은 문자소 단위)까지만 들어간다(`limitInput.ts`). 넘는 입력은 넣으려던 글을 앞에서부터 들어갈 만큼만 넣고, 기존 글은 지우지 않으며, 커서는 들어간 글 바로 뒤에 둔다. textarea `maxLength`는 쓰지 않는다(UTF-16 단위라 이모지에서 어긋난다). 입력 칸 아래 "최대 500자"가 늘 보이고(입력 칸 설명), 마지막 입력이 잘리거나 막혔으면 "500자까지만 쓸 수 있어요"(`role=status`)가 보인다.
- 화면: 공백 포함 글자 수가 큰 숫자로 위에 있고 옆에 "공백 포함" 설명(`aria-describedby`)이 붙는다. 공백 뺀 글자 수는 그 아래 작게 보인다. 기준을 바꾸는 버튼은 없다.
- 왜 이렇게 세는지: [0001 글자는 문자소로 센다](../adr/0001-count-graphemes.md). 왜 공백 포함을 크게 보이는지: [0002](../adr/0002-primary-count-with-spaces.md). 왜 500자에서 이렇게 막는지: [0003](../adr/0003-limit-500-graphemes.md).
