import { TestBed } from '@angular/core/testing';
import { AvatarComponent, avatarInitials } from './avatar.component';

/**
 * The avatar's own algorithm, exported as `avatarInitials` so `lc-header` names
 * its avatar trigger with exactly the text the avatar shows.
 */
describe('avatarInitials — the text lc-avatar shows', () => {
  const cases: readonly [name: string | undefined, initials: string][] = [
    ['Johanna Müller', 'JM'],
    ['Johanna', 'J'],
    ['', '?'],
    ['  ', '?'],
    [undefined, '?'],
    ['Johanna-Friederike Apfelbaum-Kieselbacher-Morgentau', 'JA'],
    ['  tom   van  ek ', 'TE'],
    ['Ülrich Özdemir', 'ÜÖ'],
  ];

  it.each(cases)('%p → %p', (name, initials) => {
    expect(avatarInitials(name)).toBe(initials);
  });

  it.each(cases)('the avatar renders the same initials for %p', (name, initials) => {
    TestBed.configureTestingModule({ imports: [AvatarComponent] });
    const fixture = TestBed.createComponent(AvatarComponent);
    fixture.componentRef.setInput('name', name);
    fixture.detectChanges();
    const shown = (fixture.nativeElement as HTMLElement).querySelector('.lc-avatar__initials')?.textContent?.trim();
    expect(shown).toBe(initials);
    expect(shown).toBe(avatarInitials(name));
    expect(fixture.componentInstance.initials()).toBe(initials);
  });
});
