import { describe, expect, it } from 'vitest'
import { countCharacters } from './index'

describe('이모지', () => {
  it('👍는 1글자다', () => {
    expect(countCharacters('👍')).toEqual({ total: 1, withoutSpaces: 1 })
  })

  it.each([
    ['피부색이 붙은 👍🏽', '\u{1F44D}\u{1F3FD}'],
    ['가족 👨‍👩‍👧', '\u{1F468}‍\u{1F469}‍\u{1F467}'],
    ['국기 🇰🇷', '\u{1F1F0}\u{1F1F7}'],
  ])('%s는 1글자다', (_name, emoji) => {
    expect(countCharacters(emoji).total).toBe(1)
  })

  it('글자와 섞여도 이모지는 1글자다', () => {
    expect(countCharacters('좋아요👍')).toEqual({ total: 4, withoutSpaces: 4 })
  })
})
