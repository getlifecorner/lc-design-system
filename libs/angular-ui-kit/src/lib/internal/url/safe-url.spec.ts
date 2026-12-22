import { isSafeImageUrl, isSafeLinkUrl, isSafeResourceUrl, normalizeUrl, urlScheme } from './safe-url';

/**
 * The checks and the browser have to read the same scheme. jsdom's `URL` is the
 * WHATWG parser, so the variants below are compared with what it makes of them.
 */
describe('safe-url', () => {
  const NUL = String.fromCharCode(0);
  const variants = (scheme: string, rest: string): [string, string][] => [
    ['plain', `${scheme}:${rest}`],
    ['upper case', `${scheme.toUpperCase()}:${rest}`],
    ['a tab in the scheme', `${scheme.slice(0, 4)}\t${scheme.slice(4)}:${rest}`],
    ['a line feed in the scheme', `${scheme.slice(0, 2)}\n${scheme.slice(2)}:${rest}`],
    ['a carriage return in the scheme', `${scheme.slice(0, 3)}\r${scheme.slice(3)}:${rest}`],
    ['a tab before the colon', `${scheme}\t:${rest}`],
    ['several of them', `\t${scheme.split('').join('\r\n\t')}\n:${rest}`],
    ['leading spaces', `  ${scheme}:${rest}`],
    ['a leading control character', `\u0001${scheme}:${rest}`],
    ['a leading NUL', `${NUL}${scheme}:${rest}`],
    ['control characters, spaces and a tab in front', `\u001f \t\u0008 ${scheme}:${rest}`],
    ['a trailing control character', `${scheme}:${rest}\u0002`],
  ];

  describe.each(variants('javascript', 'alert(1)'))('javascript: with %s', (_name, url) => {
    it('is what the URL parser takes for javascript:', () => {
      expect(new URL(url, 'https://example.com/docs/').protocol).toBe('javascript:');
    });

    it('is refused everywhere', () => {
      expect(urlScheme(url)).toBe('javascript');
      expect(isSafeLinkUrl(url)).toBe(false);
      expect(isSafeImageUrl(url)).toBe(false);
      expect(isSafeResourceUrl(url)).toBe(false);
    });
  });

  it.each(variants('vbscript', 'msgbox(1)'))('refuses vbscript: with %s', (_name, url) => {
    expect([isSafeLinkUrl(url), isSafeImageUrl(url), isSafeResourceUrl(url)]).toEqual([false, false, false]);
  });

  it.each(variants('data', 'text/html,<b>x</b>'))('refuses a data: page with %s', (_name, url) => {
    expect([isSafeLinkUrl(url), isSafeImageUrl(url), isSafeResourceUrl(url)]).toEqual([false, false, false]);
  });

  it.each([
    // url, link, image, resource
    ['https://example.com/plan.pdf?x=a:b#c', true, true, true],
    ['HTTP://example.com', true, true, true],
    ['//example.com/plan.png', true, true, true],
    ['/docs/plan.png', true, true, true],
    ['./plan.png', true, true, true],
    ['../plan (1).png', true, true, true],
    ['plan.png', true, true, true],
    ['docs/a:b', true, true, true],
    ['?tab=2', true, true, true],
    ['#top', true, true, true],
    ['', true, true, true],
    ['mailto:info@example.com', true, true, false],
    ['tel:+4930123456', true, true, false],
    ['blob:https://example.com/4f1c', false, true, true],
    ['data:image/png;base64,AAAA', false, true, false],
    ['data:image/svg+xml;utf8,<svg/>', false, true, false],
    ['data:image/png,AAAA', false, false, false],
    ['data:application/pdf;base64,AAAA', false, false, true],
    ['data:application/pdf,AAAA', false, false, true],
    ['ftp://example.com/plan.pdf', false, false, false],
    ['file:///etc/hosts', false, false, false],
  ])('%s: link %s, image %s, resource %s', (url, link, image, resource) => {
    expect([isSafeLinkUrl(url), isSafeImageUrl(url), isSafeResourceUrl(url)]).toEqual([link, image, resource]);
  });

  it('allows an allowed URL with the characters the parser drops', () => {
    expect(isSafeLinkUrl(' https://example.com/a\n')).toBe(true);
    expect(isSafeImageUrl('data:image/png;base64,AA\nAA\r\nAA')).toBe(true);
    expect(isSafeImageUrl('\n data:image/png;base64,AAAA')).toBe(true);
    expect(isSafeResourceUrl('data:application/pdf;base64,AA\nAA')).toBe(true);
  });

  it('normalizes like the URL parser: tabs and line breaks anywhere, control characters and spaces at the ends', () => {
    expect(normalizeUrl('\u0001 /a\tb\r\nc \u001f')).toBe('/abc');
    expect(normalizeUrl('/a b\u0001c')).toBe('/a b\u0001c');
    expect(normalizeUrl(`${NUL}${NUL}`)).toBe('');
    // `trim()` did this before the parser's rules came in; it stays.
    expect(normalizeUrl('\u00a0javascript:alert(1)\ufeff')).toBe('javascript:alert(1)');
  });
});
