import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').replace(/^dist/, ''))
  .sort()
const hash = createHash('sha256')
for (const path of files) hash.update(path).update(readFileSync('dist' + path))
const worker = `
const cache = 'mesa-' + '${hash.digest('hex').slice(0, 16)}'
const files = ${JSON.stringify(files)}
self.addEventListener('install', e => e.waitUntil(caches.open(cache).then(c => c.addAll(files))))
self.addEventListener('activate', e => e.waitUntil((async () => {
  for(const key of await caches.keys()) if((key.startsWith('mesa-') || key.startsWith('mova-')) && key!==cache) await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  const path = e.request.mode === 'navigate' ? '/index.html' : url.pathname
  if(e.request.method==='GET' && url.origin === self.location.origin && files.includes(path)) {
    e.respondWith(caches.open(cache).then(c => c.match(path)).then(response => response || fetch(e.request)))
  }
})`
writeFileSync('dist/sw.js', worker)
