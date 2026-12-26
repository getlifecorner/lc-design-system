import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { encapsulateStyle } from '@angular/compiler';
import { resolve } from 'path';
import { compile } from 'sass';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent, type CardFooterLayout } from './card.component';
import type { CardFooterLayout as PublicCardFooterLayout } from './index';

/**
 * 3.29: `lc-card` `footerLayout="equal"`, two
 * answers of equal weight in the `[card-footer]` slot (§3).
 */
@Component({
  standalone: true,
  imports: [CardComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-card title="Streaming-Abo" [footerLayout]="layout()" [href]="href()">
      <p>Monatlich</p>
      <div card-footer>
        <lc-button variant="outline" size="lg" [fullWidth]="true">Stimmt</lc-button>
        <lc-button variant="outline" size="lg" [fullWidth]="true">Kein Vertrag</lc-button>
      </div>
    </lc-card>
  `,
})
class HostComponent {
  readonly layout = signal<CardFooterLayout>('default');
  readonly href = signal<string | undefined>(undefined);
}

@Component({
  standalone: true,
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-card title="Karte"><div card-footer>Fuß</div></lc-card>`,
})
class PlainHostComponent {}

describe('lc-card footerLayout (3.29)', () => {
  const render = (layout: CardFooterLayout = 'default', href?: string) => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.layout.set(layout);
    fixture.componentInstance.href.set(href);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, el, host: el.querySelector('lc-card') as HTMLElement };
  };

  it('defaults to "default" and adds no host class or attribute ', () => {
    TestBed.configureTestingModule({ imports: [PlainHostComponent] });
    const fixture = TestBed.createComponent(PlainHostComponent);
    fixture.detectChanges();
    const host = (fixture.nativeElement as HTMLElement).querySelector('lc-card') as HTMLElement;
    expect(fixture.debugElement.children[0].componentInstance.footerLayout()).toBe('default');
    // 3.55 (owner decision P-2): the static `title` no longer stays on the host
    // (it was a browser tooltip over the whole card); before 3.55 this list was ['title'].
    expect(host.getAttributeNames().filter((n) => !n.startsWith('_ng'))).toEqual([]);
    expect(host.hasAttribute('class')).toBe(false);
  });

  it('exports the CardFooterLayout type from the entry ', () => {
    const layout: PublicCardFooterLayout = 'equal';
    expect(layout).toBe('equal');
  });

  it('sets lc-card--footer-equal on the host for "equal" only ', () => {
    const { fixture, host } = render('equal');
    expect(host.classList).toContain('lc-card--footer-equal');
    fixture.componentInstance.layout.set('default');
    fixture.detectChanges();
    expect(host.classList).not.toContain('lc-card--footer-equal');
  });

  it('keeps the footer a direct child of.card, after the body, with the buttons in order ', () => {
    const { host } = render('equal');
    const footer = host.querySelector('[card-footer]') as HTMLElement;
    expect(footer.parentElement?.classList).toContain('card');
    expect(footer.previousElementSibling?.classList).toContain('card__body');
    expect([...footer.querySelectorAll('button')].map((b) => b.textContent?.trim())).toEqual(['Stimmt', 'Kein Vertrag']);
  });

  it('keeps the footer buttons above the link overlay of a link card ', () => {
    const { host } = render('equal', '#/vertraege/1');
    expect(host.querySelector('.card')?.classList).toContain('card-linked');
    // The 3.24 lift rule, unscoped: every footer button is in it, the card link is not.
    const lift = '.card-linked :is(a[href], button, input, select, textarea, summary, [tabindex]):not(.card__link)';
    const buttons = [...host.querySelectorAll<HTMLElement>('[card-footer] button')];
    expect(buttons).toHaveLength(2);
    expect(buttons.every((b) => b.matches(lift))).toBe(true);
    expect((host.querySelector('.card__link') as HTMLElement).matches(lift)).toBe(false);
  });
});

describe('lc-card footerLayout styles (3.29)', () => {
  const css = compile(resolve(__dirname, 'card.component.scss')).css;
  const scoped = encapsulateStyle(css, 'c1');

  it('makes the equal host a full-width inline-size container named lc-card', () => {
    // Sass writes the shorthand without spaces around the slash.
    expect(css).toMatch(/\n:host\(\.lc-card--footer-equal\) \{\n\s*container: lc-card\s*\/\s*inline-size;\n\s*inline-size: 100%;\n\}/);
  });

  it('stacks the footer children full width below 30rem: one minmax(0, 1fr) column, stretched', () => {
    const at = css.indexOf('\n:host(.lc-card--footer-equal) > .card > ::ng-deep :is([card-footer], .card-footer) {');
    expect(at).toBeGreaterThan(0);
    const rule = css.slice(at, css.indexOf('}', at));
    expect(rule).toContain('display: grid');
    expect(rule).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(rule).toContain('align-items: stretch');
    // Gap, margin, padding and divider stay those of the default footer rule.
    expect(rule).not.toMatch(/gap|margin|padding|border/);
  });

  it('puts the children side by side at equal width from a 30rem card (container query, not the viewport)', () => {
    expect(css).toMatch(
      /@container lc-card \(width >= 30rem\) \{\n\s*:host\(\.lc-card--footer-equal\) > \.card > ::ng-deep :is\(\[card-footer\], \.card-footer\) \{\n\s*grid-template-columns: none;\n\s*grid-auto-flow: column;\n\s*grid-auto-columns: minmax\(0, 1fr\);/,
    );
    expect(css).not.toMatch(/@media[^{]*\{[^}]*lc-card--footer-equal/);
  });

  it('gives the buttons the row height, without restyling them otherwise', () => {
    const at = css.indexOf(':is([card-footer], .card-footer) > lc-button > .btn {');
    expect(at).toBeGreaterThan(0);
    expect(css.slice(at, css.indexOf('}', at))).toMatch(/\{\n\s*block-size: 100%;\n$/);
  });

  it('is scoped to the card itself and its own footer (Angular emulation)', () => {
    const chain = String.raw`\.lc-card--footer-equal\[_nghost-c1\]\s*>\s*\.card\[_ngcontent-c1\]\s*>\s*:is\(\[card-footer\], \.card-footer\)`;
    expect(scoped).toMatch(/\.lc-card--footer-equal\[_nghost-c1\]\s*\{\s*container: lc-card\s*\/\s*inline-size;/);
    expect(scoped).toMatch(new RegExp(`${chain}\\s*\\{\\s*display: grid;`));
    expect(scoped).toMatch(new RegExp(`@container lc-card \\(width >= 30rem\\)\\s*\\{\\s*${chain}\\s*\\{\\s*grid-template-columns: none;`));
    expect(scoped).toMatch(new RegExp(`${chain} > lc-button > \\.btn\\s*\\{\\s*block-size: 100%;`));
  });

  it('leaves the default footer rule as it was ', () => {
    const at = css.indexOf('\n:host ::ng-deep [card-footer],');
    const rule = css.slice(at, css.indexOf('}', at) + 1);
    expect(rule).toBe(
      '\n:host ::ng-deep [card-footer],\n:host ::ng-deep .card-footer {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: var(--lc-gap-sm);\n  margin-top: var(--lc-card-padding);\n  padding-top: var(--lc-card-padding-sm);\n  border-top: 1px solid var(--lc-divider);\n  color: var(--lc-ink-2);\n}',
    );
  });
});

describe('lc-card footerLayout="equal-inline" (since 3.65)', () => {
  const css = compile(resolve(__dirname, 'card.component.scss')).css;
  const footer = ':host(.lc-card--footer-equal-inline) > .card > ::ng-deep :is([card-footer], .card-footer)';
  const rule = (selector: string) => {
    const at = css.indexOf(`\n${selector} {`);
    expect(at).toBeGreaterThan(0);
    return css.slice(at, css.indexOf('}', at));
  };

  it('sets its own host class, without the size container of "equal"', () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.layout.set('equal-inline');
    fixture.detectChanges();
    const host = (fixture.nativeElement as HTMLElement).querySelector('lc-card') as HTMLElement;
    expect(host.className).toBe('lc-card--footer-equal-inline');
  });

  it('gives two children halves, three thirds and one the row, never narrower than a word', () => {
    expect(rule(footer)).toMatch(/container: lc-card-footer\/inline-size;\s*display: flex;\s*flex-wrap: wrap;\s*gap: 8px;\s*align-items: stretch;/);
    expect(rule(`${footer} > *`)).toMatch(/flex: 1 1 calc\(\(100% - 8px\) \/ 2\);\s*min-inline-size: auto;\s*max-inline-size: 100%;/);
    expect(rule(`${footer}:has(> :nth-child(3)) > *`)).toContain('flex-basis: calc((100% - 16px) / 3)');
    expect(rule(`${footer} > :only-child`)).toContain('flex-basis: 100%');
  });

  it('lets the labels wrap in buttons of equal height', () => {
    const button = rule(`${footer} > lc-button > .btn,\n${footer} > a.btn`);
    expect(button).toContain('white-space: normal');
    expect(button).toContain('inline-size: 100%');
    expect(button).toContain('block-size: 100%');
    // 4.1 (it was 8px): only where a label wraps. It is centred, so where it fits it has the room beside it anyway.
    expect(button).toContain('padding-inline: 2px');
    // 4.1: this rule had a corner of its own, 20 px beside the 12 px of every other button
    // of the kit. Without it the button keeps `.btn`'s (`--lc-button-radius`).
    expect(button).not.toContain('border-radius');
  });

  it('stacks a footer below 12rem and breaks a word that is wider than it', () => {
    expect(css).toMatch(
      /@container lc-card-footer \(width < 12rem\) \{[^{]*footer-equal-inline[^{]*> \* \{\s*--lc-button-overflow-wrap: anywhere;\s*min-inline-size: 100%;\s*\}\s*\}/,
    );
  });

  it('stays before the rule that hides the footer of a collapsed card', () => {
    expect(css.lastIndexOf('lc-card--footer-equal-inline')).toBeLessThan(css.indexOf(':host(.lc-card--collapsed) > .card > ::ng-deep :is([card-footer]'));
  });
});
