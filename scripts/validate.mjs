// Validates plugins.json schema, unique IDs, public HTTPS URLs, and SHA-256 checksums.
// Run locally or in GitHub Actions on every community Pull Request.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')
const catalogPath = join(root, 'plugins.json')

const ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/
const SHA256_RE = /^[a-f0-9]{64}$/

const errors = []
const fail = msg => errors.push(msg)

let data
try {
  data = JSON.parse(readFileSync(catalogPath, 'utf8'))
} catch (e) {
  console.error(`Failed to parse plugins.json: ${e.message}`)
  process.exit(1)
}

if (!data || typeof data !== 'object' || !Array.isArray(data.plugins)) {
  fail('plugins.json must be an object with a "plugins" array.')
} else {
  const seen = new Set()
  data.plugins.forEach((p, idx) => {
    const label = `plugins[${idx}] (${p?.id ?? 'unknown'})`
    if (!p || typeof p !== 'object') return fail(`${label}: entry must be an object.`)
    if (typeof p.id !== 'string' || !ID_RE.test(p.id)) fail(`${label}: invalid id (lowercase letters, numbers, -, _).`)
    else if (seen.has(p.id)) fail(`${label}: duplicate plugin id "${p.id}".`)
    else seen.add(p.id)

    if (typeof p.name !== 'string' || !p.name.trim() || p.name.length > 80) fail(`${label}: name is required (max 80 chars).`)
    if (typeof p.version !== 'string' || !SEMVER_RE.test(p.version)) fail(`${label}: version must be semver (e.g. 1.0.0).`)
    if (typeof p.author !== 'string' || !p.author.trim() || p.author.length > 60) fail(`${label}: author is required.`)
    if (typeof p.summary !== 'string' || !p.summary.trim() || p.summary.length > 280) fail(`${label}: summary is required (max 280 chars).`)
    if (!Array.isArray(p.tags) || p.tags.length > 5 || p.tags.some(t => typeof t !== 'string' || !t.trim() || t.length > 32)) {
      fail(`${label}: tags must be an array of up to 5 short strings.`)
    }
    if (typeof p.unofficial !== 'boolean') fail(`${label}: unofficial must be a boolean.`)

    if (typeof p.sha256 !== 'string' || !SHA256_RE.test(p.sha256)) {
      fail(`${label}: sha256 must be a 64-char lowercase hex checksum.`)
    }

    if (typeof p.downloadUrl !== 'string' || !p.downloadUrl.trim()) {
      fail(`${label}: downloadUrl is required.`)
    } else if (p.downloadUrl.startsWith('./')) {
      const localPath = resolve(root, p.downloadUrl)
      if (!localPath.startsWith(root)) fail(`${label}: relative downloadUrl escapes repository root.`)
      else if (existsSync(localPath)) {
        const actual = createHash('sha256').update(readFileSync(localPath)).digest('hex')
        if (SHA256_RE.test(p.sha256) && actual !== p.sha256) {
          fail(`${label}: local file SHA-256 mismatch (expected ${p.sha256}, actual ${actual}).`)
        }
      }
    } else {
      try {
        const u = new URL(p.downloadUrl)
        if (u.protocol !== 'https:') fail(`${label}: downloadUrl must use https://.`)
        if (!/\.(avplugin|zip)$/i.test(u.pathname)) fail(`${label}: downloadUrl must point to a .avplugin or .zip file.`)
      } catch {
        fail(`${label}: downloadUrl is not a valid URL.`)
      }
    }

    if (p.repoUrl !== undefined) {
      try {
        const u = new URL(p.repoUrl)
        if (u.protocol !== 'https:') fail(`${label}: repoUrl must use https://.`)
      } catch {
        fail(`${label}: repoUrl is not a valid URL.`)
      }
    }
  })
}

if (errors.length) {
  console.error('plugins.json validation failed:')
  for (const e of errors) console.error('  -', e)
  process.exit(1)
}
console.log(`Validated ${data.plugins.length} plugin(s) in plugins.json successfully.`)
