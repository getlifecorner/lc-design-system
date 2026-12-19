import { ChangeDetectionStrategy, Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { resolve } from 'path';
import { compile } from 'sass';
import { FileUploadComponent, FileUploadFile, FileUploadRejection, FileUploadVariant } from './file-upload.component';
import { audit, violations } from '../../testing/axe-jsdom';

/**
 * 3.63 (request 087 AC-13…AC-18, life-os ST-10): `variant="picker"` draws
 * nothing but the hidden input; the page's own button calls `open()`. The
 * checks are the zone's; each pick stands alone; every rejection carries its
 * localized `message`.
 */
@Component({
  standalone: true,
  imports: [FileUploadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" class="t-own" (click)="upload().open()">Auszüge wählen</button>
    @if (shown()) {
      <lc-file-upload
        #upload
        [variant]="variant()"
        accept=".pdf"
        [multiple]="true"
        [maxFiles]="2"
        [maxSizeBytes]="1000"
        [rejectEmptyFiles]="true"
        [disabled]="disabled()"
        [showRejections]="true"
        [rejectionLabels]="labels"
        hint="Auszüge ablegen"
        (filesSelected)="events.push({ selected: $event })"
        (fileRejected)="events.push({ rejected: $event })"
      />
    }
  `,
})
class HostComponent {
  readonly upload = viewChild.required<FileUploadComponent>('upload');
  readonly variant = signal<FileUploadVariant>('picker');
  readonly disabled = signal(false);
  readonly shown = signal(true);
  readonly labels = {
    type: 'Dieser Dateityp wird nicht akzeptiert.',
    size: 'Diese Datei ist zu groß.',
    empty: 'Diese Datei ist leer.',
    count: 'Zu viele Dateien (höchstens {max}).',
  };
  readonly events: Array<{ selected?: FileUploadFile[]; rejected?: FileUploadRejection }> = [];
}

/** A file of `size` bytes without allocating them. */
function file(name: string, size = 10, type = 'application/pdf'): File {
  const f = new File(['x'], name, { type });
  Object.defineProperty(f, 'size', { value: size });
  return f;
}

describe('lc-file-upload variant="picker" (3.63, request 087)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  const el = () => fixture.nativeElement as HTMLElement;
  const uploadHost = () => el().querySelector('lc-file-upload') as HTMLElement;
  const input = () => el().querySelector('input[type="file"]') as HTMLInputElement;
  const pick = (...files: File[]) => {
    Object.defineProperty(input(), 'files', { value: files, configurable: true });
    input().dispatchEvent(new Event('change'));
    fixture.detectChanges();
  };
  const set = (setup: (h: HostComponent) => void) => {
    setup(host);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideHttpClient(withXhr())] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => (fixture.nativeElement as HTMLElement).remove());

  describe('AC-13: nothing drawn', () => {
    it('the host holds only the hidden input: no zone, hint, list, count or rejections, no role, no tab stop', () => {
      const children = Array.from(uploadHost().children);
      expect(children.map((c) => c.tagName)).toEqual(['INPUT']);
      expect(uploadHost().querySelector('[role]')).toBeNull();
      expect(uploadHost().querySelector('[tabindex]')).toBeNull();
      expect(uploadHost().textContent?.trim()).toBe('');
      pick(file('a.txt', 10, 'text/plain'));
      expect(uploadHost().querySelector('.file-upload__rejections, .file-upload__list, .file-upload__count')).toBeNull();
    });

    it('the host carries lc-file-upload--picker, which is display: contents (also before JavaScript)', () => {
      expect(uploadHost().classList.contains('lc-file-upload--picker')).toBe(true);
      const css = compile(resolve(__dirname, 'file-upload.component.scss')).css;
      expect(css).toMatch(/:host\(\.lc-file-upload--picker\) \{\s*display: contents;\s*\}/);
      set((h) => h.variant.set('dropzone'));
      expect(uploadHost().classList.contains('lc-file-upload--picker')).toBe(false);
    });

    it('axe: no violations, and the page button is the only control', async () => {
      // Jest loads no component styles: the compiled SCSS goes into the document, so the
      // input's `visibility: hidden` keeps it out of the tree, as in the browser (file-upload.axe.spec).
      const style = document.head.appendChild(document.createElement('style'));
      style.textContent = compile(resolve(__dirname, 'file-upload.component.scss')).css.replace(/:host\([^)]*\)/g, 'lc-file-upload');
      try {
        expect(violations(await audit(el()))).toEqual([]);
      } finally {
        style.remove();
      }
    });
  });

  describe('AC-14: open() from the page button', () => {
    it('clicks the native input synchronously inside the button handler', () => {
      const inputClick = jest.spyOn(input(), 'click').mockImplementation(() => undefined);
      let during = false;
      const button = el().querySelector('.t-own') as HTMLButtonElement;
      button.addEventListener('click', () => (during = inputClick.mock.calls.length > 0));
      button.click();
      expect(inputClick).toHaveBeenCalledTimes(1);
      expect(during).toBe(true);
    });
  });

  describe('AC-15: the zone checks, in the same order, in both modes', () => {
    it.each<FileUploadVariant>(['picker', 'dropzone'])('%s: type, empty, size, count; rejections before filesSelected', (variant) => {
      set((h) => h.variant.set(variant));
      const ok1 = file('januar.pdf');
      const ok2 = file('februar.pdf');
      const ok3 = file('maerz.pdf');
      const wrong = file('bild.png', 10, 'image/png');
      const empty = file('leer.pdf', 0);
      const big = file('gross.pdf', 5000);
      pick(wrong, ok1, empty, big, ok2, ok3);
      expect(host.events.map((e) => (e.rejected ? `${e.rejected.file.name}:${e.rejected.code}` : `selected:${e.selected?.map((f) => f.name).join(',')}`))).toEqual([
        'bild.png:type',
        'leer.pdf:empty',
        'gross.pdf:size',
        'maerz.pdf:count',
        'selected:januar.pdf,februar.pdf',
      ]);
    });
  });

  describe('AC-16: the localized message', () => {
    it('carries the German sentence with {max} filled, without the file name; nothing drawn', () => {
      pick(file('a.png', 10, 'image/png'), file('b.pdf', 0), file('c.pdf', 5000), file('1.pdf'), file('2.pdf'), file('3.pdf'));
      expect(host.events.filter((e) => e.rejected).map((e) => e.rejected?.message)).toEqual([
        'Dieser Dateityp wird nicht akzeptiert.',
        'Diese Datei ist leer.',
        'Diese Datei ist zu groß.',
        'Zu viele Dateien (höchstens 2).',
      ]);
      expect(uploadHost().querySelector('.file-upload__rejections')).toBeNull();
    });

    it('falls back to the English defaults', () => {
      fixture.destroy();
      @Component({
        standalone: true,
        imports: [FileUploadComponent],
        template: `<lc-file-upload variant="picker" accept=".pdf" (fileRejected)="rejected.push($event)" />`,
      })
      class PlainHostComponent {
        readonly rejected: FileUploadRejection[] = [];
      }
      const plain = TestBed.createComponent(PlainHostComponent);
      plain.detectChanges();
      const field = (plain.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;
      Object.defineProperty(field, 'files', { value: [file('x.png', 10, 'image/png')], configurable: true });
      field.dispatchEvent(new Event('change'));
      expect(plain.componentInstance.rejected.map((r) => [r.code, r.reason, r.message])).toEqual([
        ['type', 'File type not accepted', 'This file type is not accepted.'],
      ]);
    });
  });

  describe('AC-17: each pick stands alone', () => {
    it('the second pick carries only its own files; maxFiles counts within the pick; the same file again', () => {
      const a = file('januar.pdf');
      const b = file('februar.pdf');
      pick(a, b);
      pick(a);
      expect(host.events.map((e) => e.selected?.map((f) => f.name))).toEqual([['januar.pdf', 'februar.pdf'], ['januar.pdf']]);
      expect(host.events.some((e) => e.rejected)).toBe(false);
      expect(input().value).toBe('');
    });

    it('all rejected: filesSelected([]) after the rejections', () => {
      pick(file('a.png', 10, 'image/png'));
      expect(host.events.map((e) => (e.rejected ? 'rejected' : e.selected))).toEqual(['rejected', []]);
    });

    it('zone mode keeps its cumulative selection (count spans the picks)', () => {
      set((h) => h.variant.set('dropzone'));
      pick(file('1.pdf'));
      pick(file('2.pdf'), file('3.pdf'));
      expect(host.events.filter((e) => e.selected).map((e) => e.selected?.map((f) => f.name))).toEqual([['1.pdf'], ['1.pdf', '2.pdf']]);
      expect(host.events.filter((e) => e.rejected).map((e) => e.rejected?.code)).toEqual(['count']);
    });
  });

  describe('AC-18: disabled and destroy', () => {
    it('disabled: open() opens nothing and nothing emits', () => {
      set((h) => h.disabled.set(true));
      const inputClick = jest.spyOn(input(), 'click').mockImplementation(() => undefined);
      host.upload().open();
      expect(inputClick).not.toHaveBeenCalled();
      expect(input().disabled).toBe(true);
      expect(host.events).toEqual([]);
    });

    it('a change from a chooser still open when the host is destroyed raises nothing and emits nothing', () => {
      const field = input();
      set((h) => h.shown.set(false));
      Object.defineProperty(field, 'files', { value: [file('spaet.pdf')], configurable: true });
      expect(() => field.dispatchEvent(new Event('change'))).not.toThrow();
      expect(host.events).toEqual([]);
    });
  });
});
