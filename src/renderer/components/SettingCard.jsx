// One card per setting: label + internal key, type-appropriate control
// (slider+stepper / toggle / dropdown / platform pills / password / text),
// info tooltip, modified indicator, reset-to-default, and warning notes.
import React, { useState } from 'react'
import { DEFAULT_VALUES, DEFAULT_RAW, valuesEqual } from '../../shared/iniFormat.js'
import './SettingCard.css'

function InfoTip({ text }) {
  return (
    <span className="infotip" tabIndex={0} aria-label={text}>
      <svg width="15" height="15" viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <rect x="7.25" y="7" width="1.5" height="4.4" rx="0.75" fill="currentColor" />
        <circle cx="8" cy="4.7" r="0.95" fill="currentColor" />
      </svg>
      <span className="infotip-bubble">{text}</span>
    </span>
  )
}

function NumberControl({ schema, value, onChange }) {
  const min = schema.min ?? 0
  const max = schema.max ?? 100
  const step = schema.step ?? (schema.type === 'int' ? 1 : 0.1)
  const decimals = schema.type === 'int' ? 0 : (String(step).split('.')[1] || '').length
  const n = Number(value)
  const inRange = Number.isFinite(n) && n >= min && n <= max
  const pct = inRange ? ((n - min) / (max - min)) * 100 : (n < min ? 0 : 100)

  const clampHard = (v) => {
    if (schema.hardMin !== undefined && v < schema.hardMin) v = schema.hardMin
    if (schema.hardMax !== undefined && v > schema.hardMax) v = schema.hardMax
    return v
  }

  const bump = (dir) => {
    const base = Number.isFinite(n) ? n : min
    const next = clampHard(parseFloat((base + dir * step).toFixed(Math.max(decimals, 6))))
    onChange(schema.type === 'int' ? Math.trunc(next) : next)
  }

  const handleTyped = (e) => {
    const raw = e.target.value
    if (raw === '' || raw === '-') { onChange(raw); return }
    const parsed = schema.type === 'int' ? parseInt(raw, 10) : parseFloat(raw)
    onChange(Number.isFinite(parsed) ? parsed : raw)
  }

  return (
    <div className="ctl-number">
      <input
        type="range" min={min} max={max} step={step}
        value={inRange ? n : (n < min ? min : max)}
        style={{ '--fill': `${pct}%` }}
        onChange={(e) => onChange(schema.type === 'int' ? parseInt(e.target.value, 10) : parseFloat(e.target.value))}
      />
      <div className="stepper">
        <input
          type="text" inputMode="decimal" className="stepper-input"
          value={value}
          onChange={handleTyped}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp')   { e.preventDefault(); bump(+1) }
            if (e.key === 'ArrowDown') { e.preventDefault(); bump(-1) }
          }}
          spellCheck={false}
        />
        <div className="stepper-btns">
          <button type="button" className="stepper-btn" tabIndex={-1} onClick={() => bump(+1)} title={`+${step}`}>
            <svg width="9" height="6" viewBox="0 0 10 6"><path d="M1 5 5 1 9 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button type="button" className="stepper-btn" tabIndex={-1} onClick={() => bump(-1)} title={`−${step}`}>
            <svg width="9" height="6" viewBox="0 0 10 6"><path d="M1 1 5 5 9 1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
        </div>
      </div>
      {!inRange && Number.isFinite(n) && (
        <span className="badge badge--amber range-flag" title={`Outside the in-game range ${min}–${max}. May work on servers, but untested.`}>!</span>
      )}
    </div>
  )
}

export default function SettingCard({ schema, value, onChange }) {
  const [showPw, setShowPw] = useState(false)
  const modified = !valuesEqual(schema, value, DEFAULT_VALUES[schema.key])

  const control = (() => {
    switch (schema.type) {
      case 'float':
      case 'int':
        return <NumberControl schema={schema} value={value} onChange={onChange} />
      case 'bool':
        return (
          <label className="toggle">
            <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
            <span className="toggle-track"><span className="toggle-thumb" /></span>
            <span className="toggle-label">{value ? 'Enabled' : 'Disabled'}</span>
          </label>
        )
      case 'enum': {
        const opts = schema.options.includes(value) ? schema.options : [value, ...schema.options]
        return (
          <select value={value} onChange={(e) => onChange(e.target.value)}>
            {opts.map(o => <option key={o} value={o}>{o}{!schema.options.includes(o) ? ' (from imported file)' : ''}</option>)}
          </select>
        )
      }
      case 'platforms':
        return (
          <div className="ctl-platforms">
            {schema.options.map(p => {
              const checked = Array.isArray(value) && value.includes(p)
              return (
                <label key={p} className={'pill-check' + (checked ? ' checked' : '')}>
                  <input
                    type="checkbox" checked={checked}
                    onChange={(e) => {
                      const cur = Array.isArray(value) ? value : []
                      // keep canonical order from schema.options
                      const next = e.target.checked
                        ? schema.options.filter(x => cur.includes(x) || x === p)
                        : cur.filter(x => x !== p)
                      onChange(next)
                    }}
                  />
                  <span className="box">
                    <svg width="9" height="8" viewBox="0 0 10 8"><path d="M1 4 4 7 9 1" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </span>
                  {p}
                </label>
              )
            })}
          </div>
        )
      case 'password':
        return (
          <div className="ctl-password">
            <input
              type={showPw ? 'text' : 'password'}
              value={value ?? ''}
              placeholder="(empty)"
              autoComplete="off"
              onChange={(e) => onChange(e.target.value)}
            />
            <button className="btn btn--ghost pw-eye" title={showPw ? 'Hide' : 'Show'}
              onClick={() => setShowPw(v => !v)}>
              {showPw ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
              )}
            </button>
          </div>
        )
      case 'raw':
      case 'str':
      default:
        return (
          <input
            type="text" value={value ?? ''} placeholder="(empty)"
            spellCheck={false}
            onChange={(e) => onChange(e.target.value)}
          />
        )
    }
  })()

  return (
    <div className={'setting-card' + (modified ? ' setting-card--modified' : '')}>
      <div className="setting-card-head">
        <div className="setting-card-titles">
          <span className="setting-card-label">
            {modified && <span className="mod-dot" title="Changed from default" />}
            {schema.label}
          </span>
          <span className="setting-card-key mono">{schema.key}</span>
        </div>
        <div className="setting-card-tools">
          {modified && (
            <button
              className="reset-btn" title={`Reset to default (${DEFAULT_RAW[schema.key]})`}
              onClick={() => onChange(DEFAULT_VALUES[schema.key])}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><polyline points="3 4 3 9 8 9" /></svg>
            </button>
          )}
          <InfoTip text={schema.desc} />
        </div>
      </div>
      <div className="setting-card-control">{control}</div>
      {schema.note && (
        <div className={'setting-note setting-note--' + schema.note.level}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          {schema.note.text}
        </div>
      )}
    </div>
  )
}
