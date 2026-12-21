import { Directive, ElementRef, Input, OnChanges } from '@angular/core';

@Directive({ selector: '[odometer]', standalone: true })
export class OdometerDirective implements OnChanges {
  @Input('odometer') value: number | null | undefined = 0;
  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnChanges(): void {
    const s = Math.round(Number(this.value) || 0).toLocaleString('en-US');
    const host = this.el.nativeElement;
    host.classList.add('odo');
    host.setAttribute('aria-label', s);
    if (host.dataset['s']?.length !== s.length) {
      host.innerHTML = [...s].map(c => /\d/.test(c)
        ? '<span class="odo-d" aria-hidden="true"><span class="odo-r">' + '0123456789'.replace(/\d/g, n => `<i>${n}</i>`) + '</span></span>'
        : `<span aria-hidden="true">${c}</span>`).join('');
      void host.offsetWidth;
    }
    host.dataset['s'] = s;
    const rolls = host.querySelectorAll<HTMLElement>('.odo-r');
    let k = 0;
    for (const c of s) if (/\d/.test(c)) rolls[k++].style.transform = `translateY(calc(var(--odo-h) * -${c}))`;
  }
}