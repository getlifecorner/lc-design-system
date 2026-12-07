import { ErrorHandler, type WritableSignal } from '@angular/core';
import { ComponentFixture, DeferBlockBehavior, DeferBlockState, TestBed, type DeferBlockFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as ts from 'typescript';
import { HeaderComponent } from './header.component';

/**
 * 3.55 (request 076, item 6, life-os kit-gap-header-menu; design D-15 … D-20):
 * `lc-header` loads its user menu (`lc-menu` with the CDK overlay and
 * `lc-tooltip`) lazily. Until then a look-alike trigger stands in.
 */

const TS_FILE = resolve(__dirname, 'header.component.ts');
const HTML_FILE = resolve(__dirname, 'header.component.html');

/**
 * AC-24 (a): what in the header's sources would make the menu a static import
 * again. Empty on 3.55; on 3.54 it lists the value import of `MenuItem` and the
 * `<lc-menu>` outside a `@defer` block.
 */
function staticMenuChain(source: string, template: string): string[] {
  const file = ts.createSourceFile('header.component.ts', source, ts.ScriptTarget.ES2022, true);
  const problems: string[] = [];
  let menuInImports = false;
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const from = node.moduleSpecifier.text;
      if (/^@lifecorner\/angular-ui-kit\/(tooltip|internal\/overlay)$/.test(from) || from.startsWith('@angular/cdk')) {
        problems.push(`imports ${from}`);
      }
      if (from === '@lifecorner/angular-ui-kit/menu' && !node.importClause?.isTypeOnly) {
        const bindings = node.importClause?.namedBindings;
        const values = bindings && ts.isNamedImports(bindings) ? bindings.elements.filter((e) => !e.isTypeOnly).map((e) => e.name.text) : ['*'];
        if (values.join() !== 'MenuComponent') problems.push(`value import from /menu: ${values.join(', ')}`);
      }
    }
    if (ts.isIdentifier(node) && node.text === 'MenuComponent' && !ts.isImportSpecifier(node.parent)) {
      const list = node.parent;
      const property = ts.isArrayLiteralExpression(list) ? list.parent : undefined;
      if (property && ts.isPropertyAssignment(property) && property.name.getText() === 'imports') menuInImports = true;
      else problems.push(`MenuComponent used outside imports (line ${file.getLineAndCharacterOfPosition(node.getStart()).line + 1})`);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (!menuInImports) problems.push('MenuComponent not in the component imports');
  // Every <lc-menu> lies between a `@defer` and the `@placeholder` after it.
  for (const match of template.matchAll(/<lc-menu\b/g)) {
    const before = template.slice(0, match.index);
    const defer = before.lastIndexOf('@defer');
    const placeholder = template.indexOf('@placeholder', defer);
    if (defer < 0 || before.lastIndexOf('@placeholder') > defer || placeholder < (match.index ?? 0)) {
      problems.push(`<lc-menu> outside a @defer main block (offset ${match.index})`);
    }
  }
  return problems;
}

describe('HeaderComponent — lazy user menu (3.55, request 076, item 6)', () => {
  describe('sources (AC-24, D-20)', () => {
    it('import the menu only for the @defer block: MenuComponent alone, MenuItem as a type, no tooltip, overlay or CDK', () => {
      expect(staticMenuChain(readFileSync(TS_FILE, 'utf8'), readFileSync(HTML_FILE, 'utf8'))).toEqual([]);
    });

    it('flags the 3.54 shapes (negative control)', () => {
      const old = "import { MenuComponent, MenuItem } from '@lifecorner/angular-ui-kit/menu';\n"
        + "import { TooltipDirective } from '@lifecorner/angular-ui-kit/tooltip';\n"
        + '@Component({ imports: [MenuComponent] }) class A { menu = viewChild(MenuComponent); }';
      expect(staticMenuChain(old, '@if (a) { <lc-menu /> }')).toEqual([
        'value import from /menu: MenuComponent, MenuItem',
        'imports @lifecorner/angular-ui-kit/tooltip',
        'MenuComponent used outside imports (line 3)',
        '<lc-menu> outside a @defer main block (offset 10)',
      ]);
    });
  });

  describe('in the browser', () => {
    let fixture: ComponentFixture<HeaderComponent>;
    let el: HTMLElement;
    let handleError: jest.Mock;
    let idle: (() => void) | undefined;
    const win = window as unknown as { requestIdleCallback?: unknown; cancelIdleCallback?: unknown };

    const wanted = () => (fixture.componentInstance as unknown as { userMenuWanted: WritableSignal<boolean> }).userMenuWanted();
    const lookAlike = () => el.querySelector<HTMLButtonElement>('.lc-header__user-menu button.lc-header__profile-trigger');
    const realTrigger = () => el.querySelector<HTMLButtonElement>('lc-menu button.lc-header__profile-trigger');
    const items = () => Array.from(el.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const block = async (): Promise<DeferBlockFixture> => (await fixture.getDeferBlocks())[0];
    const otherButton = () => {
      const button = document.createElement('button');
      button.textContent = 'Elsewhere';
      document.body.appendChild(button);
      return button;
    };

    function render(inputs: Record<string, unknown> = {}): void {
      fixture = TestBed.createComponent(HeaderComponent);
      for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
      el = fixture.nativeElement;
    }

    beforeEach(async () => {
      idle = undefined;
      win.requestIdleCallback = jest.fn((callback: () => void) => {
        idle = callback;
        return 7;
      });
      win.cancelIdleCallback = jest.fn();
      handleError = jest.fn();
      await TestBed.configureTestingModule({
        imports: [HeaderComponent],
        providers: [provideRouter([]), provideHttpClient(withXhr()), { provide: ErrorHandler, useValue: { handleError } }],
        deferBlockBehavior: DeferBlockBehavior.Manual,
      }).compileComponents();
    });

    afterEach(() => {
      document.querySelectorAll('body > button').forEach((b) => b.remove());
      jest.restoreAllMocks();
    });

    // (after TestBed's teardown, which destroys the fixtures and so cancels their idle callbacks)
    afterAll(() => {
      delete win.requestIdleCallback;
      delete win.cancelIdleCallback;
    });

    describe('before the menu has loaded (AC-26, D-17)', () => {
      it.each([
        ['icon', {}, 'Open user menu'],
        ['avatar', { userMenuTrigger: 'avatar', userName: 'Johanna Müller', userMenuAriaLabel: 'Menü für Johanna Müller' }, 'Menü für Johanna Müller, JM'],
      ])('renders the %s look-alike in lc-menu\'s three boxes, named as the real trigger, and no lc-menu', (_, inputs, name) => {
        render(inputs);
        const wrapper = el.querySelector('.lc-header__end > .lc-header__user-menu');
        expect(wrapper?.tagName).toBe('DIV');
        const button = wrapper?.querySelector(':scope > span.lc-header__user-menu-box > span.lc-header__user-menu-trigger > button');
        expect(button).toBe(lookAlike());
        expect(button?.getAttribute('type')).toBe('button');
        expect(button?.getAttribute('aria-label')).toBe(name);
        expect(button?.getAttribute('aria-haspopup')).toBe('menu');
        expect(button?.getAttribute('aria-expanded')).toBe('false');
        expect(button?.hasAttribute('aria-disabled')).toBe(false);
        expect(button?.classList.contains('lc-header__profile-trigger--avatar')).toBe(inputs !== undefined && 'userMenuTrigger' in inputs);
        expect(el.querySelector('lc-menu')).toBeNull();
        expect(el.textContent?.trim()).not.toMatch(/loading|Laden/i);
      });

      it('has the same name, classes and content as the loaded trigger', async () => {
        render({ userMenuTrigger: 'avatar', userName: 'Tom Ek', userAvatarColor: 'member-2' });
        const before = lookAlike();
        const avatar = before?.querySelector('.lc-avatar');
        expect(avatar?.textContent?.trim()).toBe('TE');
        expect(avatar?.getAttribute('aria-hidden')).toBe('true');
        const snapshot = [before?.className, before?.getAttribute('aria-label'), avatar?.className];
        await (await block()).render(DeferBlockState.Complete);
        fixture.detectChanges();
        const after = realTrigger();
        expect([after?.className, after?.getAttribute('aria-label'), after?.querySelector('.lc-avatar')?.className]).toEqual(snapshot);
        expect(after?.getAttribute('aria-haspopup')).toBe('menu');
        expect(after?.getAttribute('aria-expanded')).toBe('false');
        expect(lookAlike()).toBeNull();
      });
    });

    describe('loading (D-16)', () => {
      it('wants the menu in the first idle callback after the header rendered', () => {
        render();
        expect(win.requestIdleCallback).toHaveBeenCalledTimes(1);
        expect(wanted()).toBe(false);
        idle?.();
        expect(wanted()).toBe(true);
      });

      it('falls back to setTimeout(0) without requestIdleCallback', async () => {
        delete win.requestIdleCallback;
        render();
        expect(wanted()).toBe(false);
        await new Promise((r) => setTimeout(r, 0));
        expect(wanted()).toBe(true);
      });

      it('waits for the network while offline: not wanted after idle, wanted after an online event (AC-28)', () => {
        jest.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(false);
        render();
        idle?.();
        expect(wanted()).toBe(false);
        window.dispatchEvent(new Event('online'));
        expect(wanted()).toBe(true);
      });

      it('wants it at once when the look-alike is used or toggleDropdown() is called', () => {
        render();
        lookAlike()?.click();
        expect(wanted()).toBe(true);
        expect(fixture.componentInstance.isDropdownOpen()).toBe(true);
        render();
        fixture.componentInstance.toggleDropdown();
        expect(wanted()).toBe(true);
      });

      it('cancels the idle callback when the header is destroyed first', () => {
        render();
        fixture.destroy();
        expect(win.cancelIdleCallback).toHaveBeenCalledWith(7);
      });
    });

    describe('first use while the menu loads (AC-27, D-18)', () => {
      it('Enter/Space (a click on the focused look-alike): pending, then the real trigger takes the focus and the first item', async () => {
        render();
        const button = lookAlike() as HTMLButtonElement;
        button.focus();
        button.click();
        fixture.detectChanges();
        expect(el.querySelector('[role="menu"]')).toBeNull();
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(button.classList).toContain('lc-header__profile-trigger--pending');

        await (await block()).render(DeferBlockState.Complete);
        fixture.detectChanges();
        await fixture.whenStable();
        const trigger = realTrigger() as HTMLButtonElement;
        expect(trigger.getAttribute('aria-expanded')).toBe('true');
        expect(document.activeElement).toBe(items()[0]);
        expect(items()[0].textContent?.trim()).toBe('Profile');

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(el.querySelector('[role="menu"]')).toBeNull();
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(trigger);
      });

      it('a click without focus (Safari) or a tap also opens it with the first item focused', async () => {
        render();
        lookAlike()?.click();
        fixture.detectChanges();
        expect(document.activeElement).toBe(document.body);
        await (await block()).render(DeferBlockState.Complete);
        fixture.detectChanges();
        await fixture.whenStable();
        expect(realTrigger()?.getAttribute('aria-expanded')).toBe('true');
        expect(document.activeElement).toBe(items()[0]);
      });

      it('keeps the focus on the trigger across an idle swap (no activation)', async () => {
        render();
        lookAlike()?.focus();
        await (await block()).render(DeferBlockState.Complete);
        fixture.detectChanges();
        expect(document.activeElement).toBe(realTrigger());
        expect(el.querySelector('[role="menu"]')).toBeNull();
        expect(fixture.componentInstance.isDropdownOpen()).toBe(false);
      });

      it('takes no focus at the swap when the look-alike never had it', async () => {
        render();
        const elsewhere = otherButton();
        elsewhere.focus();
        await (await block()).render(DeferBlockState.Complete);
        fixture.detectChanges();
        expect(document.activeElement).toBe(elsewhere);
      });
    });

    describe('cancel (D-19)', () => {
      async function loadAndSettle(): Promise<void> {
        await (await block()).render(DeferBlockState.Complete);
        fixture.detectChanges();
        await fixture.whenStable();
      }

      it('focus moved to another element before the menu is there: stays closed', async () => {
        render();
        const button = lookAlike() as HTMLButtonElement;
        button.focus();
        button.click();
        fixture.detectChanges();
        const elsewhere = otherButton();
        elsewhere.focus();
        expect(fixture.componentInstance.isDropdownOpen()).toBe(false);
        await loadAndSettle();
        expect(el.querySelector('[role="menu"]')).toBeNull();
        expect(document.activeElement).toBe(elsewhere);
      });

      it('Escape on the pending look-alike: stays closed', async () => {
        render();
        const button = lookAlike() as HTMLButtonElement;
        button.focus();
        button.click();
        // D-21: the document listener exists from the next change detection
        // on (a browser runs it before the next key press).
        fixture.detectChanges();
        button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(fixture.componentInstance.isDropdownOpen()).toBe(false);
        expect(button.classList).not.toContain('lc-header__profile-trigger--pending');
        await loadAndSettle();
        expect(el.querySelector('[role="menu"]')).toBeNull();
      });

      it('a press outside the pending look-alike: stays closed; a press on it does not cancel', async () => {
        render();
        const button = lookAlike() as HTMLButtonElement;
        button.click();
        fixture.detectChanges();
        button.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
        expect(fixture.componentInstance.isDropdownOpen()).toBe(true);
        document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
        fixture.detectChanges();
        expect(fixture.componentInstance.isDropdownOpen()).toBe(false);
        await loadAndSettle();
        expect(el.querySelector('[role="menu"]')).toBeNull();
      });

      // D-21 (review r2 F-2): Tab past the last tab stop leaves the page with
      // no relatedTarget (like a window switch), so the keydown cancels.
      const menuItemFocused = () => document.activeElement?.getAttribute('role') === 'menuitem';

      // Change note 4 (review r3 F-4): macOS Option+Tab moves the focus in
      // Safari and Chrome, so Alt+Tab and Alt+Shift+Tab cancel like Tab.
      it.each([
        ['Tab', false, false],
        ['Shift+Tab', true, false],
        ['Alt+Tab', false, true],
        ['Alt+Shift+Tab', true, true],
      ])('D-21: %s on the pending look-alike cancels without preventing the key; the late menu stays closed', async (_, shiftKey, altKey) => {
        render();
        const button = lookAlike() as HTMLButtonElement;
        button.focus();
        button.click();
        fixture.detectChanges();
        const tab = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, altKey, bubbles: true, cancelable: true });
        button.dispatchEvent(tab);
        expect(tab.defaultPrevented).toBe(false);
        expect(fixture.componentInstance.isDropdownOpen()).toBe(false);
        fixture.detectChanges();
        expect(button.classList).not.toContain('lc-header__profile-trigger--pending');
        await loadAndSettle();
        expect(el.querySelector('[role="menu"]')).toBeNull();
        expect(realTrigger()?.getAttribute('aria-expanded')).toBe('false');
        expect(menuItemFocused()).toBe(false);
      });

      it('D-21: Tab on the document after a click without focus (Safari) cancels too', async () => {
        render();
        lookAlike()?.click();
        fixture.detectChanges();
        expect(document.activeElement).toBe(document.body);
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
        expect(fixture.componentInstance.isDropdownOpen()).toBe(false);
        await loadAndSettle();
        expect(el.querySelector('[role="menu"]')).toBeNull();
        expect(realTrigger()?.getAttribute('aria-expanded')).toBe('false');
        expect(menuItemFocused()).toBe(false);
      });

      it.each(['ctrlKey', 'metaKey'])(
        'D-21: Tab with %s (moves no focus) keeps the pending open: the menu opens with item 1 focused',
        async (modifier) => {
          render();
          const button = lookAlike() as HTMLButtonElement;
          button.focus();
          button.click();
          fixture.detectChanges();
          button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', [modifier]: true, bubbles: true, cancelable: true }));
          expect(fixture.componentInstance.isDropdownOpen()).toBe(true);
          await loadAndSettle();
          expect(realTrigger()?.getAttribute('aria-expanded')).toBe('true');
          expect(document.activeElement).toBe(items()[0]);
        },
      );

      it('D-21: other keys on the pending look-alike keep the open', async () => {
        render();
        const button = lookAlike() as HTMLButtonElement;
        button.focus();
        button.click();
        fixture.detectChanges();
        for (const key of ['ArrowDown', 'Shift', 'a']) button.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
        expect(fixture.componentInstance.isDropdownOpen()).toBe(true);
        await loadAndSettle();
        expect(document.activeElement).toBe(items()[0]);
      });

      it('D-21: the loaded menu is not closed by the document listener (it is gone once the menu is ready)', async () => {
        render();
        const button = lookAlike() as HTMLButtonElement;
        button.focus();
        button.click();
        fixture.detectChanges();
        await loadAndSettle();
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
        expect(fixture.componentInstance.isDropdownOpen()).toBe(true);
      });

      it('listens for a press outside only while an open is pending', () => {
        const add = jest.spyOn(document, 'addEventListener');
        const remove = jest.spyOn(document, 'removeEventListener');
        const pointerdown = (spy: jest.SpyInstance) => spy.mock.calls.filter(([type]) => type === 'pointerdown');
        render();
        expect(pointerdown(add)).toEqual([]);
        lookAlike()?.click();
        fixture.detectChanges();
        expect(pointerdown(add)).toHaveLength(1);
        lookAlike()?.click();
        fixture.detectChanges();
        expect(pointerdown(remove)).toEqual(pointerdown(add));
      });

      it('D-21: listens for keys (capture) only while an open is pending', () => {
        const add = jest.spyOn(document, 'addEventListener');
        const remove = jest.spyOn(document, 'removeEventListener');
        const keydown = (spy: jest.SpyInstance) => spy.mock.calls.filter(([type]) => type === 'keydown');
        render();
        expect(keydown(add)).toEqual([]);
        lookAlike()?.click();
        fixture.detectChanges();
        expect(keydown(add)).toHaveLength(1);
        expect(keydown(add)[0][2]).toBe(true);
        lookAlike()?.click();
        fixture.detectChanges();
        expect(keydown(remove)).toEqual(keydown(add));
      });
    });

    describe('failure (AC-28, D-19)', () => {
      it('@error: the look-alike stays, aria-disabled, does nothing, keeps the focus; a pending open is cancelled; nothing is reported', async () => {
        render({ userMenuTrigger: 'avatar', userName: 'Tom Ek' });
        const pending = lookAlike() as HTMLButtonElement;
        pending.focus();
        pending.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.isDropdownOpen()).toBe(true);

        await (await block()).render(DeferBlockState.Error);
        fixture.detectChanges();
        const failed = lookAlike() as HTMLButtonElement;
        expect(failed).not.toBe(pending);
        expect(failed.getAttribute('aria-disabled')).toBe('true');
        expect(failed.classList).toContain('lc-header__profile-trigger--unavailable');
        expect(failed.classList).not.toContain('lc-header__profile-trigger--pending');
        expect(failed.getAttribute('aria-label')).toBe('Open user menu, TE');
        expect(fixture.componentInstance.isDropdownOpen()).toBe(false);
        expect(document.activeElement).toBe(failed);

        failed.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.isDropdownOpen()).toBe(false);
        expect(el.querySelector('lc-menu')).toBeNull();
        expect(handleError).not.toHaveBeenCalled();
      });
    });
  });
});
