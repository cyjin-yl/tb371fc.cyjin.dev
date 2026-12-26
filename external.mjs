import { readFileSync, globSync } from 'node:fs'
const urls = new Set()
for (const file of globSync('dist/**/*.html')) {
  for (const [, url] of readFileSync(file, 'utf8').matchAll(/href="(https:[^"]+)"/g)) urls.add(url)
}
const queue = [...urls]
async function check() {
  while (queue.length) {
    const url = queue.shift()
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(25000) })
      await res.body.cancel()
      if (!res.ok) throw Error(String(res.status))
      console.log(res.status, url)
    } catch (error) {
      console.error(url, error.cause || error.message)
      process.exitCode = 1
    }
  }
}
await Promise.all(Array.from({ length: 3 }, check))
console.log(urls.size, 'external targets checked')
