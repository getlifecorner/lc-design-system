import { reflectComponentType } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { EmptyStateComponent, type EmptyStateIconVariant } from './empty-state.component';

/** `iconVariant` (since 4.2): the icon on its 48 px tile, or the glyph alone for a narrow card. */
const FILE = 'empty-state/empty-state.component.scss';

describe('EmptyStateComponent, iconVariant (4.2)', () => {
  let fixture: ComponentFixture<EmptyStateComponent>;

  const root = () => fixture.nativeElement.querySelector('.empty-state') as HTMLElement;
  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [EmptyStateComponent], providers: [provideHttpClient(withXhr())] });
    fixture = TestBed.createComponent(EmptyStateComponent);
    set({ icon: 'chart-bar', message: 'Noch keine Messwerte' });
  });

  it('is an optional input; without it the classes are those of 4.1', () => {
    expect(reflectComponentType(EmptyStateComponent)?.inputs.map((input) => input.propName)).toContain('iconVariant');
    const variant: EmptyStateIconVariant = fixture.componentInstance.iconVariant();
    expect(variant).toBe('tile');
    expect(root().className).toBe('empty-state empty-state--md');
    set({ iconVariant: 'tile', size: 'sm' });
    expect(root().className).toBe('empty-state empty-state--sm');
  });

  it('`plain` adds one class to the state; the parts stay', () => {
    const parts = root().innerHTML;
    set({ iconVariant: 'plain' });
    expect([...root().classList]).toEqual(['empty-state', 'empty-state--md', 'empty-state--icon-plain']);
    expect(root().innerHTML).toBe(parts);
  });

  describe('styles', () => {
    it('unset, the private values are the 48 px of the tile and the gap of 4.1', () => {
      expect(valuesOf(FILE, '.empty-state__icon')).toMatchObject({ width: 'var(--_es-icon, 48px)', height: 'var(--_es-icon, 48px)' });
      expect(valuesOf(FILE, '.empty-state--start:has(> .empty-state__icon)')).toMatchObject({
        '--_es-room': 'calc(var(--_es-icon, 48px) + var(--_es-gap, var(--lc-gap)))',
        'min-block-size': 'var(--_es-icon, 48px)',
      });
      const setters = rulesOf(FILE).filter((rule) => '--_es-icon' in rule.body || '--_es-gap' in rule.body);
      for (const rule of setters) for (const selector of rule.selectors) expect(selector).toContain('.empty-state--icon-plain');
    });

    it('`plain` is the glyph alone, in rem, 8 px from the text', () => {
      expect(valuesOf(FILE, '.empty-state--icon-plain')).toEqual({ '--_es-icon': '1.5rem', '--_es-gap': 'var(--lc-space-2)' });
      expect(valuesOf(FILE, '.empty-state--icon-plain.empty-state--sm')).toEqual({ '--_es-icon': '1.25rem' });
      // Two classes: over the ground of `iconTone="primary"`, which keeps its colour.
      expect(valuesOf(FILE, '.empty-state--icon-plain .empty-state__icon')).toEqual({ 'border-radius': '0', background: 'none' });
      // `--lc-icon-size` does not inherit, so it stands on the icon itself.
      expect(valuesOf(FILE, '.empty-state--icon-plain .empty-state__icon > lc-icon')).toEqual({ '--lc-icon-size': 'var(--_es-icon)' });
      const gap = Number.parseFloat(valuesOf(FILE, '.empty-state')['gap']);
      expect(valuesOf(FILE, '.empty-state--icon-plain:not(.empty-state--message-md) > .empty-state__icon')).toEqual({
        'margin-block-end': `calc(var(--_es-gap) - ${gap}rem)`,
      });
    });
  });
});
