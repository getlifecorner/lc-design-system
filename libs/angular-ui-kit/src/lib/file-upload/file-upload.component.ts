import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  input,
  output,
  signal,
  computed,
  inject,
  linkedSignal,
  ElementRef,
  viewChild,
  effect,
  untracked,
} from '@angular/core';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { IconComponent, ɵprovideKitIcons } from '@lifecorner/angular-ui-kit/icon';
import { ICON_ALERT_CIRCLE, ICON_ARROW_PATH, ICON_CIRCLE_CHECK, ICON_CLOUD_UPLOAD, ICON_FILE, ICON_X_MARK } from '@lifecorner/angular-ui-kit/icons';
import { ProgressBarComponent } from '@lifecorner/angular-ui-kit/progress-bar';

/**
 * What `lc-file-upload` shows (since 3.49): the drop zone with its file list,
 * or one image field (preview tile, choose/replace, remove). Since 3.63:
 * `'picker'` draws nothing but the hidden native input; your own button calls
 * `open()`.
 */
export type FileUploadVariant = 'dropzone' | 'image' | 'picker';

/**
 * Ground of the image preview (since 3.49): `surface` (the page theme's
 * surface), `light` (light surface in either theme), `dark` (the dark rail) or
 * `checkered` (transparency, with an image only).
 */
export type FileUploadImageBackground = 'surface' | 'light' | 'dark' | 'checkered';

/** Counter for generated ids: they follow creation order, so prerendered HTML is the same in every build. */
let nextUniqueId = 0;

export interface FileUploadFile {
  file: File;
  name: string;
  size: number;
  type: string;
}

/**
 * Why `lc-file-upload` rejected a file. 3.61 adds `'empty'` (a 0-byte file
 * with `rejectEmptyFiles`) and `'count'` (over `maxFiles`).
 */
export type FileUploadRejectionCode = 'size' | 'type' | 'empty' | 'count';

/** Payload of `lc-file-upload`'s `fileRejected`. */
export interface FileUploadRejection {
  file: File;
  /**
   * Fixed English text ("File type not accepted", "File is empty", "File too
   * large", "Too many files"); translate from `code`.
   */
  reason: string;
  /**
   * The localized sentence (since 3.63): `rejectionLabels` over the English
   * defaults, `{max}` filled, without the file name („Diese Datei ist zu
   * groß.“). Set in every variant; optional in the type only, so a payload
   * built by hand stays assignable.
   */
  message?: string;
  /**
   * In the order of the checks: `'type'` matches no `accept` token, `'empty'` 0
   * bytes (`rejectEmptyFiles`, since 3.61), `'size'` over `maxSizeBytes`,
   * `'count'` over `maxFiles` (since 3.61).
   */
  code: FileUploadRejectionCode;
}

/** State of one selected file while the app uploads and reads it (since 3.61). */
export type FileUploadState = 'waiting' | 'uploading' | 'reading' | 'done' | 'failed';

/**
 * The state of one selected file (since 3.61, `fileStates`). `file` is the
 * `File` object from `filesSelected` (`FileUploadFile.file`): rows are
 * addressed by that object, never by name, so two files with the same name stay
 * apart.
 */
export interface FileUploadFileState {
  file: File;
  state: FileUploadState;
  /** 0…100 while `uploading` or `reading`: a progress bar in the row. Unset: no bar. */
  progress?: number;
  /** A short reason shown after the state word of a `failed` row („Datei beschädigt“). */
  message?: string;
}

/** Words of the states (`stateLabels`, since 3.61). */
export type FileUploadStateLabels = Record<FileUploadState, string>;

/** Messages of the rejections (`rejectionLabels`, since 3.61); `{max}` in `count` is `maxFiles`. */
export type FileUploadRejectionLabels = Record<FileUploadRejectionCode, string>;

/** English defaults of `stateLabels` (since 3.61). */
export const DEFAULT_FILE_UPLOAD_STATE_LABELS: FileUploadStateLabels = {
  waiting: 'Waiting',
  uploading: 'Uploading',
  reading: 'Reading',
  done: 'Done',
  failed: 'Failed',
};

/** English defaults of `rejectionLabels` (since 3.61). */
export const DEFAULT_FILE_UPLOAD_REJECTION_LABELS: FileUploadRejectionLabels = {
  type: 'This file type is not accepted.',
  size: 'This file is too large.',
  empty: 'This file is empty.',
  count: 'Too many files (at most {max}).',
};

/** `{name}` in a label is the file name; without it the name is appended (since 3.61). */
const withName = (label: string, name: string) => (label.includes('{name}') ? label.replace(/\{name\}/g, name) : `${label} ${name}`);

/** RFC 9110 `token` (lower-cased): one MIME type or subtype, without parameters. */
const MIME_PART = "[!#$%&'*+.^_`|~0-9a-z-]+";
const MIME_TOKEN = new RegExp(`^${MIME_PART}/${MIME_PART}$`);

/**
 * Whether `token` is an `accept` token the check knows: `.ext`, `type/subtype`
 * or `type/*`. A MIME type with parameters (`text/csv;charset=utf-8`) is not
 * one, as for Chromium's picker.
 */
function isAcceptToken(token: string): boolean {
  return (token.length > 1 && token.startsWith('.')) || MIME_TOKEN.test(token);
}

/** Whether `file` matches one `accept` token (lower-cased). The any-type wildcard matches every file. */
function matchesToken(file: File, token: string): boolean {
  if (token.startsWith('.')) return (file.name || '').toLowerCase().endsWith(token);
  const type = (file.type || '').toLowerCase();
  if (token === '*/*') return true;
  if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
  return type === token;
}

/**
 * File upload / dropzone component with drag & drop support.
 *
 * @example
 * ```html
 * <lc-file-upload
 *   accept=".pdf,.png,.jpg"
 *   [multiple]="true"
 *   [maxSizeBytes]="5242880"
 *   (filesSelected)="onFiles($event)"
 * ></lc-file-upload>
 * ```
 */
@Component({
  selector: 'lc-file-upload',
  standalone: true,
  // Since 3.63: a class on the host, so the picker takes no room also in prerendered HTML.
  host: { '[class.lc-file-upload--picker]': "variant() === 'picker'" },
  imports: [ButtonComponent, IconComponent, ProgressBarComponent],
  viewProviders: [ɵprovideKitIcons([ICON_FILE, ICON_X_MARK, ICON_CIRCLE_CHECK, ICON_ALERT_CIRCLE, ICON_ARROW_PATH, ICON_CLOUD_UPLOAD])],
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/**
 * File upload component with drag-and-drop support.
 *
 * Features:
 * - Drag-and-drop file dropzone with visual feedback
 * - Click-to-browse file selection
 * - File type and size validation, the same for picked and dropped files
 *   (since 3.24): type first (`accept`), then size (`maxSizeBytes`); a file
 *   that fails emits one `fileRejected` (`{ file, reason, code }`, `code`
 *   `'type'` or `'size'`), before `filesSelected`. The kit shows no rejection
 *   message: show your own, translated from `code`.
 * - Multi-file upload support. With `multiple=false` a new pick or drop
 *   replaces the selection with its first accepted file; if all its files
 *   are rejected, the selection is cleared and `filesSelected` emits `[]`.
 * - File list display with removal
 * - Sizes in the page's notation with `locale` (since 3.24, `'de-DE'`: "20,0 MB")
 * - Disabled state support
 * - Since 3.49: `variant="image"`, one image field: the current image
 *   (`imageSrc`) on a chosen ground (`imageBackground`), a choose / replace
 *   button and a remove button (`imageRemoved`); a rejected file is shown in
 *   place and announced. The kit never stores or uploads the file.
 * - Since 3.61: per-file states with progress, a count line and an overall bar
 *   (`fileStates`), a retry button on failed rows (`fileRetry`); opt-in
 *   rejection messages in the zone (`showRejections`, `rejectionLabels`),
 *   `maxFiles` and `rejectEmptyFiles`; `open()` for an own button;
 *   `showRestrictions=false` hides the accepted and max lines; `{name}` in
 *   `removeFileAriaLabel`.
 * - Since 3.63: `variant="picker"` draws no zone, hint, list, count or
 *   rejection list (no role, no tab stop, host `display: contents`): your own
 *   button calls `open()` in its click handler. The checks are the zone's; each
 *   pick stands alone (`filesSelected` carries only that pick's accepted files,
 *   `maxFiles` counts within the pick). Every rejection carries its localized
 *   `message`.
 *
 * @example
 * ```html
 * <lc-file-upload accept=".pdf,.jpg" [multiple]="true" [maxSizeBytes]="5242880" />
 * ```
 */
export class FileUploadComponent {
  /**
   * Accepted types, comma-separated, case-insensitive: extensions (`.csv`), MIME
   * types (`text/csv`), wildcards (`image/*`); `*\/*` accepts every type.
   * Since 3.24 checked for picked and dropped files alike; a file matching no token
   * is rejected with `code: 'type'`. Tokens that are neither, such as a MIME type
   * with parameters (`text/csv;charset=utf-8`), are ignored, as by the browser's
   * picker; none left = every type. Prefer extensions: systems report MIME types
   * differently (a CSV can arrive as `application/vnd.ms-excel`). In
   * `variant="image"` an empty `accept` means `image/*` (since 3.49).
   * @default ''
   */
  accept = input<string>('');

  /**
   * Allow multiple files. `false`: one file. A new pick or drop replaces the
   * selection with its first accepted file; if all its files are rejected (size
   * or type), the selection is cleared and `filesSelected` emits `[]`. `true`:
   * accepted files are added to the selection. Ignored in `variant="image"`
   * (since 3.49): one file, `filesSelected` emits `[file]`; a rejected file
   * keeps the image and emits no `filesSelected`.
   * @default false
   */
  multiple = input<boolean>(false);

  /**
   * Since 3.49: `'image'` shows one image field instead of the drop zone and
   * its list: a preview tile with the current image (`imageSrc`), a choose
   * button („Replace image“ once there is an image) and a remove button (only
   * with an image). A dropped or picked file is checked as in the drop zone and
   * emitted with `filesSelected` (`[file]`); the app shows it by setting
   * `imageSrc`. A rejected file is shown under the field and announced
   * (`typeRejectedLabel`, `sizeRejectedLabel`).
   *
   * `'picker'` (since 3.63): draws nothing but the hidden native input (no
   * zone, hint, list, count or rejection list; no role, no tab stop; the host
   * is `display: contents`, so it takes no room). Your own button calls
   * `open()` in its click handler, so the browser's user activation holds.
   * `accept`, `maxSizeBytes`, `maxFiles` (with `multiple`) and
   * `rejectEmptyFiles` check as in the zone, in the same order. Each pick
   * stands alone: `filesSelected` carries only that pick's accepted files (also
   * `[]` when all were rejected) and `maxFiles` counts within the pick. `hint`,
   * `fileStates`, `showRejections` and the list labels are not used; a
   * rejection's `message` gives its localized sentence.
   * @default 'dropzone'
   */
  readonly variant = input<FileUploadVariant>('dropzone');

  /**
   * The current image in `variant="image"` (since 3.49): a URL, an object URL
   * or a data URI. Empty: no image (the empty tile and „Choose image“). The kit
   * never stores or uploads; set it from `filesSelected` (e.g. an object URL)
   * and clear it on `imageRemoved`.
   * @default ''
   */
  readonly imageSrc = input<string>('');

  /**
   * Alt text of the preview image (since 3.49). Empty: decorative (`alt=""`),
   * as the field's buttons say what it holds.
   * @default ''
   */
  readonly imageAlt = input<string>('');

  /**
   * Ground of the preview (since 3.49), to judge the image on it: `surface`
   * (the page theme), `light`, `dark` (the dark rail, `--color-sidebar`, in
   * both themes) or `checkered` (transparency; the empty tile shows the
   * surface).
   * @default 'surface'
   */
  readonly imageBackground = input<FileUploadImageBackground>('surface');

  /**
   * Line under the field in `variant="image"` (since 3.49; the drop zone keeps
   * `hint`). With the accepted and max lines it describes the choose button.
   * Empty: no line.
   * @default ''
   */
  readonly imageHint = input<string>('');

  /**
   * Choose button without an image (since 3.49). German: „Bild auswählen“.
   * @default 'Choose image'
   */
  readonly chooseImageLabel = input<string>('Choose image');

  /**
   * Choose button with an image (since 3.49). German: „Bild ersetzen“.
   * @default 'Replace image'
   */
  readonly replaceImageLabel = input<string>('Replace image');

  /**
   * Remove button, shown with an image (since 3.49). German: „Bild entfernen“.
   * With several image fields on a page give each its own labels („Logo
   * entfernen“).
   * @default 'Remove image'
   */
  readonly removeImageLabel = input<string>('Remove image');

  /**
   * Text of the empty tile (since 3.49). German: „Kein Bild“.
   * @default 'No image'
   */
  readonly emptyImageLabel = input<string>('No image');

  /**
   * Shown under the image field and announced when a file of another type is
   * rejected (since 3.49). German: „Dieser Dateityp wird nicht akzeptiert.“
   * @default 'This file type is not accepted.'
   */
  readonly typeRejectedLabel = input<string>('This file type is not accepted.');

  /**
   * Shown under the image field and announced when a file is too large
   * (since 3.49), followed by `maxSizeLabel` and the size („This file is too
   * large. Max: 85.0 KB“). German: „Diese Datei ist zu groß.“
   * @default 'This file is too large.'
   */
  readonly sizeRejectedLabel = input<string>('This file is too large.');

  /**
   * Maximum file size in bytes. 0 for unlimited.
   * @default 0
   */
  maxSizeBytes = input<number>(0);

  /**
   * Whether the dropzone is disabled.
   * @default false
   */
  disabled = input<boolean>(false);

  /**
   * Hint text shown in the dropzone. The drop zone's accessible name is
   * `hint`, then the shown accepted and max lines, comma-separated (WCAG 2.5.3
   * Label in Name).
   * @default 'Drag & drop files here, or click to browse'
   */
  hint = input<string>('Drag & drop files here, or click to browse');

  /**
   * Prefix of the accepted file types line (`accept`). The shown line is part
   * of the drop zone's accessible name, after `hint`.
   * @default 'Accepted:'
   */
  acceptedLabel = input('Accepted:');

  /**
   * Prefix of the maximum file size line (`maxSizeBytes`). The shown line is
   * part of the drop zone's accessible name, after `hint`.
   * @default 'Max:'
   */
  maxSizeLabel = input('Max:');

  /**
   * Accessible name of a selected file's remove button, so each button in the
   * list has its own name. Since 3.61: `{name}` is replaced by the file name
   * („{name} entfernen“); without it the name is appended ("Remove file
   * bericht.csv").
   * @default 'Remove file'
   */
  removeFileAriaLabel = input('Remove file');

  /**
   * Per-file state and progress (since 3.61), addressed by the `File` object
   * from `filesSelected`. Each row then names its state in words
   * (`stateLabels`), shows a bar while `progress` is set and the file is
   * uploading or reading, and a retry button when it failed; a count line
   * (`fileCountLabel`, `failedCountLabel`) and an overall bar stand above the
   * list. A polite live region speaks state changes, never progress; the list
   * is `aria-busy` while a file uploads or is read. Empty: the list as before.
   * @default []
   */
  readonly fileStates = input<FileUploadFileState[]>([]);

  /**
   * Words of the states (since 3.61), merged over the English defaults
   * (`DEFAULT_FILE_UPLOAD_STATE_LABELS`). German: Wartet · Wird hochgeladen ·
   * Wird gelesen · Fertig · Fehlgeschlagen.
   * @default {}
   */
  readonly stateLabels = input<Partial<FileUploadStateLabels>>({});

  /**
   * Count line above the list with `fileStates` (since 3.61): `{done}` and
   * `{total}`. German: „{done} von {total} fertig“.
   * @default '{done} of {total} done'
   */
  readonly fileCountLabel = input('{done} of {total} done');

  /**
   * Added to the count line while a file failed (since 3.61): `{failed}`.
   * German: „{failed} fehlgeschlagen“.
   * @default '{failed} failed'
   */
  readonly failedCountLabel = input('{failed} failed');

  /**
   * Name of a failed row's retry button (since 3.61): `{name}` is the file name
   * (appended without it). German: „{name} erneut hochladen“.
   * @default 'Retry {name}'
   */
  readonly retryFileAriaLabel = input('Retry {name}');

  /**
   * Shows a message per rejected file under the drop zone (since 3.61): the
   * file name and its reason (`rejectionLabels`), announced politely and
   * replaced on the next selection. Off: nothing shown, as before (show your
   * own from `fileRejected`).
   * @default false
   */
  readonly showRejections = input<boolean>(false);

  /**
   * Messages of the rejections (since 3.61), merged over the English defaults
   * (`DEFAULT_FILE_UPLOAD_REJECTION_LABELS`); `{max}` in `count` is `maxFiles`.
   * German: „Dieser Dateityp wird nicht akzeptiert.“, „Diese Datei ist zu
   * groß.“, „Diese Datei ist leer.“, „Zu viele Dateien (höchstens {max}).“
   * @default {}
   */
  readonly rejectionLabels = input<Partial<FileUploadRejectionLabels>>({});

  /**
   * Most files in the selection with `multiple` (since 3.61): files beyond it,
   * those already selected included, are rejected with `code: 'count'`. `0`: no
   * limit. Ignored with `multiple=false`.
   * @default 0
   */
  readonly maxFiles = input<number>(0);

  /**
   * Rejects 0-byte files with `code: 'empty'` (since 3.61), checked after the
   * type and before the size. Off: an empty file is accepted, as before.
   * @default false
   */
  readonly rejectEmptyFiles = input<boolean>(false);

  /**
   * Shows the generated „Accepted:“ and „Max:“ lines (since 3.61). `false`
   * hides them in both variants and drops them from the zone's name, which is
   * then `hint` alone (say the restrictions there); `accept` and `maxSizeBytes`
   * are still checked and the native input keeps `accept`.
   * @default true
   */
  readonly showRestrictions = input<boolean>(true);


  /**
   * BCP 47 locale of the shown sizes (max line, drop zone name, file list):
   * `'de-DE'` gives "20,0 MB". Units stay B/KB/MB (1024 base). Empty keeps
   * the built-in notation ("20.0 MB"); an invalid locale falls back to it.
   * @default ''
   */
  locale = input<string>('');

  /**
   * Emitted with selected files after validation.
   */
  readonly filesSelected = output<FileUploadFile[]>();

  /**
   * Emitted once per rejected file, before `filesSelected`. `code`, in the
   * order of the checks: `'type'` (matches no `accept` token), `'empty'` (0
   * bytes, with `rejectEmptyFiles`, since 3.61), `'size'` (over `maxSizeBytes`)
   * or `'count'` (beyond `maxFiles`, since 3.61). `reason` is a fixed English
   * text; `message` (since 3.63) is the localized sentence from
   * `rejectionLabels`, or use `showRejections`.
   */
  readonly fileRejected = output<FileUploadRejection>();

  /**
   * The remove button of `variant="image"` was pressed (since 3.49): the app
   * clears `imageSrc`. The focus moves to the choose button.
   */
  readonly imageRemoved = output<void>();

  /** The retry button of a failed row was pressed (since 3.61): upload that file again. */
  readonly fileRetry = output<FileUploadFile>();

  /** Since 3.63: set on destroy; a `change` from a chooser still open is ignored then. */
  private destroyed = false;

  protected isDragOver = signal(false);
  protected selectedFiles = signal<FileUploadFile[]>([]);

  /** Since 3.61: the messages of the last selection's rejections (`showRejections`). */
  protected readonly rejections = signal<string[]>([]);

  /** Since 3.61: the live region's text: the last state changes, never progress. */
  protected readonly statusText = signal('');

  /** Since 3.61: `fileStates` by `File` object. */
  private readonly stateMap = computed(() => new Map(this.fileStates().map((entry) => [entry.file, entry])));

  /** Since 3.61: the words of the states. */
  protected readonly stateWords = computed<FileUploadStateLabels>(() => ({ ...DEFAULT_FILE_UPLOAD_STATE_LABELS, ...this.stateLabels() }));

  /** Since 3.61: the state of a selected file (undefined: none given). */
  protected stateFor(f: FileUploadFile): FileUploadFileState | undefined {
    return this.stateMap().get(f.file);
  }

  /** Since 3.61: whether a selected file has a state (count line, overall bar). */
  protected readonly hasStates = computed(() => {
    const map = this.stateMap();
    return this.selectedFiles().some((f) => map.has(f.file));
  });

  /** Since 3.61: the count line: done of total, and the failed files. */
  protected readonly countText = computed(() => {
    const files = this.selectedFiles();
    const map = this.stateMap();
    const done = files.filter((f) => map.get(f.file)?.state === 'done').length;
    const failed = files.filter((f) => map.get(f.file)?.state === 'failed').length;
    const line = this.fileCountLabel().replace(/\{done\}/g, String(done)).replace(/\{total\}/g, String(files.length));
    return failed ? `${line}, ${this.failedCountLabel().replace(/\{failed\}/g, String(failed))}` : line;
  });

  /** Since 3.61: the overall bar: done and failed files count whole, a running file by its progress. */
  protected readonly overallProgress = computed(() => {
    const files = this.selectedFiles();
    if (!files.length) return 0;
    const map = this.stateMap();
    const sum = files.reduce((total, f) => {
      const entry = map.get(f.file);
      if (!entry || entry.state === 'waiting') return total;
      if (entry.state === 'done' || entry.state === 'failed') return total + 100;
      return total + this.percent(entry.progress);
    }, 0);
    return Math.round(sum / files.length);
  });

  /** Since 3.61: a file uploads or is read: the list is `aria-busy`. */
  protected readonly busy = computed(() => {
    const map = this.stateMap();
    return this.selectedFiles().some((f) => {
      const state = map.get(f.file)?.state;
      return state === 'uploading' || state === 'reading';
    });
  });

  /** Since 3.61: whether a row shows its own bar (progress given while uploading or reading). */
  protected showsProgress(entry: FileUploadFileState | undefined): boolean {
    return !!entry && entry.progress != null && (entry.state === 'uploading' || entry.state === 'reading');
  }

  /** Since 3.61: progress clamped to 0…100. */
  protected percent(progress: number | undefined): number {
    const value = Number(progress);
    return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  }

  /** Since 3.61: „45 %“ in `locale` (English without one). */
  protected percentText(progress: number | undefined): string {
    const value = this.percent(progress) / 100;
    try {
      return new Intl.NumberFormat(this.locale() || 'en', { style: 'percent', maximumFractionDigits: 0 }).format(value);
    } catch {
      return `${Math.round(value * 100)}%`;
    }
  }

  /** The remove button's name: `{name}` replaced, else the name appended (since 3.61). */
  protected removeLabel(f: FileUploadFile): string {
    return withName(this.removeFileAriaLabel(), f.name);
  }

  /** The retry button's name (since 3.61). */
  protected retryLabel(f: FileUploadFile): string {
    return withName(this.retryFileAriaLabel(), f.name);
  }

  /** The text of one rejection (since 3.61): „bericht.exe: Dieser Dateityp wird nicht akzeptiert.“ */
  private rejectionText(rejection: FileUploadRejection): string {
    return `${rejection.file.name}: ${this.rejectionMessage(rejection.code)}`;
  }

  /** The localized sentence of a rejection (since 3.63): the label over the English default, `{max}` filled. */
  private rejectionMessage(code: FileUploadRejectionCode): string {
    const label = { ...DEFAULT_FILE_UPLOAD_REJECTION_LABELS, ...this.rejectionLabels() }[code];
    return label.replace(/\{max\}/g, String(this.maxFiles()));
  }

  /**
   * Opens the file picker like a click on the drop zone (since 3.61): the
   * native input's `click()` in the same task, so the browser's user activation
   * holds; call it from your own button's click handler
   * (`(click)="upload.open()"`). Nothing while `disabled`.
   */
  open(): void {
    this.openFilePicker();
  }

  protected readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private readonly chooseRef = viewChild('choose', { read: ElementRef });

  /** Since 3.49: ids of the image field's lines, taken once per instance. */
  protected readonly ids = (() => {
    const uid = `lc-file-upload-${nextUniqueId++}`;
    return { hint: `${uid}-hint`, accept: `${uid}-accept`, max: `${uid}-max`, error: `${uid}-error` };
  })();

  /** Since 3.49: the native input's `accept`: `image/*` in the image field when `accept` is empty. */
  protected readonly effectiveAccept = computed(() =>
    this.variant() === 'image' && !(this.accept() || '').trim() ? 'image/*' : this.accept(),
  );

  /** Since 3.49: the shown rejection of the image field (`null`: none). */
  protected readonly imageError = signal<FileUploadRejectionCode | null>(null);
  private errorTimer: ReturnType<typeof setTimeout> | undefined;

  /** Since 3.49: its text: the type text, or the size text with the max line. */
  protected readonly imageErrorText = computed(() => {
    const code = this.imageError();
    if (code === 'type') return this.typeRejectedLabel();
    if (code === 'size') return `${this.sizeRejectedLabel()} ${this.maxSizeLabel()} ${this.formatSize(this.maxSizeBytes())}`;
    if (code === 'empty') return { ...DEFAULT_FILE_UPLOAD_REJECTION_LABELS, ...this.rejectionLabels() }.empty;
    return '';
  });

  /** Since 3.49: a preview that failed to load shows the tile's ground (reset with each `imageSrc`). */
  protected readonly imageFailed = linkedSignal({ source: this.imageSrc, computation: () => false });

  /** Since 3.49: the choose button is described by the shown lines and the rejection. */
  protected readonly chooseDescribedBy = computed(() =>
    [
      this.imageHint() ? this.ids.hint : '',
      this.showRestrictions() && this.accept() ? this.ids.accept : '',
      this.showRestrictions() && this.maxSizeBytes() > 0 ? this.ids.max : '',
      this.ids.error,
    ]
      .filter(Boolean)
      .join(' '),
  );

  /** Since 3.49: the preview tile's classes; `light` and `dark` set a theme scope on it. */
  protected readonly tileClasses = computed(() => {
    const ground = this.imageBackground();
    return [
      'file-upload-image__tile',
      `file-upload-image__tile--${ground}`,
      ground === 'dark' ? 'lc-theme-dark' : ground === 'light' ? 'lc-theme-light' : '',
      this.imageSrc() ? '' : 'file-upload-image__tile--empty',
      this.isDragOver() ? 'file-upload-image__tile--drag-over' : '',
    ]
      .filter(Boolean)
      .join(' ');
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      clearTimeout(this.errorTimer);
    });
    // Since 3.61: one polite message per file and state change, joined when
    // several change at once; progress alone says nothing. A file that first
    // appears as `waiting` has not changed yet.
    const last = new Map<File, FileUploadState>();
    effect(() => {
      const states = this.fileStates();
      untracked(() => {
        const words = this.stateWords();
        const lines: string[] = [];
        for (const entry of states) {
          const before = last.get(entry.file);
          if (before === entry.state || (before === undefined && entry.state === 'waiting')) continue;
          const word = words[entry.state] ?? entry.state;
          lines.push(`${entry.file.name}: ${word}${entry.state === 'failed' && entry.message ? `: ${entry.message}` : ''}`);
        }
        last.clear();
        for (const entry of states) last.set(entry.file, entry.state);
        if (lines.length) this.statusText.set(lines.join('. '));
      });
    });
  }

  protected dropzoneClasses = computed(() => {
    return [
      'file-upload',
      this.isDragOver() ? 'file-upload--drag-over' : '',
      this.disabled() ? 'file-upload--disabled' : '',
    ]
      .filter(Boolean)
      .join(' ');
  });

  /**
   * Name of the drop zone (WCAG 2.5.3 Label in Name): `hint`, then the accepted
   * and max lines it shows, comma-separated.
   */
  protected readonly dropzoneAriaLabel = computed(() =>
    [
      this.hint(),
      this.showRestrictions() && this.accept() ? `${this.acceptedLabel()} ${this.accept()}` : '',
      this.showRestrictions() && this.maxSizeBytes() > 0 ? `${this.maxSizeLabel()} ${this.formatSize(this.maxSizeBytes())}` : '',
    ]
      .filter(Boolean)
      .join(', '),
  );

  /**
   * The size notation of `locale` (since 3.24): whole bytes, KB/MB to one
   * decimal. Null keeps the built-in `toFixed` notation (no or an invalid
   * locale).
   */
  private readonly sizeFormats = computed(() => {
    const locale = this.locale();
    if (!locale) return null;
    try {
      return {
        whole: new Intl.NumberFormat(locale, { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
        tenths: new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      };
    } catch {
      return null;
    }
  });

  /**
   * The `accept` tokens the check knows, lower-cased; empty = every type
   * (since 3.49: `image/*` in the image field).
   */
  private readonly acceptTokens = computed(() =>
    // `|| ''`: an untyped template may bind null, as it could before 3.24.
    (this.effectiveAccept() || '')
      .split(',')
      .map((token) => token.trim().toLowerCase())
      .filter(isAcceptToken),
  );

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.disabled()) {
      this.isDragOver.set(true);
    }
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver.set(false);
    if (this.disabled() || !event.dataTransfer?.files.length) return;
    this.processFiles(event.dataTransfer.files);
  }

  protected onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    // Since 3.63: a chooser still open when the host is destroyed reports nothing.
    if (this.destroyed) return;
    if (input.files?.length) {
      this.processFiles(input.files);
    }
    // Reset so the same file can be re-selected
    input.value = '';
  }

  protected openFilePicker(): void {
    if (!this.disabled()) {
      this.fileInputRef()?.nativeElement.click();
    }
  }

  /**
   * Enter or Space on the zone (since 3.25.2): no page scroll on Space, one
   * open per press (auto-repeat ignored).
   */
  protected onKeyActivate(event: Event): void {
    event.preventDefault();
    if (!(event as KeyboardEvent).repeat) {
      this.openFilePicker();
    }
  }

  /** Removes one row; by its object (since 3.61), so equal names stay apart. */
  protected removeFile(file: FileUploadFile): void {
    this.selectedFiles.update((files) => files.filter((f) => f !== file));
    this.filesSelected.emit(this.selectedFiles());
  }

  /** Since 3.61: retry on a failed row. */
  protected retryFile(file: FileUploadFile): void {
    if (!this.disabled()) this.fileRetry.emit(file);
  }

  /**
   * Since 3.49: remove in the image field. The focus moves to the choose button
   * first (the same element with or without an image), as the remove button
   * goes once the app clears `imageSrc`.
   */
  protected removeImage(): void {
    this.showImageError(null);
    (this.chooseRef()?.nativeElement as HTMLElement | undefined)?.querySelector('button')?.focus();
    this.imageRemoved.emit();
  }

  /**
   * Since 3.49: shows (or clears) the image field's rejection. The same
   * rejection again is cleared and set one frame later, so the alert is
   * announced again.
   */
  private showImageError(code: FileUploadRejectionCode | null): void {
    clearTimeout(this.errorTimer);
    if (code && this.imageError() === code) {
      this.imageError.set(null);
      this.errorTimer = setTimeout(() => this.imageError.set(code), 16);
    } else {
      this.imageError.set(code);
    }
  }

  /** Since 3.49: one file in the image field: rejected (shown, image kept) or emitted as `[file]`. */
  private processImage(file: File): void {
    const rejection = this.rejectionOf(file);
    if (rejection) {
      this.fileRejected.emit(rejection);
      this.showImageError(rejection.code);
      return;
    }
    this.showImageError(null);
    this.filesSelected.emit([{ file, name: file.name, size: file.size, type: file.type }]);
  }

  protected formatSize(bytes: number): string {
    const formats = this.sizeFormats();
    if (formats) {
      if (bytes < 1024) return `${formats.whole.format(bytes)} B`;
      if (bytes < 1024 * 1024) return `${formats.tenths.format(bytes / 1024)} KB`;
      return `${formats.tenths.format(bytes / (1024 * 1024))} MB`;
    }
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  /** Why `file` is rejected: type first, then size; null when it is accepted. Since 3.63: with its `message`. */
  private rejectionOf(file: File): FileUploadRejection | null {
    const tokens = this.acceptTokens();
    if (tokens.length && !tokens.some((token) => matchesToken(file, token))) {
      return this.rejection(file, 'File type not accepted', 'type');
    }
    if (this.rejectEmptyFiles() && file.size === 0) {
      return this.rejection(file, 'File is empty', 'empty');
    }
    if (this.maxSizeBytes() > 0 && file.size > this.maxSizeBytes()) {
      return this.rejection(file, 'File too large', 'size');
    }
    return null;
  }

  private rejection(file: File, reason: string, code: FileUploadRejectionCode): FileUploadRejection {
    return { file, reason, code, message: this.rejectionMessage(code) };
  }

  private processFiles(fileList: FileList): void {
    const files = Array.from(fileList);
    if (this.variant() === 'image') {
      this.processImage(files[0]);
      return;
    }
    const accepted: FileUploadFile[] = [];
    const rejected: string[] = [];
    // Since 3.63: the picker keeps no selection; each pick stands alone.
    const picker = this.variant() === 'picker';
    // Since 3.61: `maxFiles` counts the selection and this pick (with `multiple` only).
    const limit = this.multiple() ? Math.max(0, Math.floor(Number(this.maxFiles()) || 0)) : 0;
    let count = picker ? 0 : this.selectedFiles().length;
    for (const file of files) {
      let rejection = this.rejectionOf(file);
      if (!rejection && limit > 0 && count >= limit) rejection = this.rejection(file, 'Too many files', 'count');
      if (rejection) {
        this.fileRejected.emit(rejection);
        rejected.push(this.rejectionText(rejection));
        continue;
      }
      count++;
      accepted.push({
        file,
        name: file.name,
        size: file.size,
        type: file.type,
      });
    }

    if (picker) {
      this.filesSelected.emit(this.multiple() ? accepted : accepted.slice(0, 1));
      return;
    }

    // Since 3.61: the zone's messages belong to this selection (shown with
    // `showRejections`).
    this.rejections.set(rejected);
    if (this.multiple()) {
      this.selectedFiles.update((prev) => [...prev, ...accepted]);
    } else {
      this.selectedFiles.set(accepted.slice(0, 1));
    }

    this.filesSelected.emit(this.selectedFiles());
  }
}
