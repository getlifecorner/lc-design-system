/**
 * The browser's top layer for jsdom, which has no popover API: `showPopover()` and
 * `hidePopover()` with the checks and the focus step of the HTML standard, and the
 * order the elements stand in. An element that leaves the document leaves it too.
 */
export interface FakeTopLayer {
  /** What stands in the top layer, the last one on top. */
  shown(): HTMLElement[];
  /** Every `show` and `hide` since the start, with the element's tag or first class. */
  readonly calls: string[];
  /** Takes the API away again. */
  restore(): void;
}

const proto = HTMLElement.prototype as unknown as Record<string, unknown>;

/** A short name for an element: its first class, else its tag. */
export const nameOf = (el: Element): string => el.classList[0] ?? el.localName;

export function fakeTopLayer(): FakeTopLayer {
  let order: HTMLElement[] = [];
  const calls: string[] = [];
  const shown = () => (order = order.filter((el) => el.isConnected && el.hasAttribute('popover')));
  const check = (el: HTMLElement) => {
    if (!el.hasAttribute('popover')) throw new DOMException('Not a popover', 'NotSupportedError');
    if (!el.isConnected) throw new DOMException('Not in the document', 'InvalidStateError');
  };
  proto['showPopover'] = function (this: HTMLElement) {
    check(this);
    if (shown().includes(this)) return;
    calls.push(`show ${nameOf(this)}`);
    order.push(this);
    const wanted = this.hasAttribute('autofocus') ? this : this.querySelector<HTMLElement>('[autofocus]');
    wanted?.focus();
  };
  proto['hidePopover'] = function (this: HTMLElement) {
    check(this);
    if (!shown().includes(this)) return;
    calls.push(`hide ${nameOf(this)}`);
    order = order.filter((el) => el !== this);
  };
  return {
    shown,
    calls,
    restore: () => {
      delete proto['showPopover'];
      delete proto['hidePopover'];
      document.documentElement.removeAttribute('data-lc-top-layer');
    },
  };
}
