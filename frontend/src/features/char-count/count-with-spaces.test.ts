import { describe, expect, it } from 'vitest'
import { countCharacters } from './index'

describe('글자 수', () => {
  it('띄어쓰기를 포함해 센다', () => {
    expect(countCharacters('안녕 하세요').total).toBe(6)
  })

  it('탭과 줄바꿈도 한 글자씩 센다', () => {
    expect(countCharacters('가\t나\n다').total).toBe(5)
  })

  it('\\r\\n 줄바꿈은 한 글자로 센다', () => {
    expect(countCharacters('가\r\n나').total).toBe(3)
  })
})
