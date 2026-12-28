import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { By } from '@angular/platform-browser';
import { AvatarComponent } from '@lifecorner/angular-ui-kit/avatar';
import { IconComponent, provideLcIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_MAIL } from '@lifecorner/angular-ui-kit/icons';
import { DescriptionListComponent, type DescriptionListActionEvent, type DescriptionListItem, type DescriptionListLayout } from './description-list.component';
import { audit, computedName, installFakeCanvas, outcome, violations } from '../../testing/axe-jsdom';
import { valuesOf } from '../../testing/css-rules';

/**
 * 4.1: an action at a row's end (`action`: a button, or a link with `actionHref`)
 * and an avatar before the term (`avatar`). The boxes and the wrapping are measured in
 * the browser; here the markup, the events, the names and the rules they stand on.
 */
const FILE = 'description-list/description-list.component.scss';

const people: DescriptionListItem[] = [
  { term: 'Project lead', value: 'Marlene Lindqvist', avatar: 'ML', avatarColor: 'member-1', action: 'Change', id: 'lead' },
  { term: 'Site manager', value: 'Jonas Weber', avatar: '/sample/portrait.svg', action: 'Email', actionHref: '#mail', actionIcon: 'mail' },
  { term: 'Customer', value: 'Halmgrund Housing', avatar: '' },
];

describe('DescriptionListComponent — action and avatar (4.1)', () => {
  let fixture: ComponentFixture<DescriptionListComponent>;
  let root: HTMLElement;
  let actions: DescriptionListActionEvent[];
  let rowClicks: DescriptionListItem[];

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [DescriptionListComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting(), provideLcIcons([ICON_MAIL])],
    }),
  );
  afterEach(() => {
    fixture?.destroy();
    jest.restoreAllMocks();
  });

  const render = (items: DescriptionListItem[], inputs: Record<string, unknown> = {}) => {
    fixture = TestBed.createComponent(DescriptionListComponent);
    fixture.componentRef.setInput('items', items);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    actions = [];
    rowClicks = [];
    fixture.componentInstance.actionClick.subscribe((event) => actions.push(event));
    fixture.componentInstance.itemClick.subscribe((item) => rowClicks.push(item));
    fixture.detectChanges();
    root = fixture.nativeElement as HTMLElement;
    return root;
  };
  const rows = () => Array.from(root.querySelectorAll<HTMLElement>('.lc-dl__row'));
  const controls = () => Array.from(root.querySelectorAll<HTMLElement>('.lc-dl__item-action > lc-button > button, .lc-dl__item-action > a'));
  const press = (target: Element, init: MouseEventInit = {}) => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
  };

  describe('the action', () => {
    it('is a dd of its own after the value: a flush link button, or a link with `actionHref`', () => {
      render(people);
      expect(rows().map((row) => row.classList.contains('lc-dl__row--with-action'))).toEqual([true, true, false]);
      expect(rows().map((row) => row.querySelectorAll('.lc-dl__item-action').length)).toEqual([1, 1, 0]);
      expect(rows()[0].querySelector('.lc-dl__value')?.nextElementSibling?.matches('dd.lc-dl__item-action')).toBe(true);

      const [button, link] = controls();
      expect([button.tagName, button.getAttribute('type'), button.textContent]).toEqual(['BUTTON', 'button', 'Change']);
      expect([link.tagName, link.getAttribute('href'), link.textContent]).toEqual(['A', '#mail', 'Email']);
      for (const control of [button, link]) expect([...control.classList]).toEqual(expect.arrayContaining(['btn-link', 'btn-sm', 'btn-flush']));
    });

    it('is `xs` in a small list', () => {
      render(people, { size: 'sm' });
      expect(controls().map((control) => control.classList.contains('btn-xs'))).toEqual([true, true]);
    });

    it('carries a decorative icon before its label', () => {
      render(people);
      const icon = controls()[1].firstElementChild as HTMLElement;
      const instance = fixture.debugElement.query(By.css('.lc-dl__item-action lc-icon')).componentInstance as IconComponent;
      expect(icon.tagName).toBe('LC-ICON');
      expect([instance.name(), instance.size(), instance.decorative()]).toEqual(['mail', 'xs', true]);
      expect(controls()[0].querySelector('lc-icon')).toBeNull();
      // A line of text without a glyph, so the button's baseline is the word's and not the
      // icon's bottom edge, 3 px off. The host is hidden: the character is in no name.
      expect(valuesOf(FILE, '.lc-dl__item-action-icon::before')['content']).toMatch(/^["']\u200b["']$/);
      expect([icon.classList.contains('lc-dl__item-action-icon'), icon.getAttribute('aria-hidden')]).toEqual([true, 'true']);
    });

    it('is named by its label and its term, or by `actionAriaLabel`', () => {
      render([...people, { term: 'Gardener', value: 'Clara Bennett', action: 'Call', actionAriaLabel: 'Call Clara Bennett' }, { term: 'Accountant', value: 'Nora Castellan', action: 'Change', actionAriaLabel: '  ' }]);
      expect(controls().map((control) => computedName(root, control))).toEqual(['Change: Project lead', 'Email: Site manager', 'Call Clara Bennett', 'Change: Accountant']);
    });

    it('stands after one space in the text of the row, with none at an edge', () => {
      render([{ term: 'Project lead', value: 'Marlene Lindqvist', action: ' Change ' }]);
      expect(rows()[0].textContent).toBe('Project lead Marlene Lindqvist Change');
    });

    it.each([{}, { clickable: true }, { layout: 'stacked' }])('emits `actionClick` with the item and the native event, and no `itemClick` (%o)', (inputs) => {
      render(people, inputs);
      const [button, link] = controls();
      const pressed = press(button);
      // On the icon inside, where a pointer often lands.
      press(link.querySelector('lc-icon') as Element);
      expect(actions.map(({ item }) => item)).toEqual([people[0], people[1]]);
      expect(actions[0].event).toBe(pressed);
      expect(rowClicks).toEqual([]);

      press(rows()[0]);
      expect([actions.length, rowClicks]).toEqual([2, [people[0]]]);
    });

    it('leaves a click with a modifier on a link to the browser; a button always emits', () => {
      render(people);
      const [button, link] = controls();
      for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) press(link, init);
      expect([actions, rowClicks]).toEqual([[], []]);
      press(button, { shiftKey: true });
      expect(actions).toHaveLength(1);
    });

    it('lets a router app take the link over', () => {
      render(people);
      fixture.componentInstance.actionClick.subscribe(({ event }) => event.preventDefault());
      expect(press(controls()[1]).defaultPrevented).toBe(true);
    });

    it('is the last stop of its row: the link in the value, the row’s button, the action', () => {
      render([{ ...people[0], href: '#lead' }], { clickable: true });
      expect(Array.from(rows()[0].querySelectorAll('a, button')).map((stop) => stop.className.split(' ')[0])).toEqual(['lc-dl__link', 'lc-dl__action', 'btn']);
    });

    it('needs a label', () => {
      render([{ term: 'Project lead', value: 'Marlene Lindqvist', action: ' ', actionHref: '#lead' }]);
      expect(rows()[0].className).toBe('lc-dl__row');
      expect(controls()).toEqual([]);
    });
  });

  describe('the avatar', () => {
    const avatars = () => fixture.debugElement.queryAll(By.css('lc-avatar')).map((avatar) => avatar.componentInstance as AvatarComponent);

    it('draws initials, a picture, or the person for an empty string, before the term', () => {
      render(people);
      expect(rows().map((row) => [row.classList.contains('lc-dl__row--with-avatar'), row.firstElementChild?.className])).toEqual(Array(3).fill([true, 'lc-dl__avatar']));
      expect(root.querySelector('.lc-avatar__initials')?.textContent).toBe('ML');
      expect(root.querySelector('.lc-avatar__image')?.getAttribute('src')).toBe('/sample/portrait.svg');
      expect(rows()[2].querySelector('.lc-avatar__person')).not.toBeNull();
      expect(avatars().map((avatar) => avatar.color())).toEqual(['member-1', 'default', 'default']);
    });

    it.each(['https://example.com/a.png', 'data:image/svg+xml,%3Csvg/%3E'])('takes %s as a picture', (avatar) => {
      render([{ term: 'Project lead', value: 'Marlene Lindqvist', avatar }]);
      expect(root.querySelector('.lc-avatar__image')?.getAttribute('src')).toBe(avatar);
    });

    it('is 32 px, in a small list 24 px, as the room before the term', () => {
      render(people);
      expect(avatars().map((avatar) => avatar.size())).toEqual(['sm', 'sm', 'sm']);
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      expect(avatars().map((avatar) => avatar.size())).toEqual(['xs', 'xs', 'xs']);
      const box = (name: string) => valuesOf('avatar/avatar.component.scss', name)['width'];
      expect(valuesOf(FILE, '.lc-dl__row--with-avatar')['--_avatar']).toBe(box('.lc-avatar--sm'));
      expect(valuesOf(FILE, '.lc-dl--sm > .lc-dl__row--with-avatar')['--_avatar']).toBe(box('.lc-avatar--xs'));
    });

    it('is decorative: the value names the person', () => {
      render(people);
      for (const avatar of root.querySelectorAll('lc-avatar')) {
        expect(avatar.getAttribute('aria-hidden')).toBe('true');
        expect(avatar.querySelector('[role="img"]')).toBeNull();
      }
    });
  });

  it('a total has neither', () => {
    render([{ term: 'Total', value: '€6,600.00', total: true, action: 'Change', avatar: 'ML' }]);
    expect(rows()[0].className).toBe('lc-dl__row lc-dl__row--total');
    expect(root.querySelector('lc-avatar, .lc-dl__item-action')).toBeNull();
  });

  it('a list without them renders as before: no box, no class, no attribute', () => {
    render([{ term: 'Status', value: 'Active' }]);
    expect(root.innerHTML.replace(/<!--[^]*?-->| ?_ng[\w-]+(?:="")?/g, '')).toBe(
      '<dl class="lc-dl lc-dl--md lc-dl--rows lc-dl--sep-line"><div class="lc-dl__row"><dt class="lc-dl__term">Status</dt> ' +
        '<span aria-hidden="true" class="lc-dl__leader"></span><dd class="lc-dl__value lc-dl__value--default">Active</dd></div> </dl>',
    );
  });

  describe('axe-core', () => {
    let restoreCanvas: () => void;
    beforeAll(() => {
      restoreCanvas = installFakeCanvas();
    });
    afterAll(() => restoreCanvas());

    it.each(
      (['rows', 'stacked'] as DescriptionListLayout[]).flatMap((layout) => [false, true].map((clickable) => ({ layout, clickable }))),
    )('$layout, clickable $clickable: the list stays a list of terms and values', async (inputs) => {
      render(people, { ...inputs, showChevron: true });
      const results = await audit(root);
      expect(violations(results)).toEqual([]);
      for (const rule of ['definition-list', 'dlitem', 'button-name', 'link-name', 'label-content-name-mismatch']) expect([rule, outcome(results, rule)]).toEqual([rule, 'pass']);
    });
  });

  describe('rules', () => {
    it('the action is 44 px high and lies over what it reaches', () => {
      const action = valuesOf(FILE, '.lc-dl__item-action');
      expect(action['--lc-button-flush-min-height']).toBe('44px');
      expect([action['position'], action['z-index']]).toEqual(['relative', '1']);
      // The layer stays inside the list.
      expect(valuesOf(FILE, '.lc-dl:has(.lc-dl__item-action)')['isolation']).toBe('isolate');
      // The 11.5 px above and below a line that 44 px need: margins of the action, padding of the row.
      expect(valuesOf(FILE, '.lc-dl__row--with-action')['--_area']).toBe('max(0px, calc((44px - 1lh) / 2))');
      expect(action['margin']).toBe('calc(-1 * var(--_area)) 0');
      expect(valuesOf(FILE, '.lc-dl--rows > .lc-dl__row.lc-dl__row--with-action')['padding-block']).toBe('max(var(--lc-space-2), var(--_area))');
    });

    it('it moves under a value that has less than 10em beside it, and starts there with enlarged text', () => {
      expect(valuesOf(FILE, '.lc-dl--rows > .lc-dl__row.lc-dl__row--with-action > .lc-dl__value')['flex-basis']).toBe('min(100%, 10em)');
      expect(valuesOf(FILE, '.lc-dl--stacked > .lc-dl__row.lc-dl__row--with-action > .lc-dl__value')['flex']).toBe('1 1 min(100%, 10em)');
      expect(valuesOf(FILE, '.lc-dl--stacked > .lc-dl__row.lc-dl__row--with-action')['flex-flow']).toBe('row wrap');
      expect(valuesOf(FILE, '.lc-dl__item-action')['--lc-button-flush-align']).toBe('end');
      expect(valuesOf(FILE, '.lc-dl--stacked .lc-dl__item-action', /--_lc-text-enlarged/)['--lc-button-flush-align']).toBe('start');
    });

    // 4.3: „Benachrichtigungen“ stood 10 px out of a row of 230 px at 320 px and 200 % text.
    it('a word that is wider than the row breaks with a hyphen, with enlarged text only', () => {
      expect(valuesOf(FILE, '.lc-dl__item-action', /--_lc-text-enlarged/)).toMatchObject({
        '--lc-button-overflow-wrap': 'anywhere',
        'min-inline-size': '0',
        hyphens: 'auto',
      });
      expect(valuesOf(FILE, '.lc-dl__item-action')).not.toHaveProperty('hyphens');
    });

    it('value and action stand side by side at the end of the row, also on a line of their own', () => {
      const row = '.lc-dl--rows > .lc-dl__row.lc-dl__row--with-action';
      expect(valuesOf(FILE, row)['justify-content']).toBe('flex-end');
      expect(valuesOf(FILE, `${row} > .lc-dl__term`)).toEqual({ 'margin-inline-end': 'auto' });
      // An `auto` of the action beside the value's would halve the free room: the value stood in the middle.
      expect(valuesOf(FILE, '.lc-dl__item-action')).not.toHaveProperty('margin-inline-start');
      expect(valuesOf(FILE, '.lc-dl--stacked > .lc-dl__row.lc-dl__row--with-action > .lc-dl__item-action')).toEqual({ 'padding-inline-start': '0' });
    });

    it('an action, a person or a chevron takes the 16 px of the invisible leader, not of a dotted one', () => {
      expect(valuesOf(FILE, '.lc-dl__leader')['min-width']).toBe('var(--lc-space-4)');
      // Since 4.2 for every row without leaders (description-list.narrow-row.spec.ts), these among them.
      expect(valuesOf(FILE, '.lc-dl--rows:not(.lc-dl--leaders) > .lc-dl__row > .lc-dl__leader')).toEqual({ 'min-width': '0' });
    });

    it('the avatar follows `--lc-avatar-size` and takes no part in the height of the text', () => {
      expect(valuesOf(FILE, '.lc-dl__row--with-avatar')).toMatchObject({
        '--_avatar': 'var(--lc-avatar-size, 2rem)',
        'min-height': 'calc(var(--_avatar) + 2 * var(--lc-space-1-5))',
        'padding-inline-start': 'calc(var(--_avatar) + var(--lc-space-3))',
      });
      expect(valuesOf(FILE, '.lc-dl__avatar')).toMatchObject({ position: 'absolute', 'inset-block': '0', 'margin-block': 'auto', 'inset-inline-start': '0' });
    });
  });
});
