import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ProgressBarComponent } from './progress-bar.component';
import { ProgressRingComponent } from '../progress-ring/progress-ring.component';

/**
 * 3.53 (request 074, finance-intelligence designsprache-2-2026-12-05 row 6,
 * AC-25): `color="neutral"` on lc-progress-bar and lc-progress-ring, from
 * `--color-neutral-graphic` (contrast in theme-contrast.spec). `primary`
 * stays the default; track, label and forced colours are shared.
 */
describe('progress color neutral (3.53, request 074)', () => {
  const bar = compile(resolve(__dirname, 'progress-bar.component.scss')).css;
  const ring = compile(resolve(__dirname, '../progress-ring/progress-ring.component.scss')).css;

  it('the bar fill and the circular arc read --color-neutral-graphic', () => {
    expect(bar).toMatch(/\.progress-bar--neutral \.progress-bar__fill \{\s*background-color: var\(--color-neutral-graphic\);\s*\}/);
    expect(bar).toMatch(/\.progress-bar-circular--neutral \.progress-bar-circular__fill \{\s*stroke: var\(--color-neutral-graphic\);\s*\}/);
  });

  it('the ring arc reads it', () => {
    expect(ring).toMatch(/\.lc-progress-ring__value--neutral \{\s*stroke: var\(--color-neutral-graphic\);\s*\}/);
  });

  it('renders the neutral classes; primary stays the default', () => {
    const b = TestBed.createComponent(ProgressBarComponent);
    expect(b.componentInstance.color()).toBe('primary');
    b.componentRef.setInput('value', 40);
    b.componentRef.setInput('color', 'neutral');
    b.detectChanges();
    expect((b.nativeElement as HTMLElement).querySelector('.progress-bar--neutral .progress-bar__fill')).not.toBeNull();

    const r = TestBed.createComponent(ProgressRingComponent);
    expect(r.componentInstance.color()).toBe('primary');
    r.componentRef.setInput('value', 40);
    r.componentRef.setInput('color', 'neutral');
    r.detectChanges();
    expect((r.nativeElement as HTMLElement).querySelector('.lc-progress-ring__value--neutral')).not.toBeNull();
  });
});
