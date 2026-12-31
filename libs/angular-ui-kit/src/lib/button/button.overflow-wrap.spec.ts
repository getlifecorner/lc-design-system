import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { compile } from 'sass';

/**
 * The button hook --lc-button-overflow-wrap (3.11, AS-30; WCAG 1.4.10). The
 * default stays `break-word`, because `anywhere` lets a one-word button in a
 * non-wrapping row shrink with its neighbours ("Bearbeiten" 116.7 → 93.8 px).
 * The kit sets `anywhere` only in the wrapping rows it owns, where a link or
 * button whose one word is wider than the line ("Datenschutz" as a `lg` link at
 * 320 px and 200 % text) would otherwise run out of its container.
 */
const lib = resolve(__dirname, '..');
const compiled = (file: string): string => '\n' + compile(join(lib, file)).css;

/** The declarations of the first rule whose selector list is exactly `selector`. */
function rule(css: string, selector: string): string {
  const start = css.indexOf(`\n${selector} {`);
  expect(start).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf('}', start));
}

/** Every stylesheet of the library, relative to `lib/`. */
function stylesheets(): string[] {
  return (readdirSync(lib, { recursive: true }) as string[]).filter((f) => f.endsWith('.scss')).sort();
}

describe('--lc-button-overflow-wrap (3.11, AS-30)', () => {
  it('lc-button and a[lcButton] read the hook, default break-word (min-content unchanged)', () => {
    const css = compiled('button/button.component.scss');
    expect(rule(css, '.btn')).toMatch(/overflow-wrap:\s*var\(--lc-button-overflow-wrap, break-word\);/);
    // The only overflow-wrap of the button stylesheet, so no variant overrides it.
    expect(css.match(/overflow-wrap:/g)).toHaveLength(1);
  });

  // 3.56 (request 077 E-1): five places, `lc-hero` joins the list. Its band
  // clips (`overflow: hidden`), so at 200 % text on a phone a one-word button
  // in the body or the footer slot was cut at the band's edge.
  // 3.65 (request 090, AC-25): six places, the `equal-inline` footer of `lc-card`
  // joins below 12rem, where a word at 200 % text is wider than the footer.
  // 4.3 (request 094, AC-31 and AC-39): eight places. With enlarged text only, the image
  // actions of `lc-file-upload` join, where the field gets as narrow as the fields beside it,
  // and the action of a row in `lc-description-list`, where a word was wider than the row.
  it('is set to anywhere in exactly eight places: the footer links, the page-header actions, the narrow card actions, the narrow alert actions (3.13.1), the hero body and footer slot (3.56), the narrow equal-inline card footer (3.65), the image actions of the file upload and the row action of the description list with enlarged text (4.3)', () => {
    const setters = stylesheets()
      .filter((f) => /--lc-button-overflow-wrap:\s*anywhere/.test(readFileSync(join(lib, f), 'utf-8')))
      .map((f) => f.split('\\').join('/'));
    expect(setters).toEqual([
      'alert/alert.component.scss',
      'card/card.component.scss',
      'description-list/description-list.component.scss',
      'file-upload/file-upload.component.scss',
      'footer/footer.component.scss',
      'hero/hero.component.scss',
      'next-step-card/next-step-card.component.scss',
      'page-header/page-header.component.scss',
    ]);
  });

  it('lc-footer: the wrapping bottom row (links and copyright)', () => {
    const bottom = rule(compiled('footer/footer.component.scss'), '.footer__bottom');
    expect(bottom).toMatch(/flex-wrap:\s*wrap/);
    expect(bottom).toMatch(/--lc-button-overflow-wrap:\s*anywhere/);
  });

  it('lc-page-header: the wrapping actions, never wider than the row', () => {
    const actions = rule(compiled('page-header/page-header.component.scss'), '.lc-page-header__actions');
    expect(actions).toMatch(/flex-wrap:\s*wrap/);
    expect(actions).toMatch(/max-width:\s*100%/);
    expect(actions).toMatch(/--lc-button-overflow-wrap:\s*anywhere/);
  });

  it('lc-next-step-card: only the narrow actions, not the wide card', () => {
    const css = compiled('next-step-card/next-step-card.component.scss');
    const narrowAt = css.indexOf('@container lc-next-step-card (width < 30rem)');
    expect(narrowAt).toBeGreaterThan(-1);
    const hookAt = css.indexOf('--lc-button-overflow-wrap: anywhere');
    expect(hookAt).toBeGreaterThan(narrowAt);
    expect(css.indexOf('--lc-button-overflow-wrap', hookAt + 1)).toBe(-1);
    expect(css.slice(narrowAt, css.indexOf('\n@', narrowAt + 1))).toMatch(
      /\.lc-next-step-card__actions\s*{[^}]*--lc-button-overflow-wrap:\s*anywhere/,
    );
  });

  it('lc-alert: only the narrow actions, not the wide alert (3.13.1, G-WL4)', () => {
    const css = compiled('alert/alert.component.scss');
    const narrowAt = css.indexOf('@container lc-alert (width < 16rem)');
    expect(narrowAt).toBeGreaterThan(-1);
    const hookAt = css.indexOf('--lc-button-overflow-wrap: anywhere');
    expect(hookAt).toBeGreaterThan(narrowAt);
    expect(css.indexOf('--lc-button-overflow-wrap', hookAt + 1)).toBe(-1);
    expect(css.slice(narrowAt, css.indexOf('\n@', narrowAt + 1))).toMatch(
      /\.lc-alert__action\s*{[^}]*--lc-button-overflow-wrap:\s*anywhere/,
    );
  });

  // 3.56 (request 077 E-1): the hero body and its footer slot, not the media
  // column (cards there keep their own action rules). Two declarations, none
  // inside a media query or a variant.
  it('lc-hero: the body and the [hero-footer] slot, not the media column (3.56, request 077 E-1)', () => {
    const css = compiled('hero/hero.component.scss');
    const body = rule(css, '.hero__body');
    const footer = rule(css, ':host ::ng-deep [hero-footer]');
    expect(body).toMatch(/--lc-button-overflow-wrap:\s*anywhere;/);
    expect(footer).toMatch(/--lc-button-overflow-wrap:\s*anywhere;/);
    expect(rule(css, '.hero__media')).not.toMatch(/--lc-button-overflow-wrap/);
    expect(css.match(/--lc-button-overflow-wrap/g)).toHaveLength(2);
    // No hyphenation for the slots: it would change the wrapping at 100 %.
    expect(body + footer).not.toMatch(/hyphens/);
  });

  // 3.56 (request 077 E-1): the list names the hero, so the sentence changed.
  it.each(['button.component.ts', 'button-link.component.ts'])('documents the hook in the class JSDoc of %s', (file) => {
    const source = readFileSync(resolve(__dirname, file), 'utf-8').replace(/\s*\n\s*\*\s*/g, ' ');
    expect(source).toContain('`--lc-button-overflow-wrap: anywhere` on a wrapping row of');
    expect(source).toContain('`--lc-button-overflow-wrap: anywhere`');
  });
});
