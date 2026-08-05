// ─────────────────────────────────────────────────────────────────────────────
// PalPanel self-tests. Run: npm test
//  1. INI:  parse(DEFAULT_INI) → serialize  must be byte-identical
//  2. INI:  modified values format correctly; unknown keys survive
//  3. SAV:  synthetic WorldOption GVAS → wrap → unwrap → parse → serialize
//           must be byte-identical, and value edits survive a round trip
// ─────────────────────────────────────────────────────────────────────────────
'use strict'
const assert = require('assert')
const path = require('path')
const { pathToFileURL } = require('url')

const { parseGvas, serializeGvas } = require('../src/main/sav/gvas')
const { unwrapSav, wrapSav } = require('../src/main/sav/palsav')
const { readWorldOption, writeWorldOption } = require('../src/main/sav/worldOption')

let pass = 0, fail = 0
function test(name, fn) {
  try { fn(); pass++; console.log('  ✓ ' + name) }
  catch (err) { fail++; console.error('  ✗ ' + name + '\n    ' + err.message) }
}

async function main() {
  // shared modules are ESM — import dynamically from CJS
  const iniFormat = await import(pathToFileURL(path.join(__dirname, '../src/shared/iniFormat.js')).href)
  const schema = await import(pathToFileURL(path.join(__dirname, '../src/shared/settingsSchema.js')).href)
  const { parseIni, serializeIni, DEFAULT_VALUES, validate, diffFromDefaults } = iniFormat
  const { DEFAULT_INI, SETTINGS } = schema

  console.log('\nINI round-trip')

  test('parses all 119 settings from DEFAULT_INI', () => {
    const p = parseIni(DEFAULT_INI)
    assert.strictEqual(p.errors.length, 0, 'errors: ' + p.errors.join('; '))
    assert.strictEqual(Object.keys(p.values).length, SETTINGS.length)
    assert.strictEqual(p.unknown.length, 0)
    assert.strictEqual(p.missing.length, 0)
  })

  test('no-changes serialize is byte-identical to DEFAULT_INI', () => {
    const out = serializeIni({ ...DEFAULT_VALUES })
    assert.strictEqual(out, DEFAULT_INI)
  })

  test('modified values format per type', () => {
    const v = { ...DEFAULT_VALUES, ExpRate: 2.5, DropItemMaxNum: 1234, bHardcore: true, ServerName: 'My "Cool" Server', Difficulty: 'Hard', CrossplayPlatforms: ['Steam', 'Mac'] }
    const out = serializeIni(v)
    assert.ok(out.includes('ExpRate=2.500000'), 'float toFixed(6)')
    assert.ok(out.includes('DropItemMaxNum=1234'), 'int plain')
    assert.ok(out.includes('bHardcore=True'), 'bool True')
    assert.ok(out.includes('ServerName="My \\"Cool\\" Server"'), 'string quoted+escaped')
    assert.ok(out.includes('Difficulty=Hard'), 'enum bare')
    assert.ok(out.includes('CrossplayPlatforms=(Steam,Mac)'), 'platform list')
  })

  test('modified serialize → parse returns same values', () => {
    const v = { ...DEFAULT_VALUES, ExpRate: 3.25, ServerName: 'Test, with (tricky) "chars"', CrossplayPlatforms: ['Xbox'] }
    const p = parseIni(serializeIni(v))
    assert.strictEqual(p.errors.length, 0)
    assert.strictEqual(p.values.ExpRate, 3.25)
    assert.strictEqual(p.values.ServerName, 'Test, with (tricky) "chars"')
    assert.deepStrictEqual(p.values.CrossplayPlatforms, ['Xbox'])
  })

  test('unknown keys are preserved verbatim', () => {
    const src = DEFAULT_INI.slice(0, -1) + ',SomeFutureKey=42.5,AnotherOne="x")'
    const p = parseIni(src)
    assert.strictEqual(p.unknown.length, 2)
    const out = serializeIni(p.values, p.unknown)
    assert.ok(out.includes('SomeFutureKey=42.5'))
    assert.ok(out.includes('AnotherOne="x"'))
  })

  test('validate flags port collisions and empty platforms as errors', () => {
    const v1 = { ...DEFAULT_VALUES, RCONPort: 8211 }
    assert.ok(validate(v1).errors.some(e => e.includes('8211')))
    const v2 = { ...DEFAULT_VALUES, CrossplayPlatforms: [] }
    assert.ok(validate(v2).errors.some(e => e.toLowerCase().includes('platform')))
  })

  test('diffFromDefaults lists exactly the changes', () => {
    const v = { ...DEFAULT_VALUES, ExpRate: 2, bPalLost: true }
    const d = diffFromDefaults(v)
    assert.deepStrictEqual(d.map(x => x.key).sort(), ['ExpRate', 'bPalLost'])
  })

  // ── SAV ────────────────────────────────────────────────────────────────────
  console.log('\nSAV (GVAS) round-trip')

  // Build a synthetic WorldOption GVAS the way the game lays one out.
  const gvasBuf = buildSyntheticWorldOption()

  test('synthetic GVAS parse → serialize is byte-identical', () => {
    const model = parseGvas(gvasBuf)
    const out = serializeGvas(model)
    assert.ok(out.equals(gvasBuf), `lengths ${out.length} vs ${gvasBuf.length}`)
  })

  for (const saveType of [0x31, 0x32]) {
    test(`PlZ container round-trip (type 0x${saveType.toString(16)})`, () => {
      const wrapped = wrapSav(gvasBuf, saveType)
      const { gvas, saveType: t } = unwrapSav(wrapped)
      assert.strictEqual(t, saveType)
      assert.ok(gvas.equals(gvasBuf))
    })
  }

  test('readWorldOption extracts ini-style values', () => {
    const sav = wrapSav(gvasBuf, 0x31)
    const st = readWorldOption(sav)
    assert.strictEqual(st.values.ExpRate.toFixed(2), '2.00')
    assert.strictEqual(st.values.Difficulty, 'Hard')
    assert.strictEqual(st.values.bHardcore, true)
    assert.strictEqual(st.values.ServerName, 'Synthetic World')
    assert.deepStrictEqual(st.values.CrossplayPlatforms, ['Steam', 'Mac'])
    assert.deepStrictEqual(st.unknownProps, ['MysteryFutureProp'])
  })

  test('writeWorldOption round-trips edits and preserves unknown props', () => {
    const sav = wrapSav(gvasBuf, 0x32)
    const st = readWorldOption(sav)
    const out = writeWorldOption(st, [
      { key: 'ExpRate', value: 5 },          // edit existing
      { key: 'bHardcore', value: true },     // keep existing
      { key: 'PalCaptureRate', value: 1.5 }, // brand-new key
      { key: 'Difficulty', value: 'Hard' },
      { key: 'ServerName', value: 'Synthetic World' },
      { key: 'CrossplayPlatforms', value: ['Steam', 'Mac'] },
      // note: NOT including a key that was in the file == returned to default,
      // so DayTimeSpeedRate (present in synthetic) should be dropped
    ])
    const st2 = readWorldOption(out)
    assert.strictEqual(st2.values.ExpRate, 5)
    assert.strictEqual(st2.values.PalCaptureRate, 1.5)
    assert.strictEqual(st2.values.bHardcore, true)
    assert.strictEqual(st2.values.Difficulty, 'Hard')
    assert.ok(!('DayTimeSpeedRate' in st2.values), 'default-returned key omitted')
    assert.deepStrictEqual(st2.unknownProps, ['MysteryFutureProp'], 'unknown prop preserved')
    assert.strictEqual(st2.saveType, 0x32, 'compression type preserved')
  })

  console.log(`\n${pass} passed, ${fail} failed\n`)
  process.exit(fail ? 1 : 0)
}

// ── Synthetic WorldOption builder (mirrors game layout) ──────────────────────
function buildSyntheticWorldOption() {
  const chunks = []
  const u8 = v => { const b = Buffer.alloc(1); b.writeUInt8(v); chunks.push(b) }
  const u16 = v => { const b = Buffer.alloc(2); b.writeUInt16LE(v); chunks.push(b) }
  const u32 = v => { const b = Buffer.alloc(4); b.writeUInt32LE(v); chunks.push(b) }
  const i32 = v => { const b = Buffer.alloc(4); b.writeInt32LE(v); chunks.push(b) }
  const u64 = v => { const b = Buffer.alloc(8); b.writeBigUInt64LE(BigInt(v)); chunks.push(b) }
  const f32 = v => { const b = Buffer.alloc(4); b.writeFloatLE(v); chunks.push(b) }
  const bytes = b => chunks.push(b)
  const fstr = s => {
    if (s === '') { i32(0); return }
    const b = Buffer.from(s + '\0', 'utf8')
    i32(b.length); bytes(b)
  }
  const fstrSize = s => s === '' ? 4 : 4 + Buffer.byteLength(s, 'utf8') + 1

  // header
  bytes(Buffer.from('GVAS', 'ascii'))
  u32(3)          // save game version
  u32(522)        // package version UE4
  u32(1012)       // package version UE5
  u16(5); u16(1); u16(1); u32(0) // engine 5.1.1
  fstr('++UE5+Release-5.1')
  u32(3)          // custom version format
  u32(1)          // one custom version entry
  bytes(Buffer.alloc(16, 0xab)); u32(7)
  fstr('/Script/Pal.PalWorldOptionSaveGame')

  // property helpers (with correct size fields)
  const floatProp = (name, v) => { fstr(name); fstr('FloatProperty'); u64(4); u8(0); f32(v) }
  const intProp = (name, v) => { fstr(name); fstr('IntProperty'); u64(4); u8(0); i32(v) }
  const boolProp = (name, v) => { fstr(name); fstr('BoolProperty'); u64(0); u8(v ? 1 : 0); u8(0) }
  const strProp = (name, v) => { fstr(name); fstr('StrProperty'); u64(fstrSize(v)); u8(0); fstr(v) }
  const enumProp = (name, et, v) => { fstr(name); fstr('EnumProperty'); u64(fstrSize(v)); fstr(et); u8(0); fstr(v) }
  const enumArrayProp = (name, et, vals) => {
    const size = 4 + vals.reduce((a, s) => a + fstrSize(s), 0)
    fstr(name); fstr('ArrayProperty'); u64(size); fstr('EnumProperty'); u8(0)
    u32(vals.length); for (const v of vals) fstr(v)
  }

  // settings children (built separately to compute struct size)
  const settingsChunks = []
  {
    const saved = chunks.length
    // temporarily build into main chunks then splice out
    floatProp('DayTimeSpeedRate', 1.5)
    floatProp('ExpRate', 2.0)
    boolProp('bHardcore', true)
    enumProp('Difficulty', 'EPalOptionWorldDifficulty', 'EPalOptionWorldDifficulty::Hard')
    strProp('ServerName', 'Synthetic World')
    enumArrayProp('CrossplayPlatforms', 'EPalAllowConnectPlatform',
      ['EPalAllowConnectPlatform::Steam', 'EPalAllowConnectPlatform::Mac'])
    intProp('MysteryFutureProp', 99) // unknown-to-PalPanel key
    fstr('None')
    settingsChunks.push(...chunks.splice(saved))
  }
  const settingsBody = Buffer.concat(settingsChunks)

  // Settings struct wrapped in OptionWorldData struct
  const settingsStructOverhead = () => {} // clarity only
  const settingsPropSize = settingsBody.length
  const settingsPropChunks = []
  {
    const saved = chunks.length
    fstr('Settings'); fstr('StructProperty'); u64(settingsPropSize)
    fstr('PalOptionWorldSettings'); bytes(Buffer.alloc(16)); u8(0)
    bytes(settingsBody)
    settingsPropChunks.push(...chunks.splice(saved))
  }
  const settingsProp = Buffer.concat(settingsPropChunks)

  const optionWorldBodyChunks = []
  {
    const saved = chunks.length
    intProp('Version', 100)
    bytes(settingsProp)
    fstr('None')
    optionWorldBodyChunks.push(...chunks.splice(saved))
  }
  const optionWorldBody = Buffer.concat(optionWorldBodyChunks)

  fstr('OptionWorldData'); fstr('StructProperty'); u64(optionWorldBody.length)
  fstr('PalOptionWorldSaveData'); bytes(Buffer.alloc(16)); u8(0)
  bytes(optionWorldBody)

  fstr('None')       // end of root properties
  u32(0)             // trailer

  return Buffer.concat(chunks)
}

main().catch(err => { console.error(err); process.exit(1) })
