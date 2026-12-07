import { DeferBlockState, type ComponentFixture } from '@angular/core/testing';

/**
 * Test setup (3.55, request 076, D-15 … D-18): renders every `@defer` block of
 * the fixture in its loaded state, e.g. `lc-header`'s user menu, which
 * otherwise loads on the browser's first idle callback (a `setTimeout(0)` in
 * jsdom) or at the first use of its trigger. Specs that test the loaded menu
 * call it right after creating the fixture, so the swap can't happen in the
 * middle of a test; the look-alike before it is tested in
 * `header.lazy-menu.spec.ts`.
 */
export async function renderDeferBlocks(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  for (const block of await fixture.getDeferBlocks()) await block.render(DeferBlockState.Complete);
  fixture.detectChanges();
}
