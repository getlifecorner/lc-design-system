/**
 * Stand-in screenshots for the stories of `lc-device-frame` and of what it stands in.
 * The kit ships no binary assets, so each one is an SVG data URI.
 */

/** A phone screenshot, 720 px wide; the label says which file the browser chose. */
export function shot(label: string, theme: 'light' | 'dark' = 'light', title = 'Guten Abend', height = 1560): string {
  const c =
    theme === 'light'
      ? { bg: '#f9fafb', fg: '#111827', card: '#ffffff', line: '#d1d5db' }
      : { bg: '#0a121b', fg: '#f1f6f8', card: '#1a2c3a', line: '#374151' };
  const lower = height >= 1500 ? `<rect x="40" y="780" width="640" height="240" rx="36" fill="${c.card}"/>` : '';
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${height}" viewBox="0 0 720 ${height}">` +
    `<rect width="720" height="${height}" fill="${c.bg}"/>` +
    `<rect x="40" y="40" width="640" height="112" rx="28" fill="${c.card}"/>` +
    `<text x="48" y="300" font-family="sans-serif" font-size="64" font-weight="700" fill="${c.fg}">${title}</text>` +
    `<rect x="40" y="380" width="640" height="360" rx="36" fill="${c.card}"/>` +
    `<rect x="88" y="440" width="420" height="28" rx="14" fill="${c.line}"/>` +
    `<rect x="88" y="500" width="300" height="28" rx="14" fill="${c.line}"/>` +
    lower +
    `<text x="48" y="${height - 60}" font-family="sans-serif" font-size="40" fill="${c.fg}">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** A desktop screenshot, 1280 × 800: sidebar, title, three cards; labelled as well. */
export function desktopShot(label: string, theme: 'light' | 'dark' = 'light'): string {
  const c =
    theme === 'light'
      ? { bg: '#f9fafb', fg: '#111827', card: '#ffffff', line: '#d1d5db', side: '#ffffff' }
      : { bg: '#0a121b', fg: '#f1f6f8', card: '#1a2c3a', line: '#374151', side: '#101c26' };
  const cards = [320, 640, 960]
    .map((x) => `<rect x="${x}" y="220" width="280" height="240" rx="24" fill="${c.card}"/><rect x="${x + 40}" y="270" width="180" height="20" rx="10" fill="${c.line}"/>`)
    .join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">` +
    `<rect width="1280" height="800" fill="${c.bg}"/>` +
    `<rect width="260" height="800" fill="${c.side}"/>` +
    [120, 180, 240, 300].map((y) => `<rect x="32" y="${y}" width="180" height="20" rx="10" fill="${c.line}"/>`).join('') +
    `<text x="320" y="140" font-family="sans-serif" font-size="56" font-weight="700" fill="${c.fg}">Übersicht</text>` +
    cards +
    `<rect x="320" y="500" width="920" height="220" rx="24" fill="${c.card}"/>` +
    `<text x="320" y="770" font-family="sans-serif" font-size="28" fill="${c.fg}">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** The start page of the app on a phone, light and dark. */
export const HOME = { light: shot('hell · 360 × 780'), dark: shot('dunkel · 360 × 780', 'dark') };
export const HOME_ALT = 'Startseite der App am Abend: Begrüßung „Guten Abend, Marlene“ und die Mitglieder des Teams.';

/** The overview of the app on a laptop, light and dark. */
export const DESKTOP = { light: desktopShot('hell · 1280 × 800'), dark: desktopShot('dunkel · 1280 × 800', 'dark') };
export const DESKTOP_ALT = 'Übersicht der App am Laptop: links die Navigation, rechts drei Karten mit Projekten, Aufgaben und Terminen.';
