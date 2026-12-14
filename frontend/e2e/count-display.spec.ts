import { expect, test, type Locator } from '@playwright/test'

const shot = (name: string) => (process.env.PMX_EVIDENCE ? { path: `${process.env.PMX_EVIDENCE}/screenshots/${name}.png`, fullPage: true } : undefined)

const fontSize = (locator: Locator) => locator.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))

test('primary-larger: 공백 포함 글자 수 글씨가 공백 뺀 글자 수의 1.5배 이상이다', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const total = page.getByLabel('글자 수', { exact: true })
  const withoutSpaces = page.getByLabel('공백 뺀 글자 수')

  expect(await fontSize(total)).toBeGreaterThanOrEqual(1.5 * (await fontSize(withoutSpaces)))
  await page.screenshot(shot('count-display-01-empty'))

  await page.getByRole('textbox', { name: '글' }).fill('좋아요 👍')
  await expect(total).toHaveText('5')
  await expect(withoutSpaces).toHaveText('4')
  expect(await fontSize(total)).toBeGreaterThanOrEqual(1.5 * (await fontSize(withoutSpaces)))
  await page.screenshot(shot('count-display-02-typed'))
})

test.describe('폭 320px', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  test('secondary-below: 공백 뺀 글자 수는 큰 숫자 아래에 있고 긴 글에도 가로 스크롤이 없다', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const total = page.getByLabel('글자 수', { exact: true })
    const withoutSpaces = page.getByLabel('공백 뺀 글자 수')

    const totalBox = await total.boundingBox()
    const withoutBox = await withoutSpaces.boundingBox()
    expect(totalBox).not.toBeNull()
    expect(withoutBox).not.toBeNull()
    expect(withoutBox!.y).toBeGreaterThanOrEqual(totalBox!.y + totalBox!.height)

    await page.getByRole('textbox', { name: '글' }).fill('가나다 '.repeat(300))
    await expect(total).toHaveText('1200')
    await expect(withoutSpaces).toHaveText('900')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    await page.screenshot(shot('count-display-03-narrow-long'))
  })
})
