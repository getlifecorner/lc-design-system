import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { injectLang, percentText } from './page-lang';

/** 4.0: the language of dates, numbers and percentages when a component gets no `locale`. */
@Component({
  selector: 'lc-lang-probe',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ lang() }} {{ own() }}`,
})
class Probe {
  readonly locale = input<string | null>('');
  readonly lang = injectLang();
  readonly own = injectLang(this.locale);
}

@Component({
  standalone: true,
  imports: [Probe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [attr.lang]="lang()"><lc-lang-probe [locale]="locale()" /></div>`,
})
class Host {
  readonly lang = input<string | null>(null);
  readonly locale = input<string | null>('');
}

describe('injectLang', () => {
  const root = document.documentElement;
  let fixture: ComponentFixture<Host>;
  const text = () => (fixture.nativeElement as HTMLElement).textContent?.trim();
  const render = (inputs: { lang?: string | null; locale?: string | null } = {}) => {
    fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };

  afterEach(() => {
    fixture?.destroy();
    root.removeAttribute('lang');
  });

  it('is English on a page that names no language', () => {
    render();
    expect(text()).toBe('en en');
  });

  it('takes the closest `lang`, and a `locale` wins', () => {
    root.lang = 'fr';
    render();
    expect(text()).toBe('fr fr');
    fixture.destroy();
    render({ lang: 'de', locale: 'de-AT' });
    expect(text()).toBe('de de-AT');
  });

  it('`lang=""` is an unknown language: English, not the language of the page', () => {
    root.lang = 'fr';
    render({ lang: '' });
    expect(text()).toBe('en en');
  });

  it.each(['de_DE', 'not a locale!', '  '])('takes "%s" as not set, so nothing throws', (tag) => {
    root.lang = 'fr';
    render({ locale: tag });
    expect(text()).toBe('fr fr');
    fixture.destroy();
    render({ lang: tag, locale: null });
    expect(text()).toBe('en en');
  });

  it('follows a change of `<html lang>` while the page is open', async () => {
    root.lang = 'en';
    render();
    root.lang = 'de';
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text()).toBe('de de');
  });
});

describe('percentText', () => {
  it('writes a whole percentage as the language does', () => {
    expect(percentText(72, 'en')).toBe('72%');
    expect(percentText(72, 'de')).toBe('72\u00a0%');
    expect(percentText(72.6, 'en')).toBe('73%');
  });

  it('gives 0 for `NaN` and no minus for a rounded zero', () => {
    expect(percentText(NaN, 'en')).toBe('0%');
    expect(percentText(-0.4, 'en')).toBe('0%');
  });
});
