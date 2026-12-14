import { describe, expect, it } from 'vitest'
import { countCharacters } from './index'

describe('빈 입력', () => {
  it('빈 문자열은 글자 수 0, 공백 뺀 글자 수 0이다', () => {
    expect(countCharacters('')).toEqual({ total: 0, withoutSpaces: 0 })
  })

  it('공백만 있으면 공백 뺀 글자 수는 0이다', () => {
    expect(countCharacters('   ')).toEqual({ total: 3, withoutSpaces: 0 })
  })
})
