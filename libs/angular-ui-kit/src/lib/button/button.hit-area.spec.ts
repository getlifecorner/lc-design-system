import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { compile } from 'sass';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { ButtonComponent, type ButtonHitArea, type ButtonShape, type ButtonSize, type ButtonVariant } from './button.component';
import { ButtonLinkComponent } from './button-link.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.64 (request 089, AC-6 to AC-12, AC-14): `hitArea="touch"` on `lc-button`
 * and `a[lcButton]` sets `btn-hit-touch` on the `.btn` element; below 1024 px a
 * transparent `::before` of at least 44 × 44 px takes the taps. jsdom applies
 * no stylesheets, so the rule is read from the compiled CSS; the hit boxes are
 * measured with `elementFromPoint` on *Hit Area Touch* at 360/1024/1280 px.
 */
const css = '\n' + compile(resolve(__dirname, 'button.component.scss')).css;

@Component({
  imports: [ButtonComponent, ButtonLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-button
      [variant]="variant()"
      [size]="size()"
      [hitArea]="hitArea()"
      [shape]="shape()"
      [inline]="inline()"
      [flush]="flush()"
      [iconOnly]="iconOnly()"
      [disabled]="disabled()"
      [loading]="loading()"
      disabledReason="Only the project lead can approve"
      ariaLabel="Open task"
      (clicked)="clicks = clicks + 1"
    >Open task</lc-button>
    <a
      lcButton
      [variant]="variant()"
      [size]="size()"
      [hitArea]="hitArea()"
      [inline]="inline()"
      [flush]="flush()"
      [iconOnly]="iconOnly()"
      href="#projects"
      aria-label="Projects"
    >Projects</a>
  `,
})
class HostComponent {
  readonly variant = signal<ButtonVariant>('outline');
  readonly size = signal<ButtonSize>('sm');
  readonly hitArea = signal<ButtonHitArea | undefined>(undefined);
  readonly shape = signal<ButtonShape>('pill');
  readonly inline = signal(false);
  readonly flush = signal(false);
  readonly iconOnly = signal(false);
  readonly disabled = signal(false);
  readonly loading = signal(false);
  clicks = 0;
}

/** Without the binding: the 3.63 template, to pin the unchanged default DOM. */
@Component({
  imports: [ButtonComponent, ButtonLinkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-button variant="outline" size="sm">Open task</lc-button>
    <a lcButton variant="outline" size="sm" href="#projects">Projects</a>
  `,
})
class DefaultHostComponent {}

describe('hitArea (3.64, request 089)', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [HostComponent, DefaultHostComponent] }));

  const setup = (init?: (host: HostComponent) => void) => {
    const fixture = TestBed.createComponent(HostComponent);
    init?.(fixture.componentInstance);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const button = () => el.querySelector('button') as HTMLButtonElement;
    const link = () => el.querySelector('a') as HTMLAnchorElement;
    const hit = () => [button(), link()].map((e) => e.classList.contains('btn-hit-touch'));
    return { fixture, host: fixture.componentInstance, el, button, link, hit };
  };

  describe('unchanged default (AC-6, AC-12)', () => {
    it('without the input both elements keep their 3.63 classes and attributes', () => {
      const fixture = TestBed.createComponent(DefaultHostComponent);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const button = el.querySelector('button') as HTMLButtonElement;
      const link = el.querySelector('a') as HTMLAnchorElement;
      expect([...button.classList].sort()).toEqual(['btn', 'btn-outline', 'btn-sm']);
      expect([...link.classList].sort()).toEqual(['btn', 'btn-outline', 'btn-sm']);
      expect(button.getAttributeNames().sort()).toEqual(['aria-busy', 'aria-disabled', 'class', 'type']);
      expect(link.getAttributeNames().filter((n) => !n.startsWith('_ng')).sort()).toEqual(['class', 'href', 'lcbutton', 'size', 'variant']);
    });

    it("'visual' (the default value) sets no class", () => {
      const { hit, fixture, host } = setup();
      expect(hit()).toEqual([false, false]);
      host.hitArea.set('visual');
      fixture.detectChanges();
      expect(hit()).toEqual([false, false]);
    });

    it("both inputs default to 'visual'", () => {
      const fixture = TestBed.createComponent(ButtonComponent);
      expect(fixture.componentInstance.hitArea()).toBe('visual');
      const link = TestBed.createComponent(ButtonLinkComponent);
      expect(link.componentInstance.hitArea()).toBe('visual');
    });
  });

  describe("'touch' (AC-7, AC-9, AC-10)", () => {
    it.each<ButtonSize>(['xs', 'sm', 'md', 'lg'])('sets btn-hit-touch on the .btn element of both at size %s', (size) => {
      const { hit, button, link } = setup((h) => {
        h.size.set(size);
        h.hitArea.set('touch');
      });
      expect(hit()).toEqual([true, true]);
      expect(button().classList).toContain(`btn-${size}`);
      expect(link().classList).toContain(`btn-${size}`);
    });

    it('icon-only buttons and links get it too', () => {
      const { hit } = setup((h) => {
        h.iconOnly.set(true);
        h.hitArea.set('touch');
      });
      expect(hit()).toEqual([true, true]);
    });

    it('the class goes on the element that takes the click: the inner <button>, the <a> host', () => {
      const { el } = setup((h) => h.hitArea.set('touch'));
      expect((el.querySelector('lc-button') as HTMLElement).classList).not.toContain('btn-hit-touch');
      expect(el.querySelectorAll('.btn-hit-touch')).toHaveLength(2);
    });
  });

  describe('ignored where the button keeps its own target (AC-11)', () => {
    it('shape="row" drops it', () => {
      const { button } = setup((h) => {
        h.shape.set('row');
        h.hitArea.set('touch');
      });
      expect(button().classList).not.toContain('btn-hit-touch');
      expect(button().classList).toContain('btn-row');
    });

    it('inline drops it on both', () => {
      const { hit } = setup((h) => {
        h.variant.set('link');
        h.inline.set(true);
        h.hitArea.set('touch');
      });
      expect(hit()).toEqual([false, false]);
    });

    it('a flush link drops it on both (it keeps its 44 px min-height)', () => {
      const { hit, button, link } = setup((h) => {
        h.variant.set('link');
        h.flush.set(true);
        h.hitArea.set('touch');
      });
      expect(hit()).toEqual([false, false]);
      expect(button().classList).toContain('btn-flush');
      expect(link().classList).toContain('btn-flush');
    });

    it('flush on another variant, or on an icon-only link, is no flush link: the class stays', () => {
      const other = setup((h) => {
        h.flush.set(true);
        h.hitArea.set('touch');
      });
      expect(other.hit()).toEqual([true, true]);
      const icon = setup((h) => {
        h.variant.set('link');
        h.flush.set(true);
        h.iconOnly.set(true);
        h.hitArea.set('touch');
      });
      expect(icon.hit()).toEqual([true, true]);
    });
  });

  describe('states keep their behaviour (AC-11, AC-14)', () => {
    it('disabled: native disabled, tooltip and no click, with the class', () => {
      const { button, host } = setup((h) => {
        h.disabled.set(true);
        h.hitArea.set('touch');
      });
      expect(button().classList).toContain('btn-hit-touch');
      expect(button().disabled).toBe(true);
      expect(button().getAttribute('title')).toBe('Only the project lead can approve');
      button().click();
      expect(host.clicks).toBe(0);
    });

    it('loading: aria-disabled, aria-busy, focusable, clicks ignored, with the class', () => {
      const { button, host } = setup((h) => {
        h.loading.set(true);
        h.hitArea.set('touch');
      });
      expect(button().classList).toContain('btn-hit-touch');
      expect(button().getAttribute('aria-disabled')).toBe('true');
      expect(button().getAttribute('aria-busy')).toBe('true');
      expect(button().disabled).toBe(false);
      button().click();
      expect(host.clicks).toBe(0);
    });

    it('no new element, tab stop or name; the click still emits once', () => {
      const plain = setup();
      const touch = setup((h) => h.hitArea.set('touch'));
      const strip = (e: Element) => e.outerHTML.replace(/\s?btn-hit-touch/, '').replace(/ _ng[\w-]+="[^"]*"/g, '');
      expect(strip(touch.button())).toBe(strip(plain.button()));
      expect(strip(touch.link())).toBe(strip(plain.link()));
      expect(touch.el.querySelectorAll('[tabindex]')).toHaveLength(0);
      touch.button().click();
      expect(touch.host.clicks).toBe(1);
    });

    it('axe passes on both with the class', async () => {
      const { el } = setup((h) => h.hitArea.set('touch'));
      document.body.appendChild(el);
      expect(violations(await audit(el))).toEqual([]);
      el.remove();
    });
  });

  describe('CSS (AC-7, AC-8, AC-10, AC-12)', () => {
    const block = () => css.match(/\n@media \(max-width: 1023\.98px\) \{([\s\S]*?)\n\}/)?.[1] ?? '';

    it('below 1024 px only: a positioned .btn and a centred ::before of at least 44 × 44 px', () => {
      expect(block()).toMatch(/^\s*\.btn\.btn-hit-touch \{\s*position: relative;\s*\}/);
      expect(block()).toMatch(
        /\.btn\.btn-hit-touch::before \{\s*content: "";\s*position: absolute;\s*inset-block: min\(0px, \(100% - 44px\) \/ 2\);\s*inset-inline: min\(0px, \(100% - 44px\) \/ 2\);\s*\}/,
      );
      expect(css.match(/btn-hit-touch/g)).toHaveLength(2);
    });

    it('paints nothing: no colour, background, border, outline or shadow on the extension', () => {
      const before = block().slice(block().indexOf('::before'));
      expect(before).not.toMatch(/color|background|border|outline|shadow|forced-color/);
    });

    it('without the class no rule of the sheet positions .btn or gives it a ::before', () => {
      const outside = css.replace(/\n@media \(max-width: 1023\.98px\) \{[\s\S]*?\n\}/, '');
      expect(outside).not.toMatch(/\.btn::before|\.btn\.btn-[\w-]+::before/);
      const btnRules = [...outside.matchAll(/\n\.btn(?:[\s,][^{]*)?\{([^}]*)\}/g)].map((m) => m[1]);
      expect(btnRules.some((body) => /\bposition:/.test(body))).toBe(false);
    });

    it('the rule is appended last, after the pressed look', () => {
      expect(css.lastIndexOf('@media (max-width: 1023.98px)')).toBeGreaterThan(css.lastIndexOf('aria-pressed'));
    });
  });

  it('JSDoc of both inputs: the rule, since 3.64 and @default; the type is exported (AC-6, AC-9, AC-14)', () => {
    for (const file of ['button.component.ts', 'button-link.component.ts']) {
      const ts = readFileSync(resolve(__dirname, file), 'utf8');
      const at = ts.indexOf("readonly hitArea = input<ButtonHitArea>('visual');");
      expect([file, at > -1]).toEqual([file, true]);
      const doc = ts.slice(ts.lastIndexOf('/**', at), at).replace(/\s*\n\s*\*\s?/g, ' ');
      expect(doc).toContain('Hit area below 1024 px viewport width (since 3.64).');
      expect(doc).toContain('Buttons closer than 44 px share the overlap `44 − (size + gap)` and the later button takes it');
      expect(doc).toContain('An ancestor with `overflow: hidden` clips the extension.');
      expect(doc).toContain('Ignored with `shape="row"`, `inline` and on a flush link');
      expect(doc).toContain("@default 'visual'");
    }
    expect(readFileSync(resolve(__dirname, 'button.component.ts'), 'utf8')).toContain("export type ButtonHitArea = 'visual' | 'touch';");
  });
});
