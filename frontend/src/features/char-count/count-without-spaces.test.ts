import { describe, expect, it } from 'vitest'
import { countCharacters } from './index'

describe('공백 뺀 글자 수', () => {
  it('띄어쓰기를 빼고 센다', () => {
    expect(countCharacters('안녕 하세요').withoutSpaces).toBe(5)
  })

  it('탭, 줄바꿈, 줄바꿈 없는 공백, 전각 공백을 모두 뺀다', () => {
    expect(countCharacters('가\t나\n다\r\n라 마　바 사').withoutSpaces).toBe(7)
  })
})
