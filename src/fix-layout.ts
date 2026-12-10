import { Clipboard, getPreferenceValues, getSelectedText, LaunchProps, showHUD, showToast, Toast } from '@raycast/api'

import { convert, detectSource } from './convert'
import { keyMap, listLayouts, selectLayout } from './helper'

type Preferences = { layoutA: string; layoutB: string }
type Arguments = { text?: string }

async function readInput(argText?: string): Promise<string> {
  if (argText?.trim()) return argText
  try {
    const selected = await getSelectedText()
    if (selected.trim()) return selected
  } catch {
    // Nothing selected in the frontmost app: fall back to the clipboard.
  }
  return (await Clipboard.readText()) ?? ''
}

export default async function Command(props: LaunchProps<{ arguments: Arguments }>) {
  const { layoutA, layoutB } = getPreferenceValues<Preferences>()

  try {
    const enabled = listLayouts().map((l) => l.id)
    const missing = [layoutA, layoutB].filter((id) => !enabled.includes(id))
    if (missing.length) {
      throw new Error(`Layout not enabled: ${missing.join(', ')}. Enabled: ${enabled.join(', ')}`)
    }

    const text = await readInput(props.arguments.text)
    if (!text.trim()) {
      await showHUD('Nothing to convert: select text or copy it first')
      return
    }

    const mapA = keyMap(layoutA)
    const mapB = keyMap(layoutB)
    const fromA = detectSource(text, mapA, mapB) === 'a'
    const result = fromA ? convert(text, mapA, mapB) : convert(text, mapB, mapA)
    const target = fromA ? layoutB : layoutA

    await Clipboard.copy(result)
    selectLayout(target)
    await showHUD(`Copied “${result}”, switched keyboard`)
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: 'Layout Fixer failed',
      message: error instanceof Error ? error.message : String(error),
    })
  }
}
