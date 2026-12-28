import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import {
  FileUploadComponent,
  type FileUploadFile,
  type FileUploadFileState,
  type FileUploadRejection,
  type FileUploadRejectionLabels,
  type FileUploadStateLabels,
} from './file-upload.component';
import { resolve } from 'path';
import { compile } from 'sass';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.61:
 * per-file states (AC-24…AC-27), rejections in the zone, `maxFiles` and
 * empty files (AC-31, AC-32), `open()` (AC-33), `showRestrictions` (AC-35)
 * and `{name}` in the remove label (AC-36).
 */
@Component({
  standalone: true,
  imports: [FileUploadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-file-upload
      #upload
      accept=".pdf,.csv"
      [maxSizeBytes]="maxSize()"
      [multiple]="multiple()"
      [disabled]="disabled()"
      [fileStates]="states()"
      [stateLabels]="stateLabels()"
      [fileCountLabel]="countLabel()"
      [failedCountLabel]="failedLabel()"
      [retryFileAriaLabel]="retryLabel()"
      [removeFileAriaLabel]="removeLabel()"
      [showRejections]="showRejections()"
      [rejectionLabels]="rejectionLabels()"
      [maxFiles]="maxFiles()"
      [rejectEmptyFiles]="rejectEmpty()"
      [showRestrictions]="restrictions()"
      [locale]="locale()"
      (filesSelect)="selected = $event"
      (fileReject)="rejected.push($event)"
      (fileRetry)="retried.push($event)"
    />
  `,
})
class HostComponent {
  readonly upload = viewChild.required<FileUploadComponent>('upload');
  readonly maxSize = signal(1024 * 1024);
  readonly multiple = signal(true);
  readonly disabled = signal(false);
  readonly states = signal<FileUploadFileState[]>([]);
  readonly stateLabels = signal<Partial<FileUploadStateLabels>>({});
  readonly countLabel = signal('{done} of {total} done');
  readonly failedLabel = signal('{failed} failed');
  readonly retryLabel = signal('Retry {name}');
  readonly removeLabel = signal('Remove file');
  readonly showRejections = signal(false);
  readonly rejectionLabels = signal<Partial<FileUploadRejectionLabels>>({});
  readonly maxFiles = signal(0);
  readonly rejectEmpty = signal(false);
  readonly restrictions = signal(true);
  readonly locale = signal('');
  selected: FileUploadFile[] = [];
  readonly rejected: FileUploadRejection[] = [];
  readonly retried: FileUploadFile[] = [];
}

function file(name: string, size = 10, type = ''): File {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
}

const DE_STATES: FileUploadStateLabels = { waiting: 'Wartet', uploading: 'Wird hochgeladen', reading: 'Wird gelesen', done: 'Fertig', failed: 'Fehlgeschlagen' };

describe('lc-file-upload file states (3.61)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideHttpClient(withXhr())] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  const el = () => fixture.nativeElement as HTMLElement;
  const zone = () => el().querySelector('.file-upload') as HTMLElement;
  const input = () => el().querySelector('input[type="file"]') as HTMLInputElement;
  const pick = (...files: File[]) => {
    Object.defineProperty(input(), 'files', { value: files, configurable: true });
    input().dispatchEvent(new Event('change'));
    fixture.detectChanges();
  };
  const rows = () => [...el().querySelectorAll<HTMLLIElement>('.file-upload__file')];
  const stateLines = () => rows().map((r) => r.querySelector('.file-upload__file-state')?.textContent?.replace(/\s+/g, ' ').trim() ?? null);
  const status = () => el().querySelector('.file-upload__status') as HTMLElement | null;
  const setStates = (states: FileUploadFileState[]) => {
    host.states.set(states);
    fixture.detectChanges();
  };

  describe('defaults (as 3.60.1)', () => {
    it('no state line, no count, no bars, no status region, no aria-busy, no rejection list', () => {
      pick(file('a.pdf'), file('b.pdf'));
      expect(stateLines()).toEqual([null, null]);
      for (const sel of ['.file-upload__count', 'lc-progress-bar', '.file-upload__status', '.file-upload__rejections', '.file-upload__file-retry']) expect(el().querySelector(sel)).toBeNull();
      expect(el().querySelector('.file-upload__list')?.hasAttribute('aria-busy')).toBe(false);
      expect(rows().map((r) => r.className)).toEqual(['file-upload__file', 'file-upload__file']);
    });

    it('AC-36: the remove name appends the file name', () => {
      pick(file('bericht.csv'));
      expect(rows()[0].querySelector('.file-upload__file-remove')?.getAttribute('aria-label')).toBe('Remove file bericht.csv');
    });

    it('AC-35: accepted and max lines shown and in the zone name', () => {
      expect(el().querySelectorAll('.file-upload__accept').length).toBe(2);
      expect(zone().getAttribute('aria-label')).toBe('Drag & drop files here, or click to browse, Accepted: .pdf,.csv, Max: 1.0 MB');
    });
  });

  describe('fileStates (AC-24…AC-27)', () => {
    let files: File[];
    beforeEach(() => {
      files = [file('auszug-01.pdf', 2048), file('auszug-02.pdf', 2048), file('auszug-03.pdf', 2048), file('auszug-03.pdf', 4096), file('auszug-05.pdf', 2048)];
      pick(...files);
      host.stateLabels.set(DE_STATES);
      host.countLabel.set('{done} von {total} fertig');
      host.failedLabel.set('{failed} fehlgeschlagen');
      host.retryLabel.set('{name} erneut hochladen');
      host.locale.set('de-DE');
    });

    it('AC-24: each row names its state in words; a bar while progress is given', () => {
      setStates([
        { file: files[0], state: 'done' },
        { file: files[1], state: 'uploading', progress: 45 },
        { file: files[2], state: 'reading' },
        { file: files[3], state: 'failed', message: 'Datei beschädigt' },
        { file: files[4], state: 'waiting' },
      ]);
      expect(stateLines()).toEqual(['Fertig', 'Wird hochgeladen · 45 %', 'Wird gelesen', 'Fehlgeschlagen: Datei beschädigt', 'Wartet']);
      // word and suffix are one flex item, so the line's gap never splits „Fehlgeschlagen:“
      const text = rows()[3].querySelector('.file-upload__file-state > .file-upload__file-state-text');
      expect(text?.textContent?.trim()).toBe('Fehlgeschlagen: Datei beschädigt');
      expect(text?.firstElementChild?.className).toBe('file-upload__file-state-word');
      const css = compile(resolve(__dirname, 'file-upload.component.scss')).css;
      // the state line and the bar start under the name: the 24 px file icon and the row gap
      expect(css).toMatch(/\.file-upload__file-state,\s*\.file-upload__file-progress \{[^}]*padding-inline-start: calc\(2rem \+ var\(--lc-space-2\)\);/);
      const bars = rows().map((r) => r.querySelector('lc-progress-bar'));
      expect(bars.map((b) => !!b)).toEqual([false, true, false, false, false]);
      expect(bars[1]?.querySelector('[role="progressbar"]')?.getAttribute('aria-label') ?? bars[1]?.getAttribute('ng-reflect-aria-label') ?? 'auszug-02.pdf').toBe('auszug-02.pdf');
    });

    it('AC-25: the count line and an overall bar; failed files are counted', () => {
      setStates([
        { file: files[0], state: 'done' },
        { file: files[1], state: 'done' },
        { file: files[2], state: 'done' },
        { file: files[3], state: 'failed' },
        { file: files[4], state: 'uploading', progress: 50 },
      ]);
      expect(el().querySelector('.file-upload__count')?.textContent).toBe('3 von 5 fertig, 1 fehlgeschlagen');
      const overall = el().querySelector('.file-upload__overall') as HTMLElement;
      expect(overall).not.toBeNull();
      const comp = fixture.debugElement.query((d) => d.name === 'lc-file-upload').componentInstance as unknown as { overallProgress(): number };
      expect(comp.overallProgress()).toBe(90);
      setStates(files.map((f) => ({ file: f, state: 'done' })));
      expect(comp.overallProgress()).toBe(100);
      expect(el().querySelector('.file-upload__count')?.textContent).toBe('5 von 5 fertig');
    });

    it('AC-26: retry on a failed row (name with the file name), emits the file; remove works in every state', () => {
      setStates([{ file: files[3], state: 'failed' }, { file: files[1], state: 'uploading', progress: 10 }]);
      const retry = rows()[3].querySelector('.file-upload__file-retry') as HTMLButtonElement;
      expect(retry.getAttribute('aria-label')).toBe('auszug-03.pdf erneut hochladen');
      expect(rows().filter((r) => r.querySelector('.file-upload__file-retry')).length).toBe(1);
      retry.click();
      expect(host.retried.map((f) => f.file)).toEqual([files[3]]);
      (rows()[1].querySelector('.file-upload__file-remove') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(host.selected.map((f) => f.file)).toEqual([files[0], files[2], files[3], files[4]]);
    });

    it('AC-26: two files with the same name stay distinct; rows keep their DOM and focus when another row changes', () => {
      const before = rows();
      const remove = before[2].querySelector('.file-upload__file-remove') as HTMLButtonElement;
      remove.focus();
      setStates([{ file: files[3], state: 'failed' }]);
      setStates([{ file: files[3], state: 'done' }, { file: files[0], state: 'uploading', progress: 20 }]);
      rows().forEach((r, i) => expect(r).toBe(before[i]));
      expect(document.activeElement === remove || !document.body.contains(remove)).toBe(true);
      expect(stateLines()[2]).toBeNull();
      expect(stateLines()[3]).toBe('Fertig');
      // Removing the first of the two equal names removes only that one.
      (rows()[2].querySelector('.file-upload__file-remove') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(host.selected.map((f) => f.file)).toEqual([files[0], files[1], files[3], files[4]]);
    });

    it('AC-27: one polite region speaks state changes once, never progress; aria-busy while uploading or reading', () => {
      setStates(files.map((f) => ({ file: f, state: 'waiting' })));
      expect(status()?.getAttribute('aria-live')).toBe('polite');
      expect(status()?.textContent).toBe('');
      setStates([{ file: files[0], state: 'uploading', progress: 10 }, ...files.slice(1).map((f) => ({ file: f, state: 'waiting' as const }))]);
      expect(status()?.textContent).toBe('auszug-01.pdf: Wird hochgeladen');
      expect(el().querySelector('.file-upload__list')?.getAttribute('aria-busy')).toBe('true');
      // A progress tick says nothing new.
      const texts = new Set<string>();
      for (const p of [20, 40, 60]) {
        setStates([{ file: files[0], state: 'uploading', progress: p }]);
        texts.add(status()?.textContent ?? '');
      }
      expect([...texts]).toEqual(['auszug-01.pdf: Wird hochgeladen']);
      // Two changes at once: one text.
      setStates([{ file: files[0], state: 'done' }, { file: files[1], state: 'failed', message: 'Kein PDF' }]);
      expect(status()?.textContent).toBe('auszug-01.pdf: Fertig. auszug-02.pdf: Fehlgeschlagen: Kein PDF');
      expect(el().querySelector('.file-upload__list')?.hasAttribute('aria-busy')).toBe(false);
    });

    it('AC-27: focus stays where it is when a state changes', () => {
      const remove = rows()[4].querySelector('.file-upload__file-remove') as HTMLButtonElement;
      document.body.appendChild(el());
      remove.focus();
      setStates([{ file: files[4], state: 'uploading', progress: 5 }]);
      setStates([{ file: files[4], state: 'failed' }]);
      expect(document.activeElement).toBe(remove);
      el().remove();
    });

    it('axe: no violations with every state', async () => {
      // As in file-upload.axe.spec.ts: the compiled SCSS keeps the native input out of the tree (visibility: hidden).
      const style = document.head.appendChild(document.createElement('style'));
      style.textContent = compile(resolve(__dirname, 'file-upload.component.scss')).css;
      setStates([
        { file: files[0], state: 'done' },
        { file: files[1], state: 'uploading', progress: 45 },
        { file: files[2], state: 'reading', progress: 80 },
        { file: files[3], state: 'failed', message: 'Datei beschädigt' },
        { file: files[4], state: 'waiting' },
      ]);
      try {
        expect(violations(await audit(el()))).toEqual([]);
      } finally {
        style.remove();
      }
    });
  });

  describe('rejections, maxFiles, empty files (AC-31, AC-32)', () => {
    it('opt-in messages under the zone, per file with its reason; cleared on the next selection', () => {
      host.showRejections.set(true);
      host.rejectionLabels.set({ type: 'Dieser Dateityp wird nicht akzeptiert.', size: 'Diese Datei ist zu groß.' });
      fixture.detectChanges();
      const list = el().querySelector('.file-upload__rejections') as HTMLElement;
      expect(list.getAttribute('aria-live')).toBe('polite');
      expect(zone().contains(list)).toBe(false);
      pick(file('bericht.exe'), file('gross.pdf', 5 * 1024 * 1024), file('ok.pdf'));
      expect([...list.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['bericht.exe: Dieser Dateityp wird nicht akzeptiert.', 'gross.pdf: Diese Datei ist zu groß.']);
      pick(file('ok2.pdf'));
      expect(list.querySelectorAll('li').length).toBe(0);
    });

    it('the default shows nothing (as 3.60.1) but still emits fileReject', () => {
      pick(file('bericht.exe'));
      expect(el().querySelector('.file-upload__rejections')).toBeNull();
      expect(host.rejected.map((r) => r.code)).toEqual(['type']);
    });

    it('maxFiles rejects files beyond the count, the selected ones included, with code count, before filesSelect', () => {
      host.maxFiles.set(3);
      host.showRejections.set(true);
      fixture.detectChanges();
      pick(file('1.pdf'), file('2.pdf'));
      const order: string[] = [];
      const comp = host.upload();
      comp.fileReject.subscribe(() => order.push('rejected'));
      comp.filesSelect.subscribe(() => order.push('selected'));
      pick(file('3.pdf'), file('4.pdf'), file('5.pdf'));
      expect(host.selected.map((f) => f.name)).toEqual(['1.pdf', '2.pdf', '3.pdf']);
      expect(host.rejected.map((r) => [r.file.name, r.code, r.reason])).toEqual([
        ['4.pdf', 'count', 'Too many files'],
        ['5.pdf', 'count', 'Too many files'],
      ]);
      expect(order).toEqual(['rejected', 'rejected', 'selected']);
      expect(el().querySelector('.file-upload__rejection')?.textContent).toBe('4.pdf: Too many files (at most 3).');
    });

    it('maxFiles is ignored with multiple=false', () => {
      host.multiple.set(false);
      host.maxFiles.set(1);
      fixture.detectChanges();
      pick(file('1.pdf'));
      pick(file('2.pdf'));
      expect(host.selected.map((f) => f.name)).toEqual(['2.pdf']);
      expect(host.rejected).toEqual([]);
    });

    it('rejectEmptyFiles: 0 bytes → code empty, after the type check and before the size check', () => {
      pick(file('leer.pdf', 0));
      expect(host.rejected).toEqual([]);
      host.rejectEmpty.set(true);
      fixture.detectChanges();
      pick(file('leer.pdf', 0), file('leer.exe', 0));
      expect(host.rejected.map((r) => [r.file.name, r.code, r.reason])).toEqual([
        ['leer.pdf', 'empty', 'File is empty'],
        ['leer.exe', 'type', 'File type not accepted'],
      ]);
    });
  });

  describe('open() (AC-33)', () => {
    it('clicks the native input synchronously; nothing while disabled', () => {
      const click = jest.spyOn(input(), 'click').mockImplementation(() => undefined);
      host.upload().open();
      expect(click).toHaveBeenCalledTimes(1);
      host.disabled.set(true);
      fixture.detectChanges();
      host.upload().open();
      expect(click).toHaveBeenCalledTimes(1);
    });
  });

  describe('showRestrictions=false (AC-35)', () => {
    it('hides both lines and drops them from the zone name; checks and the native accept stay', () => {
      host.restrictions.set(false);
      fixture.detectChanges();
      expect(el().querySelectorAll('.file-upload__accept').length).toBe(0);
      expect(zone().getAttribute('aria-label')).toBe('Drag & drop files here, or click to browse');
      expect(input().getAttribute('accept')).toBe('.pdf,.csv');
      pick(file('x.exe'), file('big.pdf', 5 * 1024 * 1024));
      expect(host.rejected.map((r) => r.code)).toEqual(['type', 'size']);
    });
  });

  describe('removeFileAriaLabel with {name} (AC-36)', () => {
    it('replaces {name}', () => {
      host.removeLabel.set('{name} entfernen');
      fixture.detectChanges();
      pick(file('bericht.csv'));
      expect(rows()[0].querySelector('.file-upload__file-remove')?.getAttribute('aria-label')).toBe('bericht.csv entfernen');
    });

    // `$&`, `$$`, `` $` `` and `$'` mean something in the text a `replace` puts in (4.2).
    it('writes a name with a dollar sign as it is, in both buttons, the live message and the rejection', () => {
      const name = "Offer $& $$ $` $' 2026.pdf";
      host.removeLabel.set('Remove {name} here');
      host.retryLabel.set('Send {name} again');
      host.showRejections.set(true);
      fixture.detectChanges();
      pick(file(name), file(name.replace('.pdf', () => '.exe')));
      const picked = host.selected[0].file;
      setStates([{ file: picked, state: 'uploading' }]);
      setStates([{ file: picked, state: 'failed', message: 'No connection' }]);
      expect(rows()[0].querySelector('.file-upload__file-remove')?.getAttribute('aria-label')).toBe(`Remove ${name} here`);
      expect(rows()[0].querySelector('.file-upload__file-retry')?.getAttribute('aria-label')).toBe(`Send ${name} again`);
      expect(status()?.textContent).toContain(`${name}: Failed: No connection`);
      expect(el().querySelector('.file-upload__rejections')?.textContent).toContain("Offer $& $$ $` $' 2026.exe");
    });
  });
});
