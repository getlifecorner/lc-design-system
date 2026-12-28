import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { reflectComponentType } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'sass';
import { EmptyStateComponent } from './empty-state.component';
import { IconComponent } from '../icon/icon.component';

/** Request 020, rows 3 and 4: `iconTone` (AC-7) and `messageSize` (AC-9). */
describe('EmptyStateComponent — iconTone and messageSize (020)', () => {
  let fixture: ComponentFixture<EmptyStateComponent>;
  let el: HTMLElement;

  const root = () => el.querySelector('.empty-state') as HTMLElement;

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyStateComponent],
      providers: [provideHttpClient(withXhr())],
    }).compileComponents();
    fixture = TestBed.createComponent(EmptyStateComponent);
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  it('adds two optional inputs, documented with @default', () => {
    const names = reflectComponentType(EmptyStateComponent)?.inputs.map((i) => i.propName) ?? [];
    expect(names).toEqual(expect.arrayContaining(['iconTone', 'messageSize']));
    expect(fixture.componentInstance.iconTone()).toBe('neutral');
    expect(fixture.componentInstance.messageSize()).toBe('sm');
    const source = readFileSync(resolve(__dirname, 'empty-state.component.ts'), 'utf-8');
    expect(source).toMatch(/@default 'neutral'\s*\*\/\s*readonly iconTone = input<EmptyStateIconTone>\('neutral'\);/);
    expect(source).toMatch(/@default 'sm'\s*\*\/\s*readonly messageSize = input<EmptyStateMessageSize>\('sm'\);/);
  });

  it('since 4.0: the default icon is a quiet 48 px tile, the md icon inside it (was a bare xl icon)', () => {
    set({ icon: 'user-x', title: 'Noch nichts da', message: 'Hier erscheint bald etwas.' });
    expect(root().className).toBe('empty-state empty-state--md');
    expect(root().querySelector('.empty-state__icon')).toBeTruthy();
    expect(root().querySelector('.empty-state__icon--primary')).toBeNull();
    const instance = fixture.debugElement.query(By.directive(IconComponent)).componentInstance as IconComponent;
    expect(instance.size()).toBe('md');
  });

  it('AC-7: the primary tone puts a decorative md icon into an aria-hidden circle, without inline colour', () => {
    set({ icon: 'user-x', iconTone: 'primary' });
    expect(root().classList).toContain('empty-state--tone-primary');
    const circle = root().querySelector(':scope > .empty-state__icon.empty-state__icon--primary') as HTMLElement;
    expect(circle).toBeTruthy();
    expect(circle.tagName).toBe('SPAN');
    expect(circle.getAttribute('aria-hidden')).toBe('true');
    expect(circle.hasAttribute('style')).toBe(false);
    const instance = fixture.debugElement.query(By.directive(IconComponent)).componentInstance as IconComponent;
    expect(instance.size()).toBe('md');
    expect(instance.decorative()).toBe(true);
    // No `color` input: the icon's default `currentColor`, i.e. the circle's ink from CSS.
    expect(instance.color()).toBe('currentColor');
    expect(root().querySelector(':scope > lc-icon')).toBeNull();
  });

  it('renders no circle without an icon, and nothing focusable', () => {
    set({ iconTone: 'primary', messageSize: 'md', title: 'Keine Rolle' });
    expect(root().querySelector('.empty-state__icon')).toBeNull();
    expect(root().querySelector('lc-icon')).toBeNull();
    expect(el.querySelectorAll('[tabindex]').length).toBe(0);
    expect(root().getAttribute('role')).toBe('status');
  });

  it('AC-9: messageSize="md" adds its modifier, independent of size', () => {
    set({ messageSize: 'md', size: 'lg', message: 'Ihrem Konto ist noch keine Rolle zugeordnet.' });
    expect(root().className).toBe('empty-state empty-state--lg empty-state--message-md');
  });

  describe('styles', () => {
    const css = compile(resolve(__dirname, 'empty-state.component.scss')).css;
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      return at < 0 ? '' : css.slice(at, css.indexOf('}', at));
    };

    // 3rem became 48px, identical at 100 %
    // text, so the circle keeps 48 : 24 with the px icon at every text size.
    it('AC-7: a 48 px tile from tokens only (since 4.0: a tile, not a circle)', () => {
      const circle = rule('.empty-state__icon--primary');
      expect(circle).not.toMatch(/rem/);
      // Stated reason (4.2): `iconVariant="plain"` sets the private value; without it the tile is 48 px.
      expect(rule('.empty-state__icon')).toContain('width: var(--_es-icon, 48px)');
      for (const d of ['background-color: var(--lc-selected)', 'color: var(--lc-mark-hover)']) {
        expect(circle).toContain(d);
      }
      expect(circle).not.toMatch(/#[0-9a-f]{3,6}|rgb/i);
    });

    it('AC-9: the state-page scale — 16/24 message, 20 px heading, 16 px under the icon, 24 px before the action', () => {
      expect(rule('.empty-state--message-md')).toContain('gap: var(--lc-space-2)');
      expect(css).toMatch(/\.empty-state--message-md > lc-icon,\s*\.empty-state--message-md > \.empty-state__icon \{\s*margin-bottom: var\(--lc-space-2\);/);
      const message = rule('.empty-state--message-md .empty-state__message');
      for (const d of ['max-width: 32rem', 'font-size: var(--lc-font-size-base)', 'line-height: var(--lc-line-height-normal)', 'overflow-wrap: break-word']) {
        expect(message).toContain(d);
      }
      expect(rule('.empty-state--message-md .empty-state__heading')).toContain('font-size: var(--lc-font-size-xl)');
      expect(css).toMatch(
        /\.empty-state--message-md \.empty-state__message:not\(:last-child\),\s*\.empty-state--message-md \.empty-state__heading:not\(:last-child\):not\(:has\(\+ \.empty-state__message\)\) \{\s*margin-bottom: var\(--lc-space-4\);/,
      );
    });

    it('the default message has the text size of the page (4.2)', () => {
      // 14 px in `compact`, 15 px below 1024 px, on touch and in `roomy`; the base size stayed at 14 px beside rows of 15.
      for (const message of ['.empty-state__message', '.empty-state--sm .empty-state__message']) {
        expect(rule(message)).toContain('font-size: var(--lc-text);');
      }
    });
  });
});
