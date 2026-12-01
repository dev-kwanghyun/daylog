import { join } from 'node:path'
import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  Notification,
  shell,
  Tray,
  type MenuItemConstructorOptions,
} from 'electron'
import type { Report } from '../shared/types'
import { PROBLEMS } from '../shared/problems'
import { summarize } from './ai/summarize'
import { runSolution } from './algo/runner'
import { createAlgoStore } from './algo/store'
import { buildReport, defaultCollectors } from './report'
import { startScheduler } from './scheduler'
import { loadSettings } from './settings'
import { createTrayIcon } from './trayIcon'

let reportWindow: BrowserWindow | null = null
let tray: Tray | null = null

function openReport() {
  if (reportWindow && !reportWindow.isDestroyed()) {
    reportWindow.show()
    reportWindow.focus()
    return
  }
  reportWindow = new BrowserWindow({
    width: 960,
    height: 720,
    title: 'daylog',
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      sandbox: true,
    },
  })
  reportWindow.once('ready-to-show', () => reportWindow?.show())
  reportWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url)
    return { action: 'deny' }
  })
  if (process.env.ELECTRON_RENDERER_URL) {
    void reportWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    void reportWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function notifyLeave() {
  const notification = new Notification({
    title: '퇴근 5분 전이에요',
    body: '오늘 한 일을 정리해 뒀어요. 눌러서 확인하세요.',
  })
  notification.on('click', openReport)
  notification.show()
}

function createTray() {
  tray = new Tray(createTrayIcon())
  tray.setToolTip('daylog')
  const items: MenuItemConstructorOptions[] = [
    { label: '오늘 보고서 보기', click: openReport },
    ...(app.isPackaged ? [] : [{ label: '알림 테스트', click: notifyLeave }]),
    { type: 'separator' },
    { label: '종료', role: 'quit' },
  ]
  tray.setContextMenu(Menu.buildFromTemplate(items))
}

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', openReport)

  void app.whenReady().then(() => {
    app.dock?.hide()
    ipcMain.handle('settings:get', () => loadSettings())
    ipcMain.handle('report:get', () => buildReport(new Date(), defaultCollectors(loadSettings())))
    const algo = createAlgoStore(join(app.getPath('userData'), 'algo.json'))
    ipcMain.handle('algo:load', () => algo.load())
    ipcMain.handle('algo:save-code', (_, id: string, code: string) => algo.saveCode(id, code))
    ipcMain.handle('algo:run', async (_, id: string, code: string) => {
      const problem = PROBLEMS.find((p) => p.id === id)
      if (!problem) throw new Error(`없는 문제: ${id}`)
      algo.saveCode(id, code)
      const result = await runSolution(code, problem.fnName, problem.tests, problem.compare)
      const allPassed = !result.compileError && result.passed === problem.tests.length
      const state = allPassed ? algo.markSolved(id, new Date().toLocaleDateString('sv-SE')) : algo.load()
      return { result, state }
    })
    ipcMain.handle('report:summarize', (_, report: Report, force?: boolean) => summarize(report, undefined, force))
    createTray()
    startScheduler(() => loadSettings().leaveTime, notifyLeave)
    if (!app.isPackaged) openReport()
  })

  app.on('window-all-closed', () => {})
}
