import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ProgressBarComponent } from './progress-bar.component';

describe('progress bar in an area colour', () => {
  const css = compile(resolve(__dirname, 'progress-bar.component.scss')).css;

  const classes = (inputs: Record<string, unknown>): string => {
    const fixture = TestBed.createComponent(ProgressBarComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('[role=progressbar]')?.className.split(' ').sort().join(' ') ?? '';
  };

  it('`accent` replaces `tone` as the colour; without it the classes are the tone ones', () => {
    expect(classes({})).toBe('progress-bar progress-bar--md progress-bar--primary');
    expect(classes({ accent: 0 })).toBe('progress-bar progress-bar--accent-0 progress-bar--md');
    expect(classes({ accent: 3, tone: 'danger' })).toBe('progress-bar progress-bar--accent-3 progress-bar--md');
  });

  it.each([0, 1, 2, 3, 4, 5, 6])('area %i sets the mark variable and tints the track', (n) => {
    expect(css).toMatch(new RegExp(`\\.progress-bar--accent-${n} \\{\\s*--_tone-mark: var\\(--lc-area-${n}\\);`));
    expect(css).toMatch(new RegExp(`\\.progress-bar--accent-${n} \\{[^}]*--_track: light-dark\\(\\s*color-mix\\(in oklab, var\\(--lc-area-${n}\\) 17%`));
  });
});
