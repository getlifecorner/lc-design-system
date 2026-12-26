import { isRtl, readingKey } from './reading-key';

describe('reading direction', () => {
  const inside = (dir: string | null): HTMLElement => {
    const outer = document.createElement('div');
    if (dir) outer.setAttribute('dir', dir);
    outer.innerHTML = '<ul><li></li></ul>';
    document.body.append(outer);
    return outer.querySelector('li') as HTMLElement;
  };
  const press = (el: HTMLElement, key: string): string => {
    let read = '';
    el.addEventListener('keydown', (event) => (read = readingKey(event)), { once: true });
    el.dispatchEvent(new KeyboardEvent('keydown', { key }));
    return read;
  };

  afterEach(() => document.body.replaceChildren());

  it('knows the direction from the nearest `dir`', () => {
    expect(isRtl(inside('rtl'))).toBe(true);
    expect(isRtl(inside('ltr'))).toBe(false);
    expect(isRtl(inside(null))).toBe(false);
  });

  it.each([
    ['rtl', 'ArrowLeft', 'ArrowRight'],
    ['rtl', 'ArrowRight', 'ArrowLeft'],
    ['rtl', 'ArrowDown', 'ArrowDown'],
    ['rtl', 'Home', 'Home'],
    ['ltr', 'ArrowLeft', 'ArrowLeft'],
    ['ltr', 'ArrowRight', 'ArrowRight'],
  ])('%s: %s reads as %s', (dir, key, expected) => {
    expect(press(inside(dir), key)).toBe(expected);
  });

  it('takes the direction of a given element when the listener sits on the document', () => {
    const event = new KeyboardEvent('keydown', { key: 'ArrowLeft' });
    expect(readingKey(event)).toBe('ArrowLeft');
    expect(readingKey(event, inside('rtl'))).toBe('ArrowRight');
  });
});
