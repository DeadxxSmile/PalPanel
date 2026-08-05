// PalPanel — file & persistence IPC.
// Open/save dialogs for .ini and .sav, JSON state persistence, clipboard.
// Holds the loaded WorldOption.sav parse tree so "Save .sav" round-trips the
// original file (header preserved verbatim, timestamped .bak on overwrite).
'use strict'
const { app, ipcMain, dialog, BrowserWindow, clipboard } = require('electron')
const fs = require('fs')
const path = require('path')
const { readWorldOption, writeWorldOption } = require('../sav/worldOption')

// In-memory handle to the last loaded .sav (parse tree + header), so a later
// "save .sav" round-trips the original file instead of fabricating one.
let loadedSav = null // { state, sourcePath }

const statePath = () => path.join(app.getPath('userData'), 'state.json')

function focusedWin() {
  return BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0]
}

function register() {
  // ── App state persistence ──────────────────────────────────────────────────
  ipcMain.handle('state:load', () => {
    try {
      return JSON.parse(fs.readFileSync(statePath(), 'utf8'))
    } catch { return null }
  })

  ipcMain.handle('state:save', (_e, state) => {
    try {
      fs.writeFileSync(statePath(), JSON.stringify(state, null, 2), 'utf8')
      return { ok: true }
    } catch (err) { return { ok: false, error: err.message } }
  })

  ipcMain.handle('state:clear', () => {
    try { fs.rmSync(statePath(), { force: true }); return { ok: true } }
    catch (err) { return { ok: false, error: err.message } }
  })

  // ── Open .ini / .sav ───────────────────────────────────────────────────────
  ipcMain.handle('file:open', async () => {
    const res = await dialog.showOpenDialog(focusedWin(), {
      title: 'Open Palworld settings',
      filters: [
        { name: 'Palworld settings', extensions: ['ini', 'sav'] },
        { name: 'All files', extensions: ['*'] },
      ],
      properties: ['openFile'],
    })
    if (res.canceled || !res.filePaths.length) return { canceled: true }
    const filePath = res.filePaths[0]
    const ext = path.extname(filePath).toLowerCase()

    try {
      if (ext === '.sav') {
        const buf = fs.readFileSync(filePath)
        const state = readWorldOption(buf)
        loadedSav = { state, sourcePath: filePath }
        return {
          kind: 'sav',
          path: filePath,
          values: state.values,
          unknownProps: state.unknownProps,
        }
      }
      // .ini (or anything text): renderer parses it
      const text = fs.readFileSync(filePath, 'utf8')
      return { kind: 'ini', path: filePath, text }
    } catch (err) {
      return { error: err.message }
    }
  })

  // ── Save .ini ──────────────────────────────────────────────────────────────
  ipcMain.handle('file:saveIni', async (_e, text) => {
    const res = await dialog.showSaveDialog(focusedWin(), {
      title: 'Save PalWorldSettings.ini',
      defaultPath: 'PalWorldSettings.ini',
      filters: [{ name: 'INI file', extensions: ['ini'] }],
    })
    if (res.canceled || !res.filePath) return { canceled: true }
    try {
      fs.writeFileSync(res.filePath, text, 'utf8')
      return { ok: true, path: res.filePath }
    } catch (err) { return { error: err.message } }
  })

  // ── Save .sav (round-trip only) ────────────────────────────────────────────
  ipcMain.handle('file:savStatus', () => ({
    loaded: !!loadedSav,
    sourcePath: loadedSav?.sourcePath || null,
  }))

  ipcMain.handle('file:saveSav', async (_e, changed) => {
    if (!loadedSav) return { error: 'No WorldOption.sav loaded. Open one first — PalPanel only writes .sav by round-tripping an existing file, so it never has to guess your game version.' }
    let buf
    try {
      buf = writeWorldOption(loadedSav.state, changed)
    } catch (err) {
      return { error: 'Failed to build .sav: ' + err.message }
    }
    const res = await dialog.showSaveDialog(focusedWin(), {
      title: 'Save WorldOption.sav',
      defaultPath: loadedSav.sourcePath || 'WorldOption.sav',
      filters: [{ name: 'Palworld save', extensions: ['sav'] }],
    })
    if (res.canceled || !res.filePath) return { canceled: true }
    try {
      // If overwriting the source file, keep a timestamped backup beside it.
      let backupPath = null
      if (fs.existsSync(res.filePath)) {
        const stamp = new Date().toISOString().replace(/[:.]/g, '-')
        backupPath = res.filePath + '.' + stamp + '.bak'
        fs.copyFileSync(res.filePath, backupPath)
      }
      fs.writeFileSync(res.filePath, buf)
      return { ok: true, path: res.filePath, backupPath }
    } catch (err) { return { error: err.message } }
  })

  ipcMain.handle('clipboard:write', (_e, text) => {
    clipboard.writeText(String(text ?? ''))
    return { ok: true }
  })
}

module.exports = { register }
