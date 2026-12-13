import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

// Only cache the public demo shell. User data and Supabase requests stay online.
const urls = [
  '/index.html', '/manifest.webmanifest', '/favicon.svg', '/icon.svg', '/icon-192.png', '/icon-512.png',
  '/manavgat.svg', '/side.jpg', '/selale.jpg', '/turkbeleni.jpg',
  ...readdirSync('dist/assets').map(file => '/assets/' + file),
]
const worker = readFileSync('src/sw.js', 'utf8')
const hash = createHash('sha256').update(worker)
for (const url of urls) hash.update(url).update(readFileSync('dist' + url))
const version = hash.digest('hex').slice(0, 16)
writeFileSync('dist/sw.js', `const version = '${version}'
const urls = ${JSON.stringify(urls)}
${worker}`)
