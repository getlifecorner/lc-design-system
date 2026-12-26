/**
 * The generated accessible names of the charts (since 4.1). Every word in them is an input of the
 * chart; these helpers put them together, the same way everywhere.
 */

/**
 * The start of a generated name: `word (detail): `. Without a detail `word: `, without a word
 * `detail: `, without both nothing, so a chart whose `chartLabel` is empty starts with its data.
 */
export function chartNameStart(word: string, detail = ''): string {
  const start = word && detail ? `${word} (${detail})` : word || detail;
  return start && `${start}: `;
}

/** Fills the marks of a label, such as `{n}`; a mark without a value stays. */
export function fillLabel(label: string, values: Readonly<Record<string, string | number>>): string {
  // The replacement is a function, so a `$` in a formatted amount stays as it is.
  return label.replace(/\{(\w+)\}/g, (mark, key: string) => (key in values ? String(values[key]) : mark));
}

/** The default of `pointsLabel`: `1 point`, `3 points`. */
export function pointsText(count: number): string {
  return `${count} ${count === 1 ? 'point' : 'points'}`;
}
