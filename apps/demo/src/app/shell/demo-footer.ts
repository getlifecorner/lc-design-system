import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FooterComponent, type FooterSection } from '@lifecorner/angular-ui-kit/footer';
import { LangService } from '../i18n/lang.service';

/** The footer of the start page, with the demo notice. Links are plain hrefs below the base `/demo/`. */
@Component({
  selector: 'demo-footer',
  imports: [FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-footer contentWidth="xl" [sections]="sections()" [copyright]="t().footer.copyright" [navAriaLabel]="t().footer.nav" [headingLevel]="2">
      <p class="demo-footer__notice">{{ t().footer.notice }}</p>
    </lc-footer>
  `,
})
export class DemoFooter {
  protected readonly t = inject(LangService).t;
  protected readonly sections = computed((): FooterSection[] => {
    const f = this.t().footer;
    return [
      { title: f.company, links: [{ label: f.services, href: '/demo/#services' }, { label: f.steps, href: '/demo/#steps' }, { label: f.team, href: '/demo/#team' }, { label: f.questions, href: '/demo/#questions' }] },
      { title: f.product, links: [{ label: f.overview, href: '/demo/overview' }, { label: f.projects, href: '/demo/projects' }, { label: f.tasks, href: '/demo/tasks' }, { label: f.costs, href: '/demo/costs' }] },
      { title: f.demo, links: [{ label: f.components, href: '/demo/components' }, { label: f.docs, href: '/' }] },
    ];
  });
}
