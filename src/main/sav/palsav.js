// ─────────────────────────────────────────────────────────────────────────────
// Palworld .sav container: [u32 uncompressedLen][u32 compressedLen]["PlZ"][type]
// type 0x30 = uncompressed, 0x31 = zlib once, 0x32 = zlib twice.
// The compression type of the source file is preserved on write.
// ─────────────────────────────────────────────────────────────────────────────
'use strict'
const zlib = require('zlib')

const MAGIC = 'PlZ'

function unwrapSav(buf) {
  if (buf.length < 12) throw new Error('File too small to be a Palworld .sav.')
  const uncompressedLen = buf.readUInt32LE(0)
  const compressedLen = buf.readUInt32LE(4)
  const magic = buf.toString('ascii', 8, 11)
  const saveType = buf[11]

  if (magic !== MAGIC) {
    throw new Error(
      `Unrecognized .sav container (magic "${magic}"). This may be a newer save format ` +
      `PalPanel doesn't support yet — refusing to guess. The .ini workflow still works.`)
  }

  const payload = buf.subarray(12)
  let gvas
  if (saveType === 0x30) {
    gvas = Buffer.from(payload)
  } else if (saveType === 0x31) {
    gvas = zlib.inflateSync(payload)
    if (gvas.length !== uncompressedLen)
      throw new Error('Decompressed size mismatch — the .sav may be corrupt.')
  } else if (saveType === 0x32) {
    const inner = zlib.inflateSync(payload)
    if (inner.length !== compressedLen)
      throw new Error('Inner compressed size mismatch — the .sav may be corrupt.')
    gvas = zlib.inflateSync(inner)
    if (gvas.length !== uncompressedLen)
      throw new Error('Decompressed size mismatch — the .sav may be corrupt.')
  } else {
    throw new Error(`Unknown .sav compression type 0x${saveType.toString(16)}. Refusing to guess.`)
  }
  return { gvas, saveType }
}

function wrapSav(gvas, saveType) {
  let payload, compressedLen
  if (saveType === 0x30) {
    payload = gvas
    compressedLen = gvas.length
  } else if (saveType === 0x31) {
    payload = zlib.deflateSync(gvas)
    compressedLen = payload.length
  } else if (saveType === 0x32) {
    const inner = zlib.deflateSync(gvas)
    compressedLen = inner.length
    payload = zlib.deflateSync(inner)
  } else {
    throw new Error(`Unknown compression type 0x${saveType.toString(16)}.`)
  }
  const header = Buffer.alloc(12)
  header.writeUInt32LE(gvas.length, 0)
  header.writeUInt32LE(compressedLen, 4)
  header.write(MAGIC, 8, 'ascii')
  header[11] = saveType
  return Buffer.concat([header, payload])
}

module.exports = { unwrapSav, wrapSav }
