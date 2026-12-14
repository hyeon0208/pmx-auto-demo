import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

const FAMILY = '👨‍👩‍👧'

describe('글자 수 제한: 문자소 단위', () => {
  it('grapheme-limit: 👨‍👩‍👧 501개를 넣으면 온전한 👨‍👩‍👧 500개가 남고 maxlength는 없다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })

    fireEvent.change(textbox, { target: { value: FAMILY.repeat(501) } })

    expect(textbox).toHaveValue(FAMILY.repeat(500))
    expect(screen.getByLabelText('글자 수')).toHaveTextContent(/^500$/)
    expect(textbox).not.toHaveAttribute('maxlength')
  })
})
