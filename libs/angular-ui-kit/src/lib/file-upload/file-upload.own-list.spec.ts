import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { FileUploadComponent, FileUploadFile, FileUploadFileState, FileUploadVariant } from './file-upload.component';
import { valuesOf } from '../../testing/css-rules';

/**
 * 4.1: `reset()` empties the field, `showList` leaves the list to the page,
 * `acceptedText` and `maxSizeText` are the lines about types and size in the
 * page's words, and three hooks set the look of the drop zone at rest.
 */
@Component({
  imports: [FileUploadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="t-outside">Send</button>
    <lc-file-upload
      #upload
      [variant]="variant()"
      [accept]="accept()"
      [maxSizeBytes]="maxSizeBytes()"
      [acceptedText]="acceptedText()"
      [maxSizeText]="maxSizeText()"
      [showRestrictions]="showRestrictions()"
      [showList]="showList()"
      [multiple]="true"
      [showRejections]="true"
      [fileStates]="states()"
      hint="Add plans"
      imageHint="Shown on every invoice."
      (filesSelect)="take($event)"
      (fileReject)="refused.push($event.file.name)"
    />
  `,
})
class HostComponent {
  readonly upload = viewChild.required<FileUploadComponent>('upload');
  readonly variant = signal<FileUploadVariant>('dropzone');
  readonly accept = signal('.pdf');
  readonly maxSizeBytes = signal(0);
  readonly acceptedText = signal('');
  readonly maxSizeText = signal('');
  readonly showRestrictions = signal(true);
  readonly showList = signal(true);
  readonly states = signal<FileUploadFileState[]>([]);
  readonly selected: FileUploadFile[][] = [];
  readonly refused: string[] = [];
  /** A page that keeps the files itself empties the field after every selection. */
  keepsThem = false;

  take(files: FileUploadFile[]): void {
    this.selected.push(files);
    if (this.keepsThem) this.upload().reset();
  }
}

/** A file of `size` bytes without allocating them. */
function file(name: string, size = 10, type = 'application/pdf'): File {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
}

let fixture: ComponentFixture<HostComponent>;
let host: HostComponent;
const root = (): HTMLElement => fixture.nativeElement;
const one = <T extends HTMLElement>(selector: string) => root().querySelector<T>(selector) as T;
const texts = (selector: string) => Array.from(root().querySelectorAll(selector)).map((el) => el.textContent?.trim());
const native = () => one<HTMLInputElement>('input[type="file"]');

function pick(...files: File[]): void {
  Object.defineProperty(native(), 'files', { value: files, configurable: true });
  native().dispatchEvent(new Event('change'));
  fixture.detectChanges();
}
function reset(): void {
  host.upload().reset();
  fixture.detectChanges();
}
const names = () => host.selected.map((files) => files.map((f) => f.name));

beforeEach(async () => {
  await TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideHttpClient(withXhr())] }).compileComponents();
  fixture = TestBed.createComponent(HostComponent);
  host = fixture.componentInstance;
  document.body.appendChild(fixture.nativeElement);
  fixture.detectChanges();
});
afterEach(() => fixture.nativeElement.remove());

describe('lc-file-upload reset() (4.1)', () => {
  it('empties the list and the messages, tells nobody, and takes the same file again', () => {
    const plan = file('plan.pdf');
    pick(plan, file('notes.txt', 10, 'text/plain'));
    expect(texts('.file-upload__file-name')).toEqual(['plan.pdf']);
    expect(texts('.file-upload__rejection')).toEqual(['notes.txt: This file type is not accepted.']);

    reset();
    expect([texts('.file-upload__file-name'), texts('.file-upload__rejection')]).toEqual([[], []]);
    expect(root().querySelector('.file-upload__list')).toBeNull();
    expect([names(), host.refused]).toEqual([[['plan.pdf']], ['notes.txt']]);

    pick(plan);
    expect(names()).toEqual([['plan.pdf'], ['plan.pdf']]);
  });

  it('called in the handler of filesSelect, keeps the messages of that selection', () => {
    host.keepsThem = true;
    pick(file('plan.pdf'), file('notes.txt', 10, 'text/plain'));
    expect([names(), texts('.file-upload__file-name')]).toEqual([[['plan.pdf']], []]);
    expect(texts('.file-upload__rejection')).toEqual(['notes.txt: This file type is not accepted.']);

    pick(file('roof.pdf'));
    expect([names(), texts('.file-upload__rejection')]).toEqual([[['plan.pdf'], ['roof.pdf']], []]);
  });

  it('empties the native input, so the browser reports the same file once more', () => {
    const values: string[] = [];
    Object.defineProperty(native(), 'value', { configurable: true, get: () => 'C:\\fakepath\\plan.pdf', set: (value: string) => values.push(value) });
    reset();
    expect(values).toEqual(['']);
  });

  it('moves a focus in the list to the drop zone, and leaves one outside it where it is', () => {
    pick(file('plan.pdf'));
    one<HTMLButtonElement>('.file-upload__file-remove').focus();
    reset();
    expect(document.activeElement).toBe(one('.file-upload'));

    pick(file('plan.pdf'));
    one('.t-outside').focus();
    reset();
    expect(document.activeElement).toBe(one('.t-outside'));
  });

  it('empties the spoken line about the states; the states stay the page\'s', async () => {
    const plan = file('plan.pdf');
    pick(plan);
    host.states.set([{ file: plan, state: 'done' }]);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(texts('.file-upload__status')).toEqual(['plan.pdf: Done']);
    reset();
    expect(texts('.file-upload__status')).toEqual(['']);
    expect(host.states().length).toBe(1);
  });

  it('takes the message of a refused picture away', () => {
    host.variant.set('image');
    fixture.detectChanges();
    pick(file('logo.pdf.zip', 10, 'application/zip'));
    expect(one('.file-upload-image__error').textContent).toBe('This file type is not accepted.');
    reset();
    expect(one('.file-upload-image__error').textContent).toBe('');
  });

  it('has nothing to empty in the picker, and does not fail there', () => {
    host.variant.set('picker');
    fixture.detectChanges();
    pick(file('plan.pdf'));
    expect(() => reset()).not.toThrow();
    expect(names()).toEqual([['plan.pdf']]);
  });
});

describe('lc-file-upload showList (4.1)', () => {
  it('off, shows no list, count or bar; the selection, the checks and the messages stay', () => {
    host.showList.set(false);
    const plan = file('plan.pdf');
    pick(plan, file('notes.txt', 10, 'text/plain'));
    host.states.set([{ file: plan, state: 'uploading', progress: 40 }]);
    fixture.detectChanges();
    expect(root().querySelector('.file-upload__list, .file-upload__count, .file-upload__overall')).toBeNull();
    expect(texts('.file-upload__rejection')).toEqual(['notes.txt: This file type is not accepted.']);
    expect(root().querySelector('.file-upload__status')).toBeTruthy();

    host.showList.set(true);
    fixture.detectChanges();
    expect(texts('.file-upload__count')).toEqual(['0 of 1 done']);
  });

  it('off, adds the selection up until reset()', () => {
    host.showList.set(false);
    fixture.detectChanges();
    pick(file('a.pdf'));
    pick(file('b.pdf'));
    reset();
    pick(file('c.pdf'));
    expect(names()).toEqual([['a.pdf'], ['a.pdf', 'b.pdf'], ['c.pdf']]);
  });
});

describe('lc-file-upload acceptedText and maxSizeText (4.1)', () => {
  const lines = () => Array.from(root().querySelectorAll('.file-upload__accept')).map((el) => el.textContent);

  it('unset: label and value, letter by letter as in 4.0', () => {
    host.maxSizeBytes.set(10485760);
    fixture.detectChanges();
    expect(lines()).toEqual(['Accepted: .pdf', 'Max: 10.0 MB']);
    expect(one('.file-upload').getAttribute('aria-label')).toBe('Add plans, Accepted: .pdf, Max: 10.0 MB');
    expect(one('.file-upload__content').textContent).toBe('Add plans Accepted: .pdf Max: 10.0 MB');
  });

  it('set: your words in the zone and in its name, also without a value to check', () => {
    host.maxSizeBytes.set(10485760);
    host.acceptedText.set('PDF or image');
    host.maxSizeText.set('Up to 10 MB each');
    fixture.detectChanges();
    expect(lines()).toEqual(['PDF or image', 'Up to 10 MB each']);
    expect(one('.file-upload').getAttribute('aria-label')).toBe('Add plans, PDF or image, Up to 10 MB each');

    host.accept.set('');
    host.maxSizeBytes.set(0);
    fixture.detectChanges();
    expect(lines()).toEqual(['PDF or image', 'Up to 10 MB each']);

    host.showRestrictions.set(false);
    fixture.detectChanges();
    expect(lines()).toEqual([]);
    expect(one('.file-upload').getAttribute('aria-label')).toBe('Add plans');
  });

  it('set: below the image field, in the description of its button and in the message about the size', () => {
    host.variant.set('image');
    host.accept.set('');
    host.maxSizeBytes.set(1000);
    host.acceptedText.set('SVG or PNG');
    host.maxSizeText.set('Up to 1 KB');
    fixture.detectChanges();
    const described = () => (one('.file-upload-image button').getAttribute('aria-describedby') ?? '').split(' ').map((id) => root().querySelector(`[id="${id}"]`)?.textContent);
    expect(lines()).toEqual(['SVG or PNG', 'Up to 1 KB']);
    expect(described()).toEqual(['Shown on every invoice.', 'SVG or PNG', 'Up to 1 KB', '']);

    pick(file('logo.png', 2000, 'image/png'));
    expect(described().at(-1)).toBe('This file is too large. Up to 1 KB');
    host.maxSizeText.set('');
    fixture.detectChanges();
    expect(described().at(-1)).toBe('This file is too large. Max: 1,000 B');
  });
});

describe('lc-file-upload hooks of the drop zone (4.1)', () => {
  const sheet = 'file-upload/file-upload.component.scss';

  it('are read with the look of 4.0 behind them', () => {
    expect(valuesOf(sheet, '.file-upload')).toMatchObject({
      border: '1px dashed var(--lc-file-upload-border, var(--lc-field-line))',
      'background-color': 'var(--lc-file-upload-bg, var(--lc-field))',
    });
    expect(valuesOf(sheet, '.file-upload__hint')).toMatchObject({ 'font-weight': 'var(--lc-file-upload-hint-weight, var(--lc-font-weight-medium))' });
  });

  it('are the look at rest only: hovered, dragged over and disabled the zone looks as before', () => {
    expect(valuesOf(sheet, '.file-upload:hover:not(.file-upload--disabled)')).toMatchObject({ 'border-color': 'var(--lc-mark)', 'background-color': 'var(--lc-hover)' });
    expect(valuesOf(sheet, '.file-upload--drag-over')).toMatchObject({ 'border-color': 'var(--lc-mark)', 'background-color': 'var(--lc-selected)' });
    expect(valuesOf(sheet, '.file-upload--disabled')).toMatchObject({ 'border-color': 'var(--lc-hairline)', 'background-color': 'var(--lc-sunken)' });
  });
});
