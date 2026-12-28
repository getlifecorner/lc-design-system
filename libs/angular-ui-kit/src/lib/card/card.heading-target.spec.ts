import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { compile } from 'sass';
import { join } from 'path';
import { CardClickTarget, CardComponent, CardHeaderSize } from './card.component';
import { audit, violations } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';

/**
 * 3.44: `clickTarget="heading"` and `truncateTitle` (AC-12 tile tokens, AC-13
 * divider hook and body-less head, AC-14 `headerSize`).
 */
@Component({
  standalone: true,
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>Übersicht</h2>
    <lc-card
      [title]="title()"
      [clickable]="clickable()"
      [clickTarget]="clickTarget()"
      [truncateTitle]="truncate()"
      [headerSize]="headerSize()"
      [ariaLabel]="ariaLabel()"
      badge="Neu"
      (clicked)="clicks = clicks + 1"
    >
      <p class="body">Stand 17. November</p>
      <button type="button" class="action">Aktion</button>
    </lc-card>
  `,
})
class HostComponent {
  readonly title = signal<string | undefined>('Rechnungsübersicht Januar bis Dezember');
  readonly clickable = signal(true);
  readonly clickTarget = signal<CardClickTarget>('card');
  readonly truncate = signal(false);
  readonly headerSize = signal<CardHeaderSize>('md');
  readonly ariaLabel = signal<string | undefined>(undefined);
  clicks = 0;
}

describe('lc-card 3.44', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
  });

  const el = () => fixture.nativeElement as HTMLElement;
  const card = () => el().querySelector('.card') as HTMLElement;
  const sorted = (e: Element) => [...e.classList].sort().join(' ');

  describe('AC-20: clickTarget', () => {
    it('defaults to card: role=button, tabindex 0, the same classes as before', () => {
      fixture.detectChanges();
      const lc = fixture.debugElement.children[1].componentInstance as CardComponent;
      expect(lc.clickTarget()).toBe('card');
      expect(lc.truncateTitle()).toBe(false);
      expect(lc.headerSize()).toBe('md');
      expect(card().getAttribute('role')).toBe('button');
      expect(card().getAttribute('tabindex')).toBe('0');
      expect(sorted(card())).toBe('card card-clickable card-outlined card-padding-md card-radius-md');
      expect(el().querySelector('.card__title')?.hasAttribute('title')).toBe(false);
      expect(el().querySelector('.card__link')).toBeNull();
    });

    it('heading: a <button> inside the heading, the card an article without tabindex, one tab stop', () => {
      host.clickTarget.set('heading');
      fixture.detectChanges();
      const button = el().querySelector('h3.card__title > button.card__link') as HTMLButtonElement;
      expect(button).not.toBeNull();
      expect(button.type).toBe('button');
      expect(button.textContent).toBe('Rechnungsübersicht Januar bis Dezember');
      expect(card().getAttribute('role')).toBe('article');
      expect(card().hasAttribute('tabindex')).toBe(false);
      expect(sorted(card())).toBe('card card-linked card-outlined card-padding-md card-radius-md');
      const tabStops = [...el().querySelectorAll<HTMLElement>('button, [tabindex]')].filter((n) => n.tabIndex >= 0 && !n.classList.contains('action'));
      expect(tabStops).toEqual([button]);
    });

    it('heading: the heading is in the outline (axe sees a heading named by the title)', async () => {
      host.clickTarget.set('heading');
      fixture.detectChanges();
      const heading = el().querySelector('h3') as HTMLElement;
      expect(heading.closest('[role="button"]')).toBeNull();
      expect(heading.textContent?.trim()).toBe('Rechnungsübersicht Januar bis Dezember');
      expect(violations(await audit(el()))).toEqual([]);
    });

    it('heading: a click emits clicked once; the host keydown no longer turns Enter/Space into a click', () => {
      host.clickTarget.set('heading');
      fixture.detectChanges();
      const button = el().querySelector('button.card__link') as HTMLButtonElement;
      button.click();
      expect(host.clicks).toBe(1);
      for (const key of ['Enter', ' ']) {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        button.dispatchEvent(event);
        // The native button turns the key into one click (not in jsdom); the card adds none.
        expect(event.defaultPrevented).toBe(false);
      }
      expect(host.clicks).toBe(1);
    });

    it('heading: ariaLabel names the button, not the card', () => {
      host.clickTarget.set('heading');
      host.ariaLabel.set('Rechnungsübersicht Januar bis Dezember öffnen');
      fixture.detectChanges();
      expect(el().querySelector('button.card__link')?.getAttribute('aria-label')).toBe('Rechnungsübersicht Januar bis Dezember öffnen');
      expect(card().hasAttribute('aria-label')).toBe(false);
    });

    it('heading without a title or without clickable falls back to the card target', () => {
      host.clickTarget.set('heading');
      host.title.set(undefined);
      fixture.detectChanges();
      expect(card().getAttribute('role')).toBe('button');
      host.title.set('Kosten');
      host.clickable.set(false);
      fixture.detectChanges();
      expect(card().getAttribute('role')).toBe('article');
      expect(el().querySelector('.card__link')).toBeNull();
    });
  });

  describe('AC-20: truncateTitle', () => {
    it.each<CardClickTarget>(['card', 'heading'])('puts the full title on the heading as `title` (%s)', (target) => {
      host.clickTarget.set(target);
      host.truncate.set(true);
      fixture.detectChanges();
      expect(el().querySelector('.card__title')?.getAttribute('title')).toBe('Rechnungsübersicht Januar bis Dezember');
      expect(card().classList).toContain('card-truncate-title');
    });

    // 4.1: at enlarged text the title is clamped to two lines, and WebKit doesn't clamp the text of a <button>.
    it('holds the title of a button in a span; a plain heading and a link need none', () => {
      host.truncate.set(true);
      fixture.detectChanges();
      expect(el().querySelector('.card__title')?.childElementCount).toBe(0);
      host.clickTarget.set('heading');
      fixture.detectChanges();
      const text = el().querySelector('button.card__link > .card__title-text:only-child');
      expect(text?.textContent).toBe('Rechnungsübersicht Januar bis Dezember');
      expect(el().querySelector('button.card__link')?.childNodes).toHaveLength(1);

      const other = (inputs: Record<string, unknown>) => {
        const f = TestBed.createComponent(CardComponent);
        Object.entries({ title: 'Rechnungen', truncateTitle: true, ...inputs }).forEach(([name, value]) => f.componentRef.setInput(name, value));
        f.detectChanges();
        const html = (f.nativeElement as HTMLElement).querySelector('.card__title > *') as HTMLElement;
        f.destroy();
        return html;
      };
      expect(other({ collapsible: true }).innerHTML).toMatch(/^<span[^>]* class="card__title-text">Rechnungen<\/span>$/);
      expect(other({ href: '#rechnungen' }).innerHTML).toBe('Rechnungen');
    });
  });

  describe('AC-14: headerSize', () => {
    it('adds card-header-sm for sm only', () => {
      host.headerSize.set('sm');
      fixture.detectChanges();
      expect(card().classList).toContain('card-header-sm');
    });
  });

  describe('stylesheet', () => {
    const css = '\n' + compile(join(__dirname, 'card.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
    const rule = (selector: string): string => {
      const start = css.indexOf(`\n${selector} {`);
      expect([selector, start > -1]).toEqual([selector, true]);
      return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
    };

    it('AC-12: the subtle tile reads --lc-selected, no literal; brand reads the derived tokens', () => {
      expect(rule('.card__icon--subtle')).toBe(
        'background-color: var(--lc-selected); color: var(--lc-mark); border: 1px solid var(--lc-field-line);',
      );
      expect(rule('.card__icon--brand')).toBe(
        'background-image: linear-gradient(var(--lc-fill), var(--lc-fill)); color: var(--lc-on-fill);',
      );
    });

    // 4.0: no line under the head by default; the hook still draws one.
    it('AC-13: every rule reads --lc-card-divider-color with its own default', () => {
      expect(rule('.card__header')).toContain('border-bottom: 1px solid var(--lc-card-divider-color, transparent);');
      expect(rule(':host ::ng-deep [card-header],\n:host ::ng-deep .card-header')).toContain(
        'border-bottom: 1px solid var(--lc-card-divider-color, transparent);',
      );
      const footers = [...css.matchAll(/\n:host ::ng-deep \[card-footer\],\n:host ::ng-deep \.card-footer \{([^}]*)\}/g)].map((m) => m[1].trim());
      expect(footers[1]).toBe('border-top-color: var(--lc-card-divider-color, var(--lc-divider));');
    });

    it('AC-13: a titled card without body and footer draws no rule and no space below its head', () => {
      expect(
        rule(':host > ::ng-deep .card:has(> .card__body:empty):not(:has(> :is([card-footer], .card-footer))) > .card__header'),
      ).toBe('margin-bottom: 0; padding-bottom: 0; border-bottom: 0;');
    });

    it('AC-14: sm head 4/4 (4.0, it was 8/12 around the line), collapsible head 32 px, toggle hit area 44 px (6 px above, 7 px below past the rule)', () => {
      expect(rule('.card-header-sm .card__header')).toBe('margin-bottom: var(--lc-card-header-gap, 4px); padding-bottom: 4px;');
      expect(rule('.card-collapsible.card-header-sm .card__header')).toBe('min-height: 32px;');
      expect(rule('.card-header-sm .card__toggle::after')).toBe('inset: -6px 0 -7px;');
      // The closed head still wins: after the sm rule at the same weight.
      expect(css.indexOf('\n.card-header-sm .card__header {')).toBeLessThan(css.indexOf('\n.card-collapsed .card__header {'));
    });

    it('AC-20: one-line title with ellipsis; the badge never shrinks', () => {
      expect(rule('.card-truncate-title .card__title')).toBe('min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;');
      expect(rule('.card-truncate-title .card__title > :is(.card__link, .card__toggle)')).toContain('text-overflow: ellipsis;');
      expect(rule('.card-truncate-title :is(.card__badge-slot, .card__badge)')).toBe('flex-shrink: 0;');
    });

    // 4.1: at 200 % text one line held only a few letters of the title.
    it('at enlarged text the title takes up to two lines, and only there', () => {
      const SHEET = 'card/card.component.scss';
      const ENLARGED = /--_lc-text-enlarged: 1px/;
      const clamped = [
        '.card-truncate-title .card__title:not(:has(> :is(.card__link, .card__toggle)))',
        '.card-truncate-title .card__title > a.card__link',
        '.card-truncate-title .card__title-text',
      ];
      for (const selector of clamped) {
        expect([selector, valuesOf(SHEET, selector, ENLARGED)]).toEqual([
          selector,
          { display: '-webkit-box', overflow: 'hidden', 'white-space': 'normal', '-webkit-box-orient': 'vertical', '-webkit-line-clamp': '2' },
        ]);
        expect([selector, valuesOf(SHEET, selector)]).toEqual([selector, {}]);
      }
      // What stands around the clamped text may wrap there too.
      for (const around of [
        '.card-truncate-title .card__title:has(> :is(.card__link, .card__toggle))',
        '.card-truncate-title .card__title > button:is(.card__link, .card__toggle)',
      ]) {
        expect(valuesOf(SHEET, around, ENLARGED)).toEqual({ 'white-space': 'normal' });
      }
    });
  });
});
