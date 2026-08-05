// ─────────────────────────────────────────────────────────────────────────────
// Minimal, careful GVAS (Unreal SaveGame) reader/writer.
// Covers the property vocabulary WorldOption.sav actually uses:
//   Bool / Int / Int64 / Float / Double / Str / Name / Enum / Struct / Array
// Anything else raises a descriptive error instead of guessing — corrupting a
// save silently is the one thing this module must never do.
//
// Header fields (engine version, custom versions, save class) are preserved as
// raw bytes and re-emitted verbatim on write, so we never have to guess what
// a given game build expects.
// ─────────────────────────────────────────────────────────────────────────────
'use strict'

class Reader {
  constructor(buf) { this.buf = buf; this.off = 0 }
  u8()  { const v = this.buf.readUInt8(this.off);      this.off += 1; return v }
  u16() { const v = this.buf.readUInt16LE(this.off);   this.off += 2; return v }
  i32() { const v = this.buf.readInt32LE(this.off);    this.off += 4; return v }
  u32() { const v = this.buf.readUInt32LE(this.off);   this.off += 4; return v }
  i64() { const v = this.buf.readBigInt64LE(this.off); this.off += 8; return v }
  u64() { const v = this.buf.readBigUInt64LE(this.off);this.off += 8; return v }
  f32() { const v = this.buf.readFloatLE(this.off);    this.off += 4; return v }
  f64() { const v = this.buf.readDoubleLE(this.off);   this.off += 8; return v }
  bytes(n) { const v = this.buf.subarray(this.off, this.off + n); this.off += n; return Buffer.from(v) }
  fstring() {
    const len = this.i32()
    if (len === 0) return ''
    if (len > 0) {
      const s = this.buf.toString('utf8', this.off, this.off + len - 1)
      this.off += len
      return s
    }
    const n = -len
    const s = this.buf.toString('utf16le', this.off, this.off + (n - 1) * 2)
    this.off += n * 2
    return s
  }
}

class Writer {
  constructor() { this.chunks = [] }
  u8(v)  { const b = Buffer.alloc(1); b.writeUInt8(v);       this.chunks.push(b) }
  u16(v) { const b = Buffer.alloc(2); b.writeUInt16LE(v);    this.chunks.push(b) }
  i32(v) { const b = Buffer.alloc(4); b.writeInt32LE(v);     this.chunks.push(b) }
  u32(v) { const b = Buffer.alloc(4); b.writeUInt32LE(v);    this.chunks.push(b) }
  i64(v) { const b = Buffer.alloc(8); b.writeBigInt64LE(BigInt(v));  this.chunks.push(b) }
  u64(v) { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(v)); this.chunks.push(b) }
  f32(v) { const b = Buffer.alloc(4); b.writeFloatLE(v);     this.chunks.push(b) }
  f64(v) { const b = Buffer.alloc(8); b.writeDoubleLE(v);    this.chunks.push(b) }
  bytes(b) { this.chunks.push(b) }
  fstring(s) {
    if (s === '') { this.i32(0); return }
    // eslint-disable-next-line no-control-regex
    if (/^[\x00-\x7F]*$/.test(s)) {
      const b = Buffer.from(s + '\0', 'utf8')
      this.i32(b.length); this.bytes(b)
    } else {
      const b = Buffer.from(s + '\0', 'utf16le')
      this.i32(-(s.length + 1)); this.bytes(b)
    }
  }
  concat() { return Buffer.concat(this.chunks) }
}

// fstring byte length helper (for size fields)
function fstringSize(s) {
  if (s === '') return 4
  // eslint-disable-next-line no-control-regex
  if (/^[\x00-\x7F]*$/.test(s)) return 4 + Buffer.byteLength(s, 'utf8') + 1
  return 4 + (s.length + 1) * 2
}

// ── Properties ───────────────────────────────────────────────────────────────

function readOptionalGuid(r) {
  const flag = r.u8()
  return flag ? r.bytes(16) : null
}
function writeOptionalGuid(w, guid) {
  if (guid) { w.u8(1); w.bytes(guid) } else { w.u8(0) }
}

function readProperties(r) {
  const props = []
  for (;;) {
    const name = r.fstring()
    if (name === 'None') break
    const type = r.fstring()
    const size = r.u64()
    props.push(readProperty(r, name, type, size))
  }
  return props
}

function readProperty(r, name, type, size) {
  switch (type) {
    case 'BoolProperty': {
      const value = r.u8() !== 0
      const guid = readOptionalGuid(r)
      return { name, type, guid, value }
    }
    case 'IntProperty': {
      const guid = readOptionalGuid(r)
      return { name, type, guid, value: r.i32() }
    }
    case 'Int64Property': {
      const guid = readOptionalGuid(r)
      return { name, type, guid, value: r.i64() }
    }
    case 'FloatProperty': {
      const guid = readOptionalGuid(r)
      return { name, type, guid, value: r.f32() }
    }
    case 'DoubleProperty': {
      const guid = readOptionalGuid(r)
      return { name, type, guid, value: r.f64() }
    }
    case 'StrProperty':
    case 'NameProperty': {
      const guid = readOptionalGuid(r)
      return { name, type, guid, value: r.fstring() }
    }
    case 'EnumProperty': {
      const enumType = r.fstring()
      const guid = readOptionalGuid(r)
      return { name, type, guid, enumType, value: r.fstring() }
    }
    case 'StructProperty': {
      const structType = r.fstring()
      const structGuid = r.bytes(16)
      const guid = readOptionalGuid(r)
      const start = r.off
      let value
      if (isPlainStruct(structType)) {
        value = readProperties(r)
      } else {
        // Opaque well-known struct (Guid, DateTime, Vector…): keep raw bytes.
        value = r.bytes(Number(size))
      }
      return { name, type, guid, structType, structGuid, value, _rawStruct: !isPlainStruct(structType), _readBytes: r.off - start }
    }
    case 'ArrayProperty': {
      const arrayType = r.fstring()
      const guid = readOptionalGuid(r)
      const start = r.off
      const count = r.u32()
      let value
      if (arrayType === 'EnumProperty' || arrayType === 'NameProperty' || arrayType === 'StrProperty') {
        value = []
        for (let i = 0; i < count; i++) value.push(r.fstring())
      } else if (arrayType === 'IntProperty') {
        value = []
        for (let i = 0; i < count; i++) value.push(r.i32())
      } else if (arrayType === 'FloatProperty') {
        value = []
        for (let i = 0; i < count; i++) value.push(r.f32())
      } else if (arrayType === 'BoolProperty' || arrayType === 'ByteProperty') {
        value = r.bytes(Number(size) - 4) // raw payload after count
      } else {
        // Unknown element type (incl. StructProperty arrays): preserve raw.
        r.off = start
        value = r.bytes(Number(size))
        return { name, type, guid, arrayType, raw: true, value }
      }
      return { name, type, guid, arrayType, count, value }
    }
    default:
      throw new Error(
        `Unsupported property type "${type}" (property "${name}"). ` +
        `This save uses a structure PalPanel doesn't recognize — refusing to touch it rather than risk corrupting it.`)
  }
}

// Structs serialized as nested property lists (vs. opaque binary structs).
function isPlainStruct(structType) {
  const opaque = new Set(['Guid', 'DateTime', 'Timespan', 'Vector', 'Rotator', 'Quat', 'LinearColor', 'IntPoint'])
  return !opaque.has(structType)
}

function propertyBodySize(p) {
  switch (p.type) {
    case 'BoolProperty':   return 0
    case 'IntProperty':    return 4
    case 'Int64Property':  return 8
    case 'FloatProperty':  return 4
    case 'DoubleProperty': return 8
    case 'StrProperty':
    case 'NameProperty':   return fstringSize(p.value)
    case 'EnumProperty':   return fstringSize(p.value)
    case 'StructProperty': {
      if (p._rawStruct) return p.value.length
      return propertiesSize(p.value)
    }
    case 'ArrayProperty': {
      if (p.raw) return p.value.length
      if (p.arrayType === 'EnumProperty' || p.arrayType === 'NameProperty' || p.arrayType === 'StrProperty')
        return 4 + p.value.reduce((a, s) => a + fstringSize(s), 0)
      if (p.arrayType === 'IntProperty' || p.arrayType === 'FloatProperty')
        return 4 + p.value.length * 4
      if (p.arrayType === 'BoolProperty' || p.arrayType === 'ByteProperty')
        return 4 + p.value.length
      throw new Error(`Cannot size array of ${p.arrayType}`)
    }
    default:
      throw new Error(`Cannot size property type ${p.type}`)
  }
}

function propertiesSize(props) {
  let total = 0
  for (const p of props) {
    total += fstringSize(p.name) + fstringSize(p.type) + 8 // name, type, u64 size
    switch (p.type) {
      case 'BoolProperty':   total += 1 + 1 + (p.guid ? 16 : 0); break
      case 'EnumProperty':   total += fstringSize(p.enumType) + 1 + (p.guid ? 16 : 0); break
      case 'StructProperty': total += fstringSize(p.structType) + 16 + 1 + (p.guid ? 16 : 0); break
      case 'ArrayProperty':  total += fstringSize(p.arrayType) + 1 + (p.guid ? 16 : 0); break
      default:               total += 1 + (p.guid ? 16 : 0)
    }
    total += propertyBodySize(p)
  }
  total += fstringSize('None')
  return total
}

function writeProperties(w, props) {
  for (const p of props) writeProperty(w, p)
  w.fstring('None')
}

function writeProperty(w, p) {
  w.fstring(p.name)
  w.fstring(p.type)
  w.u64(propertyBodySize(p))
  switch (p.type) {
    case 'BoolProperty':
      w.u8(p.value ? 1 : 0); writeOptionalGuid(w, p.guid); break
    case 'IntProperty':
      writeOptionalGuid(w, p.guid); w.i32(p.value); break
    case 'Int64Property':
      writeOptionalGuid(w, p.guid); w.i64(p.value); break
    case 'FloatProperty':
      writeOptionalGuid(w, p.guid); w.f32(p.value); break
    case 'DoubleProperty':
      writeOptionalGuid(w, p.guid); w.f64(p.value); break
    case 'StrProperty':
    case 'NameProperty':
      writeOptionalGuid(w, p.guid); w.fstring(p.value); break
    case 'EnumProperty':
      w.fstring(p.enumType); writeOptionalGuid(w, p.guid); w.fstring(p.value); break
    case 'StructProperty':
      w.fstring(p.structType); w.bytes(p.structGuid || Buffer.alloc(16)); writeOptionalGuid(w, p.guid)
      if (p._rawStruct) w.bytes(p.value)
      else writeProperties(w, p.value)
      break
    case 'ArrayProperty':
      w.fstring(p.arrayType); writeOptionalGuid(w, p.guid)
      if (p.raw) { w.bytes(p.value); break }
      if (p.arrayType === 'EnumProperty' || p.arrayType === 'NameProperty' || p.arrayType === 'StrProperty') {
        w.u32(p.value.length)
        for (const s of p.value) w.fstring(s)
      } else if (p.arrayType === 'IntProperty') {
        w.u32(p.value.length)
        for (const v of p.value) w.i32(v)
      } else if (p.arrayType === 'FloatProperty') {
        w.u32(p.value.length)
        for (const v of p.value) w.f32(v)
      } else if (p.arrayType === 'BoolProperty' || p.arrayType === 'ByteProperty') {
        w.u32(p.value.length)
        w.bytes(p.value)
      }
      break
    default:
      throw new Error(`Cannot write property type ${p.type}`)
  }
}

// ── Whole-file parse / serialize ─────────────────────────────────────────────

function parseGvas(buf) {
  const r = new Reader(buf)
  const magic = r.bytes(4).toString('ascii')
  if (magic !== 'GVAS') throw new Error('Not a GVAS save (bad magic). Is this really a WorldOption.sav?')

  const headerStart = 4
  const saveGameVersion = r.u32()
  r.u32() // packageFileVersionUE4
  if (saveGameVersion >= 3) r.u32() // packageFileVersionUE5
  r.u16(); r.u16(); r.u16(); r.u32() // engine major/minor/patch/changelist
  r.fstring()                        // branch
  r.u32()                            // custom version format
  const cvCount = r.u32()
  for (let i = 0; i < cvCount; i++) { r.bytes(16); r.u32() }
  const saveGameClassName = r.fstring()
  const headerEnd = r.off

  const properties = readProperties(r)
  const trailer = r.bytes(buf.length - r.off) // usually 4 zero bytes; preserve

  return {
    headerBytes: buf.subarray(0, headerEnd), // magic..class name, verbatim
    saveGameClassName,
    properties,
    trailer,
  }
}

function serializeGvas(g) {
  const w = new Writer()
  w.bytes(g.headerBytes)
  writeProperties(w, g.properties)
  w.bytes(g.trailer)
  return w.concat()
}

module.exports = { parseGvas, serializeGvas, readProperties, writeProperties }
