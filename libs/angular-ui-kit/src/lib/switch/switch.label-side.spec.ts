import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { SwitchComponent, type SwitchLabelWeight } from './switch.component';
import { audit, violations } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';

/**
 * 3.60 (AC-6, D-4 … D-4c):
 * `labelPosition="end"` draws the label at the track's inline end (the
 * 3.59 `row-reverse` put it on the left), the checked thumb travels toward the
 * inline end in RTL, and forced colours draw the track and thumb in system
 * colours (before: both Canvas, 1.00:1).
 */
@Component({
  standalone: true,
  imports: [SwitchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<lc-switch label="Benachrichtigungen per E-Mail" [helperText]="help()" [labelPosition]="position()" />`,
})
class Host {
  readonly position = signal<'start' | 'end'>('end');
  readonly help = signal('');
}

describe('lc-switch label side (3.60)', () => {
  const css = '\n' + compile(resolve(__dirname, 'switch.component.scss'), { loadPaths: [resolve(__dirname, '../../styles')] }).css;
  const flat = css.replace(/\s+/g, ' ');
  const rule = (selector: string, from = 0): string => {
    const start = css.indexOf(`\n${selector} {`, from);
    expect([selector, start > -1]).toEqual([selector, true]);
    return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start)).trim().replace(/\s+/g, ' ');
  };

  it('documents the side and its default for the MCP (review r1 F-2)', () => {
    const src = readFileSync(resolve(__dirname, 'switch.component.ts'), 'utf8');
    const doc = src.slice(src.lastIndexOf('/**', src.indexOf('readonly labelPosition')), src.indexOf('readonly labelPosition'));
    expect(doc).toContain("@default 'end'");
    expect(doc.replace(/\s*\*\s*/g, ' ')).toContain("`'end'` after the track (inline end), `'start'` before it (inline start); RTL mirrors both.");
  });

  it('no rule reverses the row or packs it at the end (D-4)', () => {
    expect(flat).not.toContain('row-reverse');
    expect(flat).not.toContain('flex-end');
    expect(rule('.lc-switch-wrapper')).toContain('flex-direction: row;');
  });

  it('in a full-width row the text takes what the switch leaves (4.0)', () => {
    expect(rule(':host(.lc-switch--full-width)')).toBe('display: block;');
    expect(flat).toContain(
      ':host(.lc-switch--full-width) .lc-switch-wrapper > .lc-switch-label, :host(.lc-switch--full-width) .lc-switch-wrapper > .lc-switch-text { flex: 1 1 auto; }',
    );
  });

  it('a semibold label only with `labelWeight` (4.2)', () => {
    const sheet = 'switch/switch.component.scss';
    expect(valuesOf(sheet, '.lc-switch-label')['font-weight']).toBe('var(--lc-font-weight-medium)');
    expect(valuesOf(sheet, ':host(.lc-switch--label-semibold) .lc-switch-label')).toEqual({ 'font-weight': 'var(--lc-font-weight-semibold)' });

    const fixture = TestBed.createComponent(SwitchComponent);
    const host = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('label', 'Benachrichtigungen per E-Mail');
    fixture.detectChanges();
    expect(host.className).toBe('');
    fixture.componentRef.setInput('labelWeight', 'semibold' satisfies SwitchLabelWeight);
    fixture.detectChanges();
    expect(host.className).toBe('lc-switch--label-semibold');
  });

  it.each([
    ['with help text', 'Nur wichtige Hinweise'],
    ['without help text', ''],
  ])('DOM order is the side, %s: end = button then text, start = text then button', (_k, help) => {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.help.set(help);
    const order = (): string[] =>
      [...(fixture.nativeElement.querySelector('.lc-switch-wrapper') as HTMLElement).children].map((c) =>
        c.tagName === 'BUTTON' ? 'button' : 'text',
      );
    fixture.detectChanges();
    expect(order()).toEqual(['button', 'text']);
    fixture.componentInstance.position.set('start');
    fixture.detectChanges();
    expect(order()).toEqual(['text', 'button']);
  });

  it('the label still names and toggles the switch, axe passes (both sides)', async () => {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    document.body.appendChild(fixture.nativeElement);
    for (const position of ['end', 'start'] as const) {
      fixture.componentInstance.position.set(position);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
      const before = button.getAttribute('aria-checked');
      (fixture.nativeElement.querySelector('label') as HTMLLabelElement).click();
      fixture.detectChanges();
      expect(button.getAttribute('aria-checked')).not.toBe(before);
      expect(violations(await audit(fixture.nativeElement))).toEqual([]);
    }
    (fixture.nativeElement as HTMLElement).remove();
  });

  describe('RTL thumb (D-4b)', () => {
    it('declares the travel direction on the switch, -1 in RTL', () => {
      expect(flat).toMatch(/\.lc-switch \{[^}]*--_lc-switch-dir: 1;/);
      expect(rule('.lc-switch:dir(rtl)')).toBe('--_lc-switch-dir: -1;');
    });

    it.each([
      ['sm', '1.25rem'],
      ['md', '1rem'],
      ['lg', '1.75rem'],
    ])('%s: the checked thumb moves by the direction times its 3.59 travel (%s)', (size, travel) => {
      expect(rule(`.lc-switch.lc-switch--${size}.lc-switch--checked .lc-switch-thumb`)).toBe(
        `transform: translateX(calc(var(--_lc-switch-dir) * ${travel}));`,
      );
    });
  });

  describe('forced colours (D-4c, WCAG 1.4.11)', () => {
    const fc = css.slice(css.indexOf('@media (forced-colors: active)'));
    const fcRule = (selector: string): string => {
      const start = fc.indexOf(`\n  ${selector} {`);
      expect([selector, start > -1]).toEqual([selector, true]);
      return fc.slice(fc.indexOf('{', start) + 1, fc.indexOf('}', start)).trim().replace(/\s+/g, ' ');
    };

    it('track: CanvasText border in place of 1 px padding (box unchanged), Canvas fill; thumb CanvasText', () => {
      expect(rule('.lc-switch-track')).toContain('padding: 2px;');
      expect(fcRule('.lc-switch-wrapper .lc-switch .lc-switch-track')).toBe(
        'forced-color-adjust: none; border: 1px solid CanvasText; padding: 1px; background-color: Canvas; box-shadow: none;',
      );
      expect(fcRule('.lc-switch-wrapper .lc-switch .lc-switch-thumb')).toBe(
        'forced-color-adjust: none; background-color: CanvasText; box-shadow: none;',
      );
    });

    it('checked: Highlight track, HighlightText thumb; disabled (last, wins over checked): GrayText', () => {
      expect(fcRule('.lc-switch-wrapper .lc-switch.lc-switch--checked .lc-switch-track')).toBe('border-color: Highlight; background-color: Highlight; box-shadow: none;');
      expect(fcRule('.lc-switch-wrapper .lc-switch.lc-switch--checked .lc-switch-thumb')).toBe('background-color: HighlightText;');
      expect(fcRule('.lc-switch-wrapper .lc-switch.lc-switch--disabled .lc-switch-track')).toBe('border-color: GrayText; background-color: Canvas;');
      expect(fcRule('.lc-switch-wrapper .lc-switch.lc-switch--disabled .lc-switch-thumb')).toBe('background-color: GrayText;');
      expect(fc.indexOf('.lc-switch--disabled .lc-switch-track')).toBeGreaterThan(fc.indexOf('.lc-switch--checked .lc-switch-track'));
      expect(fcRule('.lc-switch:focus-visible')).toBe('outline-color: Highlight;');
    });

    // Emulated encapsulation adds one [_ngcontent] attribute per compound, so
    // the weight is the class count plus the compound count.
    it('each forced-colours track rule out-weighs every colour rule on the track (emulated weight)', () => {
      const classes = (sel: string): number => (sel.match(/[.[:]/g) ?? []).length + sel.split(/\s+/).length;
      const colourRules = [...css.matchAll(/\n([^{}\n@]+\.lc-switch-track) \{[^}]*background-color:/g)]
        .map(([, sel]) => sel.trim())
        .filter((sel) => !sel.startsWith('.lc-switch-wrapper'));
      expect(colourRules.length).toBeGreaterThanOrEqual(1);
      const strongest = Math.max(...colourRules.map(classes));
      expect(classes('.lc-switch-wrapper .lc-switch .lc-switch-track')).toBeGreaterThanOrEqual(strongest);
      expect(classes('.lc-switch-wrapper .lc-switch.lc-switch--checked .lc-switch-track')).toBeGreaterThan(strongest);
    });
  });
});
