import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('원고지 매수: 원래 있던 글과 문자소', () => {
  it('paste-whole-existing: 잘리기 전 글 전체는 원래 있던 글에 넣으려던 글을 더해 문자소로 센다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })
    const existing = '가'.repeat(100)
    fireEvent.change(textbox, { target: { value: existing } })

    fireEvent.change(textbox, { target: { value: existing + '👨‍👩‍👧'.repeat(1001) } })

    expect(screen.getByText('잘리기 전 글 전체는 1101자, 200자 원고지 6장이에요')).toBeVisible()
    expect(screen.getByLabelText('원고지 매수')).toHaveTextContent(/^3$/)
  })
})
