import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { environment } from '@raycast/api'

import type { KeyMap } from './convert'

export type Layout = { id: string; name: string }

const source = join(environment.assetsPath, 'layout-helper.swift')
const binary = join(environment.supportPath, 'layout-helper')

// Compiles the Swift helper on first use (and again whenever its source changes).
function helperPath(): string {
  const stale = !existsSync(binary) || statSync(binary).mtimeMs < statSync(source).mtimeMs
  if (stale) {
    mkdirSync(environment.supportPath, { recursive: true })
    try {
      execFileSync('/usr/bin/swiftc', ['-O', source, '-o', binary], { stdio: 'pipe' })
    } catch {
      throw new Error('Could not compile the layout helper. Install Xcode Command Line Tools: xcode-select --install')
    }
  }
  return binary
}

// Surfaces the helper's own message (written for people) instead of Node's "Command failed: …" dump.
function run(...args: string[]): string {
  const bin = helperPath() // outside the try: its compile error already says what to do
  try {
    return execFileSync(bin, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  } catch (error) {
    const stderr = String((error as { stderr?: unknown }).stderr ?? '').trim()
    const reason = error instanceof Error ? error.message : String(error)
    throw new Error(stderr || `The keyboard layout helper failed: ${reason}`, { cause: error })
  }
}

export const listLayouts = (): Layout[] => JSON.parse(run('list'))
export const currentLayout = (): string => run('current')
export const selectLayout = (id: string): void => void run('select', id)
export const keyMap = (id: string): KeyMap => JSON.parse(run('map', id))
