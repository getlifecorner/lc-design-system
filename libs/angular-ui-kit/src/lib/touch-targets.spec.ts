import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { ChatComponent } from '@lifecorner/angular-ui-kit/chat';
import { ChoicePromptComponent } from '@lifecorner/angular-ui-kit/choice-prompt';
import { ConfirmDialogComponent } from '@lifecorner/angular-ui-kit/confirm-dialog';
import { GanttChartComponent } from '@lifecorner/angular-ui-kit/gantt-chart';
import { HeaderComponent } from '@lifecorner/angular-ui-kit/header';
import { NextStepCardComponent } from '@lifecorner/angular-ui-kit/next-step-card';
import { SearchInputComponent } from '@lifecorner/angular-ui-kit/search-input';
import { SplitButtonComponent } from '@lifecorner/angular-ui-kit/split-button';

/**
 * Touch targets below 1024 px, the behaviour side: what renders and what a click
 * does. The sizes of the controls are the touch measures of the foundation
 * (`styles/touch-targets.spec.ts` checks the hit areas and the measures). jsdom
 * lays nothing out, so the sheet checks read the compiled SCSS.
 */
const sheets = new Map<string, string>();
const css = (file: string): string => {
  if (!sheets.has(file)) sheets.set(file, compile(resolve(__dirname, file)).css);
  return sheets.get(file) as string;
};
/** `@media (max-width: 1023.98px)`, also combined with another query. */
const BELOW = /@media [^{]*\(max-width: 1023\.98px\)[^{]*\{/g;
/** A sheet split into its below-1024 block bodies and the rest (what renders from 1024 px). */
const split = (file: string): { below: string; outside: string } => {
  const text = css(file);
  const inner: string[] = [];
  let rest = '';
  let from = 0;
  for (const match of text.matchAll(BELOW)) {
    const at = match.index as number;
    if (at < from) continue;
    let depth = 0;
    let end = at + match[0].length - 1;
    for (; end < text.length; end++) {
      if (text[end] === '{') depth++;
      else if (text[end] === '}' && --depth === 0) break;
    }
    inner.push(text.slice(at + match[0].length, end));
    rest += text.slice(from, at);
    from = end + 1;
  }
  return { below: inner.join('\n'), outside: rest + text.slice(from) };
};
const below = (file: string) => split(file).below;
const outside = (file: string) => split(file).outside;
/** One rule's declarations inside the below-1024 blocks (selector list as compiled). */
const rule = (file: string, selector: string): string => {
  const text = below(file);
  const at = text.indexOf(`${selector} {`);
  expect([file, selector, at >= 0]).toEqual([file, selector, true]);
  return text.slice(at, text.indexOf('}', at));
};

/** A control that grows to the touch size below 1024 px: its own rule, not a rule of the page. */
const TOUCH_SIZE = /(?:min-block-size|min-height|block-size|height): (?:44px|var\(--lc-touch\)|2\.75rem);/;

describe('touch targets below 1024 px: behaviour', () => {
  describe('controls that grow to the touch size', () => {
    it.each([
      ['tabs/tabs.component.scss', '.lc-tabs__tab'],
      ['select/select.component.scss', '.lc-select__option,\n  .lc-select__search-input'],
      ['combobox/combobox.component.scss', '.lc-combobox__option'],
      ['list/list.component.scss', '.lc-list--clickable .lc-list__item'],
      ['chat/chat.component.scss', '.lc-chat__input'],
    ])('%s: %s', (file, selector) => {
      expect(rule(file, selector)).toMatch(TOUCH_SIZE);
    });

    // 4.0: every size of the menu is a control height, which is 44 px or more below 1024 px.
    it('a row of a menu takes the control height of its size', () => {
      const text = css('menu/menu.component.scss');
      const heights = [...text.matchAll(/--_height: ([^;]+);/g)].map(([, value]) => value);
      expect(heights).toEqual(['var(--lc-control-height)', 'var(--lc-control-height-sm)', 'var(--lc-control-height-lg)']);
      for (const row of ['.lc-menu__item', '.lc-menu__loading']) {
        const at = text.indexOf(`\n${row} {`);
        expect([row, text.slice(at, text.indexOf('}', at)).includes('min-height: var(--_height);')]).toEqual([row, true]);
      }
    });

    it('the chat message field keeps its one centred line at any text size', () => {
      expect(rule('chat/chat.component.scss', '.lc-chat__input')).toMatch(/padding-block: max\(/);
    });
  });

  describe('sheets', () => {
    it('the app-page main shows no ring when focused', () => {
      expect(css('app-shell/app-page.component.scss')).toMatch(/\.lc-app-page__main:focus \{\s*outline: none;\s*\}/);
    });

    it('a full-width stat-trend row wraps; other tiles keep their row', () => {
      const text = css('stat-trend/stat-trend.component.scss');
      expect(text).toMatch(/:host\(\.lc-stat-trend--full-width\) \.lc-stat-trend__row \{\s*flex-wrap: wrap;\s*row-gap: 0\.25rem;\s*\}/);
      // 4.0: every row wraps, so a change never runs past its tile; it stands at the middle of its value.
      expect(text).toMatch(/\n\.lc-stat-trend__row \{\s*display: flex;\s*flex-wrap: wrap;\s*align-items: center;\s*gap: 0\.25rem 0\.5rem;\s*\}/);
    });

    it('the calendar JSDoc names the month chips’ 24 px exception (WCAG 2.5.8 by size)', () => {
      const source = readFileSync(resolve(__dirname, 'calendar/calendar.component.ts'), 'utf-8');
      expect(source).toMatch(/event\s+\*?\s*chips are\s+\*?\s*24 px high \(WCAG 2\.5\.8 by size\)/);
    });

    it('from 1024 px no hit layer and no touch-size rule of these controls renders', () => {
      for (const file of [
        'button/button.component.scss',
        'pagination/pagination.component.scss',
        'date-range-picker/date-range-picker.component.scss',
        'switch/switch.component.scss',
        'select/select.component.scss',
        'color-picker/color-picker.component.scss',
        'tag-input/tag-input.component.scss',
        'slider/slider.component.scss',
      ]) {
        expect([file, /min\(0px, (?:calc\()?\(100% - 44px\)/.test(outside(file).replace(/\.lc-select--lg \.lc-select__clear::before \{[^}]*\}/, ''))]).toEqual([file, false]);
      }
      expect(outside('breadcrumbs/breadcrumbs.component.scss')).not.toMatch(/1lh/);
    });

    it('a dense toolbar of icons has its own 44 px buttons without block padding (tree view)', () => {
      const file = 'tree-view/tree-view.component.scss';
      expect(rule(file, '.lc-tree-view__tool-btn')).toMatch(TOUCH_SIZE);
      expect(rule(file, '.lc-tree-view__toolbar')).toMatch(/padding-block: 0;/);
    });
  });

  describe('rendered markup and clicks', () => {
    beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

    const hitTouch = (root: Element) => Array.from(root.querySelectorAll('.btn')).map((b) => b.classList.contains('btn-hit-touch'));

    it('the header theme button and hamburger carry the hit area', () => {
      const fixture = TestBed.createComponent(HeaderComponent);
      fixture.componentRef.setInput('showThemeButton', true);
      fixture.componentRef.setInput('showHamburger', true);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      expect(host.querySelector('.lc-header__theme-toggle .btn')?.classList).toContain('btn-hit-touch');
      expect(host.querySelector('.lc-header__hamburger .btn')?.classList).toContain('btn-hit-touch');
    });

    it('every next-step-card action carries the hit area', () => {
      const fixture = TestBed.createComponent(NextStepCardComponent);
      fixture.componentRef.setInput('title', 'Next step');
      fixture.componentRef.setInput('primaryLabel', 'Open task');
      fixture.componentRef.setInput('secondaryLabel', 'Later');
      fixture.detectChanges();
      const flags = hitTouch(fixture.nativeElement);
      expect(flags.length).toBeGreaterThanOrEqual(2);
      expect(flags.every(Boolean)).toBe(true);
    });

    it('split-button face and caret carry the hit area', () => {
      const fixture = TestBed.createComponent(SplitButtonComponent);
      fixture.componentRef.setInput('items', [{ id: 'a', label: 'Duplicate' }]);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      expect(host.querySelector('.lc-split-button__face .btn')?.classList).toContain('btn-hit-touch');
      expect(host.querySelector('.lc-split-button__caret')?.classList).toContain('btn-hit-touch');
    });

    it('the choice-prompt submit carries the hit area', () => {
      const fixture = TestBed.createComponent(ChoicePromptComponent);
      fixture.componentRef.setInput('options', [{ value: 'a', label: 'Yes' }]);
      fixture.componentRef.setInput('allowCustom', true);
      fixture.detectChanges();
      (fixture.nativeElement.querySelector('.lc-choice-prompt__custom-toggle') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('.lc-choice-prompt__custom .btn')?.classList).toContain('btn-hit-touch');
    });

    it('both confirm-dialog buttons carry the hit area', () => {
      const fixture = TestBed.createComponent(ConfirmDialogComponent);
      fixture.componentRef.setInput('title', 'Leave?');
      fixture.componentRef.setInput('message', 'You lose access.');
      fixture.componentRef.setInput('open', true);
      fixture.detectChanges();
      const footer = document.querySelector('.lc-confirm__footer') as HTMLElement;
      expect(hitTouch(footer)).toEqual([true, true]);
    });

    it('a gantt bar’s progress shade lies in a track that has the bar’s corners', () => {
      const fixture = TestBed.createComponent(GanttChartComponent);
      fixture.componentRef.setInput('tasks', [{ id: 'a', title: 'Roof', start: '2026-11-02', end: '2026-11-08', progress: 60 }]);
      fixture.detectChanges();
      const shade = (fixture.nativeElement as HTMLElement).querySelector('.lc-gantt__bar > .lc-gantt__bar-track > .lc-gantt__bar-progress') as HTMLElement;
      expect(shade.style.width).toBe('60%');
    });

    it('lc-app-page renders a focusable main out of the tab order', () => {
      const fixture = TestBed.createComponent(AppPageComponent);
      fixture.detectChanges();
      const main = (fixture.nativeElement as HTMLElement).querySelector('main') as HTMLElement;
      expect(main.getAttribute('tabindex')).toBe('-1');
      main.focus();
      expect(document.activeElement === main || !main.isConnected).toBe(true);
    });

    it('a click on the search frame focuses the field; the × and a disabled field are left alone', () => {
      const fixture = TestBed.createComponent(SearchInputComponent);
      fixture.componentRef.setInput('value', 'Roof');
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      document.body.appendChild(host);
      const field = host.querySelector('input') as HTMLInputElement;
      (host.querySelector('.search-input__icon') as HTMLElement).click();
      expect(document.activeElement).toBe(field);
      field.blur();
      const clear = host.querySelector('.search-input__clear') as HTMLButtonElement;
      clear.focus();
      clear.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      fixture.detectChanges();
      // The × clears and focuses the field itself, the frame handler doesn't run twice.
      expect(document.activeElement).toBe(field);
      field.blur();
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      (host.querySelector('.search-input') as HTMLElement).click();
      expect(document.activeElement).not.toBe(field);
      host.remove();
    });

    it('a click on the composer frame focuses the message field; actions don’t', () => {
      @Component({
        selector: 'lc-touch-chat-host',
        standalone: true,
        imports: [ChatComponent],
        template: `<lc-chat [messages]="[]" [allowFileUpload]="true" />`,
      })
      class ChatHost {}
      const fixture = TestBed.createComponent(ChatHost);
      fixture.detectChanges();
      const host = fixture.nativeElement as HTMLElement;
      document.body.appendChild(host);
      const field = host.querySelector('textarea') as HTMLTextAreaElement;
      (host.querySelector('.lc-chat__composer') as HTMLElement).click();
      expect(document.activeElement).toBe(field);
      field.blur();
      (host.querySelector('.lc-chat__composer-actions') as HTMLElement).click();
      expect(document.activeElement).not.toBe(field);
      (host.querySelector('.lc-chat__header, .lc-chat__messages') as HTMLElement | null)?.click();
      expect(document.activeElement).not.toBe(field);
      host.remove();
    });
  });
});
