import { contextBridge, ipcRenderer } from 'electron'
import type { DaylogApi } from '../shared/types'

const api: DaylogApi = {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  getReport: () => ipcRenderer.invoke('report:get'),
  summarize: (report, force) => ipcRenderer.invoke('report:summarize', report, force),
  algoLoad: () => ipcRenderer.invoke('algo:load'),
  algoSaveCode: (id, code) => ipcRenderer.invoke('algo:save-code', id, code),
  algoRun: (id, code) => ipcRenderer.invoke('algo:run', id, code),
}

contextBridge.exposeInMainWorld('daylog', api)
