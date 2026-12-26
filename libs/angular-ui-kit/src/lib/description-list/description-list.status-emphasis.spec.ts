import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import type { StatusDotTone } from '@lifecorner/angular-ui-kit/status-dot';
import { DescriptionListComponent, type DescriptionListItem } from './description-list.component';
import { computedName } from '../../testing/axe-jsdom';
import { rulesOf, valuesOf } from '../../testing/css-rules';

/**
 * 4.1: `statusEmphasis="dot"` leaves the tone of a state to its dot. The tone reaches the
 * value through one class of the icon row: here that class, the markup around it and the
 * rules of the sheet. Ink and weight are measured with story-shots on the story "Only the
 * Dot Has the Tone (EN, DE)"; the dot's 3:1 on every ground is in `role-contrast.spec`.
 */
describe('DescriptionListComponent — where a status tone shows (4.1)', () => {
  const FILE = 'description-list/description-list.component.scss';
  const TONES: StatusDotTone[] = ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'pending', 'high', 'medium'];
  let fixture: ComponentFixture<DescriptionListComponent>;
  let root: HTMLElement;

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [DescriptionListComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    }),
  );
  afterEach(() => fixture?.destroy());

  const render = (items: DescriptionListItem[], inputs: Record<string, unknown> = {}) => {
    fixture?.destroy();
    fixture = TestBed.createComponent(DescriptionListComponent);
    fixture.componentRef.setInput('items', items);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
    return root;
  };
  /** The markup without Angular's scoping attributes and with the same generated ids. */
  const markup = (items: DescriptionListItem[], inputs: Record<string, unknown>) =>
    render(items, inputs)
      .innerHTML.replace(/\s_ng(?:content|host)-[\w-]+=""/g, '')
      .replace(/lc-dl-\d+-/g, 'lc-dl-n-');

  it.each(TONES)('%s: on the dot and the value, unless it is set to the dot alone', (tone) => {
    const look = (inputs: Record<string, unknown>) => {
      render([{ term: 'Approval', value: 'Approved', statusTone: tone }], inputs);
      const classes = (selector: string) => [...(root.querySelector(selector) as HTMLElement).classList].sort();
      return { row: classes('.lc-dl__icon-row'), dot: classes('.lc-status-dot') };
    };
    const asBefore = look({});
    expect(asBefore.row).toEqual(['lc-dl__icon-row', `lc-dl__icon-row--${tone}`]);
    expect(asBefore.dot).toContain(`lc-status-dot--${tone}`);
    expect(look({ statusEmphasis: 'value' })).toEqual(asBefore);
    expect(look({ statusEmphasis: 'dot' })).toEqual({ row: ['lc-dl__icon-row'], dot: asBefore.dot });
  });

  it('leaves the rest of the markup alone: a link, a time, a suffix, an icon, a badge, a total, a clickable row', () => {
    const items: DescriptionListItem[] = [
      { term: 'Contract', value: 'Signed', statusTone: 'success', href: '#contract', external: true },
      { term: 'Inspection', value: '12 Nov 2026', statusTone: 'info', datetime: '2026-11-12' },
      { term: 'Delivery', value: 'Delayed', statusTone: 'danger', valueSuffix: 'since 12 Nov' },
      { term: 'Review', value: 'In review', statusTone: 'warning', icon: 'clock', emphasis: 'strong' },
      { term: 'Version', value: '2', statusTone: 'success', badge: 'Approved' },
      { term: 'Project lead', value: 'Aylin Demir' },
      { term: 'Budget total', value: '€46,500.00', statusTone: 'success', total: true },
    ];
    for (const inputs of [{}, { layout: 'stacked' }, { size: 'sm' }, { clickable: true }]) {
      const before = markup(items, inputs);
      expect(before.match(/ lc-dl__icon-row--[\w-]+/g)).toEqual([' lc-dl__icon-row--success', ' lc-dl__icon-row--info', ' lc-dl__icon-row--danger', ' lc-dl__icon-row--warning']);
      expect(markup(items, { ...inputs, statusEmphasis: 'dot' })).toBe(before.replace(/ lc-dl__icon-row--[\w-]+/g, ''));
    }
  });

  it('with the dot alone the value has its own `emphasis`; a badge and a total still win over the tone', () => {
    render(
      [
        { term: 'Approval', value: 'Approved', statusTone: 'success' },
        { term: 'Review', value: 'In review', statusTone: 'warning', emphasis: 'strong' },
        { term: 'Version', value: '2', statusTone: 'success', badge: 'Approved' },
        { term: 'Budget total', value: '€46,500.00', statusTone: 'success', total: true },
      ],
      { statusEmphasis: 'dot' },
    );
    expect(Array.from(root.querySelectorAll('dd'), (dd) => [[...dd.classList].sort().slice(1), !!dd.querySelector('lc-status-dot')])).toEqual([
      [['lc-dl__value--default', 'lc-dl__value--icon'], true],
      [['lc-dl__value--icon', 'lc-dl__value--strong'], true],
      [['lc-dl__value--default'], false],
      [['lc-dl__value--strong'], false],
    ]);
  });

  it('the word names the state: the dot is decorative, also in the name of a clickable row', () => {
    render([{ term: 'Delivery', value: 'Delayed', statusTone: 'danger' }], { statusEmphasis: 'dot', clickable: true });
    expect(root.querySelector('.lc-status-dot')?.getAttribute('aria-hidden')).toBe('true');
    expect(computedName(root, root.querySelector('.lc-dl__action') as HTMLElement)).toBe('Delivery Delayed');
  });

  it('that class holds the ink and the weight of the value, nothing else does (SCSS)', () => {
    const painted = rulesOf(FILE).filter(({ selectors }) => selectors.some((selector) => selector.includes('lc-dl__icon-row--')));
    expect(painted.map(({ selectors, body }) => [selectors, Object.keys(body)])).toEqual(
      TONES.map((tone) => [[`.lc-dl__icon-row--${tone}`], ['color', 'font-weight']]),
    );
    // So without it the value takes both from its `dd`, as a value without a tone.
    for (const selector of ['.lc-dl__icon-row', '.lc-dl--rows .lc-dl__icon-row', '.lc-dl__icon-text', '.lc-dl--rows .lc-dl__icon-text']) {
      const names = Object.keys(valuesOf(FILE, selector));
      expect([selector, names.length > 0, names.filter((name) => /^(?:color|font)/.test(name))]).toEqual([selector, true, []]);
    }
  });
});
