import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('기본 표시 기준', () => {
  it('큰 숫자(공백 포함 글자 수)에는 "공백 포함" 설명이 이어지고 두 숫자 칸에는 숫자만 있다', () => {
    render(<CharCounter />)

    const total = screen.getByLabelText('글자 수')
    const withoutSpaces = screen.getByLabelText('공백 뺀 글자 수')

    expect(screen.getByText('공백 포함')).toBeVisible()
    expect(total).toHaveAccessibleDescription('공백 포함')
    expect(withoutSpaces).toHaveAccessibleDescription('')
    expect(total).toHaveTextContent(/^0$/)
    expect(withoutSpaces).toHaveTextContent(/^0$/)
  })
})
