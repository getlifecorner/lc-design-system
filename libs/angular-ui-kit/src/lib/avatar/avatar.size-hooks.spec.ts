import { type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { rulesOf, valuesOf } from '../../testing/css-rules';
import { AvatarComponent, type AvatarSize } from './avatar.component';
import { AvatarGroupComponent } from '../avatar-group/avatar-group.component';

/**
 * 4.1: a box and text size of the app's own (`--lc-avatar-size`,
 * `--lc-avatar-font-size`) and the sizes `xs-sm` and `lg-xl`, in `lc-avatar` and
 * `lc-avatar-group`. jsdom has no layout: the px are measured on the stories
 * `data-display-avatar--fixed-size-large-text` and `--in-between-sizes`.
 */
const AVATAR = 'avatar/avatar.component.scss';
const GROUP = 'avatar-group/avatar-group.component.scss';

/** Box, text, text on a member colour, overlap in the group (all rem or a role), text of the count: the values of 4.0.0, and the two new sizes. */
const SIZES: [size: AvatarSize, box: string, text: string, member: string, overlap: number, count: string][] = [
  ['xs', '1.5rem', 'xs', '2xs', 0.125, 'xs'],
  ['xs-sm', '1.75rem', 'xs', 'xs', 0.1875, 'xs'],
  ['sm', '2rem', 'sm', 'xs', 0.25, 'xs'],
  ['md', '2.5rem', 'base', 'sm', 0.375, 'sm'],
  ['lg', '3rem', 'lg', 'base', 0.5, 'base'],
  ['lg-xl', '3.5rem', 'xl', 'lg', 0.625, 'lg'],
  ['xl', '4rem', 'xl', 'xl', 0.75, 'lg'],
];

const box = (fallback: string) => `var(--lc-avatar-size, ${fallback})`;
const text = (role: string) => `var(--lc-avatar-font-size, var(--lc-font-size-${role}))`;

/** The length of `calc(var(--lc-avatar-size, 2rem) * 4 / 32)` without the hook, in rem. */
function share(value: string): number {
  const [, fallback, part, whole] = value.match(/^calc\(var\(--lc-avatar-size, ([\d.]+)rem\) \* (\d+) \/ (\d+)\)$/) ?? [];
  return (Number(fallback) * Number(part)) / Number(whole);
}

describe('lc-avatar: a box and text size of your own (4.1)', () => {
  it.each(SIZES)('%s: box and text read the hooks, with the values of the size as fallback', (size, edge, role, member, overlap, count) => {
    const { width, height, 'font-size': font } = valuesOf(AVATAR, `.lc-avatar--${size}`);
    expect([width, height, font]).toEqual([box(edge), box(edge), text(role)]);
    expect(valuesOf(AVATAR, `.lc-avatar--member.lc-avatar--${size}`)).toEqual({ 'font-size': text(member) });
    expect(share(valuesOf(GROUP, `.avatar-group--${size}`)['--_overlap'])).toBe(overlap);
    expect(valuesOf(GROUP, `.avatar-group__overflow--${size}`)).toEqual({ width: box(edge), height: box(edge), 'font-size': text(count) });
  });

  it('the host is as high as the avatar with the hook, and inherits its line height without it', () => {
    // Invalid without the hook: `line-height` is inherited, as if the rule weren't there.
    expect(valuesOf(AVATAR, ':host')).toEqual({ 'line-height': 'calc(var(--lc-avatar-size) * 0)' });
  });

  it('a picture stands in the middle of its line, so the line is as high as with initials (4.2)', () => {
    // At its lower edge the picture stood on the text beside it: 37 instead of 32 px in a facts list, 46 instead of 40 px alone.
    expect(valuesOf(AVATAR, '.lc-avatar:has(> .lc-avatar__image)')).toEqual({ 'vertical-align': 'middle' });
    expect(valuesOf(AVATAR, '.lc-avatar')['vertical-align']).toBeUndefined();
  });

  it('the kit never declares the hooks, so a value on any ancestor reaches the avatars', () => {
    for (const sheet of [AVATAR, GROUP]) {
      const declared = rulesOf(sheet).flatMap((rule) => Object.keys(rule.body));
      expect(declared.filter((property) => /^--lc-avatar-(?:font-)?size$/.test(property))).toEqual([]);
    }
  });

  it('the ring is 2 px up to `sm` and 3 px from `md`', () => {
    const ring = (width: number) => `0 0 0 var(--lc-avatar-ring-width, ${width}px) var(--lc-avatar-ring-color, var(--lc-sheet))`;
    for (const size of ['xs', 'xs-sm', 'sm']) {
      expect([size, valuesOf(AVATAR, `.lc-avatar--ring.lc-avatar--${size}`)['box-shadow']]).toEqual([size, ring(2)]);
      expect([size, valuesOf(GROUP, `.avatar-group--ring.avatar-group--${size} .avatar-group__overflow`)['box-shadow']]).toEqual([size, ring(2)]);
    }
    expect(valuesOf(AVATAR, '.lc-avatar--ring')['box-shadow']).toBe(ring(3));
    expect(valuesOf(AVATAR, '.lc-avatar--ring.lc-avatar--lg-xl')).toEqual({});
  });

  it.each(['avatar/avatar', 'avatar-group/avatar-group'])('%s documents the hooks and the new sizes on `size`', (path) => {
    const source = readFileSync(resolve(__dirname, `../${path}.component.ts`), 'utf-8');
    const doc = source.match(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*size = input<AvatarSize>\('md'\);/)?.[1] ?? '';
    for (const part of ['`--lc-avatar-size`', '`--lc-avatar-font-size`', 'xs-sm', 'lg-xl', "@default 'md'"]) expect(doc).toContain(part);
  });
});

describe('the sizes between two others (4.1)', () => {
  const render = (type: Type<unknown>, inputs: Record<string, unknown>) => {
    TestBed.configureTestingModule({ imports: [AvatarComponent, AvatarGroupComponent] });
    const fixture = TestBed.createComponent(type);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it.each<[AvatarSize, string]>([
    ['xs-sm', '28'],
    ['lg-xl', '56'],
  ])('%s: its class, and %s px on the image', (size, px) => {
    const host = render(AvatarComponent, { src: '/photos/tom.jpg', alt: 'Tom Ek', size });
    expect(host.querySelector('.lc-avatar')?.classList).toContain(`lc-avatar--${size}`);
    const image = host.querySelector('img');
    expect([image?.getAttribute('width'), image?.getAttribute('height')]).toEqual([px, px]);
  });

  it.each<AvatarSize>(['xs-sm', 'lg-xl'])('%s in a group: the avatars, the group and the count', (size) => {
    const host = render(AvatarGroupComponent, { avatars: [{ name: 'Tom Ek' }, { name: 'Lena Brandt' }, { name: 'Ada Morgen' }], maxItems: 2, size });
    expect(host.querySelector('.avatar-group')?.classList).toContain(`avatar-group--${size}`);
    expect(host.querySelectorAll(`.lc-avatar--${size}`)).toHaveLength(2);
    expect(host.querySelector('.avatar-group__overflow')?.classList).toContain(`avatar-group__overflow--${size}`);
  });
});
