export type CharacterCount = {
  total: number
  withoutSpaces: number
}

// Graphemes, not UTF-16 units or code points, so 👍🏽 and 👨‍👩‍👧 count as one character (product/features/char-count/intent.md).
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const SPACE = /^\s+$/u

export function countCharacters(text: string): CharacterCount {
  let total = 0
  let withoutSpaces = 0
  for (const { segment } of segmenter.segment(text)) {
    total += 1
    if (!SPACE.test(segment)) withoutSpaces += 1
  }
  return { total, withoutSpaces }
}
