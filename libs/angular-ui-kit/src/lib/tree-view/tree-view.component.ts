import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { readingKey } from '@lifecorner/angular-ui-kit/internal/a11y';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import {
  ICON_BRACES,
  ICON_CHECK,
  ICON_CHEVRON_RIGHT,
  ICON_FILE,
  ICON_FILE_TEXT,
  ICON_FILE_TYPE_PDF,
  ICON_FILE_VECTOR,
  ICON_FOLD_DOWN,
  ICON_FOLD_UP,
  ICON_FOLDER,
  ICON_FOLDER_OPEN,
  ICON_PHOTO,
  ICON_KEY,
  ICON_LOCK,
  ICON_MARKDOWN,
  ICON_SETTINGS,
} from '@lifecorner/angular-ui-kit/icons';
import {
  FILE_FALLBACK_ICON,
  FOLDER_ICON,
  FOLDER_OPEN_ICON,
  resolveFileIcon,
} from './file-icons';
import { injectFrame } from '@lifecorner/angular-ui-kit/internal/surface';

// ── Public types ─────────────────────────────────────────────────────────────

/**
 * Node type. `'file'` and `'folder'` get the built-in file-tree treatment
 * (extension icons, folder open/close icons). Any other string marks a custom
 * domain type: such nodes render a colored type dot (or an explicit `icon`)
 * instead of file icons.
 */
export type TreeNodeType = 'file' | 'folder' | (string & {});

export type TreeNodeStatus =
  | 'default'
  | 'added'
  | 'modified'
  | 'removed'
  | 'muted'
  | 'success'
  | 'busy';

/**
 * A node in the tree. Any node carrying `children` can expand — this covers
 * file trees (folders) as well as arbitrary domain hierarchies.
 */
export interface TreeNode {
  /** Display name, e.g. `app.component.ts` or `src`. */
  name: string;
  /**
   * Node type. Optional — inferred as `folder` when `children` is present,
   * otherwise `file`. May be any string for domain hierarchies.
   */
  type?: TreeNodeType;
  /**
   * Stable identifier. Optional — when omitted, the full path is used,
   * which is stable as long as names are unique among siblings.
   */
  id?: string;
  /** Child nodes. Any node with children can expand / collapse. */
  children?: TreeNode[];
  /**
   * Explicit Tabler icon name. Overrides automatic file-type / folder
   * icon resolution and the custom-type dot. In a file or folder row a glyph
   * that can't be fetched becomes the plain file or folder glyph (since 4.2).
   */
  icon?: string;
  /**
   * Accent color for the node's icon / type dot. Any CSS color, including
   * `var(--…)` token references.
   */
  color?: string;
  /**
   * Text shown at the right of the node: a count (`12`) in tabular figures, or a
   * change word (`M`, `new`) on a soft pill when `status` is `added`, `modified` or `removed`.
   */
  badge?: string;
  /**
   * What happened to the node. `added`, `modified` and `removed` tint its badge
   * with the matching tone; `success` adds a ✓, `busy` a spinner (static under
   * `prefers-reduced-motion`). The status is always also named in the badge or
   * by the tick, never by colour alone.
   */
  status?: TreeNodeStatus;
  /** Whether this node starts expanded. Ignored for nodes without children. */
  expanded?: boolean;
  /** Disable selection / interaction for this node. */
  disabled?: boolean;
}

// ── Internal flattened representation ─────────────────────────────────────────

interface FlatNode {
  id: string;
  name: string;
  type: TreeNodeType;
  depth: number;
  hasChildren: boolean;
  expanded: boolean;
  /** Resolved icon, or `null` for custom-type nodes that render a type dot. */
  icon: string | null;
  /** The plain glyph of a file or folder, for an icon that can't be fetched; `''` for a custom type. */
  fallback: string;
  color?: string;
  badge?: string;
  status: TreeNodeStatus;
  disabled: boolean;
  /** Whether each ancestor level still has following siblings (for guide lines). */
  ancestorHasSibling: boolean[];
  /** Whether this node is the last among its siblings. */
  isLast: boolean;
  /** 1-based position among its siblings (aria-posinset). */
  posInSet: number;
  /** Number of siblings including itself (aria-setsize). */
  setSize: number;
  /** Id of the parent node, `null` for root nodes. */
  parentId: string | null;
}

function nodeType(node: TreeNode): TreeNodeType {
  return node.type ?? (node.children ? 'folder' : 'file');
}

function isExpandable(node: TreeNode): boolean {
  return !!node.children?.length;
}

/**
 * Tree view component for visualizing hierarchies — file / folder trees as
 * well as arbitrary domain object trees with custom node types.
 *
 * Use for a tree of one-name nodes with icons, selection or drop targets; nodes with values in columns are `lc-table` in tree mode.
 *
 * Features:
 * - Recursive rendering from a single `nodes` input; any node with children
 *   can expand / collapse
 * - Automatic file-type icons by extension and well-known file name,
 *   with open / closed folder icons (for `file` / `folder` nodes)
 * - Custom node types: colored type dots or explicit icons via `type`,
 *   `color`, `icon`
 * - Expand / collapse, with expand-all / collapse-all helpers
 * - Two-way bound selection and a `nodeClick` event
 * - Indentation guide lines for readability
 * - Optional per-node status badges (added / modified / removed) and status
 *   indicators (`success` ✓, `busy` spinner)
 * - Keyboard accessible: roving tabindex (one tab stop), Arrow keys / Home /
 *   End move focus, Enter / Space toggle or select, Left / Right collapse /
 *   expand or move to parent / first child
 * - Dark / light theme support via design tokens
 *
 * @example
 * ```html
 * <lc-tree-view [nodes]="projectTree" [(selectedId)]="selected" />
 * ```
 */
@Component({
  selector: 'lc-tree-view',
  standalone: true,
  imports: [IconComponent],
  // Its own glyphs and the inline ones of the built-in file-type map (file-icons.ts).
  viewProviders: [
    ɵprovideKitIcons([
      ICON_BRACES,
      ICON_CHEVRON_RIGHT,
      ICON_CHECK,
      ICON_FILE,
      ICON_FILE_TEXT,
      ICON_KEY,
      ICON_LOCK,
      ICON_SETTINGS,
      ICON_FOLDER,
      ICON_FOLDER_OPEN,
      ICON_FILE_TYPE_PDF,
      ICON_FILE_VECTOR,
      ICON_MARKDOWN,
      ICON_PHOTO,
      ICON_FOLD_DOWN,
      ICON_FOLD_UP,
    ]),
  ],
  templateUrl: './tree-view.component.html',
  styleUrls: ['./tree-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'lc-tree-view', '[class.lc-frameless]': '!frame.on()', '[class.lc-on-card]': 'frame.onCard()' },
})
export class TreeViewComponent {
  /**
   * The tree as a card (since 4.0): hairline and card corners. Not set, it has the
   * frame on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover`; directly in the body it uses the whole width there.
   * @default true on the page, false on a card
   */
  readonly framed = input<boolean | undefined>(undefined);

  protected readonly frame = injectFrame(this.framed);

  /** The root-level nodes of the tree. */
  readonly nodes = input.required<TreeNode[]>();

  /**
   * Id (or path) of the currently selected node (two-way bindable).
   * @default null
   */
  readonly selectedId = model<string | null>(null);

  /**
   * Show indentation guide lines.
   * @default true
   */
  readonly showGuides = input(true);

  /**
   * Show the expand-all / collapse-all toolbar.
   * @default true
   */
  readonly showToolbar = input(true);

  /**
   * Label of the toolbar's expand-all button.
   * @default 'Expand all'
   */
  readonly expandAllLabel = input('Expand all');

  /**
   * Label of the toolbar's collapse-all button.
   * @default 'Collapse all'
   */
  readonly collapseAllLabel = input('Collapse all');

  /**
   * Icon size for node icons: `xs`, `sm` or `md`.
   * @default 'sm'
   */
  readonly iconSize = input<'xs' | 'sm' | 'md'>('sm');

  /**
   * Id of the row that is the current drop place of a drag. Its outline is dashed,
   * the one place in the kit where a dashed line marks a target. Set it from the
   * drag handlers of the consumer; `null` shows no drop place.
   * @default null
   */
  readonly dropTargetId = input<string | null>(null);

  /**
   * Accessible name of a folder's expand toggle.
   * @default 'Expand'
   */
  readonly expandAriaLabel = input('Expand');

  /**
   * Accessible name of a folder's collapse toggle.
   * @default 'Collapse'
   */
  readonly collapseAriaLabel = input('Collapse');

  /** Emitted when a node is clicked / activated. */
  readonly nodeClick = output<TreeNode>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Set of node ids the user has explicitly expanded / collapsed. */
  private readonly expandOverrides = signal<Map<string, boolean>>(new Map());

  /** Id of the node that last had keyboard focus (roving tabindex). */
  private readonly focusedId = signal<string | null>(null);

  /** Flattened, render-ready list of visible nodes. */
  protected readonly visibleNodes = computed<FlatNode[]>(() => {
    const out: FlatNode[] = [];
    const overrides = this.expandOverrides();
    this.flatten(this.nodes(), 0, '', [], overrides, out, null);
    return out;
  });

  /**
   * The single tab stop of the tree: the last focused node if it is still
   * visible, else the selected node, else the first enabled node.
   */
  protected readonly tabStopId = computed<string | null>(() => {
    const nodes = this.visibleNodes();
    const focusable = (id: string | null) =>
      id !== null && nodes.some((n) => n.id === id && !n.disabled);
    const focused = this.focusedId();
    if (focusable(focused)) return focused;
    const selected = this.selectedId();
    if (focusable(selected)) return selected;
    return nodes.find((n) => !n.disabled)?.id ?? null;
  });

  /** A badge that names a change (added, modified, removed) gets a soft tone pill. */
  protected isStatusBadge(status: TreeNodeStatus): boolean {
    return status === 'added' || status === 'modified' || status === 'removed';
  }

  protected onNodeClick(flat: FlatNode): void {
    if (flat.disabled) return;
    if (flat.hasChildren) {
      this.toggle(flat);
    }
    this.selectedId.set(flat.id);
    const original = this.findNode(this.nodes(), '', flat.id);
    if (original) this.nodeClick.emit(original);
  }

  protected onToggleClick(flat: FlatNode, event: Event): void {
    event.stopPropagation();
    if (!flat.disabled) this.toggle(flat);
  }

  protected onFocus(flat: FlatNode): void {
    this.focusedId.set(flat.id);
  }

  protected onKeydown(flat: FlatNode, event: KeyboardEvent): void {
    if (flat.disabled) return;
    const nodes = this.visibleNodes();
    const index = nodes.findIndex((n) => n.id === flat.id);

    switch (readingKey(event)) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.onNodeClick(flat);
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (!flat.hasChildren) return;
        if (!flat.expanded) {
          this.setExpanded(flat.id, true);
        } else {
          // Expanded: move to the first child.
          this.focusIndex(index + 1);
        }
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (flat.hasChildren && flat.expanded) {
          this.setExpanded(flat.id, false);
        } else if (flat.parentId !== null) {
          // Leaf or collapsed node: move to the parent.
          this.focusIndex(nodes.findIndex((n) => n.id === flat.parentId));
        }
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.focusIndex(this.nextEnabled(nodes, index, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusIndex(this.nextEnabled(nodes, index, -1));
        break;
      case 'Home':
        event.preventDefault();
        this.focusIndex(this.nextEnabled(nodes, -1, 1));
        break;
      case 'End':
        event.preventDefault();
        this.focusIndex(this.nextEnabled(nodes, nodes.length, -1));
        break;
    }
  }

  /** Expand every folder in the tree. */
  expandAll(): void {
    this.setAll(true);
  }

  /** Collapse every folder in the tree. */
  collapseAll(): void {
    this.setAll(false);
  }

  protected trackById = (_: number, n: FlatNode): string => n.id;

  // ── internals ──────────────────────────────────────────────────────────────

  /** Index of the next enabled node from `from` in direction `dir`, or -1. */
  private nextEnabled(nodes: FlatNode[], from: number, dir: 1 | -1): number {
    for (let i = from + dir; i >= 0 && i < nodes.length; i += dir) {
      if (!nodes[i].disabled) return i;
    }
    return -1;
  }

  /**
   * Moves keyboard focus to the visible node at `index`. The rows are
   * rendered in `visibleNodes()` order, so the index maps 1:1 to the DOM.
   */
  private focusIndex(index: number): void {
    const nodes = this.visibleNodes();
    if (index < 0 || index >= nodes.length || nodes[index].disabled) return;
    this.focusedId.set(nodes[index].id);
    const items = this.host.nativeElement.querySelectorAll<HTMLElement>('.lc-tree-view__item');
    items[index]?.focus();
  }

  private toggle(flat: FlatNode): void {
    this.setExpanded(flat.id, !flat.expanded);
  }

  private setExpanded(id: string, value: boolean): void {
    this.expandOverrides.update((map) => {
      const next = new Map(map);
      next.set(id, value);
      return next;
    });
  }

  private setAll(value: boolean): void {
    const next = new Map<string, boolean>();
    const walk = (nodes: TreeNode[], parentPath: string): void => {
      for (const node of nodes) {
        const id = node.id ?? `${parentPath}/${node.name}`;
        if (node.children?.length) {
          next.set(id, value);
          walk(node.children, id);
        }
      }
    };
    walk(this.nodes(), '');
    this.expandOverrides.set(next);
  }

  private isExpanded(
    id: string,
    node: TreeNode,
    overrides: Map<string, boolean>,
  ): boolean {
    const override = overrides.get(id);
    if (override !== undefined) return override;
    return node.expanded ?? false;
  }

  private flatten(
    nodes: TreeNode[],
    depth: number,
    parentPath: string,
    ancestorHasSibling: boolean[],
    overrides: Map<string, boolean>,
    out: FlatNode[],
    parentId: string | null,
  ): void {
    nodes.forEach((node, index) => {
      const id = node.id ?? `${parentPath}/${node.name}`;
      const type = nodeType(node);
      const hasChildren = isExpandable(node);
      const expanded = hasChildren && this.isExpanded(id, node, overrides);
      const isLast = index === nodes.length - 1;

      out.push({
        id,
        name: node.name,
        type,
        depth,
        hasChildren,
        expanded,
        icon: this.resolveIcon(node, type, expanded),
        fallback: this.plainIcon(type, expanded),
        color: node.color,
        badge: node.badge,
        status: node.status ?? 'default',
        disabled: node.disabled ?? false,
        ancestorHasSibling,
        isLast,
        posInSet: index + 1,
        setSize: nodes.length,
        parentId,
      });

      if (expanded && node.children) {
        this.flatten(
          node.children,
          depth + 1,
          id,
          [...ancestorHasSibling, !isLast],
          overrides,
          out,
          id,
        );
      }
    });
  }

  private resolveIcon(
    node: TreeNode,
    type: TreeNodeType,
    expanded: boolean,
  ): string | null {
    if (node.icon) return node.icon;
    if (type === 'file' && node.name) return resolveFileIcon(node.name);
    // Custom domain type without explicit icon: render a colored type dot.
    return this.plainIcon(type, expanded) || null;
  }

  /** The glyph every folder or file has, whatever its name; `''` for a custom type. */
  private plainIcon(type: TreeNodeType, expanded: boolean): string {
    if (type === 'folder') return expanded ? FOLDER_OPEN_ICON : FOLDER_ICON;
    return type === 'file' ? FILE_FALLBACK_ICON : '';
  }

  private findNode(
    nodes: TreeNode[],
    parentPath: string,
    targetId: string,
  ): TreeNode | null {
    for (const node of nodes) {
      const id = node.id ?? `${parentPath}/${node.name}`;
      if (id === targetId) return node;
      if (node.children) {
        const found = this.findNode(node.children, id, targetId);
        if (found) return found;
      }
    }
    return null;
  }
}
