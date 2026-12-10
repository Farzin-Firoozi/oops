import type { KeyMap } from './helper'

// Characters both layouts produce identically (space, digits...) say nothing about the source.
function charsOf(map: KeyMap): Set<string> {
  return new Set(Object.values(map).flat().filter(Boolean))
}

/** Decides which layout the text was typed in by counting characters unique to each. */
export function detectSource(text: string, a: KeyMap, b: KeyMap): 'a' | 'b' {
  const charsA = charsOf(a)
  const charsB = charsOf(b)
  let scoreA = 0
  let scoreB = 0
  for (const ch of text) {
    const inA = charsA.has(ch)
    const inB = charsB.has(ch)
    if (inA && !inB) scoreA++
    if (inB && !inA) scoreB++
  }
  return scoreB > scoreA ? 'b' : 'a'
}

/** Maps every character to the one on the same physical key in the target layout. */
export function convert(text: string, from: KeyMap, to: KeyMap): string {
  const table = new Map<string, string>()
  for (const [code, chars] of Object.entries(from)) {
    const target = to[code]
    if (!target) continue
    chars.forEach((ch, shift) => {
      if (ch && target[shift] && !table.has(ch)) table.set(ch, target[shift])
    })
  }
  return Array.from(text, (ch) => table.get(ch) ?? ch).join('')
}
