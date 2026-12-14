import { expect, test } from '@playwright/test'

const shot = (name: string) => (process.env.PMX_EVIDENCE ? { path: `${process.env.PMX_EVIDENCE}/screenshots/${name}.png`, fullPage: true } : undefined)

test('붙여 넣은 긴 글은 500자에서 잘리고 알림이 보인다', async ({ page }) => {
  await page.goto('/')
  const textbox = page.getByRole('textbox', { name: '글' })
  await expect(page.getByText('최대 500자')).toBeVisible()
  await page.screenshot(shot('char-limit-01-empty'))

  await textbox.focus()
  await page.keyboard.insertText('가나다 '.repeat(300))

  await expect(page.getByLabel('글자 수', { exact: true })).toHaveText('500')
  await expect(page.getByText('500자까지만 쓸 수 있어요')).toBeVisible()
  await page.screenshot(shot('char-limit-02-pasted'))
})

test('500자에서 가운데에 치면 글이 그대로이고 커서도 그 자리에 있다', async ({ page }) => {
  await page.goto('/')
  const textbox = page.getByRole('textbox', { name: '글' })
  await textbox.fill('가'.repeat(250) + '나'.repeat(250))
  await textbox.evaluate((element: HTMLTextAreaElement) => element.setSelectionRange(250, 250))

  await page.keyboard.type('A')

  await expect(textbox).toHaveValue('가'.repeat(250) + '나'.repeat(250))
  expect(await textbox.evaluate((element: HTMLTextAreaElement) => [element.selectionStart, element.selectionEnd])).toEqual([250, 250])
  await expect(page.getByText('500자까지만 쓸 수 있어요')).toBeVisible()

  await page.keyboard.press('Backspace')
  await page.keyboard.type('B')
  await expect(textbox).toHaveValue('가'.repeat(249) + 'B' + '나'.repeat(250))
  await expect(page.getByText('500자까지만 쓸 수 있어요')).toBeHidden()
})
