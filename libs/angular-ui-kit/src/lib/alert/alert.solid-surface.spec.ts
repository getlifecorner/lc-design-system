import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { join } from 'path';
import { compile } from 'sass';
import { AlertComponent, AlertSurface, AlertVariant } from './alert.component';
import * as entry from './index';

/**
 * 3.62 (request 086, finance-intelligence fragen row 10): `surface="solid"`
 * for an alert that floats over scrolling content. jsdom paints nothing, so
 * the host class and the compiled rules are pinned here; the pixels over a
 * black, white and striped page are compared in the browser (build.md).
 */
@Component({
  imports: [AlertComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (surface(); as s) {
      <lc-alert [variant]="variant()" [surface]="s" title="Frage läuft" message="Die Antwort wird geschrieben." [dismissible]="true" />
    } @else {
      <lc-alert [variant]="variant()" title="Frage läuft" message="Die Antwort wird geschrieben." [dismissible]="true" />
    }
  `,
})
class HostComponent {
  readonly surface = signal<AlertSurface | null>(null);
  readonly variant = signal<AlertVariant>('info');
}

describe('AlertComponent 3.62: solid surface (086)', () => {
  const css = compile(join(__dirname, 'alert.component.scss'), { loadPaths: [join(__dirname, '../../styles')] }).css;
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selector: m[1].trim(),
    body: m[2].replace(/\s+/g, ' ').trim(),
  }));
  const body = (selector: string) => {
    const found = rules.filter((r) => r.selector === selector);
    expect([selector, found.length]).toEqual([selector, 1]);
    return found[0].body;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
  });

  const render = (surface: AlertSurface | null, variant: AlertVariant = 'info') => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.surface.set(surface);
    fixture.componentInstance.variant.set(variant);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('lc-alert') as HTMLElement;
  };

  it('AC-7: the type is exported from the entry and the input defaults to tint', () => {
    const surfaces: AlertSurface[] = ['tint', 'solid'];
    expect(surfaces).toHaveLength(2);
    expect(entry.AlertComponent).toBe(AlertComponent);
    const fixture = TestBed.createComponent(AlertComponent);
    expect(fixture.componentInstance.surface()).toBe('tint');
  });

  it('AC-7: solid sets lc-alert--solid on the host, in the serialised HTML', () => {
    for (const variant of ['info', 'success', 'warning', 'error'] as const) {
      const host = render('solid', variant);
      expect(host.className.split(' ').sort()).toEqual(['lc-alert', 'lc-alert--solid', `lc-alert--${variant}`, 'lc-alert--with-icon'].sort());
      expect(host.outerHTML).toMatch(/^<lc-alert [^>]*class="[^"]*lc-alert--solid/);
    }
  });

  it('AC-12: unset and tint render the 3.61 host classes, no solid class', () => {
    const unset = render(null);
    const tint = render('tint');
    expect(unset.className).toBe('lc-alert lc-alert--info lc-alert--with-icon');
    expect(tint.className).toBe(unset.className);
    expect(tint.outerHTML.replace(/lc-alert-\d+/g, 'ID')).toBe(unset.outerHTML.replace(/lc-alert-\d+/g, 'ID'));
  });

  it('AC-9: solid has the floating-bar shadow through --lc-alert-shadow; no other rule sets a shadow', () => {
    expect(body('.lc-alert--solid')).toBe('box-shadow: var(--lc-alert-shadow, var(--shadow-floating-bar));');
    expect(rules.filter((r) => /box-shadow/.test(r.body)).map((r) => r.selector)).toEqual(['.lc-alert--solid']);
  });

  it('AC-9/AC-11: solid lays the tint (or --lc-alert-bg) as an image over the opaque floating-bar surface', () => {
    for (const variant of ['info', 'success', 'warning', 'error']) {
      const tint = body(`.lc-alert--${variant}`).match(/background-color: var\(--lc-alert-bg, (rgba\([^)]+\))\);/);
      expect(tint).not.toBeNull();
      const t = (tint as RegExpMatchArray)[1];
      expect(body(`.lc-alert--solid.lc-alert--${variant}`)).toBe(
        'background-color: var(--color-floating-bar-surface, var(--color-surface)); ' +
          `background-image: linear-gradient(var(--lc-alert-bg, ${t}), var(--lc-alert-bg, ${t}));`
      );
    }
  });

  it('AC-11: the border and colour hooks stay on the variant rule; forced colours drop the image', () => {
    expect(rules.filter((r) => r.selector.includes('lc-alert--solid') && /border|color:/.test(r.body.replace(/background-color/g, '')))).toEqual([]);
    expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.lc-alert\.lc-alert--solid \{\s*background-image: none;\s*\}/);
  });

  it('AC-11: the kit still declares no public hook (a value on an ancestor wins)', () => {
    expect(css).not.toMatch(/--lc-alert-[\w-]+\s*:/);
  });
});
