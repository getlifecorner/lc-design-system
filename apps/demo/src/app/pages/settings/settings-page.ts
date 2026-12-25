import { ChangeDetectionStrategy, Component, afterRenderEffect, computed, inject, signal } from '@angular/core';
import { FormField, form, max, maxLength, min, minLength, required, submit, type FieldTree } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { ActionBarComponent } from '@lifecorner/angular-ui-kit/action-bar';
import { AppPageComponent } from '@lifecorner/angular-ui-kit/app-shell';
import { AvatarComponent } from '@lifecorner/angular-ui-kit/avatar';
import { ButtonComponent } from '@lifecorner/angular-ui-kit/button';
import { CardComponent } from '@lifecorner/angular-ui-kit/card';
import { CheckboxComponent, CheckboxGroupComponent } from '@lifecorner/angular-ui-kit/checkbox';
import { ColorPickerComponent } from '@lifecorner/angular-ui-kit/color-picker';
import { ComboboxComponent, type ComboboxOption } from '@lifecorner/angular-ui-kit/combobox';
import { ConfirmDialogComponent } from '@lifecorner/angular-ui-kit/confirm-dialog';
import { DatepickerComponent } from '@lifecorner/angular-ui-kit/datepicker';
import { EmailInputComponent } from '@lifecorner/angular-ui-kit/email-input';
import { IconTileComponent } from '@lifecorner/angular-ui-kit/icon-tile';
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
import { ThemeService } from '@lifecorner/angular-ui-kit/theme';
import { ToastComponent, ToastService, type Toast } from '@lifecorner/angular-ui-kit/toast';
import { ToggleGroupComponent, type ToggleOption } from '@lifecorner/angular-ui-kit/toggle-group';
import { VerificationCodeInputComponent } from '@lifecorner/angular-ui-kit/verification-code-input';
import { costCentres, me, people, services } from '../../data/sample';
import { LangService } from '../../i18n/lang.service';
import { ProfileService } from '../../shell/profile.service';

/** What the form holds. The look isn't part of it: it applies at once. */
interface Settings {
  name: string;
  email: string;
  bio: string;
  signature: string;
  hours: number;
  start: Date | null;
  capacity: number;
  format: string;
  centre: string;
  lead: string;
  colour: string;
  tags: string[];
  tasks: boolean;
  invoices: boolean;
  tickets: boolean;
  channels: string[];
}

/** The look of the app, then one form for everything that is saved; the password and leaving stand alone. */
@Component({
  selector: 'demo-settings-page',
  imports: [
    ActionBarComponent, AppPageComponent, AvatarComponent, ButtonComponent, CardComponent, CheckboxComponent, CheckboxGroupComponent, ColorPickerComponent, ComboboxComponent, ConfirmDialogComponent,
    DatepickerComponent, EmailInputComponent, FormField, IconTileComponent, InputComponent, ModalComponent, NumberInputComponent, PageHeaderComponent, PasswordInputComponent, RadioComponent,
    RadioGroupComponent, RichTextEditorComponent, SelectComponent, SliderComponent, SwitchComponent, TagInputComponent, TextareaComponent, ToastComponent, ToggleGroupComponent,
    VerificationCodeInputComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.scss',
})
export class SettingsPage {
  protected readonly lang = inject(LangService);
  protected readonly t = computed(() => this.lang.t().settings);
  protected readonly kit = this.lang.kit;
  protected readonly profile = inject(ProfileService);
  private readonly theme = inject(ThemeService);
  private readonly toasts = inject(ToastService);
  private readonly router = inject(Router);

  // ── The look ──
  protected readonly themes = computed((): ToggleOption[] => [{ value: 'light', label: this.t().light }, { value: 'dark', label: this.t().dark }]);
  protected readonly frames = computed((): ToggleOption[] => [{ value: 'brand', label: this.t().frameBrand }, { value: 'light', label: this.t().frameLight }]);
  protected readonly densities = computed((): ToggleOption[] => [{ value: 'compact', label: this.t().compact }, { value: 'roomy', label: this.t().roomy }]);
  /** The prerendered page knows no theme, so the switch learns it in the browser. */
  protected readonly themeValue = signal('light');
  protected readonly brands = ['#1a6a79', '#2f7d6d', '#2a5db0', '#5b4bb5', '#a23b6b', '#9a4f2e'];

  constructor() {
    afterRenderEffect(() => this.themeValue.set(this.theme.isDark() ? 'dark' : 'light'));
  }

  protected setTheme(value: string): void {
    this.theme.setTheme(value === 'dark' ? 'dark' : 'light');
  }

  // ── The form ──
  protected readonly me = me;
  protected readonly projectColours = ['#0a8a9f', '#dd551b', '#6a4fd0', '#b07700', '#2a72d8', '#d94f8a'];
  /** As saved last; the bar at the bottom shows while the form differs from it. */
  protected readonly saved = signal<Settings>({
    name: me.name,
    email: me.email,
    bio: '',
    signature: `**${me.name}**\n\nFarnholm · ${me.email}`,
    hours: 8,
    start: new Date(2027, 2, 1),
    capacity: 8,
    format: 'de-DE',
    centre: 'c0',
    lead: 'bi',
    colour: this.projectColours[0],
    tags: [],
    tasks: true,
    invoices: true,
    tickets: false,
    channels: ['email', 'app'],
  });
  private readonly model = signal<Settings>({ ...this.saved() });
  protected readonly fields = form(this.model, (p) => {
    required(p.name, { message: () => this.t().nameRequired });
    required(p.email, { message: () => this.t().emailRequired });
    maxLength(p.bio, 200, { message: () => this.t().bioTooLong });
    min(p.hours, 4, { message: () => this.t().hoursRange });
    max(p.hours, 10, { message: () => this.t().hoursRange });
    min(p.capacity, 1, { message: () => this.t().capacityRange });
    max(p.capacity, 12, { message: () => this.t().capacityRange });
  });

  protected readonly centres = computed((): SelectOption[] => costCentres.map((centre, i) => ({ value: `c${i}`, label: this.lang.text(centre) })));
  protected readonly leads = computed((): ComboboxOption[] => people.map((person) => ({ value: person.id, label: person.name, description: this.lang.text(person.role) })));
  protected readonly serviceNames = computed(() => services.map((service) => this.lang.text(service.name)));
  protected readonly preview = computed((): Toast => ({ id: 'preview', message: this.t().previewText, tone: 'success', position: 'bottom-right', duration: 0, showCloseButton: false }));

  protected save(): void {
    void submit(this.fields, {
      action: async () => {
        this.saved.set({ ...this.model() });
        this.fields().reset();
        this.toasts.show({ message: this.t().saved, tone: 'success' });
      },
      onInvalid: (field) => this.toFirstError(field),
    });
  }

  protected discard(): void {
    this.model.set({ ...this.saved() });
    this.fields().reset();
  }

  /** The bar is far from the field that is wrong, so the focus goes there. */
  private toFirstError(field: FieldTree<unknown>): void {
    field().errorSummary()[0]?.fieldTree().focusBoundControl();
  }

  // ── The password ──
  private readonly passwordModel = signal({ password: '' });
  protected readonly passwordFields = form(this.passwordModel, (p) => {
    required(p.password, { message: () => this.t().passwordRequired });
    minLength(p.password, 8, { message: () => this.t().passwordShort });
  });
  protected readonly verifyOpen = signal(false);

  protected confirmPassword(): void {
    void submit(this.passwordFields, { action: async () => this.verifyOpen.set(true), onInvalid: (field) => this.toFirstError(field) });
  }

  protected verified(): void {
    this.verifyOpen.set(false);
    this.passwordModel.set({ password: '' });
    this.passwordFields().reset();
    this.toasts.show({ message: this.t().passwordSaved, tone: 'success' });
  }

  // ── Leaving ──
  protected readonly leaveOpen = signal(false);

  protected leave(): void {
    this.leaveOpen.set(false);
    void this.router.navigateByUrl('/');
  }
}
