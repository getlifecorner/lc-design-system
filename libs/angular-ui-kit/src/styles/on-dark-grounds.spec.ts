import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { compile } from 'sass';

/**
 * 4.0: the header and the side navigation in the brand colour, and a band, are dark on
 * a light page. What picks a colour or a file for a dark ground follows them there.
 */
const css = (file: string): string => compile(resolve(__dirname, '../lib', file)).css;
const rule = (sheet: string, selector: string): string => {
  const at = sheet.indexOf(`\n${selector} {`);
  expect([selector, at > -1]).toEqual([selector, true]);
  return sheet.slice(at, sheet.indexOf('}', at));
};

describe('parts on a dark ground of a light page', () => {
  it('lc-logo shows the dark source in the frame, on a band and in a dark part', () => {
    const sheet = css('logo/logo.component.scss');
    const grounds = [
      '.lc-theme-dark',
      '.lc-band',
      ...['.lc-app-shell__header', '.lc-app-shell__nav', '.lc-frame'].map((part) => `:not([data-lc-frame=light]) ${part}`),
    ];
    for (const ground of grounds) {
      const context = `:host-context(:root${ground.startsWith(':') ? '' : ' '}${ground})`;
      const at = sheet.indexOf(`${context} .lc-logo--dark-src`);
      expect([context, at > -1]).toEqual([context, true]);
      expect(sheet.slice(sheet.indexOf('{', at), sheet.indexOf('}', at))).toContain('display: block');
    }
    // A light part comes first, so a band in it still counts as dark.
    expect(sheet.indexOf('.lc-theme-light')).toBeLessThan(sheet.indexOf('.lc-band'));
    // A bright band has dark text: the light source again, after the rule of the band.
    const bright = sheet.indexOf(':host-context(:root .lc-band--bright) .lc-logo--dark-src');
    expect(bright).toBeGreaterThan(sheet.indexOf(':host-context(:root .lc-band) .lc-logo--dark-src'));
    expect(sheet.slice(sheet.indexOf('{', bright), sheet.indexOf('}', bright))).toContain('display: none');
  });

  it('the thumb of lc-switch takes the colour that stands on the primary fill, which is white on a band', () => {
    const sheet = css('switch/switch.component.scss');
    expect(rule(sheet, '.lc-switch--checked.lc-switch--primary')).toContain('--_thumb: var(--lc-on-fill);');
    expect(rule(sheet, '.lc-switch--checked')).toContain('--_thumb: var(--lc-on-dark);');
    expect(rule(sheet, '.lc-switch-thumb')).toContain('background-color: var(--_thumb, var(--_line, var(--lc-field-line)));');
  });

  it('a switch with a meaning has the signal colour and the ink that reads on it, not the fill for white text', () => {
    const sheet = css('switch/switch.component.scss');
    const toned = ['success', 'warning', 'danger', 'info'].map((tone) => `.lc-switch--checked.lc-switch--${tone}`);
    const body = rule(sheet, toned.join(',\n'));
    expect(body).toContain('--_track: var(--_tone-mark);');
    expect(body).toContain('--_thumb: var(--lc-on-tone);');
    expect(rule(sheet, '.lc-switch--checked .lc-switch-track')).toContain('background-color: var(--_track, var(--_tone-fill));');
  });

  it('hosts that carry the roles of a band or the frame leave the ground to their panel', () => {
    for (const file of ['hero/hero.component.scss', 'summary-band/summary-band.component.scss', 'sidenav/sidenav.component.scss', 'sidenav-placeholder/sidenav-placeholder.component.scss']) {
      const sheet = `\n${css(file)}`;
      expect([file, /\n:host \{[^}]*background: none;/.test(sheet)]).toEqual([file, true]);
    }
  });
});

describe('classes on a host', () => {
  // A plain `.section-…` rule is scoped to the component's content and never matches its host.
  it('lc-section sets its space and its ground on the host', () => {
    const source = readFileSync(resolve(__dirname, '../lib/section/section.component.scss'), 'utf-8');
    expect(source).not.toMatch(/^\.section-/m);
    expect(source).toMatch(/:host\(\.section-spacing-lg\)\s*\{ padding-block: var\(--lc-card-padding-xl\); \}/);
    expect(source).toMatch(/:host\(\.section-bg-sunken\)\s*\{ background-color: var\(--lc-sunken\); \}/);
  });
});
