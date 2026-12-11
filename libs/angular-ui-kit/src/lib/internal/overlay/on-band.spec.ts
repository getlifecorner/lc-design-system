import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { onHeroBand, openPanelOnBand } from './on-band';

/** 3.60 (request 083, 082-n1, design D-1): which hosts sit on an lc-hero band. */
describe('onHeroBand / openPanelOnBand (3.60)', () => {
  const dom = (html: string) => {
    const root = document.createElement('div');
    root.innerHTML = html;
    return (k: string) => root.querySelector(`[data-k="${k}"]`) as HTMLElement;
  };

  it('is true in an lc-hero, false outside it and inside each surface it knows', () => {
    const el = dom(`
      <span data-k="out"></span>
      <lc-hero>
        <span data-k="band"></span>
        <div hero-media><span data-k="media"></span></div>
        <div hero-surface><span data-k="surface"></span></div>
        <div hero-footer><lc-card><span data-k="card"></span></lc-card></div>
        <lc-next-step-card><span data-k="next"></span></lc-next-step-card>
      </lc-hero>
      <lc-card><lc-hero><span data-k="hero-in-card"></span></lc-hero></lc-card>`);
    expect(['out', 'band', 'media', 'surface', 'card', 'next', 'hero-in-card'].map((k) => [k, onHeroBand(el(k))])).toEqual([
      ['out', false],
      ['band', true],
      ['media', false],
      ['surface', false],
      ['card', false],
      ['next', false],
      ['hero-in-card', false],
    ]);
  });

  it('is false without a DOM closest (server DOM) or element', () => {
    expect(onHeroBand(null)).toBe(false);
    expect(onHeroBand({} as Element)).toBe(false);
  });

  it('openPanelOnBand follows open(): false while closed', () => {
    @Component({ standalone: true, selector: 'lc-zz-probe', template: '' })
    class Probe {
      readonly open = signal(false);
      readonly onBand = openPanelOnBand(this.open);
    }
    TestBed.configureTestingModule({ imports: [Probe] });
    const fixture = TestBed.createComponent(Probe);
    const hero = document.createElement('lc-hero');
    hero.appendChild(fixture.nativeElement);
    expect(fixture.componentInstance.onBand()).toBe(false);
    fixture.componentInstance.open.set(true);
    expect(fixture.componentInstance.onBand()).toBe(true);
  });
});
