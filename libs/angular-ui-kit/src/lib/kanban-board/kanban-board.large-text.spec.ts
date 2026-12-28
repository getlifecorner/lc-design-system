import { valuesOf } from '../../testing/css-rules';

const FILE = 'kanban-board/kanban-board.component.scss';
const ENLARGED = /^@container style\(--_lc-text-enlarged: 1px\)$/;

/** The description of a card (since 4.2): two lines at 100 %, all of it with enlarged text. */
describe('KanbanBoardComponent, a card at enlarged text', () => {
  it('ends the description after two lines at 100 % text', () => {
    expect(valuesOf(FILE, '.lc-kanban__card-desc')).toMatchObject({ '-webkit-line-clamp': '2', overflow: 'hidden' });
  });

  it('shows every line of it with enlarged text', () => {
    expect(valuesOf(FILE, '.lc-kanban__card-desc', ENLARGED)).toEqual({ '-webkit-line-clamp': 'none' });
  });
});
