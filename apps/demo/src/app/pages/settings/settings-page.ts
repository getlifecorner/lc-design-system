import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, form, max, maxLength, min, minLength, required, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { AccordionComponent } from '@lifecorner/angular-ui-kit/accordion';
import { ActionBarComponent } from '@lifecorner/angular-ui-kit/action-bar';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CheckboxComponent, CheckboxGroupComponent } from '@lifecorner/angular-ui-kit/checkbox';
import { ColorPickerComponent } from '@lifecorner/angular-ui-kit/color-picker';
import { ComboboxComponent, type ComboboxOption } from '@lifecorner/angular-ui-kit/combobox';
import { ConfirmDialogComponent } from '@lifecorner/angular-ui-kit/confirm-dialog';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';
import { DescriptionListComponent } from '@lifecorner/angular-ui-kit/description-list';
import { InputComponent } from '@lifecorner/angular-ui-kit/input';
import { ModalComponent } from '@lifecorner/angular-ui-kit/modal';
import { NumberInputComponent } from '@lifecorner/angular-ui-kit/number-input';
import { PageHeaderComponent } from '@lifecorner/angular-ui-kit/page-header';
import { PasswordInputComponent } from '@lifecorner/angular-ui-kit/password-input';
import { RadioComponent, RadioGroupComponent } from '@lifecorner/angular-ui-kit/radio';
import { RichTextEditorComponent } from '@lifecorner/angular-ui-kit/rich-text-editor';
import { SelectComponent, type SelectOption } from '@lifecorner/angular-ui-kit/select';
import { SliderComponent } from '@lifecorner/angular-ui-kit/slider';
import { SwitchComponent } from '@lifecorner/angular-ui-kit/switch';
import { TagInputComponent } from '@lifecorner/angular-ui-kit/tag-input';
import { TextareaComponent } from '@lifecorner/angular-ui-kit/textarea';
import { ToastComponent, ToastService, type Toast } from '@lifecorner/angular-ui-kit/toast';
import { VerificationCodeInputComponent } from '@lifecorner/angular-ui-kit/verification-code-input';
import { ThemeService } from '@lifecorner/angular-ui-kit/theme';
import { costCentres, customers, me, services } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';
import { ProfileService } from '../../shell/profile.service';

/** The values of the profile form. */
interface ProfileModel {
  name: string;
  email: string;
  bio: string;
  centre: string;
  customer: string;
  hours: number;
  capacity: number;
  tags: string[];
  colour: string;
  start: Date | null;
  format: string;
  signature: string;
  notifyTasks: boolean;
  notifyInvoices: boolean;
  notifyTickets: boolean;
  reminders: string[];
}

/**
 * Settings: the look (frame, density, theme and brand, applied at once), the
 * profile and workspace as one Signal Form with an action bar for unsaved
 * changes, notifications, security and leaving the workspace.
 */
@Component({
  selector: 'demo-settings-page',
  imports: [
    FormField,
    AccordionComponent,
    ActionBarComponent,
    AppPageComponent,
    ButtonComponent,
    CheckboxComponent,
    CheckboxGroupComponent,
    ColorPickerComponent,
    ComboboxComponent,
    ConfirmDialogComponent,
    DatepickerComponent,
    EmailInputComponent,
    DescriptionListComponent,
    InputComponent,
    ModalComponent,
    NumberInputComponent,
    PageHeaderComponent,
    PasswordInputComponent,
    RadioComponent,
    RadioGroupComponent,
    RichTextEditorComponent,
    SelectComponent,
    SliderComponent,
    SwitchComponent,
    TagInputComponent,
    TextareaComponent,
    ToastComponent,
    VerificationCodeInputComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="demo-settings" novalidate (submit)="$event.preventDefault(); save()">
      <lc-app-page columns="equal" contentMaxWidth="1120px">
        <lc-page-header [noPaddingX]="true" [title]="t().settings.title" [subtitle]="t().settings.lead" />
        <lc-description-list [items]="[{ term: t().settings.current, value: me.name + ' · ' + me.email, icon: 'users' }]" />

        <div page-column class="demo-block" aria-labelledby="look-title">
          <h2 id="look-title" class="demo-h2">{{ t().settings.look }}</h2>
          <p class="demo-muted">{{ t().settings.lookLead }}</p>
          <lc-radio-group ngSkipHydration [legend]="t().settings.frame" [value]="profile.frame()" (valueChange)="profile.setFrame($any($event))" orientation="horizontal">
            <lc-radio value="brand" [label]="t().settings.frameBrand" />
            <lc-radio value="light" [label]="t().settings.frameLight" />
          </lc-radio-group>
          <lc-radio-group ngSkipHydration [legend]="t().settings.density" [value]="profile.density()" (valueChange)="profile.setDensity($any($event))" orientation="horizontal">
            <lc-radio value="compact" [label]="t().settings.densityCompact" />
            <lc-radio value="roomy" [label]="t().settings.densityRoomy" />
          </lc-radio-group>
          <lc-radio-group ngSkipHydration [legend]="t().settings.theme" [value]="themeValue()" (valueChange)="setTheme($event)" orientation="horizontal">
            <lc-radio value="light" [label]="t().settings.themeLight" />
            <lc-radio value="dark" [label]="t().settings.themeDark" />
          </lc-radio-group>
          <lc-radio-group ngSkipHydration [legend]="t().settings.brand" [value]="profile.brand().id" (valueChange)="profile.setBrand($any($event))" orientation="vertical">
            <lc-radio value="farnholm" [label]="t().settings.brandFarnholm" />
            <lc-radio value="petrol" [label]="t().settings.brandPetrol" />
            <lc-radio value="clay" [label]="t().settings.brandClay" />
          </lc-radio-group>
        </div>

        <div page-column class="demo-block" aria-labelledby="profile-title">
          <h2 id="profile-title" class="demo-h2">{{ t().settings.profile }}</h2>
          <lc-input [label]="t().settings.name" autocomplete="name" [formField]="profileForm.name" />
          <lc-email-input [label]="t().settings.email" [placeholder]="kit().email.placeholder" [requiredMessage]="kit().email.required" [invalidMessage]="kit().email.invalid" autocomplete="email" [formField]="profileForm.email" />
          <lc-textarea [label]="t().settings.bio" [helperText]="t().settings.bioHint" [rows]="3" [formField]="profileForm.bio" />
          <lc-rich-text-editor
            [formField]="profileForm.signature"
            [minHeight]="120"
            [placeholder]="kit().editor.placeholder"
            [actionTitles]="kit().editor.actions"
            [linkPromptLabel]="kit().editor.linkPrompt"
            [insertTexts]="kit().editor.insert"
            [richModeLabel]="kit().editor.rich"
            [richModeTitle]="kit().editor.richTitle"
            [markdownModeLabel]="kit().editor.markdown"
            [markdownModeTitle]="kit().editor.markdownTitle"
            [splitModeLabel]="kit().editor.split"
            [splitModeTitle]="kit().editor.splitTitle"
            [markdownEditorAriaLabel]="kit().editor.markdownName"
            [wordsLabel]="kit().editor.words"
            [charactersLabel]="kit().editor.characters"
          />
        </div>

        <section page-column class="demo-block" aria-labelledby="workspace-title">
          <h2 id="workspace-title" class="demo-h2">{{ t().settings.workspace }}</h2>
          <lc-select [label]="t().settings.costCentre" [options]="centres()" [placeholder]="kit().select.placeholder" [clearAriaLabel]="kit().select.clear" [noOptionsLabel]="kit().select.none" [clearable]="false" [formField]="profileForm.centre" />
          <lc-combobox [label]="t().settings.customer" [helperText]="t().settings.customerHint" [options]="customerOptions()" [clearable]="true" [placeholder]="kit().combobox.placeholder" [emptyMessage]="kit().combobox.empty" [clearAriaLabel]="kit().combobox.clear" [formField]="profileForm.customer" />
          <lc-radio-group [legend]="t().settings.dateFormat" orientation="vertical" [formField]="profileForm.format">
            <lc-radio value="en-GB" label="18/12/2026 · €84,000.00" />
            <lc-radio value="de-DE" label="18.12.2026 · 84.000,00 €" />
          </lc-radio-group>
          <lc-number-input [label]="t().settings.hours" [step]="0.5" [locale]="lang.locale()" [decrementAriaLabel]="kit().number.decrement" [incrementAriaLabel]="kit().number.increment" [formField]="profileForm.hours" />
          <lc-slider [label]="t().settings.capacity" [showValue]="true" [formField]="profileForm.capacity" />
          <lc-tag-input [label]="t().settings.tags" [placeholder]="t().settings.tagsPlaceholder" [suggestions]="serviceNames()" [removeTagAriaLabel]="kit().tags.remove" [suggestionsAriaLabel]="kit().tags.suggestions" [maxTagsReachedLabel]="kit().tags.max" [formField]="profileForm.tags" />
          <lc-color-picker [label]="t().settings.colour" [ariaLabel]="kit().colour.name" [hexAriaLabel]="kit().colour.hex" [swatchesAriaLabel]="kit().colour.swatches" [formField]="profileForm.colour" />
          <lc-datepicker
            [label]="t().settings.start"
            [locale]="lang.locale()"
            [placeholder]="kit().datepicker.placeholder"
            [clearAriaLabel]="kit().datepicker.clear"
            [dialogAriaLabel]="kit().datepicker.dialog"
            [previousMonthAriaLabel]="kit().datepicker.previousMonth"
            [nextMonthAriaLabel]="kit().datepicker.nextMonth"
            [todayLabel]="kit().datepicker.today"
            [selectedAriaLabel]="kit().datepicker.selected"
            [formField]="profileForm.start"
          />
        </section>

        <div page-column class="demo-block" aria-labelledby="notify-title">
          <h2 id="notify-title" class="demo-h2">{{ t().settings.notifications }}</h2>
          <lc-switch [label]="t().settings.notifyTasks" [formField]="profileForm.notifyTasks" />
          <lc-switch [label]="t().settings.notifyInvoices" [formField]="profileForm.notifyInvoices" />
          <lc-switch [label]="t().settings.notifyTickets" [formField]="profileForm.notifyTickets" />
          <lc-checkbox-group [legend]="t().settings.reminders" [formField]="profileForm.reminders">
            <lc-checkbox value="email" [label]="t().settings.remindEmail" />
            <lc-checkbox value="app" [label]="t().settings.remindApp" />
            <lc-checkbox value="weekly" [label]="t().settings.remindSms" />
          </lc-checkbox-group>
          <p class="demo-muted">{{ t().settings.preview }}</p>
          <lc-toast [toast]="previewToast()" [announce]="false" [closeAriaLabel]="t().settings.cancel" />
        </div>

      <div page-column class="demo-block" aria-labelledby="security-title">
        <h2 id="security-title" class="demo-h2">{{ t().settings.security }}</h2>
        <lc-password-input
          [label]="t().settings.password"
          [showStrengthMeter]="true"
          autocomplete="new-password"
          [formField]="passwordForm.password"
          [placeholder]="kit().password.placeholder"
          [showPasswordAriaLabel]="kit().password.show"
          [hidePasswordAriaLabel]="kit().password.hide"
          [strengthLabel]="kit().password.strength"
          [weakLabel]="kit().password.weak"
          [fairLabel]="kit().password.fair"
          [goodLabel]="kit().password.good"
          [strongLabel]="kit().password.strong"
          [requirementsAriaLabel]="kit().password.requirements"
          [minLengthRequirementLabel]="kit().password.minLength"
          [uppercaseRequirementLabel]="kit().password.uppercase"
          [lowercaseRequirementLabel]="kit().password.lowercase"
          [digitRequirementLabel]="kit().password.digit"
          [symbolRequirementLabel]="kit().password.symbol"
          [requirementMetLabel]="kit().password.met"
          [requirementNotMetLabel]="kit().password.notMet"
        />
        <div><lc-button variant="outline" size="md" hitArea="touch" ariaHasPopup="dialog" (clicked)="confirmPassword()">{{ t().settings.verify }}</lc-button></div>
        <lc-accordion [title]="t().settings.more" [headingLevel]="3">
          <p>{{ t().settings.moreText }}</p>
        </lc-accordion>
      </div>

      <div page-column class="demo-block" aria-labelledby="danger-title">
        <h2 id="danger-title" class="demo-h2">{{ t().settings.danger }}</h2>
        <p class="demo-muted">{{ t().settings.leaveText }}</p>
        <div><lc-button tone="danger" size="md" hitArea="touch" ariaHasPopup="dialog" (clicked)="leaveOpen.set(true)">{{ t().settings.leave }}</lc-button></div>
      </div>

        @if (profileForm().dirty()) {
          <lc-action-bar [message]="t().settings.unsaved" messageTone="warning" [ariaLabel]="t().settings.unsaved">
            <lc-button variant="ghost" size="md" hitArea="touch" (clicked)="discard()">{{ t().settings.discard }}</lc-button>
            <lc-button type="submit" variant="primary" size="md" hitArea="touch">{{ t().settings.save }}</lc-button>
          </lc-action-bar>
        }
      </lc-app-page>
    </form>

    <lc-modal [open]="verifyOpen()" size="sm" [ariaLabel]="t().settings.verifyTitle" [closeAriaLabel]="t().settings.cancel" (openChange)="verifyOpen.set($event)">
      <h2 slot="header" class="demo-modal-title">{{ t().settings.verifyTitle }}</h2>
      <div slot="body">
        <lc-verification-code-input [label]="t().settings.code" [hint]="t().settings.codeHint" [length]="6" [digitAriaLabel]="kit().code.digit" (complete)="verified()" />
      </div>
    </lc-modal>

    <lc-confirm-dialog
      [open]="leaveOpen()"
      tone="danger"
      [title]="t().settings.leaveTitle"
      [message]="t().settings.leaveMessage"
      [confirmLabel]="t().settings.leaveConfirm"
      [cancelLabel]="t().settings.cancel"
      [closeAriaLabel]="t().start.close"
      (confirmed)="leave()"
      (cancelled)="leaveOpen.set(false)"
    />
  `,
})
export class SettingsPage {
  protected readonly lang = inject(LangService);
  protected readonly t = this.lang.t;
  protected readonly kit = this.lang.kit;
  protected readonly profile = inject(ProfileService);
  private readonly theme = inject(ThemeService);
  private readonly toasts = inject(ToastService);
  private readonly router = inject(Router);
  protected readonly me = me;

  protected readonly themeValue = computed(() => (this.theme.isDark() ? 'dark' : 'light'));

  /** The profile as it was saved last; the action bar shows while the form differs from it. */
  private readonly saved = signal<ProfileModel>({
    name: me.name,
    email: me.email,
    bio: '',
    centre: 'c0',
    customer: customers[0].id,
    hours: 8,
    capacity: 8,
    tags: [],
    colour: '#2f7d6d',
    start: new Date(2027, 2, 1),
    format: 'en-GB',
    signature: '',
    notifyTasks: true,
    notifyInvoices: true,
    notifyTickets: false,
    reminders: ['email'],
  });
  private readonly model = signal<ProfileModel>({ ...this.saved() });

  /** The profile form: every field takes part in Signal Forms with `[formField]`. */
  protected readonly profileForm = form(this.model, (p) => {
    required(p.name, { message: () => this.t().settings.nameRequired });
    required(p.email, { message: () => this.t().settings.emailRequired });
    maxLength(p.bio, 200, { message: () => this.t().settings.bioTooLong });
    min(p.hours, 4, { message: () => this.t().settings.hoursRange });
    max(p.hours, 10, { message: () => this.t().settings.hoursRange });
    min(p.capacity, 1, { message: () => this.t().settings.capacityRange });
    max(p.capacity, 12, { message: () => this.t().settings.capacityRange });
  });

  protected readonly passwordModel = signal({ password: '' });
  protected readonly passwordForm = form(this.passwordModel, (p) => {
    required(p.password, { message: () => this.t().settings.passwordRequired });
    minLength(p.password, 8, { message: () => this.t().settings.passwordShort });
  });

  protected readonly verifyOpen = signal(false);
  protected readonly leaveOpen = signal(false);

  protected readonly centres = computed<SelectOption[]>(() => costCentres.map((c, i) => ({ value: `c${i}`, label: this.lang.text(c) })));
  protected readonly customerOptions = computed<ComboboxOption[]>(() => customers.map((c) => ({ value: c.id, label: this.lang.text(c.name), description: this.lang.text(c.sector) })));
  protected readonly serviceNames = computed(() => services.map((s) => this.lang.text(s.name)));

  protected readonly previewToast = computed<Toast>(() => ({
    id: 'preview',
    message: this.t().settings.previewText,
    tone: 'success',
    position: 'bottom-right',
    duration: 0,
    showCloseButton: false,
  }));

  protected setTheme(mode: string): void {
    this.theme.setTheme(mode === 'dark' ? 'dark' : 'light');
  }

  /** Saves the form when it is valid; the errors show otherwise. */
  protected save(): void {
    void submit(this.profileForm, async () => {
      this.saved.set({ ...this.model() });
      this.profileForm().reset();
      this.toasts.show({ message: this.t().settings.saved, tone: 'success' });
    });
  }

  protected discard(): void {
    this.model.set({ ...this.saved() });
    this.profileForm().reset();
  }

  protected confirmPassword(): void {
    void submit(this.passwordForm, async () => this.verifyOpen.set(true));
  }

  protected verified(): void {
    this.verifyOpen.set(false);
    this.passwordModel.set({ password: '' });
    this.toasts.show({ message: this.t().settings.saved, tone: 'success' });
  }

  protected leave(): void {
    this.leaveOpen.set(false);
    void this.router.navigateByUrl('/');
  }
}
