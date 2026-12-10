# Oops: plan

Fix text typed in the wrong keyboard layout (`sghl ucdcl` → `سلام عزیزم`), copy it and switch the keyboard.
Personal Raycast extension for now: run with `npm run dev`, no store publishing.

Each phase works on its own and ends with one commit pushed to `main`.

## Phase 0: draft (done)

- Swift helper (`assets/layout-helper.swift`, compiled on first run) that lists, reads and switches keyboard layouts.
- Two-layout conversion, copy to clipboard, switch the input source.

## Phase 1: rename and run it for real (done)

- Rename the manifest to Oops (`name: oops`, title "Oops") and the command to "Fix It".
- Run in Raycast and fix what breaks: helper compile on first run, reading the selection in different apps, switching the input source.
- **Done when** `sghl ucdcl` → `سلام عزیزم` is copied and the keyboard switches to Persian, and the reverse works.

## Phase 2: any number of layouts, picked automatically

- Detect the source among all enabled layouts.
- Target: the other layout when exactly 2 are enabled, otherwise the last-used target for that source (LocalStorage).
- Remove the two layout-ID preferences; add an "Excluded layouts" preference.
- **Dynamic subtitle**: after each run, Fix It calls `updateCommandMetadata({ subtitle })` so the root search shows
  the last conversion and direction, e.g. `sghl → سلام · ABC → Persian`. No background interval for now.
- Unit tests for detection and conversion with `node --test`.
- Edge cases: Persian half-space (ZWNJ), punctuation, mixed text, a remembered layout that has since been disabled.
- Open decision: digits (`123` → `۱۲۳`?). Recommendation: keep digits as typed.
- **Done when** tests and lint pass, the subtitle updates after a run, and it still works in Raycast with 2 layouts.

## Phase 3: "Fix It As…" picker

- List command: one row per enabled layout with the converted text as a live preview, recent targets first.
- Enter: copy, switch, remember as the target for this source. ⌘C: copy only.
- Fix It opens the picker when it does not know the target yet.
- **Done when** a target picked in the list is used by Fix It next time.

## Phase 4: polish

- Hotkey setup, clear error messages, short README.

## Later

- Conversion history.
- Subtitle with a background `interval` showing the current layout live.
- Menu-bar layout indicator.
- Publishing to the Raycast Store (must explain how it differs from Retype).
