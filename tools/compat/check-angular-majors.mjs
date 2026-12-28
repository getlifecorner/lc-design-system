#!/usr/bin/env node
/**
 * Consumer check for the Angular versions the package claims in its peer range.
 *
 * Angular libraries ship partial-compilation output: the consumer's own
 * compiler links every declaration and compiles the templates. A build made
 * with a newer Angular is therefore only proven to work in an older version by
 * doing exactly that. For every entry of the matrix this script creates an
 * app from ./template, installs the packed library with strict peer
 * resolution, runs `ng build` (AOT, strictTemplates, static prerender — which
 * also executes every rendered component on the server) and checks the
 * prerendered HTML.
 *
 * The app has two route sets: `''` imports everything from the primary entry,
 * `/tt` imports its components from the secondary entries only. The build
 * keeps Angular's defaults; tools/compat/check-trusted-types.mjs builds the
 * app once more with a strict CSP (`csp` configuration) and opens the `/tt`
 * pages in a browser under Trusted Types.
 *
 * Prerequisite: `npx nx build angular-ui-kit` (reads dist/libs/angular-ui-kit).
 *
 * `--measure` also builds tools/compat/bundle (an app shell) against 3.5.1 and
 * this build and checks the initial-JS savings of the inline icons and the
 * deferred side navigation, and a lazy lc-code-block against 3.6.0; see
 * bundle-size.mjs.
 *
 * Usage: node tools/compat/check-angular-majors.mjs [--only=22.0] [--keep]
 *          [--legacy-peer-deps] [--work=<dir>] [--measure]
 *          [--code-before=<npm version | kit .tgz>]  (the kit of the code-block "before" build; default 3.6.0)
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inlineIconsModule } from './inline-icons.mjs';
import { kb, measureBundles } from './bundle-size.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v ?? true];
  }),
);
const ROOT = resolve(args.root ?? join(HERE, '../..'));
const DIST = join(ROOT, 'dist/libs/angular-ui-kit');
const TEMPLATE = join(HERE, 'template');

/** Lowest and newest release line of the peer range. */
const MATRIX = [
  { name: '22.0', angular: '~22.0.0', typescript: '~6.0.2' },
  { name: '22', angular: '^22.0.0', typescript: '~6.0.2' },
];

/** The sidenav's `<nav>` on `/tt`: exactly one aria-current link, the `/tt` one, painted current too (AC-24). */
function oneCurrentSidenavLink(html) {
  const nav = html.match(/<nav(?=[^>]*class="lc-sidenav__nav)[^>]*>([^]*?)<\/nav>/)?.[1] ?? '';
  const current = [...nav.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)].map((m) => m[0]);
  return current.length === 1 && /href="\/tt"/.test(current[0]) && /lc-sidenav__nav-item--active/.test(current[0]);
}

/** Every inline icon on `/tt/icons` is prerendered as one decorated `<svg>` (AC-10 a, before JS). */
function everyInlineIconPrerendered(html) {
  const icons = [...html.matchAll(/<lc-icon[^>]*data-icon="[^"]+"[^>]*>([^]*?)<\/lc-icon>/g)];
  return icons.length > 100 && icons.every(([, inner]) => (inner.match(/<svg\b(?=[^>]*width="24px")(?=[^>]*role="img")[^>]*>/g) ?? []).length === 1);
}

/**
 * The prerendered text of a code block on `/tt/code` (3.6.1, AS-20): its
 * lines with the line numbers, tags and comments dropped and the entities
 * decoded. Each line ends with the template's line feed.
 */
function prerenderedCode(html, id) {
  const code = html.match(new RegExp(`<lc-code-block[^>]*\\bid="${id}"[^]*?<code[^>]*>([^]*?)</code>`))?.[1];
  if (code === undefined) return null;
  return code
    .replace(/<span[^>]*class="code-block__line-number"[^>]*>[^<]*<\/span>/g, '')
    .replace(/<!--[^>]*-->/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, String.fromCharCode(160))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

/** `/tt/code`: every block's prerendered text is its source, an empty line U+00A0 (AC-11). */
function codeBlocksPrerendered(html) {
  const sources = {
    'tt-code-ts': ["const greeting = 'Hallo';", '', 'export function greet(name: string): string {', '  return greeting + ", " + name; // Gruß', '}'],
    'tt-code-html': ['<a href="x">&amp; "q"</a>'],
    'tt-code-bash': ['npm install @lifecorner/angular-ui-kit', '', 'npm test'],
  };
  return Object.entries(sources).every(([id, lines]) =>
    prerenderedCode(html, id) === lines.map((l) => `${l || String.fromCharCode(160)}\n`).join(''));
}

/** The opening tag of a code block's body on `/tt/code` (3.7, AS-21). */
function codeBlockBody(html, id) {
  return html.match(new RegExp(`<lc-code-block[^>]*\\bid="${id}"[^]*?(<div[^>]*class="code-block__body"[^>]*>)`))?.[1] ?? '';
}

/** `/tt/code`: every body is a named region and a tab stop before JS: `regionLabel`, else the language (AC-9). */
function codeBlockRegions(html) {
  const names = { 'tt-code-ts': 'Beispielcode', 'tt-code-html': 'html', 'tt-code-bash': 'bash' };
  return Object.entries(names).every(([id, name]) => {
    const tag = codeBlockBody(html, id);
    return /\btabindex="0"/.test(tag) && /\brole="region"/.test(tag) && tag.includes(`aria-label="${name}"`);
  });
}

/**
 * `[shell-end]` in lc-app-shell (4.0): the closing block is the last part of
 * the page, hidden from assistive technology, before JS.
 */
function shellEndPrerendered(html) {
  const shell = html.match(/<lc-app-shell(?=[^>]*id="compat-shell-39")[^>]*>[^]*?<\/lc-app-shell>/)?.[0];
  const end = shell?.match(/<div(?=[^>]*class="lc-app-shell__end")[^>]*>((?:<!--[^>]*-->|\s)*<img\b[^>]*>(?:<!--[^>]*-->|\s)*)<\/div>/);
  if (!end) return false;
  const tag = end[0].slice(0, end[0].indexOf('>') + 1);
  return /aria-hidden="true"/.test(tag) && /id="compat-shell-figure"/.test(end[1]);
}

/**
 * 3.11.1 (G-37): every prerendered `<lc-icon>` of a page but the custom-colour
 * control `#compat-color` writes no `style=` on its host, container or
 * `<svg>`, so a `style-src 'self'` CSP blocks nothing. At least `min` icons,
 * and one whose opening tag has each of `required` (`id="…"`, `name="…"`), so
 * a page that lost its icons doesn't pass.
 */
function iconsWithoutStyle(html, min, required = []) {
  const icons = [...html.matchAll(/<lc-icon\b[^>]*>[^]*?<\/lc-icon>/g)]
    .map(([icon]) => ({ icon, tag: icon.slice(0, icon.indexOf('>') + 1) }))
    .filter(({ tag }) => !/\sid="compat-color"/.test(tag));
  return icons.length >= min
    && required.every((attr) => icons.some(({ tag }) => tag.includes(` ${attr}`)))
    && icons.every(({ icon }) => !/\sstyle=/.test(icon));
}

/**
 * 3.11.2 (G-38 to G-40): the `<img>` tags inside the first element `re`
 * matches; every one must carry each attribute of `attrs` (`width="48"`), and
 * there must be `count` of them (or at least one when `count` is omitted).
 */
function imagesCarry(html, re, attrs, count) {
  const el = html.match(re)?.[0];
  const imgs = el ? [...el.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]) : [];
  return (count === undefined ? imgs.length > 0 : imgs.length === count)
    && imgs.every((img) => attrs.every((attr) => img.includes(` ${attr}`)));
}

/**
 * An attribute with the empty value, in both serialisations of the same DOM:
 * `alt=""` (Angular 22.2's prerender) and a bare `alt` (22.0, whose
 * critical-CSS pass, Beasties 0.4.2 with dom-serializer 2, writes empty
 * attributes without a value). Browsers parse both as the empty value.
 * A value (`alt="x"`) or a longer name (`data-alt`) doesn't match.
 */
function emptyAttr(name) {
  return new RegExp(`\\s${name}(?:="")?(?=[\\s/>])`);
}

/**
 * What the prerendered pages must contain (rendered on the server, no JS):
 * `[label, RegExp | (html) => boolean, page]`, page `index.html` unless named.
 */
const EXPECT_IN_HTML = [
  ['header', /<header[^>]*class="lc-header/],
  ['primary lg button', /class="btn (?=[^"]*\bbtn-primary\b)[^"]*\bbtn-lg\b/],
  ['markdown link', /<a href="https:\/\/example\.org"/],
  ['table row', /Internet/],
  ['footer', /<footer[^>]*role="contentinfo"/],
  ['chart svg', /<svg[^>]*role="img"/],
  // 3.2 features, rendered on the server (no JavaScript needed)
  ['a[lcButton] link', /<a(?=[^>]*href="\/de\/neuigkeiten")(?=[^>]*class="[^"]*\bbtn-primary\b)(?=[^>]*class="[^"]*\bbtn-lg\b)[^>]*>/],
  ['language link', /<a(?=[^>]*hreflang="en")(?=[^>]*lang="en")(?=[^>]*class="[^"]*btn-ghost)[^>]*>/],
  ['header nav', /<nav[^>]*aria-label="Hauptnavigation"/],
  ['current page', /<a(?=[^>]*aria-current="page")[^>]*href="\/de\/sicherheit"/],
  ['plain home link', /<a(?=[^>]*href="\/de\/")(?=[^>]*class="lc-header__logo")[^>]*>/],
  ['footer heading level', /<h2[^>]*class="footer__section-title"/],
  ['footer nav', /<nav[^>]*aria-label="Fußzeile"/],
  // 3.3 features, rendered on the server
  ['provider button', /<button(?=[^>]*type="submit")(?=[^>]*class="[^"]*\blc-provider-button--google\b)[^>]*>/],
  ['radio group legend', /<fieldset[^>]*class="lc-radio-group"[^]*?<legend[^>]*>\s*Rolle/],
  // 3.41 (request 061)
  ['checkbox group legend', /<fieldset[^>]*class="lc-checkbox-group"[^]*?<legend[^>]*>\s*Rollen/],
  ['copy field', /class="lc-copy-field\b/],
  ['bottom nav current item', /<nav(?=[^>]*aria-label="Hauptnavigation unten")(?=[^>]*class="[^"]*lc-bottom-nav--floating)[^>]*>[^]*?aria-current="page"/],
  ['app page aside', /<main[^>]*id="shell-main"[^]*?<\/main>\s*<aside(?=[^>]*aria-label="Mitglieder")[^>]*>/],
  ['page header overline', /class="[^"]*lc-overline[^"]*"[^>]*>\s*Montag, 12\. Oktober/],
  // 3.5 (request 001)
  ['app page busy (AS-12)', /<main(?=[^>]*id="shell-main")(?=[^>]*aria-busy="true")[^>]*>/],
  ['app page main focusable for focus after a route change (3.64)', /<main(?=[^>]*id="shell-main")(?=[^>]*tabindex="-1")[^>]*>/],
  ['inline icon decorated (AS-14)', /<span[^>]*class="icon-container icon-md icon-outline"[^>]*><svg(?=[^>]*width="24px")(?=[^>]*height="24px")(?=[^>]*role="img")[^>]*>/],
  ['tt: page busy before JS (AS-12)', /<main(?=[^>]*id="tt-main")(?=[^>]*aria-busy="true")[^>]*>/, 'tt/index.html'],
  ['tt: one current sidenav link (AS-16)', oneCurrentSidenavLink, 'tt/index.html'],
  ['tt: logo base path from the primary entry (AS-15)', /<lc-logo[^>]*id="tt-logo"[^]*?src="\/compat-logo\/lifecorner-/, 'tt/index.html'],
  ['tt: every inline icon prerendered (AS-14)', everyInlineIconPrerendered, 'tt/icons/index.html'],
  ['tt: one IconComponent class across entries (AS-15)', /id="tt-primary-icon"[^>]*data-same-class="true"|data-same-class="true"[^>]*id="tt-primary-icon"/, 'tt/icons/index.html'],
  ['tt: fetched icons stay empty on the server', /<lc-icon[^>]*id="tt-anchor"[^>]*><span[^>]*class="icon-container[^"]*"[^>]*><\/span>/, 'tt/fetched/index.html'],
  // 3.5.1: this build keeps Angular's defaults (22: incremental hydration's
  // event-dispatch script); the csp build is below.
  ["Angular's default inline scripts (not the csp settings)", (html) => html.includes('</html>') && !noInlineScript(html), 'tt/index.html'],
  // 3.6 (request 002), on the home page (probe-36.ts)
  ['registered glyph, decorated (AS-17)', /<lc-icon[^>]*id="compat-registered"[^>]*><span[^>]*class="icon-container[^"]*\bicon-solid\b[^"]*"[^>]*><svg(?=[^>]*width="24px")(?=[^>]*role="img")(?=[^>]*aria-label="Start")[^>]*><path d="M11\.47 3\.841/],
  // 4.1, in the same probe: a glyph that joined the set then, drawn from its constant.
  ['registered glyph ICON_CAR at size sm (4.1)', /<lc-icon[^>]*id="compat-registered-41"[^>]*><span(?=[^>]*class="icon-container[^"]*\bicon-sm\b)[^>]*><svg(?=[^>]*width="20px")(?=[^>]*aria-hidden="true")[^>]*><path d="M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/],
  // (Angular may write a [class] string's classes in another order: lookaheads.)
  ['sidenav placeholder: inert, hidden, the docked rail (AS-18)', /<lc-sidenav-placeholder(?=[^>]*id="compat-sidenav-placeholder")(?=[^>]*aria-hidden="true")(?=[^>]*\binert\b)(?=[^>]*class="[^"]*\blc-sidenav-container--docked\b)[^>]*>[^]*?<div(?=[^>]*class="lc-sidenav(?=[^"]*\blc-sidenav--docked\b)(?=[^"]*\blc-sidenav--open\b)[^"]*")(?=[^>]*style="width: 240px;?")[^>]*>/],
  ['inline link in running text (AS-19)', /<a(?=[^>]*href="\/de\/datenschutz")(?=[^>]*class="[^"]*\bbtn-link\b)(?=[^>]*class="[^"]*\bbtn-inline\b)[^>]*>/],
  // 3.6.1 (request 003): lc-code-block's tokens are elements, written by the server
  ['tt: code-block token spans (AS-20)', /class="code-block__line-content"[^>]*>(?:<!--[^>]*-->)*<span[^>]*class="token-keyword"[^>]*>const<\/span>/, 'tt/code/index.html'],
  ['tt: code-block markup in the source is text (AS-20)', /<span[^>]*class="token-tag"[^>]*>&lt;a<\/span>/, 'tt/code/index.html'],
  ['tt: code-block text equals the source (AS-20)', codeBlocksPrerendered, 'tt/code/index.html'],
  // 3.7 (request 004): the scroll body is a named region and a tab stop before JS
  ['tt: code-block body is a named, focusable region (AS-21)', codeBlockRegions, 'tt/code/index.html'],
  // 3.9 (request 006), on the home page (probe-39.ts)
  ['shell end: the closing block, hidden from assistive technology (4.0)', shellEndPrerendered],
  ['page header secondary at h2 (AS-25)', /<lc-page-header(?=[^>]*id="compat-secondary")(?=[^>]*class="[^"]*\blc-page-header--size-secondary\b)[^>]*>[^]*?<h2[^>]*class="lc-page-header__title"[^>]*>\s*Back in a few minutes/],
  ['flush link (AS-26)', /<a(?=[^>]*id="compat-flush")(?=[^>]*class="[^"]*\bbtn-flush\b)(?=[^>]*class="[^"]*\bbtn-link\b)(?=[^>]*class="[^"]*\bbtn-lg\b)[^>]*>/],
  // 3.10 (request 008), on the home page (probe-310.ts)
  ['textarea name and value before JS (G-CF1)', /<textarea(?=[^>]*\sname="message")(?=[^>]*\srequired(?:=""|[\s>]))[^>]*>\n\nErste Zeile\nZweite Zeile: &lt;b&gt; &amp; "zitiert"\n&lt;\/textarea&gt;&lt;p&gt;x&lt;\/p&gt;\n<\/textarea>/],
  ['textarea without name and value unchanged (AC-9)', /<textarea _ngcontent-[^\s=>]+(?:="")? class="lc-textarea lc-textarea--md lc-textarea--outline" id="lc-textarea-\d+" placeholder(?:="")? rows="3"(?: jsaction="input:;blur:;")?><\/textarea>/],
  ['input value before JS (G-CF2)', /<input(?=[^>]*\sname="email")(?=[^>]*\stype="email")(?=[^>]*\svalue="a@b\.de")[^>]*>/],
  ['input value escaped (G-CF2)', /<input(?=[^>]*\sname="name")(?=[^>]*\svalue="Anna &quot;Ann&quot; &amp; Co")[^>]*>/],
  // 3.10.1 (request 009): the header's end content is one group, after the nav;
  // the shell's clearance holds 112 px before JS and the server writes no bar height
  ['header end group after the nav (AS-31)', /<nav[^>]*aria-label="Hauptnavigation"[^]*?<div[^>]*class="lc-header__end"[^>]*>(?:<!--[^>]*-->|\s)*<a(?=[^>]*hreflang="en")[^>]*>/],
  ['shell clearance fallback before JS (AS-31)', /--_clearance:\s*var\(\s*--lc-app-shell-bottom-clearance,\s*max\(\s*calc\(112px \+ env\(safe-area-inset-bottom,\s*0px\)\)\s*,\s*calc\(var\(--_lc-app-shell-bar,\s*72px\) \+ 40px/, 'tt/index.html'],
  ['no bar height written on the server (AS-31)', (html) => html.includes('lc-bottom-nav--floating') && !/style="[^"]*--_lc-app-shell-bar/.test(html), 'tt/index.html'],
  // 3.11 (request 010): the badge's wrap class is in the server HTML, so the
  // label wraps before JS (SI-15); the rules themselves are plain CSS. 3.49
  // (request 069, D-7): the text sits in the badge's label element.
  ['badge wrap class before JS (SI-15)', /<span(?=[^>]*class="[^"]*\blc-badge--wrap\b)[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*class="lc-badge__label"[^>]*>(?:<!--[^>]*-->|\s)*Geschlossene Beta, nur mit Einladung/],
  // 3.11.1 (request 011): lc-icon writes no style attribute for the default
  // colour (G-37); the size is the icon-<size> class, the svg keeps width/height
  ['lc-icon: no style attribute, the registered glyph and the plain icon (G-37)', (html) => iconsWithoutStyle(html, 3, ['id="compat-registered"', 'name="check"'])],
  ['tt: lc-icon without style, decorative and labelled (G-37)', (html) => iconsWithoutStyle(html, 2, ['name="clock"', 'name="shield-check"']), 'tt/index.html'],
  ['tt: lc-icon without style, the bundled set (G-37)', (html) => iconsWithoutStyle(html, 101), 'tt/icons/index.html'],
  ['lc-icon: the size is the class, no inline size (G-37)', /<lc-icon(?=[^>]*\sid="compat-registered")[^>]*><span(?=[^>]*class="[^"]*\bicon-md\b)(?![^>]*\sstyle=)[^>]*><svg(?=[^>]*\swidth="24px")(?=[^>]*\sheight="24px")(?![^>]*\sstyle=)[^>]*>/],
  ['lc-icon: a custom colour is the svg\'s inline colour, and only there (G-37 control)', /<lc-icon(?=[^>]*\sid="compat-color")(?![^>]*\sstyle=)[^>]*><span(?![^>]*\sstyle=)[^>]*><svg(?=[^>]*\sstyle="color: var\(--lc-mark\);?")[^>]*>/],
  // 3.11.2 (request 012): intrinsic size and lazy loading before JS (probe-3112.ts)
  ['logo: both built-in lockup images 485 × 100 (G-38)', (html) => imagesCarry(html, /<lc-logo(?=[^>]*\sid="compat-logo")[^>]*>[^]*?<\/lc-logo>/, ['width="485"', 'height="100"'], 2)],
  // 4.0: the logo follows the height of the header, 32 px in an md one (48 before)
  ['header logo: the emblem at md is 32 × 32 (G-38)', (html) => imagesCarry(html, /<a(?=[^>]*class="lc-header__logo")[^>]*>[^]*?<\/a>/, ['width="32"', 'height="32"'])],
  ['avatar image: lg 48 × 48, lazy (G-40)', (html) => imagesCarry(html, /<lc-avatar(?=[^>]*\sid="compat-avatar")[^>]*>[^]*?<\/lc-avatar>/, ['width="48"', 'height="48"', 'loading="lazy"', 'src="/compat-logo/lifecorner-emblem.svg"'], 1)],
  // 3.11.4 (request 014): the avatar trigger's name holds the initials it shows
  // (WCAG 2.5.3), already in the prerendered page (tt-shell.ts)
  ['tt: avatar trigger named with its initials (AS-33)', /<button(?=[^>]*lc-header__profile-trigger--avatar)(?=[^>]*aria-label="Menü für Johanna Apfelbaum, JA")[^>]*>/, 'tt/index.html'],
  // 3.55 (request 076, item 6, AC-26, AC-29): the user menu is a lazy chunk; the server renders the
  // look-alike trigger in lc-menu's three boxes (named, aria-haspopup, closed, the avatar) and no lc-menu,
  // no placeholder text.
  ['tt: the header\'s user menu is the look-alike trigger before JS, no lc-menu (076 AC-26)', (html) => {
    const header = html.match(/<lc-header\b[^>]*>[^]*?<\/lc-header>/)?.[0] ?? '';
    return /<div[^>]*\sclass="lc-header__user-menu"[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-header__user-menu-box"[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-header__user-menu-trigger"[^>]*>(?:<!--[^>]*-->|\s)*<button(?=[^>]*\sclass="lc-header__profile-trigger lc-header__profile-trigger--avatar")(?=[^>]*\stype="button")(?=[^>]*\saria-haspopup="menu")(?=[^>]*\saria-expanded="false")(?=[^>]*\saria-label="Menü für Johanna Apfelbaum, JA")(?![^>]*\saria-disabled)[^>]*>(?:<!--[^>]*-->|\s)*<lc-avatar[^>]*>(?:(?!<\/button>)[^])*?>JA</.test(header)
      && !/<lc-menu\b|lc-menu__|lc-header__menu-header/.test(header)
      && /\.lc-header__user-menu-box\s*\{\s*position:\s*relative;\s*display:\s*inline-block;?\s*\}/.test(html);
  }, 'tt/index.html'],
  // 3.12 (request 016): the contact form after a 422, before JS (probe-312.ts)
  ['controlId: input, label and quiet error (G-CF4, G-CF7)', (html) => /<label(?=[^>]*\sid="contact-email-label")(?=[^>]*\sfor="contact-email")[^>]*>/.test(html)
    && /<input(?=[^>]*\sid="contact-email")(?=[^>]*\saria-describedby="contact-email-error")(?=[^>]*\saria-invalid="true")[^>]*>/.test(html)
    && /<p(?=[^>]*\sid="contact-email-error")(?![^>]*\srole=)[^>]*>/.test(html)],
  ['controlId: textarea, label and quiet error (G-CF4, G-CF7)', (html) => /<label(?=[^>]*\sfor="contact-message")[^>]*>/.test(html)
    && /<textarea(?=[^>]*\sid="contact-message")(?=[^>]*\saria-describedby="contact-message-error")[^>]*>/.test(html)
    && /<span(?=[^>]*\sid="contact-message-error")(?![^>]*\srole=)[^>]*>/.test(html)],
  ['422 form: the summary is the only alert (G-CF7)', (html) => (html.match(/<form[^>]*id="compat-contact-422"[^]*?<\/form>/)?.[0].match(/\srole="alert"/g) ?? []).length === 1],
  ['generated lc-input ids have no random part (G-CF4)', (html) => {
    const ids = [...html.matchAll(/\s(?:id|for)="lc-input-([^"]*)"/g)].map((m) => m[1]);
    return ids.length >= 3 && ids.every((id) => /^\d+(?:-label|-error|-helper)?$/.test(id));
  }],
  // 4.0: the link's 44 px come from a `::before`, so it takes no room above and below its text
  ['alert text link in the action slot, styled before JS (G-CF8)', (html) => /<div[^>]*class="lc-alert__action"[^>]*>(?:<!--[^>]*-->|\s)*<a(?=[^>]*\sslot="action")(?=[^>]*\shref="mailto:kontakt@beispiel\.example")[^>]*>/.test(html)
    && /\.lc-alert__action\s*>\s*a:where\(:not\(\.btn\)\)\s*\{[^}]*min-width:\s*var\(--lc-touch\)/.test(html)],
  // 3.35 (request 055, 054-n1): an inline button action takes its own row from
  // 16rem to 30rem by a container query in the page CSS, so before JS too
  ['alert inline button band in the page CSS before JS (054-n1)', /@container\s+lc-alert\s*\(\s*16rem\s*<=\s*width\s*<\s*30rem\s*\)\s*\{\s*\.lc-alert:not\(\.lc-alert--actions-stacked\)\s+\.lc-alert__container:has\(\s*>\s*\.lc-alert__action:not\(:empty\)\s*\):not\(:has\(\s*>\s*\.lc-alert__action\s*>\s*a:where\(:not\(\.btn\)\)\s*\)\s*\)\s*\{\s*flex-wrap:\s*wrap/],
  // 3.36 (request 056, probe-336.ts): the new parts in the server HTML, before JS
  ['state strip: a named grid with ten cells (AC-5)', (html) => {
    const strip = html.match(/<lc-state-strip[^>]*\sid="compat-strip-336"[^]*?<\/lc-state-strip>/)?.[0] ?? '';
    return /<div(?=[^>]*\srole="grid")(?=[^>]*\saria-label="Letzte 10 Ladeläufe, 9 geladen, 1 fehlgeschlagen")[^>]*>/.test(strip)
      && (strip.match(/\srole="gridcell"/g) ?? []).length === 10
      && (strip.match(/\stabindex="0"/g) ?? []).length === 1
      && /lc-state-strip__mark--danger/.test(strip);
  }],
  ['collapsible card: closed by its input, body hidden (AC-24)', (html) => {
    const card = html.match(/<lc-card[^>]*\sid="compat-card-336"[^]*?<\/lc-card>/)?.[0] ?? '';
    const body = card.match(/<div(?=[^>]*\sclass="card__body")[^>]*>/)?.[0] ?? '';
    const bodyId = body.match(/\sid="([^"]+)"/)?.[1];
    return !!bodyId && emptyAttr('hidden').test(body)
      && new RegExp(`<h3[^>]*class="card__title"[^>]*>(?:<!--[^>]*-->|\\s)*<button(?=[^>]*\\sclass="card__toggle")(?=[^>]*\\saria-expanded="false")(?=[^>]*\\saria-controls="${bodyId}")[^>]*><span(?=[^>]*\\sclass="card__title-text")[^>]*>Direkte Zuordnung</span></button>`).test(card);
  }],
  ['band: parts as % of the width, no axes (AC-15)', (html) => {
    const band = html.match(/<lc-stacked-bar-chart[^>]*\sid="compat-band-336"[^]*?<\/lc-stacked-bar-chart>/)?.[0] ?? '';
    return /<rect(?=[^>]*\sx="0%")(?=[^>]*\swidth="41\.2%")(?=[^>]*\sheight="100%")[^>]*>/.test(band)
      && /<rect(?=[^>]*\sx="93\.2%")(?=[^>]*\swidth="6\.8%")[^>]*>/.test(band)
      && !/lc-stacked-bar-chart__axis/.test(band) && !/viewBox=/.test(band);
  }],
  ['table footer row in tfoot, first cell the row header (AC-17)', /<lc-table[^>]*\sid="compat-table-336"[^]*?<\/tbody>(?:<!--[^>]*-->|\s)*<tfoot[^>]*\sclass="lc-table__footer"[^>]*>(?:<!--[^>]*-->|\s)*<tr[^>]*>(?:<!--[^>]*-->|\s)*<th(?=[^>]*\sscope="row")[^>]*>(?:<!--[^>]*-->|\s)*Gesamtkosten Ist/],
  ['header context badge inside the button, in its name (AC-9)', /<lc-header[^>]*\sid="compat-header-336"[^]*?<button(?=[^>]*\sclass="lc-header__context-info lc-header__context-info--badge")(?=[^>]*\saria-label="Monatsstand wählen, Monatsstand Oktober 2026 · Fassung 1, Freigegeben")[^>]*>[^]*?<lc-badge[^>]*\sclass="lc-header__context-badge"[^>]*>[^]*?Freigegeben[^]*?<\/button>/],
  // 4.0: the inverse variants are gone; the band (`lc-band`) turns a plain outline button light by itself.
  ['hero title as h2, outline link on the band (AC-13, AC-27)', /<lc-hero(?=[^>]*\sid="compat-hero-336")(?=[^>]*\blc-band\b)[^>]*>[^]*?<h2[^>]*\sclass="hero__title"[^>]*>522\.530,00 €<\/h2>[^]*?<a(?=[^>]*\sid="compat-inverse-outline-336")(?=[^>]*\sclass="btn btn-lg btn-outline")[^>]*>/],
  // 3.39 (request 059, AC-17): the prefix ends at its comma, and one space follows it.
  // (3.60, request 083 D-10: the termLines `@for` leaves one empty anchor comment before `</dt>`)
  ['description list: badge value and total with its hidden label (AC-7, AC-11)', (html) => {
    const dl = html.match(/<lc-description-list[^>]*\sid="compat-dl-336"[^]*?<\/lc-description-list>/)?.[0] ?? '';
    return /<lc-badge[^>]*\sclass="lc-dl__badge"[^>]*>/.test(dl)
      && /<div(?=[^>]*\sclass="lc-dl__row lc-dl__row--total")[^>]*>(?:<!--[^>]*-->|\s)*<dt[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-dl__sr-only"[^>]*>Summe,<\/span>(?:<!--[^>]*-->)* (?:<!--[^>]*-->)*Gesamtkosten Ist(?:<!--[^>]*-->)*<\/dt>/.test(dl);
  }],
  ['list chevron on the clickable row, decorative (AC-8)', /<lc-list[^>]*\sid="compat-list-336"[^]*?<lc-icon(?=[^>]*\sclass="lc-list__chevron")(?=[^>]*\sname="chevron-right")[^>]*>/],
  // 3.39 (request 059, probe-339.ts): the device frame and the picture in the server HTML, before JS
  ['device frame: size and notch classes, the decorative notch, the media in the screen (AC-8)', (html) => {
    const frame = html.match(/<lc-device-frame[^>]*\sid="compat-device-frame"[^]*?<\/lc-device-frame>/)?.[0] ?? '';
    return /^<lc-device-frame(?=[^>]*\sclass="lc-device-frame lc-device-frame--phone lc-device-frame--md lc-device-frame--notch")(?![^>]*\s(?:role|tabindex)=)[^>]*>/.test(frame)
      && /<span(?=[^>]*\sclass="lc-device-frame__notch")(?=[^>]*\saria-hidden="true")[^>]*><\/span>(?:<!--[^>]*-->|\s)*<div(?=[^>]*\sclass="lc-device-frame__screen lc-surface")[^>]*>(?:<!--[^>]*-->|\s)*<lc-picture(?=[^>]*\sid="compat-picture")/.test(frame);
  }],
  ['picture: a light and a dark picture, the dark source first, the size reserved (AC-9b, AC-11)', (html) => {
    const picture = html.match(/<lc-picture[^>]*\sid="compat-picture"[^]*?<\/lc-picture>/)?.[0] ?? '';
    const pictures = picture.match(/<picture[^>]*>[^]*?<\/picture>/g) ?? [];
    const img = (p) => /<img(?=[^>]*\sclass="lc-picture__img")(?=[^>]*\sloading="lazy")(?=[^>]*\sdecoding="async")(?=[^>]*\swidth="100")(?=[^>]*\sheight="100")(?=[^>]*\salt="Emblem")(?=[^>]*\ssrc="\/compat-logo\/lifecorner-emblem\.svg")(?![^>]*\sfetchpriority=)[^>]*>/.test(p);
    return pictures.length === 2
      && /^<picture(?=[^>]*\sclass="lc-picture__picture lc-picture__picture--light")[^>]*>/.test(pictures[0]) && !/<source/.test(pictures[0]) && img(pictures[0])
      && /^<picture(?=[^>]*\sclass="lc-picture__picture lc-picture__picture--dark")[^>]*>(?:<!--[^>]*-->|\s)*<source(?=[^>]*\stype="image\/svg\+xml")(?=[^>]*\ssrcset="\/compat-logo\/lifecorner-emblem-on-dark\.svg")[^>]*>/.test(pictures[1]) && img(pictures[1]);
  }],
  ['picture: the theme pair rule in the page CSS (AC-9b)', /\.lc-picture__picture--dark\[_ngcontent-[^\]]*\]\s*\{\s*display:\s*none;?\s*\}/],
  // 3.42 (request 062, probe-342.ts, AC-24): before JS
  ['grouped select: the trigger shows the chosen option of the groups', /<div(?=[^>]*\sid="compat-select-342")[^>]*>[^]*?<div(?=[^>]*\srole="combobox")[^>]*>(?:<!--[^>]*-->|\s)*<div[^>]*\sclass="lc-select__value"[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*>\s*Extern\s*<\/span>/],
  ['number input: the inline minus glyph in the decrement button', /<div(?=[^>]*\sid="compat-number-342")[^>]*>[^]*?<button(?=[^>]*\sclass="number-input__button number-input__button--decrement")[^>]*>(?:(?!<\/button>)[^])*?<path(?=[^>]*\sd="M19\.5 12h-15")[^>]*>/],
  ['spinner xs: inline host class and the xs status', /<div(?=[^>]*\sid="compat-spinner-342")[^>]*>[^]*?<lc-spinner(?=[^>]*\sclass="lc-spinner--inline")[^>]*>(?:<!--[^>]*-->|\s)*<div(?=[^>]*\sclass="[^"]*\bspinner--xs\b)(?=[^>]*\srole="status")[^>]*>/],
  ['disabled checked checkbox: checked and disabled classes and the check path (061-s1)', /<div(?=[^>]*\sid="compat-checkbox-342")[^>]*>[^]*?<label(?=[^>]*\sclass="[^"]*\bcheckbox-checked\b)(?=[^>]*\sclass="[^"]*\bcheckbox-disabled\b)(?![^>]*\sclass="[^"]*\bcheckbox-readonly\b)[^>]*>(?:(?!<\/label>)[^])*?<path(?=[^>]*\sd="M13\.5 4L6 11\.5L2\.5 8")[^>]*>/],
  // 3.43 (request 063, probe-343.ts, AC-33): before JS
  ['lazy tree row: collapsed row and chevron, no chevron without the field', (html) => {
    const table = html.match(/<div(?=[^>]*\sid="compat-table-343")[^>]*>([^]*?)<\/table>/)?.[1] ?? '';
    const rows = [...table.matchAll(/<tr(?=[^>]*\srole="row")[^>]*>[^]*?<\/tr>/g)].map(([row]) => row).filter((row) => /\saria-level=/.test(row));
    return rows.length === 2
      && /^<tr(?=[^>]*\saria-expanded="false")[^>]*>(?:(?!<\/tr>)[^])*?<button(?=[^>]*\sclass="lc-table__chevron-btn")(?=[^>]*\saria-expanded="false")(?=[^>]*\saria-label="Expand: IT-Betrieb")[^>]*>/.test(rows[0])
      && !/aria-expanded/.test(rows[1]) && !/lc-table__chevron-btn/.test(rows[1]);
  }],
  // Review 063 F1: the one-line field is a block, so the host ends at the field before JS too.
  ['one-line textarea: rows="1", the one-line class, no footer, a block', (html) => {
    const field = html.match(/<div(?=[^>]*\sid="compat-textarea-343")[^>]*>([^]*?)<\/lc-textarea>/)?.[1] ?? '';
    return /<textarea(?=[^>]*\sclass="[^"]*\blc-textarea--one-line\b)(?=[^>]*\srows="1")[^>]*>/.test(field)
      && !/lc-textarea-footer/.test(field)
      // 3.48 (request 068): the floor reads --lc-textarea-min-height over the same 0;
      // 4.0: the block padding before it centres the line in the control height
      && /\.lc-textarea--one-line\[_ngcontent-[^\]]*\]\s*\{\s*(?:--_pad-block:[^;]*;\s*)?min-height:\s*var\(--lc-textarea-min-height,\s*0\);\s*display:\s*block;?\s*\}/.test(html);
  }],
  // 3.44 (request 064, probe-344.ts, AC-29): before JS
  ['split button: a group of the face and the caret with aria-haspopup and aria-expanded', /<lc-split-button(?=[^>]*\sid="compat-split-344")[^>]*>(?:<!--[^>]*-->|\s)*<div(?=[^>]*\srole="group")(?=[^>]*\sclass="[^"]*\blc-split-button\b)[^>]*>[^]*?<button(?=[^>]*\sclass="[^"]*\bbtn-sm\b)[^>]*>(?:(?!<\/button>)[^])*?Speichern(?:(?!<\/button>)[^])*<\/button>[^]*?<button(?=[^>]*\sclass="[^"]*\blc-split-button__caret\b)(?=[^>]*\saria-haspopup="menu")(?=[^>]*\saria-expanded="false")(?=[^>]*\saria-label="Weitere Aktionen")[^>]*>/],
  ['tabs links: role=tab links, the current one aria-selected with its ?tab= href, no kit panel', (html) => {
    const tabs = html.match(/<lc-tabs(?=[^>]*\sid="compat-tabs-344")[^>]*>([^]*?)<\/lc-tabs>/)?.[1] ?? '';
    const links = [...tabs.matchAll(/<a(?=[^>]*\srole="tab")[^>]*>/g)].map(([a]) => a);
    return links.length === 2 && !/role="tabpanel"/.test(tabs)
      && /\saria-selected="false"/.test(links[0]) && /\shref="[^"]*\?tab=uebersicht"/.test(links[0])
      && /\saria-selected="true"/.test(links[1]) && /\shref="[^"]*\?tab=kosten"/.test(links[1])
      && links.every((a) => /\saria-controls="compat-tab-panel-344"/.test(a))
      && /\sid="compat-tab-kosten"/.test(links[1]);
  }],
  // 3.45 (request 065, probe-345.ts, AC-13): before JS
  ['command palette: closed, only its host', /<lc-command-palette(?=[^>]*\sid="compat-palette-345")[^>]*>(?:<!--[^>]*-->|\s)*<\/lc-command-palette>/],
  ['popover hover + focus: the trigger, no panel, no listener markup', (html) => {
    const pop = html.match(/<lc-popover(?=[^>]*\sid="compat-popover-345")[^>]*>([^]*?)<\/lc-popover>/)?.[1] ?? '';
    return /<button(?=[^>]*\spopover-trigger)[^>]*>Beziehung<\/button>/.test(pop) && !/role="(?:tooltip|dialog)"/.test(pop) && !/Kostenstelle 4711/.test(pop);
  }],
  ['timeline selectable: a button per item, one tab stop on the selected, aria-current, no empty title', (html) => {
    const tl = html.match(/<lc-timeline(?=[^>]*\sid="compat-timeline-345")[^>]*>([^]*?)<\/lc-timeline>/)?.[1] ?? '';
    const buttons = [...tl.matchAll(/<button(?=[^>]*\sclass="timeline__button")[^>]*>/g)].map(([b]) => b);
    return buttons.length === 3
      && buttons.map((b) => b.match(/\stabindex="(-?\d)"/)?.[1]).join() === '-1,0,-1'
      && /\saria-current="true"/.test(buttons[1]) && !/aria-current/.test(buttons[0] + buttons[2])
      && /\saria-label="Automatische Prüfung"/.test(buttons[2])
      && (tl.match(/<h3[^>]*class="timeline__title"/g) ?? []).length === 2;
  }],
  ['sortable head on an app th: aria-sort, tab stop, hidden state text', (html) => {
    const table = html.match(/<table(?=[^>]*\sid="compat-table-345")[^>]*>([^]*?)<\/table>/)?.[1] ?? '';
    const heads = [...table.matchAll(/<th(?=[^>]*\sclass="[^"]*\blc-sortable-head\b)[^>]*>[^]*?<\/th>/g)].map(([th]) => th);
    return heads.length === 2
      && /^<th(?=[^>]*\saria-sort="ascending")(?=[^>]*\stabindex="0")/.test(heads[0]) && /aufsteigend sortiert/.test(heads[0])
      && /^<th(?![^>]*\saria-sort=)(?=[^>]*\stabindex="0")(?=[^>]*\blc-sortable-head--end\b)/.test(heads[1]);
  }],
  // 3.46 (request 066, probe-336.ts and probe-346.ts): before JS
  ['description list: item icon in the value row, decorative, its row rule in the page CSS (AC-5)', (html) => {
    const dl = html.match(/<lc-description-list[^>]*\sid="compat-dl-336"[^]*?<\/lc-description-list>/)?.[0] ?? '';
    return /<dd[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-dl__icon-row"[^>]*>(?:<!--[^>]*-->|\s)*<lc-icon(?=[^>]*\sclass="lc-dl__icon")(?=[^>]*\saria-hidden="true")[^>]*>[^]*?<\/lc-icon>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-dl__icon-text"[^>]*>(?:<!--[^>]*-->|\s)*6,7 % über Budget/.test(dl)
      && /\.lc-dl__icon-row\[_ngcontent-[^\]]*\]\s*\{\s*display:\s*inline-flex/.test(html);
  }],
  ['timeline horizontal: no tab stop, name or scroll class on the server; titles centred (065-s1, 065-n1, AC-13, AC-14)', (html) => {
    const tl = html.match(/<lc-timeline(?=[^>]*\sid="compat-timeline-346")[^>]*>([^]*?)<\/lc-timeline>/)?.[1] ?? '';
    const ol = tl.match(/<ol[^>]*>/)?.[0] ?? '';
    return /\sclass="timeline timeline--horizontal"/.test(ol) && !/\s(?:tabindex|aria-label|role)=/.test(ol)
      && (tl.match(/<li[^>]*\sclass="timeline__item/g) ?? []).length === 4
      && /\.timeline--horizontal\[_ngcontent-[^\]]*\]\s+\.timeline__header\[_ngcontent-[^\]]*\]\s*\{\s*justify-content:\s*center;?\s*\}/.test(html);
  }],
  // 3.47 (request 067, probe-347.ts): before JS
  ['waterfall long labels from estimated widths: two tspans, the cut label with its title, one line higher (AC-W4)', (html) => {
    const wf = html.match(/<div(?=[^>]*\sid="compat-waterfall-347")[^>]*>([^]*?)<\/lc-waterfall-chart>/)?.[1] ?? '';
    const svg = wf.match(/<svg[^>]*>/)?.[0] ?? '';
    return /\sheight="264"/.test(svg) && /\sviewbox="0 0 564 264"/i.test(svg)
      && /<tspan[^>]*>Periodi-<\/tspan>(?:<!--[^>]*-->|\s)*<tspan(?=[^>]*\sdy="1\.2em")[^>]*>sierung<\/tspan>/.test(wf)
      && /<text(?=[^>]*\sclass="lc-waterfall-chart__label")[^>]*>(?:<!--[^>]*-->|\s)*<title[^>]*>Nicht eingetreten<\/title>/.test(wf)
      && (wf.match(/<title[^>]*>/g) ?? []).length === 2;
  }],
  // 4.0: the same causes in 328 px: a row per step, the full names, the bars in percent, final before JS
  // The width of the chart shows one of the two forms, before JS: 328 px is less than its columns need.
  ['waterfall rows where the columns have no room: full names, values, places in percent (4.0), chosen in CSS (093 AC-106)', (html) => {
    const wf = html.match(/<div(?=[^>]*\sid="compat-waterfall-400")[^>]*>([^]*?)<\/lc-waterfall-chart>/)?.[1] ?? '';
    const [columns = '', rows = ''] = wf.split(/<div(?=[^>]*\sclass="lc-waterfall-chart__form lc-waterfall-chart__form--rows")(?=[^>]*\saria-hidden="true")[^>]*>/);
    return Number(wf.match(/--_columns-from: ?([\d.]+)rem/)?.[1]) * 16 > 328
      && /<svg(?=[^>]*\srole="img")(?=[^>]*\saria-label="Waterfall chart: Periodisierung \+6000)[^>]*>/.test(columns)
      && /<div[^>]*\sclass="lc-waterfall-chart__if-rows"[^>]*>/.test(rows)
      && (rows.match(/\sclass="lc-waterfall-chart__name"/g) ?? []).length === 9
      && /<span[^>]*\sclass="lc-waterfall-chart__name"[^>]*>Nicht eingetreten<\/span>/.test(rows)
      && /<rect(?=[^>]*\sx="0%")(?=[^>]*\swidth="100%")(?=[^>]*\sclass="lc-waterfall-chart__bar")[^>]*>/.test(rows)
      && !/lc-waterfall-chart__label/.test(rows)
      && ['columns', 'rows'].every((form) => new RegExp(String.raw`\.lc-waterfall-chart__if-${form}(?:\[_ngcontent-[^\]]*\])?\s*\{\s*margin-block-end:\s*clamp\([^{}]*var\(--_columns-from\)`).test(html));
  }],
  ['number input without steppers: the value box only, no button', (html) => {
    const ni = html.match(/<lc-number-input(?=[^>]*\sid="compat-number-347")[^>]*>([^]*?)<\/lc-number-input>/)?.[1] ?? '';
    return /<div(?=[^>]*\sclass="number-input number-input--lg number-input--no-steppers")[^>]*>/.test(ni)
      && !/<button/.test(ni) && /<input(?=[^>]*\sclass="number-input__input")[^>]*>/.test(ni);
  }],
  ['sidenav: the top slot, a brand without link, the current item’s groups and a seeded one open, marks (AC-S12)', (html) => {
    const sn = html.match(/<div(?=[^>]*\sid="compat-sidenav-347")[^>]*>([^]*?)<\/lc-sidenav>/)?.[1] ?? '';
    const open = sn.match(/<button(?=[^>]*\sclass="[^"]*\blc-sidenav__nav-item--parent\b)(?=[^>]*\saria-expanded="true")[^>]*>/g) ?? [];
    return /<div(?=[^>]*\sclass="lc-sidenav__top")[^>]*>(?:<!--[^>]*-->|\s)*<input(?=[^>]*\sid="compat-search-347")[^>]*>/.test(sn)
      && /<div(?=[^>]*\sclass="lc-sidenav__brand lc-sidenav__brand--static")(?![^>]*\s(?:tabindex|role|href)=)[^>]*>/.test(sn)
      && !/<a(?=[^>]*\sclass="lc-sidenav__brand")/.test(sn)
      && open.length === 4
      && /<a(?=[^>]*\shref="\/compat-347\/freigabe")(?=[^>]*\saria-current="page")[^>]*>/.test(sn)
      && /<a(?=[^>]*\shref="\/compat-347\/mahnungen")[^>]*>/.test(sn)
      && /<mark(?=[^>]*\sclass="lc-sidenav__mark")[^>]*>rech<\/mark>/.test(sn)
      && /<button(?=[^>]*\sclass="lc-sidenav__action-btn")(?=[^>]*\saria-label="Aktionen für Prüfung")[^>]*>/.test(sn);
  }],
  // 3.48 (request 068, probe-348.ts): before JS
  ['square avatar: the class on the avatar box', (html) => {
    const av = html.match(/<div(?=[^>]*\sid="compat-avatar-348")[^>]*>([^]*?)<\/lc-avatar>/)?.[1] ?? '';
    return /<div(?=[^>]*\sclass="[^"]*\blc-avatar--square\b)(?=[^>]*\srole="img")[^>]*>/.test(av);
  }],
  ['actions head named for screen readers only, its width kept', (html) => {
    const tb = html.match(/<div(?=[^>]*\sid="compat-table-348")[^>]*>([^]*?)<\/lc-table>/)?.[1] ?? '';
    const th = tb.match(/<th(?=[^>]*\sclass="[^"]*\blc-table__actions-cell\b)[^>]*>([^]*?)<\/th>/);
    // review r1 (F-1): the head is the span's containing block before JS too
    return !!th && /\sstyle="width:\s*240px;?"/.test(th[0])
      && /^<th[^>]*\sclass="[^"]*\blc-table__actions-cell--label-hidden\b/.test(th[0])
      && /^(?:<!--[^>]*-->|\s)*<span(?=[^>]*\sclass="lc-table__sr-only")[^>]*>Aktionen<\/span>(?:<!--[^>]*-->|\s)*$/.test(th[1]);
  }],
  ['sidenav action popup state, declarative (backlog 067-n4)', (html) => {
    const sn = html.match(/<div(?=[^>]*\sid="compat-sidenav-348")[^>]*>([^]*?)<\/lc-sidenav>/)?.[1] ?? '';
    return /<button(?=[^>]*\saria-label="Aktionen für Eingang")(?=[^>]*\saria-haspopup="menu")(?=[^>]*\saria-expanded="true")[^>]*>/.test(sn)
      && /<button(?=[^>]*\saria-label="Aktionen für Entwürfe")(?=[^>]*\saria-haspopup="menu")(?=[^>]*\saria-expanded="false")[^>]*>/.test(sn);
  }],
  ['tabs: a named list, the hint, a reason tab that takes focus, the panel padding hook', (html) => {
    const tabs = html.match(/<div(?=[^>]*\sid="compat-tabs-348")[^>]*>([^]*?)<\/lc-tabs>/)?.[1] ?? '';
    return /<div(?=[^>]*\srole="tablist")(?=[^>]*\saria-label="Facetten")[^>]*>/.test(tabs)
      && /<span(?=[^>]*\sclass="lc-tabs__hint")[^>]*>12 Status<\/span>/.test(tabs)
      && /<button(?=[^>]*\saria-disabled="true")(?![^>]*\sdisabled(?:=|\s|>))[^>]*>(?:<!--[^>]*-->|\s)*Workflow/.test(tabs)
      && /padding:\s*var\(--lc-tabs-panel-padding,\s*var\(--lc-card-padding\)\)/.test(html);
  }],
  // 3.50 (request 071, probe-350.ts): the collapsed rail's slot and railItems,
  // the card head that may wrap, the inline menu with a control row, before JS.
  ['sidenav: the collapsed rail with [sidenav-rail-top] and railItems', (html) => {
    const sn = html.match(/<div(?=[^>]*\sid="compat-sidenav-350")[^>]*>([^]*?)<\/lc-sidenav>/)?.[1] ?? '';
    const nav = sn.match(/<nav(?=[^>]*\sclass="lc-sidenav__nav lc-sidenav__nav--docked lc-sidenav__nav--rail-items")(?=[^>]*\saria-label="Navigation 350")[^>]*>([^]*?)<\/nav>/)?.[1] ?? '';
    return /<aside(?=[^>]*\sclass="[^"]*\blc-sidenav--collapsed\b)[^>]*>/.test(sn)
      && /<div(?=[^>]*\sclass="lc-sidenav__rail-top")[^>]*>(?:<!--[^>]*-->|\s)*<button(?=[^>]*\sid="compat-rail-top-350")[^>]*>/.test(sn)
      && (sn.match(/<nav\b/g) ?? []).length === 1
      && /<a(?=[^>]*\sdata-tooltip="Übersicht")(?=[^>]*\shref="\/compat-350\/start")[^>]*>/.test(nav)
      && /<button(?=[^>]*\sdata-tooltip="Stammdaten")(?=[^>]*\saria-haspopup="menu")(?=[^>]*\saria-expanded="false")[^>]*>/.test(nav);
  }],
  ['card: headerActionWrap is a class and a CSS wrap, before JS', (html) => {
    const card = html.match(/<div(?=[^>]*\sid="compat-card-350")[^>]*>([^]*?)<\/lc-card>/)?.[1] ?? '';
    return /<div(?=[^>]*\sclass="[^"]*\bcard-header-wrap\b)[^>]*>/.test(card)
      && /<div(?=[^>]*\sclass="card__header-action")[^>]*>(?:<!--[^>]*-->|\s)*<input(?=[^>]*\stype="search")[^>]*>/.test(card)
      && /\.card-header-wrap(?:\[_ngcontent-[^\]]*\])?\s+\.card__header(?:\[_ngcontent-[^\]]*\])?\s*\{\s*flex-wrap:\s*wrap;\s*row-gap:\s*var\(--lc-space-3\);?\s*\}/.test(html)
      && /\.card-header-wrap(?:\[_ngcontent-[^\]]*\])?\s+\.card__header-left(?:\[_ngcontent-[^\]]*\])?\s*\{\s*flex:\s*1000000 1 var\(--lc-card-header-title-min-width,\s*12rem\);?\s*\}/.test(html);
  }],
  ['menu: the inline panel, its parts and a control row outside role="menu", before JS', (html) => {
    const menu = html.match(/<div(?=[^>]*\sid="compat-menu-350")[^>]*>([^]*?)<\/lc-menu>/)?.[1] ?? '';
    const label = menu.match(/<span(?=[^>]*\sclass="lc-menu__control-label")(?=[^>]*\sid="([^"]+)")[^>]*>Dichte<\/span>/);
    return /<div(?=[^>]*\sclass="[^"]*\blc-menu__dropdown\b)(?=[^>]*\blc-menu__dropdown--inline\b)[^>]*>/.test(menu)
      && !/lc-menu__trigger/.test(menu)
      && /<div(?=[^>]*\srole="menu")(?=[^>]*\saria-label="Konto 350")[^>]*>/.test(menu)
      && (menu.match(/\srole="menu"/g) ?? []).length === 2
      && !!label
      && new RegExp(`<button(?=[^>]*\\sid="compat-density-350")(?=[^>]*\\saria-labelledby="${label[1]}")[^>]*>`).test(menu)
      && /<button(?=[^>]*\srole="menuitem")(?=[^>]*\saria-current="true")[^>]*>/.test(menu);
  }],
  // 3.51 (request 072, probe-351.ts): the app's brand mark and a rail template, before JS.
  ['sidenav: the [sidenav-brand-mark] in its hidden box inside the brand link, the name kept (backlog 071-n2, AC-6)', (html) => {
    const sn = html.match(/<div(?=[^>]*\sid="compat-sidenav-351")[^>]*>([^]*?)<\/lc-sidenav>/)?.[1] ?? '';
    const brand = sn.match(/<a(?=[^>]*\sclass="lc-sidenav__brand")[^>]*>([^]*?)<\/a>/)?.[1] ?? '';
    return /^(?:<!--[^>]*-->|\s)*<span(?=[^>]*\sclass="lc-sidenav__brand-mark")(?=[^>]*\saria-hidden="true")[^>]*>(?:<!--[^>]*-->|\s)*<svg(?=[^>]*\sid="compat-mark-351")[^>]*>/.test(brand)
      && /<span[^>]*\sclass="lc-sidenav__brand-name"[^>]*>Farnholm<\/span>/.test(brand);
  }],
  ['sidenav: an lcSidenavRail template draws the collapsed rail with the server width 66 (backlog 071-n5)', (html) => {
    const sn = html.match(/<div(?=[^>]*\sid="compat-rail-351")[^>]*>([^]*?)<\/lc-sidenav>/)?.[1] ?? '';
    const nav = sn.match(/<nav(?=[^>]*\sclass="lc-sidenav__nav lc-sidenav__nav--docked lc-sidenav__nav--rail-template")(?=[^>]*\saria-label="Schiene 351")[^>]*>([^]*?)<\/nav>/)?.[1] ?? '';
    return (nav.match(/<button(?=[^>]*\sclass="lc-sidenav__rail-item")[^>]*>/g) ?? []).length === 2
      && /<span[^>]*\sid="compat-rail-width-351"[^>]*>66<\/span>/.test(nav)
      && (sn.match(/<nav\b/g) ?? []).length === 1;
  }],
  // 3.54 (request 075, probe-354.ts): focusTitle() client-only, the template-row chevron and the badge icon, before JS.
  ['card: focusTitle() runs in the browser only; the prerendered title heading has no tabindex', (html) => {
    const card = html.match(/<div(?=[^>]*\sid="compat-card-354")[^>]*>([^]*?)<\/lc-card>/)?.[1] ?? '';
    return /<h2(?=[^>]*\sclass="card__title")(?![^>]*\stabindex=)[^>]*>Monatsstand Oktober 2026 freigegeben<\/h2>/.test(card);
  }],
  ['list: clickable and href lcListItem template rows end with the chevron, a plain row has none', (html) => {
    const list = html.match(/<div(?=[^>]*\sid="compat-list-354")[^>]*>([^]*?)<\/lc-list>/)?.[1] ?? '';
    const links = html.match(/<div(?=[^>]*\sid="compat-links-354")[^>]*>([^]*?)<\/lc-list>/)?.[1] ?? '';
    const chevronAfterTemplate = /<span(?=[^>]*\sclass="compat-own-354")[^>]*>[^<]*<\/span>(?:<!--[^>]*-->|\s)*<lc-icon(?=[^>]*\sclass="lc-list__chevron")(?=[^>]*\sname="chevron-right")[^>]*>/g;
    return (list.match(chevronAfterTemplate) ?? []).length === 2
      && (links.match(chevronAfterTemplate) ?? []).length === 1
      && (links.match(/lc-list__chevron/g) ?? []).length === 1
      && /<a(?=[^>]*\sclass="[^"]*\blc-list__item--link\b)[^>]*>(?:<!--[^>]*-->|\s)*<span(?=[^>]*\sclass="compat-own-354")/.test(links)
      && /\.lc-list__chevron(?:\[_ngcontent-[^\]]*\])?\s*\{\s*flex-shrink:\s*0;\s*margin-inline-start:\s*auto;/.test(html);
  }],
  ['description list: badgeIcon draws the icon before the badge word, the badge aligned to the line top', (html) => {
    const dl = html.match(/<div(?=[^>]*\sid="compat-dl-354")[^>]*>([^]*?)<\/lc-description-list>/)?.[1] ?? '';
    return /<lc-badge(?=[^>]*\sclass="[^"]*\blc-dl__badge--icon\b)[^>]*>(?:(?!<\/lc-badge>)[^])*?<lc-icon(?=[^>]*\sclass="lc-badge__icon")[^>]*>(?:(?!<\/lc-badge>)[^])*?<span[^>]*\sclass="lc-badge__label"[^>]*>(?:<!--[^>]*-->|\s)*Entwurf/.test(dl)
      && /\.lc-dl__badge--icon(?:\[_ngcontent-[^\]]*\])?\s*\{\s*vertical-align:\s*top;?\s*\}/.test(html);
  }],
  // 3.55 (request 076, probe-355.ts): the one-pager parts, laid out by CSS before JS (AC-22), and no host title (D-13).
  ['hero: a static title leaves no title attribute on any lc-hero host; the h1 holds it (D-13, P-1)', (html) =>
    (html.match(/<lc-hero\b/g) ?? []).length >= 2
      && !/<lc-hero\b[^>]*\stitle=/.test(html)
      && /<lc-hero\b(?![^>]*\stitle=)[^>]*>(?:(?!<\/lc-hero>)[^])*?<h1(?=[^>]*\sclass="hero__title")[^>]*>Weniger Papierkram\.<\/h1>/.test(html)],
  // 3.55 (request 076, D-14, review F-1): neither do the 9 other components with a `title` input, on every page;
  // home.html sets a static title on lc-header, lc-page-header, lc-card, lc-alert and lc-accordion hosts.
  ...['index.html', 'tt/index.html', 'tt/household/index.html', 'tt/icons/index.html', 'tt/fetched/index.html', 'tt/code/index.html'].map((name) => [
    `title inputs: no title attribute on an lc-accordion/-alert/-button/-card/-chat/-confirm-dialog/-header/-notification-center/-page-header host (D-14), ${name}`,
    (html) => {
      const host = /<lc-(?:accordion|alert|button|card|chat|confirm-dialog|header|notification-center|page-header)(?=[\s/>])[^>]*>/g;
      const hosts = html.match(host) ?? [];
      return hosts.length > 0 && hosts.every((tag) => !/\stitle=/.test(tag))
        && (name !== 'index.html' || (hosts.length >= 10
          && /<lc-header(?=[\s>])[^>]*>(?:(?!<\/lc-header>)[^])*?<h1[^>]*\sclass="lc-header__title"[^>]*>Shell<\/h1>/.test(html)
          && /<lc-card(?=[\s>])[^>]*>(?:(?!<\/lc-card>)[^])*?>Karte<\//.test(html)));
    },
    name,
  ]),
  ['hero: aurora with grid and curved edge, classes and CSS before JS (G-OP1, G-OP4)', (html) => {
    const hero = html.match(/<lc-hero(?=[^>]*\sid="compat-hero-355")[^>]*>(?:<!--[^>]*-->|\s)*<div[^>]*>/)?.[0] ?? '';
    return ['hero--aurora', 'hero--grid', 'hero--edge-curve', 'hero--lg', 'hero--radius-none'].every((c) => new RegExp(`<div[^>]*\\sclass="[^"]*\\b${c}\\b`).test(hero))
      && /\.hero--aurora(?:\[_ngcontent-[^\]]*\])?\s*\{\s*background:\s*radial-gradient\(/.test(html)
      // (the production CSS writes `:before`/`:after` with one colon)
      && /\.hero--aurora(?:\[_ngcontent-[^\]]*\])?\.hero--grid(?:\[_ngcontent-[^\]]*\])?:not\(\.hero--light\)::?before\s*\{[^}]*background-size:\s*56px\s+56px/.test(html)
      && /\.hero--edge-curve(?:\[_ngcontent-[^\]]*\])?::?after\s*\{[^}]*border-radius:\s*50%/.test(html);
  }],
  ['device frame notes: frame then notes as host children, lc-note with its chip and no host title (G-OP11)', (html) => {
    const notes = html.match(/<lc-device-frame-notes(?=[^>]*\sid="compat-frame-notes-355")[^>]*>([^]*?)<\/lc-device-frame-notes>/)?.[0] ?? '';
    return /^<lc-device-frame-notes(?=[^>]*\sclass="lc-device-frame-notes")[^>]*>(?:<!--[^>]*-->|\s)*<lc-device-frame(?=[^>]*\sclass="lc-device-frame lc-device-frame--phone lc-device-frame--sm lc-device-frame--notch")/.test(notes)
      && /<\/lc-device-frame>(?:<!--[^>]*-->|\s)*<ul(?=[^>]*\sframe-notes)(?=[^>]*\srole="list")/.test(notes)
      && (notes.match(/<lc-note\b/g) ?? []).length === 2
      && !/<lc-note\b[^>]*\stitle=/.test(notes)
      && /<div(?=[^>]*\sclass="[^"]*\blc-note\b)[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-note__example"[^>]*>Beispiel<\/span>(?:<!--[^>]*-->|\s)*<div[^>]*\sclass="lc-note__head"[^>]*>(?:<!--[^>]*-->|\s)*<div[^>]*\sclass="lc-note__start"[^>]*>(?:<!--[^>]*-->)*<\/div>(?:<!--[^>]*-->|\s)*<div[^>]*\sclass="lc-note__text"[^>]*>(?:<!--[^>]*-->|\s)*<p[^>]*\sclass="lc-note__title"[^>]*>Kündigen bis 31\. Januar<\/p>/.test(notes)
      && /:has\(\s*>\s*lc-device-frame\.lc-device-frame--sm\s*\)/.test(html);
  }],
  ['steps: an ol role="list" with numbered li, the switch in the CSS before JS (G-OP8)', (html) => {
    const steps = html.match(/<div(?=[^>]*\sid="compat-steps-355")[^>]*>([^]*?)<\/lc-steps>/)?.[1] ?? '';
    return /<ol(?=[^>]*\sclass="lc-steps")(?=[^>]*\srole="list")[^>]*>/.test(steps)
      && (steps.match(/<li[^>]*\sclass="lc-steps__step"[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-steps__node"[^>]*>\d<\/span>/g) ?? []).length === 3
      && !/<button|tabindex=/.test(steps)
      && /--_lc-steps-h:\s*clamp\(\s*0px\s*,\s*\(\s*100cqi\s*-\s*var\(--_lc-steps-breakpoint\)\s*\)\s*\*\s*10000\s*\+\s*10000px\s*,\s*10000px\s*\)/.test(html);
  }],
  // 3.56 (request 077, probe-356.ts): short labels, the ghost link on the header and the header's phone and nav rules, before JS.
  // (minified or not: the 767.98 / 479.98 queries may also come as range syntax)
  ['short label: both texts in the HTML, the short one aria-hidden, the switch a viewport query (G-OP17, 077 AC-2)', (html) => {
    const header = html.match(/<div(?=[^>]*\sid="compat-header-356")[^>]*>([^]*?)<\/lc-header>/)?.[1] ?? '';
    const pair = (full, short) => new RegExp(`<span class="btn__label"(?:\\s[^>]*)?>(?:<!--[^>]*-->|\\s)*${full}(?:<!--[^>]*-->|\\s)*</span>(?:<!--[^>]*-->|\\s)*<span(?=[^>]*\\sclass="btn__label-short")(?=[^>]*\\saria-hidden="true")[^>]*>${short}</span>`);
    const button = html.match(/<lc-button(?=[^>]*\sid="compat-button-356")[^>]*>([^]*?)<\/lc-button>/)?.[1] ?? '';
    return /<a(?=[^>]*\shreflang="en")(?=[^>]*\saria-label="Open this page in English, EN")(?=[^>]*\sclass="btn btn-ghost btn-lg")[^>]*>/.test(header)
      && pair('English', 'EN').test(header)
      && pair('Auf die Warteliste', 'Warteliste').test(header)
      && /<button(?=[^>]*\sclass="[^"]*\bbtn-secondary\b)(?=[^>]*\sclass="[^"]*\bbtn-md\b)[^>]*>/.test(button) && pair('Anfrage senden', 'Senden').test(button)
      && /\.btn__label-short\s*\{\s*display:\s*none;?\s*\}/.test(html)
      && /@media\s*\(\s*(?:max-width:\s*767\.98px|width\s*<=?\s*76[78](?:\.98)?px)\s*\)\s*\{\s*\.btn\s*>\s*\.btn__label-short\s*\{\s*display:\s*inline;?\s*\}\s*\.btn\s*>\s*\.btn__label\s*\{\s*position:\s*absolute;/.test(html);
  }],
  // 4.0: the inverse variants are gone. A band (`lc-band`) sets the light ink and the dark scheme
  // itself, so a plain ghost button on it is light before JS (no `btn-inverse-ghost` rule).
  ['band ground: light ink and dark scheme before JS, no inverse variant (G-OP19, G-OP22, 077 AC-27)', (html) =>
    /\.lc-band\{color:var\(--lc-ink\);color-scheme:dark/.test(html)
      && /@media\s*\(\s*(?:max-width:\s*479\.98px|width\s*<=?\s*4(?:79\.98|80)px)\s*\)\s*\{\s*\.lc-header:has\(\s*>\s*\.lc-header__end\s*>\s*\[slot=['"]?end['"]?\]\s*\)\s*\{\s*--_lc-header-gap:\s*var\(--lc-space-2\);?\s*\}/.test(html)
      && /\.lc-header__nav-link\s*\{[^}]*padding:\s*0\s+var\(--lc-header-nav-link-padding-inline,\s*var\(--lc-space-3\)\)/.test(html)
      && /<div(?=[^>]*\sid="compat-header-356")(?=[^>]*\sstyle="--lc-header-nav-link-padding-inline:\s*var\(--lc-space-2\);?")[^>]*>/.test(html)],
  // 3.57 (request 078, probe-357.ts, AC-9): custom logo sizes in the prerendered HTML.
  ['header logo: your own emblem files carry their 100 × 100 before JS (built-in sm would be 32; T026)', (html) => imagesCarry(html, /<lc-header(?=[^>]*\sid="compat-header-357")[^>]*>[^]*?<\/lc-header>/, ['width="100"', 'height="100"'], 2)],
  ['sidenav: the natural brand image carries its 485 × 100 before JS (T026)', (html) => imagesCarry(html, /<lc-sidenav(?=[^>]*\sid="compat-sidenav-357")[^>]*>[^]*?<\/lc-sidenav>/, ['class="lc-sidenav__brand-logo"', 'width="485"', 'height="100"'], 1)],
  // 3.58 (request 079, probe-358.ts, AC-15): a row action loading on first render.
  ['table: a loading row action is busy before JS, focusable, content kept under the spinner (quellen row 1)', (html) => {
    const table = html.match(/<div(?=[^>]*\sid="compat-table-358")[^>]*>([^]*?)<\/lc-table>/)?.[1] ?? '';
    const button = (name) => table.match(new RegExp(`<button(?=[^>]*\\saria-label="Hochladen: ${name}")[^>]*>`))?.[0] ?? '';
    const plan = button('Plan');
    const ist = button('Ist');
    return /\saria-busy="true"/.test(plan) && /\saria-disabled="true"/.test(plan) && /\sclass="[^"]*\bbtn-loading\b/.test(plan) && !/\sdisabled(?:=""|\s|>)/.test(plan)
      && /<span(?=[^>]*\sclass="loading-spinner")[^>]*><\/span>(?:<!--[^>]*-->|\s)*<span(?=[^>]*\sclass="lc-table__action-content")/.test(table)
      && /\saria-busy="false"/.test(ist) && !/\bbtn-loading\b/.test(ist)
      && /\.lc-table__actions\[_ngcontent-[^\]]*\]\s*\.btn\.btn-loading\s*>\s*\.loading-spinner\s*\{\s*position:\s*absolute;\s*inset:\s*0;\s*margin:\s*auto;?\s*\}/.test(html);
  }],
  // 3.59 (request 082, probe-359.ts, AC-7): lc-footer layout="row" before JS.
  ['footer row: row classes and the row rule before JS (kit-gap-footer-row)', (html) => {
    const footer = html.match(/<div(?=[^>]*\sid="compat-footer-359")[^>]*>([^]*?)<\/lc-footer>/)?.[1] ?? '';
    return /<footer(?=[^>]*\sclass="[^"]*\bfooter--row\b)(?=[^>]*\sclass="[^"]*\bfooter--dark\b)(?![^>]*\bfooter--compact\b)[^>]*>/.test(footer)
      && /<nav(?=[^>]*\sclass="footer__sections footer__sections--row")(?=[^>]*\saria-label="Rechtliches und Kontakt")[^>]*>(?:<!--[^>]*-->|\s)*<ul(?=[^>]*\sclass="footer__links footer__links--row")/.test(footer)
      && (footer.match(/<a(?=[^>]*\sclass="footer__link)/g) ?? []).length === 4
      && !/<h[2-6]/.test(footer)
      && /\.footer--row\[_ngcontent-[^\]]*\]\s*\{\s*display:\s*flex;\s*flex-wrap:\s*wrap;\s*align-items:\s*center;/.test(html);
  }],
  // 3.59 (request 082 C, AC-12): the nav twice, the row copy after the end group, one shown per width by CSS before JS.
  ['header nav copies: inline before the end group, row copy after it, CSS picks one per width (082 C)', (html) =>
    /<nav(?=[^>]*\sclass="lc-header__nav lc-header__nav--inline")(?=[^>]*aria-label="Hauptnavigation")[^>]*>[^]*?<div[^>]*class="lc-header__end"[^]*?<nav(?=[^>]*\sclass="lc-header__nav lc-header__nav--row")(?=[^>]*aria-label="Hauptnavigation")[^>]*>[^]*?aria-current="page"/.test(html)
      && /\.lc-header__nav--row\s*\{\s*display:\s*none;?\s*\}/.test(html)
      && /\.lc-header--has-nav\s+\.lc-header__nav--inline\s*\{\s*display:\s*none;?\s*\}/.test(html)],
  // 3.59 (request 082, probe-359.ts, AC-19): a button on a white card in an lc-hero (080-s3). 4.0: no
  // `[hero-surface]` and no ring rule; the card is `.lc-surface` and the band's reset gives it the page roles.
  ['hero: a button on a lc-surface card in the band, the surface reset rule before JS (080-s3)', (html) =>
    /<div(?=[^>]*\sclass="[^"]*\blc-surface\b)[^>]*>(?:<!--[^>]*-->|\s)*<lc-button[^>]*>(?:<!--[^>]*-->|\s)*<button(?=[^>]*\sclass="[^"]*\bbtn-primary\b)/.test(html.match(/<div(?=[^>]*\sid="compat-hero-359")[^>]*>([^]*?)<\/lc-hero>/)?.[1] ?? '')
      && /:is\([^{}]*\.lc-band\)\s*\.lc-surface,\.lc-band :is\(lc-card,lc-next-step-card\)\s*\{\s*color:\s*var\(--lc-ink\);\s*color-scheme:\s*var\(--_lc-scheme\)/.test(html)],
  // 3.59 (request 082 G, probe-359.ts, AC-23, AC-25): lc-accordion is a native
  // details/summary in the HTML, the question an h3 inside the summary, the
  // second item open, no ARIA state to update, and the rules before JS.
  ['accordion: native details/summary with an h3, the second open, no aria-expanded, the rules before JS (G-OP28)', (html) => {
    const d = html.match(/<div(?=[^>]*\sid="compat-disclosure-359")[^>]*>([^]*?)<\/lc-accordion-group>/)?.[1] ?? '';
    const items = d.match(/<details[^>]*>/g) ?? [];
    return items.length === 2
      && items.every((t) => /^<details(?=[^>]*\sclass="lc-accordion\b[^"]*\blc-accordion--grouped\b)/.test(t))
      // the latest 22 writes open="", 22.0 a bare open
      && !/\sopen(?:="")?(?=[\s>])/.test(items[0]) && /\sopen(?:="")?(?=[\s>])/.test(items[1])
      && (d.match(/<summary[^>]*\sclass="lc-accordion__header"[^>]*>(?:<!--[^>]*-->|\s)*<h3[^>]*\sclass="lc-accordion__heading"[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-accordion__title"[^>]*>/g) ?? []).length === 2
      && /Wer kann meine Daten sehen\?<\/span>(?:<!--[^>]*-->|\s)*<\/h3>/.test(d)
      && !/aria-expanded|aria-controls/.test(d)
      && /\.lc-accordion__header\[_ngcontent-[^\]]*\]\s*\{\s*display:\s*(?:block|flex);/.test(html)
      && /\.lc-accordion__header\[_ngcontent-[^\]]*\]::-webkit-details-marker\s*\{\s*display:\s*none;?\s*\}/.test(html);
  }],
  // 3.60 (request 083, probe-360.ts, AC-26): fullWidth="mobile" on both button forms,
  // the class and its media rule before JS (AC-21).
  ['button fullWidth="mobile": the class on lc-button and a[lcButton], the 480 px media rule before JS (G-WP1)', (html) => {
    const b = html.match(/<div(?=[^>]*\sid="compat-button-360")[^>]*>([^]*?)<\/div>/)?.[1] ?? '';
    return /<button(?=[^>]*\sclass="[^"]*\bbtn-full-width-mobile\b)(?![^>]*\bbtn-full-width\b(?!-))[^>]*>/.test(b)
      && /<a(?=[^>]*\shref="\/de\/warteliste")(?=[^>]*\sclass="[^"]*\bbtn-full-width-mobile\b)(?![^>]*\bbtn-full-width\b(?!-))[^>]*>/.test(b)
      && /@media\s*\(\s*(?:max-width:\s*480\.98px|width\s*<=?\s*480\.98px|width\s*<\s*481px)\s*\)\s*\{\s*\.btn-full-width-mobile\s*\{\s*width:\s*100%;?\s*\}/.test(html);
  }],
  // 3.60 (request 083 B9, AC-18): the term lines inside the dt, the value's time after it.
  ['description list termLines: a line under the term inside the dt, its rule before JS (datenlandkarte-build row 1)', (html) => {
    const d = html.match(/<div(?=[^>]*\sid="compat-dl-360")[^>]*>([^]*?)<\/lc-description-list>/)?.[1] ?? '';
    return /<dt[^>]*\sclass="lc-dl__term"[^>]*>(?:<!--[^>]*-->)*Kontoauszug Sparkasse(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-dl__term-line"[^>]*>Primärquelle für Umsätze<\/span>(?:<!--[^>]*-->|\s)*<\/dt>/.test(d)
      && /<\/dt>[^]*?<time(?=[^>]*\sdatetime="2026-03-12T08:15:00\+01:00")[^>]*>12\.03\.2026, 08:15<\/time>/.test(d)
      && /\.lc-dl__term\[_ngcontent-[^\]]*\]\s*\.lc-dl__term-line\[_ngcontent-[^\]]*\]\s*\{\s*display:\s*block;/.test(html);
  }],
  // 3.60 (request 083 B7, AC-14): reserveChevron keeps a hidden chevron on the plain row.
  ['list reserveChevron: the link row shows its chevron, the plain row a hidden one, the rule before JS (services row 1)', (html) => {
    const l = html.match(/<div(?=[^>]*\sid="compat-list-360")[^>]*>([^]*?)<\/lc-list>/)?.[1] ?? '';
    const icons = l.match(/<lc-icon(?=[^>]*\sclass="[^"]*\blc-list__chevron\b)[^>]*>/g) ?? [];
    return icons.length === 2
      && icons.filter((t) => /\blc-list__chevron--reserved\b/.test(t)).length === 1
      && /<a(?=[^>]*\shref="\/de\/kosten\/lebensmittel")[^]*?<lc-icon(?=[^>]*\sclass="[^"]*\blc-list__chevron\b)(?![^>]*--reserved)[^>]*>/.test(l)
      && /\.lc-list__chevron--reserved\[_ngcontent-[^\]]*\]\s*\{\s*visibility:\s*hidden;?\s*\}/.test(html);
  }],
  // 3.60 (request 083 B2, AC-5): a collapsible card with a wrapped header action keeps the chevron on the title line, CSS only.
  ['card headerActionWrap + collapsible: both classes and the chevron rule before JS (datenlandkarte-prove row 1)', (html) =>
    /<div(?=[^>]*\sid="compat-card-360")[^>]*>(?:<!--[^>]*-->|\s)*<lc-card[^>]*>(?:<!--[^>]*-->|\s)*<div(?=[^>]*\sclass="[^"]*\bcard-collapsible\b)(?=[^>]*\sclass="[^"]*\bcard-header-wrap\b)/.test(html)
      && /\.card-header-wrap\.card-collapsible\[_ngcontent-[^\]]*\]\s*\.card__chevron\[_ngcontent-[^\]]*\]\s*\{\s*margin-inline-start:\s*calc\(-1\s*\*/.test(html)],
  // 3.60.1 (request 084, AC-10): below 481 px the padding tokens and the soft next-step card
  // stop at their px value, CSS only (lc-container and the soft card are in home.html). The card
  // head wraps from 125 % text: the registered switch, its value on `body`, and the card's style query.
  // (4.0: the soft card takes the padding of every card, which is in px.)
  ['large text: capped padding tokens below 481 px, the enlarged-text switch and the card head query before JS (G-WP6, G-WP7)', (html) => {
    const phone = String.raw`@media\s*\(\s*(?:max-width:\s*480\.98px|width\s*<=?\s*480\.98px|width\s*<\s*481px)\s*\)\s*\{\s*`;
    // 4.0: the caps sit on the components that take a card padding (no `:root` cap any more).
    return new RegExp(String.raw`${phone}\.lc-page-header--size-compact,\.lc-page-header--size-secondary\s*\{\s*--lc-card-padding:\s*min\(\.75rem,\s*12px\)`).test(html)
      && /@property\s+--_lc-text-enlarged\s*\{\s*syntax:\s*(["'])<length>\1;\s*inherits:\s*true;\s*initial-value:\s*0(?:px)?;?\s*\}/.test(html)
      && /\bbody\s*\{[^}]*--_lc-text-enlarged:\s*clamp\(0px,\s*\(1rem - 20px\)\s*\*\s*1000\s*\+\s*1px,\s*1px\)/.test(html)
      && /@container\s+style\(--_lc-text-enlarged:\s*1px\)\s*\{\s*\.card__header\[_ngcontent-[^\]]*\]\s*\{[^}]*flex-wrap:\s*wrap/.test(html);
  }],
  // 3.61 (request 085, probe-361.ts, AC-30): lc-month-grid's twelve buttons, their names and one Tab stop before JS (ST-2).
  ['month grid: 12 month buttons in a named group, German names with year and state, one Tab stop, the column rules before JS (ST-2)', (html) => {
    const m = html.match(/<div(?=[^>]*\sid="compat-month-361")[^>]*>([^]*?)<\/lc-month-grid>/)?.[1] ?? '';
    const buttons = m.match(/<button(?=[^>]*\stype="button")(?=[^>]*\sclass="[^"]*\blc-month-grid__cell\b)[^>]*>/g) ?? [];
    return /<div(?=[^>]*\srole="group")(?=[^>]*\saria-label="Kontoauszüge 2026")[^>]*>/.test(m)
      && buttons.length === 12
      && buttons.filter((b) => /\stabindex="0"/.test(b)).length === 1
      && buttons.filter((b) => /\stabindex="-1"/.test(b)).length === 11
      && /<span[^>]*\sclass="lc-month-grid__month"[^>]*>Feb\.<\/span><span[^>]*\sclass="lc-month-grid__sr"[^>]*> 2026, fehlt<\/span>/.test(m)
      && /<span[^>]*\sclass="lc-month-grid__month"[^>]*>März<\/span><span[^>]*\sclass="lc-month-grid__sr"[^>]*> 2026, vorhanden<\/span>/.test(m)
      && /lc-month-grid__cell--neutral/.test(m)
      && /@container\s*\(\s*min-width:\s*60rem\s*\)\s*\{\s*\.lc-month-grid__list\[_ngcontent-[^\]]*\]\s*\{\s*grid-template-columns:\s*repeat\(12,/.test(html);
  }],
  // 3.61 (request 085, AC-4, AC-8, AC-17, AC-37): CSS-only items hold in prerendered HTML.
  ['table currentRowKey: exactly that row is aria-current="true", the bar rule before JS (datenlandkarte-prove)', (html) => {
    const t = html.match(/<div(?=[^>]*\sid="compat-table-361")[^>]*>([^]*?)<\/lc-table>/)?.[1] ?? '';
    return (t.match(/<tr[^>]*\saria-current="true"[^>]*>/g) ?? []).length === 1
      && /<tr[^>]*\saria-current="true"[^>]*>[^]*?Juni/.test(t)
      && /tr\[aria-current=(["']?)true\1\][^{>]*>\s*(?:\[_ngcontent-[^\]]*\])?:first-child[^{]*\{\s*box-shadow:\s*inset 3px 0 0 var\(--lc-mark\)/.test(html);
  }],
  ['app page asideFill: the class with a named aside and its sticky rule before JS (agent window)', (html) =>
    /<lc-app-page(?=[^>]*\sid="compat-page-361")[^>]*>(?:<!--[^>]*-->|\s)*<div(?=[^>]*\sclass="[^"]*\blc-app-page--aside-fill\b)[^>]*>/.test(html)
      && /\.lc-app-page--aside-fill\[_ngcontent-[^\]]*\]\s*>\s*\.lc-app-page__aside\[_ngcontent-[^\]]*\]\s*\{\s*position:\s*sticky;/.test(html)],
  ['toolbar inset=false: the flush class on a transparent toolbar and its rule before JS (page title alignment)', (html) =>
    /<div(?=[^>]*\sid="compat-toolbar-361")[^>]*>(?:<!--[^>]*-->|\s)*<lc-toolbar(?=[^>]*\sclass="[^"]*\blc-toolbar--flush\b)[^>]*>/.test(html)
      && /\.lc-toolbar\.lc-toolbar--flush\s*\{\s*padding-inline:\s*0;?\s*\}/.test(html)],
  ['next-step card stacked built-in actions: the primary before the secondary in the HTML (statement import)', (html) => {
    const n = html.match(/<div(?=[^>]*\sid="compat-nsc-361")[^>]*>([^]*?)<\/lc-next-step-card>/)?.[1] ?? '';
    const primary = n.indexOf('Hochladen');
    const secondary = n.indexOf('Später');
    return primary > -1 && secondary > primary;
  }],
  // 3.62 (request 086, probe-362.ts, AC-1, AC-2, AC-7, AC-18): in the server HTML, before JS.
  ['markdown lists without blank lines: the paragraph ends before the ul, the ol is its own block, no <br> in a list (085-s1, 085-s2)', (html) => {
    const m = html.match(/<div(?=[^>]*\sid="compat-md-362")[^>]*>([^]*?)<\/lc-markdown>/)?.[1] ?? '';
    return /<p>Offene Punkte:<\/p>\s*<ul><li>Zeitraum prüfen<\/li>\s*<li>Summen bestätigen<\/li><\/ul>\s*<ol><li>Auszug importieren<\/li><\/ol>/.test(m)
      && !/<(ul|ol)>(?:(?!<\/\1>)[^])*<br>/.test(m);
  }],
  ['alert surface="solid": the host class and the opaque layer and shadow rules before JS (fragen row 10)', (html) =>
    /<div(?=[^>]*\sid="compat-alert-362")[^>]*>(?:<!--[^>]*-->|\s)*<lc-alert(?=[^>]*\sclass="[^"]*\blc-alert--solid\b)[^>]*>/.test(html)
      // 4.0: one solid rule for every tone: the opaque surface, the floating shadow.
      && /\.lc-alert--solid\{background-color:var\(--lc-surface\);[^}]*box-shadow:\s*var\(--lc-alert-shadow,\s*var\(--lc-shadow-float\)\)/.test(html)],
  ['description list iconLabel: role="img" named by the label on the lc-icon, not hidden; without it aria-hidden (fragen row 14)', (html) => {
    const d = html.match(/<div(?=[^>]*\sid="compat-dl-362")[^>]*>([^]*?)<\/lc-description-list>/)?.[1] ?? '';
    const icons = d.match(/<lc-icon(?=[^>]*\sclass="[^"]*\blc-dl__icon\b)[^>]*>/g) ?? [];
    return icons.length === 2
      && /\srole="img"/.test(icons[0]) && /\saria-label="von der KI berechnet"/.test(icons[0]) && !/aria-hidden/.test(icons[0])
      && /\saria-hidden="true"/.test(icons[1]) && !/\srole=/.test(icons[1]);
  }],
  // 3.63 (request 087, probe-363.ts, AC-8, AC-13, AC-21, AC-22): in the server HTML, before JS.
  ['chart tick band: the left band follows the widest formatted tick, ticks at x 92 for „3.000.000 Tokens“ (ki-prove row 1)', (html) => {
    const c = html.match(/<div(?=[^>]*\sid="compat-chart-363")[^>]*>([^]*?)<\/lc-bar-chart>/)?.[1] ?? '';
    return /<text(?=[^>]*\sx="92")[^>]*>\s*3\.000\.000 Tokens\s*<\/text>/.test(c)
      && !/<text(?=[^>]*\sx="34")[^>]*class="lc-bar-chart__grid-label/.test(c);
  }],
  ['file upload variant="picker": only the hidden input in a host marked lc-file-upload--picker, display: contents (ST-10)', (html) => {
    const p = html.match(/<div(?=[^>]*\sid="compat-picker-363")[^>]*>([^]*?)<\/lc-file-upload>/)?.[1] ?? '';
    const inner = p.replace(/^[^]*?<lc-file-upload[^>]*>/, '').replace(/<!--[^>]*-->/g, '').trim();
    return /<lc-file-upload(?=[^>]*\sclass="[^"]*\blc-file-upload--picker\b)[^>]*>/.test(p)
      && /^<input(?=[^>]*\stype="file")[^>]*>$/.test(inner)
      && /\.lc-file-upload--picker[^{]*\{\s*display:\s*contents;?\s*\}/.test(html);
  }],
  ['pipeline activeStep: exactly one aria-current="step" (the current step) and the done word (ST-11)', (html) => {
    const s = html.match(/<div(?=[^>]*\sid="compat-steps-363")[^>]*>([^]*?)<\/lc-pipeline>/)?.[1] ?? '';
    return (s.match(/aria-current="step"/g) ?? []).length === 1
      && /<li(?=[^>]*\saria-current="step")[^>]*>[^]*?Lesen/.test(s)
      && /Wählen<\/span>(?:<!--[^>]*-->|\s)*<span[^>]*class="lc-pipeline__sr-only"[^>]*>, erledigt<\/span>/.test(s)
      && /\.lc-pipeline--progress[^{]*\.lc-pipeline__step--current[^{]*\.lc-pipeline__label[^{]*\{\s*font-weight:\s*var\(--lc-font-weight-semibold\)/.test(html);
  }],
  // 3.64 (request 089, probe-364.ts, AC-13, AC-15): in the server HTML, before JS.
  ['button hitArea="touch": btn-hit-touch on the inner <button> and on <a lcButton>, not with "visual", the 1023.98 px rule in the CSS', (html) => {
    const h = html.match(/<div(?=[^>]*\sid="compat-hit-364")[^>]*>([^]*?)<\/div>/)?.[1] ?? '';
    const buttons = [...h.matchAll(/<button\b[^>]*>/g)].map((m) => m[0]);
    return buttons.length === 2
      && /\sclass="[^"]*\bbtn-hit-touch\b/.test(buttons[0])
      && !/btn-hit-touch/.test(buttons[1])
      && /<a(?=[^>]*\shref="\/projekte")(?=[^>]*\sclass="[^"]*\bbtn-hit-touch\b)[^>]*>/.test(h)
      && /@media\s*\((?:max-width:\s*1023\.98px|width\s*<\s*=?\s*1023\.98px)\)\s*\{\s*\.btn\.btn-hit-touch\s*\{\s*position:\s*relative;?\s*\}\s*\.btn\.btn-hit-touch::?before\s*\{/.test(html);
  }],
  ['button hitArea="touch" in a chat message footer (prerendered with the agent answer)', (html) => {
    const c = html.match(/<div(?=[^>]*\sid="compat-chat-364")[^>]*>([^]*?)<\/lc-chat>/)?.[1] ?? '';
    return /<button(?=[^>]*\sclass="[^"]*\bbtn-hit-touch\b)[^>]*>(?:(?!<\/button>)[^])*Aufgabe öffnen/.test(c);
  }],
  // 4.1 (request 092, probe-410-layout.ts, AC-7): before JS.
  ['hero align="center": the class and the rules that centre the text and keep the media below it (092 AC-21)', (html) => {
    const hero = html.match(/<lc-hero(?=[^>]*\sid="compat-hero-410")[^>]*>([^]*?)<\/lc-hero>/)?.[1] ?? '';
    const scope = String.raw`(?:\[_ngcontent-[^\]]*\])?`;
    return /<div[^>]*\sclass="[^"]*\bhero--align-center\b/.test(hero)
      && /<div[^>]*\sclass="hero__media"[^>]*>(?:<!--[^>]*-->|\s)*<div(?=[^>]*\shero-media)/.test(hero)
      && new RegExp(String.raw`\.hero--align-center${scope}\s*\{\s*text-align:\s*center;?\s*\}`).test(html)
      && new RegExp(String.raw`\.hero--align-center${scope}\s+\.hero__body${scope}\s*\{\s*margin-inline:\s*auto;\s*text-wrap:\s*balance;?\s*\}`).test(html)
      && new RegExp(String.raw`:where\(\.hero${scope}:not\(\.hero--align-center${scope}\)\)\s*\.hero__inner`).test(html);
  }],
  // Nothing follows the highlight here: the server marks that empty text with a comment (`<!--ngetn-->`).
  ['hero mediaLayout="overlap" and titleHighlight: the pair\'s class and rules, the title in one piece (092 AC-86, AC-88)', (html) => {
    const hero = html.match(/<lc-hero(?=[^>]*\sid="compat-hero-410-pair")[^>]*>([^]*?)<\/lc-hero>/)?.[1] ?? '';
    const scope = String.raw`(?:\[_ngcontent-[^\]]*\])?`;
    return /<div[^>]*\sclass="[^"]*\bhero--media-overlap\b/.test(hero)
      && (hero.match(/<lc-device-frame(?=[^>]*\shero-media)/g) ?? []).length === 2
      && /<h2[^>]*\sclass="hero__title"[^>]*>Mehr Grün <span[^>]*\sclass="hero__title-highlight"[^>]*>fürs Dach\.<\/span>(?:<!--[^>]*-->)*<\/h2>/.test(hero)
      && new RegExp(String.raw`\.hero--media-overlap${scope}\s+\.hero__media${scope}\s*>\s*:nth-child\(2\)\s*\{\s*justify-self:\s*start;`).test(html);
  }],
  ['header linksAlign="end" and [showLogoOnDesktop]="false": the bar\'s classes and their rules, the logo in the DOM for a phone (092 AC-91, AC-23)', (html) => {
    const header = html.match(/<lc-header(?=[^>]*\sid="compat-header-410")[^>]*>([^]*?)<\/lc-header>/)?.[1] ?? '';
    const bar = header.match(/<header[^>]*\sclass="([^"]*)"/)?.[1].split(' ') ?? [];
    return ['lc-header--has-nav', 'lc-header--links-end', 'lc-header--no-desktop-logo'].every((name) => bar.includes(name))
      && /<a(?=[^>]*\sclass="lc-header__logo")(?=[^>]*\shref="\/")[^>]*>/.test(header)
      && /\.lc-header--links-end \.lc-header__spacer\s*\{\s*flex:\s*0 0 0/.test(html)
      && /\.lc-header--no-desktop-logo \.lc-header__logo\s*,[^{}]*:has\(\s*>\s*\.lc-header__logo:only-child\)\s*\{\s*display:\s*none/.test(html);
  }],
  ['bottom nav: the width each label needs is in the HTML, so the bar has its height before JS (093 AC-103)', (html) => {
    const nav = html.match(/<nav(?=[^>]*\saria-label="Hauptnavigation unten")[^>]*>([^]*?)<\/nav>/)?.[1] ?? '';
    const labels = [...nav.matchAll(/<span(?=[^>]*\sclass="lc-bottom-nav__label")[^>]*>([^<]*)</g)].map((label) => label[1].trim());
    const entries = [...nav.matchAll(/<li(?=[^>]*\sclass="lc-bottom-nav__entry")[^>]*>/g)].map(([tag]) => tag);
    const em = (tag, name) => Number(tag.match(new RegExp(String.raw`[\s";]${name}: ?([\d.]+)`))?.[1]);
    const sum = em(nav.match(/<ul[^>]*>/)?.[0] ?? '', '--_labels');
    return labels.length > 1 && entries.length === labels.length
      && entries.every((tag, i) => tag.includes(` data-label="${labels[i]}"`) && em(tag, '--_label') >= 4)
      && Math.abs(sum - entries.reduce((total, tag) => total + em(tag, '--_label'), 0)) < 0.02;
  }],
  ['table rowHeaderKey: the cells of the column are row headers, the others are not (092 AC-35)', (html) => {
    const table = html.match(/<lc-table(?=[^>]*\sid="compat-table-410")[^>]*>([^]*?)<\/lc-table>/)?.[1] ?? '';
    const body = table.match(/<tbody[^>]*>([^]*?)<\/tbody>/)?.[1] ?? '';
    return (body.match(/<th(?=[^>]*\sscope="row")[^>]*>(?:(?!<\/th>)[^])*?471[14] /g) ?? []).length === 2
      && (body.match(/<th\b/g) ?? []).length === 2 && (body.match(/<td\b/g) ?? []).length === 2;
  }],
  ['a dialog and a drawer open on the server are shown there: no popover attribute before JS (092 AC-30)', (html) => {
    const modal = html.match(/<lc-modal(?=[^>]*\sid="compat-modal-410")[^>]*>([^]*?)<\/lc-modal>/)?.[1] ?? '';
    const drawer = html.match(/<lc-drawer(?=[^>]*\sid="compat-drawer-410")[^>]*>([^]*?)<\/lc-drawer>/)?.[1] ?? '';
    const layers = [
      modal.match(/<div(?=[^>]*\sclass="[^"]*\blc-modal-backdrop\b)[^>]*>/)?.[0],
      modal.match(/<div(?=[^>]*\srole="dialog")(?=[^>]*\saria-label="Lieferung planen")[^>]*>/)?.[0],
      drawer.match(/<div(?=[^>]*\sclass="[^"]*\blc-drawer\b)[^>]*>/)?.[0],
    ];
    return layers.every((tag) => !!tag && !/\spopover(?=[\s=>])/.test(tag));
  }],
  // 4.1 (request 092, probe-410-navigation.ts, AC-7): before JS.
  ['sidenav groupLinks and reserveIcon: the current group is a link beside its button, its items are open, the icon column stays (092 AC-25, AC-26)', (html) => {
    const nav = html.match(/<lc-sidenav(?=[^>]*\sid="compat-sidenav-410")[^>]*>([^]*?)<\/lc-sidenav>/)?.[1] ?? '';
    const contracts = nav.match(/<a(?=[^>]*\shref="\/vertraege")[^>]*>([^]*?)<\/a>/)?.[1] ?? '';
    return /<a(?=[^>]*\shref="\/projekte")(?=[^>]*\saria-current="page")[^>]*>/.test(nav)
      && /<button(?=[^>]*\saria-label="Unterseiten von Projekte")(?=[^>]*\saria-expanded="true")[^>]*>/.test(nav)
      && /<a(?=[^>]*\shref="\/projekte\/halmgrund")[^>]*>/.test(nav)
      && /<span(?=[^>]*\sclass="lc-sidenav__nav-icon")[^>]*><\/span>/.test(contracts);
  }],
  ['sidenav placeholder: the room of topHeight, groups open two levels deep, a folded section without its items, nothing to focus (092 AC-73, AC-76, AC-77)', (html) => {
    const [, host = '', rail = ''] = html.match(/<lc-sidenav-placeholder(?=[^>]*\sid="compat-placeholder-410")([^>]*)>([^]*?)<\/lc-sidenav-placeholder>/) ?? [];
    return /\saria-hidden="true"/.test(host) && /\sinert\b/.test(host)
      && /<div[^>]*\sclass="lc-sidenav__top"[^>]*><span(?=[^>]*\sclass="[^"]*\blc-sidenav-placeholder__top\b)(?=[^>]*\sstyle="height: ?40px;?")[^>]*>/.test(rail)
      && (rail.match(/\sclass="lc-sidenav__nav-children"/g) ?? []).length === 2
      && (rail.match(/\blc-sidenav__section-title--foldable\b/g) ?? []).length === 1
      && !/<(?:ul|a|button|input|nav)\b/.test(rail);
  }],
  // 3.65 (request 090, probe-365.ts, AC-58, AC-91): in the server HTML, before JS.
  ['sidenav itemSize="sm" and the content of the bottom slot in the rail', (html) => {
    const s = html.match(/<lc-app-shell(?=[^>]*\sid="compat-shell-365")[^>]*>([^]*?)<\/lc-app-shell>/)?.[1] ?? '';
    return /class="[^"]*\blc-sidenav--items-sm\b/.test(s)
      && /<div[^>]*\sclass="lc-sidenav__bottom"[^>]*><div(?=[^>]*\ssidenav-bottom)[^>]*><button[^>]*>Konto von Marlene Lindqvist<\/button><\/div><\/div>/.test(s)
      && /@media[^{]*min-width:\s*1024px[^{]*pointer:\s*fine[^{]*\{/.test(html);
  }],
  ['app page columns="main-side": the class, two page columns, a title-compact heading, a row next step and an equal-inline footer', (html) => {
    const p = html.match(/<lc-app-page(?=[^>]*\sid="compat-page-365")[^>]*>([^]*?)<\/lc-app-page>/)?.[1] ?? '';
    return /class="[^"]*\blc-app-page--columns-main-side\b/.test(p)
      && (p.match(/<div(?=[^>]*\spage-column)/g) ?? []).length === 2
      && /class="[^"]*\blc-page-header--size-title-compact\b/.test(p)
      && /class="[^"]*\blc-next-step-card--row\b/.test(p)
      && /class="[^"]*\blc-card--footer-equal-inline\b/.test(p);
  }],
  ['assignment: every slot with its select, the assigned item as its value', (html) => {
    const a = html.match(/<div(?=[^>]*\sid="compat-assignment-365")[^>]*>([^]*?)<\/lc-assignment>/)?.[1] ?? '';
    const slots = a.split(/<li(?=[^>]*\sclass="[^"]*\blc-assignment__slot\b)/).slice(1);
    return slots.length === 2 && slots.every((s) => /role="combobox"/.test(s))
      && /Titel[^]*Aufgabe/.test(slots[0]) && /Fälligkeit/.test(slots[1]);
  }],
  ['table: the sticky first column, one bar per row, the head scale and the term bands, no style attribute in either', (html) => {
    const t = html.match(/<div(?=[^>]*\sid="compat-table-365")[^>]*>([^]*?)<\/lc-table>/)?.[1] ?? '';
    const bands = [...t.matchAll(/<lc-term-(?:band|scale)\b[^>]*>[^]*?<\/lc-term-(?:band|scale)>/g)].map((m) => m[0]);
    return /class="[^"]*\blc-table__cell--sticky\b/.test(t)
      && (t.match(/<svg(?=[^>]*\sclass="[^"]*\blc-table__bar\b)/g) ?? []).length === 2
      && /class="[^"]*\blc-term-scale__tick\b/.test(t)
      && (t.match(/class="lc-term-band__term"/g) ?? []).length === 2
      && bands.length === 3 && bands.every((b) => !/\sstyle=/.test(b));
  }],
  ['target bar: parts and target tick; bar chart: a tick per target, also for the bar without a value, its name in German', (html) => {
    const b = html.match(/<div(?=[^>]*\sid="compat-bars-365")[^>]*>([^]*?)<\/lc-bar-chart>/)?.[1] ?? '';
    const bar = b.match(/<lc-target-bar\b[^>]*>[^]*?<\/lc-target-bar>/)?.[0] ?? '';
    return /role="img"[^>]*\saria-label="[^"]*Ist[^"]*Prognose[^"]*Budget/.test(bar)
      && /lc-target-bar__value/.test(bar) && /lc-target-bar__forecast/.test(bar) && /lc-target-bar__tick/.test(bar) && !/\sstyle=/.test(bar)
      && /role="img"[^>]*\saria-label="Balkendiagramm: Okt 12, Plan 10, Nov kein Wert, Plan 11"/.test(b)
      && (b.match(/class="[^"]*\blc-bar-chart__target\b/g) ?? []).length === 2;
  }],
  // (minified or not: spaces optional, the container longhands or their shorthand)
  ['vertical tabs stack in a narrow container, pure CSS (backlog 064-n8)', (html) => /\.lc-tabs:has\(\s*>\s*\.lc-tabs__container--vertical\s*\)\s*\{\s*(?:container-name:\s*lc-tabs;\s*container-type:\s*inline-size|container:\s*lc-tabs\s*\/\s*inline-size);?\s*\}/.test(html)
    && /@container\s+lc-tabs\s*\(\s*(?:width\s*<\s*31rem|max-width:\s*30\.\d+rem)\s*\)\s*\{\s*\.lc-tabs__container--vertical\s*\{\s*flex-direction:\s*column;?\s*\}/.test(html)],
  ['icon size hook: the glyph at size sm, 18 px from a class, no style', (html) => /<div(?=[^>]*\sid="compat-icon-343")[^>]*>(?:<!--[^>]*-->|\s)*<lc-icon(?=[^>]*\sclass="compat-dense-icon")(?![^>]*\sstyle=)[^>]*>(?:<!--[^>]*-->|\s)*<span(?=[^>]*\sclass="[^"]*\bicon-sm\b)[^>]*><svg(?=[^>]*\swidth="20px")[^>]*>/.test(html)
    && /\.compat-dense-icon\[_ngcontent-[^\]]*\]\s*\{\s*--lc-icon-size:\s*18px;?\s*\}/.test(html)
    && /@property\s+--lc-icon-size\s*\{\s*syntax:\s*"\*";\s*inherits:\s*false;?\s*\}/.test(html)
    && /\.icon-sm\[_ngcontent-[^\]]*\]\s*\{\s*width:\s*var\(--_lc-icon-size,\s*20px\)/.test(html)],
  // 3.13 (request 017): the link in the hero band before JS (4.0: a plain primary button on the band,
  // no inverse variant); lc-input's error state is `input-invalid` (G-WL3, probe-312.ts)
  ['primary link in the hero band, class before JS (G-WL1)', /<lc-hero(?=[^>]*\sid="compat-band")[^>]*>[^]*?<a(?=[^>]*\sid="compat-inverse")(?=[^>]*\shref="#warteliste")(?=[^>]*\sclass="btn btn-lg btn-primary")[^>]*>(?:<!--[^>]*-->|\s)*Trag dich jetzt in die Warteliste ein/],
  // 4.0: no inverse variant; the band sets the fill (white) and the ink of its buttons itself.
  ['band rule in the page CSS: the fill and the ink of its buttons (G-WL1)', /\.lc-band\{[^}]*--lc-fill:\s*#ffffff[^}]*--lc-on-fill:\s*var\(--lc-band-1\)/],
  ['lc-input error state is input-invalid, not input-error (G-WL3)', (html) => /<div[^>]*\sclass="input-container[^"]*\binput-invalid\b[^"]*"/.test(html)
    && !/<div[^>]*\sclass="input-container[^"]*\binput-error\b/.test(html)
    && /<p(?=[^>]*\sid="contact-email-error")(?=[^>]*\sclass="input-error")[^>]*>/.test(html)],
  // 3.14 (request 019, probe-314.ts): the sidebar-first shell, the sidenav's
  // text brand as a plain link and a rising cost in the danger tone, before JS
  ['full-height nav: class and grid in the page before JS (G1)', (html) => /<lc-app-shell(?=[^>]*\sid="compat-shell-314")[^>]*>\s*<div[^>]*\sclass="lc-app-shell lc-app-shell--nav-full-height"/.test(html)
    && /grid-template-areas:\s*"nav header"\s*"nav body"\s*"nav end"\s*"nav footer"/.test(html)],
  ['sidenav text brand: one plain link home, tile hidden, name as text (G2)', /<a(?=[^>]*\sclass="lc-sidenav__brand")(?=[^>]*\shref="\/")(?=[^>]*\saria-label="Farnholm Budget – Startseite")[^>]*>(?:(?!<\/a>)[^])*?<span(?=[^>]*\sclass="lc-sidenav__brand-tile")(?=[^>]*\saria-hidden="true")[^>]*>(?:(?!<\/a>)[^])*?<span[^>]*\sclass="lc-sidenav__brand-name"[^>]*>Farnholm Budget<\/span>/],
  // The hidden text follows the change without a space (review r1 N2: "+3,1 % , gestiegen").
  // 4.0: `sentiment` is `tone`; a rise that is bad is the `danger` tone.
  ['stat-trend tone: danger class and the hidden text (G4)', /<span(?=[^>]*\sclass="lc-stat-trend__change lc-stat-trend__change--danger")[^>]*>(?:<!--[^>]*-->|\s)*<span(?=[^>]*\sclass="lc-stat-trend__icon")(?=[^>]*\saria-hidden="true")[^>]*>↑<\/span>(?:<!--[^>]*-->|[^<])*\+3,1 %(?:<!--[^>]*-->)*<span[^>]*\sclass="lc-stat-trend__sr-only"[^>]*>, gestiegen, ungünstig<\/span>/],
  // 3.22.1 (request 031, gap file cockpit-2026-11-01 row 2): a space between label and value
  // and between value and change in the server HTML, so the text reads "Kosten (Monat) 48,2 Mio. €"
  ['stat-trend: label, value and change separated by a space (WCAG 2.5.3)', /Kosten \(Monat\)<\/span>(?:<!--[^>]*-->)*<\/div> <div[^>]*\sclass="lc-stat-trend__row"[^>]*><span[^>]*>48,2 Mio\. €<\/span>(?:<!--[^>]*-->)* <span[^>]*\sclass="lc-stat-trend__change/],
  // 3.15 (request 020, probe-315.ts): the state page's modifiers are classes in
  // the server HTML and the person glyph is the template's SVG, final before JS
  ['app page lined up with the header: pad-x-header, pad-top-md (app-shell-prove 1–2)', /<lc-app-page(?=[^>]*\sid="compat-page-315")[^>]*>(?:<!--[^>]*-->|\s)*<div(?=[^>]*\sclass="[^"]*\blc-app-page--pad-x-header\b)(?=[^>]*\sclass="[^"]*\blc-app-page--pad-top-md\b)[^>]*>/],
  ['page header pad-top-none (app-shell-prove 2)', /<lc-page-header(?=[^>]*\sid="compat-page-header-315")(?=[^>]*\sclass="[^"]*\blc-page-header--pad-top-none\b)[^>]*>/],
  ['empty state: tone-primary circle, message-md (app-shell-prove 3–4)', /<lc-empty-state(?=[^>]*\sid="compat-empty-315")[^>]*>(?:<!--[^>]*-->|\s)*<div(?=[^>]*\sclass="[^"]*\bempty-state--tone-primary\b)(?=[^>]*\sclass="[^"]*\bempty-state--message-md\b)[^>]*>(?:<!--[^>]*-->|\s)*<span(?=[^>]*\sclass="empty-state__icon empty-state__icon--primary")(?=[^>]*\saria-hidden="true")[^>]*>/],
  ['outline btn-tone-primary on a button and a link (app-shell-prove 6)', (html) => /<lc-button(?=[^>]*\sid="compat-tone-315")[^>]*>(?:<!--[^>]*-->|\s)*<button(?=[^>]*\sclass="[^"]*\bbtn-outline\b)(?=[^>]*\sclass="[^"]*\bbtn-tone-primary\b)[^>]*>/.test(html)
    && /<a(?=[^>]*\sid="compat-tone-link-315")(?=[^>]*\sclass="[^"]*\bbtn-outline\b)(?=[^>]*\sclass="[^"]*\bbtn-tone-primary\b)[^>]*>/.test(html)],
  ['avatar lc-avatar--person with the template SVG, alone and in the header trigger (app-shell-prove 5)', (html) => {
    const person = '<div(?=[^>]*\\sclass="[^"]*\\blc-avatar--person\\b)[^>]*>(?:<!--[^>]*-->|\\s)*<svg(?=[^>]*\\sclass="lc-avatar__person")(?=[^>]*\\saria-hidden="true")(?=[^>]*\\sfocusable="false")[^>]*>(?:<!--[^>]*-->|\\s)*<path[^>]*\\sd="M7\\.5 6a4\\.5';
    return new RegExp(`<lc-avatar(?=[^>]*\\sid="compat-avatar-315")[^>]*>(?:<!--[^>]*-->|\\s)*${person}`).test(html)
      && new RegExp(`<button(?=[^>]*lc-header__profile-trigger--avatar)(?=[^>]*\\saria-label="Benutzermenü")[^>]*>(?:<!--[^>]*-->|\\s)*<lc-avatar[^>]*>(?:<!--[^>]*-->|\\s)*${person}`).test(html);
  }],
  // 3.16 (request 022, probe-316.ts): lc-money's visible amount and spoken text
  // in the server HTML, de-DE and on LOCALE_ID (en-US); the NBSP may be &nbsp; (008).
  // 3.20 (request 027): showCurrency=false ends at the digits (`42,17</span>`, no NBSP)
  ['money: de-DE, LOCALE_ID and symbol-free amounts with their spoken text before JS (BA-4, 027 AC-10)', (html) => {
    const nbsp = '(?:\\u00a0|&nbsp;|&#160;)';
    const minus = '(?:\\u2212|&minus;|&#8722;)';
    const money = (id, text, spoken) => new RegExp(`<lc-money(?=[^>]*\\sid="${id}")(?=[^>]*\\sclass="lc-money")[^>]*>(?:<!--[^>]*-->|\\s)*<span(?=[^>]*\\sclass="lc-money__amount")(?=[^>]*\\saria-hidden="true")(?=[^>]*\\sdir="ltr")[^>]*>${text}</span>(?:<!--[^>]*-->)*<span[^>]*\\sclass="lc-money__spoken"[^>]*>${spoken}</span>`).test(html);
    return money('compat-money-de', `${minus}42,17${nbsp}€`, 'minus 42,17 Euro')
      && money('compat-money-app', `${minus}\\$42\\.17`, 'minus 42\\.17 US dollars')
      && money('compat-money-bare', `${minus}42,17`, 'minus 42,17 Euro');
  }],
  // 3.17 (request 021, home.html/home.ts): an `align: 'end'` column carries its
  // class on the th and the td, and a loading button is aria-disabled, not
  // natively disabled, before JS. Since 4.1 the label stands in a condition
  // (`labelHidden`), so a comment anchor comes before it.
  ['table end column: lc-table__cell--end on the th and the td (021 AC-16)', (html) =>
    /<th(?=[^>]*\sclass="[^"]*\blc-table__cell--end\b)[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-table__sort-label"[^>]*>(?:<!--[^>]*-->)*Betrag(?:<!--[^>]*-->)*<\/span>/.test(html)
    && /<td(?=[^>]*\sclass="[^"]*\blc-table__cell--end\b)[^>]*>(?:<!--[^>]*-->|\s)*82(?:<!--[^>]*-->|\s)*<\/td>/.test(html)],
  ['loading button: aria-disabled and aria-busy, no native disabled (021 AC-16)', /<lc-button(?=[^>]*\sid="compat-loading-317")[^>]*>(?:<!--[^>]*-->|\s)*<button(?=[^>]*\saria-disabled="true")(?=[^>]*\saria-busy="true")(?=[^>]*\sclass="[^"]*\bbtn-loading\b)(?![^>]*\sdisabled[\s=/>])[^>]*>/],
  // 3.18 (request 023, home.html): `showMore` puts the "Mehr" link after the
  // two destinations of the floating bar, the same markup as on overflow, before JS
  // 3.19 (request 024, home.html): the paginated table keeps the md size class,
  // the "5 / page" value of its page-size select and the pager group before JS
  ['table pagination: size class, "5 / page" and the pager group (024 AC-10)', (html) => {
    const table = html.match(/<lc-table(?=[^>]*\sid="compat-table-319")[^>]*>(?:(?!<\/lc-table>)[^])*<\/lc-table>/)?.[0] ?? '';
    return /<div(?=[^>]*\sclass="lc-table-pagination lc-table-pagination--md")[^>]*>/.test(table)
      && /<lc-select(?=[^>]*\sclass="[^"]*\blc-table-pagination__size\b)[^>]*>(?:(?!<\/lc-select>)[^])*?>\s*5 \/ page\s*</.test(table)
      && /<div[^>]*\sclass="lc-table-pagination__pager"[^>]*>(?:<!--[^>]*-->|\s)*<button(?=[^>]*\sclass="lc-table-pagination__btn")(?=[^>]*\saria-label="Previous page")[^>]*>/.test(table);
  }],
  // 3.19.1 (request 025, home.html): a standalone toast keeps its classes, and
  // its element rule (block, at most 400 px; `:host` never applied) is in the page's styles before JS
  ['standalone toast: its classes and the block rule before JS (025 AC-12)', (html) =>
    /<lc-toast(?=[^>]*\sid="compat-toast-3191")(?=[^>]*\sclass="lc-toast lc-toast--success")[^>]*>/.test(html)
    && /lc-toast:not\(lc-toast-outlet lc-toast\)\s*\{\s*display:\s*block;\s*width:\s*100%;\s*max-width:\s*400px/.test(html)],
  ['bottom nav "Mehr" on request (023 AC-8)', /<nav(?=[^>]*\saria-label="Hauptnavigation unten")[^>]*>(?:(?!<\/nav>)[^])*?<li[^>]*>(?:<!--[^>]*-->|\s)*<a(?=[^>]*\sclass="[^"]*\blc-bottom-nav__item\b)(?=[^>]*\shref="[^"]*\/mehr")[^>]*>(?:(?!<\/a>)[^])*?<span[^>]*\sclass="lc-bottom-nav__label"[^>]*>(?:<!--[^>]*-->|\s)*Mehr(?:<!--[^>]*-->|\s)*<\/span>/],
  // 3.21 (request 028, probe-321.ts): lc-bar-chart labelLayout="wrap" before JS.
  // Horizontal: the named img, each row's label and valueText as text, the
  // longest bar 0% → 100% of its track, no inline style below the host (CSP).
  // Vertical: the labels as an aria-hidden HTML row, none in the SVG. A one-
  // and a two-argument formatValue ran on the server (ticks "100k"; "313000 · 54.8%").
  // `·` and the NBSP may be entities.
  ['bar chart wrap: rows, values and column labels as text before JS (028 AC-2, AC-7, AC-13)', (html) => {
    const nbsp = '(?:\\u00a0|&nbsp;|&#160;)';
    const dot = '(?:\\u00b7|&middot;|&#183;|&#xb7;)';
    const c = '(?:<!--[^>]*-->)*';
    const chart = (id) => html.match(new RegExp(`<lc-bar-chart(?=[^>]*\\sid="${id}")[^>]*>(?:(?!</lc-bar-chart>)[^])*</lc-bar-chart>`))?.[0] ?? '';
    const rows = chart('compat-bar-321');
    const columns = chart('compat-bar-321-columns');
    const share = chart('compat-bar-321-share');
    return new RegExp(`<div(?=[^>]*\\sclass="lc-bar-chart lc-bar-chart--rows")(?=[^>]*\\srole="img")(?=[^>]*\\saria-label="Bar chart: Demo Applikation 313\\.000,00 ${dot} 54,8${nbsp}%, Demo Arbeitsplatz 180\\.000,00)[^>]*>`).test(rows)
      && new RegExp(`<span[^>]*\\sclass="lc-bar-chart__row-label"[^>]*>${c}Demo Arbeitsplatz${c}</span>`).test(rows)
      && new RegExp(`<span[^>]*\\sclass="lc-bar-chart__row-value"[^>]*>${c}313\\.000,00 ${dot} 54,8${nbsp}%${c}</span>`).test(rows)
      && /<rect(?=[^>]*\sx="0%")(?=[^>]*\swidth="100%")(?=[^>]*\sclass="lc-bar-chart__row-bar")[^>]*>/.test(rows)
      && (rows.match(/\sclass="lc-bar-chart__row"/g) ?? []).length === 3
      && !/\sstyle=/.test(rows.replace(/^<lc-bar-chart[^>]*>/, ''))
      && /<svg(?=[^>]*\srole="img")[^>]*>/.test(columns)
      && !/lc-bar-chart__label\b/.test(columns)
      && /class="lc-bar-chart__grid-label"[^>]*>\s*100k\s*</.test(columns)
      && new RegExp(`<div(?=[^>]*\\sclass="lc-bar-chart__category-labels")(?=[^>]*\\saria-hidden="true")[^>]*>(?:(?:<!--[^>]*-->|\\s)*<span[^>]*\\sclass="lc-bar-chart__category-label"[^>]*>${c}(?:Demo Applikation|Demo Arbeitsplatz|Demo Netz)${c}</span>){3}`).test(columns)
      && new RegExp(`<span[^>]*\\sclass="lc-bar-chart__row-value"[^>]*>${c}313000 ${dot} 54\\.8%${c}</span>`).test(share);
  }],
  // 3.22 (request 030, probe-322.ts): with `unregistered: 'placeholder'` and
  // nothing registered by the app, lc-search-input's magnifier (`ICON_SEARCH`,
  // registered by the component) is the Tabler glyph in the server HTML, not
  // the placeholder (BA-6, 030 AC-6).
  ['search input: the magnifier prerendered, not the placeholder (BA-6, 030 AC-6)', (html) => {
    const icon = html.match(/<lc-search-input(?=[^>]*\sid="compat-search-322")[^>]*>(?:(?!<\/lc-search-input>)[^])*?<lc-icon(?=[^>]*\sclass="[^"]*\bsearch-input__icon\b)[^>]*>(?:(?!<\/lc-icon>)[^])*<\/lc-icon>/)?.[0] ?? '';
    return /<span[^>]*\sclass="icon-container[^"]*"[^>]*>(?:<!--[^>]*-->|\s)*<svg(?=[^>]*\saria-hidden="true")(?=[^>]*\swidth="24px")[^>]*>(?:<!--[^>]*-->|\s)*<path d="M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/.test(icon)
      && !/<rect\b|<text\b/.test(icon);
  }],
  // 3.23 (request 035, home.html): the flush form's class is in the server
  // HTML, so the plain layout holds before JS (BA-9, 035 AC-11)
  ['plain accordion', /class="[^"]*lc-accordion--plain/],
  // 3.24.1 (request 038, AC-9): the registered private bleed property survives
  // the style shim and the inlined component CSS, unscoped, so a unitless
  // `--lc-accordion-header-bleed: 0` gives a 0 px bleed before JS too.
  ['plain accordion bleed @property', /@property\s+--_lc-accordion-header-bleed\s*\{[^}]*initial-value:\s*0(?:px)?/],
  // 3.24 (request 037, home.html): a link card is a real link before JS, its
  // anchor inside the heading (quellen row 1, 037 AC-15). The static `href`
  // also stays on the lc-card host, so the checks name the anchor's class.
  ['link card route', /<h2\b[^>]*class="card__title"[^>]*>(?:<!--[^>]*-->|\s)*<a(?=[^>]*\sclass="card__link")(?=[^>]*\shref="\/quellen\/usm\?ansicht=laeufe")[^>]*>Quelle<\/a>/],
  ['link card href', /<h3\b[^>]*class="card__title"[^>]*>(?:<!--[^>]*-->|\s)*<a(?=[^>]*\sclass="card__link")(?=[^>]*\shref="\/de\/hilfe")[^>]*>Hilfe<\/a>/],
  // 3.25 (request 039, F-17, home.html): a clickable description-list row
  // keeps its dt + dd pair (no role, no tabindex on the row) and ends its dd
  // with a native button named by the term and value ids, before JS.
  ['clickable description list: dt/dd pair and a named row button (F-17, 039 AC-10)', (html) => {
    const dl = html.match(/<lc-description-list(?=[^>]*\sid="compat-dl-325")[^>]*>(?:(?!<\/lc-description-list>)[^])*<\/lc-description-list>/)?.[0] ?? '';
    const uid = dl.match(/<dt(?=[^>]*\sclass="lc-dl__term")[^>]*\sid="(lc-dl-\d+)-t0"/)?.[1];
    return Boolean(uid)
      && /<div(?=[^>]*\sclass="lc-dl__row lc-dl__row--clickable")[^>]*>/.test(dl)
      && new RegExp(`<dd(?=[^>]*\\sid="${uid}-v0")[^>]*>`).test(dl)
      && new RegExp(`<button(?=[^>]*\\stype="button")(?=[^>]*\\sclass="lc-dl__action")(?=[^>]*\\saria-labelledby="${uid}-t0 ${uid}-v0")[^>]*></button>(?:<!--[^>]*-->|\\s)*</dd>`).test(dl)
      && !/\s(?:role|tabindex)=/.test(dl);
  }],
  // 3.25.2 (request 040, probe-3252.ts, 037 review finding 5): the native file
  // input comes before the drop zone, without tabindex or aria-hidden; the zone
  // (role=button, one tab stop, its name) holds no input, and its hint and
  // lines are text before JS. The inlined CSS hides the input (visibility) and
  // lets pointer events through the content to the zone.
  ['file upload: input beside the named zone, hint and lines before JS (037-5, 040 AC-15)', (html) => {
    const upload = html.match(/<lc-file-upload(?=[^>]*\sid="compat-upload-3252")[^>]*>(?:(?!<\/lc-file-upload>)[^])*<\/lc-file-upload>/)?.[0] ?? '';
    const input = upload.match(/<input\b[^>]*>/)?.[0] ?? '';
    const zoneAt = upload.search(/<div(?=[^>]*\srole="button")/);
    const zone = zoneAt < 0 ? '' : upload.slice(zoneAt);
    const c = '(?:<!--[^>]*-->)*';
    return /\stype="file"/.test(input) && /\sclass="file-upload__input"/.test(input)
      && !/\s(?:tabindex|aria-hidden)=/.test(input)
      && upload.indexOf('<input') < zoneAt
      && /^<div(?=[^>]*\sclass="file-upload")(?=[^>]*\stabindex="0")(?=[^>]*\saria-disabled="false")(?=[^>]*\saria-label="CSV-Datei hierher ziehen oder zum Auswählen klicken, Erlaubt: \.csv, Höchstens: 20,0 MB")[^>]*>/.test(zone)
      && !/<input\b/.test(zone)
      && new RegExp(`<p[^>]*\\sclass="file-upload__hint"[^>]*>${c}CSV-Datei hierher ziehen oder zum Auswählen klicken${c}</p>`).test(zone)
      && new RegExp(`<p[^>]*\\sclass="file-upload__accept"[^>]*>${c}Erlaubt: \\.csv${c}</p>`).test(zone)
      && new RegExp(`<p[^>]*\\sclass="file-upload__accept"[^>]*>${c}Höchstens: 20,0 MB${c}</p>`).test(zone)
      && /\.file-upload__input\[_ngcontent-[^\]]*\]\s*\{(?:[^}]*[;\s])?visibility:\s*hidden/.test(html)
      && /\.file-upload__content\[_ngcontent-[^\]]*\]\s*\{(?:[^}]*[;\s])?pointer-events:\s*none/.test(html);
  }],
  // 3.27.2 (request 044, F-29, probe-3272.ts): the mode buttons tell the
  // pressed mode before JS, aria-pressed "true" on the active (default rich)
  // mode and "false" on markdown and split; native buttons, titles kept.
  ['rich-text editor: aria-pressed on the three mode buttons (F-29, 044 AC-15)', (html) => {
    const rte = html.match(/<lc-rich-text-editor(?=[^>]*\sid="compat-rte-3272")[^>]*>(?:(?!<\/lc-rich-text-editor>)[^])*<\/lc-rich-text-editor>/)?.[0] ?? '';
    const modes = [...rte.matchAll(/<button(?=[^>]*\sclass="lc-rich-text-editor__mode-btn[\s"])[^>]*>/g)].map((m) => m[0]);
    const pressed = modes.map((b) => b.match(/\saria-pressed="(true|false)"/)?.[1]);
    return modes.length === 3
      && pressed.join(' ') === 'true false false'
      && /\sclass="lc-rich-text-editor__mode-btn active"/.test(modes[0])
      && modes.every((b) => /\stype="button"/.test(b))
      && /\stitle="Formatierter Text"/.test(modes[0]) && /\stitle="Geteilte Ansicht"/.test(modes[2]);
  }],
  // 3.28 (request 045, AS-34, tt-shell.ts): the outlet after </lc-app-shell>
  // is prerendered with its six stacks and no host style (the shell writes its
  // offsets only in the browser), and its CSS holds the chain hook → the
  // shell's value → 0px, so the stacks sit at 0px before JS, as before.
  ['tt: toast outlet stacks at 0px before JS: no host style, hook → shell value → 0px (045 AC-6)', (html) =>
    /<lc-toast-outlet(?![^>]*\sstyle=)[^>]*>/.test(html)
      && (html.match(/\sclass="lc-toast-outlet__stack lc-toast-outlet__stack--(?:top|bottom)-(?:left|center|right)"/g) ?? []).length === 6
      && /@property\s+--_lc-toast-outlet-top\s*\{[^}]*initial-value:\s*0px/.test(html)
      && /--_lc-toast-outlet-top:\s*var\(\s*--lc-toast-outlet-offset-top\s*,\s*var\(\s*--_lc-toast-outlet-frame-top\s*,\s*0px\s*\)\s*\)/.test(html)
      && /--_lc-toast-outlet-bottom:\s*var\(\s*--lc-toast-outlet-offset-bottom\s*,\s*var\(\s*--_lc-toast-outlet-frame-bottom\s*,\s*0px\s*\)\s*\)/.test(html),
    'tt/index.html'],
  // 3.28 (request 045, AS-35, AS-36, probe-328.ts): the reserved right column
  // is an empty aria-hidden div with the aside's class (no aside, no role),
  // and a wide page has the column's grid, its [page-wide] child and no
  // column element; the [page-wide] rule is in the page's styles before JS.
  ['app page: reserved column and wide page before JS (045 AC-7, AC-8, AC-13)', (html) => {
    const page = (id) => html.match(new RegExp(`<lc-app-page(?=[^>]*\\sid="${id}")[^>]*>(?:(?!</lc-app-page>)[^])*</lc-app-page>`))?.[0] ?? '';
    const reserved = page('compat-page-328-reserved');
    const wide = page('compat-page-328-wide');
    return /<div(?=[^>]*\sclass="lc-app-page lc-app-page--aside")[^>]*>/.test(reserved)
      && /<div(?=[^>]*\sclass="lc-app-page__aside lc-app-page__aside--reserved")(?=[^>]*\saria-hidden="true")(?![^>]*\srole=)[^>]*><\/div>/.test(reserved)
      && !/<aside\b/.test(reserved)
      && /<div(?=[^>]*\sclass="lc-app-page lc-app-page--aside lc-app-page--wide")[^>]*>/.test(wide)
      && !/lc-app-page__aside|<aside\b/.test(wide)
      && /<div(?=[^>]*\sid="compat-wide-328")(?=[^>]*\spage-wide)[^>]*>/.test(wide)
      && /@media\s*\(min-width:\s*1280px\)\s*\{\s*\[_nghost-[^\]]*\]\s+\.lc-app-page--wide\s*>\s*\.lc-app-page__main\s*>\s*\.lc-app-page__content\s*>\s*\[page-wide\]\s*\{[^}]*width:\s*min\(\s*var\(--_lc-app-page-wide-max,\s*928px\)\s*,\s*100%\s*\+\s*var\(--_aside-width\)\s*\)/.test(html);
  }],
  // 3.29 (request 046, probe-329.ts): an equal-footer card has
  // its host class, its footer and both answers in the server HTML, and the
  // page's inlined CSS holds the size container and the 30rem container
  // query, so the answers share the row at equal width before JS (046 AC-31).
  ['card: equal footer class, footer and container query before JS (CC-2, 046 AC-31)', (html) => {
    const card = html.match(/<lc-card(?=[^>]*\sid="compat-card-329-equal")[^>]*>(?:(?!<\/lc-card>)[^])*<\/lc-card>/)?.[0] ?? '';
    const chain = String.raw`\.lc-card--footer-equal\[_nghost-[^\]]*\]\s*>\s*\.card\[_ngcontent-[^\]]*\]\s*>\s*:is\(\s*\[card-footer\]\s*,\s*\.card-footer\s*\)`;
    return /^<lc-card(?=[^>]*\sclass="[^"]*\blc-card--footer-equal\b)/.test(card)
      && /<div(?=[^>]*\scard-footer)[^>]*>/.test(card)
      && (card.match(/<lc-button\b/g) ?? []).length === 2
      && /\.lc-card--footer-equal\[_nghost-[^\]]*\]\s*\{[^}]*container:\s*lc-card\s*\/\s*inline-size/.test(html)
      && new RegExp(`${chain}\\s*\\{[^}]*display:\\s*grid`).test(html)
      && new RegExp(`@container\\s+lc-card\\s*\\(\\s*width\\s*>=\\s*30rem\\s*\\)\\s*\\{\\s*${chain}\\s*\\{[^}]*grid-auto-flow:\\s*column`).test(html);
  }],
  // 3.30 (request 047, regeln rows 6 and 7, probe-330.ts): the datepicker's
  // label is a <label for> of its field, which then has no aria-label (the
  // label wins over ariaLabel), and the lg combobox renders its frame and
  // label with the height of its size in the page's CSS before JS (047 AC-12).
  ['datepicker label and lg combobox frame before JS (regeln rows 6, 7; 047 AC-12)', (html) => {
    const dp = html.match(/<lc-datepicker(?=[^>]*\sid="compat-dp-330")[^>]*>(?:(?!<\/lc-datepicker>)[^])*<\/lc-datepicker>/)?.[0] ?? '';
    const cb = html.match(/<lc-combobox(?=[^>]*\sid="compat-cb-330")[^>]*>(?:(?!<\/lc-combobox>)[^])*<\/lc-combobox>/)?.[0] ?? '';
    const id = dp.match(/<label(?=[^>]*\sclass="lc-datepicker__label")[^>]*\sfor="(lc-datepicker-[0-9]+)"[^>]*>\s*Gilt ab\s*<\/label>/)?.[1];
    return !!id
      && new RegExp(`<input(?=[^>]*\\sid="${id}")(?![^>]*\\saria-label=)[^>]*>`).test(dp)
      && /class="lc-combobox lc-combobox--lg/.test(cb)
      && /class="lc-combobox__input-wrapper"/.test(cb)
      && /<label[^>]*\sfor="lc-combobox-[0-9]+"[^>]*>\s*Konto\s*<\/label>/.test(cb)
      && /\.lc-combobox--lg\[_ngcontent-[^\]]*\]\s*\{[^}]*--_height:\s*var\(--lc-control-height-lg\)/.test(html);
  }],
  // 3.31 (request 050, stammdaten-2026-11-05 rows 1–2): the badge text is in the
  // server HTML: the bottom nav's "Mehr" link (home.html, `moreBadge`) carries
  // the badge and its hidden "1 offen"; the sidenav's Kosten link (probe-314.ts)
  // hides its lc-badge and reads "1 offen" from the hidden span (050 AC-13).
  ['badge text before JS: bottom nav "Mehr" and a sidenav item (050 AC-13)', (html) => {
    const c = '(?:<!--[^>]*-->|\\s)*';
    const more = html.match(/<a(?=[^>]*\sclass="[^"]*\blc-bottom-nav__item\b)(?=[^>]*\shref="[^"]*\/mehr")[^>]*>(?:(?!<\/a>)[^])*<\/a>/)?.[0] ?? '';
    const costs = html.match(/<a(?=[^>]*\sclass="[^"]*\blc-sidenav__nav-item\b)(?=[^>]*\shref="\/kosten")[^>]*>(?:(?!<\/a>)[^])*<\/a>/)?.[0] ?? '';
    return new RegExp(`<span[^>]*\\sclass="lc-bottom-nav__badge"[^>]*>${c}<lc-badge[^>]*>(?:(?!</lc-badge>)[^])*>${c}1${c}</`).test(more)
      && new RegExp(`<span[^>]*\\sclass="lc-bottom-nav__label"[^>]*>${c}Mehr${c}</span>${c}<span[^>]*\\sclass="lc-bottom-nav__sr-only"[^>]*>1 offen</span>`).test(more)
      && new RegExp(`<lc-badge(?=[^>]*\\saria-hidden="true")(?=[^>]*\\sclass="[^"]*\\blc-sidenav__nav-badge\\b)[^>]*>(?:(?!</lc-badge>)[^])*</lc-badge>(?:<!--[^>]*-->)* <span[^>]*\\sclass="lc-sidenav__sr-only"[^>]*>1 offen</span>`).test(costs);
  }],
  // 3.33 (request 052, app-shell row 1, probe-333.ts): `contextPlacement="below"`
  // is a class and CSS only: the header carries the class, the context button is
  // in the page once with its name, and the ≤ 640 px rules (the end group
  // dissolved, the button's own row) are in the page's CSS before JS (052 AC-8).
  // 3.59 (082 C2): plus one row copy after the end group, which CSS shows up to
  // 640 px instead of the inline copy (both rules before JS).
  ['header context row below: class, inline + row copy, the rules before JS (app-shell row 1, 052 AC-8, 082 C2)', (html) => {
    const h = html.match(/<lc-header(?=[^>]*\sid="compat-header-333")[^>]*>(?:(?!<\/lc-header>)[^])*<\/lc-header>/)?.[0] ?? '';
    return /<header[^>]*\sclass="[^"]*\blc-header--context-below\b/.test(h)
      && (h.match(/\sclass="lc-header__context-info"/g) ?? []).length === 1
      && (h.match(/\sclass="lc-header__context-info lc-header__context-info--row"/g) ?? []).length === 1
      && /<\/div>(?:<!--[^>]*-->)*<button[^>]*\sclass="lc-header__context-info lc-header__context-info--row"/.test(h)
      && /\.lc-header__context-info--row\s*\{\s*display:\s*none;?\s*\}/.test(html)
      && /\.lc-header--context-below\s+\.lc-header__end\s*>\s*\.lc-header__context-info\s*\{\s*display:\s*none;?\s*\}/.test(html)
      && /\saria-label="Monatsstand wählen, Monatsstand September 2026 · Fassung 1"/.test(h)
      && /@media\s*\(max-width:\s*640px\)\s*\{\s*\.lc-header--context-below\s*\{\s*justify-content:\s*flex-end;?\s*\}\s*\.lc-header--context-below\s+\.lc-header__end\s*\{\s*display:\s*contents;?\s*\}/.test(html);
  }],
];

/**
 * The entry that is built once more with the `csp` configuration (an app's
 * settings) for check-trusted-types.mjs; `withNoIncrementalHydration` needs 22.
 */
const CSP_ENTRY = '22';
const CSP_PAGES = ['tt/index.html', 'tt/household/index.html', 'tt/icons/index.html', 'tt/fetched/index.html', 'tt/code/index.html'];

/** Nothing `script-src 'self'` blocks: no inline script (JSON data blocks aside), no inline event handler. */
function noInlineScript(html) {
  const scripts = [...html.matchAll(/<script\b([^>]*)>/g)].map((m) => m[1]);
  return html.includes('</html>') && scripts.every((a) => /\bsrc=/.test(a) || /type="application\/json"/.test(a)) && !/<[a-z][^>]*\son[a-z]+=/i.test(html);
}

function run(cmd, cmdArgs, cwd) {
  const res = spawnSync(cmd, cmdArgs, { cwd, encoding: 'utf8', env: { ...process.env, NG_CLI_ANALYTICS: 'false', CI: '1' } });
  return { code: res.status, out: `${res.stdout ?? ''}${res.stderr ?? ''}` };
}

if (!existsSync(join(DIST, 'package.json'))) {
  console.error(`No build in ${DIST}. Run \`npx nx build angular-ui-kit\` first.`);
  process.exit(2);
}

const work = args.work ? resolve(args.work) : mkdtempSync(join(tmpdir(), 'lc-compat-'));
mkdirSync(work, { recursive: true });
const pkg = JSON.parse(readFileSync(join(DIST, 'package.json'), 'utf8'));
execFileSync('npm', ['pack', DIST, '--pack-destination', work, '--silent'], { stdio: 'ignore' });
const tarball = join(work, readdirSync(work).find((f) => f.endsWith('.tgz')));
console.log(`${pkg.name}@${pkg.version}  peer @angular/core ${pkg.peerDependencies['@angular/core']}`);

const only = typeof args.only === 'string' ? args.only.split(',') : null;
const results = [];
for (const entry of MATRIX.filter((m) => !only || only.includes(m.name))) {
  const dir = join(work, `app-${entry.name}`);
  rmSync(dir, { recursive: true, force: true });
  cpSync(TEMPLATE, dir, { recursive: true });
  writeFileSync(join(dir, 'src/app/tt/inline-icons.ts'), inlineIconsModule(ROOT));
  const a = entry.angular;
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify(
      {
        name: `lc-compat-${entry.name}`,
        private: true,
        dependencies: {
          '@angular/cdk': a,
          '@angular/common': a,
          '@angular/compiler': a,
          '@angular/core': a,
          '@angular/forms': a,
          '@angular/platform-browser': a,
          '@angular/platform-server': a,
          '@angular/router': a,
          '@angular/ssr': a,
          '@lifecorner/angular-ui-kit': `file:${tarball}`,
          mermaid: '^11.0.0',
          rxjs: '~7.8.0',
          tslib: '^2.3.0',
        },
        devDependencies: {
          '@angular/build': a,
          '@angular/cli': a,
          '@angular/compiler-cli': a,
          '@types/node': '^24.0.0',
          typescript: entry.typescript,
        },
      },
      null,
      2,
    ),
  );

  const installArgs = ['install', '--no-audit', '--no-fund', '--loglevel=error'];
  if (args['legacy-peer-deps']) installArgs.push('--legacy-peer-deps');
  const install = run('npm', installArgs, dir);
  const versions = install.code === 0
    ? ['@angular/core', '@angular/cdk', 'typescript'].map((p) => `${p}@${JSON.parse(readFileSync(join(dir, 'node_modules', p, 'package.json'), 'utf8')).version}`).join(' ')
    : '';
  const result = { name: entry.name, versions, install: install.code === 0, build: false, checks: [], warnings: [] };
  if (!result.install) {
    result.error = install.out.split('\n').filter((l) => /ERESOLVE|peer|error/i.test(l)).slice(0, 8).join('\n');
    results.push(result);
    continue;
  }

  const build = run('npx', ['ng', 'build'], dir);
  writeFileSync(join(dir, 'build.log'), build.out);
  result.build = build.code === 0;
  // mermaid's own CommonJS dependencies warn in every app that installs it;
  // they say nothing about this package and are only counted.
  const lines = build.out.split('\n').map((l) => l.trim());
  const cjs = lines.filter((l) => /is not ESM/.test(l) && /mermaid/.test(l)).length;
  result.warnings = lines.filter(
    (l) => /warning|depends upon a library published using Angular/i.test(l) && !(/is not ESM/.test(l) && /mermaid/.test(l)),
  );
  if (cjs) result.warnings.push(`(${cjs} CommonJS warnings from mermaid's dependencies not shown)`);
  if (!result.build) {
    result.error = build.out.split('\n').filter((l) => /error|✘/i.test(l)).slice(0, 15).join('\n');
    results.push(result);
    continue;
  }
  const pages = new Map();
  const page = (name, out = 'compat') => {
    const file = join(dir, `dist/${out}/browser`, name);
    if (!pages.has(file)) pages.set(file, existsSync(file) ? readFileSync(file, 'utf8') : '');
    return pages.get(file);
  };
  for (const [label, test, name = 'index.html'] of EXPECT_IN_HTML) {
    const html = page(name);
    result.checks.push([label, typeof test === 'function' ? test(html) : test.test(html)]);
  }
  if (entry.name === CSP_ENTRY) {
    const csp = run('npx', ['ng', 'build', '--configuration=production,csp'], dir);
    writeFileSync(join(dir, 'build-csp.log'), csp.out);
    result.checks.push(['csp build: /tt pages without inline script', csp.code === 0 && CSP_PAGES.every((name) => noInlineScript(page(name, 'compat-csp')))]);
  }
  results.push(result);
}

let measured = null;
if (args.measure) {
  console.log('\nMeasuring the F1 shell (tools/compat/bundle) against 3.5.1, and a lazy code block against 3.6.0 …');
  try {
    const before = args['code-before'];
    const codeBefore = typeof before === 'string' ? (before.endsWith('.tgz') ? `file:${resolve(before)}` : before) : undefined;
    measured = measureBundles({ work, tarball, run, codeBefore });
  } catch (error) {
    measured = { error: String(error.stack ?? error) };
  }
}

let failed = false;
for (const r of results) {
  const checks = r.checks.map(([l, ok]) => `${ok ? 'ok' : 'MISSING'} ${l}`).join(', ');
  const ok = r.install && r.build && r.checks.every(([, v]) => v);
  failed ||= !ok;
  console.log(`\n[${ok ? 'PASS' : 'FAIL'}] Angular ${r.name}  ${r.versions}`);
  console.log(`  install: ${r.install ? 'ok' : 'FAILED'}  build+prerender: ${r.build ? 'ok' : 'FAILED'}`);
  if (checks) console.log(`  prerendered HTML: ${checks}`);
  if (r.warnings.length) console.log(`  warnings:\n    ${r.warnings.join('\n    ')}`);
  if (r.error) console.log(`  ${r.error.replace(/\n/g, '\n  ')}`);
}
if (measured?.error) {
  failed = true;
  console.log(`\n[FAIL] bundle measurement\n  ${measured.error.replace(/\n/g, '\n  ')}`);
} else if (measured) {
  const ok = measured.checks.every(([, v]) => v);
  failed ||= !ok;
  console.log(`\n[${ok ? 'PASS' : 'FAIL'}] bundle measurement (initial JS; kB = 1000 bytes, gzip -9)`);
  for (const [label, r] of measured.rows) console.log(`  ${label.padEnd(34)} ${kb(r.raw).padStart(10)} raw ${kb(r.gzip).padStart(9)} gzip  (${r.lazyFiles} lazy files)`);
  for (const [label, ok, detail] of measured.checks) console.log(`  ${ok ? 'ok' : 'FAIL'} ${label}${detail ? `: ${detail}` : ''}`);
}
console.log(`\nWork dir: ${work}`);
if (!args.keep && !args.work && !failed) rmSync(work, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
