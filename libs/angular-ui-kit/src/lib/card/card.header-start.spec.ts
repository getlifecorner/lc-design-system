import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { audit, computedName, installFakeCanvas, violations } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';
import { CardComponent } from './card.component';

/**
 * 4.1: `[card-header-start]` takes a small picture before the title, where the
 * built-in `icon` stands, and replaces it. The default markup of a card without
 * one is pinned in `card.collapsible.spec.ts` and `card.link.spec.ts`; that the
 * picture belongs to the click area is measured on the story *Header Start*.
 */
@Component({
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-card
      lang="de"
      [headingLevel]="2"
      [title]="title()"
      [icon]="icon()"
      [collapsible]="mode() === 'collapsible'"
      [href]="mode() === 'link' ? '#bewaesserung' : undefined"
      (expandedChange)="toggles = toggles + 1"
    >
      @if (picture()) {
        <span card-header-start class="picture"><button type="button" class="own" aria-label="Bild ändern" (click)="own = own + 1">B</button></span>
      }
      <p>Zone 1 lief 12 Minuten.</p>
    </lc-card>
  `,
})
class HostComponent {
  readonly title = signal<string | undefined>('Bewässerung');
  readonly icon = signal<string | undefined>(undefined);
  readonly picture = signal(true);
  readonly mode = signal<'plain' | 'collapsible' | 'link'>('plain');
  toggles = 0;
  own = 0;
}

describe('lc-card [card-header-start] (4.1)', () => {
  function render(patch: (host: HostComponent) => void = () => undefined) {
    const fixture = TestBed.createComponent(HostComponent);
    patch(fixture.componentInstance);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, host: fixture.componentInstance, root, start: () => root.querySelector('.card__header-start') as HTMLElement };
  }
  const SHEET = 'card/card.component.scss';

  it('stands first in the head, before the title', () => {
    const { root, start } = render();
    const head = root.querySelector('.card__header') as HTMLElement;
    expect(head.firstElementChild).toBe(start());
    expect(start().querySelector('.picture')).not.toBeNull();
    expect(start().nextElementSibling?.className).toBe('card__header-left');
    // A word break: the text of the picture and the title don't run together.
    expect((head.textContent ?? '').replace(/\s+/g, ' ').trim()).toBe('B Bewässerung');
  });

  it('without a picture its box is empty and hidden, also after an @if removed it', () => {
    const { fixture, host, start } = render();
    host.picture.set(false);
    fixture.detectChanges();
    expect(start().childElementCount).toBe(0);
    expect(start().textContent).toBe('');
    expect(start().matches(':empty')).toBe(true);
    expect(valuesOf(SHEET, '.card__header-start:empty')).toEqual({ display: 'none' });
  });

  it('replaces the built-in icon', () => {
    const { root, start } = render((host) => host.icon.set('droplet'));
    expect(start().nextElementSibling).toBe(root.querySelector('.card__icon'));
    expect(valuesOf(SHEET, '.card__header-start:not(:empty) + .card__icon')).toEqual({ display: 'none' });
  });

  it('shows only with a title, as the icon does', () => {
    expect(render((host) => host.title.set(undefined)).root.querySelector('.picture')).toBeNull();
  });

  it('keeps its size: the title takes the room', () => {
    expect(valuesOf(SHEET, '.card__header-start')).toEqual({ flex: 'none', display: 'flex', 'align-items': 'center' });
  });

  it('in a collapsible card the toggle keeps its name, and a button in the slot does only its own click', () => {
    const { host, root, start } = render((h) => h.mode.set('collapsible'));
    const toggle = root.querySelector('.card__toggle') as HTMLButtonElement;
    expect(toggle.contains(start())).toBe(false);
    expect(start().closest('button, a')).toBeNull();
    expect(computedName(root, toggle)).toBe('Bewässerung');
    (root.querySelector('.own') as HTMLButtonElement).click();
    expect([host.own, host.toggles]).toEqual([1, 0]);
    toggle.click();
    expect([host.own, host.toggles]).toEqual([1, 1]);
    // It stands above the toggle's hit area, which covers the whole head.
    expect(
      valuesOf(
        SHEET,
        ':host ::ng-deep :where(.card-collapsible > .card__header > .card__header-start :is(a[href], button, input, select, textarea, summary, [tabindex]))',
      ),
    ).toEqual({ position: 'relative', 'z-index': '2' });
  });

  it('in a link card the link keeps its name and doesn\'t hold the button', () => {
    const { root, start } = render((host) => host.mode.set('link'));
    const link = root.querySelector('a.card__link') as HTMLAnchorElement;
    expect(link.textContent).toBe('Bewässerung');
    expect(link.contains(start())).toBe(false);
  });

  describe('axe', () => {
    let restoreCanvas: () => void;
    beforeAll(() => (restoreCanvas = installFakeCanvas()));
    afterAll(() => restoreCanvas());

    it.each(['plain', 'collapsible', 'link'] as const)('finds nothing on a %s card with a picture', async (mode) => {
      const { root } = render((host) => host.mode.set(mode));
      expect(violations(await audit(root))).toEqual([]);
    });
  });
});
