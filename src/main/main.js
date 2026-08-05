// PalPanel — Electron main process.
// Creates the frameless window, wires window-control IPC, and pins all app
// data (state, cache) under %LOCALAPPDATA%\PalPanel so game folders are never touched.
const { app, BrowserWindow, ipcMain, Menu, nativeImage } = require('electron')
const fs = require('fs')
const os = require('os')
const path = require('path')

const isDev = !app.isPackaged
const devServerUrl = process.env.ELECTRON_RENDERER_URL || 'http://127.0.0.1:5173'
const shouldOpenDevTools = process.env.OPEN_DEVTOOLS === 'true'
const windowsAppId = 'com.palpanel.app'

Menu.setApplicationMenu(null)

function configureAppPaths() {
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local')
  const userDataPath = path.join(localAppData, 'PalPanel')
  const sessionDataPath = path.join(userDataPath, 'SessionData')
  const cachePath = path.join(userDataPath, 'Cache')
  fs.mkdirSync(userDataPath, { recursive: true })
  fs.mkdirSync(sessionDataPath, { recursive: true })
  fs.mkdirSync(cachePath, { recursive: true })
  app.setPath('userData', userDataPath)
  app.setPath('sessionData', sessionDataPath)
  app.setPath('cache', cachePath)
}

app.setName('PalPanel')
if (process.platform === 'win32') app.setAppUserModelId(windowsAppId)
configureAppPaths()

function getAssetPath(...parts) {
  return path.join(__dirname, '../../resources', ...parts)
}

function getWindowIcon() {
  const preferred = process.platform === 'win32'
    ? getAssetPath('art', 'PalPanel.ico')
    : getAssetPath('art', 'PalPanel.png')
  if (fs.existsSync(preferred)) return nativeImage.createFromPath(preferred)
  return undefined
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 1000, minHeight: 640,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
    title: 'PalPanel',
    titleBarStyle: 'hidden',
    frame: false,
    transparent: false,
    backgroundColor: '#0d1117',
    roundedCorners: true,
    show: false,
    icon: getWindowIcon(),
  })

  ipcMain.handle('window:minimize',    () => win.minimize())
  ipcMain.handle('window:maximize',    () => { win.isMaximized() ? win.unmaximize() : win.maximize() })
  ipcMain.handle('window:close',       () => win.close())
  ipcMain.handle('window:isMaximized', () => win.isMaximized())
  win.on('maximize',   () => win.webContents.send('window:maximized', true))
  win.on('unmaximize', () => win.webContents.send('window:maximized', false))

  if (isDev) {
    win.loadURL(devServerUrl)
    if (shouldOpenDevTools) win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(path.join(__dirname, '../../build/index.html'))
  }

  win.once('ready-to-show', () => win.show())
  return win
}

app.whenReady().then(() => {
  require('./ipc/fileHandlers').register()
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
