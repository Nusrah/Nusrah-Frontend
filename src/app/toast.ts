import { Component, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';

interface Toast { id: number; msg: string; warn: boolean; }
const items = signal<Toast[]>([]);
const ask = signal('');
let n = 0;
let lastTarget: HTMLElement | null = null;
let bypass = false;
const nativeConfirm = window.confirm.bind(window);

function dismiss(id: number): void { items.update(l => l.filter(t => t.id !== id)); }

export function pushToast(msg: string): void {
  const id = ++n;
  const warn = /fail|error|invalid|could not|unable|denied|please/i.test(msg);
  items.update(l => [...l, { id, msg, warn }].slice(-5));
  setTimeout(() => dismiss(id), 4500);
}

window.alert = (m?: any) => pushToast(String(m ?? ''));

document.addEventListener('click', e => {
  const el = e.target as HTMLElement;
  if (el?.closest?.('.confirm-card')) return;
  lastTarget = el?.closest?.('button, a, [role="button"]') as HTMLElement | null;
}, true);

window.confirm = (m?: string) => {
  if (bypass) return true;
  if (!lastTarget || !lastTarget.isConnected) return nativeConfirm(m);
  ask.set(String(m ?? 'Are you sure?'));
  return false;
};

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `<div class="toasts" role="status" aria-live="polite">
    <div *ngFor="let t of list(); let i = index" class="toast" [class.warn]="t.warn" [style.--i]="list().length - 1 - i" (click)="close(t.id)">
      <span class="dot"></span><span class="txt">{{ t.msg }}</span>
    </div></div>
    <div *ngIf="msg()" class="confirm-bg" (click)="no()">
      <div class="confirm-card" [class.danger]="danger()" role="alertdialog" aria-modal="true" (click)="$event.stopPropagation()">
        <div class="confirm-ico">{{ danger() ? '!' : '?' }}</div>
        <p>{{ msg() }}</p>
        <div class="confirm-btns">
          <button type="button" class="c-no" (click)="no()">Cancel</button>
          <button type="button" class="c-yes" (click)="yes()">{{ danger() ? 'Yes, delete' : 'Yes, continue' }}</button>
        </div>
      </div>
    </div>`
})
export class ToastComponent {
  list = items;
  close = dismiss;
  msg = ask;
  danger = () => /delete|remove|reject/i.test(ask());
  no(): void { ask.set(''); }
  yes(): void {
    ask.set('');
    const t = lastTarget;
    if (!t) return;
    bypass = true;
    try { t.click(); } finally { bypass = false; }
  }
}