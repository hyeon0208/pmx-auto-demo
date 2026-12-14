import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('글자 수 제한: 붙여 넣기', () => {
  it('paste-trim: 1200자를 붙여 넣으면 앞 500자만 들어가고 큰 숫자는 500이다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })

    fireEvent.change(textbox, { target: { value: '가나다 '.repeat(300) } })

    expect(textbox).toHaveValue('가나다 '.repeat(125))
    expect(screen.getByLabelText('글자 수')).toHaveTextContent(/^500$/)
    expect(screen.getByLabelText('공백 뺀 글자 수')).toHaveTextContent(/^375$/)
  })
})
