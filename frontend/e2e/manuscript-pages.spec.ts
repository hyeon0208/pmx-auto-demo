import { expect, test } from '@playwright/test'

const shot = (name: string) => (process.env.PMX_EVIDENCE ? { path: `${process.env.PMX_EVIDENCE}/screenshots/${name}.png`, fullPage: true } : undefined)

test('원고지 매수가 늘 보이고, 잘린 긴 붙여 넣기는 잘리기 전 글의 매수를 알려 준다', async ({ page }) => {
  await page.goto('/')
  const textbox = page.getByRole('textbox', { name: '글' })
  await expect(page.getByLabel('원고지 매수')).toHaveText('0')
  await page.screenshot(shot('manuscript-01-empty'))

  await textbox.focus()
  await page.keyboard.insertText('가나다 '.repeat(300))

  await expect(page.getByLabel('원고지 매수')).toHaveText('3')
  await expect(page.getByText('잘리기 전 글 전체는 1200자, 200자 원고지 6장이에요')).toBeVisible()
  await page.screenshot(shot('manuscript-02-pasted'))

  await page.keyboard.press('Backspace')
  await expect(page.getByText(/잘리기 전 글 전체는/)).toBeHidden()
})

test('폭 320px에서도 가로 스크롤 없이 잘리기 전 줄이 보인다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await page.goto('/')
  await page.getByRole('textbox', { name: '글' }).focus()
  await page.keyboard.insertText('가나다 '.repeat(300))

  await expect(page.getByText('잘리기 전 글 전체는 1200자, 200자 원고지 6장이에요')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot(shot('manuscript-03-narrow'))
})
