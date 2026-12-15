/**
 * The words of a Markdown message for the chat's live region (3.61, request
 * 085 N-2): a screen reader should speak „IT-Kosten“, not „Raute Raute
 * IT-Kosten“ or the asterisks around bold figures. Line-based and
 * dependency-free (it also runs on the server); it drops the syntax that
 * `lc-markdown` turns into elements and keeps every word, link text, image
 * alt text, code and table cell. Not exported from the entry.
 */
export function markdownToPlainText(markdown: string): string {
  const lines: string[] = [];
  let inFence = false;
  for (const raw of markdown.replace(/\r\n?/g, '\n').split('\n')) {
    // Fenced code: drop the fences, keep the code as it is.
    if (/^\s{0,3}(```|~~~)/.test(raw)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) {
      lines.push(raw);
      continue;
    }
    // Thematic breaks and table delimiter rows carry no words.
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(raw)) continue;
    if (raw.includes('|') && /^[\s|:-]+$/.test(raw) && /-{3}/.test(raw)) continue;
    let line = raw.replace(/^(\s*>\s?)+/, ''); // block quotes
    // Heading marks, with optional closing marks.
    if (/^\s{0,3}#{1,6}\s+/.test(line)) line = line.replace(/^\s{0,3}#{1,6}\s+/, '').replace(/\s+#+\s*$/, '');
    line = line
      .replace(/^\s*[-*+]\s+(\[[ xX]\]\s+)?/, ''); // bullets and task boxes
    // Table rows: cells read as a list.
    if (/^\s*\|.*\|\s*$/.test(line)) {
      line = line
        .trim()
        .replace(/^\||\|$/g, '')
        .split(/(?<!\\)\|/)
        .map((cell) => cell.trim())
        .filter(Boolean)
        .join(', ');
    }
    lines.push(inline(line));
  }
  return lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Inline syntax: images, links, emphasis, strike-through, code spans, escapes. */
function inline(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/g, '$1')
    .replace(/`+([^`]+?)`+/g, '$1')
    .replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '$2')
    .replace(/(?<![\w*])\*(?=\S)(.+?)(?<=\S)\*(?![\w*])/g, '$1')
    .replace(/(?<![\w_])_(?=\S)(.+?)(?<=\S)_(?![\w_])/g, '$1')
    .replace(/~~(?=\S)(.+?)(?<=\S)~~/g, '$1')
    .replace(/\\([\\`*_{}[\]()#+\-.!|>~])/g, '$1');
}
