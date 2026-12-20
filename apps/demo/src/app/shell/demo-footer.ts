import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FooterComponent, type FooterSection } from '@lifecorner/angular-ui-kit/footer';
import { LangService } from '../i18n/lang.service';

/** The footer of both shells, with the demo notice. Links are plain hrefs below the base `/demo/`. */
@Component({
  selector: 'demo-footer',
  imports: [FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-footer [sections]="sections()" [copyright]="t().footer.copyright" [navAriaLabel]="t().footer.nav" [headingLevel]="2">
      <p class="demo-footer__notice">{{ t().footer.notice }}</p>
    </lc-footer>
  `,
})
export class DemoFooter {
  private readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly sections = computed<FooterSection[]>(() => {
    const f = this.t().footer;
    return [
      { title: f.product, links: [{ label: f.start, href: '/demo/' }, { label: f.overview, href: '/demo/overview' }, { label: f.projects, href: '/demo/projects' }] },
      { title: f.demo, links: [{ label: f.components, href: '/demo/components' }, { label: f.docs, href: '/' }] },
    ];
  });
}
