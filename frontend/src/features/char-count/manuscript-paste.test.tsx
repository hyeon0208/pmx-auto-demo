import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('원고지 매수: 잘린 붙여 넣기', () => {
  it('paste-whole-pages: 1200자를 붙여 넣으면 입력 칸은 500자·3장이고 잘리기 전 글 전체의 매수가 보인다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })

    fireEvent.change(textbox, { target: { value: '가나다 '.repeat(300) } })

    expect(screen.getByLabelText('글자 수')).toHaveTextContent(/^500$/)
    expect(screen.getByLabelText('원고지 매수')).toHaveTextContent(/^3$/)
    expect(screen.getByText('잘리기 전 글 전체는 1200자, 200자 원고지 6장이에요')).toBeVisible()
  })
})
