import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { app } from 'electron'
import type { Settings } from '../shared/types'

const defaults: Settings = { leaveTime: '18:00', gitRoots: [join(homedir(), 'Desktop')] }

const settingsFile = () => join(app.getPath('userData'), 'settings.json')

export function loadSettings(): Settings {
  try {
    return { ...defaults, ...JSON.parse(readFileSync(settingsFile(), 'utf8')) }
  } catch {
    return { ...defaults }
  }
}

export function saveSettings(next: Settings) {
  mkdirSync(app.getPath('userData'), { recursive: true })
  writeFileSync(settingsFile(), JSON.stringify(next, null, 2))
}
