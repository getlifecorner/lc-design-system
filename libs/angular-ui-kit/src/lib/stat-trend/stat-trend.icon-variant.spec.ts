import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { IconComponent } from '@lifecorner/angular-ui-kit/icon';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { StatTrendComponent, type StatTrendIconVariant } from './stat-trend.component';

/**
 * 4.1: `iconVariant="plain"` shows the header icon without its tile, as large as the label's
 * text and in its colour. jsdom lays nothing out: sizes and positions are measured in the story
 * *Six Figures with Plain Icons (EN, DE)*.
 */
const SHEET = 'stat-trend/stat-trend.component.scss';
const PLAIN = ':host(.lc-stat-trend--icon-plain)';

describe('lc-stat-trend: iconVariant (4.1)', () => {
  let fixture: ComponentFixture<StatTrendComponent>;
  const host = () => fixture.nativeElement as HTMLElement;
  /** The header with its children, without the comment anchors and the glyph inside the icon. */
  const header = () => [...(host().querySelector('.lc-stat-trend__header')?.children ?? [])].map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].sort().join('.')}`);
  const render = (inputs: Record<string, unknown> = {}) => {
    fixture = TestBed.createComponent(StatTrendComponent);
    for (const [name, value] of Object.entries({ label: 'Hours', value: '412', change: '+3.0%', icon: 'clock', ...inputs })) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  };

  it("is 'tile' unless set and adds no class", () => {
    render();
    expect(fixture.componentInstance.iconVariant()).toBe('tile');
    expect(host().className).toBe('');
  });

  it.each<[StatTrendIconVariant, string]>([['plain', 'lc-stat-trend--icon-plain'], ['tile', '']])("'%s' gives the host the class '%s' and leaves the header as it is", (iconVariant, expected) => {
    render();
    const before = header();
    fixture.componentRef.setInput('iconVariant', iconVariant);
    fixture.detectChanges();
    expect(host().className).toBe(expected);
    expect(header()).toEqual(before);
    expect(before).toHaveLength(2);
    expect((fixture.debugElement.query(By.directive(IconComponent)).componentInstance as IconComponent).decorative()).toBe(true);
  });

  it('stands beside the other host classes', () => {
    render({ iconVariant: 'plain', fullWidth: true, iconPosition: 'after-label' });
    expect([...host().classList].sort()).toEqual(['lc-stat-trend--full-width', 'lc-stat-trend--icon-after-label', 'lc-stat-trend--icon-plain']);
  });

  it("the plain glyph takes the label's size and ink, without tile and padding", () => {
    expect(valuesOf(SHEET, `${PLAIN} .lc-stat-trend__header-icon`)).toEqual({
      '--lc-icon-size': 'var(--lc-text-sm)',
      'inline-size': 'auto',
      'block-size': 'auto',
      padding: '0',
      background: 'none',
      color: 'var(--lc-ink-2)',
    });
  });

  it('beside a slot the label leaves room for the glyph and the gap', () => {
    const label = '.lc-stat-trend__header:has(> [stat-trend-end]) > .lc-stat-trend__label:has(+ .lc-stat-trend__header-icon)';
    expect(valuesOf(SHEET, `${PLAIN} ${label}`)).toEqual({ 'max-inline-size': 'calc(100% - var(--lc-text-sm) - 0.5rem)' });
    expect(valuesOf(SHEET, label)).toEqual({ 'max-inline-size': 'calc(100% - 1.625rem - 0.5rem)' });
  });

  it('every rule of the plain icon needs the class and none changes the tile', () => {
    const rules = rulesOf(SHEET).filter((rule) => rule.selectors.some((selector) => selector.includes('icon-plain')));
    expect(rules.map((rule) => rule.selectors.length)).toEqual([1, 1]);
    expect(rules.every((rule) => rule.selectors[0].startsWith(`${PLAIN} `))).toBe(true);
    expect(valuesOf(SHEET, '.lc-stat-trend__header-icon')).toMatchObject({ padding: '0.3125rem', 'background-color': 'var(--lc-selected)', color: 'var(--lc-on-selected)' });
  });

  it('documents the default for the docs and the manifest', () => {
    const source = readFileSync(resolve(__dirname, 'stat-trend.component.ts'), 'utf8');
    expect(source).toMatch(/@default 'tile'\n\s*\*\/\n\s*iconVariant = input<StatTrendIconVariant>\('tile'\);/);
  });
});
