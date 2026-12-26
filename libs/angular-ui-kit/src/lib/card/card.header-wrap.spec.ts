import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { CardComponent } from './card.component';

/**
 * (3.50): `headerActionWrap` lets the head
 * wrap, so `[card-header-action]` takes a line of its own under the title
 * when the title would get less than `--lc-card-header-title-min-width` (12rem).
 * CSS only (prerendered HTML holds); the default renders as before. The
 * 390 / 1280 px geometry is measured on the story *Header Action Wrap*.
 */
@Component({
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-card title="Objekttypen" badge="128" [headerActionWrap]="wrap()" [collapsible]="collapsible()">
      <input card-header-action type="search" aria-label="Suchen" placeholder="Suchen …" style="width: 220px" />
      <p>Inhalt</p>
    </lc-card>
  `,
})
class HostComponent {
  readonly wrap = signal(false);
  readonly collapsible = signal(false);
}

describe('lc-card headerActionWrap (3.50)', () => {
  const css = '\n' + compile(resolve(__dirname, 'card.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
  const rule = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };

  function render(wrap: boolean, collapsible = false) {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.wrap.set(wrap);
    fixture.componentInstance.collapsible.set(collapsible);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('.card') as HTMLElement;
  }

  // jsdom lists a `[class]` binding's classes sorted, so compare the sets.
  const classes = (el: HTMLElement) => [...el.classList].sort();

  it('default: the card keeps its old class list', () => {
    expect(classes(render(false))).toEqual(['card', 'card-outlined', 'card-padding-md', 'card-radius-md']);
  });

  it('on: adds card-header-wrap; the head DOM is unchanged', () => {
    const plain = render(false).querySelector('.card__header')?.outerHTML;
    const card = render(true);
    expect(classes(card)).toEqual(['card', 'card-header-wrap', 'card-outlined', 'card-padding-md', 'card-radius-md']);
    expect(card.querySelector('.card__header')?.outerHTML).toBe(plain);
    expect(card.querySelector('.card__header-action > input[type="search"]')).not.toBeNull();
  });

  it('on a collapsible card: both classes; the chevron stays after the action', () => {
    const card = render(true, true);
    expect(classes(card)).toEqual(['card', 'card-collapsible', 'card-header-wrap', 'card-outlined', 'card-padding-md', 'card-radius-md']);
    const head = card.querySelector('.card__header') as HTMLElement;
    const kids = Array.from(head.children).map((c) => c.classList[0]);
    expect(kids.slice(-2)).toEqual(['card__header-action', 'card__chevron']);
  });

  it('CSS: the head wraps with a 12 px row gap', () => {
    expect(rule('.card-header-wrap .card__header')).toBe('flex-wrap: wrap; row-gap: var(--lc-space-3);');
  });

  it('CSS: the title column asks for the hook (12rem) and takes the free room', () => {
    expect(rule('.card-header-wrap .card__header-left')).toBe('flex: 1000000 1 var(--lc-card-header-title-min-width, 12rem);');
  });

  it('CSS: the action may shrink and fills its own line, at its full height', () => {
    expect(rule('.card-header-wrap .card__header-action')).toBe('flex: 1 1 auto; min-width: 0; max-width: 100%; min-height: 0; margin-block: 0;');
  });

  // 4.0: titles of cards in one row stand on one line, whatever the head's action is.
  it("CSS: elsewhere the action is centred on the title's line and adds no height up to 44 px", () => {
    const action = rule('.card__header-action');
    expect(action).toContain('min-height: calc(1.3 * var(--lc-card-title-font-size, var(--lc-heading)) + 24px);');
    expect(action).toContain('margin-block: -12px;');
  });

  it('CSS: the default head and action rules keep their values', () => {
    expect(css).toMatch(/\n\.card__header \{\s*display: flex;\s*align-items: flex-start;\s*justify-content: space-between;/);
    expect(css).toMatch(/\n\.card__header-action \{\s*flex-shrink: 0;\s*display: flex;/);
    expect(css).toMatch(/\n\.card__header-left \{\s*flex: 1;\s*min-width: 0;\s*\}/);
  });
});

/**
 * 3.60:
 * on a collapsible wrapping head, action and chevron wrap as one unit. The
 * action reserves the chevron's room (gap + 20 px) in its end margin and the
 * chevron pulls itself into it, so its outer size plus gap is 0. The geometry
 * (chevron row = action row, chevron at the head's end) is measured on the
 * story *Header Action Wrap Chevron*.
 */
describe('lc-card headerActionWrap chevron (3.60)', () => {
  const css = '\n' + compile(resolve(__dirname, 'card.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
  const rule = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };
  const ROOM = 'var(--lc-gap) + 20px';

  it('the action reserves the chevron and its gap in its end margin', () => {
    expect(rule('.card-header-wrap.card-collapsible .card__header-action')).toBe(`margin-inline-end: calc(${ROOM});`);
  });

  it('the chevron pulls itself into that room (outer size + gap = 0)', () => {
    expect(rule('.card-header-wrap.card-collapsible .card__chevron')).toBe(`margin-inline-start: calc(-1 * (${ROOM}));`);
  });

  it('the room equals the head gap plus the sm icon (the head gap is the same token)', () => {
    expect(css).toMatch(/\n\.card__header \{[^}]*gap: var\(--lc-gap\);/);
  });

  // 3.60.1: the rules behind the enlarged-text query repeat the
  // margins for every collapsible head. This test guards the layout at 100 % text, so
  // it reads the CSS before that query; density.large-text.spec.ts covers the block.
  // 4.1: every collapsible head with an action keeps the two together, because its action may take a line of
  // its own too. The first margin is the box that gives a dropped action its room (see below).
  it('only a collapsible head with an action gets the margins (plain heads and heads without one unchanged)', () => {
    const enlarged = css.indexOf('@container style(');
    expect(enlarged).toBeGreaterThan(-1);
    const margins = [...css.slice(0, enlarged).matchAll(/\n([^{}\n]+)\{[^}]*margin-inline-(?:start|end): calc\([^}]*\}/g)].map(([, sel]) => sel.trim());
    expect(margins).toEqual([
      '.card__header:where(:has(> .card__header-action:not(:empty)))::after',
      ':where(.card-collapsible) .card__header-action:where(:not(:empty))',
      ':where(.card-collapsible .card__header-action:not(:empty)) + .card__chevron',
      '.card-header-wrap.card-collapsible .card__header-action',
      '.card-header-wrap.card-collapsible .card__chevron',
    ]);
  });
});

/**
 * 4.1: also without `headerActionWrap` an action never lies on the title. A head
 * with an action wraps where the longest word of the title has no room beside
 * it. The geometry (at least 12 px under the title, 13 px above the body) is
 * measured on the story *Search In Head De*.
 */
describe('lc-card head with an action (4.1)', () => {
  const css = '\n' + compile(resolve(__dirname, 'card.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
  const rule = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };
  const HEAD = '.card__header:where(:has(> .card__header-action:not(:empty)))';
  const LEFT = ':where(.card__header:has(> .card__header-action:not(:empty))) > .card__header-left';
  const ACTION = '.card__header-action:where(:not(:empty))';
  const UNIT = ':where(.card-collapsible) .card__header-action:where(:not(:empty))';
  const CHEVRON = ':where(.card-collapsible .card__header-action:not(:empty)) + .card__chevron';

  it('wraps only a head that has an action', () => {
    expect(rule(HEAD)).toBe('--_lc-card-head-top: 0px; flex-wrap: wrap; row-gap: calc(var(--lc-space-3) + var(--_lc-card-head-top));');
    expect(rule('.card__header')).not.toContain('flex-wrap');
  });

  it('the title column is at least as wide as its longest word and takes the free room', () => {
    expect(rule(LEFT)).toBe('flex: 1000000 1 min-content;');
    expect(rule(ACTION)).toMatch(/^flex: 1 1 auto; min-width: 0; max-width: /);
  });

  it('a title that may be cut asks for no room, so its action stays beside it', () => {
    expect(rule('.card-truncate-title .card__header-left')).toBe('flex-basis: 0;');
  });

  it('on a line of its own the action gets the room it takes above and below that line', () => {
    expect(rule(`${HEAD}::after`)).toBe(
      'content: ""; flex: 1 1 0; min-inline-size: 0; max-inline-size: 0.1px; margin-inline-start: calc(-1 * var(--lc-gap)); aspect-ratio: 1/1000; ' +
        'max-block-size: calc(1.3 * var(--lc-card-title-font-size, var(--lc-heading)) + 24px - var(--_lc-card-head-top));',
    );
    // With a subtitle the head aligns at the top, and the action reaches 12 px above its line.
    expect(
      rule('.card:where(:not(.card-collapsible)) > .card__header:where(:has(.card__subtitle)):where(:has(> .card__header-action:not(:empty)))'),
    ).toBe('--_lc-card-head-top: 12px;');
    // `headerActionWrap` and enlarged text take the overhang away, so they need no such box.
    expect(rule('.card-header-wrap .card__header::after')).toBe('content: none;');
    expect(css.slice(css.lastIndexOf('@container style('))).toMatch(/\n {2}\.card__header::after \{\s*content: none;\s*\}/);
  });

  // The box is 0.1 px wide at most. An action as wide as its line (a search field, two buttons) would leave
  // it nothing, so it had no height either and the action stood 0.4 px under the title, 1.4 px above the body.
  it('an action as wide as its line leaves the 0.1 px free that the box needs', () => {
    expect(rule(`${HEAD}::after`)).toContain('max-inline-size: 0.1px;');
    expect(rule(ACTION)).toContain('max-width: calc(100% - 0.1px);');
    // The chevron (20 px and the gap) stands on the same line.
    expect(rule(UNIT)).toContain('max-width: calc(100% - var(--lc-gap) - 20.1px);');
  });

  it('in a collapsible card the action and the chevron move together', () => {
    expect(rule(UNIT)).toBe('max-width: calc(100% - var(--lc-gap) - 20.1px); margin-inline-end: calc(var(--lc-gap) + 20px);');
    expect(rule(CHEVRON)).toBe('margin-inline-start: calc(-1 * (var(--lc-gap) + 20px));');
  });

  it('weighs one class per rule, so the rules of `headerActionWrap` and of enlarged text win', () => {
    /** The classes of a selector outside `:where()`. */
    const weight = (selector: string) => {
      let depth = 0;
      let outside = '';
      for (let i = 0; i < selector.length; i++) {
        if (depth > 0) depth += selector[i] === '(' ? 1 : selector[i] === ')' ? -1 : 0;
        else if (selector.startsWith(':where(', i)) {
          depth = 1;
          i += ':where('.length - 1;
        } else outside += selector[i];
      }
      return (outside.match(/\.[\w-]+/g) ?? []).length;
    };
    expect([HEAD, LEFT, ACTION, UNIT, CHEVRON].map(weight)).toEqual([1, 1, 1, 1, 1]);
    expect(weight('.card-header-wrap.card-collapsible .card__chevron')).toBe(3);
  });
});
