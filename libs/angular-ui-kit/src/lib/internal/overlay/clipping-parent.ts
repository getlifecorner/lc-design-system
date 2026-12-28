/** A box in the window, px. */
export interface WindowBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The part of a box inside its border: what a clipping or scrolling element shows of its content. */
export function paddingBox(el: HTMLElement): WindowBox {
  const rect = el.getBoundingClientRect();
  const left = rect.left + el.clientLeft;
  const top = rect.top + el.clientTop;
  return { left, top, right: left + el.clientWidth, bottom: top + el.clientHeight };
}

const cuts = (overflow: string): boolean => !!overflow && overflow !== 'visible';

/**
 * The first parent that would cut `panel` standing at `box`: one with an
 * `overflow` other than `visible` whose padding box the panel passes by more than
 * 1 px on that axis; `null` when nobody cuts it. The page itself (`body`, `html`)
 * scrolls to a panel and cuts none. The search ends with an element that is fixed
 * or in the top layer: nothing outside it cuts its content. `box` is the panel's
 * layout box, without the scale or the shift of its entrance.
 */
export function clippingParent(panel: HTMLElement, box: WindowBox): HTMLElement | null {
  const { body, documentElement } = panel.ownerDocument;
  for (let el = panel.parentElement; el && el !== body && el !== documentElement; el = el.parentElement) {
    const { display, overflowX, overflowY, position } = getComputedStyle(el);
    // `overflow` has no effect on an inline element.
    if (display !== 'inline' && display !== 'contents' && (cuts(overflowX) || cuts(overflowY))) {
      const visible = paddingBox(el);
      if (cuts(overflowX) && (box.left < visible.left - 1 || box.right > visible.right + 1)) return el;
      if (cuts(overflowY) && (box.top < visible.top - 1 || box.bottom > visible.bottom + 1)) return el;
    }
    if (position === 'fixed' || el.hasAttribute('popover')) return null;
  }
  return null;
}
