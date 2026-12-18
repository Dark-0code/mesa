import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, existsSync, readFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

// Exercise the actual signed APK assets on their Android virtual origin.
// This browser harness does not exercise Android WebView's native callbacks.
mkdirSync('build', { recursive: true })
const dir = mkdtempSync(resolve('build', 'smoke-'))
execFileSync('tar', ['-xf', resolve('Mesa-Android.apk'), '-C', dir, 'assets/'], {
  windowsHide: true,
})
const origin = 'https://appassets.androidplatform.net'
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
}
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/*', (route) => {
    const { origin: source, pathname } = new URL(route.request().url())
    const asset = join(dir, 'assets', pathname)
    if (source !== origin || !existsSync(asset)) {
      errors.push(source + pathname)
      return route.abort()
    }
    return route.fulfill({
      body: readFileSync(asset),
      contentType: types[extname(asset)] || 'application/octet-stream',
    })
  })
  await page.goto(origin + '/index.html')
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'docs/mesa-mobile.png' })
  await page.getByText('Photo analysis').click()
  await page.getByText('Try an example photo').click()
  await page.getByText('Analyse photo').click()
  await page.getByText('One elbow looks more bent').first().waitFor()
  await page.screenshot({ path: 'docs/mesa-photo.png' })
  const details = await page.locator('dl').innerText()
  assert.match(details, /left of the photo looks more bent/)
  assert.match(details, /Knee angles look similar/)
  assert.deepEqual(errors, [])
  console.log(
    'PASS: APK assets boot and run pose inference in a mobile browser viewport without the network',
  )
} finally {
  await browser.close()
}
