import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('글자 수 세기 화면', () => {
  it('처음에는 글자 수와 공백 뺀 글자 수가 0이다', () => {
    render(<CharCounter />)

    expect(screen.getByLabelText('글자 수')).toHaveTextContent(/^0$/)
    expect(screen.getByLabelText('공백 뺀 글자 수')).toHaveTextContent(/^0$/)
  })

  it('글을 쓰면 두 숫자가 바로 바뀐다', () => {
    render(<CharCounter />)

    fireEvent.change(screen.getByRole('textbox', { name: '글' }), { target: { value: '좋아요 👍' } })

    expect(screen.getByLabelText('글자 수')).toHaveTextContent(/^5$/)
    expect(screen.getByLabelText('공백 뺀 글자 수')).toHaveTextContent(/^4$/)
  })
})
