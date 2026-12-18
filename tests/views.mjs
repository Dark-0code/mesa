import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
mkdirSync('reports', { recursive: true })
const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage()
page.on('console', (msg) => console.log(msg.type(), msg.text().slice(0, 300)))
page.on('pageerror', (error) => console.log('pageerror', error))
try {
  await page.goto('http://127.0.0.1:4173/')
  await page.waitForSelector('.hero')
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [
    [1380, 960],
    [390, 844],
    [360, 760],
    [768, 1024],
    [500, 940],
  ]) {
    await page.setViewportSize({ width, height })
    await page.screenshot({ path: 'reports/home-' + width + '.png', fullPage: width > 700 })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByText('Photo analysis').click()
  await page.getByText('Try an example photo').click()
  await page.getByText('Analyse photo').click()
  await page.locator('dl,[role=alert]').first().waitFor({ timeout: 25000 })
  await page.screenshot({ path: 'reports/result.png', fullPage: true })
  console.log(await page.locator('main').innerText())
} finally {
  await browser.close()
}
