import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('원고지 매수: 입력 칸', () => {
  it('pages-in-box: 공백 포함 글자 수를 200으로 나눠 올린 매수가 "200자 원고지 기준" 설명과 늘 보인다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })
    const pages = screen.getByLabelText('원고지 매수')

    expect(pages).toHaveTextContent(/^0$/)
    expect(pages).toHaveAccessibleDescription('200자 원고지 기준')

    fireEvent.change(textbox, { target: { value: '가'.repeat(200) } })
    expect(pages).toHaveTextContent(/^1$/)

    fireEvent.change(textbox, { target: { value: '가'.repeat(200) + ' ' } })
    expect(pages).toHaveTextContent(/^2$/)

    fireEvent.change(textbox, { target: { value: '가'.repeat(500) } })
    expect(pages).toHaveTextContent(/^3$/)
  })
})
