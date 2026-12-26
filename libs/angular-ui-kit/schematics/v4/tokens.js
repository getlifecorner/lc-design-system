/**
 * The custom properties of 3.x and what they are called in 4.0. This list is the
 * single source: `ng update` reads it, and the kit itself was moved with it.
 *
 * 4.0 has one name per value, in three levels: base values (`--lc-brand`,
 * `--lc-radius`, the scales `--lc-space-*`, `--lc-font-size-*`), roles (`--lc-ink`,
 * `--lc-surface`, `--lc-tone-danger`) and component tokens (`--lc-<component>-*`).
 * Several 3.x names were one value, so they get the same new name.
 */

const SPACES = ['0', '0-5', '1', '1-5', '2', '2-5', '3', '3-5', '4', '5', '6', '7', '8', '9', '10', '11', '12', '14', '16'];
const FONT_SIZES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl'];
const WEIGHTS = ['normal', 'medium', 'semibold', 'bold'];
const LEADINGS = ['tight', 'normal', 'relaxed'];
const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'];
/** 3.x status name to the 4.0 tone. */
const TONES = { success: 'success', warning: 'warning', error: 'danger', info: 'info' };

/** Old name to new name, whatever the property is. */
const RENAMED = {
  // Fonts
  '--font-family-base': '--lc-font-sans',
  '--font-family-sans': '--lc-font-sans',
  '--typography-font-family': '--lc-font-sans',
  '--typography-font-family-base': '--lc-font-sans',
  '--font-family-mono': '--lc-font-mono',
  '--typography-font-family-mono': '--lc-font-mono',
  '--font-weight-regular': '--lc-font-weight-normal',
  '--typography-font-weight-regular': '--lc-font-weight-normal',
  '--font-size-2xs': '--lc-font-size-xs',
  '--line-height-base': '--lc-line-height-normal',
  '--line-height-xs': '--lc-line-height-tight',
  '--line-height-sm': '--lc-line-height-normal',

  // Motion
  '--animation-duration-base': '--lc-duration',
  '--animation-duration-fast': '--lc-duration',
  '--animation-easing-ease-in': '--lc-ease-in',
  '--animation-easing-ease-out': '--lc-ease-out',
  '--animation-easing-ease-in-out': '--lc-ease',
  '--animation-timing-ease': '--lc-ease',

  // Corners
  '--border-radius-sm': '--lc-radius-badge',
  '--border-radius-md': '--lc-radius-control',
  '--border-radius-lg': '--lc-radius-card',
  '--border-radius-xl': '--lc-radius-card',
  '--border-radius-2xl': '--lc-radius-card',
  '--border-radius-full': '--lc-radius-full',

  // Measures
  '--size-min-touch-width': '--lc-touch',
  '--size-min-touch-height': '--lc-touch',
  '--size-interactive-md-height': '--lc-control-height',
  '--size-interactive-md-padding': '--lc-control-padding',
  '--size-interactive-md-font-size': '--lc-field-text',
  '--lc-disclosure-border': '--lc-accordion-border',
  '--lc-density-gap-xs': '--lc-gap-xs',
  '--lc-density-gap-sm': '--lc-gap-sm',
  '--lc-density-gap-md': '--lc-gap',
  '--lc-density-gap-lg': '--lc-gap-lg',
  '--lc-density-gap-xl': '--lc-gap-xl',
  '--lc-density-padding-xs': '--lc-card-padding-xs',
  '--lc-density-padding-sm': '--lc-card-padding-sm',
  '--lc-density-padding-md': '--lc-card-padding',
  '--lc-density-padding-lg': '--lc-card-padding-lg',
  '--lc-density-padding-xl': '--lc-card-padding-xl',
  '--lc-density-section-gap': '--lc-section-gap',

  // Brand
  '--color-primary': '--lc-mark',
  '--color-primary-fill': '--lc-fill',
  '--color-primary-fill-hover': '--lc-fill-hover',
  '--color-primary-fill-active': '--lc-fill-active',
  '--color-primary-fill-subtle': '--lc-selected',
  '--color-on-primary': '--lc-on-fill',
  '--color-primary-subtle': '--lc-selected',
  '--color-on-primary-subtle': '--lc-on-selected',
  '--color-link': '--lc-mark',
  '--color-link-hover': '--lc-mark-hover',
  '--color-overline': '--lc-mark',
  '--color-brand-tile-subtle': '--lc-selected',
  '--color-focus-ring': '--lc-focus',
  '--color-secondary-fill': '--lc-fill-neutral',
  '--color-secondary-fill-hover': '--lc-fill-neutral-hover',
  '--color-secondary-fill-active': '--lc-fill-neutral-active',
  '--color-on-secondary': '--lc-on-dark',
  '--color-secondary-graphic': '--lc-signal-neutral',
  '--color-neutral-graphic': '--lc-field-line',

  // Grounds
  '--color-background': '--lc-sheet',
  '--color-background-low': '--lc-sunken',
  '--color-background-primary': '--lc-surface',
  '--color-surface': '--lc-surface',
  '--color-surface-raised': '--lc-surface',
  '--color-surface-2': '--lc-field',
  '--color-surface-sunken': '--lc-sunken',
  '--color-surface-secondary': '--lc-sunken',
  '--color-surface-muted': '--lc-sunken',
  '--color-surface-hover': '--lc-hover',
  '--color-surface-selected': '--lc-selected',
  '--color-on-surface-selected': '--lc-on-selected',
  '--color-sidebar': '--lc-frame',
  '--gradient-surface': '--lc-surface',
  '--gradient-brand-tile': '--lc-fill',
  '--gradient-text': '--lc-mark',
  '--color-skeleton': '--lc-skeleton',
  '--color-skeleton-highlight': '--lc-skeleton-shine',
  '--color-floating-bar-surface': '--lc-surface',
  '--color-floating-bar-border': '--lc-hairline',
  '--color-muted-tile': '--lc-sunken',
  '--color-muted-tile-border': '--lc-hairline',
  '--color-muted-tile-icon': '--lc-ink-3',

  // Text
  '--color-text-primary': '--lc-ink',
  '--color-text-secondary': '--lc-ink-2',
  '--color-text-tertiary': '--lc-ink-3',
  '--color-text-disabled': '--lc-ink-off',

  // Lines
  '--color-border': '--lc-hairline',
  '--color-hairline': '--lc-hairline',
  '--color-border-strong': '--lc-field-line',
  '--color-field-border': '--lc-field-line',
  '--color-border-subtle': '--lc-divider',
  '--color-divider': '--lc-divider',

  // Status
  '--color-danger': '--lc-tone-danger',
  '--color-warning-strong': '--lc-tone-warning',
  '--color-error-800': '--lc-tone-danger',
  '--color-error-fill': '--lc-fill-danger',
  '--color-error-fill-hover': '--lc-fill-danger',
  '--color-error-fill-active': '--lc-fill-danger',
  '--color-on-error': '--lc-on-dark',
  '--color-on-warning': '--lc-on-attention',

  // Accents
  '--color-accent-yellow': '--lc-area-4',
  '--color-accent-orange': '--lc-area-2',
  '--color-accent-rust': '--lc-area-2',
  '--color-accent-red': '--lc-area-2',
  '--color-accent-purple': '--lc-area-3',
  '--color-accent-violet': '--lc-area-3',
  '--color-on-member': '--lc-on-member',

  // Shadows: only what floats has one
  '--elevation-3': '--lc-shadow-float',
  '--elevation-4': '--lc-shadow-float',
  '--shadow-floating-bar': '--lc-shadow-float',
  '--shadow-auth-card': '--lc-shadow-float',
};

for (const n of SPACES) RENAMED[`--spacing-${n}`] = `--lc-space-${n}`;
for (const n of FONT_SIZES) {
  RENAMED[`--font-size-${n}`] = `--lc-font-size-${n}`;
  RENAMED[`--typography-font-size-${n}`] = `--lc-font-size-${n}`;
}
for (const n of WEIGHTS) {
  RENAMED[`--font-weight-${n}`] = `--lc-font-weight-${n}`;
  RENAMED[`--typography-font-weight-${n}`] = `--lc-font-weight-${n}`;
}
for (const n of LEADINGS) {
  RENAMED[`--line-height-${n}`] = `--lc-line-height-${n}`;
  RENAMED[`--typography-line-height-${n}`] = `--lc-line-height-${n}`;
}
for (const n of ['display', 'title', 'auth-title', 'overline']) {
  RENAMED[`--font-size-${n}`] = `--lc-${n}`;
  RENAMED[`--line-height-${n}`] = `--lc-${n}-line-height`;
  RENAMED[`--letter-spacing-${n}`] = `--lc-${n}-letter-spacing`;
}
for (const n of ['xs', 'sm', 'lg']) {
  RENAMED[`--size-interactive-${n}-height`] = `--lc-control-height-${n}`;
  RENAMED[`--size-interactive-${n}-padding`] = `--lc-control-padding-${n}`;
  RENAMED[`--size-interactive-${n}-font-size`] = `--lc-field-text-${n}`;
}
for (const n of ['1', '2', '3', '4', '5', '6']) RENAMED[`--color-member-${n}`] = `--lc-member-${n}`;
for (const [old, tone] of Object.entries(TONES)) {
  RENAMED[`--color-${old}`] = `--lc-tone-${tone}`;
  RENAMED[`--color-${old}-default`] = `--lc-tone-${tone}`;
  RENAMED[`--color-${old}-dark`] = `--lc-tone-${tone}`;
  RENAMED[`--color-${old}-light`] = `--lc-tone-${tone}-line`;
  RENAMED[`--color-${old}-subtle`] = `--lc-tone-${tone}-soft`;
  RENAMED[`--color-on-${old}-subtle`] = `--lc-tone-${tone}`;
  RENAMED[`--color-text-${old}`] = `--lc-tone-${tone}`;
  RENAMED[`--color-${old}-50`] = `--lc-tone-${tone}-soft`;
  RENAMED[`--color-${old}-100`] = `--lc-tone-${tone}-soft`;
  for (const step of ['500', '600', '700']) RENAMED[`--color-${old}-${step}`] = `--lc-tone-${tone}`;
}

/**
 * The colour ramps are gone: a role says what the colour is for. Which one it is
 * depends on the property: `ground` (background), `text` (color, fill, stroke),
 * `line` (border, box-shadow), `focus` (outline); `any` when it can't be seen.
 */
const RAMPS = {};
const ramp = (name, roles) => {
  RAMPS[name] = { any: roles.any, ground: roles.ground ?? roles.any, text: roles.text ?? roles.any, line: roles.line ?? roles.any, focus: roles.focus ?? roles.line ?? roles.any };
};
for (const step of STEPS) {
  const n = Number(step);
  if (n <= 100) ramp(`--color-primary-${step}`, { any: '--lc-selected', line: '--lc-hairline' });
  else if (n === 200) ramp(`--color-primary-${step}`, { any: '--lc-hairline', text: '--lc-mark' });
  else ramp(`--color-primary-${step}`, { any: n >= 700 ? '--lc-mark-hover' : '--lc-mark', focus: '--lc-focus' });

  if (n <= 100) ramp(`--color-neutral-${step}`, { any: '--lc-sunken', line: '--lc-divider' });
  else if (n === 200) ramp(`--color-neutral-${step}`, { any: '--lc-divider' });
  else if (n === 300) ramp(`--color-neutral-${step}`, { any: '--lc-hairline', text: '--lc-ink-off' });
  else if (n <= 500) ramp(`--color-neutral-${step}`, { any: '--lc-ink-3', ground: '--lc-area-0', line: '--lc-field-line' });
  else if (n <= 700) ramp(`--color-neutral-${step}`, { any: '--lc-ink-2', ground: '--lc-fill-neutral', line: '--lc-field-line' });
  else ramp(`--color-neutral-${step}`, { any: '--lc-ink', ground: '--lc-fill-neutral', line: '--lc-field-line' });

  if (n <= 100) ramp(`--color-secondary-${step}`, { any: '--lc-sunken', line: '--lc-divider' });
  else if (n <= 300) ramp(`--color-secondary-${step}`, { any: '--lc-hairline' });
  else ramp(`--color-secondary-${step}`, { any: '--lc-signal-neutral', ground: '--lc-fill-neutral' });
}
ramp('--color-neutral-white', { any: '--lc-on-dark', ground: '--lc-surface' });

/** Names without a successor: the value that takes their place in a declaration. */
const DROPPED = {
  '--app-background-image': { value: 'none', why: 'the page ground is one colour, `--lc-sheet`' },
  '--accent-line': { value: 'none', why: 'cards have no accent line any more' },
  '--color-primary-wash': { value: 'transparent', why: 'the wash over the page is gone' },
  '--elevation-1': { value: '0 0 transparent', why: 'a card has a hairline instead of a shadow' },
  '--elevation-2': { value: '0 0 transparent', why: 'a card has a hairline instead of a shadow' },
  '--shadow-glow': { value: '0 0 transparent', why: 'the glow is gone' },
  '--shadow-brand-glow': { value: '0 0 transparent', why: 'the glow is gone' },
  '--border-radius-none': { value: '0', why: 'write 0' },
  '--spacing-none': { value: '0', why: 'write 0' },
  '--lc-density-gap-none': { value: '0', why: 'write 0' },
};

/** Names that left the kit together with the horizon and the character. */
const LEFT = /^--color-(?:sun-|land-|horizon-line|bubble|next-step-soft-)|^--lc-(?:app-shell-)?horizon-|^--lc-character-/;

/** Hooks of a component that got another name: `--lc-<component>-<part>-<property>`. */
Object.assign(RENAMED, {
  '--lc-btn-flush-align': '--lc-button-flush-align',
  '--lc-btn-flush-min-height': '--lc-button-flush-min-height',
  '--lc-btn-inline-text-decoration': '--lc-button-inline-text-decoration',
  '--lc-btn-overflow-wrap': '--lc-button-overflow-wrap',
  '--lc-avatar-color': '--lc-avatar-fg',
  '--lc-markdown-link-color': '--lc-markdown-link-fg',
  '--lc-markdown-link-hover-color': '--lc-markdown-link-hover-fg',
  '--lc-page-header-overline-color': '--lc-page-header-overline-fg',
  '--lc-header-fg-secondary': '--lc-header-muted-fg',
  '--lc-sidenav-fg-active': '--lc-sidenav-strong-fg',
  '--lc-card-title-size': '--lc-card-title-font-size',
  '--lc-card-subtitle-size': '--lc-card-subtitle-font-size',
  '--lc-chat-bubble-font': '--lc-chat-bubble-font-size',
  '--lc-chat-bubble-line': '--lc-chat-bubble-line-height',
  '--lc-header-subtitle-transform': '--lc-header-subtitle-text-transform',
  '--lc-markdown-link-decoration': '--lc-markdown-link-text-decoration',
  '--lc-app-page-content-max': '--lc-app-page-content-max-width',
  '--lc-card-header-title-min': '--lc-card-header-title-min-width',
  '--lc-chat-composer-pad': '--lc-chat-composer-padding',
  '--lc-chat-input-area-pad': '--lc-chat-input-area-padding',
  '--lc-chat-bubble-pad-block': '--lc-chat-bubble-padding-block',
  '--lc-chat-bubble-pad-inline': '--lc-chat-bubble-padding-inline',
  '--lc-chat-header-pad-block': '--lc-chat-header-padding-block',
  '--lc-chat-messages-pad-block': '--lc-chat-messages-padding-block',
  '--lc-chat-messages-pad-inline': '--lc-chat-messages-padding-inline',
  '--lc-app-page-padding-x': '--lc-app-page-padding-inline',
  '--lc-header-padding-x': '--lc-header-padding-inline',
  '--lc-header-nav-link-padding-x': '--lc-header-nav-link-padding-inline',
  '--lc-sidenav-item-padding-x': '--lc-sidenav-item-padding-inline',
  '--lc-sidenav-nav-padding-x': '--lc-sidenav-nav-padding-inline',
  '--lc-chat-content-h1-size': '--lc-chat-content-h1-font-size',
  '--lc-chat-content-h2-size': '--lc-chat-content-h2-font-size',
  '--lc-chat-content-h3-size': '--lc-chat-content-h3-font-size',
  '--lc-chat-content-h4-size': '--lc-chat-content-h4-font-size',
  '--lc-markdown-h1': '--lc-markdown-h1-font-size',
  '--lc-markdown-h2': '--lc-markdown-h2-font-size',
  '--lc-markdown-h3': '--lc-markdown-h3-font-size',
  '--lc-markdown-h4': '--lc-markdown-h4-font-size',
  '--lc-markdown-h5': '--lc-markdown-h5-font-size',
  '--lc-markdown-h6': '--lc-markdown-h6-font-size',
});

/** Hooks of a component that are gone, with what replaces them. */
const HOOKS = {
  '--lc-assignment-pool-width': 'is gone: the pool is the head of the card and as wide as it',
  '--lc-note-shadow': 'is gone: a note has a hairline instead of a shadow',
  '--lc-button-inverse-fg': 'is gone: the buttons in `class="lc-band"` take their colours from the band',
};

/** A definition of one of these is a palette of its own: `--lc-brand` replaces it. */
const PALETTE = /^--color-(?:primary|secondary|neutral|background|surface|text|border|divider|hairline|field-border|link|overline|sidebar)(?:-|$)|^--gradient-|^--elevation-|^--shadow-|^--accent-line$|^--app-background-image$/;

module.exports = { RENAMED, RAMPS, DROPPED, LEFT, HOOKS, PALETTE };
