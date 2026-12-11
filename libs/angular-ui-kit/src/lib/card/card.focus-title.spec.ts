import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { resolve } from 'path';
import { compile } from 'sass';
import { CardComponent, type CardClickTarget, type CardHeadingLevel } from './card.component';

/**
 * 3.54 (request 075, finance-intelligence designsprache-2 row 1, AC-1/AC-2):
 * `focusTitle()` moves focus to the title's heading (`tabindex="-1"`); a card
 * that is itself the button is focused itself (design D-2). Nothing changes
 * until it is called.
 */
type Mode = 'plain' | 'href' | 'route' | 'heading' | 'collapsible' | 'card';

@Component({
  standalone: true,
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" id="before">Vorher</button>
    <lc-card
      variant="outlined"
      [title]="title()"
      subtitle="Fassung 1 · schreibgeschützt"
      [headingLevel]="level()"
      [href]="mode() === 'href' ? '/staende/2026-10' : undefined"
      [route]="mode() === 'route' ? ['/staende', '2026-10'] : undefined"
      [clickable]="mode() === 'heading' || mode() === 'card'"
      [clickTarget]="clickTarget()"
      [collapsible]="mode() === 'collapsible'"
      [ariaLabel]="ariaLabel()"
      (cardClick)="clicks = clicks + 1"
      (expandedChange)="toggles = toggles + 1"
    >
      <p>Änderungen brauchen eine neue Fassung.</p>
      <button type="button" class="inner">Neue Fassung anlegen</button>
    </lc-card>
  `,
})
class Host {
  readonly card = viewChild.required(CardComponent);
  readonly title = signal<string | undefined>('Monatsstand Oktober 2026 freigegeben');
  readonly level = signal<CardHeadingLevel>(3);
  readonly mode = signal<Mode>('plain');
  readonly ariaLabel = signal<string | undefined>(undefined);
  readonly clickTarget = signal<CardClickTarget>('card');
  clicks = 0;
  toggles = 0;
}

const LEVELS: CardHeadingLevel[] = [2, 3, 4, 5, 6];
const TITLED: Mode[] = ['plain', 'href', 'route', 'heading', 'collapsible'];

describe('CardComponent — focusTitle() (3.54, request 075)', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;
  let navigate: jest.SpyInstance;
  let warn: jest.SpyInstance;
  const el = () => fixture.nativeElement as HTMLElement;
  const heading = () => el().querySelector('.card__title') as HTMLElement | null;
  const tabbables = () =>
    [...el().querySelectorAll<HTMLElement>('a[href], button, [tabindex]:not([tabindex="-1"])')].map(
      (e) => `${e.tagName}.${e.className}`,
    );

  function create(patch: Partial<{ title: string | undefined; level: CardHeadingLevel; mode: Mode; ariaLabel: string }> = {}) {
    TestBed.configureTestingModule({ imports: [Host], providers: [provideRouter([])] });
    navigate = jest.spyOn(TestBed.inject(Router), 'navigateByUrl');
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    if ('title' in patch) host.title.set(patch.title);
    if (patch.level) host.level.set(patch.level);
    if (patch.mode) host.mode.set(patch.mode);
    if (patch.mode === 'heading') host.clickTarget.set('heading');
    if (patch.ariaLabel) host.ariaLabel.set(patch.ariaLabel);
    fixture.detectChanges();
    document.body.appendChild(fixture.nativeElement);
    (el().querySelector('#before') as HTMLElement).focus();
  }

  afterEach(() => {
    (fixture?.nativeElement as HTMLElement | undefined)?.remove();
    fixture?.destroy();
    navigate?.mockRestore();
    warn?.mockRestore();
  });

  it('is public and does nothing until it is called: the heading has no tabindex', () => {
    create();
    expect(typeof host.card().focusTitle).toBe('function');
    expect(heading()?.getAttributeNames().sort()).toEqual(['class']);
    expect(document.activeElement?.id).toBe('before');
  });

  describe('AC-1: focus lands on the heading, each level and title kind', () => {
    for (const mode of TITLED) {
      it.each(LEVELS.map((level) => [level]))(`${mode} title, h%s`, (level) => {
        create({ level, mode });
        const before = tabbables();
        host.card().focusTitle();
        const active = document.activeElement as HTMLElement;
        expect(active).toBe(heading());
        expect(active.tagName).toBe(`H${level}`);
        expect(active.getAttribute('tabindex')).toBe('-1');
        expect(active.textContent?.trim()).toBe('Monatsstand Oktober 2026 freigegeben');
        // AC-2: no new Tab stop; the link, button or toggle inside is not focused or activated.
        expect(tabbables()).toEqual(before);
        expect(active.matches('a, button')).toBe(false);
        expect([host.clicks, host.toggles, navigate.mock.calls.length]).toEqual([0, 0, 0]);
      });
    }

    it('the control inside the heading is the next Tab stop', () => {
      create({ mode: 'href' });
      host.card().focusTitle();
      const order = [...el().querySelectorAll<HTMLElement>('a[href], button, [tabindex]')].filter((e) => e.tabIndex >= 0);
      expect(order[order.indexOf(el().querySelector('a.card__link') as HTMLElement) - 1]?.id).toBe('before');
      expect(heading()?.contains(order[1])).toBe(true);
    });

    it('a collapsed card is focused like an open one', () => {
      create({ mode: 'collapsible' });
      (el().querySelector('.card__toggle') as HTMLButtonElement).click();
      fixture.detectChanges();
      host.toggles = 0;
      host.card().focusTitle();
      expect(document.activeElement).toBe(heading());
      expect(host.toggles).toBe(0);
    });

    it('follows a title that changed after an action (the new heading)', () => {
      create({ level: 2 });
      host.title.set('Monatsstand Oktober 2026');
      host.level.set(4);
      fixture.detectChanges();
      host.card().focusTitle();
      expect(document.activeElement?.tagName).toBe('H4');
      expect(document.activeElement?.textContent?.trim()).toBe('Monatsstand Oktober 2026');
    });
  });

  describe('AC-2: no title, and the card that is the button', () => {
    // 3.60 (request 083, AC-11): the untitled `clickable` row moved to the
    // 3.60 block below: a card that is itself the button is now focused
    // without a title too (the requested change). Plain and link cards keep
    // the 3.54 contract.
    it.each([
      ['plain', {}],
      ['link card', { mode: 'href' as Mode, ariaLabel: 'Monatsstand öffnen' }],
    ])('without a title (%s): no throw, focus stays', (_kind, patch) => {
      create({ title: undefined, ...patch });
      const html = el().innerHTML;
      expect(() => host.card().focusTitle()).not.toThrow();
      expect(document.activeElement?.id).toBe('before');
      expect(el().innerHTML).toBe(html);
    });

    it('clickTarget="card" (role="button"): the card itself is focused, the heading gets no tabindex', () => {
      create({ mode: 'card' });
      const before = tabbables();
      host.card().focusTitle();
      const card = el().querySelector('.card') as HTMLElement;
      expect(card.getAttribute('role')).toBe('button');
      expect(document.activeElement).toBe(card);
      expect(heading()?.hasAttribute('tabindex')).toBe(false);
      expect(tabbables()).toEqual(before);
      expect(host.clicks).toBe(0);
    });

    it('the article keeps its role and name', () => {
      create({ mode: 'plain', ariaLabel: 'Monatsstand' });
      const card = el().querySelector('.card') as HTMLElement;
      const attrs = () => [card.getAttribute('role'), card.getAttribute('aria-label')];
      const before = attrs();
      host.card().focusTitle();
      expect(attrs()).toEqual(before);
      expect(before).toEqual(['article', 'Monatsstand']);
    });
  });

  describe('3.60 (request 083, finance-intelligence cockpit row 1, AC-11): the untitled card that is the button', () => {
    const card = () => el().querySelector('.card') as HTMLElement;

    it.each([
      ['clickTarget="card"', 'card' as CardClickTarget],
      // Without a title, 'heading' renders the card as the button (documented fallback, design D-7).
      ['clickTarget="heading" without a title', 'heading' as CardClickTarget],
    ])('%s: the role="button" card is focused, named by ariaLabel, nothing activated', (_kind, target) => {
      create({ title: undefined, mode: 'card', ariaLabel: 'Kontingent Belege: 3 von 5' });
      host.clickTarget.set(target);
      fixture.detectChanges();
      const before = tabbables();
      host.card().focusTitle();
      expect(card().getAttribute('role')).toBe('button');
      expect(card().getAttribute('aria-label')).toBe('Kontingent Belege: 3 von 5');
      expect(document.activeElement).toBe(card());
      expect(tabbables()).toEqual(before);
      expect([host.clicks, host.toggles, navigate.mock.calls.length]).toEqual([0, 0, 0]);
    });

    it('an untitled card that is not clickable still does nothing', () => {
      create({ title: undefined, mode: 'plain', ariaLabel: 'Kontingent' });
      const html = el().innerHTML;
      host.card().focusTitle();
      expect(document.activeElement?.id).toBe('before');
      expect(el().innerHTML).toBe(html);
    });

    it('a titled card whose target is the heading still focuses the heading (3.54 unchanged)', () => {
      create({ mode: 'heading' });
      host.card().focusTitle();
      expect(document.activeElement).toBe(heading());
      expect(card().getAttribute('role')).toBe('article');
      expect(host.clicks).toBe(0);
    });
  });

  describe('AC-3 / D-3: the ring (SCSS)', () => {
    const css = compile(resolve(__dirname, 'card.component.scss')).css;

    it('is a 2 px primary outline on :focus-visible only, offset 2 px, radius sm (no layout shift)', () => {
      expect(css).toMatch(
        /\n\.card__title:focus-visible \{\s*outline: 2px solid var\(--color-primary-500\);\s*outline-offset: 2px;\s*border-radius: var\(--border-radius-sm\);\s*\}/,
      );
      expect(css).not.toMatch(/\.card__title:focus[ ,{]/);
    });

    it('is Highlight in forced colours', () => {
      expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.card__title:focus-visible \{\s*outline-color: Highlight;\s*\}\s*\}/);
    });
  });
});
