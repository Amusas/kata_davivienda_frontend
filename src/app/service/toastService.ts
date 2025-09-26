// src/app/toast.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
  duration: number; // ms
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  private nextId = 1;

  get toasts$(): Observable<Toast[]> {
    return this.toastsSubject.asObservable();
  }

  private push(toast: Omit<Toast, 'id'>) {
    const newToast: Toast = { id: this.nextId++, ...toast };
    const current = this.toastsSubject.value;
    this.toastsSubject.next([newToast, ...current]);
    return newToast.id;
  }

  success(message: string, duration = 4000) {
    this.push({ type: 'success', message, duration });
  }

  error(message: string, duration = 5000) {
    this.push({ type: 'error', message, duration });
  }

  info(message: string, duration = 3500) {
    this.push({ type: 'info', message, duration });
  }

  remove(id: number) {
    this.toastsSubject.next(this.toastsSubject.value.filter(t => t.id !== id));
  }

  clear() {
    this.toastsSubject.next([]);
  }
}
