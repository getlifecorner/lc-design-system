import { clippingParent } from './clipping-parent';

/** 4.2: which parent would cut a panel that opens in it. */
describe('clippingParent', () => {
  afterEach(() => (document.body.innerHTML = ''));

  /** A parent of 200 × 100 px at (0, 0) with `style`, and a panel in it. */
  const inParent = (style: string, outer = '') => {
    document.body.innerHTML = `<div id="outer" style="${outer}"><div id="parent" style="${style}"><p></p></div></div>`;
    for (const id of ['outer', 'parent']) {
      const el = document.getElementById(id) as HTMLElement;
      el.getBoundingClientRect = () => ({ left: 0, top: 0, right: 200, bottom: 100, width: 200, height: 100 }) as DOMRect;
      Object.defineProperties(el, { clientWidth: { value: 200 }, clientHeight: { value: 100 } });
    }
    return document.querySelector('p') as HTMLElement;
  };
  const below = { left: 10, top: 60, right: 110, bottom: 140 };
  const beside = { left: 150, top: 10, right: 250, bottom: 60 };
  const idOf = (el: HTMLElement | null) => el?.id ?? null;

  it.each(['auto', 'scroll', 'hidden', 'clip'])('a parent with overflow-y: %s cuts a panel that passes its lower edge', (value) => {
    expect(idOf(clippingParent(inParent(`overflow-y: ${value}`), below))).toBe('parent');
  });

  it('counts each axis for itself', () => {
    expect(clippingParent(inParent('overflow-x: hidden; overflow-y: visible'), below)).toBeNull();
    expect(idOf(clippingParent(inParent('overflow-x: hidden; overflow-y: visible'), beside))).toBe('parent');
  });

  it('nobody cuts a panel in a parent that shows everything, or one that stays inside', () => {
    expect(clippingParent(inParent(''), below)).toBeNull();
    expect(clippingParent(inParent('overflow-y: auto'), { ...below, bottom: 101 })).toBeNull();
  });

  it('looks further out than the first parent', () => {
    expect(idOf(clippingParent(inParent('', 'overflow-y: auto'), below))).toBe('outer');
  });

  it('ends at an element that is fixed or in the top layer: nothing outside it cuts the panel', () => {
    expect(clippingParent(inParent('position: fixed', 'overflow-y: auto'), below)).toBeNull();
    const panel = inParent('', 'overflow-y: auto');
    panel.parentElement?.setAttribute('popover', 'manual');
    expect(clippingParent(panel, below)).toBeNull();
    // Its own overflow still does.
    expect(idOf(clippingParent(inParent('position: fixed; overflow-y: auto'), below))).toBe('parent');
  });

  it('leaves the page and inline elements out', () => {
    document.body.style.overflowY = 'auto';
    expect(clippingParent(inParent(''), below)).toBeNull();
    document.body.removeAttribute('style');
    expect(clippingParent(inParent('display: inline; overflow-y: hidden'), below)).toBeNull();
  });
});
