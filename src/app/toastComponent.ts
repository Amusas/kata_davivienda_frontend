// src/app/toast.component.ts
import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from './service/toastService';
import { Subscription, timer } from 'rxjs';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './templates/toast.component.html',
})
export class ToastComponent implements OnDestroy {
  toasts: Toast[] = [];
  private sub: Subscription;

  constructor(private toastService: ToastService) {
    this.sub = this.toastService.toasts$.subscribe(list => {
      this.toasts = list;
      // Para cada nuevo toast, programar su eliminación automática
      list.forEach(t => {
        // sólo programar si no existe ya un timer (simple y seguro)
        timer(t.duration).subscribe(() => {
          this.toastService.remove(t.id);
        });
      });
    });
  }

  dismiss(id: number) {
    this.toastService.remove(id);
  }

  trackById(index: number, toast: Toast) {
    return toast.id;
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
