import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ProgressBarComponent } from './progress-bar.component';
import { ProgressRingComponent } from '../progress-ring/progress-ring.component';

/**
 * `tone="neutral"` on lc-progress-bar and lc-progress-ring: a share that is
 * neither good nor bad, drawn in `--lc-signal-neutral` (contrast in
 * role-contrast.spec). `primary` stays the default.
 */
describe('progress tone neutral', () => {
  const bar = compile(resolve(__dirname, 'progress-bar.component.scss')).css;
  const ring = compile(resolve(__dirname, '../progress-ring/progress-ring.component.scss')).css;

  it('the bar fill reads the neutral signal through the mark variable', () => {
    expect(bar).toMatch(/\.progress-bar--neutral \{[^}]*--_tone-mark: var\(--lc-signal-neutral\);/);
    expect(bar).toMatch(/\.progress-bar__fill \{[^}]*background-color: var\(--_tone-mark\);/);
  });

  it('the ring arc reads the neutral signal through the mark variable', () => {
    expect(ring).toMatch(/\.lc-progress-ring--neutral \{[^}]*--_tone-mark: var\(--lc-signal-neutral\);/);
    expect(ring).toMatch(/\.lc-progress-ring__value \{\s*stroke: var\(--_tone-mark\);/);
  });

  it('renders the neutral classes; primary stays the default', () => {
    const b = TestBed.createComponent(ProgressBarComponent);
    expect(b.componentInstance.tone()).toBe('primary');
    b.componentRef.setInput('value', 40);
    b.componentRef.setInput('tone', 'neutral');
    b.detectChanges();
    expect((b.nativeElement as HTMLElement).querySelector('.progress-bar--neutral .progress-bar__fill')).not.toBeNull();

    const r = TestBed.createComponent(ProgressRingComponent);
    expect(r.componentInstance.tone()).toBe('primary');
    r.componentRef.setInput('value', 40);
    r.componentRef.setInput('tone', 'neutral');
    r.detectChanges();
    expect((r.nativeElement as HTMLElement).querySelector('svg.lc-progress-ring--neutral')).not.toBeNull();
  });
});
