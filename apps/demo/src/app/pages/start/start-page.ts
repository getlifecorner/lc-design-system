import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AccordionComponent, AccordionGroupComponent } from '@lifecorner/angular-ui-kit/accordion';
import { AvatarGroupComponent, type AvatarGroupItem } from '@lifecorner/angular-ui-kit/avatar-group';
import { ButtonComponent, ButtonLinkComponent } from '@lifecorner/angular-ui-kit/button';
import { CalloutComponent } from '@lifecorner/angular-ui-kit/callout';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { ContainerComponent } from '@lifecorner/angular-ui-kit/container';
import { DeviceFrameComponent, DeviceFrameNotesComponent } from '@lifecorner/angular-ui-kit/device-frame';
import { DividerComponent } from '@lifecorner/angular-ui-kit/divider';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';
import { HeroComponent } from '@lifecorner/angular-ui-kit/hero';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { NoteComponent } from '@lifecorner/angular-ui-kit/note';
import { PictureComponent } from '@lifecorner/angular-ui-kit/picture';
import { ProviderButtonComponent } from '@lifecorner/angular-ui-kit/provider-button';
import { RatingComponent } from '@lifecorner/angular-ui-kit/rating';
import { SectionComponent } from '@lifecorner/angular-ui-kit/section';
import { SpacerComponent } from '@lifecorner/angular-ui-kit/spacer';
import { StackComponent } from '@lifecorner/angular-ui-kit/stack';
import { TypographyComponent } from '@lifecorner/angular-ui-kit/typography';
import { company, people, services } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** The public start page of the sample product. */
@Component({
  selector: 'demo-start-page',
  imports: [
    FormsModule,
    RouterLink,
    AccordionComponent,
    AccordionGroupComponent,
    AvatarGroupComponent,
    ButtonComponent,
    ButtonLinkComponent,
    CalloutComponent,
    CardComponent,
    ContainerComponent,
    DeviceFrameComponent,
    DeviceFrameNotesComponent,
    DividerComponent,
    EmailInputComponent,
    HeroComponent,
    ModalComponent,
    NoteComponent,
    PictureComponent,
    ProviderButtonComponent,
    RatingComponent,
    SectionComponent,
    SpacerComponent,
    StackComponent,
    TypographyComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <lc-hero [title]="lang.text(company.headline)" [label]="t().start.overline" color="primary" size="md" edge="curve">
      <p>{{ lang.text(company.oneLine) }} {{ lang.text(company.productLine) }}</p>
      <div class="demo-cta">
        <lc-email-input [label]="t().start.emailLabel" [placeholder]="t().start.emailPlaceholder" [requiredMessage]="kit().email.required" [invalidMessage]="kit().email.invalid" autocomplete="email" name="email" />
        <lc-stack direction="horizontal" gap="sm" [wrap]="true">
          <a lcButton variant="inverse" size="md" hitArea="touch" routerLink="/overview" [shortLabel]="lang.text(company.ctaShort)">{{ lang.text(company.cta) }}</a>
          <lc-button #signInButton variant="inverse-outline" size="md" hitArea="touch" ariaHasPopup="dialog" (clicked)="signInOpen.set(true)">{{ t().header.signIn }}</lc-button>
        </lc-stack>
      </div>
      <div hero-media>
        <lc-device-frame-notes side="end">
          <lc-device-frame size="sm" [notch]="true">
            <lc-picture src="sample/figure.svg" darkSrc="sample/figure-on-dark.svg" [alt]="t().start.figureAlt" [width]="100" [height]="100" loading="eager" />
          </lc-device-frame>
          <ul frame-notes role="list" [attr.aria-label]="t().start.notesLabel">
            <li><lc-note [title]="t().start.note1" [detail]="t().start.note1Detail" [example]="true" [exampleLabel]="t().start.exampleLabel" /></li>
            <li><lc-note [title]="t().start.note2" [detail]="t().start.note2Detail" [example]="true" [exampleLabel]="t().start.exampleLabel" /></li>
          </ul>
        </lc-device-frame-notes>
      </div>
    </lc-hero>

    <lc-container size="xl">
      <lc-section spacing="lg" [noPaddingX]="true" aria-labelledby="features-title">
        <h2 class="demo-h2" id="features-title">{{ t().start.features }}</h2>
        <lc-typography variant="body1" color="secondary" [gutterBottom]="true">{{ t().start.featuresLead }}</lc-typography>
        <div class="demo-features">
          @for (service of services; track service.id; let i = $index) {
            <lc-card [title]="lang.text(service.name)" [icon]="service.icon" [badge]="i === 4 ? t().start.newBadge : undefined" variant="outlined" [headingLevel]="3">
              <p class="demo-muted">{{ lang.text(service.text) }}</p>
            </lc-card>
          }
        </div>
      </lc-section>

      <lc-callout variant="info" [title]="t().start.calloutTitle">{{ t().start.calloutText }}</lc-callout>

      <lc-divider spacing="lg" />

      <lc-section spacing="md" [noPaddingX]="true" aria-labelledby="team-title">
        <div class="demo-two">
          <lc-stack gap="sm">
            <h2 class="demo-h2" id="team-title">{{ t().start.team }}</h2>
            <lc-avatar-group [avatars]="team()" [max]="6" size="md" />
          </lc-stack>
          <lc-stack gap="sm">
            <h2 class="demo-h2" id="rating-title">{{ t().start.rating }}</h2>
            <lc-rating [(ngModel)]="rating" [readonly]="true" [allowHalf]="true" [showValue]="true" [ariaLabel]="t().start.rating" [starAriaLabel]="kit().rating.star" [locale]="lang.locale()" />
          </lc-stack>
        </div>
      </lc-section>

      <lc-spacer size="md" />

      <lc-section spacing="md" [noPaddingX]="true" aria-labelledby="faq-title">
        <h2 class="demo-h2" id="faq-title">{{ t().start.faq }}</h2>
        <lc-accordion-group>
          <lc-accordion [title]="t().start.faq1" [headingLevel]="3">{{ t().start.faq1a }}</lc-accordion>
          <lc-accordion [title]="t().start.faq2" [headingLevel]="3">{{ t().start.faq2a }}</lc-accordion>
          <lc-accordion [title]="t().start.faq3" [headingLevel]="3">{{ t().start.faq3a }}</lc-accordion>
        </lc-accordion-group>
      </lc-section>
    </lc-container>

    <lc-modal [open]="signInOpen()" size="sm" [ariaLabel]="t().start.signInTitle" [closeAriaLabel]="t().start.close" (openChange)="signInOpen.set($event)">
      <h2 slot="header" class="demo-modal-title">{{ t().start.signInTitle }}</h2>
      <div slot="body">
        <p>{{ t().start.signInText }}</p>
        <lc-provider-button provider="google" text="sign-in" [label]="lang.lang() === 'de' ? 'Mit Google anmelden' : ''" [fullWidth]="true" (clicked)="signIn()" />
      </div>
    </lc-modal>
  `,
})
export class StartPage {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  private readonly router = inject(Router);
  protected readonly company = company;
  protected readonly services = services;
  protected readonly signInOpen = signal(false);
  protected rating = 4.5;

  protected readonly team = computed<AvatarGroupItem[]>(() => people.map((p) => ({ name: p.name, color: p.color })));

  protected signIn(): void {
    this.signInOpen.set(false);
    void this.router.navigateByUrl('/overview');
  }
}
