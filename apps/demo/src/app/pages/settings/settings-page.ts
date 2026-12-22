import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CheckboxComponent, CheckboxGroupComponent } from '@lifecorner/angular-ui-kit/checkbox';
import { ColorPickerComponent } from '@lifecorner/angular-ui-kit/color-picker';
import { ComboboxComponent, type ComboboxOption } from '@lifecorner/angular-ui-kit/combobox';
import { ConfirmDialogComponent } from '@lifecorner/angular-ui-kit/confirm-dialog';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';
import { DisclosureComponent } from '@lifecorner/angular-ui-kit/disclosure';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';
import { FieldGroupComponent } from '@lifecorner/angular-ui-kit/field-group';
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
import { costCentres, customers, me, services } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';

/** Settings: profile, workspace, notifications, security and leaving the workspace. */
@Component({
  selector: 'demo-settings-page',
  imports: [
    FormsModule,
    AppPageComponent,
    ButtonComponent,
    CheckboxComponent,
    CheckboxGroupComponent,
    ColorPickerComponent,
    ComboboxComponent,
    ConfirmDialogComponent,
    DatepickerComponent,
    DisclosureComponent,
    EmailInputComponent,
    FieldGroupComponent,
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
    <lc-app-page columns="equal">
      <lc-page-header size="title-compact" [noPaddingX]="true" [title]="t().settings.title" [subtitle]="t().settings.lead" />
      <lc-field-group [label]="t().settings.current" [value]="me.name + ' · ' + me.email" icon="users" />

      <form page-column (submit)="$event.preventDefault(); save()">
        <section class="demo-block" aria-labelledby="profile-title">
          <h2 id="profile-title" class="demo-h2">{{ t().settings.profile }}</h2>
          <lc-input [label]="t().settings.name" [(ngModel)]="name" name="name" autocomplete="name" />
          <lc-email-input [label]="t().settings.email" [placeholder]="kit().email.placeholder" [requiredMessage]="kit().email.required" [invalidMessage]="kit().email.invalid" name="email" autocomplete="email" />
          <lc-textarea [label]="t().settings.bio" [helperText]="t().settings.bioHint" [(ngModel)]="bio" name="bio" [rows]="3" />
        </section>

        <section class="demo-block" aria-labelledby="workspace-title">
          <h2 id="workspace-title" class="demo-h2">{{ t().settings.workspace }}</h2>
          <lc-select [label]="t().settings.costCentre" [options]="centres()" [placeholder]="kit().select.placeholder" [clearAriaLabel]="kit().select.clear" [noOptionsLabel]="kit().select.none" [(ngModel)]="centre" name="centre" />
          <lc-combobox [label]="t().settings.customer" [helperText]="t().settings.customerHint" [options]="customerOptions()" [clearable]="true" [placeholder]="kit().combobox.placeholder" [emptyMessage]="kit().combobox.empty" [clearAriaLabel]="kit().combobox.clear" />
          <lc-radio-group [legend]="t().settings.dateFormat" [(value)]="format" orientation="vertical">
            <lc-radio value="en-GB" label="18/12/2026 · €84,000.00" />
            <lc-radio value="de-DE" label="18.12.2026 · 84.000,00 €" />
          </lc-radio-group>
          <lc-number-input [label]="t().settings.hours" [min]="4" [max]="10" [step]="0.5" [(ngModel)]="hours" name="hours" [locale]="lang.locale()" [decrementAriaLabel]="kit().number.decrement" [incrementAriaLabel]="kit().number.increment" />
          <lc-slider [label]="t().settings.capacity" [min]="1" [max]="12" [showValue]="true" [(ngModel)]="capacity" name="capacity" />
          <lc-tag-input [label]="t().settings.tags" [placeholder]="t().settings.tagsPlaceholder" [suggestions]="serviceNames()" [removeTagAriaLabel]="kit().tags.remove" [suggestionsAriaLabel]="kit().tags.suggestions" [maxTagsReachedLabel]="kit().tags.max" [(ngModel)]="tags" name="tags" />
          <lc-color-picker [label]="t().settings.colour" [ariaLabel]="kit().colour.name" [hexAriaLabel]="kit().colour.hex" [swatchesAriaLabel]="kit().colour.swatches" [(ngModel)]="colour" name="colour" />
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
            [(ngModel)]="season"
            name="season"
          />
        </section>

        <div class="demo-row">
          <lc-button type="submit" variant="primary" size="md" hitArea="touch">{{ t().settings.save }}</lc-button>
        </div>
      </form>

      <div page-column>
        <section class="demo-block" aria-labelledby="notify-title">
          <h2 id="notify-title" class="demo-h2">{{ t().settings.notifications }}</h2>
          <lc-switch [label]="t().settings.notifyTasks" [(ngModel)]="notifyTasks" name="notifyTasks" />
          <lc-switch [label]="t().settings.notifyInvoices" [(ngModel)]="notifyInvoices" name="notifyInvoices" />
          <lc-switch [label]="t().settings.notifyTickets" [(ngModel)]="notifyTickets" name="notifyTickets" />
          <lc-checkbox-group [legend]="t().settings.reminders" [(value)]="reminders">
            <lc-checkbox value="email" [label]="t().settings.remindEmail" />
            <lc-checkbox value="app" [label]="t().settings.remindApp" />
            <lc-checkbox value="weekly" [label]="t().settings.remindSms" />
          </lc-checkbox-group>
          <p class="demo-muted">{{ t().settings.preview }}</p>
          <lc-toast [toast]="previewToast()" [announce]="false" [closeAriaLabel]="t().settings.cancel" />
        </section>

        <section class="demo-block" aria-labelledby="security-title">
          <h2 id="security-title" class="demo-h2">{{ t().settings.security }}</h2>
          <form class="demo-block" (submit)="$event.preventDefault(); verifyOpen.set(true)">
            <lc-password-input
              [label]="t().settings.password"
              [showStrengthMeter]="true"
              autocomplete="new-password"
              name="password"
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
            <div><lc-button type="submit" variant="outline" size="md" hitArea="touch" ariaHasPopup="dialog">{{ t().settings.verify }}</lc-button></div>
          </form>
          <h3 class="demo-h3">{{ t().settings.signature }}</h3>
          <lc-rich-text-editor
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
          <lc-disclosure [summary]="t().settings.more" [headingLevel]="3">
            <p>{{ t().settings.moreText }}</p>
          </lc-disclosure>
        </section>

        <section class="demo-block" aria-labelledby="danger-title">
          <h2 id="danger-title" class="demo-h2">{{ t().settings.danger }}</h2>
          <div><lc-button variant="danger" size="md" hitArea="touch" ariaHasPopup="dialog" (clicked)="leaveOpen.set(true)">{{ t().settings.leave }}</lc-button></div>
        </section>
      </div>
    </lc-app-page>

    <lc-modal [open]="verifyOpen()" size="sm" [ariaLabel]="t().settings.verifyTitle" [closeAriaLabel]="t().settings.cancel" (openChange)="verifyOpen.set($event)">
      <h2 slot="header" class="demo-modal-title">{{ t().settings.verifyTitle }}</h2>
      <div slot="body">
        <lc-verification-code-input [label]="t().settings.code" [hint]="t().settings.codeHint" [length]="6" [digitAriaLabel]="kit().code.digit" (complete)="verified()" />
      </div>
    </lc-modal>

    <lc-confirm-dialog
      [open]="leaveOpen()"
      variant="destructive"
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
  private readonly toasts = inject(ToastService);
  private readonly router = inject(Router);
  protected readonly me = me;

  protected name = me.name;
  protected bio = '';
  protected centre: string | number | null = 'c0';
  protected hours = 8;
  protected capacity = 8;
  protected tags: string[] = [];
  protected colour = '#2f7d6d';
  protected season: Date | null = new Date(2027, 2, 1);
  protected notifyTasks = true;
  protected notifyInvoices = true;
  protected notifyTickets = false;
  protected readonly format = signal('en-GB');
  protected readonly reminders = signal<string[]>(['email']);
  protected readonly verifyOpen = signal(false);
  protected readonly leaveOpen = signal(false);

  protected readonly centres = computed<SelectOption[]>(() => costCentres.map((c, i) => ({ value: `c${i}`, label: this.lang.text(c) })));
  protected readonly customerOptions = computed<ComboboxOption[]>(() => customers.map((c) => ({ value: c.id, label: this.lang.text(c.name), description: this.lang.text(c.sector) })));
  protected readonly serviceNames = computed(() => services.map((s) => this.lang.text(s.name)));

  protected readonly previewToast = computed<Toast>(() => ({
    id: 'preview',
    message: this.t().settings.previewText,
    variant: 'success',
    position: 'bottom-right',
    duration: 0,
    showCloseButton: false,
  }));

  protected save(): void {
    this.toasts.show({ message: this.t().settings.saved, variant: 'success' });
  }

  protected verified(): void {
    this.verifyOpen.set(false);
    this.toasts.show({ message: this.t().settings.saved, variant: 'success' });
  }

  protected leave(): void {
    this.leaveOpen.set(false);
    void this.router.navigateByUrl('/');
  }
}
