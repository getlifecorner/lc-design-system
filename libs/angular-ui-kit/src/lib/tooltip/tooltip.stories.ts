import type { Meta, StoryObj } from '@storybook/angular';
import { TooltipDirective } from './tooltip.directive';
import { ButtonComponent } from '../button/button.component';

/**
 * Tooltips display informative text when users hover over or focus on an element.
 *
 * Use for a short text that names a control, shown on hover or focus; content
 * with fields or links is `lc-popover`.
 *
 * Applied as a directive (`lcTooltip`) on any element. Supports four positions
 * and an optional show delay.
 */
const meta: Meta<TooltipDirective> = {
  title: 'Feedback/Tooltip',
  component: TooltipDirective,
  argTypes: {
    lcTooltip: { description: 'The text content to display in the tooltip' },
    tooltipPosition: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right'],
      description: 'Which side of the element the tooltip appears on',
      table: { defaultValue: { summary: 'top' } },
    },
    tooltipShowDelay: { description: 'Delay in milliseconds before showing (default: 0)', table: { defaultValue: { summary: '0' } } },
    tooltipDescription: {
      control: 'text',
      description:
        'Since 3.51: the described element\'s accessible description while the tooltip shows, instead of the visible text, for a visible text that repeats the element\'s name (`aria-describedby` points at a hidden element inside the tooltip with this text). `\'\'`: the visible text describes, as before',
      table: { defaultValue: { summary: "''" } },
    },
  },
};

export default meta;
type Story = StoryObj<TooltipDirective>;

export const Default: Story = {
  render: () => ({
    template: `<lc-button lcTooltip="Save your current progress">Hover me</lc-button>`,
  }),
};

export const Positions: Story = {
  name: 'All Positions',
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px; padding: 80px 60px;">
        <lc-button lcTooltip="Appears above the element" tooltipPosition="top" variant="outline">Top</lc-button>
        <lc-button lcTooltip="Appears below the element" tooltipPosition="bottom" variant="outline">Bottom</lc-button>
        <lc-button lcTooltip="Appears to the left" tooltipPosition="left" variant="outline">Left</lc-button>
        <lc-button lcTooltip="Appears to the right" tooltipPosition="right" variant="outline">Right</lc-button>
      </div>`,
  }),
};

export const WithDelay: Story = {
  name: 'With Show Delay',
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; padding: 40px;">
        <lc-button lcTooltip="Instant (0ms)" [tooltipShowDelay]="0" variant="outline">No delay</lc-button>
        <lc-button lcTooltip="Shows after 300ms" [tooltipShowDelay]="300" variant="outline">300ms</lc-button>
        <lc-button lcTooltip="Shows after 800ms" [tooltipShowDelay]="800" variant="outline">800ms</lc-button>
      </div>`,
  }),
};

export const OnIcons: Story = {
  name: 'On Icon Buttons',
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px; padding: 40px;">
        <lc-button lcTooltip="Edit document" tooltipPosition="bottom" variant="outline" size="sm" [iconOnly]="true" ariaLabel="Edit"><lc-icon slot="icon-before" name="pencil" size="sm" [decorative]="true" /></lc-button>
        <lc-button lcTooltip="Delete item" tooltipPosition="bottom" variant="outline" size="sm" [iconOnly]="true" ariaLabel="Delete"><lc-icon slot="icon-before" name="trash" size="sm" [decorative]="true" /></lc-button>
        <lc-button lcTooltip="Share link" tooltipPosition="bottom" variant="outline" size="sm" [iconOnly]="true" ariaLabel="Share"><lc-icon slot="icon-before" name="share" size="sm" [decorative]="true" /></lc-button>
        <lc-button lcTooltip="Download file" tooltipPosition="bottom" variant="outline" size="sm" [iconOnly]="true" ariaLabel="Download"><lc-icon slot="icon-before" name="arrow-down-tray" size="sm" [decorative]="true" /></lc-button>
      </div>`,
  }),
};

export const LongContent: Story = {
  name: 'Long Content',
  render: () => ({
    template: `
      <div style="padding: 60px;">
        <lc-button lcTooltip="This tooltip has a longer description that explains the action in more detail. It wraps to multiple lines automatically." tooltipPosition="top" variant="outline">Hover for details</lc-button>
      </div>`,
  }),
};

export const Toolbar: Story = {
  name: 'Toolbar (Composition)',
  render: () => ({
    template: `
      <div style="display: inline-flex; flex-wrap: wrap; gap: 2px; padding: 40px; background: var(--lc-field); border-radius: 8px;">
        <lc-button lcTooltip="Bold (Ctrl+B)" tooltipPosition="bottom" variant="ghost" size="sm" [iconOnly]="true" ariaLabel="Bold"><lc-icon slot="icon-before" name="bold" size="sm" [decorative]="true"></lc-icon></lc-button>
        <lc-button lcTooltip="Italic (Ctrl+I)" tooltipPosition="bottom" variant="ghost" size="sm" [iconOnly]="true" ariaLabel="Italic"><lc-icon slot="icon-before" name="italic" size="sm" [decorative]="true"></lc-icon></lc-button>
        <lc-button lcTooltip="Underline (Ctrl+U)" tooltipPosition="bottom" variant="ghost" size="sm" [iconOnly]="true" ariaLabel="Underline"><lc-icon slot="icon-before" name="underline" size="sm" [decorative]="true"></lc-icon></lc-button>
        <div style="width: 1px; background: var(--lc-hairline); margin: 4px 6px;"></div>
        <lc-button lcTooltip="Align left" tooltipPosition="bottom" variant="ghost" size="sm" [iconOnly]="true" ariaLabel="Align left"><lc-icon slot="icon-before" name="align-left" size="sm" [decorative]="true"></lc-icon></lc-button>
        <lc-button lcTooltip="Align center" tooltipPosition="bottom" variant="ghost" size="sm" [iconOnly]="true" ariaLabel="Align center"><lc-icon slot="icon-before" name="align-center" size="sm" [decorative]="true"></lc-icon></lc-button>
        <lc-button lcTooltip="Align right" tooltipPosition="bottom" variant="ghost" size="sm" [iconOnly]="true" ariaLabel="Align right"><lc-icon slot="icon-before" name="align-right" size="sm" [decorative]="true"></lc-icon></lc-button>
      </div>`,
  }),
};

/** Since 3.31: the tooltip takes the host's language. */
export const Language: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.31 (WCAG 3.1.2): the tooltip opens in an overlay under `<body>`, outside its host\'s `lang`, so the tooltip element (the one `aria-describedby` points at) takes the `lang` of the host\'s closest `[lang]` at every show: the German button inside `<div lang="de">` shows its tooltip with `lang="de"`. The English one takes the page\'s `lang`. Without any `lang` above the host, the tooltip gets none. The story shows the German tooltip (in the story view).',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px; padding: 60px 16px;">
        <lc-button lcTooltip="Save your current progress">Save</lc-button>
        <div lang="de">
          <lc-button lcTooltip="Änderungen speichern, bevor du die Seite verlässt" tooltipPosition="bottom">Speichern</lc-button>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector('[lang="de"] lc-button')?.dispatchEvent(new MouseEvent('mouseenter'));
  },
};

/** Since 3.32: on `lc-button` the tooltip shows on keyboard focus and describes the inner button. */
export const KeyboardFocus: Story = {
  name: 'Keyboard Focus',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.32 (WCAG 1.4.13 and 1.3.1): Tab to an `lc-button` with `lcTooltip` and the tooltip shows (after `tooltipShowDelay`); Escape or moving focus away hides it. While shown, `aria-describedby` with the tooltip id sits on the focused inner `<button>`, not on the `lc-button` host, and the tooltip anchors to that button: 8 px above it (top) or below it (bottom), also when the button sits in a line of text, whose host box is only 18 px high. Long texts wrap at 300 px and stay inside the screen at 360 px. The story focuses the German button (in the story view).',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: flex; flex-direction: column; gap: 120px; padding: 96px 16px 120px; text-align: center;">
        <div>
          <lc-button lcTooltip="Saves your changes and keeps this page open, so you can carry on editing">Save</lc-button>
        </div>
        <div lang="de">
          <lc-button lcTooltip="Speichert die Änderungen an der Kostenstellenzuordnung und lässt die Seite geöffnet" tooltipPosition="bottom">Speichern</lc-button>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLButtonElement>('[lang="de"] lc-button button')?.focus();
  },
};

/** Since 3.33: a host with two controls describes the one that has focus. */
export const HostWithTwoControls: Story = {
  name: 'Host with Two Controls',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.33: `lcTooltip` on a group with two buttons. Tab to „Fett“ and the tooltip describes „Fett“; Tab on to „Kursiv“ and `aria-describedby` moves to „Kursiv“ (it stayed on the first button), while the tooltip stays shown. On hover it describes the first button. Hosts with one control and `lc-button` behave as before. The story focuses „Fett“, then „Kursiv“ (in the story view).',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="padding: 72px 16px;">
        <div lcTooltip="Formatierung" role="group" aria-label="Textformat" style="display: inline-flex; gap: 8px;">
          <lc-button variant="outline">Fett</lc-button>
          <lc-button variant="outline">Kursiv</lc-button>
        </div>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    const buttons = canvasElement.querySelectorAll<HTMLButtonElement>('[role="group"] lc-button button');
    buttons[0]?.focus();
    buttons[1]?.focus();
  },
};

/** Since 3.51: a description that does not repeat the name. */
export const Description: Story = {
  name: 'Description',
  parameters: {
    docs: {
      description: {
        story:
          'Since 3.51: the icon button is named „Fett“ (`ariaLabel`); its tooltip shows „Fett (Strg+B)“, which repeats the name. `tooltipDescription="Strg+B"` makes the description „Strg+B“: while the tooltip shows, the button\'s `aria-describedby` points at a hidden element inside the tooltip that holds this text, so a screen reader says „Fett, Schalter, Strg+B“ instead of „Fett, Schalter, Fett (Strg+B)“. The visible tooltip is unchanged. `lc-sidenav` uses it for a cut label (the tooltip shows „{label} · {tooltip}“, the description is the tooltip text). The story focuses the button (in the story view). Since 3.53: 64 px of inline padding give the bottom tooltip its room, so it opens below the button at 360 and 1280 px instead of flipping.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="padding: 72px 64px;">
        <lc-button lcTooltip="Fett (Strg+B)" tooltipDescription="Strg+B" tooltipPosition="bottom" variant="outline" size="sm" [iconOnly]="true" ariaLabel="Fett"><lc-icon slot="icon-before" name="bold" size="sm" [decorative]="true"></lc-icon></lc-button>
      </div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelector<HTMLButtonElement>('lc-button button')?.focus();
  },
};
