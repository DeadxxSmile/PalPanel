// PalPanel — root UI: toolbar (search / paste / upload / remember / export),
// status bar, collapsible category sections of SettingCards, and persistence wiring.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import TitleBar from './components/TitleBar.jsx'
import SettingCard from './components/SettingCard.jsx'
import { ImportModal, ExportModal, ToastHost } from './components/Modals.jsx'
import { CATEGORIES, SETTINGS, SETTINGS_BY_KEY } from '../shared/settingsSchema.js'
import { DEFAULT_VALUES, parseIni, valuesEqual } from '../shared/iniFormat.js'
import './styles/App.css'

const freshValues = () => ({ ...DEFAULT_VALUES })

export default function App() {
  const [values, setValues] = useState(freshValues)
  const [unknown, setUnknown] = useState([])           // [{key, raw}] preserved from imports
  const [remember, setRemember] = useState(false)
  const [search, setSearch] = useState('')
  const [collapsed, setCollapsed] = useState({})
  const [sourceLabel, setSourceLabel] = useState(null) // e.g. filename loaded
  const [savStatus, setSavStatus] = useState({ loaded: false, sourcePath: null })
  const [showImport, setShowImport] = useState(false)
  const [showExport, setShowExport] = useState(false)
  const [toasts, setToasts] = useState([])
  const booted = useRef(false)

  const toast = useCallback((msg, kind = 'info') => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t, { id, msg, kind }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200)
  }, [])

  // ── Boot: restore persisted state ──────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const saved = await window.api.state.load()
        if (saved?.rememberSettings) {
          setRemember(true)
          if (saved.values) {
            // only accept known keys, coerce nothing — values were stored as JS values
            const next = freshValues()
            for (const [k, v] of Object.entries(saved.values)) {
              if (SETTINGS_BY_KEY[k]) next[k] = v
            }
            setValues(next)
          }
          if (Array.isArray(saved.unknown)) setUnknown(saved.unknown)
          if (saved.sourceLabel) setSourceLabel(saved.sourceLabel)
        }
      } catch { /* fresh start */ }
      booted.current = true
    })()
  }, [])

  // ── Persist (debounced) while "remember" is on ─────────────────────────────
  useEffect(() => {
    if (!booted.current) return
    if (!remember) return
    const t = setTimeout(() => {
      window.api.state.save({ rememberSettings: true, values, unknown, sourceLabel })
    }, 400)
    return () => clearTimeout(t)
  }, [values, unknown, remember, sourceLabel])

  const handleRememberToggle = async (checked) => {
    setRemember(checked)
    if (checked) {
      await window.api.state.save({ rememberSettings: true, values, unknown, sourceLabel })
      toast('Settings will be remembered between restarts')
    } else {
      await window.api.state.clear()
      toast('Saved state cleared — app will start fresh next time')
    }
  }

  const setOne = useCallback((key, v) => {
    setValues(prev => ({ ...prev, [key]: v }))
  }, [])

  const modifiedCount = useMemo(
    () => SETTINGS.reduce((n, s) => n + (valuesEqual(s, values[s.key], DEFAULT_VALUES[s.key]) ? 0 : 1), 0),
    [values],
  )

  // ── Import paths ───────────────────────────────────────────────────────────
  const applyParsed = (parsed, label) => {
    const next = freshValues()
    for (const [k, v] of Object.entries(parsed.values)) next[k] = v
    setValues(next)
    setUnknown(parsed.unknown || [])
    setSourceLabel(label)
    setShowImport(false)
    const extra = parsed.unknown?.length ? ` · ${parsed.unknown.length} unknown key(s) preserved` : ''
    toast(`Loaded ${Object.keys(parsed.values).length} settings${extra}`)
  }

  const openFile = async () => {
    const res = await window.api.file.open()
    if (res.canceled) return
    if (res.error) { toast(res.error, 'error'); return }
    const name = res.path.split(/[\\/]/).pop()
    if (res.kind === 'ini') {
      const parsed = parseIni(res.text)
      if (parsed.errors.length && Object.keys(parsed.values).length === 0) {
        toast('Could not parse that file: ' + parsed.errors[0], 'error')
        return
      }
      applyParsed(parsed, name)
    } else if (res.kind === 'sav') {
      // sav contains only non-default values — start from defaults, overlay
      const next = freshValues()
      for (const [k, v] of Object.entries(res.values)) {
        if (SETTINGS_BY_KEY[k]) next[k] = v
      }
      setValues(next)
      setUnknown([]) // sav unknown props are preserved in the main process on write
      setSourceLabel(name)
      const extra = res.unknownProps?.length
        ? ` · ${res.unknownProps.length} unrecognized propert${res.unknownProps.length > 1 ? 'ies' : 'y'} preserved`
        : ''
      toast(`Loaded ${name}${extra} — “Save .sav” is now available`)
    }
    setSavStatus(await window.api.file.savStatus())
  }

  const resetAll = () => {
    setValues(freshValues())
    setUnknown([])
    setSourceLabel(null)
    toast('All settings reset to official defaults')
  }

  useEffect(() => { window.api.file.savStatus().then(setSavStatus) }, [])

  // ── Search / grouping ──────────────────────────────────────────────────────
  const query = search.trim().toLowerCase()
  const visible = useMemo(() => {
    if (!query) return SETTINGS
    return SETTINGS.filter(s =>
      s.label.toLowerCase().includes(query) ||
      s.key.toLowerCase().includes(query) ||
      s.desc.toLowerCase().includes(query))
  }, [query])

  const byCat = useMemo(() => {
    const m = Object.fromEntries(CATEGORIES.map(c => [c.id, []]))
    for (const s of visible) m[s.cat].push(s)
    return m
  }, [visible])

  return (
    <div className="app">
      <TitleBar />

      <div className="toolbar">
        <div className="toolbar-search">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text" placeholder="Search settings… (name, key, or description)"
            value={search} onChange={(e) => setSearch(e.target.value)}
            spellCheck={false}
          />
          {search && (
            <button className="toolbar-search-clear" onClick={() => setSearch('')} title="Clear">
              <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
            </button>
          )}
        </div>

        <button className="btn" onClick={() => setShowImport(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          Paste
        </button>
        <button className="btn" onClick={openFile}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          Upload .ini / .sav
        </button>
        <label className="remember-check" title="Keeps your current values (in PalPanel's own data folder) so they're restored when you reopen the app. Does not touch any game files.">
          <input type="checkbox" checked={remember} onChange={(e) => handleRememberToggle(e.target.checked)} />
          <span className="box">
            <svg width="9" height="8" viewBox="0 0 10 8"><path d="M1 4 4 7 9 1" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </span>
          Remember settings
        </label>
        <button className="btn btn--ghost" onClick={resetAll} disabled={modifiedCount === 0 && !sourceLabel}>
          Reset all
        </button>
        <button className="btn btn--primary" onClick={() => setShowExport(true)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export
        </button>
      </div>

      <div className="statusbar">
        <span className="statusbar-src">
          {sourceLabel
            ? <>Loaded <span className="mono">{sourceLabel}</span></>
            : <>Defaults from the official Palworld 1.0 server build (2026-07-10)</>}
        </span>
        <span className="statusbar-right">
          {modifiedCount > 0
            ? <span className="badge badge--blue">{modifiedCount} modified</span>
            : <span className="badge badge--green">all defaults</span>}
          {unknown.length > 0 && (
            <span className="badge badge--amber" title={unknown.map(u => u.key).join(', ')}>
              {unknown.length} unknown key{unknown.length > 1 ? 's' : ''} preserved
            </span>
          )}
          <span className="statusbar-count">{SETTINGS.length} settings</span>
        </span>
      </div>

      <div className="content">
        {visible.length === 0 && (
          <div className="empty-state">No settings match “{search}”.</div>
        )}
        {CATEGORIES.map(cat => {
          const items = byCat[cat.id]
          if (!items || items.length === 0) return null
          const isCollapsed = collapsed[cat.id] && !query
          const catModified = items.reduce((n, s) => n + (valuesEqual(s, values[s.key], DEFAULT_VALUES[s.key]) ? 0 : 1), 0)
          return (
            <section key={cat.id} className="cat-section">
              <button
                className="cat-head"
                onClick={() => setCollapsed(c => ({ ...c, [cat.id]: !c[cat.id] }))}>
                <svg
                  className={'cat-chevron' + (isCollapsed ? ' cat-chevron--closed' : '')}
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
                <h2>{cat.label}</h2>
                <span className="cat-count">{items.length}</span>
                {catModified > 0 && <span className="badge badge--blue">{catModified} changed</span>}
              </button>
              {!isCollapsed && (
                <div className="cat-grid">
                  {items.map(s => (
                    <SettingCard
                      key={s.key}
                      schema={s}
                      value={values[s.key]}
                      onChange={(v) => setOne(s.key, v)}
                    />
                  ))}
                </div>
              )}
            </section>
          )
        })}
        <footer className="app-footer">
          PalPanel edits configs only — it never connects to your server. Restart the Palworld server (or reload the world) for changes to take effect.
        </footer>
      </div>

      {showImport && (
        <ImportModal
          onClose={() => setShowImport(false)}
          onApply={(parsed) => applyParsed(parsed, 'pasted settings')}
        />
      )}
      {showExport && (
        <ExportModal
          values={values}
          unknown={unknown}
          savStatus={savStatus}
          onClose={() => setShowExport(false)}
          toast={toast}
        />
      )}
      <ToastHost toasts={toasts} />
    </div>
  )
}
