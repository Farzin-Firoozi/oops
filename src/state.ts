import { LocalStorage } from '@raycast/api'

import type { LastRun } from './convert'

const TARGETS_KEY = 'targets'
const LAST_RUN_KEY = 'lastRun'

async function readJSON<T>(key: string, fallback: T): Promise<T> {
  const raw = await LocalStorage.getItem<string>(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    // Corrupt value: start over rather than failing on every run.
    await LocalStorage.removeItem(key)
    return fallback
  }
}

/** Last target chosen for each source layout id. */
export const loadTargets = () => readJSON<Record<string, string>>(TARGETS_KEY, {})

export async function rememberTarget(sourceId: string, targetId: string): Promise<void> {
  const targets = await loadTargets()
  await LocalStorage.setItem(TARGETS_KEY, JSON.stringify({ ...targets, [sourceId]: targetId }))
}

export const loadLastRun = () => readJSON<LastRun | null>(LAST_RUN_KEY, null)
export const saveLastRun = (run: LastRun) => LocalStorage.setItem(LAST_RUN_KEY, JSON.stringify(run))
