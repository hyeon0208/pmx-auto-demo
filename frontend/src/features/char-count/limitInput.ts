import { countCharacters } from './countCharacters'

// Same unit as the large number on screen (product/features/char-limit/intent.md), so typing stops exactly at 500.
export const MAX_CHARACTERS = 500

const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

export type LimitedInput = {
  text: string
  caret: number
  // Count of the whole text before trimming and of the graphemes it tried to insert, reused so nothing is counted twice.
  attemptedTotal: number
  insertedCount: number
}

// Keeps only as much of the newly inserted text as fits and never drops the text that was already there,
// like the browser's maxLength but counted in graphemes. Returns null when the next text already fits.
export function limitInput(previous: string, next: string): LimitedInput | null {
  const attemptedTotal = countCharacters(next).total
  if (attemptedTotal <= MAX_CHARACTERS) return null

  const shorter = Math.min(previous.length, next.length)
  let prefix = 0
  while (prefix < shorter && previous[prefix] === next[prefix]) prefix += 1
  let suffix = 0
  while (suffix < shorter - prefix && previous[previous.length - 1 - suffix] === next[next.length - 1 - suffix]) suffix += 1
  const insertedEnd = next.length - suffix

  let headEnd = 0
  let tailStart = next.length
  let kept = 0
  const inserted: string[] = []
  for (const { segment, index } of segmenter.segment(next)) {
    const end = index + segment.length
    if (end <= prefix) {
      headEnd = end
      kept += 1
    } else if (index >= insertedEnd) {
      if (tailStart === next.length) tailStart = index
      kept += 1
    } else {
      inserted.push(segment)
    }
  }

  const head = next.slice(0, headEnd)
  const tail = next.slice(tailStart)
  let fitting = inserted.slice(0, Math.max(0, MAX_CHARACTERS - kept))
  // Joining can merge graphemes at the seams (a combining mark after the head), so check the final text itself.
  while (fitting.length > 0 && countCharacters(head + fitting.join('') + tail).total > MAX_CHARACTERS) {
    fitting = fitting.slice(0, -1)
  }
  const middle = fitting.join('')
  return { text: head + middle + tail, caret: head.length + middle.length, attemptedTotal, insertedCount: inserted.length }
}
