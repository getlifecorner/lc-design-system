import { readFileSync, readdirSync } from 'fs';
import { join, relative, resolve } from 'path';

/**
 * The kit's public texts are neutral (since 3.63.1): stories, docs pages, JSDoc
 * and comments, the template comments (they ship in the package), the global
 * styles, the READMEs and the changelog name no consuming project, no request
 * or finding number, and no real company or person. Sample content comes from
 * the sample company (`src/docs/sample-data.mdx`); a provenance note is only
 * "since X.Y". Since 3.64 the demo app's sources (`apps/demo/src`) too, and the
 * old docs host `design.life-cockpit.de` only in the changelog (the move to
 * `design.lifecorner.de`).
 *
 * A failure lists `file:line [pattern] text`. Reword the line; extend the
 * allowlist only for the kit's own names or a third-party identifier.
 */
const REPO_ROOT = resolve(__dirname, '../../../..');
const LIB = 'libs/angular-ui-kit/';

/** Tested on each line, after `ALLOW[key]` was removed from it. */
const PATTERNS: Readonly<Record<string, RegExp>> = {
  N1: /\blife[- ]?os\b|finlig[ae]nce|finance[- ]intelligence|\blc[- ]factory\b|\busm[- ]?x|\busm\b|\busu\b|LifeCorner(?:'s)? (?:app|website|legal|screens?|shell)\b/i,
  N1b: /(?<!\bLife[- ])\bCockpit\b|\bF1 pages\b|\b(?:zur|LC) Factory\b/,
  N2: /Johanna|Apfelbaum|\bTom[ .]Ek\b|Lena (?:Brandt|Morgen)|\bMiller\b|M(?:ü|ue)ller|Kieselbacher|Morgentau|Wohngemeinschaft|Sarah Connor|\bsarah@|Sparkasse|Volksbank|Kreditbank|\bDKB\b|comdirect|Hanseatic Bank|Schwäbisch Hall|'ING'|\bING (?:Bank|·)|\bSAP\b|Netflix|\bREWE\b|Deutsche Bahn|Allianz|Stadtwerke/i,
  N3: /(?<!@)\blife[- ]?corner\b|\bEdu\b/i,
  N3S: /<lc-logo\b|\bLogoComponent\b/, // stories only
  N4: /\bIBAN|Kontoausz[uü]g|bank statement|statement import|waitlist|wartelist|haushalt|household/i,
  N4b: /\b(?:on|as on) Today\b|\(Today\)|\bToday's\b|\bSpec (?:Author|driven|erstellen)\b|\bthe website\b|\b[Aa]gent [Rr]uns?\b/,
  N4c: /Verwaltung › KI|\bfür dich und KI\b|\bhealth (?:lock|sharing|question)\b|\baccount transactions\b/,
  N5: /life-cockpit/i,
  // A picture from another server: someone else's content, and a request to them from every reader (4.0).
  N6: /unsplash\.com|picsum\.photos|pravatar\.cc|randomuser\.me|placehold(?:er)?\.(?:co|com|it)\b|wikimedia\.org|\b(?:src|thumbnail|url)['"]?\s*[:=]\s*['"`]https?:\/\/(?!(?:[\w-]+\.)*(?:example\.(?:com|org)|farnholm\.example)\b)[^'"`]+\.(?:png|jpe?g|webp|gif|svg|avif)\b/,
  P1: /\b(?:LK|SI|ST|BA|AS|HV|WP|OP|KG|DS|CF|SS|WL|TD|CC|HS)-\d[0-9A-Za-z]*\b|\bG-[A-Z]*\d+\b|\b[DFKNOPQRSTX]-\d{1,3}[a-z]?\b|\bAC-\d+|\bADR-\d+|\bT\d{3}\b/,
  P2: /\brequests? 0\d{2}|\b(?:review|design|spec|finding|follow-ups?) (?:of )?0\d{2}\b|\b0\d{2}-[a-z]{1,2}\d+\b|\(0\d{2}(?=[ ,;:)])|\b0\d{2} (?:[A-Z]{1,2}-?\d|[CG]\b|§)/i,
  P3: /\bGap IDs?\b|\b[Gg]ap (?:G\b|row|register|list)|\brows? \d|-prove\b|designsprache|kit-gap|website-(?:home|screenshots|brief|one-pager)|\bconcept `|\bboards? t?\d|§ ?\d/,
  P4: /\bobs\. ?\d|\breview r\d|\bdocs\/ux\/|\btmp\/\d{3}\/|[(,;] ?[GO]\d\b|\(n\d\b|\berror page \d/,
};

/** The kit's former names (N5) and the glyph names of the Tabler icon set (N2). */
const ALLOW: Readonly<Record<string, RegExp>> = {
  N2: /\bbrand-netflix\b/g,
  N5: /@life-cockpit\/angular-ui-kit|life-cockpit-(?:logo|emblem|angular-ui-kit)\w*|Life-Cockpit (?:logo|assets)/gi,
};

/** The old docs host (N5): since 3.64 only the changelog names it, for the move and the history. */
const OLD_HOST = /design\.life-cockpit\.de/gi;
const OLD_HOST_FILES = /CHANGELOG\.md$/;

/** Files about the kit's own brand, where N3 and N3S are not checked. */
const BRAND_FILES = /\/lib\/logo\/|assets\/README\.md$|CHANGELOG\.md$/;

/** Outside stories an N3 hit passes on a line that names the kit's brand. */
const N3_BRAND = /LifeCorner Design System|lc-logo|lifecorner-(?:logo|emblem)|LC_LOGO_|lifecorner\.de/;

/** A version that opens a phrase ("3.40: …", "(3.40)") without "since". */
const BARE_VERSION = /(?:^|(?<=['"`*/(-])|(?<=['"`*/-] ))\s*([23]\.\d{1,2}(?:\.\d{1,2})?)(?= \(|: |\)|, |;)/;

const read = (path: string) => readFileSync(join(REPO_ROOT, path), 'utf8');

function walk(dir: string): string[] {
  return readdirSync(join(REPO_ROOT, dir), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [relative(REPO_ROOT, join(REPO_ROOT, dir, entry.name))],
  );
}

function publicFiles(): string[] {
  const inSource = walk(`${LIB}src`).filter(
    (path) =>
      !/\.spec\.ts$|\/testing\/|test-setup/.test(path) &&
      /\/src\/(?:styles\/.*\.scss|docs\/.*\.(?:mdx|ts)|lib\/.*\.(?:ts|component\.html)|index\.ts|assets\/README\.md)$/.test(path),
  );
  // Since 3.64: the demo app of the sample company is public too (deployed with the docs).
  const demo = walk('apps/demo/src').filter((path) => /\.(?:ts|html|scss)$/.test(path));
  return [...inSource, ...demo, 'README.md', `${LIB}README.md`, `${LIB}CHANGELOG.md`].sort();
}

/** The released versions, `3.40.0` from each `## [3.40.0]` heading. */
const released = new Set([...read(`${LIB}CHANGELOG.md`).matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map((m) => m[1]));

/** The keys of every rule one line breaks. */
function violations(path: string, line: string): string[] {
  const story = /\.stories\.ts$/.test(path);
  const keys = Object.entries(PATTERNS)
    .filter(([key, pattern]) => {
      if (key.startsWith('N3') && BRAND_FILES.test(path)) return false;
      if (key === 'N3S' && !story) return false;
      const allowed = ALLOW[key] ? line.replace(ALLOW[key], '') : line;
      if (!pattern.test(key === 'N5' && OLD_HOST_FILES.test(path) ? allowed.replace(OLD_HOST, '') : allowed)) return false;
      return !(key === 'N3' && !story && N3_BRAND.test(line));
    })
    .map(([key]) => key);
  // Path data holds numbers that look like versions; the changelog names each version in its heading.
  const bare = /CHANGELOG/.test(path) || /<path| d="/.test(line) ? null : BARE_VERSION.exec(line);
  if (bare && released.has(bare[1].split('.').length === 3 ? bare[1] : `${bare[1]}.0`)) keys.push('since');
  return keys;
}

describe('Neutral public texts', () => {
  it('finds the stories, docs, sources, templates, styles, READMEs and the changelog', () => {
    const files = publicFiles();
    expect(files.length).toBeGreaterThan(400);
    for (const part of ['/hero.stories.ts', '/sample-data.mdx', '/hero.component.ts', '/sidenav.component.html', '/_roles.scss', 'src/index.ts', 'src/assets/README.md', 'CHANGELOG.md']) {
      expect(files.some((path) => path.endsWith(part))).toBe(true);
    }
    expect(released.size).toBeGreaterThan(150);
  });

  it('names no consumer, real company, request or finding, and gives provenance as "since X.Y"', () => {
    const hits = publicFiles().flatMap((path) =>
      read(path)
        .split('\n')
        .flatMap((line, i) => violations(path, line).map((key) => `${path}:${i + 1} [${key}] ${line.trim().slice(0, 160)}`)),
    );
    expect(hits).toEqual([]);
  });

  it.each([
    ['N1', 'the life-os greeting'],
    ['N1b', 'Consumer apps (Cockpit, …)'],
    ['N2', "userName: 'Johanna Apfelbaum'"],
    ['N3', 'Bei LifeCorner anmelden'],
    ['N3S', '<lc-logo variant="full" />'],
    ['N4', "label: 'Haushalt'"],
    ['N4b', '`title` (Today): the greeting'],
    ['N4b', 'title="Spec Author"'],
    ['N4b', "label: 'Agent Runs'"],
    ['N4c', 'as on the „Verwaltung › KI“ page'],
    ['N5', 'https://life-cockpit.de'],
    ['N6', "src: 'https://picsum.photos/800/600',"],
    ['N6', "{ name: 'Ben', src: 'https://cdn.company.com/ben.png' }"],
    ['P1', 'OP-3 at every size'],
    ['P2', 'Since 3.46 (066)'],
    ['P3', 'Gap ID of the row'],
    ['P4', 'Since 3.59 (obs. 9): the helper text'],
    ['since', ' * 3.40: the hooks'],
  ])('catches %s in a story: %s', (key, line) => {
    expect(violations(`${LIB}src/lib/x/x.stories.ts`, line)).toContain(key);
  });

  it.each([
    ['N1', '<!-- Since 3.44 (usm-x row 28): one outer @if -->'],
    ['P2', '<!-- Visual only (review 012). -->'],
    ['since', '<!-- 3.44: one outer @if -->'],
  ])('catches %s in a template comment: %s', (key, line) => {
    expect(violations(`${LIB}src/lib/x/x.component.html`, line)).toContain(key);
  });

  it.each([
    ['src/lib/x/x.component.html', '<!-- Since 3.44: one outer @if -->'],
    ['src/lib/x/x.stories.ts', "'Since 3.40: the hooks set on an ancestor win'"],
    ['src/lib/x/x.stories.ts', 'title="Dachgarten Morgenbucht"'],
    ['src/docs/getting-started.mdx', 'Up to 3.2.x the package was `@life-cockpit/angular-ui-kit`.'],
    ['CHANGELOG.md', 'First stable release of the Life Cockpit Angular UI Kit.'],
    ['src/docs/logo.mdx', '`lc-logo` shows the LifeCorner logo: Edu, the emblem.'],
    ['src/lib/icon-names/icon-names.data.ts', "'brand-netflix brand-npm'"],
    ['src/lib/logo/logo.stories.ts', 'The LifeCorner logo: Edu'],
  ])('lets the kit\'s own names pass in %s: %s', (path, line) => {
    expect(violations(`${LIB}${path}`, line)).toEqual([]);
  });

  // 3.64: the docs moved to design.lifecorner.de; the old host is history, named in the changelog only.
  it.each([
    ['README.md', 'Docs and Storybook: https://design.life-cockpit.de'],
    [`${LIB}README.md`, '**Endpoint:** `https://design.life-cockpit.de/mcp`'],
    [`${LIB}src/lib/x/x.stories.ts`, "'see https://design.life-cockpit.de'"],
    ['apps/demo/src/app/x.ts', "const docs = 'https://design.life-cockpit.de';"],
  ])('catches the old docs host outside the changelog: %s', (path, line) => {
    expect(violations(path, line)).toContain('N5');
  });

  it.each([
    [`${LIB}CHANGELOG.md`, '| Docs | `https://design.life-cockpit.de` | `https://design.lifecorner.de` |'],
    ['README.md', 'Docs and Storybook: https://design.lifecorner.de (MCP endpoint `/mcp`)'],
    [`${LIB}README.md`, '"url": "https://design.lifecorner.de/mcp"'],
    ['apps/demo/src/app/shell/footer.ts', 'A demo of the LifeCorner Design System with a fictional company.'],
  ])('lets the new host pass, and the old one in the changelog: %s', (path, line) => {
    expect(violations(path, line)).toEqual([]);
  });
});
