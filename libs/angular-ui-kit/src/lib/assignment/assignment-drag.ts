/** Pixels the mouse moves before a press becomes a drag. */
const THRESHOLD = 6;
/** Pixels from a scroller's edge in which a drag scrolls it, and the most it moves per frame. */
const EDGE = 48;
const STEP = 12;

/** What `trackMouseDrag` reports. */
export interface MouseDragHandlers {
  /** The press became a drag. */
  start(x: number, y: number): void;
  /** The pointer moved, or the page scrolled under it. */
  move(x: number, y: number): void;
  /** The button went up during the drag. */
  drop(x: number, y: number): void;
  /** The drag ended without a drop (the browser took the pointer). */
  cancel(): void;
}

/** A running press or drag. */
export interface MouseDrag {
  /** Ends the drag without `drop` or `cancel`; the click of the still pressed button does nothing. */
  abort(): void;
  /** Removes every listener at once. */
  destroy(): void;
}

const scrolls = (el: Element, view: Window): boolean =>
  el.scrollHeight > el.clientHeight && /auto|scroll/.test(view.getComputedStyle(el).overflowY);

/** The nearest scroller of `el` (itself included), else the page (internal). */
export function nearestScroller(el: Element | null, doc: Document): Element | null {
  const view = doc.defaultView;
  const page = doc.scrollingElement ?? doc.documentElement;
  for (let node = el; view && node && node !== page && node !== doc.body; node = node.parentElement) {
    if (scrolls(node, view)) return node;
  }
  return page;
}

/** Scrolls the nearest scroller whose edge the pointer is close to; `true` when something moved. */
function scrollAtEdge(doc: Document, x: number, y: number): boolean {
  const view = doc.defaultView;
  if (!view) return false;
  const page = doc.scrollingElement ?? doc.documentElement;
  const clamp = (n: number, max: number) => Math.min(Math.max(n, 0), Math.max(max - 1, 0));
  let node: Element | null = doc.elementFromPoint(clamp(x, view.innerWidth), clamp(y, view.innerHeight));
  while (node) {
    const scroller = nearestScroller(node, doc);
    if (!scroller) return false;
    const box = scroller === page ? { top: 0, bottom: view.innerHeight } : scroller.getBoundingClientRect();
    const above = y - Math.max(box.top, 0);
    const below = Math.min(box.bottom, view.innerHeight) - y;
    const near = Math.min(above, below);
    if (near < EDGE) {
      const step = Math.ceil(STEP * (1 - Math.max(near, 0) / EDGE));
      const before = scroller.scrollTop;
      scroller.scrollBy({ top: above < below ? -step : step, behavior: 'instant' });
      if (scroller.scrollTop !== before) return true;
    }
    if (scroller === page) return false;
    node = scroller.parentElement;
  }
  return false;
}

/**
 * Follows a pressed mouse button (internal): it becomes a drag after 6 px, scrolls
 * the nearest scroller near its edges, and swallows the click that ends it.
 */
export function trackMouseDrag(doc: Document, press: PointerEvent, handlers: MouseDragHandlers): MouseDrag {
  const view = doc.defaultView;
  let state: 'pressed' | 'dragging' | 'aborted' | 'done' = 'pressed';
  let x = press.clientX;
  let y = press.clientY;
  let frame = 0;

  const destroy = () => {
    state = 'done';
    view?.cancelAnimationFrame(frame);
    doc.removeEventListener('pointermove', onMove);
    doc.removeEventListener('pointerup', onUp);
    doc.removeEventListener('pointercancel', onCancel);
  };

  const swallowClick = () => {
    const swallow = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    doc.addEventListener('click', swallow, { capture: true, once: true });
    view?.setTimeout(() => doc.removeEventListener('click', swallow, true));
  };

  const tick = () => {
    if (state !== 'dragging') return;
    if (scrollAtEdge(doc, x, y)) handlers.move(x, y);
    frame = view?.requestAnimationFrame(tick) ?? 0;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== press.pointerId) return;
    if (event.buttons === 0) {
      // The button went up outside the window.
      onCancel(event);
      return;
    }
    x = event.clientX;
    y = event.clientY;
    if (state === 'pressed' && Math.hypot(x - press.clientX, y - press.clientY) >= THRESHOLD) {
      state = 'dragging';
      handlers.start(x, y);
      frame = view?.requestAnimationFrame(tick) ?? 0;
    }
    if (state === 'dragging') handlers.move(x, y);
  };

  const onUp = (event: PointerEvent) => {
    if (event.pointerId !== press.pointerId) return;
    const ended = state;
    destroy();
    if (ended === 'pressed') return;
    swallowClick();
    if (ended === 'dragging') handlers.drop(event.clientX, event.clientY);
  };

  const onCancel = (event: PointerEvent) => {
    if (event.pointerId !== press.pointerId) return;
    const ended = state;
    destroy();
    if (ended === 'dragging') handlers.cancel();
  };

  doc.addEventListener('pointermove', onMove);
  doc.addEventListener('pointerup', onUp);
  doc.addEventListener('pointercancel', onCancel);

  return {
    abort: () => {
      if (state === 'dragging') state = 'aborted';
      view?.cancelAnimationFrame(frame);
    },
    destroy,
  };
}
