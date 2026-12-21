import { AfterViewInit, Directive, ElementRef } from '@angular/core';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

@Directive({ selector: '[magnetic]', standalone: true })
export class MagneticDirective implements AfterViewInit {
  constructor(private el: ElementRef<HTMLElement>) {}
  ngAfterViewInit(): void {
    if (calm() || !matchMedia('(pointer: fine)').matches) return;
    const host = this.el.nativeElement;
    const label = document.createElement('span');
    label.className = 'mag-label';
    while (host.firstChild) label.appendChild(host.firstChild);
    host.appendChild(label);
    host.addEventListener('pointermove', (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      host.style.transform = `translate(${dx * .18}px, ${dy * .18}px)`;
      label.style.transform = `translate(${dx * .12}px, ${dy * .12}px)`;
    });
    host.addEventListener('pointerleave', () => { host.style.transform = ''; label.style.transform = ''; });
  }
}

@Directive({ selector: '[decode]', standalone: true })
export class DecodeDirective implements AfterViewInit {
  constructor(private el: ElementRef<HTMLElement>) {}
  ngAfterViewInit(): void {
    const host = this.el.nativeElement, text = host.textContent || '';
    if (calm()) return;
    host.setAttribute('aria-label', text);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
    const scramble = (n: number) => text.slice(0, n) + [...text.slice(n)].map(c => c === ' ' ? c : chars[Math.floor(Math.random() * chars.length)]).join('');
    host.textContent = scramble(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 900);
        host.textContent = p < 1 ? scramble(Math.floor(p * text.length)) : text;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: .6 });
    io.observe(host);
  }
}