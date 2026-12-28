import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { compile } from 'sass';
import { join } from 'path';
import {
  NextStepCardActionSize,
  NextStepCardActionsLayout,
  NextStepCardComponent,
  NextStepCardHeadingLevel,
  NextStepCardTone,
  NextStepCardVariant,
} from './next-step-card.component';

@Component({
  standalone: true,
  imports: [NextStepCardComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-next-step-card
      [tone]="tone"
      [variant]="variant"
      [headingLevel]="headingLevel"
      [actionsLayout]="actionsLayout"
      [actionSize]="actionSize"
      [linkTarget]="linkTarget"
      [icon]="icon"
      [title]="title"
      [message]="message"
      [primaryLabel]="primaryLabel"
      [primaryLoading]="primaryLoading"
      [primaryDisabled]="primaryDisabled"
      [primaryDisabledReason]="primaryDisabledReason"
      [secondaryLabel]="secondaryLabel"
      [linkLabel]="linkLabel"
      [linkHref]="linkHref"
      [announce]="announce"
      (primaryClick)="primaryClicks = primaryClicks + 1"
      (secondaryClick)="secondaryClicks = secondaryClicks + 1"
    >
      <!-- One @if per row: a control-flow block only forwards its projection
           slot when it has a single root element. -->
      @if (withBlockers) {
        <span slot="blockers">Erster Blocker</span>
      }
      @if (withBlockers) {
        <span slot="blockers">Zweiter Blocker</span>
      }
      @if (withMeta) {
        <span slot="meta">Eine Meta-Zeile</span>
      }
      @if (withActions) {
        <button slot="actions" class="projected-action" type="button">Eigene Aktion</button>
      }
      @if (withBody) {
        <label slot="body" class="projected-body">Name <input /></label>
      }
    </lc-next-step-card>
  `,
})
class TestHostComponent {
  tone: NextStepCardTone = 'neutral';
  variant: NextStepCardVariant = 'default';
  headingLevel: NextStepCardHeadingLevel | undefined = undefined;
  actionsLayout: NextStepCardActionsLayout = 'inline';
  actionSize: NextStepCardActionSize = 'sm';
  linkTarget: '_blank' | '_self' = '_blank';
  icon = 'information-circle';
  title = 'Titelzeile';
  message: string | undefined = undefined;
  primaryLabel: string | undefined = undefined;
  primaryLoading = false;
  primaryDisabled = false;
  primaryDisabledReason = '';
  secondaryLabel: string | undefined = undefined;
  linkLabel: string | undefined = undefined;
  linkHref: string | undefined = undefined;
  announce = false;
  withBlockers = false;
  withMeta = false;
  withActions = false;
  withBody = false;
  primaryClicks = 0;
  secondaryClicks = 0;
}

describe('NextStepCardComponent', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  const card = (): HTMLElement => fixture.nativeElement.querySelector('.lc-next-step-card');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [provideHttpClient(withXhr())],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
  });

  it('renders as a labelled region with the neutral tone by default', () => {
    fixture.detectChanges();
    expect(card().getAttribute('role')).toBe('region');
    expect(card().getAttribute('aria-label')).toBe('Titelzeile');
    expect(card().classList).toContain('lc-next-step-card--neutral');
  });

  it('applies every tone as a modifier class', () => {
    const tones: NextStepCardTone[] = ['neutral', 'primary', 'success', 'warning', 'info'];
    for (const tone of tones) {
      host.tone = tone;
      fixture.changeDetectorRef.detectChanges();
      expect(card().classList).toContain(`lc-next-step-card--${tone}`);
    }
  });

  it('renders message text when given', () => {
    host.message = 'Eine Botschaft.';
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.lc-next-step-card__message').textContent.trim(),
    ).toBe('Eine Botschaft.');
  });

  it('emits primaryClick and secondaryClick from the built-in buttons', () => {
    host.primaryLabel = 'Bestätigen';
    host.secondaryLabel = 'Zurückstellen';
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll('.lc-next-step-card__actions button');
    expect(buttons.length).toBe(2);
    (buttons[0] as HTMLButtonElement).click(); // secondary renders first
    (buttons[1] as HTMLButtonElement).click();
    expect(host.secondaryClicks).toBe(1);
    expect(host.primaryClicks).toBe(1);
  });

  it('does not emit primaryClick while disabled', () => {
    host.primaryLabel = 'Bestätigen';
    host.primaryDisabled = true;
    host.primaryDisabledReason = 'Noch nicht bereit';
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector(
      '.lc-next-step-card__actions button',
    ) as HTMLButtonElement;
    btn.click();
    expect(host.primaryClicks).toBe(0);
    expect(btn.getAttribute('title')).toBe('Noch nicht bereit');
  });

  it('warns in dev mode when primaryDisabled has no primaryDisabledReason', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    host.primaryLabel = 'Bestätigen';
    host.primaryDisabled = true;
    fixture.detectChanges();
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('primaryDisabledReason'));
    warnSpy.mockRestore();
  });

  it('does not warn when the disabled primary carries a reason', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    host.primaryLabel = 'Bestätigen';
    host.primaryDisabled = true;
    host.primaryDisabledReason = 'Begründung';
    fixture.detectChanges();
    expect(warnSpy).not.toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('renders an external link instead of the primary button', () => {
    host.primaryLabel = 'Bestätigen';
    host.linkLabel = 'Verweis öffnen';
    host.linkHref = 'https://example.com/';
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a.lc-next-step-card__link');
    expect(link).toBeTruthy();
    expect(link.getAttribute('href')).toBe('https://example.com/');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.textContent).toContain('Verweis öffnen');
    // Kein Primärbutton mehr:
    expect(fixture.nativeElement.querySelector('.lc-next-step-card__actions lc-button')).toBeNull();
  });

  it('projects blockers and meta rows', () => {
    host.withBlockers = true;
    host.withMeta = true;
    fixture.detectChanges();

    const blockers = fixture.nativeElement.querySelector('.lc-next-step-card__blockers');
    expect(blockers.textContent).toContain('Erster Blocker');
    expect(blockers.textContent).toContain('Zweiter Blocker');
    // Each projected element is its own row (gets its own dot prefix).
    expect(blockers.childElementCount).toBe(2);
    const meta = fixture.nativeElement.querySelector('.lc-next-step-card__meta');
    expect(meta.textContent).toContain('Eine Meta-Zeile');
  });

  it('replaces built-in buttons entirely with projected [slot=actions] content', () => {
    host.primaryLabel = 'Bestätigen';
    host.secondaryLabel = 'Zurückstellen';
    host.withActions = true;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.projected-action')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.lc-next-step-card__actions lc-button')).toBeNull();
  });

  it('sets aria-live on the title only when announce is enabled', () => {
    fixture.detectChanges();
    const title = fixture.nativeElement.querySelector('.lc-next-step-card__title');
    expect(title.getAttribute('aria-live')).toBeNull();

    host.announce = true;
    fixture.changeDetectorRef.detectChanges();
    expect(title.getAttribute('aria-live')).toBe('polite');
  });

  describe('3.3: soft variant, narrow layout, title tag, action size (TD-1, TD-2)', () => {
    const actions = (): HTMLElement =>
      fixture.nativeElement.querySelector('.lc-next-step-card__actions');

    it('keeps the 3.2 look by default: no soft or stacked modifier', () => {
      fixture.detectChanges();
      expect(card().classList).not.toContain('lc-next-step-card--soft');
      expect(card().classList).not.toContain('lc-next-step-card--actions-stacked');
    });

    it('applies the soft variant together with the tone', () => {
      host.variant = 'soft';
      host.tone = 'primary';
      fixture.detectChanges();
      expect(card().classList).toContain('lc-next-step-card--soft');
      expect(card().classList).toContain('lc-next-step-card--primary');
    });

    it('applies the stacked actions layout as a modifier', () => {
      host.actionsLayout = 'stacked';
      host.withActions = true;
      fixture.detectChanges();
      expect(card().classList).toContain('lc-next-step-card--actions-stacked');
    });

    it.each<[NextStepCardHeadingLevel | undefined, string]>([
      [undefined, 'DIV'],
      [2, 'H2'],
      [3, 'H3'],
      [6, 'H6'],
    ])('renders the title at heading level %s (%s) and keeps the live region on it', (level, nodeName) => {
      host.headingLevel = level;
      host.announce = true;
      fixture.detectChanges();
      const title = fixture.nativeElement.querySelector('.lc-next-step-card__title') as HTMLElement;
      expect(title.nodeName).toBe(nodeName);
      expect(title.textContent?.trim()).toBe('Titelzeile');
      expect(title.getAttribute('aria-live')).toBe('polite');
      // The region keeps its name whatever the tag.
      expect(card().getAttribute('aria-label')).toBe('Titelzeile');
    });

    it('projects [slot=body] outside the message box, so fields keep their own text styles', () => {
      host.withBody = true;
      fixture.detectChanges();
      const body = fixture.nativeElement.querySelector('.lc-next-step-card__content');
      expect(body.querySelector('.projected-body input')).toBeTruthy();
      expect(
        fixture.nativeElement.querySelector('.lc-next-step-card__custom-message .projected-body'),
      ).toBeNull();
    });

    it.each<NextStepCardActionSize>(['sm', 'md', 'lg'])(
      'renders the built-in actions in size %s',
      (size) => {
        host.actionSize = size;
        host.primaryLabel = 'Bestätigen';
        host.secondaryLabel = 'Später';
        fixture.detectChanges();
        const buttons = fixture.nativeElement.querySelectorAll('.lc-next-step-card__actions .btn');
        expect(buttons.length).toBe(2);
        buttons.forEach((b: HTMLElement) => expect(b.classList).toContain(`btn-${size}`));
      },
    );

    it('sizes the external link with actionSize and opens it in the same tab on request', () => {
      host.linkLabel = 'Verweis';
      host.linkHref = '/intern';
      host.actionSize = 'lg';
      host.linkTarget = '_self';
      fixture.detectChanges();
      const link = fixture.nativeElement.querySelector('a.lc-next-step-card__link');
      expect(link.classList).toContain('btn-lg');
      expect(link.getAttribute('target')).toBe('_self');
      expect(link.getAttribute('rel')).toBeNull();
    });

    it('hides the actions box when there is no action, and shows it for projected ones', () => {
      fixture.detectChanges();
      expect(actions().classList).toContain('lc-next-step-card__actions--empty');

      host.withActions = true;
      fixture.changeDetectorRef.detectChanges();
      fixture.detectChanges();
      expect(actions().classList).not.toContain('lc-next-step-card__actions--empty');
    });

    it('shows the actions box for a built-in action', () => {
      host.primaryLabel = 'Los';
      fixture.detectChanges();
      expect(actions().classList).not.toContain('lc-next-step-card__actions--empty');
    });
  });

  // jsdom applies no stylesheets and knows no container queries, so the layout
  // contract is read from the compiled CSS.
  describe('4.0: layout contract in the stylesheet', () => {
    const css = compile(join(__dirname, 'next-step-card.component.scss')).css;
    const block = (start: string): string => {
      const at = css.indexOf(start);
      expect(at).toBeGreaterThan(-1);
      // Up to the next top-level at-rule (or the end).
      const next = css.indexOf('\n@', at + 1);
      return css.slice(at, next === -1 ? undefined : next);
    };

    it('makes the host a size container that takes the full inline size', () => {
      expect(css).toMatch(/:host\s*{[^}]*inline-size:\s*100%[^}]*container:\s*lc-next-step-card\s*\/\s*inline-size/);
    });

    it('is a white card on the sheet with a hairline, no rail and no shadow (4.0)', () => {
      const card = /\.lc-next-step-card\s*{([^}]*)}/.exec(css)?.[1] ?? '';
      expect(card).toMatch(/display:\s*flex;/);
      expect(card).toMatch(/border:\s*1px solid var\(--lc-hairline\)/);
      expect(card).toMatch(/border-radius:\s*var\(--lc-radius-card\)/);
      expect(card).not.toMatch(/border-left/);
      expect(css).not.toMatch(/box-shadow/);
    });

    it('draws the icon as a tile in the tone with the on-tone ink (4.0)', () => {
      const tile = /\.lc-next-step-card__icon\s*{([^}]*)}/.exec(css)?.[1] ?? '';
      // px, as the icon in it: a box in rem grew at 200 % text and left the icon small.
      expect(tile).toMatch(/inline-size:\s*36px/);
      expect(tile).toMatch(/background-color:\s*var\(--_tone-mark\)/);
      expect(tile).toMatch(/color:\s*var\(--lc-on-tone\)/);
    });

    it('moves the actions below the text on a narrow card, aligned with the text', () => {
      const narrow = block('@container lc-next-step-card (width < 30rem)');
      expect(narrow).toMatch(/\.lc-next-step-card__actions\s*{[^}]*flex:\s*1 1 100%/);
      expect(narrow).toMatch(/padding-inline-start:\s*var\(--_nsc-indent\)/);
      expect(css).toMatch(/--_nsc-indent:\s*calc\(36px \+ var\(--lc-gap\)\)/);
    });

    it('keeps the title one line of semibold text, breaking only a long word', () => {
      const title = /\.lc-next-step-card__title\s*{([^}]*)}/.exec(css)?.[1] ?? '';
      expect(title).toMatch(/font-weight:\s*var\(--lc-font-weight-semibold\)/);
      expect(title).toMatch(/overflow-wrap:\s*anywhere/);
    });

    it('stacks actions one per line at equal width in the stacked layout', () => {
      expect(css).toMatch(
        /\.lc-next-step-card--actions-stacked \.lc-next-step-card__buttons\s*{[^}]*flex-direction:\s*column[^}]*align-items:\s*stretch/,
      );
    });

    it('draws the soft card as a tint of its tone without border or shadow (4.0)', () => {
      const soft = /\.lc-next-step-card--soft\s*{([^}]*)}/.exec(css)?.[1] ?? '';
      expect(soft).toMatch(/background:\s*var\(--_tone-soft\)/);
      expect(soft).toMatch(/border-color:\s*transparent/);
    });

    it('draws the dismiss × as a 44 px quiet button with a focus ring (4.0)', () => {
      const dismiss = /\.lc-next-step-card__dismiss\s*{([^}]*)}/.exec(css)?.[1] ?? '';
      // Stated reason (4.2): it stays 44 px with enlarged text (`styles/parts.spec.ts` computes it).
      expect(dismiss).toMatch(/inline-size:\s*min\(var\(--lc-touch\), 44px\)/);
      expect(dismiss).toMatch(/block-size:\s*min\(var\(--lc-touch\), 44px\)/);
      expect(css).toMatch(/\.lc-next-step-card__dismiss:focus-visible\s*{\s*outline:\s*2px solid var\(--lc-focus\)/);
    });

    it('keeps the × in the top corner: below one row the actions follow it (4.0)', () => {
      const narrow = /@container lc-next-step-card \(width < 44rem\)\s*{\s*\.lc-next-step-card--dismissible \.lc-next-step-card__actions\s*{([^}]*)}/.exec(css)?.[1] ?? '';
      expect(narrow).toMatch(/order:\s*1/);
      expect(narrow).toMatch(/flex:\s*1 1 100%/);
      expect(css).toMatch(/\.lc-next-step-card--actions-stacked \.lc-next-step-card__actions\s*{\s*order:\s*1/);
    });
  });
});

