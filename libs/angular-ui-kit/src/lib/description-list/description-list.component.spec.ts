import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { join } from 'path';
import {
  DescriptionListComponent,
  DescriptionListItem,
  DescriptionListLayout,
  DescriptionListSeparator,
} from './description-list.component';
import { valuesOf } from '../../testing/css-rules';

@Component({
  standalone: true,
  imports: [DescriptionListComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-description-list
      [items]="items()"
      [layout]="layout()"
      [showLeaders]="leaders()"
      [separator]="separator()"
      [clickable]="clickable()"
      (itemClick)="onItemClick($event)"
    />
  `,
})
class TestHost {
  readonly items = signal<DescriptionListItem[]>([
    { term: 'Repository', value: 'example/project', href: '#', emphasis: 'primary', id: 'repo' },
    { term: 'Access', value: 'Token stored · read only' },
    { term: 'Status', value: 'Maintained', emphasis: 'strong' },
  ]);
  readonly layout = signal<DescriptionListLayout>('rows');
  readonly leaders = signal(false);
  readonly separator = signal<DescriptionListSeparator>('line');
  readonly clickable = signal(false);

  readonly onItemClick = jest.fn<void, [DescriptionListItem]>();
}

describe('DescriptionListComponent', () => {
  let fixture: ComponentFixture<TestHost>;
  let hostElement: HTMLElement;
  let host: TestHost;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    host = fixture.componentInstance;
    hostElement = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('renders one row per item with term and value', () => {
    const terms = Array.from(hostElement.querySelectorAll('.lc-dl__term')).map((el) =>
      el.textContent?.trim(),
    );
    expect(terms).toEqual(['Repository', 'Access', 'Status']);
  });

  it('renders a value as a link when href is provided', () => {
    const link = hostElement.querySelector<HTMLAnchorElement>('.lc-dl__link');
    expect(link?.textContent?.trim()).toBe('example/project');
    expect(link?.getAttribute('href')).toBe('#');
  });

  it('applies the emphasis modifier class to the value', () => {
    const values = hostElement.querySelectorAll('.lc-dl__value');
    expect(values[0].classList).toContain('lc-dl__value--primary');
    expect(values[1].classList).toContain('lc-dl__value--default');
    expect(values[2].classList).toContain('lc-dl__value--strong');
  });

  it('adds the leaders modifier only for the rows layout', () => {
    host.leaders.set(true);
    fixture.detectChanges();
    expect(hostElement.querySelector('.lc-dl')?.classList).toContain('lc-dl--leaders');

    host.layout.set('stacked');
    fixture.detectChanges();
    expect(hostElement.querySelector('.lc-dl')?.classList).not.toContain('lc-dl--leaders');
  });

  it('emits itemClick with the row payload', () => {
    const row = hostElement.querySelector<HTMLElement>('.lc-dl__row');
    row?.click();
    expect(host.onItemClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'repo', term: 'Repository' }),
    );
  });

  it('makes rows keyboard-operable when clickable', () => {
    let row = hostElement.querySelector<HTMLElement>('.lc-dl__row') as HTMLElement;
    expect(row.hasAttribute('tabindex')).toBe(false);
    expect(row.hasAttribute('role')).toBe(false);

    host.clickable.set(true);
    fixture.detectChanges();
    row = hostElement.querySelector<HTMLElement>('.lc-dl__row') as HTMLElement;
    // 3.25: the row keeps the dl group (no role, no tab stop); a
    // native button inside its dd is the keyboard target (was role="button"
    // and tabindex="0" on the row).
    expect(row.hasAttribute('role')).toBe(false);
    expect(row.hasAttribute('tabindex')).toBe(false);
    expect(row.querySelector('dd > button.lc-dl__action')).not.toBeNull();
    expect(row.classList).toContain('lc-dl__row--clickable');

    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    row.dispatchEvent(enter);
    row.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(enter.defaultPrevented).toBe(true);
    expect(host.onItemClick).toHaveBeenCalledTimes(2);
    expect(host.onItemClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'repo' }));

    // Enter on the nested link is the link's own activation, not the row's.
    const link = row.querySelector<HTMLElement>('.lc-dl__link') as HTMLElement;
    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(host.onItemClick).toHaveBeenCalledTimes(2);
  });

  it('renders a muted value suffix when provided', () => {
    host.items.set([{ term: 'Score', value: '78 / 100', valueSuffix: 'good' }]);
    fixture.detectChanges();
    const suffix = hostElement.querySelector('.lc-dl__value-suffix');
    expect(suffix?.textContent?.trim()).toBe('good');
  });

  it('applies the mono emphasis modifier', () => {
    host.items.set([{ term: 'Revision', value: 'a1b2c3d', emphasis: 'mono' }]);
    fixture.detectChanges();
    expect(hostElement.querySelector('.lc-dl__value')?.classList).toContain('lc-dl__value--mono');
  });

  it('applies the separator modifier (default line, then divider / none)', () => {
    expect(hostElement.querySelector('.lc-dl')?.classList).toContain('lc-dl--sep-line');

    host.separator.set('divider');
    fixture.detectChanges();
    expect(hostElement.querySelector('.lc-dl')?.classList).toContain('lc-dl--sep-divider');

    host.separator.set('none');
    fixture.detectChanges();
    expect(hostElement.querySelector('.lc-dl')?.classList).toContain('lc-dl--sep-none');
  });

  describe('long values and machine-readable times', () => {
    it('renders a value with datetime inside <time datetime>', () => {
      host.items.set([
        { term: 'Beigetreten', value: 'heute 18:05', datetime: '2026-10-12T18:05:00+02:00' },
      ]);
      fixture.detectChanges();
      const time = hostElement.querySelector('.lc-dl__value time') as HTMLElement;
      expect(time).toBeTruthy();
      expect(time.getAttribute('datetime')).toBe('2026-10-12T18:05:00+02:00');
      expect(time.textContent?.trim()).toBe('heute 18:05');
    });

    it('renders no <time> without datetime', () => {
      fixture.detectChanges();
      expect(hostElement.querySelector('.lc-dl__value time')).toBeNull();
    });

    it('lets the value shrink and wrap anywhere in the stylesheet', () => {
      const css = compile(join(__dirname, 'description-list.component.scss')).css;
      const start = css.indexOf('.lc-dl__value {');
      const value = css.slice(start, css.indexOf('}', start));
      expect(value).toMatch(/flex:\s*0 1 auto/);
      expect(value).toMatch(/min-width:\s*0/);
      expect(value).toMatch(/overflow-wrap:\s*anywhere/);
    });

    it('`md` has the text size of the page, as a list row and a field beside it (4.2)', () => {
      // `--lc-text`: 14 px in `compact`, 15 px below 1024 px, on touch and in `roomy`; the base size stays at 14 px.
      const file = 'description-list/description-list.component.scss';
      expect(valuesOf(file, '.lc-dl--md')).toEqual({ 'font-size': 'var(--lc-text)' });
      expect(valuesOf(file, '.lc-dl--sm')).toEqual({ 'font-size': 'var(--lc-font-size-xs)' });
    });

    it('resets the browser margin of term and value', () => {
      const css = compile(join(__dirname, 'description-list.component.scss')).css;
      const block = (selector: string) => {
        const start = css.indexOf(`${selector} {`);
        expect(start).toBeGreaterThanOrEqual(0);
        return css.slice(start, css.indexOf('}', start));
      };
      // The user-agent `dd { margin-inline-start: 40px }` must not add space
      // on top of the row gap; `margin: 0` covers all four sides.
      expect(block('.lc-dl__term')).toMatch(/[\s{;]margin:\s*0;/);
      expect(block('.lc-dl__value')).toMatch(/[\s{;]margin:\s*0;/);
    });

    it('keeps the default markup: dl > row > dt, hidden leader, dd (margins are style-only)', () => {
      const dl = hostElement.querySelector('dl') as HTMLElement;
      expect(Array.from(dl.classList).sort()).toEqual([
        'lc-dl',
        'lc-dl--md',
        'lc-dl--rows',
        'lc-dl--sep-line',
      ]);
      const row = dl.querySelector('.lc-dl__row') as HTMLElement;
      expect(row.parentElement).toBe(dl);
      expect(row.getAttribute('role')).toBeNull();
      expect(row.getAttribute('tabindex')).toBeNull();
      const children = Array.from(row.children).map(
        (el) => `${el.tagName.toLowerCase()}.${el.className}${el.getAttribute('aria-hidden') ? '[aria-hidden]' : ''}`,
      );
      expect(children).toEqual([
        'dt.lc-dl__term',
        'span.lc-dl__leader[aria-hidden]',
        'dd.lc-dl__value lc-dl__value--primary',
      ]);
    });
  });
});

