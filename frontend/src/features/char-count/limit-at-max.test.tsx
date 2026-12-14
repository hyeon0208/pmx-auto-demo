import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('글자 수 제한: 500자가 찬 뒤', () => {
  it('block-at-max: 500자에서 더 쓰면 글이 바뀌지 않는다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })
    fireEvent.change(textbox, { target: { value: '가'.repeat(500) } })

    fireEvent.change(textbox, { target: { value: '가'.repeat(501) } })

    expect(textbox).toHaveValue('가'.repeat(500))
    expect(screen.getByLabelText('글자 수')).toHaveTextContent(/^500$/)
  })
})
