import { resolve } from 'path';
import { compile } from 'sass';

/**
 * both drawer close buttons (in
 * the header and the floating one) were 32 × 32. They are 44 × 44 tap targets
 * now, as in lc-modal and lc-toast. The negative margin keeps
 * the old 32 px slot, so the header height (65 px) and the icon position stay.
 * A long heading wraps and hyphenates instead of running under the button.
 */
describe('DrawerComponent close target and heading', () => {
  const css = compile(resolve(__dirname, 'drawer.component.scss')).css;
  const body = (selector: string) => {
    const at = css.search(new RegExp(`(^|\\n)${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{`));
    expect(at).toBeGreaterThan(-1);
    return css.slice(at, css.indexOf('}', at));
  };

  // Stated reason (4.0): the × is the shared part `close`; its ground on hover and its ring are the 32 px slot, not the 44 px target.
  // Stated reason (4.2): both keep their px with enlarged text (`styles/parts.spec.ts` computes them).
  it('AC-5: the close button is 44 × 44 in its old 32 px slot and never shrinks', () => {
    const close = body('.lc-drawer__close');
    expect(close).toMatch(/\sinline-size: min\(var\(--lc-touch\), 44px\);/);
    expect(close).toMatch(/\sblock-size: min\(var\(--lc-touch\), 44px\);/);
    expect(close).toMatch(/margin: calc\(\(min\(2rem, 32px\) - min\(var\(--lc-touch\), 44px\)\) \/ 2\);/);
    expect(close).toMatch(/flex: none;/);
    expect(close).toMatch(/padding: calc\(\(min\(var\(--lc-touch\), 44px\) - min\(2rem, 32px\)\) \/ 2\);/);
    expect(close).toMatch(/background-clip: content-box;/);
  });

  it('AC-5: the floating button keeps its offsets (the margin moves the box, not the icon)', () => {
    const floating = body('.lc-drawer__close--floating');
    expect(floating).toMatch(/position: absolute;/);
    expect(floating).toMatch(/top: 0\.75rem;/);
    expect(floating).toMatch(/inset-inline-end: 0\.75rem;/);
  });

  it('AC-6: the focus ring goes round the slot, clear of what stands beside it', () => {
    const ring = body('.lc-drawer__close:focus-visible');
    expect(ring).toMatch(/outline: 2px solid var\(--lc-focus\);/);
    expect(ring).toMatch(/outline-offset: calc\(-1 \* \(min\(var\(--lc-touch\), 44px\) - min\(2rem, 32px\)\) \/ 2\);/);
  });

  it('AC-5: the heading keeps 12 px to the button and wraps a long word with a hyphen', () => {
    const header = body('.lc-drawer__header');
    expect(header).toMatch(/gap: var\(--lc-space-3\);/);
    // Stated reason (4.0): the hook's default is the padding of a card, so that the head and the body share one edge, as in lc-modal (3.x: 1.25rem).
    expect(header).toMatch(/padding: 1rem var\(--lc-drawer-header-padding-inline, var\(--lc-card-padding\)\);/);
    const heading = body('.lc-drawer__heading');
    expect(heading).toMatch(/min-width: 0;/);
    expect(heading).toMatch(/overflow-wrap: break-word;/);
    expect(heading).toMatch(/hyphens: auto;/);
    // Stated reason (4.2): the shared limit, 12 4 3 at normal text (styles/hyphenation.spec.ts).
    expect(heading).toMatch(/hyphenate-limit-chars: var\(--_lc-hyphenate-limit, 12 4 3\);/);
  });
});
