import { render, screen } from '@testing-library/react'
// @ts-expect-error -- @types/node is not installed; vitest runs these tests on Node, which has node:fs.
import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { CharCounter } from './index'

// jsdom has no layout, but it applies the real stylesheet's rules to getComputedStyle (values stay as written, e.g. "2.5rem").
// It does not inherit font-size, so take the nearest element that declares one, as the browser would.
const ROOT_FONT_PX = 16

function toPx(value: string) {
  const match = /^([\d.]+)(rem|px)$/.exec(value)
  if (!match) return Number.NaN
  return match[2] === 'rem' ? Number(match[1]) * ROOT_FONT_PX : Number(match[1])
}

function fontSizePx(element: Element) {
  for (let current: Element | null = element; current; current = current.parentElement) {
    const value = getComputedStyle(current).fontSize
    if (value) return toPx(value)
  }
  return ROOT_FONT_PX
}

beforeAll(() => {
  // Read from disk: vitest replaces CSS imports (even ?raw) with an empty string.
  const css: string = readFileSync('src/styles.css', 'utf8')
  if (!css.includes('.char-counter')) throw new Error('src/styles.css did not load')
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
})

describe('기본 표시 기준 화면 스타일', () => {
  it('primary-larger: 공백 포함 글자 수 숫자의 글씨가 공백 뺀 글자 수 숫자의 1.5배 이상이다', () => {
    render(<CharCounter />)

    const total = fontSizePx(screen.getByLabelText('글자 수'))
    const withoutSpaces = fontSizePx(screen.getByLabelText('공백 뺀 글자 수'))

    expect(total).toBeGreaterThanOrEqual(1.5 * withoutSpaces)
  })

  it('secondary-below: 숫자 목록이 세로로 쌓여 공백 뺀 글자 수가 큰 숫자 아래 줄에 놓인다', () => {
    render(<CharCounter />)

    const total = screen.getByLabelText('글자 수')
    const withoutSpaces = screen.getByLabelText('공백 뺀 글자 수')
    const list = total.closest('dl')!
    const listStyle = getComputedStyle(list)

    expect(withoutSpaces.closest('dl')).toBe(list)
    expect(total.compareDocumentPosition(withoutSpaces) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(listStyle.display === 'block' || (listStyle.display === 'flex' && listStyle.flexDirection === 'column')).toBe(true)
  })
})
