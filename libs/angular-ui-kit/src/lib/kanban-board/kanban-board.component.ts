import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  linkedSignal,
  signal,
  output,
} from '@angular/core';
import { readingKey } from '@lifecorner/angular-ui-kit/internal/a11y';
import { AvatarComponent, type AvatarColor } from '@lifecorner/angular-ui-kit/avatar';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_ARROW_DOWN, ICON_ARROW_UP, ICON_EXCLAMATION_CIRCLE, ICON_MINUS } from '@lifecorner/angular-ui-kit/icons';

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  labels?: KanbanLabel[];
  /** Who works on the card. Since 4.0 an avatar with the initials stands before the name. */
  assignee?: string;
  /** Colour of the person's avatar, for example `member-3` (since 4.0). @default 'default' */
  assigneeColor?: AvatarColor;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface KanbanLabel {
  text: string;
  color?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
  color?: string;
  limit?: number;
}

export interface KanbanMoveEvent {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  toIndex: number;
}

/**
 * Board of columns with cards that move by drag and drop or by keyboard.
 *
 * Use for cards that move between status columns by drag and drop or keyboard; pairing items with one slot each is `lc-assignment`.
 *
 * Since 4.0 the columns share the width of the board. The hook
 * `--lc-kanban-column-width` (default `280px`) is the width a column keeps
 * before the board scrolls sideways.
 */
@Component({
  selector: 'lc-kanban-board',
  standalone: true,
  imports: [AvatarComponent, IconComponent],
  viewProviders: [ɵprovideKitIcons([ICON_EXCLAMATION_CIRCLE, ICON_ARROW_UP, ICON_ARROW_DOWN, ICON_MINUS])],
  templateUrl: './kanban-board.component.html',
  styleUrls: ['./kanban-board.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KanbanBoardComponent {
  /**
   * The columns, each with its cards and an optional WIP `limit`.
   */
  readonly columns = input.required<KanbanColumn[]>();
  /**
   * Show the number of cards in each column header.
   * @default true
   */
  readonly showCardCount = input(true);
  /**
   * Show the WIP limit of a column and mark a column over its limit.
   * @default true
   */
  readonly showWipLimit = input(true);
  /**
   * Cards cannot be moved: no drag and no Alt+arrow keys, and they are not draggable.
   * @default false
   */
  readonly readonly = input(false);

  /**
   * Placeholder text of an empty column.
   * @default 'Drop here'
   */
  readonly emptyColumnLabel = input('Drop here');

  /**
   * Accessible name prefix of a card's priority marker, followed by the priority.
   * @default 'Priority:'
   */
  readonly priorityAriaLabel = input('Priority:');

  /**
   * The word of each priority, shown beside its icon (since 4.0). Translate it
   * with the locale of the page.
   * @default { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' }
   */
  readonly priorityLabels = input<Record<'low' | 'medium' | 'high' | 'urgent', string>>({
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    urgent: 'Urgent',
  });

  readonly cardMove = output<KanbanMoveEvent>();
  readonly cardClick = output<{ card: KanbanCard; columnId: string }>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  /**
   * Local working copy of the columns. Re-seeded from the `columns` input
   * whenever the parent provides a new value, while drops / keyboard moves
   * update it locally without waiting for the parent to echo the change back.
   */
  protected internalColumns = linkedSignal<KanbanColumn[]>(() => this.columns());
  protected draggedCard = signal<{ card: KanbanCard; columnId: string } | null>(null);
  protected dropTargetColumn = signal<string | null>(null);
  protected dropTargetIndex = signal<number>(-1);

  protected readonly displayColumns = this.internalColumns.asReadonly();

  protected isOverLimit(col: KanbanColumn): boolean {
    return !!col.limit && col.cards.length > col.limit;
  }

  protected getPriorityIcon(priority?: string): string {
    switch (priority) {
      case 'urgent': return 'exclamation-circle';
      case 'high': return 'arrow-up';
      case 'medium': return 'minus';
      case 'low': return 'arrow-down';
      default: return '';
    }
  }

  protected getPriorityColor(priority?: string): string {
    switch (priority) {
      // The icon beside the word: 3:1 on the card in both themes.
      case 'urgent': return 'var(--lc-signal-danger)';
      case 'high': return 'var(--lc-signal-warning)';
      case 'medium': return 'var(--lc-signal-info)';
      case 'low': return 'var(--lc-signal-success)';
      default: return '';
    }
  }

  protected onDragStart(event: DragEvent, card: KanbanCard, columnId: string): void {
    if (this.readonly()) { event.preventDefault(); return; }
    this.draggedCard.set({ card, columnId });
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', card.id);
    }
  }

  protected onDragOver(event: DragEvent, columnId: string, index: number): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dropTargetColumn.set(columnId);
    this.dropTargetIndex.set(index);
  }

  protected onDragOverColumn(event: DragEvent, columnId: string): void {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dropTargetColumn.set(columnId);
  }

  protected onDragLeave(): void {
    this.dropTargetColumn.set(null);
    this.dropTargetIndex.set(-1);
  }

  protected onDrop(event: DragEvent, toColumnId: string, toIndex?: number): void {
    event.preventDefault();
    const dragged = this.draggedCard();
    if (!dragged) return;

    this.moveCard(dragged.card.id, dragged.columnId, toColumnId, toIndex);
    this.draggedCard.set(null);
    this.dropTargetColumn.set(null);
    this.dropTargetIndex.set(-1);
  }

  /**
   * Keyboard alternative to drag & drop: Enter / Space activate the card,
   * Alt+ArrowLeft / Alt+ArrowRight move it to the neighbouring column,
   * Alt+ArrowUp / Alt+ArrowDown reorder it within its column. Moves are
   * suppressed in readonly mode, exactly like drag & drop.
   */
  protected onCardKeydown(event: KeyboardEvent, card: KanbanCard, columnId: string): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onCardClick(card, columnId);
      return;
    }
    if (!event.altKey || this.readonly()) return;

    const cols = this.displayColumns();
    const colIdx = cols.findIndex(c => c.id === columnId);
    if (colIdx < 0) return;
    const cardIdx = cols[colIdx].cards.findIndex(c => c.id === card.id);
    if (cardIdx < 0) return;

    let toColumnId: string | undefined;
    let toIndex: number | undefined;
    switch (readingKey(event)) {
      case 'ArrowLeft':
        if (colIdx > 0) { toColumnId = cols[colIdx - 1].id; toIndex = cols[colIdx - 1].cards.length; }
        break;
      case 'ArrowRight':
        if (colIdx < cols.length - 1) { toColumnId = cols[colIdx + 1].id; toIndex = cols[colIdx + 1].cards.length; }
        break;
      case 'ArrowUp':
        if (cardIdx > 0) { toColumnId = columnId; toIndex = cardIdx - 1; }
        break;
      case 'ArrowDown':
        if (cardIdx < cols[colIdx].cards.length - 1) { toColumnId = columnId; toIndex = cardIdx + 1; }
        break;
      default:
        return;
    }
    event.preventDefault();
    if (toColumnId === undefined) return;

    this.moveCard(card.id, columnId, toColumnId, toIndex);
    // The card element is re-created inside the target column's @for block,
    // so keyboard focus has to be restored explicitly after the next render.
    afterNextRender(
      () => {
        const cards = this.host.nativeElement.querySelectorAll<HTMLElement>('.lc-kanban__card');
        Array.from(cards).find(el => el.dataset['cardId'] === card.id)?.focus();
      },
      { injector: this.injector },
    );
  }

  /** Moves a card between / within columns and emits `cardMove`. */
  private moveCard(cardId: string, fromColumnId: string, toColumnId: string, toIndex?: number): void {
    const cols = this.displayColumns().map(c => ({ ...c, cards: [...c.cards] }));
    const fromCol = cols.find(c => c.id === fromColumnId);
    const toCol = cols.find(c => c.id === toColumnId);
    if (!fromCol || !toCol) return;

    const cardIdx = fromCol.cards.findIndex(c => c.id === cardId);
    if (cardIdx < 0) return;

    const [card] = fromCol.cards.splice(cardIdx, 1);
    const insertIdx = toIndex ?? toCol.cards.length;
    toCol.cards.splice(insertIdx, 0, card);

    this.internalColumns.set(cols);

    this.cardMove.emit({
      cardId: card.id,
      fromColumnId,
      toColumnId,
      toIndex: insertIdx,
    });
  }

  protected onDragEnd(): void {
    this.draggedCard.set(null);
    this.dropTargetColumn.set(null);
    this.dropTargetIndex.set(-1);
  }

  protected onCardClick(card: KanbanCard, columnId: string): void {
    this.cardClick.emit({ card, columnId });
  }

}
