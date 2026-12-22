import { AfterViewInit, Directive, ElementRef, Input, OnChanges, OnDestroy } from '@angular/core';

@Directive({ selector: '[odometer]', standalone: true })
export class OdometerDirective implements OnChanges, AfterViewInit, OnDestroy {
  @Input('odometer') value: number | null | undefined = 0;
  private s = '';
  private zone: Element | null = null;
  private replay = () => this.roll(true);
  constructor(private el: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    this.zone = this.el.nativeElement.closest('.odo-hover');
    this.zone?.addEventListener('mouseenter', this.replay);
  }
  ngOnDestroy(): void { this.zone?.removeEventListener('mouseenter', this.replay); }

  ngOnChanges(): void {
    const host = this.el.nativeElement;
    this.s = Math.round(Number(this.value) || 0).toLocaleString('en-US');
    host.classList.add('odo');
    host.setAttribute('aria-label', this.s);
    if (host.dataset['s']?.length !== this.s.length) {
      host.innerHTML = [...this.s].map(c => /\d/.test(c)
        ? '<span class="odo-d" aria-hidden="true"><span class="odo-r">' + '0123456789'.replace(/\d/g, n => `<i>${n}</i>`) + '</span></span>'
        : `<span aria-hidden="true">${c}</span>`).join('');
      void host.offsetWidth;
    }
    host.dataset['s'] = this.s;
    this.roll(false);
  }

  private roll(fromZero: boolean): void {
    const host = this.el.nativeElement;
    const rolls = Array.from(host.querySelectorAll<HTMLElement>('.odo-r'));
    if (fromZero) {
      rolls.forEach(r => { r.style.transition = 'none'; r.style.transform = 'translateY(0)'; });
      void host.offsetWidth;
      rolls.forEach(r => (r.style.transition = ''));
    }
    let k = 0;
    for (const c of this.s) if (/\d/.test(c)) rolls[k++].style.transform = `translateY(calc(var(--odo-h) * -${c}))`;
  }
}