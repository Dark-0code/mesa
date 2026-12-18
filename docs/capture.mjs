// Run from the project root after npm run build. Uses a credited yoga photograph and fictional questionnaire answers.
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const out = 'docs/images'
mkdirSync(out, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4192, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    locale: 'en-GB',
    timezoneId: 'Africa/Lagos',
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  const press = (label) => page.getByText(label, { exact: true }).first().click()
  const wait = (label) => page.getByText(label, { exact: true }).first().waitFor()
  const image = (name) => ({ path: out + '/' + name + '.png', animations: 'disabled' })
  async function screen(name, height = 844) {
    await page.setViewportSize({ width: 390, height })
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot(image(name))
  }
  await page.clock.setFixedTime(new Date('2026-12-18T09:15:00Z'))
  await page.goto('http://127.0.0.1:4192/')
  await wait('Photo analysis')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => i.decode()))
    await navigator.serviceWorker.ready
  })
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await page.context().setOffline(true)
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.locator('.hero').screenshot(image('welcome'))
  await page.setViewportSize({ width: 390, height: 844 })
  await press('Photo analysis')
  await wait('Try an example photo')
  await screen('photo-start', 965)
  await press('Try an example photo')
  await wait('Analyse photo')
  await screen('sample', 1020)
  await press('Analyse photo')
  await wait('One knee looks more bent')
  await page.evaluate(() => window.scrollTo(0, 0))
  // The pinned tab bar should sit below the illustrated section.
  await page.screenshot({
    ...image('markers'),
    clip: {
      x: 0,
      y: 0,
      width: 390,
      height: Math.floor((await page.locator('.readings').boundingBox()).y) - 6,
    },
  })
  await page.locator('.readings').evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await page.locator('.readings').screenshot(image('angles'))
  await press('New photo')
  await page.getByLabel('Photo library').setInputFiles('public/warrior-ii.jpg')
  await page.getByRole('checkbox').check()
  await screen('permission', 1090)
  await press('Discard photo')
  await page.getByLabel('Photo library').setInputFiles('public/icon-192.png')
  await page.getByRole('checkbox').check()
  await press('Analyse photo')
  await page.getByRole('alert').screenshot(image('retry'))
  await press('Use guided questions')
  const answer = async (choice) => {
    await press(choice)
    await press('Continue')
  }
  await answer('An ongoing pattern')
  await answer('5–17 years')
  await press('Left leg or foot')
  await press('Right leg or foot')
  await screen('body-areas', 942)
  await press('Continue')
  await answer('Legs often cross or pull together')
  await answer('Between 1 and 4 years old')
  await answer('Most days')
  const note = 'Both knees come together when getting dressed. It is harder to put on shoes.'
  await page.getByRole('textbox').fill(note)
  await page.getByRole('textbox').blur()
  await screen('note', 765)
  await press('View observations')
  await wait('Both legs')
  await screen('observations', 940)
  await page.setViewportSize({ width: 390, height: 960 })
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const saveStart = Math.floor((await page.locator('.callout').boundingBox()).y) - 12
  assert.ok(saveStart >= 0)
  await page.screenshot({
    ...image('save'),
    clip: { x: 0, y: saveStart, width: 390, height: 960 - saveStart },
  })
  await press('Save check-in')
  await press('Saved to history')
  await wait('Both legs')
  await screen('history', 660)
  await press('Both legs')
  await wait(note)
  await press('Delete check-in')
  await page.getByRole('dialog').screenshot(image('delete'))
  await press('Delete')
  await wait('No saved check-ins yet')
  await press('Learn')
  await wait('Movement patterns')
  await screen('learn', 802)
  await press('Devices')
  await wait('Assistive devices')
  await page.setViewportSize({ width: 390, height: 1100 })
  await page.evaluate(() => window.scrollTo(0, 0))
  const stop = Math.floor((await page.locator('article h2').nth(1).boundingBox()).y)
  await screen('devices', stop + 61)
  assert.deepEqual(errors, [])
  console.log('Captured the offline app with a licensed photograph and fictional notes in ' + out)
} finally {
  await browser?.close()
  await server.close()
}
