import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { NextStepCardActionsLayout, NextStepCardActionsStyle, NextStepCardComponent } from './next-step-card.component';

/**
 * 3.61 (request 085, life-os statement import ST-8, ST-9): with
 * `actionsLayout="stacked"` the built-in primary comes first (AC-37);
 * `secondaryDisabled` with its reason (AC-38); the docs of the labels (AC-39).
 */
@Component({
  standalone: true,
  imports: [NextStepCardComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <lc-next-step-card
      cardTitle="Kontoauszüge importieren"
      [actionsLayout]="layout"
      [actionsStyle]="style"
      actionSize="lg"
      primaryLabel="Auszüge hochladen"
      secondaryLabel="Später"
      [linkLabel]="linkLabel"
      [linkHref]="linkHref"
      [secondaryDisabled]="secondaryDisabled"
      [secondaryDisabledReason]="secondaryReason"
      (primaryClick)="primary = primary + 1"
      (secondaryClick)="secondary = secondary + 1"
    >
      @if (projected) {
        <button slot="actions" type="button" class="t-own">Eigene Aktion</button>
      }
    </lc-next-step-card>
  `,
})
class HostComponent {
  layout: NextStepCardActionsLayout = 'stacked';
  style: NextStepCardActionsStyle = 'default';
  linkLabel: string | undefined = undefined;
  linkHref: string | undefined = undefined;
  secondaryDisabled = false;
  secondaryReason = '';
  projected = false;
  primary = 0;
  secondary = 0;
}

describe('NextStepCardComponent statement import (3.61)', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let warn: jest.SpyInstance;

  const actions = () => fixture.nativeElement.querySelector('.lc-next-step-card__actions') as HTMLElement;
  const labels = () => [...actions().querySelectorAll<HTMLElement>('lc-button > button, a.lc-next-step-card__link')].map((b) => b.textContent?.trim());
  const buttons = () => [...actions().querySelectorAll<HTMLButtonElement>('lc-button > button')];

  beforeEach(async () => {
    warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    await TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideHttpClient(withXhr())] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
  });

  afterEach(() => warn.mockRestore());

  it('AC-37: stacked: the primary first in DOM (and so in focus order), the secondary after it', () => {
    fixture.detectChanges();
    expect(labels()).toEqual(['Auszüge hochladen', 'Später']);
  });

  it('AC-37: stacked with a link: the link first', () => {
    host.linkLabel = 'Anleitung';
    host.linkHref = 'https://example.org';
    fixture.detectChanges();
    expect(labels()).toEqual(['Anleitung', 'Später']);
  });

  it('AC-37: inline keeps the secondary before the primary (as 3.60.1)', () => {
    host.layout = 'inline';
    fixture.detectChanges();
    expect(labels()).toEqual(['Später', 'Auszüge hochladen']);
  });

  it('AC-37: equal keeps the primary first', () => {
    host.style = 'equal';
    fixture.detectChanges();
    expect(labels()).toEqual(['Auszüge hochladen', 'Später']);
  });

  it('AC-37: projected actions replace the built-ins in stacked too', () => {
    host.projected = true;
    fixture.detectChanges();
    fixture.componentRef.changeDetectorRef.detectChanges();
    expect(labels()).toEqual([]);
    expect(actions().querySelector('.t-own')).not.toBeNull();
  });

  it.each(['inline', 'stacked'] as const)('AC-38 (%s): secondaryDisabled disables it with its reason, no secondaryClick, no warning', (layout) => {
    host.layout = layout;
    host.secondaryDisabled = true;
    host.secondaryReason = 'Erst einen Auszug hochladen';
    fixture.detectChanges();
    const secondary = buttons().find((b) => b.textContent?.includes('Später')) as HTMLButtonElement;
    expect(secondary.disabled || secondary.getAttribute('aria-disabled') === 'true').toBe(true);
    secondary.click();
    expect(host.secondary).toBe(0);
    const button = secondary.closest('lc-button') as HTMLElement;
    expect(button.textContent + ' ' + (secondary.getAttribute('aria-describedby') ? (document.getElementById(secondary.getAttribute('aria-describedby') as string)?.textContent ?? '') : '') + ' ' + (secondary.getAttribute('title') ?? '') + ' ' + fixture.nativeElement.textContent).toContain('Erst einen Auszug hochladen');
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('secondaryDisabled'));
  });

  it('AC-38: equal style: the secondary is disabled too', () => {
    host.style = 'equal';
    host.secondaryDisabled = true;
    host.secondaryReason = 'Erst einen Auszug hochladen';
    fixture.detectChanges();
    const secondary = buttons()[1];
    secondary.click();
    expect(host.secondary).toBe(0);
  });

  it('AC-38: the same dev warning as the primary without a reason', () => {
    host.secondaryDisabled = true;
    fixture.detectChanges();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('`secondaryDisabled` is set without a `secondaryDisabledReason`'));
  });

  it('defaults: secondary enabled and clickable', () => {
    fixture.detectChanges();
    const card = fixture.debugElement.children[0].componentInstance as NextStepCardComponent;
    expect([card.secondaryDisabled(), card.secondaryDisabledReason()]).toEqual([false, '']);
    buttons()[1].click();
    expect(host.secondary).toBe(1);
  });

  it('AC-39: the label docs say that [slot=actions] replaces all built-ins and secondaryLabel is not rendered beside it', () => {
    const src = readFileSync(resolve(__dirname, 'next-step-card.component.ts'), 'utf-8');
    for (const name of ['primaryLabel', 'secondaryLabel', 'linkLabel']) {
      const doc = src.slice(0, src.indexOf(`  ${name} = input<string>();`)).replace(/\n\s*\* ?/g, ' ');
      expect(doc.slice(doc.lastIndexOf('/**'))).toMatch(/\[slot='actions'\]` replaces all built-in actions/);
    }
    const secondary = src.slice(0, src.indexOf('  secondaryLabel = input<string>();')).replace(/\n\s*\* ?/g, ' ');
    expect(secondary.slice(secondary.lastIndexOf('/**'))).toContain("`secondaryLabel` isn't rendered beside projected actions");
  });
});
