import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { ConfirmOptions, ConfirmService } from './confirm.service';

/** 4.2: `[showDividers]="false"` leaves out the lines of the dialog, as in `lc-modal`. */
describe('ConfirmDialogComponent showDividers', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr()), provideHttpClientTesting()] }),
  );

  const classesIn = (root: ParentNode) => Array.from(root.querySelector('.lc-modal')?.classList ?? []).sort();
  const BEFORE = ['lc-modal', 'lc-modal--placement-center', 'lc-modal--sm', 'lc-surface'];

  it('draws the lines by default: the dialog has the classes of 4.1', () => {
    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', 'Archive the project?');
    fixture.componentRef.setInput('message', 'It moves to the archive.');
    fixture.detectChanges();
    expect(fixture.componentInstance.showDividers()).toBe(true);
    expect(classesIn(fixture.nativeElement)).toEqual(BEFORE);

    fixture.componentRef.setInput('showDividers', false);
    fixture.detectChanges();
    expect(classesIn(fixture.nativeElement)).toEqual([...BEFORE, 'lc-modal--no-dividers'].sort());
  });

  it.each<[Partial<ConfirmOptions>, string[]]>([
    [{}, BEFORE],
    [{ showDividers: true }, BEFORE],
    [{ showDividers: false }, [...BEFORE, 'lc-modal--no-dividers'].sort()],
  ])('ConfirmService takes the option %j', async (options, classes) => {
    const answer = TestBed.inject(ConfirmService).confirm({ title: 'Archive?', message: 'It moves.', ...options });
    TestBed.tick();
    expect(classesIn(document)).toEqual(classes);
    document.querySelector<HTMLButtonElement>('.lc-confirm__footer button')?.click();
    await expect(answer).resolves.toBe(false);
  });
});
