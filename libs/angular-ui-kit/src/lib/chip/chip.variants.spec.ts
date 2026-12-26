import { TestBed } from '@angular/core/testing';
import { resolve } from 'node:path';
import { compile } from 'sass';
import { ChipComponent } from './chip.component';

/**
 * The variants and the public hooks of lc-chip. How it looks on a coloured band needs
 * no rules here: it reads the roles, and `styles/band.spec.ts` rates them.
 */
const css = '\n' + compile(resolve(__dirname, 'chip.component.scss')).css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*\n/g, '\n');

/** The declarations of every rule whose selector is exactly `selector`. */
function rule(selector: string): string {
  const bodies = [...css.matchAll(/\n([^\s{}@][^{}]*?) \{([^}]*)\}/g)].filter((m) => m[1] === selector).map((m) => m[2]);
  expect([selector, bodies.length > 0]).toEqual([selector, true]);
  return bodies.join(' ').trim().replace(/\s+/g, ' ');
}

describe('lc-chip variants', () => {
  it.each(['emphasis', 'quiet'] as const)('%s replaces the class of the tone', (variant) => {
    const fixture = TestBed.createComponent(ChipComponent);
    fixture.componentRef.setInput('tone', 'success');
    fixture.componentRef.setInput('variant', variant);
    fixture.detectChanges();
    const chip = (fixture.nativeElement as HTMLElement).firstElementChild as HTMLElement;
    expect([...chip.classList].sort()).toEqual(['lc-chip', 'lc-chip--md', `lc-chip--${variant}`].sort());
  });

  it('reads each public hook before the value of the tone or the size', () => {
    const base = rule('.lc-chip');
    expect(base).toContain(
      'background-color: var(--lc-chip-bg, var(--_tone-soft)); color: var(--lc-chip-fg, var(--_tone)); border: 1px solid var(--lc-chip-border, var(--_tone-line));',
    );
    expect(base).toContain('gap: var(--lc-chip-gap, var(--_lc-chip-gap));');
    expect(rule('.lc-chip__content')).toContain('gap: var(--lc-chip-gap, var(--_lc-chip-gap));');
  });

  // Since 4.1. The × keeps its round ring, which hugs the glyph.
  it('reads --lc-chip-radius for the chip, its action and every size with `wrap`, never for the ×', () => {
    const readers = [...css.matchAll(/\n([^\s{}@][^{}]*?) \{([^}]*)\}/g)].filter((m) => m[2].includes('border-radius')).map((m) => [m[1], /border-radius: (.*);/.exec(m[2])?.[1]]);
    expect(Object.fromEntries(readers)).toEqual({
      '.lc-chip': 'var(--lc-chip-radius, var(--lc-radius-full))',
      '.lc-chip__action': 'var(--lc-chip-radius, var(--lc-radius-full))',
      '.lc-chip__delete:focus-visible': '50%',
      '.lc-chip--wrap.lc-chip--sm': 'var(--lc-chip-radius, 0.875rem)',
      '.lc-chip--wrap.lc-chip--md': 'var(--lc-chip-radius, 1rem)',
      '.lc-chip--wrap.lc-chip--lg': 'var(--lc-chip-radius, 1.25rem)',
    });
  });

  // A hook the chip declared itself would win over the one set on an ancestor.
  it('never declares a public hook', () => {
    expect(css).not.toMatch(/[\s;{]--lc-chip-[\w-]+\s*:/);
  });

  it('draws the boundary of a clickable quiet chip in the field line; hovered it gets a ground and keeps the line', () => {
    expect(rule('.lc-chip--quiet.lc-chip--clickable')).toBe('--_tone-line: var(--lc-field-line);');
    expect(rule('.lc-chip--quiet.lc-chip--clickable:hover:not(:disabled)')).toBe(
      'background-color: var(--lc-chip-bg, var(--lc-hover)); border-color: var(--lc-chip-border, var(--_tone-line));',
    );
  });

  // `font: inherit` takes the parent's size.
  it("a clickable chip restates its size's font size", () => {
    expect(rule('.lc-chip--clickable')).toMatch(/^font: inherit;/);
    expect(rule('.lc-chip--clickable.lc-chip--sm')).toBe('font-size: var(--lc-text-sm);');
    expect(rule('.lc-chip--clickable.lc-chip--md')).toBe('font-size: var(--lc-font-size-sm);');
    expect(rule('.lc-chip--clickable.lc-chip--lg')).toBe('font-size: var(--lc-font-size-base);');
  });
});
