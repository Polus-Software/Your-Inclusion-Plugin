import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Subscription } from 'rxjs';
import { ToastMessage, ToastServiceService } from '../../services/toast-service.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-toast-component',
  imports: [CommonModule, TranslateModule],
  templateUrl: './toast-component.component.html',
  styleUrl: './toast-component.component.scss'
})
export class ToastComponentComponent {

  toasts: ToastMessage[] = [];
  private subscription!: Subscription;

  private toastService = inject(ToastServiceService);
  ngOnInit() {
    this.subscription = this.toastService.toastMessages$.subscribe((toast) => {
      this.toasts.push(toast);
      setTimeout(() => this.removeToast(toast), toast.duration);
    });
  }

  getToastClass(toast: ToastMessage): string {
    switch (toast.type) {
      case 'success':
        return 'sp-custom-toast-success';
      case 'error':
        return 'sp-custom-toast-failed';
      default:
        return 'toast-success';
    }
  }

  removeToast(toast: ToastMessage) {
    this.toasts = this.toasts.filter(t => t !== toast);
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
