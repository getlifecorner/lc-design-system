import { ComponentFixture, TestBed } from '@angular/core/testing';
import { reflectComponentType } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { EmptyStateComponent, type EmptyStateAlign } from './empty-state.component';

/** `align="start"` (since 4.1): icon, title, message and action at the start edge of a card. */
const FILE = 'empty-state/empty-state.component.scss';
const TILE = '.empty-state--start:has(> .empty-state__icon)';

describe('EmptyStateComponent, align (4.1)', () => {
  let fixture: ComponentFixture<EmptyStateComponent>;

  const root = () => fixture.nativeElement.querySelector('.empty-state') as HTMLElement;
  const classes = () => [...root().classList].sort();
  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [EmptyStateComponent], providers: [provideHttpClient(withXhr())] });
    fixture = TestBed.createComponent(EmptyStateComponent);
    fixture.detectChanges();
  });

  it('is an optional input, documented with @default', () => {
    expect(reflectComponentType(EmptyStateComponent)?.inputs.map((input) => input.propName)).toContain('align');
    const align: EmptyStateAlign = fixture.componentInstance.align();
    expect(align).toBe('center');
    const source = readFileSync(resolve(__dirname, 'empty-state.component.ts'), 'utf-8');
    expect(source).toMatch(/@default 'center'\s*\*\/\s*readonly align = input<EmptyStateAlign>\('center'\);/);
  });

  it('without it the classes are those of 4.0', () => {
    expect(classes()).toEqual(['empty-state', 'empty-state--md']);
    set({ align: 'center', size: 'lg', iconTone: 'primary', messageSize: 'md' });
    expect(classes()).toEqual(['empty-state', 'empty-state--lg', 'empty-state--message-md', 'empty-state--tone-primary']);
  });

  it('`start` adds one class; the parts and their order stay', () => {
    set({ icon: 'truck', title: 'No delivery planned', message: 'It appears here as soon as one is ordered.' });
    const parts = () => [...root().children].map((part) => [part.localName, part.classList[0]]);
    const before = parts();
    set({ align: 'start' });
    expect(classes()).toEqual(['empty-state', 'empty-state--md', 'empty-state--start']);
    expect(parts()).toEqual(before);
    expect(before).toEqual([['span', 'empty-state__icon'], ['h3', 'empty-state__heading'], ['p', 'empty-state__message']]);
    expect(root().getAttribute('role')).toBe('status');
  });

  describe('styles', () => {
    it('the host has no rule and nothing is a container, so the width that the content asks for stays', () => {
      expect(rulesOf(FILE).flatMap((rule) => rule.selectors).filter((selector) => selector.includes(':host'))).toEqual([]);
      expect(rulesOf(FILE).flatMap((rule) => Object.keys(rule.body)).filter((name) => name.startsWith('contain'))).toEqual([]);
    });

    it('everything stands at the start edge, without block padding', () => {
      expect(valuesOf(FILE, '.empty-state--start')).toEqual({
        position: 'relative',
        'box-sizing': 'border-box',
        'align-items': 'flex-start',
        'justify-content': 'flex-start',
        gap: 'var(--lc-gap)',
        padding: '0',
        'text-align': 'start',
      });
    });

    it('the tile is beside the text from 30rem of the own width and above it below that, never both', () => {
      expect(valuesOf(FILE, '.empty-state--start > .empty-state__icon')).toEqual({ position: 'absolute', 'inset-block-start': '0', 'inset-inline-start': '0' });
      const tile = valuesOf(FILE, TILE);
      // Stated reason (4.2): both read the private values of `iconVariant="plain"`; the fallbacks are the 48 px and the gap of 4.1.
      expect(tile).toEqual({
        '--_es-room': 'calc(var(--_es-icon, 48px) + var(--_es-gap, var(--lc-gap)))',
        '--_es-above': 'clamp(0px, (30rem - 100%) * 9999, var(--_es-room))',
        'min-block-size': 'var(--_es-icon, 48px)',
        'padding-block-start': 'var(--_es-above)',
        'padding-inline-start': 'calc(var(--_es-room) - var(--_es-above))',
      });

      const room = 48 + 14;
      const above = (width: number) => Math.min(Math.max(0, (30 * 16 - width) * 9999), room);
      // 1/64 px is the smallest step of a width in the browsers.
      expect([320, 480 - 1 / 64, 480, 640].map((width) => [above(width), room - above(width)])).toEqual([[62, 0], [62, 0], [0, 62], [0, 62]]);
    });

    it('the title is as large as the text, but 20 px with `size="lg"` and `messageSize="md"`', () => {
      const small = '.empty-state--start:not(.empty-state--lg, .empty-state--message-md) .empty-state__heading';
      expect(valuesOf(FILE, small)).toEqual({ 'font-size': 'var(--lc-text)', 'line-height': 'var(--lc-line-height-normal)' });
      expect(valuesOf(FILE, '.empty-state--lg .empty-state__heading')['font-size']).toBe('var(--lc-font-size-xl)');
      expect(valuesOf(FILE, '.empty-state--message-md .empty-state__heading')['font-size']).toBe('var(--lc-font-size-xl)');
      expect(valuesOf(FILE, '.empty-state--start .empty-state__heading + .empty-state__message')).toEqual({ 'margin-block-start': 'calc(var(--lc-space-1) - var(--lc-gap))' });
    });
  });
});
