// ─────────────────────────────────────────────────────────────────────────────
// WorldOption.sav <-> flat settings object.
//
// The sav stores only NON-DEFAULT settings inside a "Settings" struct
// (typically OptionWorldData → Settings : PalOptionWorldSettings). We:
//   read : find that struct, translate its properties to ini-style values
//   write: replace ONLY the Settings struct's children with the current
//          non-default values, reusing each original property object where
//          one exists (preserving guids/enum types byte-for-byte) and
//          leaving every other byte of the file untouched.
// ─────────────────────────────────────────────────────────────────────────────
'use strict'
const { parseGvas, serializeGvas } = require('./gvas')
const { unwrapSav, wrapSav } = require('./palsav')
const SAV_TYPES = require('./savTypes')

// Find the property object named "Settings" (StructProperty) via shallow walk.
function findSettingsStruct(props, depth = 0) {
  if (depth > 4) return null
  for (const p of props) {
    if (p.type !== 'StructProperty' || p._rawStruct) continue
    if (p.name === 'Settings') return p
    const found = findSettingsStruct(p.value, depth + 1)
    if (found) return found
  }
  return null
}

function enumToIni(v) {
  const i = String(v).indexOf('::')
  return i === -1 ? String(v) : String(v).slice(i + 2)
}
function iniToEnum(enumType, v) {
  return String(v).includes('::') ? String(v) : `${enumType}::${v}`
}

// Parse a .sav buffer → { values, unknownProps: [names], saveType, model }
function readWorldOption(buf) {
  const { gvas, saveType } = unwrapSav(buf)
  const model = parseGvas(gvas)
  const settingsStruct = findSettingsStruct(model.properties)
  if (!settingsStruct)
    throw new Error('No "Settings" struct found — this .sav does not look like a WorldOption.sav.')

  const values = {}
  const unknownProps = []
  for (const p of settingsStruct.value) {
    const t = SAV_TYPES[p.name]
    if (!t) { unknownProps.push(p.name); continue } // preserved via original prop on write
    switch (p.type) {
      case 'BoolProperty':  values[p.name] = !!p.value; break
      case 'IntProperty':   values[p.name] = p.value; break
      case 'FloatProperty': values[p.name] = p.value; break
      case 'DoubleProperty':values[p.name] = p.value; break
      case 'StrProperty':
      case 'NameProperty':  values[p.name] = p.value; break
      case 'EnumProperty':  values[p.name] = enumToIni(p.value); break
      case 'ArrayProperty':
        if (p.arrayType === 'EnumProperty' && Array.isArray(p.value))
          values[p.name] = p.value.map(enumToIni)
        else unknownProps.push(p.name)
        break
      default: unknownProps.push(p.name)
    }
  }
  return { values, unknownProps, saveType, model, settingsStruct }
}

// Build a fresh property for a key not present in the original sav.
function buildProperty(key, value) {
  const t = SAV_TYPES[key]
  if (!t) throw new Error(`No sav type mapping for "${key}".`)
  switch (t.type) {
    case 'BoolProperty':  return { name: key, type: 'BoolProperty', guid: null, value: !!value }
    case 'IntProperty':   return { name: key, type: 'IntProperty', guid: null, value: Math.trunc(Number(value)) }
    case 'FloatProperty': return { name: key, type: 'FloatProperty', guid: null, value: Number(value) }
    case 'StrProperty':   return { name: key, type: 'StrProperty', guid: null, value: String(value ?? '') }
    case 'EnumProperty':  return { name: key, type: 'EnumProperty', guid: null, enumType: t.enumType, value: iniToEnum(t.enumType, value) }
    case 'ArrayProperty':
      return {
        name: key, type: 'ArrayProperty', guid: null, arrayType: t.arrayType,
        count: value.length,
        value: value.map(v => iniToEnum(t.enumType, v)),
      }
    default: throw new Error(`Unhandled sav type ${t.type} for "${key}".`)
  }
}

// Clone an original property with a new value.
function withValue(orig, key, value) {
  const t = SAV_TYPES[key]
  const p = { ...orig }
  switch (orig.type) {
    case 'BoolProperty':  p.value = !!value; break
    case 'IntProperty':   p.value = Math.trunc(Number(value)); break
    case 'FloatProperty':
    case 'DoubleProperty':p.value = Number(value); break
    case 'StrProperty':
    case 'NameProperty':  p.value = String(value ?? ''); break
    case 'EnumProperty':  p.value = iniToEnum(orig.enumType || (t && t.enumType) || '', value); break
    case 'ArrayProperty':
      if (orig.raw) return buildProperty(key, value) // can't edit raw arrays in place
      p.value = value.map(v => iniToEnum((t && t.enumType) || '', v))
      p.count = value.length
      break
    default: throw new Error(`Cannot update property of type ${orig.type}.`)
  }
  return p
}

// changed: [{ key, value }] — ONLY the settings differing from defaults.
// Returns a full .sav buffer.
function writeWorldOption(state, changed) {
  const { model, settingsStruct, saveType } = state
  const originalByName = new Map(settingsStruct.value.map(p => [p.name, p]))
  const changedByKey = new Map(changed.map(c => [c.key, c]))

  const next = []
  // Keep original property order for keys that remain, updating values.
  for (const p of settingsStruct.value) {
    if (SAV_TYPES[p.name]) {
      const c = changedByKey.get(p.name)
      if (c) { next.push(withValue(p, p.name, c.value)); changedByKey.delete(p.name) }
      // else: key returned to default → omit (matches the game's own behavior)
    } else {
      next.push(p) // unknown/newer property: preserve verbatim
    }
  }
  // Append newly-changed keys that weren't in the original file.
  for (const [key, c] of changedByKey) {
    const orig = originalByName.get(key)
    next.push(orig ? withValue(orig, key, c.value) : buildProperty(key, c.value))
  }

  settingsStruct.value = next
  const gvas = serializeGvas(model)
  return wrapSav(gvas, saveType)
}

module.exports = { readWorldOption, writeWorldOption, findSettingsStruct, buildProperty }
