import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('글자 수 제한: 가운데 넣기', () => {
  it('middle-insert: 넣으려던 글만 잘리고 뒤의 기존 글은 남으며 커서는 들어간 글 바로 뒤에 있다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole<HTMLTextAreaElement>('textbox', { name: '글' })
    fireEvent.change(textbox, { target: { value: '가'.repeat(249) + '나'.repeat(249) } })

    fireEvent.change(textbox, { target: { value: '가'.repeat(249) + 'ABC' + '나'.repeat(249) } })

    expect(textbox).toHaveValue('가'.repeat(249) + 'AB' + '나'.repeat(249))
    expect(textbox.selectionStart).toBe(251)
    expect(textbox.selectionEnd).toBe(251)
  })
})
