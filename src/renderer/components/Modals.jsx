// Paste-import modal (parse report), export modal (diff vs defaults,
// validation warnings/errors, copy / save .ini / save .sav), and toasts.
import React, { useEffect, useMemo, useState } from 'react'
import { parseIni, serializeIni, diffFromDefaults, validate } from '../../shared/iniFormat.js'
import './Modals.css'

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={'modal' + (wide ? ' modal--wide' : '')}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="btn btn--ghost modal-x" onClick={onClose} title="Close">
            <svg width="12" height="12" viewBox="0 0 10 10"><path d="M1 1L9 9M9 1L1 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

// ── Paste import ─────────────────────────────────────────────────────────────
export function ImportModal({ onClose, onApply }) {
  const [text, setText] = useState('')
  const parsed = useMemo(() => (text.trim() ? parseIni(text) : null), [text])
  const foundCount = parsed ? Object.keys(parsed.values).length : 0

  return (
    <Modal title="Paste settings" onClose={onClose} wide>
      <p className="modal-hint">
        Paste a whole <span className="mono">PalWorldSettings.ini</span>, just the{' '}
        <span className="mono">OptionSettings=(…)</span> line, or bare{' '}
        <span className="mono">Key=Value</span> pairs. Settings not present keep their current value... just kidding — they reset to defaults, exactly like the game would treat the file.
      </p>
      <textarea
        rows={10}
        placeholder='[/Script/Pal.PalGameWorldSettings]&#10;OptionSettings=(Difficulty=None,ExpRate=2.000000,...)'
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        autoFocus
      />
      {parsed && (
        <div className="import-report">
          <span className="badge badge--green">{foundCount} recognized</span>
          {parsed.unknown.length > 0 && (
            <span className="badge badge--blue" title={parsed.unknown.map(u => u.key).join(', ')}>
              {parsed.unknown.length} unknown key{parsed.unknown.length > 1 ? 's' : ''} (kept verbatim)
            </span>
          )}
          {parsed.missing.length > 0 && foundCount > 0 && (
            <span className="badge badge--amber">{parsed.missing.length} missing → defaults</span>
          )}
          {parsed.errors.map((e, i) => <span key={i} className="badge badge--red">{e}</span>)}
        </div>
      )}
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button
          className="btn btn--primary"
          disabled={!parsed || foundCount === 0}
          onClick={() => onApply(parsed)}>
          Apply {foundCount > 0 ? `${foundCount} settings` : ''}
        </button>
      </div>
    </Modal>
  )
}

// ── Export ───────────────────────────────────────────────────────────────────
export function ExportModal({ values, unknown, savStatus, onClose, toast }) {
  const iniText = useMemo(() => serializeIni(values, unknown), [values, unknown])
  const diff = useMemo(() => diffFromDefaults(values), [values])
  const { warnings, errors } = useMemo(() => validate(values), [values])
  const blocked = errors.length > 0

  const copy = async () => {
    await window.api.clipboard.write(iniText)
    toast('Copied full ini to clipboard')
  }
  const saveIni = async () => {
    const res = await window.api.file.saveIni(iniText)
    if (res.ok) { toast('Saved ' + res.path); onClose() }
    else if (res.error) toast(res.error, 'error')
  }
  const saveSav = async () => {
    const changed = diff.map(d => {
      const v = values[d.key]
      return { key: d.key, value: v }
    })
    const res = await window.api.file.saveSav(changed)
    if (res.ok) {
      toast('Saved ' + res.path + (res.backupPath ? ` (backup: ${res.backupPath.split(/[\\/]/).pop()})` : ''))
      onClose()
    } else if (res.error) toast(res.error, 'error')
  }

  return (
    <Modal title="Export settings" onClose={onClose} wide>
      {diff.length > 0 ? (
        <div className="export-diff">
          <h3>{diff.length} change{diff.length > 1 ? 's' : ''} from defaults</h3>
          <div className="export-diff-list">
            {diff.map(d => (
              <div key={d.key} className="export-diff-row">
                <span className="mono diff-key">{d.key}</span>
                <span className="mono diff-from">{d.from}</span>
                <span className="diff-arrow">→</span>
                <span className="mono diff-to">{d.to}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="modal-hint">No changes — the export is byte-identical to the official default file.</p>
      )}

      {errors.length > 0 && (
        <div className="export-issues export-issues--error">
          {errors.map((e, i) => <div key={i}>✕ {e}</div>)}
        </div>
      )}
      {warnings.length > 0 && (
        <div className="export-issues export-issues--warn">
          {warnings.map((w, i) => <div key={i}>⚠ {w}</div>)}
        </div>
      )}

      <h3 className="export-subhead">PalWorldSettings.ini</h3>
      <textarea className="export-text" readOnly rows={7} value={iniText} onFocus={(e) => e.target.select()} />

      <div className="modal-actions modal-actions--split">
        <div className="modal-actions-left">
          <button className="btn" onClick={copy} disabled={blocked}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            Copy text
          </button>
        </div>
        <div className="modal-actions-right">
          <button className="btn" onClick={onClose}>Close</button>
          <button className="btn btn--primary" onClick={saveIni} disabled={blocked}>Save .ini…</button>
          <button
            className="btn btn--primary"
            onClick={saveSav}
            disabled={blocked || !savStatus.loaded}
            title={savStatus.loaded
              ? `Round-trips ${savStatus.sourcePath}`
              : 'Open a WorldOption.sav first — PalPanel writes .sav only by round-tripping a real file, never by fabricating one.'}>
            Save .sav…
          </button>
        </div>
      </div>
      {blocked && <p className="export-blocked">Fix the errors above to export — these would produce a config the server can't run safely.</p>}
      {!savStatus.loaded && (
        <p className="modal-hint modal-hint--small">
          “Save .sav” unlocks after you open an existing WorldOption.sav (so its exact game-version header can be preserved).
        </p>
      )}
    </Modal>
  )
}

// ── Toast ────────────────────────────────────────────────────────────────────
export function ToastHost({ toasts }) {
  return (
    <div className="toast-host">
      {toasts.map(t => (
        <div key={t.id} className={'toast toast--' + (t.kind || 'info')}>{t.msg}</div>
      ))}
    </div>
  )
}
