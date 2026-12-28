import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { resolve } from 'path';
import { compile } from 'sass';
import { BarListComponent, type BarListItem, type BarListLinkClickEvent } from './bar-list.component';

const tasks: readonly BarListItem[] = [
  { label: 'Open', value: 20 },
  { id: 'progress', label: 'In progress', value: 40, accent: 4 },
  { label: 'Done', value: 1, color: 'var(--lc-tone-success)' },
  { label: 'Blocked', value: 0 },
];

@Component({
  imports: [BarListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h2 id="title">Status</h2><lc-bar-list ariaLabelledBy="title" ariaLabel="Unused" [items]="items" [selectable]="true" [(selected)]="selected" />`,
})
class FilterHostComponent {
  readonly items = tasks;
  readonly selected = signal<readonly string[]>(['progress']);
}

describe('BarListComponent', () => {
  const render = (inputs: Record<string, unknown> = {}) => {
    const fixture = TestBed.createComponent(BarListComponent);
    for (const [name, value] of Object.entries({ items: tasks, ...inputs })) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return { el: fixture.nativeElement as HTMLElement, component: fixture.componentInstance };
  };
  const widths = (el: HTMLElement) => Array.from(el.querySelectorAll('.lc-bar-list__track')).map((track) => track.querySelector<HTMLElement>('.lc-bar-list__bar')?.style.inlineSize ?? null);
  // The name and the number are separate cells of the grid, so they are read as two parts.
  const texts = (el: HTMLElement) => Array.from(el.querySelectorAll('.lc-bar-list__row')).map((row) => Array.from(row.querySelectorAll('.lc-bar-list__name, .lc-bar-list__value')).map((cell) => cell.textContent).join(' '));

  it('lists the names and numbers as plain rows by default', () => {
    const { el } = render({ ariaLabel: 'Tasks by status' });
    const list = el.querySelector('ul');
    expect([list?.getAttribute('role'), list?.getAttribute('aria-label')]).toEqual(['list', 'Tasks by status']);
    expect(texts(el)).toEqual(['Open 20', 'In progress 40', 'Done 1', 'Blocked 0']);
    expect(el.querySelector('a, button, [data-label]')).toBeNull();
    expect(Array.from(el.querySelectorAll('.lc-bar-list__track')).every((track) => track.getAttribute('aria-hidden') === 'true')).toBe(true);
  });

  it('scales the bars to the largest value or to max, and draws none for 0', () => {
    expect(widths(render().el)).toEqual(['50%', '100%', '2.5%', null]);
    expect(widths(render({ max: 80 }).el)).toEqual(['25%', '50%', '1.25%', null]);
    expect(widths(render({ max: 10 }).el)).toEqual(['100%', '100%', '10%', null]);
    expect(widths(render({ items: [{ label: 'A', value: 0 }, { label: 'B', value: -4 }, { label: 'C', value: Number.NaN }] }).el)).toEqual([null, null, null]);
    expect(render({ items: [] }).el.querySelector('ul')).toBeNull();
  });

  it('takes the colour from the row, else its accent, else the accent of the list', () => {
    const colors = Array.from(render({ accent: 2 }).el.querySelectorAll<HTMLElement>('.lc-bar-list__bar')).map((bar) => bar.style.getPropertyValue('--_lc-bar-list-color'));
    expect(colors).toEqual(['var(--lc-area-2)', 'var(--lc-area-4)', 'var(--lc-tone-success)']);
  });

  it('formats the numbers and reads another text aloud', () => {
    const { el } = render({
      items: [{ label: 'Planning', value: 5120.5 }, { label: 'Garden care', value: 1, valueText: 'one' }],
      formatValue: (value: number) => value.toFixed(2),
      valueAriaLabel: (value: number) => (value === 1 ? '1 task' : `${value} tasks`),
    });
    expect(Array.from(el.querySelectorAll('.lc-bar-list__value > [aria-hidden]')).map((n) => n.textContent)).toEqual(['5120.50', 'one']);
    expect(Array.from(el.querySelectorAll('.lc-bar-list__spoken')).map((n) => n.textContent)).toEqual(['5120.5 tasks', '1 task']);
  });

  it('toggles rows as a filter, by id or label', () => {
    const fixture = TestBed.createComponent(FilterHostComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const group = el.querySelector('[role=group]');
    expect([group?.getAttribute('aria-labelledby'), group?.hasAttribute('aria-label')]).toEqual(['title', false]);
    const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('button'));
    const pressed = () => buttons.map((b) => b.getAttribute('aria-pressed'));
    expect(pressed()).toEqual(['false', 'true', 'false', 'false']);
    expect(buttons.every((b) => b.type === 'button')).toBe(true);

    buttons[0].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['progress', 'Open']);
    expect(pressed()).toEqual(['true', 'true', 'false', 'false']);
    buttons[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected()).toEqual(['Open']);
    expect(pressed()).toEqual(['true', 'false', 'false', 'false']);
  });

  it('links a row by href and hands plain clicks to the app', () => {
    const { el, component } = render({ items: [{ label: 'Open', value: 20, href: '/tasks?status=open' }, { label: 'Done', value: 1 }] });
    const clicks: BarListLinkClickEvent[] = [];
    component.linkClick.subscribe((click) => {
      click.event.preventDefault();
      clicks.push(click);
    });
    const link = el.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/tasks?status=open');
    expect(el.querySelectorAll('li')).toHaveLength(2);
    link?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(clicks.map(({ item }) => item.label)).toEqual(['Open']);

    const stay = (event: Event) => event.preventDefault();
    el.addEventListener('click', stay);
    link?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true }));
    expect(clicks).toHaveLength(1);
  });

  it('links a row by route through the router', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const { el } = render({ items: [{ label: 'Open', value: 20, route: ['/tasks', 'open'], queryParams: { lead: 'ben' } }] });
    expect(el.querySelector('a')?.getAttribute('href')).toBe('/tasks/open?lead=ben');
  });

  it('ignores links while the rows are buttons', () => {
    const { el } = render({ selectable: true, items: [{ label: 'Open', value: 20, href: '/tasks' }] });
    expect(el.querySelector('a')).toBeNull();
    expect(el.querySelectorAll('button')).toHaveLength(1);
  });

  it('writes a description under the name and hides the bars without showBars', () => {
    const { el } = render({ items: [{ label: 'Site visit', description: 'Measuring', value: 3 }], showBars: false });
    expect(el.querySelector('.lc-bar-list__description')?.textContent).toBe('Measuring');
    expect(el.querySelector('.lc-bar-list__track')).toBeNull();
    expect(el.querySelector('.lc-bar-list__rows--plain')).not.toBeNull();
  });

  it('switches to the stacked layout by its input', () => {
    expect(render().el.querySelector('.lc-bar-list__rows--stacked')).toBeNull();
    expect(render({ layout: 'stacked' }).el.querySelector('.lc-bar-list__rows--stacked')).not.toBeNull();
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'bar-list.component.scss')).css;

    it('shares the columns between the rows, with hooks for the names and the height', () => {
      expect(css).toMatch(/grid-template-columns: var\(--lc-bar-list-label-width, fit-content\(40%\)\) minmax\(0, 1fr\) minmax\(30px, auto\);/);
      expect(css).toMatch(/grid-template-columns: subgrid;/);
      expect(css).toMatch(/min-block-size: var\(--lc-bar-list-row-height, 24px\);/);
      expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    });

    it('stacks the bar under the name and the number in the stacked layout', () => {
      expect(css).toMatch(/\.lc-bar-list__rows--stacked \{\s*grid-template-columns: minmax\(0, 1fr\) auto;/);
      expect(css).toMatch(/__track \{\s*grid-column: 1\/-1;\s*grid-row: 2;/);
    });

    it('is 44 px high for touch and below 1024 px, whatever the hook says', () => {
      const touch = css.slice(css.indexOf('@media (max-width: 1023.98px), (pointer: coarse)'));
      expect(touch).toMatch(/__row \{\s*min-block-size: max\(44px, var\(--lc-bar-list-row-height, 44px\)\);/);
    });

    it('hyphenates a name, an English one with a capital letter at enlarged text only', () => {
      expect(css).toMatch(/__label \{[^}]*overflow-wrap: break-word;\s*hyphens: auto;\s*hyphenate-limit-chars: var\(--_lc-hyphenate-limit, inherit\);/);
      expect(css.match(/::first-letter/g)).toHaveLength(1);
      expect(css).toMatch(/@container style\(--_lc-text-enlarged: 1px\) \{\s*\.lc-bar-list__label:lang\(en\)::first-letter \{\s*color: inherit;/);
    });

    it('keeps the bars and the pressed row in forced colours', () => {
      const forced = css.slice(css.indexOf('@media (forced-colors: active)'));
      expect(forced).toMatch(/__bar \{\s*forced-color-adjust: none;\s*background-color: CanvasText;/);
      expect(forced).toMatch(/\[aria-pressed=true\] \{\s*outline: 1px solid Highlight;/);
    });
  });
});
