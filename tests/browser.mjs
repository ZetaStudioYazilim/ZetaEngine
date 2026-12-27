// Optional release check. Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined })
try {
  const page = await browser.newPage({ locale: 'tr-TR' })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(process.argv[2] || 'http://127.0.0.1:8000/')
  await page.locator('zeta-engine .risk').waitFor()
  assert.equal(await page.locator('#board button').count(), 64)
  assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'), '24')
  assert.match(await page.locator('zeta-engine .risk').innerText(), /%22/)
  await page.locator('zeta-engine [data-time="120"]').click()
  assert.notEqual(await page.locator('#meter').getAttribute('aria-valuenow'), '24')
  const input = (id) => page.locator('#' + id + ' input')
  assert.equal(await input('top').inputValue(), '02:00')
  await page.locator('#flip').click()
  assert.equal(await input('bottom').inputValue(), '02:00')
  await input('bottom').fill('00:30')
  await input('bottom').press('Enter')
  assert.equal(await page.locator('zeta-engine [data-time="30"]').getAttribute('aria-pressed'), 'true')
  await page.locator('zeta-engine [data-time="0"]').click()
  assert.equal(await input('bottom').inputValue(), '00:21')
  await input('top').fill('00:99')
  await input('top').press('Tab')
  assert.ok(await page.locator('#meter').isHidden())
  await page.locator('zeta-engine [data-time="0"]').click()
  assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'), '24')
  await page.locator('#flip').click()
  await page.selectOption('#game', '1')
  await page.locator('#story button').click()
  assert.equal(await page.locator('#cp').inputValue(), '-5.08')
  await page.locator('#back').click()
  assert.equal(await page.locator('#cp').inputValue(), '-0.37')
  await page.locator('#embed').click()
  assert.match(await page.locator('#entry').inputValue(), /theme="night"/)
  await page.locator('#close').click()
  for (const lang of ['tr', 'en']) {
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    for (const [width, height] of [
      [320, 640],
      [390, 844],
      [844, 390],
      [1366, 768],
    ]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => document.fonts.ready)
      assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
      const box = await page.locator('#board').boundingBox()
      assert.ok(Math.abs(box.width - box.height) < 1)
      if (width === 1366) {
        const controls = await page.locator('.board-foot').boundingBox()
        assert.ok(controls.y + controls.height <= height)
      }
    }
    await page.locator('#lang').click()
  }
  assert.deepEqual(errors, [])
  console.log('Zeta browser check passed')
} finally {
  await browser.close()
}
