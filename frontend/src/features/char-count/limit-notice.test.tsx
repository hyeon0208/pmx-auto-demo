import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('글자 수 제한: 알림', () => {
  it('limit-notice: 입력 칸 설명은 "최대 500자"이고, 막히면 알림이 보이며 다음 입력이 들어가면 사라진다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })

    expect(textbox).toHaveAccessibleDescription('최대 500자')
    expect(screen.getByRole('status')).toHaveTextContent(/^$/)

    fireEvent.change(textbox, { target: { value: '가'.repeat(501) } })
    expect(screen.getByRole('status')).toHaveTextContent(/^500자까지만 쓸 수 있어요$/)

    fireEvent.change(textbox, { target: { value: '가'.repeat(499) } })
    expect(screen.getByRole('status')).toHaveTextContent(/^$/)
  })
})
