import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

const wholeLine = () => screen.queryByText(/잘리기 전 글 전체는/)

describe('원고지 매수: 잘리기 전 줄이 보이는 때', () => {
  it('paste-line-when: 한 글자 더 치면 막힘 알림만, 여러 글자를 넣다 잘리면 잘리기 전 줄, 다음 입력이 들어가면 사라진다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })
    const full = '가'.repeat(500)
    fireEvent.change(textbox, { target: { value: full } })

    fireEvent.change(textbox, { target: { value: full + '가' } })
    expect(screen.getByText('500자까지만 쓸 수 있어요')).toBeVisible()
    expect(wholeLine()).toBeNull()

    fireEvent.change(textbox, { target: { value: full + '가나' } })
    expect(screen.getByText('잘리기 전 글 전체는 502자, 200자 원고지 3장이에요')).toBeVisible()

    fireEvent.change(textbox, { target: { value: '가'.repeat(499) } })
    expect(wholeLine()).toBeNull()
  })
})
