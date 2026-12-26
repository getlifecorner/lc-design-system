import { TestBed } from '@angular/core/testing';
import { resolve } from 'path';
import { compile } from 'sass';
import { AvatarComponent } from './avatar.component';

/**
 * 3.59, WCAG 1.4.1 / 1.4.11: the status dot
 * shows whole (a status avatar doesn't clip), is larger, and has a shape per
 * status (online solid, away crescent, busy bar, offline hollow) in inks that
 * hold 3:1 against its ring (contrast in `theme-contrast.spec.ts`). jsdom
 * applies no stylesheets, so the rules are read from the compiled SCSS; the
 * look is proven by the story `data-display-avatar--status-sizes`.
 */
const css = '\n' + compile(resolve(__dirname, 'avatar.component.scss')).css;

/** The declarations of the first rule whose selector list is exactly `selector`. */
function rule(selector: string, text = css): string {
  const at = text.indexOf(`\n${selector} {`);
  expect([selector, at > -1]).toEqual([selector, true]);
  const open = text.indexOf('{', at);
  return text.slice(open + 1, text.indexOf('}', open));
}

const decl = (body: string, property: string) => body.match(new RegExp(`(?:^|[;{\\s])${property}: ([^;]+);`))?.[1].trim();

describe('lc-avatar status dot', () => {
  it('a status avatar does not clip its dot; the base avatar still clips', () => {
    expect(decl(rule('.lc-avatar'), 'overflow')).toBe('hidden');
    expect(decl(rule('.lc-avatar--with-status'), 'overflow')).toBe('visible');
    // After the base rule, so it wins at equal weight.
    expect(css.indexOf('\n.lc-avatar--with-status {')).toBeGreaterThan(css.indexOf('\n.lc-avatar {'));
  });

  it('the dot: corner, round, ring in the private gap colour', () => {
    const dot = rule('.lc-avatar__status');
    expect([decl(dot, 'inset-inline-end'), decl(dot, 'bottom'), decl(dot, 'border-radius')]).toEqual(['0', '0', '50%']);
    expect(decl(dot, '--_lc-avatar-dot-gap')).toBe('var(--lc-surface)');
    expect(decl(dot, 'border')).toBe('2px solid var(--_lc-avatar-dot-gap)');
    expect(dot).not.toMatch(/background/);
  });

  // 4.1: a share of the box, so the dot follows `--lc-avatar-size`; without it the same lengths as before.
  it.each([
    ['xs', '1.5rem', 0.5, '1px'],
    ['xs-sm', '1.75rem', 0.5625, '1.5px'],
    ['sm', '2rem', 0.625, '1.5px'],
    ['md', '2.5rem', 0.75, '2px'],
    ['lg', '3rem', 0.875, '2px'],
    ['lg-xl', '3.5rem', 1, '2px'],
    ['xl', '4rem', 1.125, '2px'],
  ])('size %s: of a box of %s a dot of %s rem, ring %s', (size, box, edge, ring) => {
    const body = rule(`.lc-avatar--${size} .lc-avatar__status`);
    const [, fallback, dot, px] = decl(body, 'width')?.match(/^calc\(var\(--lc-avatar-size, ([\d.]+rem)\) \* (\d+) \/ (\d+)\)$/) ?? [];
    expect([fallback, (parseFloat(fallback) * Number(dot)) / Number(px)]).toEqual([box, edge]);
    expect([decl(body, 'height'), decl(body, 'border-width')]).toEqual([decl(body, 'width'), ring]);
  });

  it.each([
    ['online', 'var(--lc-signal-success)', 'var(--_lc-avatar-dot)'],
    [
      'away',
      'var(--lc-signal-warning)',
      'radial-gradient(circle at 20% 20%, var(--_lc-avatar-dot-gap) calc(34% - 0.5px), transparent calc(34% + 0.5px)), var(--_lc-avatar-dot)',
    ],
    [
      'busy',
      'var(--lc-signal-danger)',
      'linear-gradient(var(--_lc-avatar-dot-gap), var(--_lc-avatar-dot-gap)) center/64% 30% no-repeat, var(--_lc-avatar-dot)',
    ],
    [
      'offline',
      'var(--lc-ink-3)',
      'radial-gradient(circle closest-side, var(--_lc-avatar-dot-gap) calc(50% - 0.5px), var(--_lc-avatar-dot) calc(50% + 0.5px))',
    ],
  ])('%s: ink %s and its shape', (status, ink, background) => {
    const body = rule(`.lc-avatar__status--${status}`);
    expect([decl(body, '--_lc-avatar-dot'), decl(body, 'background')]).toEqual([ink, background]);
    expect(body).not.toMatch(/background-color/);
  });

  it('forced colours keep the shapes: own colours, CanvasText on Canvas, after the modifiers', () => {
    const blocks = [...css.matchAll(/\n@media \(forced-colors: active\) \{([\s\S]*?)\n\}/g)];
    const dotBlock = blocks.find((m) => m[1].includes('\n  .lc-avatar__status {'));
    expect(dotBlock).toBeDefined();
    const [, inner = ''] = dotBlock ?? [];
    const at = dotBlock?.index ?? -1;
    const body = rule('  .lc-avatar__status', inner);
    expect([decl(body, 'forced-color-adjust'), decl(body, '--_lc-avatar-dot'), decl(body, '--_lc-avatar-dot-gap')]).toEqual([
      'none',
      'CanvasText',
      'Canvas',
    ]);
    for (const status of ['online', 'away', 'busy', 'offline']) {
      expect([status, at > css.indexOf(`\n.lc-avatar__status--${status} {`)]).toEqual([status, true]);
    }
  });

  it('declares no public hook for the dot', () => {
    expect(css).not.toMatch(/--lc-avatar-(dot|status)/);
  });

  describe('DOM', () => {
    const render = (inputs: Record<string, unknown>) => {
      TestBed.configureTestingModule({ imports: [AvatarComponent] });
      const fixture = TestBed.createComponent(AvatarComponent);
      for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
      fixture.detectChanges();
      return fixture.nativeElement as HTMLElement;
    };
    const clean = (html: string) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/\s_ng(content|host)-[\w-]+=""/g, '');

    it.each(['online', 'away', 'busy', 'offline'])('%s: one dot span, the status class, aria-hidden', (status) => {
      const host = render({ name: 'Lena Brandt', size: 'lg', status });
      const box = host.querySelector('.lc-avatar') as HTMLElement;
      expect(box.classList).toContain('lc-avatar--with-status');
      const dots = box.querySelectorAll('span.lc-avatar__status');
      expect(dots.length).toBe(1);
      expect(dots[0].className).toBe(`lc-avatar__status lc-avatar__status--${status}`);
      expect(dots[0].getAttribute('aria-hidden')).toBe('true');
    });

    // Default rendering pinned: an avatar without `status` renders exactly as in 3.58.1.
    it('without a status: the DOM of 3.58.1', () => {
      const host = render({ name: 'Lena Brandt', size: 'lg' });
      expect(clean(host.innerHTML)).toBe(
        '<div class="lc-avatar lc-avatar--lg" role="img" aria-label="Lena Brandt"><span class="lc-avatar__initials">LB</span></div>',
      );
    });
  });
});
