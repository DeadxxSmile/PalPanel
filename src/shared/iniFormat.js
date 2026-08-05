// ─────────────────────────────────────────────────────────────────────────────
// PalWorldSettings.ini  OptionSettings=(...) parser + serializer.
//
// Safety rules baked in:
//   • The serializer ALWAYS emits every default key, in default order.
//   • Unmodified settings re-emit the exact raw token from the defaults file,
//     so a no-changes export is byte-identical to the official default ini.
//   • Unknown keys found in an imported file are preserved verbatim and
//     appended after the known keys — never silently dropped.
// ─────────────────────────────────────────────────────────────────────────────
import { DEFAULT_INI, SETTINGS, SETTINGS_BY_KEY } from './settingsSchema.js'

export const INI_HEADER = '[/Script/Pal.PalGameWorldSettings]'

// ── Tokenizer ────────────────────────────────────────────────────────────────
// Splits the inside of OptionSettings=( ... ) on top-level commas, honoring
// quoted strings (with \" escapes) and nested parentheses.
export function splitTopLevel(s) {
  const parts = []
  let depth = 0, inQuote = false, cur = ''
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (inQuote) {
      cur += c
      if (c === '\\' && i + 1 < s.length) { cur += s[++i]; continue }
      if (c === '"') inQuote = false
      continue
    }
    if (c === '"') { inQuote = true; cur += c; continue }
    if (c === '(') { depth++; cur += c; continue }
    if (c === ')') { depth--; cur += c; continue }
    if (c === ',' && depth === 0) { parts.push(cur); cur = ''; continue }
    cur += c
  }
  if (cur.length) parts.push(cur)
  return parts
}

function unquote(raw) {
  if (raw.length >= 2 && raw[0] === '"' && raw[raw.length - 1] === '"') {
    return raw.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\')
  }
  return raw
}
function quote(v) {
  return '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'
}

// raw token → JS value, per schema type
export function rawToValue(schema, raw) {
  switch (schema?.type) {
    case 'float':     return parseFloat(raw)
    case 'int':       return parseInt(raw, 10)
    case 'bool':      return /^true$/i.test(raw.trim())
    case 'str':
    case 'password':  return unquote(raw.trim())
    case 'enum':      return raw.trim()
    case 'platforms': {
      const inner = raw.trim().replace(/^\(/, '').replace(/\)$/, '')
      return inner.length ? inner.split(',').map(x => x.trim()).filter(Boolean) : []
    }
    case 'raw':
    default:          return raw
  }
}

// JS value → ini token, per schema type
export function valueToRaw(schema, value) {
  switch (schema?.type) {
    case 'float': {
      const n = Number(value)
      return Number.isFinite(n) ? n.toFixed(6) : '1.000000'
    }
    case 'int': {
      const n = Math.trunc(Number(value))
      return Number.isFinite(n) ? String(n) : '0'
    }
    case 'bool':      return value ? 'True' : 'False'
    case 'str':
    case 'password':  return quote(value ?? '')
    case 'enum':      return String(value)
    case 'platforms': return '(' + (Array.isArray(value) ? value : []).join(',') + ')'
    case 'raw':
    default:          return String(value ?? '')
  }
}

// ── Parse ────────────────────────────────────────────────────────────────────
// Accepts a whole file, or just the OptionSettings line, or just "(...)".
// Returns { values, rawTokens, unknown: [{key, raw}], missing: [key], errors: [] }
export function parseIni(text) {
  const result = { values: {}, rawTokens: {}, unknown: [], missing: [], errors: [] }
  if (typeof text !== 'string' || !text.trim()) {
    result.errors.push('Empty input.')
    return result
  }

  let body = null
  const m = text.match(/OptionSettings\s*=\s*\(([\s\S]*)\)/)
  if (m) {
    // Find the matching close paren for the open paren after OptionSettings=
    const start = text.indexOf('(', text.indexOf('OptionSettings'))
    let depth = 0, inQuote = false, end = -1
    for (let i = start; i < text.length; i++) {
      const c = text[i]
      if (inQuote) {
        if (c === '\\') { i++; continue }
        if (c === '"') inQuote = false
        continue
      }
      if (c === '"') { inQuote = true; continue }
      if (c === '(') depth++
      else if (c === ')') { depth--; if (depth === 0) { end = i; break } }
    }
    if (end === -1) { result.errors.push('Unbalanced parentheses in OptionSettings.'); return result }
    body = text.slice(start + 1, end)
  } else if (text.trim().startsWith('(')) {
    body = text.trim().replace(/^\(/, '').replace(/\)\s*$/, '')
  } else if (text.includes('=') && !text.includes('[')) {
    body = text.trim() // bare "Key=Val,Key=Val" paste
  } else {
    result.errors.push('Could not find an OptionSettings=(...) block in the input.')
    return result
  }

  for (const part of splitTopLevel(body)) {
    const eq = part.indexOf('=')
    if (eq === -1) {
      if (part.trim()) result.errors.push(`Ignored malformed fragment: "${part.trim().slice(0, 60)}"`)
      continue
    }
    const key = part.slice(0, eq).trim()
    const raw = part.slice(eq + 1)
    const schema = SETTINGS_BY_KEY[key]
    if (!schema) {
      result.unknown.push({ key, raw })
      continue
    }
    const val = rawToValue(schema, raw)
    if ((schema.type === 'float' || schema.type === 'int') && !Number.isFinite(val)) {
      result.errors.push(`${key}: "${raw.trim()}" is not a number — kept the default instead.`)
      continue
    }
    result.values[key] = val
    result.rawTokens[key] = raw.trim()
  }

  for (const s of SETTINGS) {
    if (!(s.key in result.values)) result.missing.push(s.key)
  }
  return result
}

// ── Defaults (parsed once from the embedded official file) ───────────────────
const parsedDefaults = parseIni(DEFAULT_INI)
export const DEFAULT_VALUES = Object.freeze({ ...parsedDefaults.values })
export const DEFAULT_RAW    = Object.freeze({ ...parsedDefaults.rawTokens })

export function valuesEqual(schema, a, b) {
  if (schema.type === 'platforms') {
    const x = Array.isArray(a) ? a : [], y = Array.isArray(b) ? b : []
    return x.length === y.length && x.every((v, i) => v === y[i])
  }
  if (schema.type === 'float') return Math.abs(Number(a) - Number(b)) < 1e-9
  return a === b
}

// ── Serialize ────────────────────────────────────────────────────────────────
// values: full { key: value } map. unknown: [{key, raw}] preserved entries.
export function serializeIni(values, unknown = []) {
  const parts = []
  for (const s of SETTINGS) {
    const v = values[s.key]
    const isDefault = valuesEqual(s, v, DEFAULT_VALUES[s.key])
    parts.push(`${s.key}=${isDefault ? DEFAULT_RAW[s.key] : valueToRaw(s, v)}`)
  }
  for (const u of unknown) parts.push(`${u.key}=${String(u.raw).trim()}`)
  return `${INI_HEADER}\nOptionSettings=(${parts.join(',')})`
}

// List of { key, label, from, to } for everything differing from defaults.
export function diffFromDefaults(values) {
  const out = []
  for (const s of SETTINGS) {
    const v = values[s.key]
    if (!valuesEqual(s, v, DEFAULT_VALUES[s.key])) {
      out.push({
        key: s.key, label: s.label,
        from: DEFAULT_RAW[s.key],
        to: valueToRaw(s, v),
      })
    }
  }
  return out
}

// ── Sanity / safety checks surfaced before export ────────────────────────────
export function validate(values) {
  const warnings = []
  const errors = []
  const num = k => Number(values[k])

  for (const s of SETTINGS) {
    const v = values[s.key]
    if (s.type === 'float' || s.type === 'int') {
      const n = Number(v)
      if (!Number.isFinite(n)) { errors.push(`${s.label}: not a number.`); continue }
      if (s.hardMin !== undefined && n < s.hardMin) errors.push(`${s.label}: must be ≥ ${s.hardMin}.`)
      if (s.hardMax !== undefined && n > s.hardMax) errors.push(`${s.label}: must be ≤ ${s.hardMax}.`)
      if (s.hardMin === undefined && s.min !== undefined && n < s.min)
        warnings.push(`${s.label}: ${n} is below the in-game range (${s.min}–${s.max}). It may work, but it's untested territory.`)
      if (s.hardMax === undefined && s.max !== undefined && n > s.max)
        warnings.push(`${s.label}: ${n} is above the in-game range (${s.min}–${s.max}). It may work, but it's untested territory.`)
    }
  }

  const platforms = values.CrossplayPlatforms
  if (Array.isArray(platforms) && platforms.length === 0)
    errors.push('Crossplay platforms: at least one platform must be enabled or nobody can connect.')

  if (values.RCONEnabled && !String(values.AdminPassword || '').length)
    warnings.push('RCON is enabled but the admin password is empty — RCON will not be usable (and enabling it without a password is a bad habit).')
  if (values.RESTAPIEnabled && !String(values.AdminPassword || '').length)
    warnings.push('REST API is enabled but the admin password is empty — the API will reject everything.')
  if (values.bUseAuth === false)
    warnings.push('Platform authentication is OFF. Unauthenticated clients can join. Only do this if you fully understand why.')

  const ports = [['PublicPort', num('PublicPort')], ['RCONPort', num('RCONPort')], ['RESTAPIPort', num('RESTAPIPort')]]
  for (let i = 0; i < ports.length; i++)
    for (let j = i + 1; j < ports.length; j++)
      if (ports[i][1] === ports[j][1])
        errors.push(`${ports[i][0]} and ${ports[j][0]} are both ${ports[i][1]} — ports must be unique.`)

  if (num('AutoSaveSpan') < 10) warnings.push('Auto-save interval under 10 s will cause constant save stutter.')
  if (values.bHardcore) warnings.push('Hardcore mode is ON — player characters are permanently lost on death.')
  if (values.bPalLost) warnings.push('Permanent Pal death is ON — downed Pals die for good.')
  if (values.bAutoResetGuildNoOnlinePlayers)
    warnings.push(`Inactive-guild auto-delete is ON — guilds offline more than ${values.AutoResetGuildTimeNoOnlinePlayers} h will be permanently deleted.`)
  if (num('PalSpawnNumRate') > 2) warnings.push('Pal spawn rate above 2 is a common cause of server lag.')
  if (num('DropItemMaxNum') > 5000) warnings.push('Max dropped items above 5000 will bloat memory usage and save files.')
  if (num('BaseCampWorkerMaxNum') > 20) warnings.push('More than 20 workers per base is unsupported and a classic source of base lag and pathing bugs.')

  return { warnings, errors }
}
