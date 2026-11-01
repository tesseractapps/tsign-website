const isChar = (c: string) => /[0-9A-Za-z]/.test(c)
const chars = (value: string) => [...value].filter(isChar).join('')

/**
 * Applies a display format (e.g. "51 824 753 556") to an input as the user types or pastes,
 * keeping the caret after the same character it was after. Backspacing over an inserted separator
 * deletes the character before it instead, so the separator can't trap the caret.
 */
export function formatInput(
  event: React.FormEvent<HTMLInputElement>,
  format: (value: string) => string,
) {
  const input = event.currentTarget
  const inputType = (event.nativeEvent as InputEvent).inputType
  const previous = input.dataset.formatted ?? ''
  let raw = input.value
  let caret = input.selectionStart ?? raw.length
  let before = chars(raw.slice(0, caret)).length

  if (
    inputType === 'deleteContentBackward' &&
    chars(raw) === chars(previous) &&
    raw.length < previous.length
  ) {
    // Only a separator was removed: remove the character in front of it too.
    let seen = 0
    for (let i = 0; i < raw.length; i++) {
      if (!isChar(raw[i]!)) continue
      seen++
      if (seen === before) {
        raw = raw.slice(0, i) + raw.slice(i + 1)
        before--
        break
      }
    }
  }

  const formatted = format(raw)
  input.value = formatted
  input.dataset.formatted = formatted

  // Put the caret after the same number of characters (separators don't count).
  caret = 0
  for (let seen = 0; caret < formatted.length && seen < before; caret++) {
    if (isChar(formatted[caret]!)) seen++
  }
  // Skip over a separator that now directly follows the caret position when typing forward.
  if (inputType?.startsWith('insert')) {
    while (caret < formatted.length && !isChar(formatted[caret]!) && caret > 0) caret++
  }
  if (document.activeElement === input) input.setSelectionRange(caret, caret)
}
