import {
  ChangeDetectionStrategy,
  Component,
  input,
  computed,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { injectFrame } from '@lifecorner/angular-ui-kit/internal/surface';

export type DiffViewMode = 'side-by-side' | 'inline';

interface DiffLine {
  type: 'unchanged' | 'added' | 'removed';
  leftNum: number | null;
  rightNum: number | null;
  content: string;
  /** Set on the first visible line after unshown context: a hunk row is drawn before it. */
  hunkStart?: boolean;
}

/** Edit-script op produced by the line diff (before numbering). */
type DiffOp = readonly [type: DiffLine['type'], lines: readonly string[]];

/**
 * Line diff: common prefix/suffix are peeled off cheaply, the remainder goes
 * through Myers' O((N+M)·D) "bisect" (find where the forward and reverse
 * D-paths meet, split there, recurse) — linear space, no N×M matrix. Two
 * 5 000-line inputs used to allocate ~25M numbers and freeze the tab.
 */
function diffLines(a: readonly string[], b: readonly string[]): DiffOp[] {
  if (a.length === 0 && b.length === 0) return [];
  if (a.length === 0) return [['added', b]];
  if (b.length === 0) return [['removed', a]];

  // Common prefix / suffix.
  let start = 0;
  const maxPrefix = Math.min(a.length, b.length);
  while (start < maxPrefix && a[start] === b[start]) start++;
  let end = 0;
  const maxSuffix = maxPrefix - start;
  while (end < maxSuffix && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;

  const ops: DiffOp[] = [];
  if (start > 0) ops.push(['unchanged', a.slice(0, start)]);
  const midA = a.slice(start, a.length - end);
  const midB = b.slice(start, b.length - end);
  if (midA.length && midB.length) {
    // Disjoint inputs are Myers' worst case (D = N + M); answer them in linear time.
    if (sharesLine(midA, midB)) ops.push(...bisect(midA, midB));
    else ops.push(['removed', midA], ['added', midB]);
  } else if (midA.length) ops.push(['removed', midA]);
  else if (midB.length) ops.push(['added', midB]);
  if (end > 0) ops.push(['unchanged', a.slice(a.length - end)]);
  return ops;
}

function sharesLine(a: readonly string[], b: readonly string[]): boolean {
  const seen = new Set(a);
  return b.some(line => seen.has(line));
}

/** Myers middle-snake bisection (as in diff-match-patch), on line arrays. */
function bisect(a: readonly string[], b: readonly string[]): DiffOp[] {
  const n = a.length;
  const m = b.length;
  const maxD = Math.ceil((n + m) / 2);
  const offset = maxD;
  const size = 2 * maxD;
  const v1 = new Int32Array(size).fill(-1);
  const v2 = new Int32Array(size).fill(-1);
  v1[offset + 1] = 0;
  v2[offset + 1] = 0;
  const delta = n - m;
  // With an odd delta the paths can only overlap on the forward pass.
  const front = delta % 2 !== 0;
  let k1start = 0, k1end = 0, k2start = 0, k2end = 0;

  for (let d = 0; d < maxD; d++) {
    // Forward path.
    for (let k1 = -d + k1start; k1 <= d - k1end; k1 += 2) {
      const k1o = offset + k1;
      let x1 = k1 === -d || (k1 !== d && v1[k1o - 1] < v1[k1o + 1]) ? v1[k1o + 1] : v1[k1o - 1] + 1;
      let y1 = x1 - k1;
      while (x1 < n && y1 < m && a[x1] === b[y1]) { x1++; y1++; }
      v1[k1o] = x1;
      if (x1 > n) k1end += 2;
      else if (y1 > m) k1start += 2;
      else if (front) {
        const k2o = offset + delta - k1;
        if (k2o >= 0 && k2o < size && v2[k2o] !== -1 && x1 >= n - v2[k2o]) {
          return splitAt(a, b, x1, y1);
        }
      }
    }
    // Reverse path.
    for (let k2 = -d + k2start; k2 <= d - k2end; k2 += 2) {
      const k2o = offset + k2;
      let x2 = k2 === -d || (k2 !== d && v2[k2o - 1] < v2[k2o + 1]) ? v2[k2o + 1] : v2[k2o - 1] + 1;
      let y2 = x2 - k2;
      while (x2 < n && y2 < m && a[n - x2 - 1] === b[m - y2 - 1]) { x2++; y2++; }
      v2[k2o] = x2;
      if (x2 > n) k2end += 2;
      else if (y2 > m) k2start += 2;
      else if (!front) {
        const k1o = offset + delta - k2;
        if (k1o >= 0 && k1o < size && v1[k1o] !== -1) {
          const x1 = v1[k1o];
          if (x1 >= n - x2) return splitAt(a, b, x1, offset + x1 - k1o);
        }
      }
    }
  }
  // Nothing in common at all.
  return [['removed', a], ['added', b]];
}

function splitAt(a: readonly string[], b: readonly string[], x: number, y: number): DiffOp[] {
  return [...diffLines(a.slice(0, x), b.slice(0, y)), ...diffLines(a.slice(x), b.slice(y))];
}

/**
 * Compares two texts line by line: added and removed lines are marked by a sign
 * and a tint, side by side or in one column.
 *
 * For one text that is only read, take `lc-code-block`; for lines that stream,
 * `lc-log-viewer`.
 *
 * Features:
 * - Two columns with synchronized scrolling, or `mode="inline"`
 * - Line numbers and a count of added and removed lines
 * - `contextLines` folds the unchanged parts
 * - Above `maxLines` per side a notice stands in place of the diff
 * - Every scrolling part is a named region the keyboard can scroll
 *
 * @example
 * ```html
 * <lc-diff-viewer [oldText]="before()" [newText]="after()" oldLabel="Version 3" newLabel="Version 4" />
 * <lc-diff-viewer mode="inline" [contextLines]="3" [oldText]="before()" [newText]="after()" />
 * ```
 */
@Component({
  selector: 'lc-diff-viewer',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './diff-viewer.component.html',
  styleUrls: ['./diff-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.lc-frameless]': '!frame.on()', '[class.lc-on-card]': 'frame.onCard()' },
})
export class DiffViewerComponent {
  /**
   * The diff as a card (since 4.0): hairline and card corners. Not set, it has the
   * frame on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover`; directly in the body it uses the whole width there.
   * @default true on the page, false on a card
   */
  readonly framed = input<boolean | undefined>(undefined);

  protected readonly frame = injectFrame(this.framed);

  /**
   * The text before the change (required).
   */
  readonly oldText = input.required<string>();
  /**
   * The text after the change (required).
   */
  readonly newText = input.required<string>();
  /**
   * Heading of the old side.
   * @default 'Original'
   */
  readonly oldLabel = input('Original');
  /**
   * Heading of the new side.
   * @default 'Modified'
   */
  readonly newLabel = input('Modified');
  /**
   * `side-by-side` (two columns) or `inline` (one column with the removed and added lines).
   * @default 'side-by-side'
   */
  readonly mode = input<DiffViewMode>('side-by-side');
  /**
   * Show the line numbers of both texts.
   * @default true
   */
  readonly showLineNumbers = input(true);
  /**
   * Unchanged lines to keep around each change; the rest is collapsed. `Infinity` keeps every line.
   * @default Infinity
   */
  readonly contextLines = input(Infinity);

  /**
   * Upper bound (per side, in lines) above which no diff is computed and a
   * "too large" notice is rendered instead — a UI diff of that size is neither
   * readable nor cheap. Raise it deliberately when you know the inputs.
   * @default 20_000
   */
  readonly maxLines = input(20_000);

  /**
   * The notice in place of a diff over `maxLines` (since 4.0). `{old}` and
   * `{new}` are the labels, `{oldLines}` and `{newLines}` their lines, `{max}` the limit.
   * @default 'Diff too large to display ({old}: {oldLines} lines, {new}: {newLines} lines; limit {max} lines per side).'
   */
  readonly tooLargeLabel = input('Diff too large to display ({old}: {oldLines} lines, {new}: {newLines} lines; limit {max} lines per side).');

  /**
   * Accessible name of the scrollable diff (since 3.53). The inline body and
   * each side-by-side pane are named regions (`role="region"`) and tab stops,
   * so the keyboard can scroll long lines sideways (WCAG 2.1.1). Unset or `''`:
   * the inline body is named „{oldLabel} → {newLabel}“ and each pane by its own
   * label. When set, the inline body is named `regionLabel` and each pane
   * „{regionLabel}: {label}“. Use a short, localised name that is unique on the
   * page, such as „Änderung an greet.ts“.
   * @default undefined
   */
  readonly regionLabel = input<string | undefined>(undefined);

  /** The inline body's region name (since 3.53). */
  protected readonly inlineRegionName = computed(
    () => this.regionLabel() || `${this.oldLabel()} → ${this.newLabel()}`,
  );

  /** The old (left) pane's region name (since 3.53). */
  protected readonly oldRegionName = computed(() => this.paneRegionName(this.oldLabel()));

  /** The new (right) pane's region name (since 3.53). */
  protected readonly newRegionName = computed(() => this.paneRegionName(this.newLabel()));

  private readonly oldLines = computed(() => this.oldText().split('\n'));
  private readonly newLines = computed(() => this.newText().split('\n'));
  protected readonly oldLineCount = computed(() => this.oldLines().length);
  protected readonly newLineCount = computed(() => this.newLines().length);

  /** True when either side exceeds `maxLines`; the diff is then skipped. */
  protected readonly tooLarge = computed(
    () => Math.max(this.oldLines().length, this.newLines().length) > this.maxLines(),
  );

  protected readonly tooLargeText = computed(() => {
    const values: Record<string, string | number> = {
      old: this.oldLabel(), oldLines: this.oldLineCount(), new: this.newLabel(), newLines: this.newLineCount(), max: this.maxLines(),
    };
    return this.tooLargeLabel().replace(/\{(\w+)\}/g, (mark, name: string) => `${values[name] ?? mark}`);
  });

  protected readonly diffLines = computed<DiffLine[]>(() => {
    if (this.tooLarge()) return [];
    return this.numberOps(diffLines(this.oldLines(), this.newLines()));
  });

  protected readonly filteredLines = computed(() => {
    const ctx = this.contextLines();
    const lines = this.diffLines();
    if (ctx === Infinity) return lines;

    const changed = new Set<number>();
    lines.forEach((l, i) => { if (l.type !== 'unchanged') changed.add(i); });

    const visible = new Set<number>();
    for (const idx of changed) {
      for (let j = Math.max(0, idx - ctx); j <= Math.min(lines.length - 1, idx + ctx); j++) {
        visible.add(j);
      }
    }

    // A line after a gap of hidden context starts a new hunk.
    return lines
      .map((line, i) => ({ line, i }))
      .filter(({ i }) => visible.has(i))
      .map(({ line, i }) => (i > 0 && !visible.has(i - 1) ? { ...line, hunkStart: true } : line));
  });

  protected readonly sideBySide = computed(() => {
    if (this.mode() !== 'side-by-side') return { left: [], right: [] };

    const lines = this.filteredLines();
    const left: { num: number | null; content: string; type: string }[] = [];
    const right: { num: number | null; content: string; type: string }[] = [];

    for (const line of lines) {
      if (line.hunkStart) {
        // Both panes get the hunk row, so their lines stay level with each other.
        left.push({ num: null, content: '', type: 'hunk' });
        right.push({ num: null, content: '', type: 'hunk' });
      }
      if (line.type === 'unchanged') {
        left.push({ num: line.leftNum, content: line.content, type: 'unchanged' });
        right.push({ num: line.rightNum, content: line.content, type: 'unchanged' });
      } else if (line.type === 'removed') {
        left.push({ num: line.leftNum, content: line.content, type: 'removed' });
        right.push({ num: null, content: '', type: 'empty' });
      } else {
        left.push({ num: null, content: '', type: 'empty' });
        right.push({ num: line.rightNum, content: line.content, type: 'added' });
      }
    }

    return { left, right };
  });

  protected readonly stats = computed(() => {
    let additions = 0;
    let deletions = 0;
    for (const l of this.diffLines()) {
      if (l.type === 'added') additions++;
      else if (l.type === 'removed') deletions++;
    }
    return { additions, deletions };
  });

  /** „{regionLabel}: {label}“, or the pane's own label when `regionLabel` is unset or `''`. */
  private paneRegionName(label: string): string {
    const name = this.regionLabel();
    return name ? `${name}: ${label}` : label;
  }

  /** Expand the edit script into numbered lines (removed before added). */
  private numberOps(ops: readonly DiffOp[]): DiffLine[] {
    const result: DiffLine[] = [];
    let i = 0, j = 0;
    for (const [type, lines] of ops) {
      for (const content of lines) {
        if (type === 'unchanged') result.push({ type, leftNum: ++i, rightNum: ++j, content });
        else if (type === 'removed') result.push({ type, leftNum: ++i, rightNum: null, content });
        else result.push({ type, leftNum: null, rightNum: ++j, content });
      }
    }
    return result;
  }
}
