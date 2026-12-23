import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { ProgressBarComponent } from './progress-bar.component';

describe('progress bar in an area colour (4.0)', () => {
  const css = compile(resolve(__dirname, 'progress-bar.component.scss')).css;

  const classes = (inputs: Record<string, unknown>): string => {
    const fixture = TestBed.createComponent(ProgressBarComponent);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector('[role=progressbar]')?.className.split(' ').sort().join(' ') ?? '';
  };

  it('takes the area colour instead of `color`; without it the classes are as before', () => {
    expect(classes({})).toBe('progress-bar progress-bar--md progress-bar--primary');
    expect(classes({ accent: 0 })).toBe('progress-bar progress-bar--accent-0 progress-bar--md');
    expect(classes({ accent: 3, color: 'error' })).toBe('progress-bar progress-bar--accent-3 progress-bar--md');
    expect(classes({ accent: 3, variant: 'circular' })).toBe('progress-bar-circular progress-bar-circular--accent-3 progress-bar-circular--md');
  });

  it.each([0, 1, 2, 3, 4, 5, 6])('area %i fills with the role and tints the track', (n) => {
    expect(css).toMatch(new RegExp(`\\.progress-bar--accent-${n} \\.progress-bar__fill \\{\\s*background-color: var\\(--lc-area-${n}\\);`));
    expect(css).toMatch(new RegExp(`\\.progress-bar--accent-${n} \\.progress-bar__track \\{\\s*background-color: light-dark\\(color-mix\\(in oklab, var\\(--lc-area-${n}\\) 17%`));
    expect(css).toMatch(new RegExp(`\\.progress-bar-circular--accent-${n} \\.progress-bar-circular__fill \\{\\s*stroke: var\\(--lc-area-${n}\\);`));
  });
});
