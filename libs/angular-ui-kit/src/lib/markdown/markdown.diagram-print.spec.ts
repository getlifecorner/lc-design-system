import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { installFakeCanvas } from '../../testing/axe-jsdom';
import { rulesOf } from '../../testing/css-rules';
import { MarkdownComponent } from './markdown.component';

/**
 * A diagram keeps the colours it was drawn in, and since 4.2 a dark page prints in the light
 * theme: a drawing in dark colours has a light twin behind it, shown in print only. Mermaid is
 * a stand-in that writes the ink it was set to into the drawing; jsdom resolves no roles, so
 * the colours of the page come from a stand-in too.
 */
const drawings: { id: string; ink: string }[] = [];
let ink = '';
jest.mock('mermaid', () => ({
  __esModule: true,
  default: {
    initialize: (config: { themeVariables: Record<string, string> }) => (ink = config.themeVariables['primaryTextColor']),
    // Like Mermaid's own queue: the colours count when the drawing starts, not when it is asked for.
    render: (id: string, code: string) =>
      new Promise((resolve, reject) =>
        setTimeout(() => {
          if (code.includes('broken')) return reject(new Error('parse'));
          drawings.push({ id, ink });
          return resolve({ svg: `<svg id="${id}" data-ink="${ink}"></svg>` });
        }),
      ),
  },
}));

const LIGHT = 'rgb(20, 30, 40)';
const DARK = 'rgb(230, 240, 250)';
let page = DARK;

const settle = async (): Promise<void> => {
  for (let i = 0; i < 12; i++) await new Promise((resolve) => setTimeout(resolve, 2));
};

async function render(...contents: string[]): Promise<HTMLElement[]> {
  const fixtures = contents.map((content) => {
    const fixture = TestBed.createComponent(MarkdownComponent);
    fixture.componentRef.setInput('content', content);
    fixture.detectChanges();
    return fixture;
  });
  await settle();
  fixtures.forEach((fixture) => fixture.detectChanges());
  return fixtures.map((fixture) => fixture.nativeElement as HTMLElement);
}
const inks = (host: HTMLElement): (string | null)[][] =>
  [...host.querySelectorAll('.lc-markdown__mermaid')].map((box) => [...box.querySelectorAll(':scope > svg')].map((svg) => svg.getAttribute('data-ink')));
const DIAGRAM = '```mermaid\ngraph TD; A-->B\n```';

describe('lc-markdown: a diagram in print', () => {
  beforeEach(() => {
    drawings.length = 0;
    installFakeCanvas();
    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const real = window.getComputedStyle.bind(window);
    jest.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) =>
      (el as HTMLElement).style.color.startsWith('var(--lc-') ? ({ color: el.classList.contains('lc-theme-light') ? LIGHT : page } as CSSStyleDeclaration) : real(el, pseudo),
    );
    TestBed.configureTestingModule({ imports: [MarkdownComponent], providers: [provideHttpClient(withXhr())] });
  });
  afterEach(() => jest.restoreAllMocks());

  it('has one drawing on a light page', async () => {
    page = LIGHT;
    const [host] = await render(DIAGRAM);
    expect(inks(host)).toEqual([[LIGHT]]);
    expect(drawings).toHaveLength(1);
  });

  it('has a light twin behind the drawing on a dark page, with an id of its own', async () => {
    page = DARK;
    const [host] = await render(`${DIAGRAM}\n\nText\n\n${DIAGRAM}`);
    expect(inks(host)).toEqual([[DARK, LIGHT], [DARK, LIGHT]]);
    expect(new Set(drawings.map(({ id }) => id)).size).toBe(4);
  });

  it('keeps the colours of each when two parts of the page draw at the same time', async () => {
    page = DARK;
    const hosts = await render(DIAGRAM, DIAGRAM);
    expect(hosts.map(inks)).toEqual([[[DARK, LIGHT]], [[DARK, LIGHT]]]);
  });

  it('shows a diagram that cannot be drawn as its source, and the others with their twins', async () => {
    page = DARK;
    const [host] = await render(`\`\`\`mermaid\nbroken\n\`\`\`\n\nText\n\n${DIAGRAM}`);
    expect(host.querySelectorAll('.lc-markdown__mermaid-fallback')).toHaveLength(1);
    expect(inks(host)).toEqual([[DARK, LIGHT]]);
  });

  it('shows the twin in print only, and the drawing on screen', () => {
    const shown = (selector: string) => rulesOf('markdown/markdown.component.scss').filter((rule) => rule.selectors.includes(selector)).map((rule) => [rule.at, rule.body['display']]);
    expect(shown('.lc-markdown__mermaid > svg + svg')).toEqual([['', 'none'], ['@media print', 'block']]);
    expect(shown('.lc-markdown__mermaid > svg:has(+ svg)')).toEqual([['@media print', 'none']]);
  });
});
