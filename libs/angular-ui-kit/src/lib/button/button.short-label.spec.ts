import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { ButtonComponent } from './button.component';
import { ButtonLinkComponent } from './button-link.component';
import { LABEL_IN_NAME, audit, computedName, installFakeCanvas, outcomeFor, violations } from '../../testing/axe-jsdom';

/**
 * 3.56 (request 077, G-OP17, AC-1 … AC-6, AC-13, design D-1 … D-3):
 * `shortLabel` on `lc-button` and `a[lcButton]`. Below a 768 px viewport the
 * short text shows and the full label is visually hidden; the accessible name
 * stays the full label (or the `aria-label`) at every width.
 */
const css = '\n' + compile(resolve(__dirname, 'button.component.scss')).css;
const PHONE = '@media (max-width: 767.98px) {';

/** The rules inside the 767.98 px media block, unwrapped (jsdom ignores media queries). */
function phoneRules(): string {
  const at = css.indexOf(`\n${PHONE}`);
  expect(at).toBeGreaterThan(-1);
  return css.slice(at + PHONE.length + 1, css.indexOf('\n}', at));
}

/** Declarations of `selector` inside `text`, whitespace normalised. */
function decls(text: string, selector: string): string {
  const at = text.indexOf(`${selector} {`);
  expect(at).toBeGreaterThan(-1);
  return text.slice(text.indexOf('{', at) + 1, text.indexOf('}', at)).trim().replace(/\s+/g, ' ');
}

@Component({
  standalone: true,
  imports: [ButtonComponent, ButtonLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-button id="cta" variant="primary" size="lg" [shortLabel]="short()">
      <span slot="icon-before" class="i-before" aria-hidden="true">*</span>
      Auf die Warteliste
      <span slot="icon-after" class="i-after" aria-hidden="true">></span>
    </lc-button>
    <a id="lang" lcButton variant="ghost" size="lg" href="/en/" hreflang="en" lang="en" shortLabel="EN"
       aria-label="Open this page in English, EN">English</a>
    <a id="wait" lcButton variant="primary" size="lg" href="#warteliste" [shortLabel]="short()">
      Auf die Warteliste<span slot="icon-after" class="i-after" aria-hidden="true">></span>
    </a>
    <lc-button id="lang-b" variant="ghost" shortLabel="DE" ariaLabel="Diese Seite auf Deutsch öffnen, DE">Deutsch</lc-button>
    <lc-button id="icon" [iconOnly]="true" ariaLabel="Hinzufügen" shortLabel="Neu"><span>+</span></lc-button>
    <a id="icon-link" lcButton [iconOnly]="true" href="#neu" aria-label="Hinzufügen" shortLabel="Neu"><span>+</span></a>
    <lc-button id="blank" shortLabel="   ">Speichern</lc-button>
    <lc-button id="busy" [loading]="true" shortLabel="Warteliste">Auf die Warteliste</lc-button>
    <lc-button id="row" shape="row" [iconOnly]="true" shortLabel="Kurz">Langer Zeilentext</lc-button>
  `,
})
class Host {
  readonly short = signal('Warteliste');
}

describe('lc-button / a[lcButton] shortLabel (3.56, G-OP17)', () => {
  let root: HTMLElement;
  let fixture: ComponentFixture<Host>;
  const btn = (id: string) => root.querySelector(`#${id} button, a#${id}`) as HTMLElement;
  const kids = (el: Element) => [...el.children].map((c) => `${c.tagName.toLowerCase()}.${c.className}`);

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host] });
    fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => fixture.destroy());

  describe('markup (AC-1, D-2)', () => {
    it('lc-button: icon, the full label in .btn__label, the aria-hidden short text, icon', () => {
      const b = btn('cta');
      expect(kids(b)).toEqual(['span.i-before', 'span.btn__label', 'span.btn__label-short', 'span.i-after']);
      expect(b.querySelector('.btn__label')?.textContent?.trim()).toBe('Auf die Warteliste');
      const short = b.querySelector('.btn__label-short') as HTMLElement;
      expect(short.textContent).toBe('Warteliste');
      expect(short.getAttribute('aria-hidden')).toBe('true');
      expect([...b.classList].sort()).toEqual(['btn', 'btn-lg', 'btn-primary']);
    });

    it('a[lcButton]: the same two spans; classes and native attributes unchanged', () => {
      const a = btn('lang');
      expect(kids(a)).toEqual(['span.btn__label', 'span.btn__label-short']);
      expect(a.querySelector('.btn__label')?.textContent).toBe('English');
      expect(a.querySelector('.btn__label-short')?.textContent).toBe('EN');
      expect(a.className).toBe('btn btn-ghost btn-lg');
      expect([a.getAttribute('href'), a.getAttribute('hreflang'), a.getAttribute('lang')]).toEqual(['/en/', 'en', 'en']);
      expect(kids(btn('wait'))).toEqual(['span.btn__label', 'span.btn__label-short', 'span.i-after']);
    });

    it('iconOnly ignores it, a blank one renders nothing, loading keeps it (AC-6)', () => {
      for (const id of ['icon', 'icon-link', 'blank']) expect(btn(id).querySelector('.btn__label, .btn__label-short')).toBeNull();
      expect(btn('blank').textContent?.trim()).toBe('Speichern');
      expect(kids(btn('busy'))).toEqual(['span.loading-spinner', 'span.btn__label', 'span.btn__label-short']);
      // The row shape drops iconOnly (3.44), so the short label applies there.
      expect(kids(btn('row'))).toEqual(['span.btn__label', 'span.btn__label-short']);
    });

    it('projects the label once when the short label is switched on and off', () => {
      const host = fixture.componentInstance;
      host.short.set('');
      fixture.detectChanges();
      expect(kids(btn('cta'))).toEqual(['span.i-before', 'span.i-after']);
      expect(btn('cta').textContent?.replace(/\s+/g, ' ').trim()).toBe('* Auf die Warteliste >');
      host.short.set('Liste');
      fixture.detectChanges();
      expect(kids(btn('cta'))).toEqual(['span.i-before', 'span.btn__label', 'span.btn__label-short', 'span.i-after']);
      expect(btn('cta').querySelector('.btn__label')?.textContent?.trim()).toBe('Auf die Warteliste');
      expect(btn('cta').querySelector('.btn__label-short')?.textContent).toBe('Liste');
      expect(btn('cta').textContent?.match(/Auf die Warteliste/g)).toHaveLength(1);
    });
  });

  describe('styles (AC-1, AC-2: CSS only, a viewport query)', () => {
    it('hides the short text by default and swaps below 768 px', () => {
      expect(decls(css, '\n.btn__label-short')).toBe('display: none;');
      // Only one media query of the stylesheet is a width query. 3.60 (request 083,
      // D-11): + the `fullWidth="mobile"` query (480.98 px), which holds only
      // `.btn-full-width-mobile`; the short-label swap stays the one 767.98 px query.
      // 3.60.1 (request 084, D-9): + a second 480.98 px query, which holds only the
      // size classes' side padding (pinned in `styles/density.large-text.spec.ts`).
      // 3.64 (request 089, AC-7): + the `hitArea="touch"` query (1023.98 px), appended
      // last, which holds only `.btn.btn-hit-touch` (pinned in `button.hit-area.spec.ts`).
      // Four size mixins (xs to lg) each add a 480.98 px query for the side padding, then
      // the `fullWidth="mobile"` query, the 767.98 px swap and the 1023.98 px hit area.
      expect(css.match(/@media \(max-width: [\d.]+px\)/g)).toEqual([
        ...Array<string>(5).fill('@media (max-width: 480.98px)'),
        '@media (max-width: 767.98px)',
        '@media (max-width: 1023.98px)',
      ]);
      const phone = phoneRules();
      expect(decls(phone, '.btn > .btn__label-short')).toBe('display: inline;');
    });

    it('below 768 px the full label takes exactly the kit .sr-only declarations', () => {
      const utilities = readFileSync(resolve(__dirname, '../../styles/_utilities.scss'), 'utf-8');
      const srOnly = decls(utilities, '\n.sr-only');
      expect(decls(phoneRules(), '.btn > .btn__label')).toBe(srOnly);
      expect(srOnly).toBe(
        'position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0;',
      );
    });
  });

  describe('accessible name and axe (AC-3, AC-13)', () => {
    let restoreCanvas: () => void;
    let style: HTMLStyleElement;

    beforeAll(() => {
      restoreCanvas = installFakeCanvas();
    });

    afterAll(() => restoreCanvas());

    afterEach(() => style?.remove());

    /**
     * The stylesheet at ≥ 768 px (no media rules) or < 768 px (phone rules
     * unwrapped after it). jsdom keeps `clip: rect(0, 0, 0, 0)` as written;
     * Chromium computes `rect(0px, 0px, 0px, 0px)`, the form axe's clip check
     * reads, so the phone rules get that serialisation.
     */
    function applyCss(phone: boolean): void {
      style = document.createElement('style');
      const unwrapped = phoneRules().replace('clip: rect(0, 0, 0, 0)', 'clip: rect(0px, 0px, 0px, 0px)');
      style.textContent = css.replace(/@media[^{]*\{[\s\S]*?\n\}/g, '') + (phone ? unwrapped : '');
      document.head.appendChild(style);
    }

    it.each([[false], [true]])('phone %s: the name is the full label or the aria-label, the short text is read nowhere', (phone) => {
      applyCss(phone);
      expect(getComputedStyle(btn('cta').querySelector('.btn__label-short') as Element).display).toBe(phone ? 'inline' : 'none');
      expect(getComputedStyle(btn('cta').querySelector('.btn__label') as Element).position === 'absolute').toBe(phone);
      expect(computedName(root, btn('cta'))).toBe('Auf die Warteliste');
      expect(computedName(root, btn('wait'))).toBe('Auf die Warteliste');
      expect(computedName(root, btn('lang'))).toBe('Open this page in English, EN');
      expect(computedName(root, btn('lang-b'))).toBe('Diese Seite auf Deutsch öffnen, DE');
      expect(computedName(root, btn('busy'))).toBe('Auf die Warteliste');
    });

    // The rule applies to an `aria-label`: "EN" (phone) and "English" (desktop) are
    // both in "Open this page in English, EN"; a name from the content is the full label.
    it.each([[false], [true]])('phone %s: no axe violation, label in name passes on the two language links', async (phone) => {
      applyCss(phone);
      const results = await audit(root);
      expect(violations(results)).toEqual([]);
      for (const id of ['lang', 'lang-b']) expect([id, outcomeFor(results, LABEL_IN_NAME, btn(id))]).toEqual([id, 'pass']);
    });

    // axe 4.14 drops parenthetical text from both sides (`removeParentheticals`), so
    // "… English (EN)" fails below 768 px: the JSDoc and stories use ", EN" (build.md Dev-1).
    it.each([['Open this page in English'], ['Open this page in English (EN)']])(
      'negative control: aria-label "%s" fails below 768 px only',
      async (label) => {
        btn('lang').setAttribute('aria-label', label);
        for (const phone of [false, true]) {
          applyCss(phone);
          const results = await audit(root);
          expect([phone, outcomeFor(results, LABEL_IN_NAME, btn('lang'))]).toEqual([phone, phone ? 'violation' : 'pass']);
          style.remove();
        }
      },
    );
  });
});

describe('default rendering without shortLabel (AC-4, D-3)', () => {
  /** outerHTML without Angular's comment anchors. */
  const html = (el: Element) => el.outerHTML.replace(/<!--[\s\S]*?-->/g, '');
  const commentCount = (el: Element) => [...el.childNodes].filter((n) => n.nodeType === Node.COMMENT_NODE).length;

  @Component({
    standalone: true,
    imports: [ButtonComponent, ButtonLinkComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `
      <lc-button variant="ghost" size="lg"><span slot="icon-before">*</span> Weiter <span slot="icon-after">></span></lc-button>
      <a lcButton href="/en/" hreflang="en">English</a>
    `,
  })
  class Plain {}

  it('renders the 3.55 element tree; only comment anchors are added (button 3 → 6, host +1, link 0 → 4)', () => {
    TestBed.configureTestingModule({ imports: [Plain] });
    const fixture = TestBed.createComponent(Plain);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const host = el.querySelector('lc-button') as HTMLElement;
    const a = el.querySelector('a') as HTMLElement;
    expect(html(host)).toBe(
      '<lc-button variant="ghost" size="lg"><button class="btn btn-ghost btn-lg" type="button" aria-disabled="false" aria-busy="false">' +
        '<span slot="icon-before">*</span> Weiter <span slot="icon-after">&gt;</span></button></lc-button>',
    );
    expect(html(a)).toBe('<a lcbutton="" href="/en/" hreflang="en" class="btn btn-md btn-primary">English</a>');
    expect([commentCount(host), commentCount(host.querySelector('button') as Element), commentCount(a)]).toEqual([1, 6, 4]);
    fixture.destroy();
  });
});
