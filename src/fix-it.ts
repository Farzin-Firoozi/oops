import {
  Clipboard,
  getPreferenceValues,
  getSelectedText,
  LaunchProps,
  showHUD,
  showToast,
  Toast,
  updateCommandMetadata,
} from '@raycast/api'

import { type LayoutMaps, planRun } from './convert'
import { currentLayout, keyMap, Layout, listLayouts, selectLayout } from './helper'
import { loadLastRun, loadTargets, rememberTarget, saveLastRun } from './state'

type Preferences = { excluded?: string }
type Arguments = { text?: string }

async function readInput(argText?: string): Promise<string> {
  if (argText?.trim()) return argText
  try {
    const selected = await getSelectedText()
    if (selected.trim()) return selected
  } catch {
    // Nothing selected in the frontmost app: use the clipboard instead.
  }
  return (await Clipboard.readText()) ?? ''
}

/** Enabled layouts minus the ones excluded in preferences (matched by id or name, case-insensitive). */
function usableLayouts(excluded = ''): Layout[] {
  const skip = excluded
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  return listLayouts().filter((l) => !skip.includes(l.id.toLowerCase()) && !skip.includes(l.name.toLowerCase()))
}

// Counts code points, so an emoji is never cut in half.
const short = (s: string) => {
  const chars = Array.from(s)
  return chars.length > 20 ? `${chars.slice(0, 20).join('')}…` : s
}

export default async function Command(props: LaunchProps<{ arguments: Arguments }>) {
  const { excluded } = getPreferenceValues<Preferences>()

  try {
    const layouts = usableLayouts(excluded)
    if (layouts.length < 2) {
      throw new Error('Enable at least two keyboard layouts (System Settings → Keyboard → Input Sources).')
    }

    const text = await readInput(props.arguments.text)
    if (!text.trim()) {
      await showHUD('Nothing to convert: select text or copy it first')
      return
    }

    const maps: LayoutMaps[] = layouts.map((l) => ({ id: l.id, map: keyMap(l.id) }))
    const { input, sourceId, order, pick } = planRun({
      text,
      layouts: maps,
      activeId: currentLayout(),
      remembered: await loadTargets(),
      last: await loadLastRun(),
      now: Date.now(),
    })
    if (!pick) {
      await showHUD('Nothing to convert in this text')
      return
    }

    await Clipboard.copy(pick.result)
    selectLayout(pick.id)
    await rememberTarget(sourceId, pick.id)
    await saveLastRun({ input, output: pick.result, sourceId, targetId: pick.id, order, at: Date.now() })

    const nameOf = (id: string) => layouts.find((l) => l.id === id)!.name
    await updateCommandMetadata({
      subtitle: `${short(input)} → ${short(pick.result)} · ${nameOf(sourceId)} → ${nameOf(pick.id)}`,
    })
    await showHUD(`Copied “${short(pick.result)}” · ${nameOf(pick.id)}`)
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: 'Oops failed',
      message: error instanceof Error ? error.message : String(error),
    })
  }
}
