import type { Meta, StoryObj } from '@storybook/angular';
import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import {
  FileUploadComponent,
  type FileUploadFile,
  type FileUploadFileState,
  type FileUploadRejection,
  type FileUploadRejectionLabels,
  type FileUploadStateLabels,
} from './file-upload.component';
import { ButtonComponent } from '../button/button.component';

const meta: Meta<FileUploadComponent> = {
  title: 'Form/File Upload',
  component: FileUploadComponent,
  parameters: {
    docs: {
      description: {
        component: `
Drag & drop file upload component.

**Key Features:**
- Drag & drop zone with visual feedback
- Click to browse fallback
- File type restrictions via \`accept\`, checked for picked and dropped files alike (3.24)
- Max file size validation
- Multiple file support
- File list with remove buttons
- One control: Tab reaches the zone (one tab stop); Enter or Space opens the file picker, so does a click anywhere in the zone, or drop files on it. The native file input sits hidden beside the zone, not inside it (3.25.2).
- Sizes in the page's notation with \`locale\` (3.24: \`locale="de-DE"\` → "20,0 MB")

**Checks and \`fileRejected\` (3.24):** each picked or dropped file is checked for its
type first (\`accept\`: extensions such as \`.csv\`, MIME types such as \`text/csv\`,
wildcards such as \`image/*\`; case-insensitive), then for its size (\`maxSizeBytes\`).
A file that fails emits one \`fileRejected\` with \`{ file, reason, code }\`, before
\`filesSelected\`: \`code\` is \`'type'\` or \`'size'\`, \`reason\` a fixed English text
("File type not accepted", "File too large"). The kit shows no rejection message:
show your own, translated from \`code\`.

**One file (\`multiple=false\`):** a new pick or drop replaces the selection with its
first accepted file. If all its files are rejected (size or type), the selection is
cleared and \`filesSelected\` emits \`[]\`.

**One image (\`variant="image"\`, 3.49, usm-x row 71):** a preview tile with the current image
(\`imageSrc\`) on a ground to judge it on (\`imageBackground\`: \`surface\`, \`light\`, \`dark\`,
\`checkered\`), a choose button („Replace image“ once there is one) and a remove button
(\`imageRemoved\`). A picked or dropped file is checked as above and emitted as \`[file]\`; the app
shows it by setting \`imageSrc\`. A rejected file is shown under the field and announced. See
*Image*, *Image Backgrounds*, *Image German*, *Image Rejected German*.
        `,
      },
    },
  },
  argTypes: {
    accept: {
      control: 'text',
      description:
        'Accepted types, comma-separated, case-insensitive: extensions (`.csv`), MIME types (`text/csv`), wildcards (`image/*`). Since 3.24 checked for picked and dropped files alike; a file matching no token is rejected with `code: \'type\'`. Prefer extensions: systems report MIME types differently. 3.49: empty means `image/*` in `variant="image"`.',
      table: { defaultValue: { summary: "''" } },
    },
    multiple: {
      control: 'boolean',
      description:
        'Allow multiple files. `false`: a new pick or drop replaces the selection with its first accepted file; if all its files are rejected, the selection is cleared. 3.49: ignored in `variant="image"` (one file).',
      table: { defaultValue: { summary: 'false' } },
    },
    variant: {
      control: 'inline-radio',
      options: ['dropzone', 'image', 'picker'],
      description:
        '3.49 (usm-x row 71): `image` shows one image field (preview tile, choose/replace, remove) instead of the drop zone and its list. A file is checked as in the drop zone and emitted as `[file]`; a rejected one is shown under the field and announced. 3.63 (ST-10): `picker` draws nothing but the hidden native input (no zone, hint, list, count or rejection list; no role, no tab stop; the host takes no room); your own button calls `open()` in its click handler. The checks are the zone\'s; each pick stands alone (`filesSelected` carries only that pick\'s accepted files, `maxFiles` counts within the pick), and each rejection carries its localized `message`.',
      table: { defaultValue: { summary: "'dropzone'" } },
    },
    imageSrc: {
      control: 'text',
      description: '3.49: the current image (URL, object URL, data URI) in `variant="image"`. Empty: the empty tile and „Choose image“. The kit never stores or uploads.',
      table: { defaultValue: { summary: "''" } },
    },
    imageAlt: {
      control: 'text',
      description: '3.49: alt text of the preview; empty = decorative (`alt=""`).',
      table: { defaultValue: { summary: "''" } },
    },
    imageBackground: {
      control: 'inline-radio',
      options: ['surface', 'light', 'dark', 'checkered'],
      description:
        '3.49: ground of the preview: `surface` (page theme), `light`, `dark` (the dark rail, `--color-sidebar`, in both themes), `checkered` (transparency, with an image only).',
      table: { defaultValue: { summary: "'surface'" } },
    },
    imageHint: {
      control: 'text',
      description: '3.49: line under the image field (the drop zone keeps `hint`); with the accepted and max lines it describes the choose button.',
      table: { defaultValue: { summary: "''" } },
    },
    chooseImageLabel: {
      control: 'text',
      description: '3.49: choose button without an image. German: „Bild auswählen“.',
      table: { defaultValue: { summary: "'Choose image'" } },
    },
    replaceImageLabel: {
      control: 'text',
      description: '3.49: choose button with an image. German: „Bild ersetzen“.',
      table: { defaultValue: { summary: "'Replace image'" } },
    },
    removeImageLabel: {
      control: 'text',
      description: '3.49: remove button (with an image). German: „Bild entfernen“.',
      table: { defaultValue: { summary: "'Remove image'" } },
    },
    emptyImageLabel: {
      control: 'text',
      description: '3.49: text of the empty tile. German: „Kein Bild“.',
      table: { defaultValue: { summary: "'No image'" } },
    },
    typeRejectedLabel: {
      control: 'text',
      description: '3.49: shown and announced under the image field for a file of another type. German: „Dieser Dateityp wird nicht akzeptiert.“',
      table: { defaultValue: { summary: "'This file type is not accepted.'" } },
    },
    sizeRejectedLabel: {
      control: 'text',
      description: '3.49: shown and announced for a file that is too large, followed by `maxSizeLabel` and the size. German: „Diese Datei ist zu groß.“',
      table: { defaultValue: { summary: "'This file is too large.'" } },
    },
    imageRemoved: {
      action: 'imageRemoved',
      description: '3.49: the remove button was pressed; the app clears `imageSrc`. The focus moves to the choose button.',
      table: { defaultValue: { summary: '—' } },
    },
    maxSizeBytes: {
      control: 'number',
      description: 'Max file size (bytes), 0 = unlimited. A larger file is rejected with `code: \'size\'`.',
      table: { defaultValue: { summary: '0' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the drop zone: dimmed, out of the tab order, aria-disabled="true"',
      table: { defaultValue: { summary: 'false' } },
    },
    hint: {
      control: 'text',
      description: 'Hint text shown in the drop zone; starts its accessible name',
      table: { defaultValue: { summary: 'Drag & drop files here, or click to browse' } },
    },
    locale: {
      control: 'text',
      description:
        '3.24: BCP 47 locale of the shown sizes (max line, drop zone name, file list): `de-DE` gives "20,0 MB". Units stay B/KB/MB (1024 base). Empty keeps the built-in notation ("20.0 MB"); an invalid locale falls back to it.',
      table: { defaultValue: { summary: "''" } },
    },
    fileStates: {
      control: 'object',
      description:
        '3.61 (ST-1): per-file `{ file, state, progress?, message? }`, addressed by the `File` object from `filesSelected`. Each row names its state (`stateLabels`), shows a bar while uploading or reading with `progress`, and a retry button when failed; a count line and an overall bar stand above the list. A polite live region speaks state changes, never progress. Empty: the list as before',
      table: { defaultValue: { summary: '[]' } },
    },
    stateLabels: {
      control: 'object',
      description: '3.61: words of the states over the English defaults (Waiting, Uploading, Reading, Done, Failed). German: Wartet · Wird hochgeladen · Wird gelesen · Fertig · Fehlgeschlagen',
      table: { defaultValue: { summary: '{}' } },
    },
    fileCountLabel: {
      control: 'text',
      description: '3.61: the count line above the list with `fileStates`, `{done}` and `{total}`. German: „{done} von {total} fertig“',
      table: { defaultValue: { summary: "'{done} of {total} done'" } },
    },
    failedCountLabel: {
      control: 'text',
      description: '3.61: added to the count line while a file failed, `{failed}`. German: „{failed} fehlgeschlagen“',
      table: { defaultValue: { summary: "'{failed} failed'" } },
    },
    retryFileAriaLabel: {
      control: 'text',
      description: '3.61: name of a failed row\'s retry button, `{name}` = the file name (appended without it). German: „{name} erneut hochladen“',
      table: { defaultValue: { summary: "'Retry {name}'" } },
    },
    showRejections: {
      control: 'boolean',
      description: '3.61 (ST-3, ST-7): a message per rejected file under the drop zone (file name and reason from `rejectionLabels`), announced politely, replaced on the next selection. Off: nothing shown, as before',
      table: { defaultValue: { summary: 'false' } },
    },
    rejectionLabels: {
      control: 'object',
      description: '3.61: messages of the rejections over the English defaults; `{max}` in `count` is `maxFiles`',
      table: { defaultValue: { summary: '{}' } },
    },
    maxFiles: {
      control: 'number',
      description: '3.61: most files in the selection with `multiple`; more are rejected with `code: \'count\'`. `0`: no limit',
      table: { defaultValue: { summary: '0' } },
    },
    rejectEmptyFiles: {
      control: 'boolean',
      description: '3.61: reject 0-byte files with `code: \'empty\'` (after the type check, before the size). Off: accepted, as before',
      table: { defaultValue: { summary: 'false' } },
    },
    showRestrictions: {
      control: 'boolean',
      description: '3.61 (ST-5): show the generated „Accepted:“ and „Max:“ lines. `false` hides them and drops them from the zone\'s name (say them in `hint`); `accept` and `maxSizeBytes` are still checked',
      table: { defaultValue: { summary: 'true' } },
    },
    fileRetry: {
      description: '3.61: the retry button of a failed row was pressed, with that file. Start its upload again and set its state',
      table: { category: 'Outputs', defaultValue: { summary: '—' } },
    },
  },
};

export default meta;
type Story = StoryObj<FileUploadComponent>;

export const Default: Story = {
  args: {
    hint: 'Drag & drop files here, or click to browse',
    multiple: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          'No restrictions: every file is accepted. With `multiple=false` a second pick or drop replaces the first file. Listen to `filesSelected` for the current selection.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<lc-file-upload [hint]="hint" [multiple]="multiple" />`,
  }),
};

export const WithRestrictions: Story = {
  args: {
    accept: '.pdf,.png,.jpg,.jpeg',
    maxSizeBytes: 5 * 1024 * 1024,
    multiple: true,
    hint: 'Upload your documents (PDF, PNG, JPG)',
  },
  parameters: {
    docs: {
      description: {
        story:
          'Types and size: `accept` lists the extensions, `maxSizeBytes` the limit (5 MB). The zone shows both lines and reads them in its name. Each file of another type is rejected with `code: \'type\'`, each larger one with `code: \'size\'`; with `multiple=true` the accepted files are added to the list.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<lc-file-upload [accept]="accept" [maxSizeBytes]="maxSizeBytes" [multiple]="multiple" [hint]="hint" />`,
  }),
};

export const Disabled: Story = {
  args: {
    disabled: true,
    hint: 'Upload disabled',
  },
  parameters: {
    docs: {
      description: {
        story: '`disabled`: the zone is dimmed, leaves the tab order, ignores clicks, keys and drops, and reports `aria-disabled="true"`.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<lc-file-upload [disabled]="disabled" [hint]="hint" />`,
  }),
};

export const SingleFile: Story = {
  args: {
    multiple: false,
    accept: 'image/*',
    hint: 'Upload a profile picture',
  },
  parameters: {
    docs: {
      description: {
        story:
          'One file (`multiple=false`) of one kind (`accept="image/*"`). A new pick or drop replaces the selected file with its first accepted file. If all its files are rejected (size or type), the selection is cleared and `filesSelected` emits `[]`; `fileRejected` has fired before, once per file, with `code` `\'type\'` or `\'size\'`.',
      },
    },
  },
  render: (args) => ({
    props: args,
    template: `<lc-file-upload [multiple]="multiple" [accept]="accept" [hint]="hint" />`,
  }),
};

/**
 * Drops `files` on the story's drop zone, as a browser does (story-shots does
 * not wait for it; the review polls the status line).
 */
function dropOn(canvasElement: HTMLElement, files: File[]): void {
  const zone = canvasElement.querySelector('.file-upload');
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files } });
  zone?.dispatchEvent(event);
}

/** A file of `size` bytes without allocating them. */
function fileOf(name: string, size: number, type: string): File {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

export const TypeRejectedOnDrop: Story = {
  name: 'Type Rejected On Drop',
  parameters: {
    docs: {
      description: {
        story:
          '3.24: `accept=".csv"` is checked for dropped files too. The story drops `liste.xlsx`: `fileRejected` emits `{ file, reason: "File type not accepted", code: "type" }` and nothing is selected. The page shows its own message, chosen by `code`, in a `role="status"` line (rendered empty at load).',
      },
    },
  },
  render: () => ({
    props: { status: signal('') },
    template: `
      <div style="max-width: 480px;">
        <lc-file-upload
          accept=".csv"
          [multiple]="false"
          [maxSizeBytes]="20971520"
          hint="Drop a CSV file here, or click to browse"
          (filesSelected)="$event.length && status.set('')"
          (fileRejected)="status.set($event.code === 'type' ? $event.file.name + ' is not a CSV file.' : $event.file.name + ' is larger than 20.0 MB.')"
        />
        <p role="status" style="margin: var(--spacing-2) 0 0; font-size: 0.875rem; color: var(--color-text-error);">{{ status() }}</p>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    dropOn(canvasElement, [fileOf('liste.xlsx', 18432, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')]);
  },
};

export const SizeRejected: Story = {
  name: 'Size Rejected',
  parameters: {
    docs: {
      description: {
        story:
          'The story drops `ist.csv` of 25 MB on a 20 MB limit: the type passes, the size does not, so `fileRejected` emits `code: "size"` (`reason` "File too large") and nothing is selected. Type is checked first, so a file failing both reports `code: "type"` once.',
      },
    },
  },
  render: () => ({
    props: { status: signal('') },
    template: `
      <div style="max-width: 480px;">
        <lc-file-upload
          accept=".csv"
          [multiple]="false"
          [maxSizeBytes]="20971520"
          hint="Drop a CSV file here, or click to browse"
          (filesSelected)="$event.length && status.set('')"
          (fileRejected)="status.set($event.code === 'type' ? $event.file.name + ' is not a CSV file.' : $event.file.name + ' is larger than 20.0 MB.')"
        />
        <p role="status" style="margin: var(--spacing-2) 0 0; font-size: 0.875rem; color: var(--color-text-error);">{{ status() }}</p>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    dropOn(canvasElement, [fileOf('ist.csv', 26214400, 'text/csv')]);
  },
};

export const GermanLocale: Story = {
  name: 'German Locale',
  parameters: {
    docs: {
      description: {
        story:
          '3.24: `locale="de-DE"` writes the sizes in German notation: the max line reads "Höchstens: 20,0 MB" (so does the zone\'s name), the list "9,6 KB". The units stay B/KB/MB. All labels are inputs; the status line shows the page\'s own German messages by `code`. The story drops `ist.csv` of 9 830 bytes.',
      },
    },
  },
  render: () => ({
    props: { status: signal('') },
    template: `
      <div lang="de" style="max-width: 480px;">
        <lc-file-upload
          accept=".csv"
          [multiple]="false"
          [maxSizeBytes]="20971520"
          locale="de-DE"
          hint="CSV-Datei hierher ziehen oder zum Auswählen klicken"
          acceptedLabel="Erlaubt:"
          maxSizeLabel="Höchstens:"
          removeFileAriaLabel="Datei entfernen"
          (filesSelected)="$event.length && status.set('')"
          (fileRejected)="status.set($event.code === 'type' ? '„' + $event.file.name + '“ ist keine CSV-Datei.' : '„' + $event.file.name + '“ ist größer als 20,0 MB.')"
        />
        <p role="status" style="margin: var(--spacing-2) 0 0; font-size: 0.875rem; color: var(--color-text-error);">{{ status() }}</p>
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    dropOn(canvasElement, [fileOf('ist.csv', 9830, 'text/csv')]);
  },
};

export const RemoveTargets: Story = {
  name: 'Remove Targets',
  parameters: {
    docs: {
      description: {
        story:
          '3.27 (request 042, F-21): each remove button keeps its 20 px circle but takes taps on a 44 × 44 px area centred on it (WCAG 2.5.8); the rows stay 42 px high and the areas of neighbouring rows don\'t overlap. Each button is named after its file: `removeFileAriaLabel` plus the file name ("Remove file bericht-2026.csv"). The story drops three files and focuses the second remove button as Tab would (in the story view): the kit ring, 2 px `--color-primary-500`, 2 px outside (4.17:1 light, 7.57:1 dark on the row), `Highlight` in forced colours.',
      },
    },
  },
  render: () => ({
    template: `<div style="max-width: 480px;"><lc-file-upload [multiple]="true" /></div>`,
  }),
  play: async ({ canvasElement, viewMode }) => {
    dropOn(canvasElement, [
      fileOf('bericht-2026.csv', 12698, 'text/csv'),
      fileOf('Kostenstellen-Übersicht-2026-final.xlsx', 48230, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
      fileOf('a.txt', 120, 'text/plain'),
    ]);
    if (viewMode !== 'story') return;
    await new Promise((resolve) => setTimeout(resolve, 50));
    canvasElement.querySelectorAll<HTMLElement>('.file-upload__file-remove')[1]?.focus({ preventScroll: true });
  },
};

/** 3.49: a stand-in logo (3:1, transparent around the shapes), as an inline SVG data URI. */
const LOGO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40"><rect x="2" y="6" width="28" height="28" rx="7" fill="#3b6588"/><path d="M10 13v14h12" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="38" y="11" width="78" height="8" rx="4" fill="#1f2a37"/><rect x="38" y="24" width="54" height="6" rx="3" fill="#8a96a3"/></svg>',
  );

/** 3.49: the story's stand-in for the app: an object URL of the chosen file, shown as `imageSrc`. */
function urlOf(files: { file: File }[]): string {
  return files[0] ? URL.createObjectURL(files[0].file) : '';
}

/** 3.49: drops `files` on the image field's tile, as a browser does. */
function dropOnTile(canvasElement: HTMLElement, files: File[]): void {
  const tile = canvasElement.querySelector('.file-upload-image__tile');
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files } });
  tile?.dispatchEvent(event);
}

/** 3.49 (request 069, usm-x row 71): one image field, every new input on the controls. */
export const Image: Story = {
  args: {
    variant: 'image',
    imageSrc: LOGO,
    imageAlt: 'Company logo',
    imageBackground: 'surface',
    imageHint: 'Shown at the top of the side navigation and on invoices.',
    chooseImageLabel: 'Choose image',
    replaceImageLabel: 'Replace image',
    removeImageLabel: 'Remove image',
    emptyImageLabel: 'No image',
    typeRejectedLabel: 'This file type is not accepted.',
    sizeRejectedLabel: 'This file is too large.',
    accept: '',
    maxSizeBytes: 87040,
    disabled: false,
    locale: '',
  },
  parameters: {
    docs: {
      description: {
        story:
          '3.49 (request 069, usm-x row 71, the logo in the settings): `variant="image"` shows the current image (`imageSrc`) in a 160 × 96 tile (`--lc-file-upload-image-width` / `-height`, `--lc-file-upload-image-radius`), `object-fit: contain` on the chosen ground, with „Replace image“ (outline, 48.5 px) and „Remove image“ (ghost) beside it; at 360 px they wrap under the tile. Choose opens the hidden native input (`accept` empty = `image/*`); a drop on the tile works too. The story plays the app: a chosen file is shown as an object URL, remove clears it (the focus moves to the choose button). The hint, accepted and max lines and the rejection describe the choose button. The kit never stores or uploads.',
      },
    },
  },
  render: (args) => ({
    props: { ...args, urlOf },
    template: `
      <div style="max-width: 480px;">
        <lc-file-upload
          [variant]="variant"
          [imageSrc]="imageSrc"
          [imageAlt]="imageAlt"
          [imageBackground]="imageBackground"
          [imageHint]="imageHint"
          [chooseImageLabel]="chooseImageLabel"
          [replaceImageLabel]="replaceImageLabel"
          [removeImageLabel]="removeImageLabel"
          [emptyImageLabel]="emptyImageLabel"
          [typeRejectedLabel]="typeRejectedLabel"
          [sizeRejectedLabel]="sizeRejectedLabel"
          [accept]="accept"
          [maxSizeBytes]="maxSizeBytes"
          [disabled]="disabled"
          [locale]="locale"
          (filesSelected)="imageSrc = urlOf($event)"
          (imageRemoved)="imageSrc = ''"
        />
      </div>`,
  }),
};

/** 3.49: the four grounds, and the dark rail's white silhouette through the filter hook. */
export const ImageBackgrounds: Story = {
  name: 'Image Backgrounds',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.49 (request 069, usm-x row 71): `imageBackground` sets the ground to judge the logo on, with tokens only: `surface` (the page theme\'s surface), `light` (white in both themes, a `.lc-theme-light` scope), `dark` (the dark rail, `--color-sidebar` #070e15 in both themes, a `.lc-theme-dark` scope whose border marks the edge on a dark page) and `checkered` (transparency checks in `--color-neutral-300` and the surface; the empty tile shows the surface). The last field shows the rail\'s white silhouette with `--lc-file-upload-image-filter: brightness(0) invert(1)`.',
      },
    },
  },
  render: () => ({
    props: { logo: LOGO },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr)); gap: 24px;">
        <div>
          <p style="margin: 0 0 8px; font-size: 0.75rem; color: var(--color-text-secondary);">surface</p>
          <lc-file-upload variant="image" [imageSrc]="logo" imageBackground="surface" />
        </div>
        <div>
          <p style="margin: 0 0 8px; font-size: 0.75rem; color: var(--color-text-secondary);">light</p>
          <lc-file-upload variant="image" [imageSrc]="logo" imageBackground="light" />
        </div>
        <div>
          <p style="margin: 0 0 8px; font-size: 0.75rem; color: var(--color-text-secondary);">dark</p>
          <lc-file-upload variant="image" [imageSrc]="logo" imageBackground="dark" />
        </div>
        <div>
          <p style="margin: 0 0 8px; font-size: 0.75rem; color: var(--color-text-secondary);">checkered</p>
          <lc-file-upload variant="image" [imageSrc]="logo" imageBackground="checkered" />
        </div>
        <div>
          <p style="margin: 0 0 8px; font-size: 0.75rem; color: var(--color-text-secondary);">dark + --lc-file-upload-image-filter: brightness(0) invert(1)</p>
          <lc-file-upload variant="image" [imageSrc]="logo" imageBackground="dark" style="--lc-file-upload-image-filter: brightness(0) invert(1);" />
        </div>
      </div>`,
  }),
};

/** The German labels of the image field (design 069 §7; the hint names the logo's use, 071 AC-25). */
const IMAGE_DE = `
  imageHint="Erscheint oben in der Seitenleiste und auf Rechnungen."
  accept=".svg,.png"
  [maxSizeBytes]="87040"
  locale="de-DE"
  acceptedLabel="Erlaubt:"
  maxSizeLabel="Höchstens:"
  chooseImageLabel="Bild auswählen"
  replaceImageLabel="Bild ersetzen"
  removeImageLabel="Bild entfernen"
  emptyImageLabel="Kein Bild"
  typeRejectedLabel="Dieser Dateityp wird nicht akzeptiert."
  sizeRejectedLabel="Diese Datei ist zu groß."`;

/** 3.49: German labels, empty and filled. */
export const ImageGerman: Story = {
  name: 'Image German',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.49 (request 069, usm-x row 71): every text is an input; German at 360 px fits without clipping: „Bild auswählen“ (175.7 px), „Bild ersetzen“, „Bild entfernen“, „Kein Bild“. Empty field first (dashed tile, only „Bild auswählen“), then a filled one (`imageAlt="Firmenlogo"`). `accept=".svg,.png"`, `maxSizeBytes=87040` and `locale="de-DE"` give „Erlaubt: .svg,.png“ and „Höchstens: 85,0 KB“; with `imageHint` they describe the choose button.',
      },
    },
  },
  render: () => ({
    props: { empty: signal(''), filled: signal(LOGO), urlOf },
    template: `
      <div lang="de" style="display: flex; flex-direction: column; gap: 32px; max-width: 480px;">
        <lc-file-upload variant="image" [imageSrc]="empty()" ${IMAGE_DE}
          (filesSelected)="empty.set(urlOf($event))" (imageRemoved)="empty.set('')" />
        <lc-file-upload variant="image" [imageSrc]="filled()" imageAlt="Firmenlogo" ${IMAGE_DE}
          (filesSelected)="filled.set(urlOf($event))" (imageRemoved)="filled.set('')" />
      </div>`,
  }),
};

/** 3.49: a rejected file, shown in place and announced; a disabled field beside. */
export const ImageRejectedGerman: Story = {
  name: 'Image Rejected German',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.49 (request 069, usm-x row 71): the story drops `logo-gross.png` (200 KB, `image/png`) on the tile of an 85 KB field. `fileRejected` emits `code: "size"`, the image stays, `filesSelected` is not emitted, and „Diese Datei ist zu groß. Höchstens: 85,0 KB“ appears under the field in `--color-text-error` (`role="alert"`, announced; cleared by an accepted file or remove; the same rejection again is announced again). Beside it a `disabled` field: both buttons disabled, drops ignored, the tile not dimmed so the image stays judgeable.',
      },
    },
  },
  render: () => ({
    props: { filled: signal(LOGO), logo: LOGO, urlOf },
    template: `
      <div lang="de" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr)); gap: 32px;">
        <lc-file-upload variant="image" [imageSrc]="filled()" imageAlt="Firmenlogo" ${IMAGE_DE}
          (filesSelected)="filled.set(urlOf($event))" (imageRemoved)="filled.set('')" />
        <lc-file-upload variant="image" [imageSrc]="logo" imageAlt="Firmenlogo" [disabled]="true" ${IMAGE_DE} />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    dropOnTile(canvasElement, [fileOf('logo-gross.png', 204800, 'image/png')]);
  },
};

/** 3.49.1: LOGO's three shapes in white, without the L (a white-on-transparent silhouette). */
const WHITE_LOGO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 40"><rect x="2" y="6" width="28" height="28" rx="7" fill="#ffffff"/><rect x="38" y="11" width="78" height="8" rx="4" fill="#ffffff"/><rect x="38" y="24" width="54" height="6" rx="3" fill="#ffffff"/></svg>',
  );

const GROUP_LABEL = 'margin: 0 0 12px; font-size: 0.875rem; font-weight: 600; color: var(--color-text-primary);';
const CAPTION = 'margin: 0 0 8px; font-size: 0.75rem; color: var(--color-text-secondary);';
const GRID = 'display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr)); gap: 24px;';

/** 3.49.1 (request 070, 069-s1): a white logo on the light, dark and checkered grounds, EN and DE, plus an empty dark field. */
export const ImageGroundsWhiteLogo: Story = {
  name: 'Image Grounds White Logo',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.49.1 (request 070, 069-s1): a white logo on the `light`, `dark` and `checkered` grounds, EN and DE, plus an empty `dark` field. On `light` the white logo vanishes by design: the ground shows where it won\'t work. In forced colours (Windows high contrast; DevTools → Rendering → `forced-colors: active`) these grounds keep their colours once an image is shown: white on `dark` 19.4:1 against #070e15. The edge stays CanvasText and the drag ring Highlight; empty tiles and `surface` follow the system colours.',
      },
    },
  },
  render: () => ({
    props: { logo: WHITE_LOGO },
    template: `
      <div style="display: flex; flex-direction: column; gap: 32px;">
        <div lang="en">
          <p style="${GROUP_LABEL}">English</p>
          <div style="${GRID}">
            <div>
              <p style="${CAPTION}">light</p>
              <lc-file-upload variant="image" [imageSrc]="logo" imageAlt="Company logo (white)" imageBackground="light" />
            </div>
            <div>
              <p style="${CAPTION}">dark</p>
              <lc-file-upload variant="image" [imageSrc]="logo" imageAlt="Company logo (white)" imageBackground="dark" />
            </div>
            <div>
              <p style="${CAPTION}">checkered</p>
              <lc-file-upload variant="image" [imageSrc]="logo" imageAlt="Company logo (white)" imageBackground="checkered" />
            </div>
            <div>
              <p style="${CAPTION}">dark, empty</p>
              <lc-file-upload variant="image" imageBackground="dark" />
            </div>
          </div>
        </div>
        <div lang="de">
          <p style="${GROUP_LABEL}">Deutsch</p>
          <div style="${GRID}">
            <div>
              <p style="${CAPTION}">light</p>
              <lc-file-upload variant="image" [imageSrc]="logo" imageAlt="Firmenlogo (weiß)" imageBackground="light" ${IMAGE_DE} />
            </div>
            <div>
              <p style="${CAPTION}">dark</p>
              <lc-file-upload variant="image" [imageSrc]="logo" imageAlt="Firmenlogo (weiß)" imageBackground="dark" ${IMAGE_DE} />
            </div>
            <div>
              <p style="${CAPTION}">checkered</p>
              <lc-file-upload variant="image" [imageSrc]="logo" imageAlt="Firmenlogo (weiß)" imageBackground="checkered" ${IMAGE_DE} />
            </div>
            <div>
              <p style="${CAPTION}">dark, leer</p>
              <lc-file-upload variant="image" imageBackground="dark" ${IMAGE_DE} />
            </div>
          </div>
        </div>
      </div>`,
  }),
};

const STATES_DE: Partial<FileUploadStateLabels> = {
  waiting: 'Wartet',
  uploading: 'Wird hochgeladen',
  reading: 'Wird gelesen',
  done: 'Fertig',
  failed: 'Fehlgeschlagen',
};

/** The five statements of the import story: two share a name. */
const statementFiles = (): File[] => [
  fileOf('Kontoauszug_2026-01.pdf', 184320, 'application/pdf'),
  fileOf('Kontoauszug_2026-02.pdf', 201728, 'application/pdf'),
  fileOf('Kontoauszug_2026-03.pdf', 176128, 'application/pdf'),
  fileOf('Kontoauszug_2026-03.pdf', 176640, 'application/pdf'),
  fileOf('Kontoauszug_2026-04.pdf', 190464, 'application/pdf'),
];

/**
 * 3.61 (request 085, ST-1): the statement import's upload. The page sets the
 * state of each selected file; the buttons move them on, retry starts a
 * failed one again.
 */
@Component({
  selector: 'lc-file-upload-states-demo',
  standalone: true,
  imports: [FileUploadComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [attr.lang]="de() ? 'de' : 'en'" style="max-width: 480px; display: flex; flex-direction: column; gap: 12px;">
      @if (de()) {
        <lc-file-upload accept=".pdf" [multiple]="true" locale="de-DE" [fileStates]="states()" [stateLabels]="statesDe"
                        hint="Kontoauszüge hierher ziehen oder klicken" acceptedLabel="Erlaubt:" maxSizeLabel="Höchstens:" removeFileAriaLabel="{name} entfernen"
                        fileCountLabel="{done} von {total} fertig" failedCountLabel="{failed} fehlgeschlagen"
                        retryFileAriaLabel="{name} erneut hochladen"
                        (filesSelected)="onFiles($event)" (fileRetry)="retry($event)" />
      } @else {
        <lc-file-upload accept=".pdf" [multiple]="true" [fileStates]="states()"
                        (filesSelected)="onFiles($event)" (fileRetry)="retry($event)" />
      }
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <lc-button variant="secondary" size="sm" (clicked)="advance()">{{ de() ? 'Weiter' : 'Advance' }}</lc-button>
        <lc-button variant="outline" size="sm" (clicked)="failFirst()">{{ de() ? 'Ersten Upload abbrechen' : 'Fail the first upload' }}</lc-button>
      </div>
    </div>
  `,
})
class FileUploadStatesDemoComponent {
  readonly de = input(false);
  protected readonly statesDe = STATES_DE;
  protected readonly states = signal<FileUploadFileState[]>([]);

  protected onFiles(files: FileUploadFile[]): void {
    const start: Pick<FileUploadFileState, 'state' | 'progress' | 'message'>[] = [
      { state: 'done' },
      { state: 'reading', progress: 70 },
      { state: 'uploading', progress: 40 },
      { state: 'failed', message: this.de() ? 'Datei beschädigt' : 'File damaged' },
      { state: 'waiting' },
    ];
    this.states.set(
      files.map((f, i) => this.states().find((s) => s.file === f.file) ?? { file: f.file, ...(start[i] ?? { state: 'waiting' }) }),
    );
  }

  protected retry(file: FileUploadFile): void {
    this.states.update((all) => all.map((s) => (s.file === file.file ? { file: s.file, state: 'uploading', progress: 0 } : s)));
  }

  /** Moves each file one step on: waiting → uploading → reading → done. */
  protected advance(): void {
    this.states.update((all) =>
      all.map((s): FileUploadFileState => {
        if (s.state === 'waiting') return { file: s.file, state: 'uploading', progress: 0 };
        if (s.state === 'uploading') return (s.progress ?? 0) >= 80 ? { file: s.file, state: 'reading', progress: 0 } : { ...s, progress: (s.progress ?? 0) + 40 };
        if (s.state === 'reading') return (s.progress ?? 0) >= 60 ? { file: s.file, state: 'done' } : { ...s, progress: (s.progress ?? 0) + 40 };
        return s;
      }),
    );
  }

  protected failFirst(): void {
    const first = this.states().find((s) => s.state === 'uploading' || s.state === 'reading');
    if (!first) return;
    this.states.update((all) => all.map((s) => (s === first ? { file: s.file, state: 'failed', message: this.de() ? 'Zeitüberschreitung' : 'Timed out' } : s)));
  }
}

const fileStatesStory = (de: boolean): Story => ({
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.61 (request 085, finance-intelligence statement import ST-1, AC-24 to AC-27, AC-36): five dropped statements, two with the same name, each with a state from `fileStates`: done (check), reading and uploading with a bar, failed with its reason and a retry button, waiting. Above the list the count line („1 von 5 fertig, 1 fehlgeschlagen“ in German) and an overall bar. Each row names its state in words; a polite live region speaks state changes, never progress, and the list is `aria-busy` while a file uploads or is read. Rows are addressed by the `File` object, so the two equal names stay apart. *Advance* moves the files on, the second button fails the first running upload, retry starts a failed file again.',
      },
    },
  },
  render: () => ({
    props: { de },
    template: `<lc-file-upload-states-demo [de]="de" />`,
    moduleMetadata: { imports: [FileUploadStatesDemoComponent] },
  }),
  play: async ({ canvasElement }) => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    dropOn(canvasElement, statementFiles());
  },
});

export const FileStatesDe: Story = { name: 'File States DE', ...fileStatesStory(true) };

export const FileStates: Story = { name: 'File States', ...fileStatesStory(false) };

const REJECTIONS_DE: Partial<FileUploadRejectionLabels> = {
  type: 'Dieser Dateityp wird nicht akzeptiert.',
  size: 'Diese Datei ist zu groß.',
  empty: 'Diese Datei ist leer.',
  count: 'Zu viele Dateien (höchstens {max}).',
};

export const RejectionsDe: Story = {
  name: 'Rejections DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.61 (request 085, ST-3, ST-7, AC-31, AC-32): `[showRejections]="true"` lists each rejected file with its reason under the drop zone, announced politely and replaced on the next selection. `[maxFiles]="3"` rejects files beyond the third (`code: \'count\'`), `[rejectEmptyFiles]="true"` a 0-byte file (`\'empty\'`, after the type check). The story drops six files: a spreadsheet (type), an empty PDF, and four PDFs, of which the fourth is one too many.',
      },
    },
  },
  render: () => ({
    props: { labels: REJECTIONS_DE, states: STATES_DE },
    template: `
      <div lang="de" style="max-width: 480px;">
        <lc-file-upload accept=".pdf" [multiple]="true" [maxFiles]="3" [rejectEmptyFiles]="true" [showRejections]="true"
                        [rejectionLabels]="labels" [maxSizeBytes]="5242880" locale="de-DE"
                        hint="Kontoauszüge hierher ziehen oder klicken" acceptedLabel="Erlaubt:" maxSizeLabel="Höchstens:" removeFileAriaLabel="{name} entfernen" />
      </div>`,
  }),
  play: async ({ canvasElement }) => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    dropOn(canvasElement, [
      fileOf('Umsätze.xlsx', 18432, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'),
      fileOf('Kontoauszug_leer.pdf', 0, 'application/pdf'),
      fileOf('Kontoauszug_2026-01.pdf', 184320, 'application/pdf'),
      fileOf('Kontoauszug_2026-02.pdf', 201728, 'application/pdf'),
      fileOf('Kontoauszug_2026-03.pdf', 176128, 'application/pdf'),
      fileOf('Kontoauszug_2026-04.pdf', 190464, 'application/pdf'),
    ]);
  },
};

export const OwnOpenButtonDe: Story = {
  name: 'Own Open Button DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.61 (request 085, ST-3, ST-5, AC-33, AC-35): the page\'s own „Kontoauszüge auswählen“ button calls `open()` in its click handler, which opens the file picker like a click on the drop zone (same task, so the browser allows it; nothing while `disabled`). `[showRestrictions]="false"` hides the generated „Akzeptiert:“ and „Max.:“ lines and drops them from the zone\'s name, so the `hint` states them; `accept` and `maxSizeBytes` are still checked.',
      },
    },
  },
  render: () => ({
    template: `
      <div lang="de" style="max-width: 480px; display: flex; flex-direction: column; gap: 12px; align-items: flex-start;">
        <lc-button variant="primary" (clicked)="upload.open()">Kontoauszüge auswählen</lc-button>
        <lc-file-upload #upload accept=".pdf" [multiple]="true" [maxSizeBytes]="5242880" [showRestrictions]="false" locale="de-DE"
                        hint="PDF-Kontoauszüge bis 5 MB hierher ziehen oder klicken" removeFileAriaLabel="{name} entfernen"
                        style="align-self: stretch;" />
      </div>`,
  }),
};

/**
 * 3.63 (request 087, life-os ST-10): the entry button „Auszüge wählen“ opens
 * the native picker itself; the page keeps the picked files and shows the
 * rejections in its own words (`message`).
 */
@Component({
  selector: 'lc-file-upload-picker-demo',
  standalone: true,
  imports: [FileUploadComponent, ButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div lang="de" style="max-width: 480px; display: flex; flex-direction: column; gap: 12px; align-items: flex-start;">
      <lc-button variant="primary" size="lg" (clicked)="upload.open()">Auszüge wählen</lc-button>
      <lc-file-upload #upload variant="picker" accept=".pdf" [multiple]="true" [maxFiles]="12" [maxSizeBytes]="5242880"
                      [rejectEmptyFiles]="true" [rejectionLabels]="labels"
                      (filesSelected)="picked.set($event)" (fileRejected)="rejected.update((r) => [...r, $event])" />
      <p style="margin: 0; color: var(--color-text-secondary); font-size: var(--font-size-sm);">
        {{ picked().length ? 'Gewählt: ' + names(picked()) : 'Noch keine Auszüge gewählt.' }}
      </p>
      @if (rejected().length) {
        <ul style="margin: 0; padding-left: 1.25rem; color: var(--color-text-primary); font-size: var(--font-size-sm);">
          @for (r of rejected(); track $index) {
            <li>{{ r.file.name }}: {{ r.message }}</li>
          }
        </ul>
      }
    </div>
  `,
})
class FileUploadPickerDemoComponent {
  protected readonly labels = REJECTIONS_DE;
  protected readonly picked = signal<FileUploadFile[]>([]);
  protected readonly rejected = signal<FileUploadRejection[]>([]);

  protected names(files: FileUploadFile[]): string {
    return files.map((f) => f.name).join(', ');
  }
}

export const HeadlessPickerDe: Story = {
  name: 'Headless Picker DE',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '3.63 (request 087, life-os ST-10, AC-13…AC-16): `variant="picker"` draws nothing; the page\'s own „Auszüge wählen“ button calls `open()` in its click handler, so the native picker opens in the same task (one tap from Today or Finances). `accept=".pdf"`, `[maxFiles]="12"`, 5 MB and `[rejectEmptyFiles]="true"` check as in the zone; `filesSelected` carries only this pick\'s accepted files, and each `fileRejected` carries its German `message` from `rejectionLabels` („Diese Datei ist zu groß.“), which the page lists itself. The story picks three files once it is shown: one accepted, one empty, one too large.',
      },
    },
  },
  render: () => ({ template: `<lc-file-upload-picker-demo />`, moduleMetadata: { imports: [FileUploadPickerDemoComponent] } }),
  play: async ({ canvasElement }) => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    const field = canvasElement.querySelector<HTMLInputElement>('lc-file-upload input[type="file"]');
    if (!field) return;
    Object.defineProperty(field, 'files', {
      configurable: true,
      value: [
        fileOf('Kontoauszug_2026-11.pdf', 184320, 'application/pdf'),
        fileOf('Kontoauszug_leer.pdf', 0, 'application/pdf'),
        fileOf('Jahresübersicht_2026.pdf', 7340032, 'application/pdf'),
      ],
    });
    field.dispatchEvent(new Event('change'));
  },
};
