import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  ElementRef,
  type EmbeddedViewRef,
  inject,
  Injector,
  input,
  model,
  NgZone,
  numberAttribute,
  signal,
  TemplateRef,
  viewChild,
  ViewContainerRef,
  afterNextRender,
} from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_ALERT_CIRCLE, ICON_CHECK, ICON_CIRCLE_CHECK, ICON_LOCK, ICON_SEARCH } from '@lifecorner/angular-ui-kit/icons';
import { closestLang } from '@lifecorner/angular-ui-kit/internal/a11y';
import { raiseToTopLayer, usesTopLayer } from '@lifecorner/angular-ui-kit/internal/overlay';
import { SelectComponent, type SelectOption, type SelectValue } from '@lifecorner/angular-ui-kit/select';
import { type AssignmentActionContext, AssignmentActionDirective } from './assignment-action.directive';
import { type MouseDrag, nearestScroller, trackMouseDrag } from './assignment-drag';
import { AssignmentValueDirective } from './assignment-value.directive';
import { injectFrame } from '@lifecorner/angular-ui-kit/internal/surface';

/** A slot of `lc-assignment` (since 3.65). */
export interface AssignmentSlot {
  /** Identifies the slot in `value` and `invalidSlots`. */
  key: string;
  /** The visible name; it also names the slot's select. */
  label: string;
  /** Shows "Required" behind the label. The page checks it and reports with `invalidSlots`. */
  required?: boolean;
  /** One line under the label. */
  description?: string;
  /** Takes no item: its select is disabled, and it is marked while an item is picked. */
  disabled?: boolean;
  /**
   * Heading above the slots with the same `group` (since 4.0), with "2 of 3 assigned" beside it. The groups
   * stand in the order of their first slot, side by side from 60rem of width.
   */
  group?: string;
}

/** An item of the pool of `lc-assignment` (since 3.65). */
export interface AssignmentItem {
  /** Identifies the item in `value`. */
  key: string;
  /** The visible name. */
  label: string;
  /** Behind the name, for example a sample of the content. */
  sample?: string;
}

/** Which items the pool of `lc-assignment` shows (since 4.0): the ones no slot holds, or all. */
export type AssignmentPoolShows = 'free' | 'all';

/** Slot key → item key, or `null` for an empty slot (since 3.65). */
export type AssignmentValue = Record<string, string | null>;

/** Height of the fields of `lc-assignment` from 1024 px window width (since 3.65). */
export type AssignmentSize = 'sm' | 'md' | 'lg';

/** The built-in texts of `lc-assignment` (since 3.65). `{item}`, `{slot}`, `{from}`, `{previous}`, `{n}` and `{m}` are filled in. */
export interface AssignmentLabels {
  /** Under the pool's heading. */
  poolHint: string;
  /** The hint while an item is picked: `{item}`. */
  poolHintPicked: string;
  /** Instead of the pool's list when there are no items. */
  poolEmpty: string;
  /** Instead of the free items when every item is in a slot (since 4.0). */
  allAssigned: string;
  /** Beside the pool's heading, how many items no slot holds: `{n}` (since 4.0). */
  free: string;
  /** The button that also shows the items in use: `{n}` is the number of all (since 4.0). */
  showAll: string;
  /** The same button while all are shown (since 4.0). */
  showFree: string;
  /** Beside the slots' heading and each group's: `{n}` of `{m}` (since 4.0). */
  assignedCount: string;
  /** Instead of the list when the search finds nothing. */
  searchEmpty: string;
  /** Name and placeholder of the search fields. */
  search: string;
  /** How many slots hold an item: `{n}`. Read after the item's name, which shows a check mark or "2×". */
  used: string;
  /** Behind the label of a required slot; once in the group's heading when all of its slots are required. */
  required: string;
  /** In an empty slot. */
  placeholder: string;
  /** In an empty slot that `invalidSlots` marks with `true` (since 4.1). */
  missing?: string;
  /** On a slot while an item is picked. */
  target: string;
  /** On a filled slot while another item is picked: `{item}` is the one it holds. */
  targetReplace: string;
  /** On a disabled slot. */
  blocked: string;
  /** Name of a slot's × button: `{item}`, `{slot}`. */
  remove: string;
  /** Announced when an item is picked: `{item}`. */
  picked: string;
  /** Announced when a slot is filled: `{item}`, `{slot}`. */
  assigned: string;
  /** Announced when a slot's item is replaced: `{item}`, `{slot}`, `{previous}`. */
  replaced: string;
  /** Announced when an item is dragged from slot to slot: `{item}`, `{from}`, `{slot}`. */
  moved: string;
  /** The same when the slot held another item: `{item}`, `{from}`, `{slot}`, `{previous}`. */
  movedReplaced: string;
  /** Announced when a slot is emptied: `{item}`, `{slot}`. */
  removed: string;
  /** Announced when a pick or a drag ends without a slot. */
  cancelled: string;
}

/** English texts of `lc-assignment`; pass `labels` for another language (since 3.65). */
export const DEFAULT_ASSIGNMENT_LABELS: Readonly<Required<AssignmentLabels>> = {
  poolHint: 'Select an item, then a slot, or drag it with the mouse.',
  poolHintPicked: '{item} selected. Now choose a slot.',
  poolEmpty: 'No items',
  allAssigned: 'All items are assigned.',
  free: '{n} free',
  showAll: 'Show all {n}',
  showFree: 'Show free only',
  assignedCount: '{n} of {m} assigned',
  searchEmpty: 'No matching items',
  search: 'Search items',
  used: 'In use: {n}',
  required: 'Required',
  placeholder: 'Drop or choose an item',
  missing: 'Choose an item',
  target: 'Place here',
  targetReplace: 'Replace {item}',
  blocked: 'Not assignable',
  remove: 'Remove {item} from {slot}',
  picked: '{item} selected. Choose a slot, or press Escape to cancel.',
  assigned: '{item} assigned to {slot}.',
  replaced: '{item} assigned to {slot}. {previous} replaced.',
  moved: '{item} moved from {from} to {slot}.',
  movedReplaced: '{item} moved from {from} to {slot}. {previous} replaced.',
  removed: '{item} removed from {slot}.',
  cancelled: 'Selection cancelled.',
};

/** Where a drag is: over a slot, or over the pool. */
type DropPlace = { slot: string } | 'pool' | null;

interface Drag {
  readonly item: string;
  /** The slot it was taken from; `null` from the pool. */
  readonly from: string | null;
  readonly over: DropPlace;
}

/** Characters of an item's name in the pool's hint. */
const HINT_MAX = 28;

const cut = (text: string, max: number): string => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

const groupOf = (slot: AssignmentSlot): string => slot.group?.trim() ?? '';

const fill = (text: string, values: Record<string, string>): string =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);

let nextId = 0;

/**
 * Assigns the items of a pool to slots (since 3.65), for example the columns of
 * an imported table to the fields of a template. A slot holds one item; an item
 * can fill several slots.
 *
 * Use to pair a pool of items with one slot each, such as table columns to fields. Cards that move between status columns are `lc-kanban-board`.
 *
 * One card (since 4.0): the pool is its head and shows the items no slot holds
 * yet, so it gets shorter with every step; "Show all" brings back the ones in
 * use. Below it stands one row per slot, in groups if the slots have a `group`.
 * An empty slot is a dashed place, a filled one shows its item with the sample.
 *
 * Every result is reached in four ways: choose the item in the slot's list; pick
 * the item (tap, click, Space or Enter) and then a slot; drag it with the mouse
 * onto a slot; or drag from a slot to another one or back to the pool. A picked
 * item marks every slot: a slot that takes it shows "Place here", a disabled one
 * a lock and "Not assignable". Escape cancels.
 *
 * Layout: the pool stays in view (`stickyPool`) with at most 14rem or 40 % of the
 * window's height. The label stands beside its place from 36rem of width, above
 * it in less. There the pool scrolls with the page at enlarged text (from 125 %,
 * since 4.2), and only its list is limited. CSS only, so it holds in prerendered HTML.
 *
 * Accessibility: the pool is a named group with one Tab stop (arrow keys, Home
 * and End move), each slot a select named by the slot, described by the sample,
 * "Required", the description and the error; a `role="status"` region announces
 * every pick, change and cancel. After a pick by keyboard the focus goes on to
 * the next free item. Touch and pen never drag, so the page scrolls as usual.
 * Below 1024 px every target is at least 44 px.
 *
 * Not a form control: read `value`, check it and report errors with
 * `invalidSlots`, as a message or as `true` for a slot that is only empty.
 *
 * Hooks: `--lc-assignment-pool-max-height` (default `min(40dvh, 14rem)`; on a phone,
 * where the items are one row to swipe, as high as its content. A value counts there
 * too, and one lower than that row lays the items over the slots: set such a value for
 * `(pointer: fine)` only), `--lc-assignment-pool-top` (below the header of `lc-app-shell`).
 *
 * @example
 * ```html
 * <lc-assignment
 *   poolLabel="Columns"
 *   slotsLabel="Template fields"
 *   [items]="[{ key: 'title', label: 'Title', sample: 'Order the raised beds' }]"
 *   [slots]="[{ key: 'task', label: 'Task', required: true, group: 'Task' }]"
 *   [(value)]="mapping"
 *   [invalidSlots]="errors"
 * />
 * ```
 */
@Component({
  selector: 'lc-assignment',
  standalone: true,
  imports: [AssignmentValueDirective, ButtonComponent, IconComponent, NgTemplateOutlet, SelectComponent],
  templateUrl: './assignment.component.html',
  styleUrl: './assignment.component.scss',
  viewProviders: [ɵprovideKitIcons([ICON_ALERT_CIRCLE, ICON_CHECK, ICON_CIRCLE_CHECK, ICON_LOCK, ICON_SEARCH])],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.lc-frameless]': '!frame.on()', '[class.lc-on-card]': 'frame.onCard()' },
})
export class AssignmentComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly zone = inject(NgZone);
  private readonly views = inject(ViewContainerRef);
  private readonly overlays = inject(OverlayContainer);

  /**
   * The assignment as a card (since 4.0): hairline and card corners. Not set, it has the
   * frame on the page and none in an `lc-card`, `lc-drawer`, `lc-modal` or
   * `lc-popover`; directly in the body it uses the whole width there.
   * @default true on the page, false on a card
   */
  readonly framed = input<boolean | undefined>(undefined);

  protected readonly frame = injectFrame(this.framed);

  /**
   * The slots to fill, in order.
   * @default []
   */
  readonly slots = input<AssignmentSlot[]>([]);

  /**
   * The items to assign. One item can fill several slots.
   * @default []
   */
  readonly items = input<AssignmentItem[]>([]);

  /**
   * Slot key → item key or `null`. Every change emits a new object. A key that
   * is not in `items` shows an empty slot and is kept in the value until the
   * slot changes.
   * @default {}
   */
  readonly value = model<AssignmentValue>({});

  /**
   * Which items the pool shows (since 4.0, two-way): the ones no slot holds
   * (`'free'`), or all, the ones in use with a check mark. The button in the
   * pool's head switches it. Since 4.1 the list of a slot offers the same items,
   * plus the one it holds.
   * @default 'free'
   */
  readonly poolShows = model<AssignmentPoolShows>('free');

  /**
   * What is wrong per slot key: a message or, since 4.1, `true` for the short text
   * of `labels.missing`. A message stands in the empty place, or below the item the
   * slot holds. `true` is for an empty slot and goes when the slot is filled.
   * @default {}
   */
  readonly invalidSlots = input<Record<string, string | true>>({});

  /**
   * Height of the fields from 1024 px window width: 32, 36 or 44 px.
   * Below it every target is at least 44 px.
   * @default 'md'
   */
  readonly size = input<AssignmentSize>('md');

  /**
   * Number of items from which the pool and the selects offer a search.
   * @default 10
   */
  readonly searchFrom = input(10, { transform: numberAttribute });

  /**
   * Keeps the pool in view while the slots scroll. In less than 36rem of width it
   * scrolls with them at enlarged text (from 125 %), where it would cover them.
   * @default true
   */
  readonly stickyPool = input(true, { transform: booleanAttribute });

  /**
   * Name and heading of the pool.
   * @default 'Items'
   */
  readonly poolLabel = input('Items');

  /**
   * Name and heading of the slots.
   * @default 'Slots'
   */
  readonly slotsLabel = input('Slots');

  /**
   * Built-in texts; missing keys stay English (`DEFAULT_ASSIGNMENT_LABELS`).
   * @default {}
   */
  readonly labels = input<Partial<AssignmentLabels>>({});

  protected readonly action = contentChild(AssignmentActionDirective, { read: TemplateRef });

  protected readonly uid = `lc-assignment-${++nextId}`;

  /** The search text of the pool. */
  protected readonly query = signal('');
  /** The item with the pool's Tab stop, and the slot with the targets' one. */
  private readonly itemStop = signal<string | null>(null);
  private readonly targetStop = signal<string | null>(null);
  private readonly picked = signal<string | null>(null);
  protected readonly drag = signal<Drag | null>(null);
  protected readonly status = signal('');

  private readonly poolElement = viewChild.required<ElementRef<HTMLElement>>('pool');
  private readonly ghost = viewChild.required<TemplateRef<unknown>>('ghost');
  private ghostView: EmbeddedViewRef<unknown> | null = null;
  private running: MouseDrag | null = null;

  protected readonly texts = computed<Required<AssignmentLabels>>(() => {
    const texts = { ...DEFAULT_ASSIGNMENT_LABELS };
    const given = this.labels() ?? {};
    for (const key of Object.keys(texts) as (keyof AssignmentLabels)[]) {
      const text = given[key];
      if (typeof text === 'string' && text.trim() !== '') texts[key] = text;
    }
    return texts;
  });

  private readonly itemsByKey = computed(() => new Map((this.items() ?? []).map((item) => [item.key, item])));

  /** The item that is picked or dragged. */
  protected readonly active = computed(() => this.itemsByKey().get(this.drag()?.item ?? this.picked() ?? '') ?? null);

  protected readonly searchable = computed(() => this.itemsByKey().size > 0 && this.itemsByKey().size >= this.searchFrom());

  private readonly options = computed(() =>
    [...this.itemsByKey().values()].map(({ key, label, sample }) => ({ value: key, label, description: sample }) satisfies SelectOption),
  );

  protected readonly pickedHint = computed(() => {
    const item = this.active();
    return item ? fill(this.texts().poolHintPicked, { item: cut(item.label, HINT_MAX) }) : '';
  });

  /** How many slots hold each item. */
  private readonly uses = computed(() => {
    const uses = new Map<string, number>();
    for (const row of this.rows()) {
      if (row.item) uses.set(row.item.key, (uses.get(row.item.key) ?? 0) + 1);
    }
    return uses;
  });

  /** What the list of each slot offers: the items the pool shows, and the one the slot holds. */
  protected readonly lists = computed(() => {
    const all = this.options();
    const uses = this.uses();
    const shown = this.poolShows() === 'all' ? all : all.filter(({ value }) => !uses.has(value));
    return new Map<string, SelectOption[]>(
      this.rows().map(({ slot, item }) => [
        slot.key,
        item && shown !== all ? all.filter(({ value }) => value === item.key || !uses.has(value)) : shown,
      ]),
    );
  });

  /** The count and the button in the pool's head; nothing without items. */
  protected readonly poolHead = computed(() => {
    const all = this.itemsByKey().size;
    if (!all) return null;
    const free = all - this.uses().size;
    const texts = this.texts();
    return {
      free: fill(texts.free, { n: String(free) }),
      // With nothing in use both views are the same.
      toggle: free === all ? '' : this.poolShows() === 'all' ? texts.showFree : fill(texts.showAll, { n: String(all) }),
    };
  });

  /** The pool's items that match the search, with their use count and state. */
  protected readonly poolItems = computed(() => {
    const query = this.searchable() ? this.query().trim().toLowerCase() : '';
    const uses = this.uses();
    const all = this.poolShows() === 'all';
    const found = [...this.itemsByKey().values()].filter(
      ({ key, label, sample }) =>
        (all || !uses.has(key)) && (!query || label.toLowerCase().includes(query) || !!sample?.toLowerCase().includes(query)),
    );
    const stop = found.some((item) => item.key === this.itemStop()) ? this.itemStop() : (found[0]?.key ?? null);
    const active = this.active()?.key;
    const drag = this.drag();
    return found.map((item) => {
      const count = uses.get(item.key) ?? 0;
      return {
        item,
        count,
        used: count ? fill(this.texts().used, { n: String(count) }) : '',
        picked: item.key === active && !drag?.from,
        dragged: item.key === drag?.item && !drag.from,
        stop: item.key === stop,
      };
    });
  });

  /** Why the pool shows no item. */
  protected readonly poolNone = computed(() => {
    const texts = this.texts();
    if (!this.itemsByKey().size) return { text: texts.poolEmpty, done: false };
    const done = this.poolShows() !== 'all' && this.uses().size === this.itemsByKey().size;
    return { text: done ? texts.allAssigned : texts.searchEmpty, done };
  });

  /** The slots with the item each holds. */
  protected readonly rows = computed(() => {
    const value = this.value() ?? {};
    const texts = this.texts();
    const items = this.itemsByKey();
    const errors = this.invalidSlots() ?? {};
    const slots = this.slots() ?? [];
    const allRequired = (group: string) => slots.every((slot) => slot.required || groupOf(slot) !== group);
    return slots.map((slot, index) => {
      const item = items.get(value[slot.key] ?? '') ?? null;
      const id = `${this.uid}-slot-${index}`;
      const group = groupOf(slot);
      const wrong = errors[slot.key];
      // A filled slot misses nothing, whatever the page still says.
      const missing = wrong === true && !item;
      const error = missing ? texts.missing : typeof wrong === 'string' ? wrong.trim() : '';
      // In a group of required slots only, the group's heading says it once.
      const byGroup = !!slot.required && !!group && allRequired(group);
      const describedBy = [
        item?.sample ? `${id}-sample` : '',
        byGroup ? `${this.uid}-group-${slots.findIndex((other) => groupOf(other) === group)}-required` : '',
        slot.required && !byGroup ? `${id}-required` : '',
        slot.description ? `${id}-description` : '',
        error ? `${id}-error` : '',
      ];
      return {
        slot,
        item,
        id,
        group,
        required: !!slot.required && !byGroup,
        describedBy: describedBy.filter(Boolean).join(' ') || undefined,
        remove: item ? fill(texts.remove, { item: item.label, slot: slot.label }) : '',
        error,
        missing,
        context: { $implicit: slot, item } satisfies AssignmentActionContext,
      };
    });
  });

  /** The rows under their headings, in the order of each group's first slot. */
  protected readonly groups = computed(() => {
    const rows = this.rows();
    const texts = this.texts();
    return [...new Set(rows.map((row) => row.group))].map((label) => {
      const own = rows.filter((row) => row.group === label);
      const filled = own.filter((row) => row.item).length;
      const required = !!label && own.every((row) => row.slot.required);
      return {
        label,
        id: `${this.uid}-group-${rows.indexOf(own[0])}`,
        rows: own,
        count: fill(texts.assignedCount, { n: String(filled), m: String(own.length) }),
        share: own.length ? filled / own.length : 0,
        required,
        // A group that is called "Required" doesn't say it twice.
        shown: required && label.toLowerCase() !== texts.required.trim().toLowerCase(),
      };
    });
  });

  protected readonly grouped = computed(() => this.groups().some((group) => group.label));

  /** What each slot shows while an item is picked or dragged. */
  protected readonly targets = computed(() => {
    const active = this.active();
    if (!active) return null;
    const texts = this.texts();
    const enabled = this.rows().filter((row) => !row.slot.disabled);
    const wanted = enabled.find((row) => row.slot.key === this.targetStop());
    const stop = wanted ?? enabled.find((row) => !row.item) ?? enabled[0];
    const over = this.drag()?.over;
    return new Map(
      enabled.map((row) => [
        row.slot.key,
        {
          text: row.item && row.item.key !== active.key ? fill(texts.targetReplace, { item: row.item.label }) : texts.target,
          stop: row === stop,
          over: !!over && over !== 'pool' && over.slot === row.slot.key,
        },
      ]),
    );
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    // Escape cancels the pick wherever the focus is in the component, or on the page itself
    // (Safari focuses no clicked button). In the capture phase, so no dialog around it closes.
    effect((onCleanup) => {
      if (!this.active()) return;
      const onKey = (event: KeyboardEvent) => {
        const target = event.target as Node | null;
        const mine = !!this.drag() || target === this.document.body || (!!target && this.host.nativeElement.contains(target));
        if (event.key !== 'Escape' || !mine) return;
        event.preventDefault();
        event.stopPropagation();
        this.zone.run(() => this.cancel(true));
      };
      this.document.addEventListener('keydown', onKey, true);
      onCleanup(() => this.document.removeEventListener('keydown', onKey, true));
    });

    // The height of the sticky pool keeps a focused slot below it (`scroll-margin-block-start`).
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const pool = this.poolElement().nativeElement;
      const observer = new ResizeObserver(() =>
        this.host.nativeElement.style.setProperty('--_lc-assignment-pool', `${Math.ceil(pool.getBoundingClientRect().height)}px`),
      );
      observer.observe(pool);
      destroyRef.onDestroy(() => observer.disconnect());
    });

    destroyRef.onDestroy(() => {
      this.running?.destroy();
      this.removeGhost();
    });
  }

  // ── Pool ──────────────────────────────────────────────────────────────────

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.status.set(this.poolItems().length ? '' : this.texts().searchEmpty);
  }

  protected togglePool(): void {
    this.poolShows.set(this.poolShows() === 'all' ? 'free' : 'all');
  }

  protected onItemFocus(key: string): void {
    this.itemStop.set(key);
  }

  protected onItemClick(item: AssignmentItem, event: MouseEvent): void {
    if (this.picked() === item.key) {
      this.cancel(false);
      return;
    }
    this.targetStop.set(null);
    this.picked.set(item.key);
    this.announce(fill(this.texts().picked, { item: item.label }));
    // No pointer (Space, Enter, a screen reader): the next step is choosing the slot.
    if (event.detail === 0) this.focus('.lc-assignment__target[tabindex="0"]');
  }

  /** Arrow keys, Home and End between the items of the pool or between the targets. */
  protected onListKey(event: KeyboardEvent, selector: string): void {
    const all = [...this.host.nativeElement.querySelectorAll<HTMLElement>(selector)];
    const at = all.indexOf(event.currentTarget as HTMLElement);
    let to: number;
    switch (event.key) {
      case 'ArrowDown':
        to = at + 1;
        break;
      case 'ArrowUp':
        to = at - 1;
        break;
      case 'ArrowRight':
        to = this.dir() === 'rtl' ? at - 1 : at + 1;
        break;
      case 'ArrowLeft':
        to = this.dir() === 'rtl' ? at + 1 : at - 1;
        break;
      case 'Home':
        to = 0;
        break;
      case 'End':
        to = all.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    all[Math.min(Math.max(to, 0), all.length - 1)]?.focus();
  }

  // ── Slots ─────────────────────────────────────────────────────────────────

  protected onTargetFocus(key: string): void {
    this.targetStop.set(key);
  }

  protected onTargetClick(slot: AssignmentSlot, event: MouseEvent): void {
    const item = this.active();
    if (!item) return;
    const at = this.poolItems().findIndex((entry) => entry.item.key === item.key);
    this.picked.set(null);
    this.assign(slot, item);
    if (event.detail !== 0) {
      this.focus(this.selectSelector(slot.key), { preventScroll: true });
      return;
    }
    // By keyboard on to the next item: the one just assigned has left the free ones.
    const left = this.poolItems();
    const next = left.find((entry) => entry.item.key === item.key) ?? left[Math.min(at, left.length - 1)];
    this.focus(next ? this.itemSelector(next.item.key) : this.selectSelector(slot.key));
  }

  protected onSelect(slot: AssignmentSlot, value: SelectValue): void {
    const item = this.itemsByKey().get(String(value ?? ''));
    if (item) {
      this.assign(slot, item);
      return;
    }
    // The select is also emptied when the page takes the item out of `items`: the key stays
    // in the value then, like every key without an item.
    if (this.itemsByKey().has((this.value() ?? {})[slot.key] ?? '')) this.empty(slot);
  }

  /** A focused slot control never stays beneath the sticky pool: browsers don't scroll a covered element. */
  protected onSlotsFocus(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    if (!this.stickyPool() || !target.matches(':focus-visible')) return;
    const pool = this.poolElement().nativeElement.getBoundingClientRect();
    const box = target.getBoundingClientRect();
    const beside = box.left >= pool.right || box.right <= pool.left;
    const covered = pool.bottom + 8 - box.top;
    if (beside || covered <= 0) return;
    nearestScroller(this.host.nativeElement.parentElement, this.document)?.scrollBy({ top: -covered, behavior: 'instant' });
  }

  // ── Mouse drag ────────────────────────────────────────────────────────────

  protected onItemPress(item: AssignmentItem, event: PointerEvent): void {
    this.press(item, null, event);
  }

  protected onSlotPress(slot: AssignmentSlot, item: AssignmentItem | null, event: PointerEvent): void {
    const target = event.target as Element;
    if (item && !slot.disabled && !target.closest('.lc-select__icons, .lc-assignment__error, .lc-assignment__target')) this.press(item, slot, event);
  }

  /** Touch and pen never drag, so the page scrolls as usual. */
  private press(item: AssignmentItem, from: AssignmentSlot | null, press: PointerEvent): void {
    if (press.pointerType !== 'mouse' || press.button !== 0) return;
    this.running?.destroy();
    const source = from ? null : (press.currentTarget as HTMLElement).getBoundingClientRect();
    const offset = source ? { x: press.clientX - source.left, y: press.clientY - source.top } : { x: 16, y: 16 };
    this.zone.runOutsideAngular(() => {
      this.running = trackMouseDrag(this.document, press, {
        start: () =>
          this.zone.run(() => {
            this.picked.set(null);
            this.drag.set({ item: item.key, from: from?.key ?? null, over: null });
            this.showGhost(item, source);
            this.announce(fill(this.texts().picked, { item: item.label }));
          }),
        move: (x, y) => {
          this.moveGhost(x - offset.x, y - offset.y);
          const over = this.placeAt(x, y);
          const drag = this.drag();
          if (drag && JSON.stringify(drag.over) !== JSON.stringify(over)) this.zone.run(() => this.drag.set({ ...drag, over }));
        },
        drop: (x, y) => this.zone.run(() => this.drop(item, from, this.placeAt(x, y))),
        cancel: () => this.zone.run(() => this.cancel(false)),
      });
    });
  }

  /** The enabled slot whose field is at the point, or the pool for an item that comes from a slot. */
  private placeAt(x: number, y: number): DropPlace {
    const element = this.document.elementFromPoint(x, y);
    if (!element || !this.host.nativeElement.contains(element)) return null;
    if (element.closest('.lc-assignment__pool')) return this.drag()?.from ? 'pool' : null;
    const slot = element.closest('.lc-assignment__target') && element.closest('[data-slot-key]')?.getAttribute('data-slot-key');
    return slot ? { slot } : null;
  }

  private drop(item: AssignmentItem, from: AssignmentSlot | null, place: DropPlace): void {
    const target = place && place !== 'pool' ? (this.slots().find((slot) => slot.key === place.slot) ?? null) : null;
    if (!place || (place !== 'pool' && !target)) {
      this.cancel(false);
      return;
    }
    this.endDrag();
    if (target) this.assign(target, item, from);
    else if (from) this.empty(from);
    const focused = target ?? from;
    if (focused) this.focus(this.selectSelector(focused.key), { preventScroll: true });
  }

  private endDrag(): void {
    this.drag.set(null);
    this.removeGhost();
  }

  /**
   * A copy of the item under the pointer, in the overlay container: above dialogs, and no box of the page moves.
   * Dialogs stand in the browser's top layer (4.1), so the copy goes there too. It is raised by itself, not as a
   * layer of `TopLayerService`: the toasts follow a layer, and would do so with every drag.
   */
  private showGhost(item: AssignmentItem, box: DOMRect | null): void {
    this.removeGhost();
    this.ghostView = this.views.createEmbeddedView(this.ghost(), {
      item,
      box,
      dir: this.dir(),
      lang: closestLang(this.host.nativeElement),
    });
    const container = this.overlays.getContainerElement();
    for (const node of this.ghostView.rootNodes as Node[]) container.appendChild(node);
    this.ghostView.detectChanges();
    const copy = this.ghostElement();
    if (copy && usesTopLayer()) raiseToTopLayer(copy);
  }

  private ghostElement(): HTMLElement | undefined {
    return (this.ghostView?.rootNodes as Node[] | undefined)?.find((node): node is HTMLElement => node instanceof HTMLElement);
  }

  private moveGhost(x: number, y: number): void {
    const copy = this.ghostElement();
    if (copy) copy.style.transform = `translate(${x}px, ${y}px)`;
  }

  private removeGhost(): void {
    this.ghostView?.destroy();
    this.ghostView = null;
  }

  // ── Changes ───────────────────────────────────────────────────────────────

  private assign(slot: AssignmentSlot, item: AssignmentItem, from: AssignmentSlot | null = null): void {
    const value = this.value() ?? {};
    if (slot.disabled || value[slot.key] === item.key) return;
    const previous = this.itemsByKey().get(value[slot.key] ?? '');
    this.value.set({ ...value, ...(from && { [from.key]: null }), [slot.key]: item.key });
    const texts = this.texts();
    const [plain, replacing] = from ? [texts.moved, texts.movedReplaced] : [texts.assigned, texts.replaced];
    this.announce(
      fill(previous ? replacing : plain, {
        item: item.label,
        slot: slot.label,
        previous: previous?.label ?? '',
        from: from?.label ?? '',
      }),
    );
  }

  private empty(slot: AssignmentSlot): void {
    const value = this.value() ?? {};
    const item = this.itemsByKey().get(value[slot.key] ?? '');
    if (value[slot.key] == null) return;
    this.value.set({ ...value, [slot.key]: null });
    if (item) this.announce(fill(this.texts().removed, { item: item.label, slot: slot.label }));
  }

  /** Ends a pick or a drag without a slot; `byKey` returns the focus to the item. */
  private cancel(byKey: boolean): void {
    const item = this.active();
    const from = this.drag()?.from;
    this.running?.abort();
    this.endDrag();
    this.picked.set(null);
    this.announce(this.texts().cancelled);
    if (from) this.focus(this.selectSelector(from), { preventScroll: true });
    else if (byKey && item) this.focus(this.itemSelector(item.key));
  }

  private announce(text: string): void {
    // The same text twice in a row is no change for a live region.
    this.status.set(text === this.status() ? `${text}\u00a0` : text);
  }

  private readonly quote = (key: string) => key.replace(/["\\]/g, '\\$&');
  private readonly itemSelector = (key: string) => `[data-item-key="${this.quote(key)}"]`;
  private readonly selectSelector = (key: string) => `[data-slot-key="${this.quote(key)}"] .lc-select`;

  private dir(): string {
    return this.document.defaultView?.getComputedStyle(this.host.nativeElement).direction || 'ltr';
  }

  private element(selector: string): HTMLElement | null {
    return this.host.nativeElement.querySelector<HTMLElement>(selector);
  }

  /** After the next render, when the element takes focus again. */
  private focus(selector: string, options?: FocusOptions): void {
    afterNextRender(() => this.element(selector)?.focus(options), { injector: this.injector });
  }
}
