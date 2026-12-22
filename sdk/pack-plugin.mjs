// Packs any ArgusView plugin folder into a double-clickable <id>.avplugin archive
// and prints its SHA-256 checksum ready to paste into plugins.json.
// Usage: node sdk/pack-plugin.mjs <path-to-plugin-folder> [output-file.avplugin]
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { deflateRawSync } from 'node:zlib'

const srcArg = process.argv[2]
if (!srcArg) {
  console.error('Usage: node sdk/pack-plugin.mjs <plugin-folder> [output.avplugin]')
  process.exit(1)
}

const srcDir = resolve(srcArg)
const manifestPath = join(srcDir, 'manifest.json')
if (!existsSync(manifestPath)) {
  console.error(`No manifest.json found in ${srcDir}`)
  process.exit(1)
}

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
const pluginId = String(manifest.id || 'plugin').trim().toLowerCase()
const outFile = resolve(process.argv[3] || join(srcDir, '..', `${pluginId}.avplugin`))

const crcTable = new Uint32Array(256)
for (let n = 0; n < 256; n++) {
  let c = n
  for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1)
  crcTable[n] = c >>> 0
}
function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git' || name === '.DS_Store' || name.endsWith('.avplugin') || name.endsWith('.zip')) continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, acc)
    else acc.push({ name: relative(srcDir, full).replace(/\\/g, '/'), data: readFileSync(full) })
  }
  return acc
}

const files = walk(srcDir)
const loc = []
const cen = []
let offset = 0

for (const { name, data } of files) {
  const nb = Buffer.from(name, 'utf8')
  const comp = deflateRawSync(data, { level: 9 })
  const crc = crc32(data)

  const l = Buffer.alloc(30 + nb.length)
  l.writeUInt32LE(0x04034b50, 0)
  l.writeUInt16LE(20, 4)
  l.writeUInt16LE(0x0800, 6)
  l.writeUInt16LE(8, 8)
  l.writeUInt32LE(crc, 14)
  l.writeUInt32LE(comp.length, 18)
  l.writeUInt32LE(data.length, 22)
  l.writeUInt16LE(nb.length, 26)
  nb.copy(l, 30)

  const c = Buffer.alloc(46 + nb.length)
  c.writeUInt32LE(0x02014b50, 0)
  c.writeUInt16LE(20, 4)
  c.writeUInt16LE(20, 6)
  c.writeUInt16LE(0x0800, 8)
  c.writeUInt16LE(8, 10)
  c.writeUInt32LE(crc, 16)
  c.writeUInt32LE(comp.length, 20)
  c.writeUInt32LE(data.length, 24)
  c.writeUInt16LE(nb.length, 28)
  c.writeUInt32LE(offset, 42)
  nb.copy(c, 46)

  loc.push(l, comp)
  cen.push(c)
  offset += l.length + comp.length
}

const cenBuf = Buffer.concat(cen)
const eocd = Buffer.alloc(22)
eocd.writeUInt32LE(0x06054b50, 0)
eocd.writeUInt16LE(files.length, 8)
eocd.writeUInt16LE(files.length, 10)
eocd.writeUInt32LE(cenBuf.length, 12)
eocd.writeUInt32LE(offset, 16)

const archive = Buffer.concat([...loc, cenBuf, eocd])
writeFileSync(outFile, archive)
const sha256 = createHash('sha256').update(archive).digest('hex')

console.log(`Packed ${files.length} file(s) -> ${outFile} (${(archive.length / 1024).toFixed(1)} KB)`)
console.log(`SHA-256: ${sha256}`)
