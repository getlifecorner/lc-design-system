import { Component } from '@angular/core';
import { PipelineComponent, PipelineStep } from '@lifecorner/angular-ui-kit/pipeline';
import { HydratedPage, PAGE, hydrate } from '../../testing/hydrate';

@Component({
  selector: PAGE,
  imports: [PipelineComponent],
  template: `
    <lc-pipeline class="auto" orientation="auto" [steps]="steps" />
    <lc-pipeline class="flow" orientation="auto" [steps]="steps" [activeStep]="1" />
  `,
})
class PageComponent {
  readonly steps = ['Planung', 'Pflanzung', 'Abnahme'].map((label): PipelineStep => ({ label, status: 'pending' }));
}

/** `orientation="auto"` (4.3) turns by a style query on the number of steps, so both have to be in the HTML the server sends. */
describe('prerendered pipeline with orientation="auto"', () => {
  let page: HydratedPage;
  let sent: Document;

  beforeAll(async () => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    page = await hydrate(PageComponent);
    sent = new DOMParser().parseFromString(page.html, 'text/html');
  }, 20_000);

  afterAll(() => jest.restoreAllMocks());

  it('starts on the HTML it was sent with', () => {
    expect([page.errors, page.lost]).toEqual([[], []]);
  });

  it('has the class and the number of steps before a script runs', () => {
    expect(sent.querySelector('.auto')?.classList).toContain('lc-pipeline-host--auto');
    const list = sent.querySelector<HTMLElement>('.auto ol');
    expect(list?.classList).toContain('lc-pipeline--auto');
    expect(list?.style.getPropertyValue('--_n')).toBe('3');
  });

  it('is the progress line with `activeStep`', () => {
    expect(sent.querySelector('.flow')?.classList).toContain('lc-pipeline-host--progress');
    expect(sent.querySelector('.flow')?.classList).not.toContain('lc-pipeline-host--auto');
    expect(sent.querySelector('.flow ol')?.hasAttribute('style')).toBe(false);
  });
});
