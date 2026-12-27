// Optional release check. Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined })
try {
  const page = await browser.newPage({ locale: 'tr-TR' })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(process.argv[2] || 'http://127.0.0.1:8000/')
  await page.locator('zeta-engine .risk').waitFor()
  assert.equal(await page.locator('#board button').count(), 64)
  assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'), '24')
  assert.match(await page.locator('zeta-engine .risk').innerText(), /%22/)
  await page.locator('zeta-engine [data-time="120"]').click()
  assert.notEqual(await page.locator('#meter').getAttribute('aria-valuenow'), '24')
  await page.selectOption('#game', '1')
  await page.locator('#story button').click()
  assert.equal(await page.locator('#cp').inputValue(), '-5.08')
  await page.setViewportSize({width:375,height:812})
  assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
  assert.deepEqual(errors, [])
  console.log('Zeta browser check passed')
} finally {
  await browser.close()
}
