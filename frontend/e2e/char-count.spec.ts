import { expect, test } from '@playwright/test'

const shot = (name: string) => (process.env.PMX_EVIDENCE ? { path: `${process.env.PMX_EVIDENCE}/screenshots/${name}.png`, fullPage: true } : undefined)

test('글을 쓰면 글자 수와 공백 뺀 글자 수가 바뀐다', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByLabel('글자 수', { exact: true })).toHaveText('0')
  await expect(page.getByLabel('공백 뺀 글자 수')).toHaveText('0')
  await page.screenshot(shot('01-empty'))

  await page.getByRole('textbox', { name: '글' }).fill('좋아요 👍\n가족 👨‍👩‍👧')

  await expect(page.getByLabel('글자 수', { exact: true })).toHaveText('10')
  await expect(page.getByLabel('공백 뺀 글자 수')).toHaveText('7')
  await page.screenshot(shot('02-typed'))
})
