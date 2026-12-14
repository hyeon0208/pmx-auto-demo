import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CharCounter } from './index'

describe('원고지 매수: 한글 조합', () => {
  it('499자 뒤 "간"에 모음을 쳐 "가나"가 되어 잘리면 막힘 알림만 보이고 잘리기 전 줄은 없다', () => {
    render(<CharCounter />)
    const textbox = screen.getByRole('textbox', { name: '글' })
    const head = '가'.repeat(499)
    fireEvent.change(textbox, { target: { value: head + '간' } })

    fireEvent.change(textbox, { target: { value: head + '가나' } })

    expect(screen.getByText('500자까지만 쓸 수 있어요')).toBeVisible()
    expect(screen.queryByText(/잘리기 전 글 전체는/)).toBeNull()
  })
})
