# 문서 색인

<!-- pmaster:docs-index -->

`npm run docs:index`가 문서마다 제목과 description을 모아 만든다. 손으로 고치지 않는다.

## 주제 문서 (지금 어떻게 동작하나)

| 문서 | 언제 읽나 |
|---|---|
| [글자 수 세기](topics/char-count.md) | Read when changing how characters or spaces are counted, or the character count screen. |

## 결정 기록 (왜 그렇게 골랐나)

| 문서 | 언제 읽나 |
|---|---|
| [0001 글자는 문자소(grapheme)로 센다](adr/0001-count-graphemes.md) | Read when you wonder why characters are counted as graphemes with Intl.Segmenter, or want to change the counting unit or what counts as a space. |
| [0002 공백 포함 글자 수를 크게 보여 준다](adr/0002-primary-count-with-spaces.md) | Read when you wonder why the count with spaces is the large number on the screen, or want to change which count is shown large or add a switch. |
